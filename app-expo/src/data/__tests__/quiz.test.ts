import { samples } from '../engine';
import { ask, makeQuiz, quizable } from '../quiz';

const e = (original: string, correction: string) => ({ original, correction, explanation: '', type: 'tense' });

test('Quiz öğrencinin hatalarından kurulur', () => {
  for (const s of samples) {
    const quiz = makeQuiz(s.feedback.errors);
    expect(quiz).toHaveLength(s.feedback.errors.length);
    for (const q of quiz) {
      expect(q.options[q.answer]).toBe(q.mistake.correction.replace(/[{}]/g, ''));
      expect(q.options[1 - q.answer]).toBe(q.mistake.original.replace(/[{}]/g, ''));
    }
  }
  expect(ask(e('I go', 'I went'), () => 0.1).answer).toBe(0);
  expect(ask(e('I go', 'I went'), () => 0.9).answer).toBe(1);
});

test('Tekrarlar ve yalnızca noktalaması farklı olanlar sorulmaz; en çok 10 soru', () => {
  expect(quizable([e('I {go}.', 'I {went}.'), e('I go', 'I went'), e('Hi, there', 'Hi there.')])).toHaveLength(1);
  expect(quizable(Array.from({ length: 30 }, (_, i) => e(`I go ${i}`, `I went ${i}`)))).toHaveLength(10);
  expect(makeQuiz([])).toEqual([]);
});
