/** Onaylanan tasarımın renkleri (app/mockups). */
export const C = {
  ink: '#151A45',
  muted: '#5A6087',
  line: '#E4E7F5',
  white: '#FFFFFF',
  blue: '#2B50FF',
  blueSoft: '#7FA4FF',
  sky: '#8ACBFF',
  pink: '#FF7FA6',
  peach: '#FFB07C',
  lilac: '#C3B5FF',
  tint: '#EEF2FF',
  amber: '#FFC27A',
  rose: '#FF5C88',
  wrong: '#C4144F',
  wrongBg: '#FFE4EC',
  right: '#08704F',
  rightBg: '#D9F7EA',
  skyBg: '#DCEEFF',
  pinkBg: '#FFE3EA',
  lilacBg: '#E9E4FF',
  peachBg: '#FFF0E4',
};

/** Yön (start, end) verilmezse yukarıdan aşağıya. */
export type Grad = { colors: [string, string, ...string[]]; locations?: [number, number, ...number[]]; start?: [number, number]; end?: [number, number] };
const across = (a: string, b: string): Grad => ({ colors: [a, b], start: [0, 0.5], end: [1, 0.5] });

export const G: Record<'day' | 'sunset' | 'night' | 'warm' | 'warmBar' | 'mistakeBar' | 'waitBar' | 'unknown', Grad> = {
  day: { colors: ['#2448F5', '#4F86FF', '#86BDFF'], locations: [0, 0.62, 1] },
  sunset: { colors: ['#FFC58F', '#FF9C93', '#FF7FA6'], locations: [0, 0.55, 1] },
  night: { colors: ['#0E1240', '#1B2270'] },
  warm: { colors: [C.amber, '#FF6A8E'] },
  warmBar: across(C.amber, C.rose),
  mistakeBar: across(C.peach, C.rose),
  waitBar: across('#FFE0BD', C.amber),
  unknown: { colors: ['#FFD3AC', '#FFB3C8'], start: [-0.01, 0.18], end: [1.01, 0.82] },
};
