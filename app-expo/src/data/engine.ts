import type { Level, Mistake, Session, SpeechFeedback } from './models';
import raw from './samples.json';

/** Değerlendirmenin neden yapılamadığı; ekranda görünen cümleler src/data/troubles.ts içinde. */
export type Trouble = 'offline' | 'timeout' | 'daily_limit' | 'busy' | 'no_speech' | 'failed';

export class EngineError extends Error {
  constructor(readonly trouble: Trouble) {
    super(trouble);
  }
}
export const troubleOf = (e: unknown): Trouble => (e instanceof EngineError ? e.trouble : 'failed');

/**
 * Konuşmayı yazıya çevirip geri bildirim üreten motorun arayüzü.
 *
 * serverEngine kendi sunucumuzla konuşur (server/), sampleEngine internetsiz örnek döndürür.
 */
export interface SpeechEngine {
  /** Konuşma başlamadan sorulur: internet ve günlük hak var mı? Yoksa EngineError fırlatır. */
  ready(): Promise<void>;
  /** Konuşmanın yazıya çevrilmiş hâli. audio: telefondaki ses dosyası (m4a), iş bitince silinir. */
  transcribe(a: { audio: string | null; topic: string; seconds: number }): Promise<{ text: string; seconds: number }>;
  /** Sözleşmedeki geri bildirim. Ekran bu sürede metni gösterir. */
  evaluate(a: { text: string; level: Level; topic: string; seconds: number }): Promise<SpeechFeedback>;
  /** Kullanıcının yanlış bulduğu düzeltmeyi ekibe gönderir. */
  report(a: { mistake: Mistake; level: Level; topic: string }): Promise<void>;
}

type Sample = Omit<Session, 'level' | 'date'>;
export const samples = raw as Sample[];
const find = (topic: string) => samples.find((s) => s.topic === topic) ?? samples[0];

/** Ses kaydını dinlemez: her konu için önceden yazılmış bir örnek döndürür. */
export const sampleEngine = (delay = 8000): SpeechEngine => ({
  async ready() {},
  async report() {},
  async transcribe({ topic }) {
    const s = find(topic);
    return { text: s.text, seconds: s.duration_sec };
  },
  async evaluate({ topic }) {
    await new Promise((r) => setTimeout(r, delay));
    return find(topic).feedback;
  },
});

/** Geçmiş ve ilerleme ekranları boş kalmasın diye son beş güne örnek kayıt. */
export const demoHistory = (now: Date): Session[] =>
  samples.slice(0, 5).map((s, i) => ({
    ...s,
    level: 'B1',
    date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - i, 12).toISOString(),
  }));
