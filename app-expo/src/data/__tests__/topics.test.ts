import { textWidth } from '../../ui/text';
import { levels } from '../models';
import { pickTopics, SLICES, topics } from '../topics';

const all = levels.flatMap((l) => topics[l]);

test('150 farklı konu, her seviyede yeterince', () => {
  expect(levels.map((l) => topics[l].length)).toEqual([40, 40, 40, 30]);
  expect(new Set(all.map((t) => t.title)).size).toBe(150);
  for (const l of levels) expect(new Set(topics[l].map((t) => t.label)).size).toBe(topics[l].length);
});

test('Etiketler dilime, konular ekrana sığar', () => {
  // Dilimde yazıya kalan yer: dış kenar 147, ortadaki düğme 44 birim.
  expect(all.filter((t) => textWidth(t.label, 13.8, 600, 0) > 96).map((t) => t.label)).toEqual([]);
  expect(all.filter((t) => t.title.length > 48).map((t) => t.title)).toEqual([]);
});

test('Çark: on farklı konu, son konuşulanlar gelmez', () => {
  const recent = topics.C1.slice(0, 25).map((t) => t.title);
  for (let i = 0; i < 50; i++) {
    const picked = pickTopics('C1', recent).map((t) => t.title);
    expect(new Set(picked).size).toBe(SLICES);
    // 30 konudan son 20'si dışarıda kalır, 10'u hep çarkta olur.
    for (const t of recent.slice(0, 20)) expect(picked).not.toContain(t);
  }
  expect(pickTopics('A2', ['Describe your hometown'])).toHaveLength(SLICES);
});
