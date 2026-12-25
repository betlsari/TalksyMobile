import type { Level } from './models';

/** before boşluktan önceki, after sonraki kısım; answer doğru şıkkın sırası. */
export type Question = { before: string; after: string; options: string[]; answer: number };

/**
 * Kolaydan zora 10 soru: 1-3 A2, 4-6 B1, 7-8 B2, 9-10 C1.
 * Taslaktır; yayından önce bir İngilizce öğretmeni kontrol etmeli.
 */
export const questions: Question[] = [
  { before: 'She ', after: ' to school by bus every day.', options: ['go', 'goes', 'going', 'gone'], answer: 1 },
  { before: 'We ', after: ' a great film last night.', options: ['see', 'seen', 'saw', 'are seeing'], answer: 2 },
  { before: 'This bag is ', after: ' than mine.', options: ['cheaper', 'cheap', 'cheapest', 'more cheap'], answer: 0 },
  { before: 'I ', after: ' in Ankara since 2019.', options: ['live', 'am living', 'have lived', 'lived'], answer: 2 },
  { before: 'If it rains tomorrow, we ', after: ' at home.', options: ['stayed', 'will stay', 'would stay', 'staying'], answer: 1 },
  { before: 'I was cooking when the phone ', after: '.', options: ['rings', 'was ringing', 'has rung', 'rang'], answer: 3 },
  { before: 'If I had more time, I ', after: ' a new language.', options: ['would learn', 'will learn', 'learned', 'had learned'], answer: 0 },
  { before: 'The report ', after: ' by the time you arrive.', options: ['finishes', 'is finishing', 'will have been finished', 'has finished'], answer: 2 },
  { before: 'Not only ', after: ' late, but he also forgot the tickets.', options: ['he was', 'was he', 'he had', 'did he'], answer: 1 },
  { before: 'I would rather you ', after: ' anyone about this.', options: ["don't tell", "won't tell", 'not tell', "didn't tell"], answer: 3 },
];

/** Doğru sayısından seviye: 0-3 A2, 4-6 B1, 7-8 B2, 9-10 C1. */
export const levelFor = (correct: number): Level => (correct <= 3 ? 'A2' : correct <= 6 ? 'B1' : correct <= 8 ? 'B2' : 'C1');
