import { countWords, type Session } from './models';

/** Karşılaştırılan en çok ve en az konuşma sayısı. */
const MOST = 5;
const LEAST = 3;

export type Trend = { size: number; now: number; before: number; way: 'less' | 'same' | 'more' };

/**
 * Bir hata türü son konuşmalarda azaldı mı? sessions en yeniden eskiye sıralıdır; yeterince konuşma yoksa null.
 * Uzun konuşmada hata da çok olur: sayı ile kelime başına oran aynı yönü göstermiyorsa değişmedi sayılır.
 */
export function trend(sessions: Session[], type: string): Trend | null {
  const size = Math.min(MOST, Math.floor(sessions.length / 2));
  if (size < LEAST) return null;
  const measure = (list: Session[]) => {
    const n = list.reduce((sum, s) => sum + s.feedback.errors.filter((e) => e.type === type).length, 0);
    return { n, rate: n / Math.max(1, list.reduce((sum, s) => sum + countWords(s.text), 0)) };
  };
  const a = measure(sessions.slice(0, size));
  const b = measure(sessions.slice(size, size * 2));
  const way = a.n < b.n && a.rate < b.rate ? 'less' : a.n > b.n && a.rate > b.rate ? 'more' : 'same';
  return { size, now: a.n, before: b.n, way };
}
