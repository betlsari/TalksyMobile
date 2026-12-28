import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { consentKey } from '../config';
import { demoHistory, samples, type SpeechEngine } from './engine';
import { levels, type Level, type Session } from './models';

/** Seviye ve geçmiş; telefonda saklanır, hesap gerekmez. Telefonun kendi yedeğine de girer (app.json). */
export type Saved = {
  level: Level | null;
  sessions: Session[];
  /** Sesin sunucuya ve yapay zekâ servisine gönderilmesine onay verdi mi? */
  consent: boolean;
  /** Uygulamanın ilk açıldığı gün; takvim bu günden başlar. Geçmiş silinse de değişmez. */
  started: string;
};

const save = (key: string, value: string) => AsyncStorage.setItem(key, value).catch((e) => console.warn('Kaydedilemedi', e));

/** Örnek motorun ürettiği konuşma mı? Kullanıcı bu metinleri kendisi söylemedi. */
const isSample = (s: Session) => samples.some((x) => x.text === s.text);

/**
 * demo: örnek motorla geçmiş ve ilerleme ekranları boş görünmesin.
 * Sunucuya bağlıyken telefonda kalmış örnek konuşmalar gösterilmez, sonraki kayıtta silinir.
 */
export async function loadSaved(demo: boolean): Promise<Saved> {
  let level: Level | null = null;
  let sessions: Session[] | null = null;
  let consent = false;
  let started: string | null = null;
  try {
    const code = await AsyncStorage.getItem('level');
    level = levels.find((l) => l === code) ?? null;
    sessions = JSON.parse((await AsyncStorage.getItem('sessions')) ?? 'null');
    consent = (await AsyncStorage.getItem('consent')) === consentKey;
    started = await AsyncStorage.getItem('started');
  } catch (e) {
    console.warn('Kayıtlar okunamadı', e);
  }
  let talks = sessions ?? (demo ? demoHistory(new Date()) : []);
  if (!demo && talks.some(isSample)) {
    talks = talks.filter((s) => !isSample(s));
    started = null; // örnek geçmişin ilk günü olabilir
  }
  if (!started) {
    // Bu bilgi tutulmadan önce konuşmuş olabilir: en eski konuşma daha önceyse o gün sayılır.
    started = talks.reduce((first, s) => (s.date < first ? s.date : first), new Date().toISOString());
    save('started', started);
  }
  return { level, consent, started, sessions: talks };
}

type Store = Saved & {
  engine: SpeechEngine;
  now: () => Date;
  setLevel: (l: Level) => void;
  /** En yeni konuşma başa eklenir. */
  add: (s: Session) => void;
  /** Aynı tarihli konuşmanın yerine geçer. */
  update: (s: Session) => void;
  clearHistory: () => void;
  setConsent: (given: boolean) => void;
};
const Ctx = createContext<Store | null>(null);

type Props = { engine: SpeechEngine; initial: Saved; now?: () => Date; children: ReactNode };
const realNow = () => new Date();

export function StoreProvider({ engine, initial, now = realNow, children }: Props) {
  const [level, setLevel] = useState(initial.level);
  const [sessions, setSessions] = useState(initial.sessions);
  const [consent, setConsent] = useState(initial.consent);
  const store = useMemo<Store>(
    () => ({
      engine,
      now,
      started: initial.started,
      level,
      sessions,
      consent,
      setLevel(l) {
        setLevel(l);
        save('level', l);
      },
      add(s) {
        const next = [s, ...sessions];
        setSessions(next);
        save('sessions', JSON.stringify(next));
      },
      update(s) {
        const next = sessions.map((old) => (old.date === s.date ? s : old));
        setSessions(next);
        save('sessions', JSON.stringify(next));
      },
      clearHistory() {
        setSessions([]);
        save('sessions', '[]');
      },
      setConsent(given) {
        setConsent(given);
        save('consent', given ? consentKey : '');
      },
    }),
    [engine, now, initial.started, level, sessions, consent],
  );
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider eksik');
  return s;
}
