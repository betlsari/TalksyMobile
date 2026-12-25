// Geri bildirim biçimi SOZLESME.md ve eval/schema/feedback.schema.json ile aynıdır.

export const levels = ['A2', 'B1', 'B2', 'C1'] as const;
export type Level = (typeof levels)[number];

export const levelTexts: Record<Level, { claim: string; praise: string }> = {
  A2: { claim: 'Kısa, basit cümleler kurarım', praise: 'Basit cümleler kurabiliyorsun' },
  B1: { claim: 'Yaşadıklarımı anlatırım', praise: 'Yaşadıklarını anlatabiliyorsun' },
  B2: { claim: 'Görüşümü savunurum', praise: 'Görüşünü savunabiliyorsun' },
  C1: { claim: 'Zor konularda akıcıyım', praise: 'Zor konularda akıcı konuşuyorsun' },
};

/** Çarktaki dilimler: kısa etiket ve konuşma konusu. */
export const topics = [
  { label: 'Hometown', title: 'Describe your hometown' },
  { label: 'Music', title: 'What music do you love?' },
  { label: 'Dream job', title: 'What is your dream job?' },
  { label: 'Birthday', title: 'Describe your last birthday' },
  { label: 'Homework', title: 'Is homework useful?' },
  { label: 'Travel', title: 'Describe a memorable trip' },
  { label: 'Best friend', title: 'Describe your best friend' },
  { label: 'City life', title: 'City or countryside?' },
  { label: 'Social media', title: 'Social media: good or bad?' },
  { label: 'Food', title: 'What is your favourite food?' },
];

/** Hata türünün ekranda görünen adı ve sonuç cümlesindeki hâli. */
const errorLabels: Record<string, [string, string]> = {
  tense: ['Geçmiş zaman', 'Geçmiş zamana'],
  subject_verb_agreement: ['Özne-fiil uyumu', 'Özne-fiil uyumuna'],
  article: ['Artikel', 'Artikellere'],
  preposition: ['Edat', 'Edatlara'],
  word_order: ['Kelime sırası', 'Kelime sırasına'],
  word_choice: ['Kelime seçimi', 'Kelime seçimine'],
  plural: ['Tekil / çoğul', 'Tekil ve çoğula'],
  other: ['Diğer', 'Ayrıntılara'],
};
const label = (type: string) => errorLabels[type] ?? errorLabels.other;
export const errorLabel = (type: string) => label(type)[0];

export type Mistake = { original: string; correction: string; explanation: string; type: string };
export type SpeechFeedback = {
  errors: Mistake[];
  better_phrases: { original: string; suggestion: string; explanation: string }[];
  vocabulary: { word: string; meaning_tr: string; example: string }[];
  score: number;
  study_topics: string[];
};

/** Biten bir konuşma ve geri bildirimi. */
export type Session = {
  topic: string;
  /** ISO tarih */
  date: string;
  level: Level;
  duration_sec: number;
  text: string;
  feedback: SpeechFeedback;
};

export const minutesOf = (seconds: number) => Math.min(99, Math.max(1, Math.round(seconds / 60)));
export const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

// Akıcılık ölçülerini sözleşme gereği uygulama hesaplar.
export const wordsPerMinute = (s: Session) => (s.duration_sec <= 0 ? 0 : Math.round((countWords(s.text) * 60) / s.duration_sec));
export const countFillers = (text: string) => (text.match(/\b(?:um|uh|er|hmm)\b|, like,|, you know,/gi) ?? []).length;

export const praise = (score: number) => (score >= 7 ? 'Güzel anlattın!' : score >= 5 ? 'İyi gidiyorsun!' : 'Devam et!');

export function summary(s: Session) {
  const fluent = wordsPerMinute(s) >= 70 ? 'Akıcıydın.' : 'Biraz daha hızlanabilirsin.';
  if (!s.feedback.errors.length) return `${fluent} Hiç hata bulamadım.`;
  return `${fluent} ${label(countErrors([s])[0].type)[1]} biraz daha dikkat.`;
}

/** Hata türlerini çoktan aza sayar; eşitlikte ilk görülen önde kalır. */
export function countErrors(sessions: Session[]) {
  const m = new Map<string, number>();
  for (const s of sessions) for (const e of s.feedback.errors) m.set(e.type, (m.get(e.type) ?? 0) + 1);
  return [...m].map(([type, n]) => ({ type, n })).sort((a, b) => b.n - a.n);
}

/**
 * Cümlenin vurgulanacak parçasını ayırır: önce, vurgulu kısım, sonra.
 * Cümlede {süslü ayraç} varsa o kısım, yoksa diğer cümleden farklı olan kelimeler.
 */
export function highlight(s: string, other: string): [string, string, string] {
  const m = /^(.*?)\{(.+?)\}(.*)$/.exec(s);
  if (m) return [m[1], m[2], m[3]];
  const a = s.split(' ');
  const b = other.replace(/[{}]/g, '').split(' ');
  let p = 0;
  let q = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p++;
  while (q < a.length - p && q < b.length - p && a[a.length - 1 - q] === b[b.length - 1 - q]) q++;
  if (p + q >= a.length) {
    if (a.join(' ') === b.join(' ')) return [s, '', ''];
    // Yalnızca kelime eklenmiş: eksik yerin iki yanındaki kelimeler vurgulanır.
    if (p > 0) p--;
    if (q > 0) q--;
  }
  const before = a.slice(0, p).join(' ');
  const after = a.slice(a.length - q).join(' ');
  return [before && `${before} `, a.slice(p, a.length - q).join(' '), after && ` ${after}`];
}
