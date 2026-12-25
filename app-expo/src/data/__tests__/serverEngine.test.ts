import { EngineError, troubleOf } from '../engine';
import { serverEngine } from '../serverEngine';

const engine = serverEngine({ url: 'https://s/', deviceId: async () => 'kimlik', read: async () => ({ data: new Uint8Array([1, 2]), type: 'audio/mp4' }) });
const answer = (status: number, body: string) => (globalThis.fetch = jest.fn(async () => new Response(body, { status })) as never);
const trouble = (p: Promise<unknown>) => p.then(() => 'sorun yok', troubleOf);
const real = globalThis.fetch;
beforeEach(() => jest.spyOn(console, 'warn').mockImplementation(() => {}));
afterEach(() => {
  globalThis.fetch = real;
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test('Ses ve metin doğru gönderilir', async () => {
  const f = answer(200, '{"text":"Hi"}');
  expect(await engine.transcribe({ audio: 'file:///a.m4a', topic: 'T', seconds: 40 })).toEqual({ text: 'Hi', seconds: 40 });
  expect(f).toHaveBeenLastCalledWith('https://s/v1/transcribe', expect.objectContaining({ method: 'POST', body: new Uint8Array([1, 2]), headers: { 'x-device-id': 'kimlik', 'content-type': 'audio/mp4' } }));
  await engine.evaluate({ text: 'Hi', level: 'B1', topic: 'T', seconds: 40 });
  expect(f).toHaveBeenLastCalledWith('https://s/v1/evaluate', expect.objectContaining({ body: '{"text":"Hi","level":"B1","topic":"T","duration_sec":40}' }));
  await engine.report({ mistake: { original: 'a', correction: 'b', explanation: 'c', type: 'tense' }, level: 'B1', topic: 'T' });
  expect(f).toHaveBeenLastCalledWith('https://s/v1/report', expect.objectContaining({ body: '{"level":"B1","topic":"T","type":"tense","original":"a","correction":"b","explanation":"c"}' }));
});

test('Sunucu hataları', async () => {
  for (const [status, code, want] of [[429, 'daily_limit', 'daily_limit'], [503, 'busy', 'busy'], [422, 'no_speech', 'no_speech'], [502, 'ai_failed', 'failed'], [400, 'bad_request', 'failed']] as const) {
    answer(status, JSON.stringify({ error: code }));
    expect(await trouble(engine.ready())).toBe(want);
  }
  answer(502, '<html>');
  expect(await trouble(engine.ready())).toBe('failed');
  expect(await trouble(engine.transcribe({ audio: null, topic: 'T', seconds: 1 }))).toBe('failed');
});

test('İnternet yok ve zaman aşımı', async () => {
  globalThis.fetch = jest.fn(async () => { throw new TypeError('Network request failed'); }) as never;
  expect(await trouble(engine.ready())).toBe('offline');
  jest.useFakeTimers();
  globalThis.fetch = jest.fn((_: string, { signal }: { signal: AbortSignal }) => new Promise((_ok, no) => signal.addEventListener('abort', () => no(new Error('aborted'))))) as never;
  const late = trouble(engine.ready());
  await jest.advanceTimersByTimeAsync(8000);
  expect(await late).toBe('timeout');
  expect(new EngineError('busy')).toBeInstanceOf(Error);
});
