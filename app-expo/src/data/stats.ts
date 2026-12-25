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
  const year = d.getFullYear() === now.getFullYear() ? '' : ` ${d.getFullYear()}`;
  return `${d.getDate()} ${monthName(d)}${year}`;
}

export const monthName = (d: Date) => months[d.getMonth()];

/** Ayın her günündeki konuşmalar. lead: pazartesiden ayın ilk gününe kadar boş kalan kutu sayısı. */
export function monthDays(sessions: Session[], month: Date) {
  const [y, mo] = [month.getFullYear(), month.getMonth()];
  const days: Session[][] = Array.from({ length: new Date(y, mo + 1, 0).getDate() }, () => []);
  for (const s of sessions) {
    const d = new Date(s.date);
    if (d.getFullYear() === y && d.getMonth() === mo) days[d.getDate() - 1].push(s);
  }
  return { lead: (new Date(y, mo, 1).getDay() + 6) % 7, days };
}

/** İlk konuşmanın olduğu aya kaç ay geri gidilebilir? */
export const monthsBetween = (sessions: Session[], now: Date) =>
  sessions.reduce((n, s) => {
    const d = new Date(s.date);
    return Math.max(n, (now.getFullYear() - d.getFullYear()) * 12 + now.getMonth() - d.getMonth());
  }, 0);
