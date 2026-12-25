import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { consentKey } from '../config';
import { demoHistory, type SpeechEngine } from './engine';
import { levels, type Level, type Session } from './models';

/** Seviye ve geçmiş; telefonda saklanır, hesap gerekmez. */
export type Saved = {
  level: Level | null;
  sessions: Session[];
  /** Sesin sunucuya ve yapay zekâ servisine gönderilmesine onay verdi mi? */
  consent: boolean;
};

/** demo: örnek motorla geçmiş ve ilerleme ekranları boş görünmesin. */
export async function loadSaved(demo: boolean): Promise<Saved> {
  let level: Level | null = null;
  let sessions: Session[] | null = null;
  let consent = false;
  try {
    const code = await AsyncStorage.getItem('level');
    level = levels.find((l) => l === code) ?? null;
    sessions = JSON.parse((await AsyncStorage.getItem('sessions')) ?? 'null');
    consent = (await AsyncStorage.getItem('consent')) === consentKey;
  } catch (e) {
    console.warn('Kayıtlar okunamadı', e);
  }
  return { level, consent, sessions: sessions ?? (demo ? demoHistory(new Date()) : []) };
}

const save = (key: string, value: string) => AsyncStorage.setItem(key, value).catch((e) => console.warn('Kaydedilemedi', e));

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
    [engine, now, level, sessions, consent],
  );
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider eksik');
  return s;
}
