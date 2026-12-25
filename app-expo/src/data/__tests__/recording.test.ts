import { check, loudness } from '../recording';

test('Ses düzeyi 0-1 arasında kalır', () => {
  expect([undefined, -160, -50, -15, 0].map((db) => loudness(db))).toEqual([0, 0, 0, 1, 1]);
  expect(loudness(-32.5)).toBeCloseTo(0.5);
});

test('Kısa ve sessiz kayıt değerlendirilmez', () => {
  expect(check(2, -10)).toBe('short');
  expect(check(30, -160)).toBe('silent');
  expect(check(30, -20)).toBeNull();
  expect(check(30, null)).toBeNull(); // ses düzeyi ölçülemedi
});
