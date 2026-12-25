import { demoHistory, samples } from '../engine';
import { levelFor, questions } from '../levelTest';
import { countErrors, countFillers, errorLabel, highlight, withoutMistake } from '../models';
import { topics } from '../topics';
import { averageScore, dayLabel, monthDays, monthsBetween, streak, totalMinutes, week } from '../stats';

test('Vurgulanacak kısım', () => {
  expect(highlight('On that day I {wake up} early.', '')).toEqual(['On that day I ', 'wake up', ' early.']);
  // Modelin ayraçsız çıktısı
  expect(highlight('Yesterday I go to school', 'Yesterday I went to school')).toEqual(['Yesterday I ', 'go', ' to school']);
  expect(highlight('We listened music all day', 'We listened to music all day')).toEqual(['We ', 'listened music', ' all day']);
  expect(highlight('We listened to music all day', 'We listened music all day')).toEqual(['We listened ', 'to', ' music all day']);
  expect(highlight('Same text', 'Same text')).toEqual(['Same text', '', '']);
  expect(highlight('go', 'went')).toEqual(['', 'go', '']);
});

test('Söylenmeyen hata konuşmadan ve sayımdan çıkar', () => {
  const [s] = demoHistory(new Date());
  const [first, ...rest] = s.feedback.errors;
  const next = withoutMistake(s, first);
  expect(next.feedback.errors).toEqual(rest);
  expect(s.feedback.errors).toHaveLength(rest.length + 1);
  expect(countErrors([next]).reduce((n, e) => n + e.n, 0)).toBe(rest.length);
});

test('Seviye testi', () => {
  expect(Array.from({ length: 11 }, (_, i) => levelFor(i))).toEqual(['A2', 'A2', 'A2', 'A2', 'B1', 'B1', 'B1', 'B2', 'B2', 'C1', 'C1']);
  expect(questions).toHaveLength(10);
  for (const q of questions) expect(q.options[q.answer]).toBeTruthy();
});

test('Örneklerin konusu B1 listesinde var', () => {
  const titles = topics.B1.map((t) => t.title);
  for (const s of samples) expect(titles).toContain(s.topic);
});

test('Örnekler sözleşmeye uyuyor', () => {
  for (const { feedback: f } of samples) {
    expect(f.score).toBeGreaterThanOrEqual(1);
    expect(f.score).toBeLessThanOrEqual(10);
    expect(f.errors.length).toBeGreaterThan(0);
    for (const e of f.errors) expect(errorLabel(e.type)).not.toBe(e.type);
  }
  expect(countFillers('I was, um, happy and, like, tired.')).toBe(2);
});

test('Seri, hafta ve günler', () => {
  const now = new Date(2026, 11, 12, 20);
  const s = demoHistory(now);
  expect(streak(s, now)).toBe(5);
  expect(week(s, now)).toEqual([false, true, true, true, true, true, false]);
  expect([totalMinutes(s), averageScore(s)]).toEqual([9, 6.8]);
  expect(countErrors(s).slice(0, 4).map(({ type, n }) => [type, n])).toEqual([['tense', 8], ['preposition', 5], ['plural', 4], ['subject_verb_agreement', 3]]);
  expect(dayLabel(s[1].date, now)).toBe('Dün');
  expect(streak(s, new Date(2026, 11, 13, 9))).toBe(5); // bugün henüz bitmedi
  expect(streak(s, new Date(2026, 11, 14, 9))).toBe(0);
});

test('Takvim ayları', () => {
  const now = new Date(2026, 1, 2, 20);
  const s = demoHistory(now); // 2 Şubat'tan 29 Ocak'a
  const talked = (month: Date) => monthDays(s, month).days.flatMap((d, i) => (d.length ? [i + 1] : []));
  expect(talked(new Date(2026, 1, 1))).toEqual([1, 2]);
  expect(talked(new Date(2026, 0, 1))).toEqual([29, 30, 31]);
  expect([monthDays(s, new Date(2026, 1, 1)).lead, monthDays(s, new Date(2026, 1, 1)).days.length]).toEqual([6, 28]);
  expect(monthDays([], new Date(2028, 1, 1)).days).toHaveLength(29);
  expect([monthsBetween(new Date(2026, 0, 31), now), monthsBetween(now, new Date(2027, 0, 5)), monthsBetween(now, now)]).toEqual([1, 11, 0]);
  expect(dayLabel(s[4].date, new Date(2027, 0, 5))).toBe('29 Ocak 2026');
});
