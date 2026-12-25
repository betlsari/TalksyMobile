import { demoHistory } from '../engine';
import { errorLabel, highlight, type Session } from '../models';
import { rules } from '../rules';
import { trend } from '../trend';

const base = demoHistory(new Date(2026, 11, 12))[0];
const talk = (n: number, words = 100): Session => ({
  ...base,
  text: Array(words).fill('a').join(' '),
  feedback: { ...base.feedback, errors: Array(n).fill({ original: 'a', correction: 'b', explanation: '', type: 'tense' }) },
});

test('Hata azaldı mı?', () => {
  expect(trend([1, 1, 1, 1, 1].map((n) => talk(n)), 'tense')).toBeNull();
  expect(trend([0, 1, 0, 2, 2, 2].map((n) => talk(n)), 'tense')).toEqual({ size: 3, now: 1, before: 6, way: 'less' });
  expect(trend([2, 2, 2, 0, 0, 0].map((n) => talk(n)), 'tense')?.way).toBe('more');
  expect(trend([1, 1, 1, 1, 1, 1].map((n) => talk(n)), 'plural')).toEqual({ size: 3, now: 0, before: 0, way: 'same' });
  // Konuşmalar uzadığı için hata sayısı arttıysa kötüleşti denmez.
  expect(trend([talk(2, 500), talk(2, 500), talk(2, 500), talk(1), talk(1), talk(1)], 'tense')?.way).toBe('same');
  // En çok son 5 ile önceki 5 karşılaştırılır.
  expect(trend(Array(30).fill(talk(1)), 'tense')?.size).toBe(5);
});

test('"Diğer" dışındaki her hata türünün kuralı var', () => {
  const types: string[] = require('../../../../eval/schema/feedback.schema.json').properties.errors.items.properties.type.enum;
  for (const type of types.filter((t) => t !== 'other')) {
    expect([type, rules[type]?.examples.length]).toEqual([type, 2]);
    expect(errorLabel(type)).not.toBe('Diğer');
    for (const { wrong, right } of rules[type]!.examples) {
      expect(highlight(wrong, right)[1]).toBeTruthy();
      expect(highlight(right, wrong)[1]).toBeTruthy();
      expect(wrong).not.toBe(right);
    }
  }
});
