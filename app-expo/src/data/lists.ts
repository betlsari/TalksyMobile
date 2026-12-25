import type { Mistake } from './models';

/** Örnek kayıtlardaki {vurgu} işaretlerini siler. */
export const plain = (s: string) => s.replace(/[{}]/g, '');

const letters = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}'-]/gu, '');

/** İki kelime aynı kelimenin çekimleri mi? Kökü benzerse evet: throw / threw, study / studies. */
function sameWord(word: string, other: string) {
  if (word.length < 4) return word === other;
  let n = 0;
  while (n < word.length && word[n] === other[n]) n++;
  return n >= Math.max(3, word.length - 2);
}

/** Örnek cümlede öğretilen kelimeyi bulur: önce, kelime, sonra. Bulamazsa hiçbir yeri vurgulamaz. */
export function findWord(example: string, word: string): [string, string, string] {
  const want = word.split(/\s+/).map(letters).filter(Boolean);
  const tokens = [...example.matchAll(/\S+/g)];
  let best = { hits: 0, at: 0 };
  for (let i = 0; i + want.length <= tokens.length; i++) {
    const found = want.map((_, j) => letters(tokens[i + j][0]));
    // Kalıbın başındaki düzensiz fiilin yalnızca ilk harfi tutabilir: grow up / grew up.
    const hits = want.filter((w, j) => sameWord(w, found[j]) || (j === 0 && want.length > 1 && w[0] === found[0][0])).length;
    if (hits > best.hits) best = { hits, at: i };
  }
  if (!want.length || best.hits <= want.length / 2) return [example, '', ''];
  const last = tokens[best.at + want.length - 1];
  const start = tokens[best.at].index;
  // Sondaki noktalama vurguya girmez.
  const end = last.index + last[0].replace(/[^\p{L}\p{N}]+$/u, '').length;
  return [example.slice(0, start), example.slice(start, end), example.slice(end)];
}

// Çalışma konusunun hangi hata türlerini anlattığı, en olasıdan başlayarak. İlk uyan satır geçerlidir.
const kinds: [RegExp, string[]][] = [
  [/uyum|agreement|there is|there are|has \/ have|have \/ has/, ['subject_verb_agreement']],
  [/geniş zaman|present simple/, ['subject_verb_agreement', 'tense']],
  [/zaman|düzensiz fiil|tense|past|perfect|irregular|future|since/, ['tense']],
  [/edat|preposition/, ['preposition']],
  [/çoğul|tekil|sayıl|plural|countable/, ['plural']],
  [/artikel|article/, ['article']],
  [/sıra|word order/, ['word_order']],
  [/kelime|fiil kalıb|word choice|collocation|verb pattern/, ['word_choice']],
];

/** Her çalışma konusunun yanına o konuşmadaki ilgili hatayı koyar. Emin olunamazsa örnek gösterilmez; bir hata iki kez kullanılmaz. */
export function studyList(topics: string[], errors: Mistake[]): { title: string; example?: Mistake }[] {
  const left = [...errors];
  return topics.map((topic) => {
    const types = kinds.find(([re]) => re.test(topic.toLocaleLowerCase('tr')))?.[1] ?? [];
    const type = types.find((t) => left.some((e) => e.type === t));
    const i = left.findIndex((e) => e.type === type);
    // İngilizce terimlerin (there is, irregular) ilk harfi "İ" olmasın.
    const title = topic.charAt(0) === 'i' ? topic : topic.charAt(0).toLocaleUpperCase('tr') + topic.slice(1);
    return { title, example: i < 0 ? undefined : left.splice(i, 1)[0] };
  });
}
