import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';

import type { Level, Mistake, Session } from './data/models';
import type { Topic } from './data/topics';

/** frozen: yalnızca önizlemede; sayacı verilen saniyede durdurur. */
export type Routes = {
  Level: undefined;
  LevelTest: { start?: number; picked?: number } | undefined;
  LevelResult: { level: Level };
  /** tab: açılacak sekme. win, topics: yalnızca önizlemede. */
  Home: { tab?: number; win?: number; topics?: Topic[] } | undefined;
  Settings: undefined;
  Licenses: undefined;
  Duration: { topic: string };
  Prepare: { topic: string; minutes: number; frozen?: number };
  Record: { topic: string; minutes: number; frozen?: number };
  /** audio: ses dosyasının adresi; yalnızca önizlemede null. */
  Evaluating: { topic: string; seconds: number; audio: string | null };
  Mistakes: { session: Session; start?: number };
  Result: { session: Session };
  Session: { session: Session };
  Calendar: undefined;
  /** type: SOZLESME.md'deki hata türü */
  ErrorType: { type: string };
  /** session: yeni biten konuşma; verilirse quizden sonra sonucu açılır. */
  Quiz: { mistakes: Mistake[]; session?: Session };
  Tips: { session: Session };
};
export type Props<R extends keyof Routes> = NativeStackScreenProps<Routes, R>;
export const useNav = () => useNavigation<NativeStackNavigationProp<Routes>>();

/** Geriye dönülecek ekran bırakmadan ana sayfaya gider. tab: 0 Çark, 1 Geçmiş, 2 İlerleme. */
export const goHome = (nav: { reset: (state: { index: number; routes: { name: 'Home'; params: Routes['Home'] }[] }) => void }, tab = 0) =>
  nav.reset({ index: 0, routes: [{ name: 'Home', params: { tab } }] });

/** Önce hatalar tek tek, sonra sonuç. Hata yoksa doğrudan sonuç açılır. */
export const feedbackRoute = (session: Session) => (session.feedback.errors.length ? 'Mistakes' : 'Result');
