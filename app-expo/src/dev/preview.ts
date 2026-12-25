import { demoHistory } from '../data/engine';
import { SLICES, topics } from '../data/topics';
import type { Saved } from '../data/store';
import type { Routes } from '../nav';

/**
 * Yalnızca geliştirirken, tarayıcıda: http://localhost:8081/?ekran=Sonuc
 * Ekranı onaylanan tasarımdaki hâliyle açar; tasarım görselleriyle karşılaştırmak için.
 */
const topic = 'Describe your last birthday';
const wheel = topics.B1.slice(0, SLICES);
const now = new Date(2026, 11, 12, 18);
const sessions = demoHistory(now);
const session = sessions[0];
/** Takvimde önceki aylar, hata türünde karşılaştırma görünsün. */
const older = [new Date(2026, 10, 23), new Date(2026, 10, 9), new Date(2026, 7, 4)].flatMap(demoHistory);

type Shot = { [R in keyof Routes]: { name: R; params: Routes[R] } }[keyof Routes];
const shots: Record<string, Shot> = {
  Main: { name: 'Level', params: undefined },
  SeviyeTesti: { name: 'LevelTest', params: { start: 3, picked: 2 } },
  SeviyeSonucu: { name: 'LevelResult', params: { level: 'B1' } },
  Cark: { name: 'Home', params: { topics: wheel } },
  KonuCikti: { name: 'Home', params: { win: 3, topics: wheel } },
  Sure: { name: 'Duration', params: { topic } },
  Hazirlik: { name: 'Prepare', params: { topic, minutes: 1, frozen: 14 } },
  Kayit: { name: 'Record', params: { topic, minutes: 1, frozen: 38 } },
  Degerlendirme: { name: 'Evaluating', params: { topic, seconds: 60, audio: null } },
  Hata1: { name: 'Mistakes', params: { session } },
  HataGecis: { name: 'Mistakes', params: { session, start: 202 / 354 } },
  Hata4: { name: 'Mistakes', params: { session, start: 3 } },
  Sonuc: { name: 'Result', params: { session } },
  Quiz: { name: 'Quiz', params: { mistakes: session.feedback.errors, session } },
  Oneriler: { name: 'Tips', params: { session } },
  Konusma: { name: 'Session', params: { session } },
  Gecmis: { name: 'Home', params: { tab: 1 } },
  Takvim: { name: 'Calendar', params: undefined },
  HataTuru: { name: 'ErrorType', params: { type: 'tense' } },
  Ayarlar: { name: 'Settings', params: undefined },
  Ilerleme: { name: 'Home', params: { tab: 2 } },
};

export function findPreview(search: string) {
  const shot = shots[new URLSearchParams(search).get('ekran') ?? ''];
  if (!shot) return null;
  const saved: Saved = { level: 'B1', sessions: ['Calendar', 'ErrorType'].includes(shot.name) ? [...sessions, ...older] : sessions, consent: true, started: new Date(2026, 6, 20, 12).toISOString() };
  return { shot, saved, now: () => now };
}
