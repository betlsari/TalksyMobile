import schema from '../../eval/schema/feedback.schema.json';
import prompt from '../../eval/prompts/v2.md';
import type { Engine, FeedbackRequest } from './engines';

const API = 'https://api.openai.com/v1';
const SPEECH_MODEL = 'gpt-transcribe';

/** Model öğrencinin hatasını düzeltirse gösterecek hata kalmaz; yönerge bunu engellemek için. */
export const VERBATIM =
  'An English learner is speaking. Write down exactly the words they say. Do not correct grammar, wrong verb forms, missing words or wrong plurals. Keep filler words such as um and uh, and repeated words.';

type Settings = { key: string; model: string };

/** Cevabın gövdesi hata mesajına yazılmaz: içinde konuşma metni olabilir, mesaj kayıtlara geçer. */
async function post(path: string, key: string, body: FormData | string, signal: AbortSignal): Promise<any> {
  const res = await fetch(`${API}/${path}`, {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, ...(typeof body === 'string' && { 'content-type': 'application/json' }) },
    body,
    signal,
  });
  if (!res.ok) {
    const answer = await res.json<any>().catch(() => null);
    throw new Error(`OpenAI ${path}: ${res.status} ${answer?.error?.code ?? answer?.error?.type ?? ''}`.trim());
  }
  return res.json();
}

/** Karşılaştırma için: küçük harf, noktalama yok, tek boşluk. */
const bare = (s: string) => ` ${s.toLowerCase().replace(/’/g, "'").replace(/[^\p{L}\p{N}']+/gu, ' ').trim()} `;

/** Tek seferde doldurulur: konuşmada "$topic" gibi bir şey geçse de yeniden doldurulmaz. */
export const fillPrompt = (r: FeedbackRequest) => prompt.replace(/\$(level|topic|text)\b/g, (_, k: 'level' | 'topic' | 'text') => r[k]);

type Answer = {
  errors: { original: string; correction: string }[];
  better_phrases: { original: string; suggestion: string }[];
};

/** Metinde geçmeyen ya da hiçbir şeyi değiştirmeyen düzeltmeler atılır: öğrenciye söylemediği hata gösterilmez. */
export function dropInvented<T extends Answer>(answer: T, text: string): T {
  const said = bare(text);
  const real = (from: string, to: string) => bare(from).trim() !== '' && said.includes(bare(from)) && bare(from) !== bare(to);
  return {
    ...answer,
    errors: answer.errors.filter((e) => real(e.original, e.correction)),
    better_phrases: answer.better_phrases.filter((p) => real(p.original, p.suggestion)),
  };
}

const { $schema: _s, $id: _i, title: _t, ...format } = schema;

export function openai({ key, model }: Settings): Engine {
  if (!key) throw new Error('OPENAI_API_KEY yok (server/.dev.vars ya da wrangler secret)');
  return {
    async transcribe({ data, type }, signal) {
      const form = new FormData();
      form.append('file', new File([data], type === 'audio/webm' ? 'speech.webm' : 'speech.m4a', { type }));
      form.append('model', SPEECH_MODEL);
      form.append('languages[]', 'en');
      form.append('prompt', VERBATIM);
      const { text } = await post('audio/transcriptions', key, form, signal);
      if (typeof text !== 'string') throw new Error('OpenAI ses cevabında metin yok');
      // Sessiz kayıtta model yönergeyi konuşma sanıp geri yazabilir.
      return bare(text).trim() && !bare(VERBATIM).includes(bare(text)) ? text : '';
    },

    async evaluate(request, signal) {
      const body = {
        model,
        input: fillPrompt(request),
        reasoning: { effort: 'low' },
        max_output_tokens: 8000,
        store: false,
        text: { format: { type: 'json_schema', name: 'feedback', strict: true, schema: format } },
      };
      const answer = await post('responses', key, JSON.stringify(body), signal);
      if (answer.status !== 'completed') throw new Error(`OpenAI cevabı yarım: ${answer.incomplete_details?.reason ?? answer.status}`);
      const parts = (answer.output ?? []).filter((o: any) => o.type === 'message').flatMap((o: any) => o.content ?? []);
      const json = parts.filter((p: any) => p.type === 'output_text').map((p: any) => p.text).join('');
      if (!json) throw new Error(parts.some((p: any) => p.type === 'refusal') ? 'OpenAI cevap vermeyi reddetti' : 'OpenAI cevabı boş');
      let feedback;
      try {
        feedback = JSON.parse(json);
      } catch {
        throw new Error('OpenAI cevabı JSON değil'); // JSON.parse'ın mesajı metinden parça taşır
      }
      return dropInvented(feedback, request.text);
    },
  };
}
