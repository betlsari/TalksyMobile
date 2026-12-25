import { EngineError, type SpeechEngine, type Trouble } from './engine';

/** Sunucu modeli en çok 60 saniye bekler; yükleme için pay bırakılır. */
const LONG = 90_000;
const SHORT = 8_000;
const known: readonly string[] = ['daily_limit', 'busy', 'no_speech'] satisfies Trouble[];

type Parts = { url: string; deviceId: () => Promise<string>; read: (uri: string) => Promise<{ data: Uint8Array<ArrayBuffer>; type: string }> };

/** Kendi sunucumuz (server/). İstek ve hata biçimleri server/README.md'de. */
export function serverEngine({ url, deviceId, read }: Parts): SpeechEngine {
  const base = url.replace(/\/+$/, '');

  async function call<T>(path: string, wait: number, body?: { data: BodyInit; type: string }): Promise<T> {
    const id = await deviceId();
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), wait);
    try {
      const res = await fetch(`${base}/v1/${path}`, {
        method: body ? 'POST' : 'GET',
        headers: { 'x-device-id': id, ...(body && { 'content-type': body.type }) },
        body: body?.data,
        signal: stop.signal,
      });
      const answer = await res.json().catch(() => null);
      if (res.ok && answer) return answer as T;
      if (stop.signal.aborted) throw new EngineError('timeout');
      const code = String(answer?.error);
      console.warn('Sunucu cevabı:', res.status, code);
      throw new EngineError(known.includes(code) ? (code as Trouble) : 'failed');
    } catch (e) {
      if (e instanceof EngineError) throw e;
      throw new EngineError(stop.signal.aborted ? 'timeout' : 'offline');
    } finally {
      clearTimeout(timer);
    }
  }

  const json = (body: object) => ({ data: JSON.stringify(body), type: 'application/json' });

  return {
    async report({ mistake: { original, correction, explanation, type }, level, topic }) {
      await call('report', SHORT, json({ level, topic, type, original, correction, explanation }));
    },
    async ready() {
      await call('quota', SHORT);
    },
    async transcribe({ audio, seconds }) {
      if (!audio) throw new EngineError('failed');
      const { text } = await call<{ text: string }>('transcribe', LONG, await read(audio));
      return { text, seconds };
    },
    evaluate: ({ text, level, topic, seconds }) =>
      call('evaluate', LONG, json({ text, level, topic, duration_sec: seconds })),
  };
}
