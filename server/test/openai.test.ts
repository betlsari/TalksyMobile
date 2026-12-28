import { afterEach, expect, test, vi } from 'vitest';

import sampleFeedback from '../../eval/schema/ornek_cikti.json';
import { dropInvented, fillPrompt, openai, VERBATIM } from '../src/openai';

const engine = openai({ key: 'test-key', model: 'test-model' });
const signal = new AbortController().signal;
const text = 'Yesterday I go to school and um I am agree with my teacher. The lesson was very good.';
const ask = { text, level: 'B1' as const, topic: 'School', duration_sec: 20 };
const message = (content: object[], status = 'completed') => ({ status, output: [{ type: 'reasoning' }, { type: 'message', content }] });

afterEach(() => vi.unstubAllGlobals());

/** OpenAI yerine geçer; gönderilen isteği döndürür. */
function answerWith(body: unknown, status = 200) {
  const fake = vi.fn(async (_url: string, _init: RequestInit) => Response.json(body, { status }));
  vi.stubGlobal('fetch', fake);
  return () => ({ url: fake.mock.calls[0][0], init: fake.mock.calls[0][1] });
}

test('Ses, düzeltmeden yazma yönergesiyle gönderilir', async () => {
  const sent = answerWith({ text });
  expect(await engine.transcribe({ data: new ArrayBuffer(10), type: 'audio/webm' }, signal)).toBe(text);
  const { url, init } = sent();
  const form = init.body as FormData;
  expect(url).toBe('https://api.openai.com/v1/audio/transcriptions');
  expect(init.headers).toEqual({ authorization: 'Bearer test-key' });
  expect([form.get('model'), form.get('prompt'), (form.get('file') as File).name]).toEqual(['gpt-transcribe', VERBATIM, 'speech.webm']);
});

test('Konuşma yoksa boş metin döner', async () => {
  for (const said of ['', ' . ', VERBATIM, 'Do not correct grammar, wrong verb forms, missing words or wrong plurals.']) {
    answerWith({ text: said });
    expect(await engine.transcribe({ data: new ArrayBuffer(10), type: 'audio/mp4' }, signal)).toBe('');
  }
});

test('Değerlendirme: istek şemayla gider, konuşma saklanmaz', async () => {
  const sent = answerWith(message([{ type: 'output_text', text: JSON.stringify(sampleFeedback) }]));
  expect(await engine.evaluate(ask, signal)).toEqual(sampleFeedback);
  const body = JSON.parse(sent().init.body as string);
  expect(body).toMatchObject({ model: 'test-model', store: false, text: { format: { type: 'json_schema', strict: true } } });
  expect(body.input).toContain(text);
  expect(body.input).not.toMatch(/\$(level|topic|text)/);
});

test('Uydurma ve boş düzeltmeler atılır', () => {
  const error = (original: string, correction: string) => ({ original, correction });
  const { errors, better_phrases } = dropInvented(
    {
      errors: [error('yesterday I go', 'yesterday I went'), error('She have a car', 'She has a car'), error('go to schoo', 'x'), error('I am agree', 'I am agree.')],
      better_phrases: [{ original: 'The lesson was very good.', suggestion: 'I loved the lesson.' }, { original: 'It was nice', suggestion: 'It was lovely' }],
    },
    text,
  );
  expect(errors.map((e) => e.original)).toEqual(['yesterday I go']);
  expect(better_phrases).toHaveLength(1);
});

test('Konuşmadaki $ işaretleri yönergeyi bozmaz', () => {
  expect(fillPrompt({ ...ask, text: "It costs $5, $topic and $' $&" })).toContain("It costs $5, $topic and $' $&");
});

test('Hata mesajlarında konuşma metni olmaz', async () => {
  const failures: [unknown, number, RegExp][] = [
    [{ error: { code: 'invalid_api_key', message: text } }, 401, /401 invalid_api_key/],
    [{ status: 'incomplete', incomplete_details: { reason: 'max_output_tokens' } }, 200, /max_output_tokens/],
    [message([{ type: 'refusal', refusal: text }]), 200, /reddetti/],
    [message([{ type: 'output_text', text }]), 200, /JSON değil/],
  ];
  for (const [body, status, expected] of failures) {
    answerWith(body, status);
    const e = await engine.evaluate(ask, signal).then(() => null, (x: Error) => x);
    expect(e?.message).toMatch(expected);
    expect(e?.message).not.toContain('school');
  }
  expect(() => openai({ key: '', model: 'm' })).toThrow('OPENAI_API_KEY');
});
