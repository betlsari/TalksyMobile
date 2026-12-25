import { Validator } from '@cfworker/json-schema';

import feedbackSchema from '../../eval/schema/feedback.schema.json';
import { ENGINES, type Engine, type FeedbackRequest, type Level } from './engines';

export { Usage } from './usage';

const LEVELS: readonly string[] = ['A2', 'B1', 'B2', 'C1'];
const AUDIO_TYPES = ['audio/mp4', 'audio/m4a', 'audio/x-m4a', 'audio/webm'];
/** Uygulamanın 5 dakikalık kaydı yaklaşık 1,2 MB. */
const MAX_AUDIO = 3_000_000;
const MAX_JSON = 32_000;
const MAX_TEXT = 8000;
/** Bir cihazın günde gönderebileceği hata bildirimi. */
const MAX_REPORTS = 20;
/** Bildirimler bu kadar gün sonra silinir. */
const KEEP_DAYS = 180;
const TIMEOUT_MS = 60_000;

const validator = new Validator(feedbackSchema as object, '2020-12');

/** Uygulamaya giden hata: kısa bir kod. Ekranda görünecek cümleyi uygulama seçer. */
class Fail extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
  }
}

/** Türkiye saatine göre gün; haklar gece yarısı yenilenir. */
export const dayOf = (now: number) => new Date(now + 3 * 3600_000).toISOString().slice(0, 10);

/** IPv6'da bir kullanıcıya koca bir blok verilir; blok tek adres sayılır. */
export const ipKey = (ip: string) => (ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip);

/** Gövdeyi okur; sınırı aşınca gerisini beklemeden keser. */
async function read(request: Request, max: number): Promise<ArrayBuffer> {
  if (Number(request.headers.get('content-length')) > max) throw new Fail(413, 'too_large');
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength;
    if (size > max) throw new Fail(413, 'too_large');
    chunks.push(chunk);
  }
  if (!size) throw new Fail(400, 'bad_request');
  return new Blob(chunks).arrayBuffer();
}

async function readJson(request: Request): Promise<Record<string, unknown>> {
  const raw = new TextDecoder().decode(await read(request, MAX_JSON));
  try {
    return JSON.parse(raw) ?? {};
  } catch {
    throw new Fail(400, 'bad_request');
  }
}

async function readFeedbackRequest(request: Request): Promise<FeedbackRequest> {
  const { text, level, topic, duration_sec = null } = await readJson(request);
  const valid =
    typeof text === 'string' && text.trim() && text.length <= MAX_TEXT &&
    typeof topic === 'string' && topic.trim() && topic.length <= 200 &&
    typeof level === 'string' && LEVELS.includes(level) &&
    (duration_sec === null || (typeof duration_sec === 'number' && duration_sec > 0 && duration_sec <= 600));
  if (!valid) throw new Fail(400, 'bad_request');
  return { text: text as string, topic: topic as string, level: level as Level, duration_sec: duration_sec as number | null };
}

/** Kullanıcının yanlış bulduğu düzeltmeyi saklar. */
async function saveReport(request: Request, env: Env, device: string) {
  const body = await readJson(request);
  const values = (['level', 'topic', 'type', 'original', 'correction', 'explanation'] as const).map((k) => body[k]);
  if (!values.every((v) => typeof v === 'string' && v.trim() && v.length <= 1000)) throw new Fail(400, 'bad_request');
  const now = Date.now();
  refuse(await usageOf(env).take(dayOf(now), limitsOf('report', request, env, device)));
  await env.DB.batch([
    env.DB.prepare('INSERT INTO reports (day, engine, level, topic, type, original, correction, explanation) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(dayOf(now), env.ENGINE, ...values),
    env.DB.prepare('DELETE FROM reports WHERE day < ?').bind(dayOf(now - KEEP_DAYS * 86_400_000)),
  ]);
}

type Kind = 'transcribe' | 'evaluate' | 'report';
const usageOf = (env: Env) => env.USAGE.get(env.USAGE.idFromName('all'));
const deviceKey = (kind: Kind, device: string) => `${kind}:device:${device}`;
const limitsOf = (kind: Kind, request: Request, env: Env, device: string) => [
  { key: deviceKey(kind, device), max: kind === 'report' ? MAX_REPORTS : env.PER_DEVICE },
  { key: `${kind}:ip:${ipKey(request.headers.get('cf-connecting-ip') ?? '')}`, max: env.PER_IP },
  { key: `${kind}:total`, max: env.TOTAL },
];
/** Yalnızca toplam sınır (sırası 2) dolduysa sorun kullanıcıda değildir. */
const refuse = (full: number | null) => {
  if (full !== null) throw full === 2 ? new Fail(503, 'busy') : new Fail(429, 'daily_limit');
};

/** Günlük hakkı harcar, işi yapar. İş başarısızsa kullanıcının hakkını geri verir. */
async function metered<T>(kind: Kind, request: Request, env: Env, device: string, work: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const usage = usageOf(env);
  const day = dayOf(Date.now());
  refuse(await usage.take(day, limitsOf(kind, request, env, device)));
  try {
    return await work(AbortSignal.timeout(TIMEOUT_MS));
  } catch (e) {
    // IP ve toplam sayaç geri alınmaz: başarısız istek de modele para ödetmiş olabilir.
    await usage.giveBack(day, deviceKey(kind, device));
    if (e instanceof Fail) throw e;
    console.error(`${kind} başarısız:`, e instanceof Error ? `${e.name}: ${e.message}` : 'bilinmeyen hata');
    throw new Fail(502, 'ai_failed');
  }
}

async function route(request: Request, env: Env, engine: Engine): Promise<object> {
  const { pathname } = new URL(request.url);
  if (!['/v1/quota', '/v1/transcribe', '/v1/evaluate', '/v1/report'].includes(pathname)) throw new Fail(404, 'not_found');
  if (request.method !== (pathname === '/v1/quota' ? 'GET' : 'POST')) throw new Fail(405, 'bad_method');
  const device = request.headers.get('x-device-id') ?? '';
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(device)) throw new Fail(400, 'bad_device');
  const id = device.toLowerCase();

  if (pathname === '/v1/quota') {
    refuse(await usageOf(env).full(dayOf(Date.now()), limitsOf('transcribe', request, env, id)));
    return { ok: true };
  }

  if (pathname === '/v1/report') {
    await saveReport(request, env, id);
    return { ok: true };
  }

  if (pathname === '/v1/transcribe') {
    const type = (request.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
    if (!AUDIO_TYPES.includes(type)) throw new Fail(415, 'bad_audio');
    const data = await read(request, MAX_AUDIO);
    const text = await metered('transcribe', request, env, id, async (signal) => {
      const said = (await engine.transcribe({ data, type }, signal)).trim();
      if (!said) throw new Fail(422, 'no_speech');
      return said;
    });
    return { text };
  }

  const asked = await readFeedbackRequest(request);
  return metered('evaluate', request, env, id, async (signal) => {
    const feedback = await engine.evaluate(asked, signal);
    const { valid, errors } = validator.validate(feedback);
    if (!valid) throw new Error(`cevap şemaya uymuyor (${[...new Set(errors.map((e) => `${e.instanceLocation} ${e.keyword}`))].slice(0, 5).join(', ')})`);
    return feedback as object;
  });
}

export async function handle(request: Request, env: Env, engine?: Engine): Promise<Response> {
  const headers: Record<string, string> = { 'cache-control': 'no-store' };
  // Telefonda gerekmez; yalnızca uygulamayı tarayıcıda denerken açılır (npm run dev).
  if (env.ALLOW_ORIGIN) {
    headers['access-control-allow-origin'] = env.ALLOW_ORIGIN;
    headers['access-control-allow-headers'] = 'content-type, x-device-id';
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  }
  const reply = (body: object, status = 200) => Response.json(body, { status, headers });
  try {
    const chosen = engine ?? ENGINES[env.ENGINE]?.(env);
    if (!chosen) throw new Error(`Bilinmeyen ENGINE: ${env.ENGINE}`);
    return reply(await route(request, env, chosen));
  } catch (e) {
    if (e instanceof Fail) return reply({ error: e.code }, e.status);
    console.error('Sunucu hatası:', e instanceof Error ? `${e.name}: ${e.message}` : e);
    return reply({ error: 'server' }, 500);
  }
}

export default { fetch: (request, env) => handle(request, env) } satisfies ExportedHandler<Env>;
