import { minutesOf, type Session } from './models';

const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const shift = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
const daysOf = (sessions: Session[]) => new Set(sessions.map((s) => key(new Date(s.date))));

/** Aralıksız konuşulan gün sayısı. Bugün henüz konuşulmadıysa dünden sayılır. */
export function streak(sessions: Session[], now: Date) {
  const days = daysOf(sessions);
  let back = days.has(key(now)) ? 0 : 1;
  let n = 0;
  while (days.has(key(shift(now, -back)))) {
    n++;
    back++;
  }
  return n;
}

/** Bu haftanın pazartesiden pazara konuşulan günleri. */
export function week(sessions: Session[], now: Date) {
  const days = daysOf(sessions);
  const monday = -((now.getDay() + 6) % 7);
  return Array.from({ length: 7 }, (_, i) => days.has(key(shift(now, monday + i))));
}

export const totalMinutes = (sessions: Session[]) => sessions.reduce((n, s) => n + minutesOf(s.duration_sec), 0);
export const averageScore = (sessions: Session[]) =>
  sessions.length ? sessions.reduce((n, s) => n + s.feedback.score, 0) / sessions.length : 0;

const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export function dayLabel(date: string, now: Date) {
  const d = new Date(date);
  if (key(d) === key(now)) return 'Bugün';
  if (key(d) === key(shift(now, -1))) return 'Dün';
  return `${d.getDate()} ${months[d.getMonth()]}`;
}
