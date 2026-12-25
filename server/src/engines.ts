import sampleFeedback from '../../eval/schema/ornek_cikti.json';
import { openai } from './openai';

export type Level = 'A2' | 'B1' | 'B2' | 'C1';
export type FeedbackRequest = { text: string; level: Level; topic: string; duration_sec: number | null };

/**
 * Yapay zekâ modeli. Yeni bir model bu iki işlevi yazar ve aşağıdaki ENGINES'e eklenir;
 * sunucunun geri kalanı ve uygulama değişmez.
 *
 * - signal: süre dolunca istek kesilir, fetch'e verilmeli.
 * - evaluate'in cevabı eval/schema/feedback.schema.json'a göre ayrıca denetlenir.
 * - Hata olursa throw yeterli. Hata mesajına konuşma metni yazılmamalı, mesaj kayıtlara geçer.
 */
export interface Engine {
  /** Konuşmayı, öğrencinin hatalarını düzeltmeden yazıya çevirir. Konuşma yoksa boş metin döner. */
  transcribe(audio: { data: ArrayBuffer; type: string }, signal: AbortSignal): Promise<string>;
  evaluate(request: FeedbackRequest, signal: AbortSignal): Promise<unknown>;
}

/** Model bağlanana kadar her sese aynı örnek cevabı verir. */
const sample: Engine = {
  async transcribe() {
    return 'Yesterday I go to school and um I am agree with my teacher about the homework. I had lunch with my friends and the lesson was very good.';
  },
  async evaluate() {
    return sampleFeedback;
  },
};

/** Anahtarlar env'den okunur (wrangler secret), koda yazılmaz. */
export const ENGINES: Record<string, (env: Env) => Engine> = {
  sample: () => sample,
  openai: (env) => openai({ key: (env as { OPENAI_API_KEY?: string }).OPENAI_API_KEY ?? '', model: env.OPENAI_MODEL }),
};
