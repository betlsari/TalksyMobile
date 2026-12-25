import { applyD1Migrations, type D1Migration } from 'cloudflare:test';
import { env, exports } from 'cloudflare:workers';
import { beforeAll, expect, test } from 'vitest';

import sampleFeedback from '../../eval/schema/ornek_cikti.json';
import type { Engine } from '../src/engines';
import { dayOf, handle, ipKey } from '../src/index';

beforeAll(() => applyD1Migrations(env.DB, (env as unknown as { MIGRATIONS: D1Migration[] }).MIGRATIONS));

const good: Engine = { transcribe: async () => ' I go home. ', evaluate: async () => sampleFeedback };
const ask = { text: 'I go home.', level: 'B1', topic: 'Describe your hometown', duration_sec: 40 };

type Extra = { device?: string; ip?: string; type?: string; engine?: Engine; limits?: Partial<Env> };
let n = 0;
/** Testler sayaçları paylaşır; cihaz verilmezse her istek yeni cihaz ve adresten gelir. */
async function call(path: string, body: BodyInit | null, { device = crypto.randomUUID(), ip = `10.0.0.${n++}`, type = 'audio/mp4', engine = good, limits }: Extra = {}) {
  const request = new Request(`https://x/v1/${path}`, { method: 'POST', body, headers: { 'x-device-id': device, 'cf-connecting-ip': ip, 'content-type': type } });
  const res = await handle(request, { ...env, ...limits } as Env, engine);
  return [res.status, await res.json()] as const;
}
const speak = (extra?: Extra) => call('transcribe', new Uint8Array(100), extra);
const evaluate = (body: unknown = ask, extra?: Extra) => call('evaluate', JSON.stringify(body), extra);

test('Örnek motorla uçtan uca', async () => {
  const headers = { 'x-device-id': crypto.randomUUID(), 'content-type': 'audio/mp4' };
  const said = await exports.default.fetch('https://x/v1/transcribe', { method: 'POST', headers, body: new Uint8Array(10) });
  const { text } = await said.json<{ text: string }>();
  const res = await exports.default.fetch('https://x/v1/evaluate', { method: 'POST', headers, body: JSON.stringify({ ...ask, text }) });
  const feedback = await res.json<typeof sampleFeedback>();
  expect(feedback).toEqual(sampleFeedback);
  for (const e of feedback.errors) expect(text).toContain(e.original);
});

test('Geçerli istekler', async () => {
  expect(await speak()).toEqual([200, { text: 'I go home.' }]);
  expect(await evaluate()).toEqual([200, sampleFeedback]);
  expect((await evaluate({ ...ask, duration_sec: undefined }))[0]).toBe(200);
});

test('Hatalı istekler modele ulaşmaz', async () => {
  const engine: Engine = { transcribe: () => { throw new Error('çağrılmamalı'); }, evaluate: () => { throw new Error('çağrılmamalı'); } };
  expect(await speak({ device: 'ali', engine })).toEqual([400, { error: 'bad_device' }]);
  expect(await speak({ type: 'text/plain', engine })).toEqual([415, { error: 'bad_audio' }]);
  expect(await call('transcribe', null, { engine })).toEqual([400, { error: 'bad_request' }]);
  expect(await call('transcribe', new Uint8Array(3_000_001), { engine })).toEqual([413, { error: 'too_large' }]);
  for (const bad of [null, 5, {}, { ...ask, level: 'Z9' }, { ...ask, text: ' ' }, { ...ask, topic: 3 }, { ...ask, duration_sec: -1 }, { ...ask, text: 'a'.repeat(8001) }]) {
    expect(await evaluate(bad, { engine })).toEqual([400, { error: 'bad_request' }]);
  }
  expect(await call('evaluate', '{', { engine })).toEqual([400, { error: 'bad_request' }]);
  expect((await call('baska', 'x'))[0]).toBe(404);
  expect((await handle(new Request('https://x/v1/evaluate'), env))?.status).toBe(405);
});

test('Boyutu bildirilmeyen büyük gövde de kesilir', async () => {
  const body = new ReadableStream({ pull: (c) => c.enqueue(new Uint8Array(1_000_000)) });
  expect(await call('transcribe', body)).toEqual([413, { error: 'too_large' }]);
});

test('Cihaz sınırı: eşzamanlı isteklerle de aşılmaz', async () => {
  const device = crypto.randomUUID();
  const all = await Promise.all(Array.from({ length: 9 }, () => speak({ device })));
  expect(all.filter(([s]) => s === 200)).toHaveLength(env.PER_DEVICE);
  expect(all.filter(([s]) => s === 429)).toHaveLength(9 - env.PER_DEVICE);
  expect(await speak({ device: device.toUpperCase() })).toEqual([429, { error: 'daily_limit' }]);
  expect((await evaluate(ask, { device }))[0]).toBe(200); // metin ayrı sayılır
});

test('Hata bildirimi kimlik olmadan saklanır, eskisi silinir', async () => {
  const report = { level: 'B1', topic: 'My day', type: 'tense', original: 'I go', correction: 'I went', explanation: 'Geçmiş' };
  await env.DB.prepare("INSERT INTO reports (day, engine, level, topic, type, original, correction, explanation) VALUES ('2020-01-01', '', '', '', '', 'eski', '', '')").run();
  const device = crypto.randomUUID();
  const send = (body: unknown) => call('report', JSON.stringify(body), { device });
  expect(await send(report)).toEqual([200, { ok: true }]);
  for (const bad of [null, {}, { ...report, original: '' }, { ...report, topic: 5 }, { ...report, original: 'a'.repeat(1001) }]) expect((await send(bad))[0]).toBe(400);
  const { results } = await env.DB.prepare('SELECT * FROM reports').all();
  expect(results).toEqual([{ id: expect.any(Number), day: dayOf(Date.now()), engine: env.ENGINE, ...report }]);
  for (let i = 1; i < 20; i++) expect((await send(report))[0]).toBe(200);
  expect(await send(report)).toEqual([429, { error: 'daily_limit' }]);
  expect((await speak({ device }))[0]).toBe(200); // konuşma hakkını azaltmaz
});

test('Hak sorgusu hak harcamaz', async () => {
  const device = crypto.randomUUID();
  const quota = async () => {
    const res = await handle(new Request('https://x/v1/quota', { headers: { 'x-device-id': device } }), env);
    return [res.status, await res.json()];
  };
  for (let i = 0; i < 7; i++) expect(await quota()).toEqual([200, { ok: true }]);
  for (let i = 0; i < env.PER_DEVICE; i++) await speak({ device });
  expect(await quota()).toEqual([429, { error: 'daily_limit' }]);
});

test('Tarayıcı izni yalnızca ayarlanınca açılır', async () => {
  const options = () => new Request('https://x/v1/quota', { method: 'OPTIONS' });
  expect((await handle(options(), env)).status).toBe(405);
  const res = await handle(options(), { ...env, ALLOW_ORIGIN: 'http://localhost:8081' } as unknown as Env);
  expect([res.status, res.headers.get('access-control-allow-origin')]).toEqual([204, 'http://localhost:8081']);
});

test('IP ve toplam sınırı', async () => {
  const same = { ip: '5.5.5.5', limits: { PER_IP: 2 } as unknown as Partial<Env> };
  expect([(await speak(same))[0], (await speak(same))[0], (await speak(same))[0]]).toEqual([200, 200, 429]);
  expect(await speak({ limits: { TOTAL: 1 } as unknown as Partial<Env> })).toEqual([503, { error: 'busy' }]);
});

test('Model hatasında hak geri verilir', async () => {
  const device = crypto.randomUUID();
  const broken: Engine = { transcribe: async () => { throw new Error('kapalı'); }, evaluate: async () => ({ ...sampleFeedback, score: 11 }) };
  for (let i = 0; i < 7; i++) {
    expect(await speak({ device, engine: broken })).toEqual([502, { error: 'ai_failed' }]);
    expect(await evaluate(ask, { device, engine: broken })).toEqual([502, { error: 'ai_failed' }]);
  }
  expect(await speak({ device, engine: { ...good, transcribe: async () => ' ' } })).toEqual([422, { error: 'no_speech' }]);
  expect((await speak({ device }))[0]).toBe(200);
});

test('Yeni günde haklar yenilenir, eski kayıtlar silinir', async () => {
  const usage = env.USAGE.get(env.USAGE.idFromName('gun-testi'));
  const limit = [{ key: 'a', max: 1 }];
  expect([await usage.take('2026-12-25', limit), await usage.take('2026-12-25', limit), await usage.take('2026-12-26', limit), await usage.take('2026-12-26', limit)]).toEqual([null, 0, null, 0]);
  expect(dayOf(Date.UTC(2026, 11, 25, 20, 59))).toBe('2026-12-25');
  expect(dayOf(Date.UTC(2026, 11, 25, 21))).toBe('2026-12-26');
  expect([ipKey('1.2.3.4'), ipKey('2a02:1:2:3:4:5:6:7')]).toEqual(['1.2.3.4', '2a02:1:2:3']);
});
