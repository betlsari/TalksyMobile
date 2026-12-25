import { plain } from './lists';
import type { Mistake } from './models';

/** options: biri öğrencinin cümlesi, biri doğrusu; answer doğrunun sırası. */
export type QuizQuestion = { mistake: Mistake; options: [string, string]; answer: 0 | 1 };

const MOST = 10;
const same = (s: string) => plain(s).toLowerCase().replace(/[^\p{L}\p{N}']+/gu, ' ').trim();

export function ask(mistake: Mistake, random = Math.random): QuizQuestion {
  const [wrong, right] = [plain(mistake.original), plain(mistake.correction)];
  return random() < 0.5 ? { mistake, options: [right, wrong], answer: 0 } : { mistake, options: [wrong, right], answer: 1 };
}

/** Sorulabilecek hatalar: tekrarlar ve yalnızca noktalaması farklı olanlar çıkar, en yeni 10 hata kalır. */
export function quizable(mistakes: Mistake[]) {
  const seen = new Set<string>();
  return mistakes
    .filter((e) => {
      const key = same(e.original);
      if (!key || key === same(e.correction) || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, MOST);
}

/** Soruları karıştırır. */
export function makeQuiz(mistakes: Mistake[], random = Math.random): QuizQuestion[] {
  const list = quizable(mistakes).map((e) => ask(e, random));
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
