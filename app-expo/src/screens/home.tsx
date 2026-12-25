import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, BackHandler, Easing, Pressable, ScrollView, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

import { countErrors, errorLabel, minutesOf, type Session } from '../data/models';
import { averageScore, dayLabel, streak, totalMinutes, week } from '../data/stats';
import { useStore } from '../data/store';
import { pickTopics, SLICES, type Topic } from '../data/topics';
import { useNav, type Props } from '../nav';
import { Buddy } from '../ui/buddy';
import { Bar, Btn, Gap, Icon, LinkBtn, native, NavBtn, Ring, Screen, Sheet, Tabs } from '../ui/common';
import { m, px, S, shadow } from '../ui/scale';
import { T, Title } from '../ui/text';
import { C, G } from '../ui/theme';
import { Wheel } from '../ui/wheel';

/** Alt menülü ana sayfa: Çark, Geçmiş, İlerleme. */
export function HomeScreen({ route }: Props<'Home'>) {
  const { level, sessions } = useStore();
  const [tab, setTab] = useState(route.params?.tab ?? 0);
  // Konular ana sayfa her açıldığında yenilenir; sekme değişince aynı kalır.
  const [topics] = useState(() => route.params?.topics ?? pickTopics(level ?? 'B1', sessions.map((s) => s.topic)));
  if (tab === 1) return <HistoryTab onTab={setTab} />;
  if (tab === 2) return <ProgressTab onTab={setTab} />;
  return <WheelTab topics={topics} start={route.params?.win} onTab={setTab} />;
}

type TabProps = { onTab: (i: number) => void };
const STEP = 360 / SLICES;
const mod360 = (d: number) => ((d % 360) + 360) % 360;
const run = (a: Animated.CompositeAnimation) => new Promise<boolean>((done) => a.start(({ finished }) => done(finished)));

/** 2. Çark ve 3. Konu çıktı. Çark durunca yukarı kayar, konu kartı alttan gelir. */
function WheelTab({ topics, start, onTab }: TabProps & { topics: Topic[]; start?: number }) {
  const labels = useMemo(() => topics.map((t) => t.label), [topics]);
  const nav = useNav();
  const store = useStore();
  const [win, setWin] = useState<number | null>(start ?? null);
  /** Çarkın durduğu ya da duracağı açı. */
  const [rest, setRest] = useState(start === undefined ? 0 : -STEP * start);
  const [turn] = useState(() => new Animated.Value(rest));
  /** 0: çark ortada, 1: konu kartı açık */
  const [reveal] = useState(() => new Animated.Value(start === undefined ? 0 : 1));
  const busy = useRef(false);
  const open = win !== null;

  const move = (toValue: number) => run(Animated.timing(reveal, { toValue, duration: 520, easing: Easing.inOut(Easing.cubic), useNativeDriver: native }));

  async function spin() {
    if (busy.current) return;
    busy.current = true;
    const still = await AccessibilityInfo.isReduceMotionEnabled().catch(() => false);
    if (open && !(await move(0))) return;
    setWin(null);
    // Tekrar çevrilince aynı konu gelmez.
    const w = win === null ? Math.floor(Math.random() * SLICES) : (win + 1 + Math.floor(Math.random() * (SLICES - 1))) % SLICES;
    const from = mod360(rest);
    // En az beş tam tur atar ve seçilen dilim iğnenin altında durur.
    const to = from + 360 * 5 + mod360(-STEP * w - from);
    turn.setValue(from);
    setRest(to);
    const ended = await run(Animated.timing(turn, { toValue: to, duration: still ? 300 : 4200, easing: Easing.out(Easing.poly(4)), useNativeDriver: native }));
    if (!ended) return; // Ekrandan çıkıldı.
    if (native) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setWin(w);
    await move(1);
    busy.current = false;
  }

  /** Konudan vazgeçilir: kart iner, çark ortaya döner. */
  async function close() {
    if (busy.current) return;
    busy.current = true;
    if (!(await move(0))) return;
    setWin(null);
    busy.current = false;
  }
  const latest = useRef(close);
  useEffect(() => {
    latest.current = close;
  });
  // Android'in geri tuşu da uygulamadan çıkmak yerine kartı kapatır.
  useFocusEffect(
    useCallback(() => {
      if (!open) return;
      const back = BackHandler.addEventListener('hardwareBackPress', () => {
        latest.current();
        return true;
      });
      return () => back.remove();
    }, [open]),
  );

  const slide = (a: number, b: number) => reveal.interpolate({ inputRange: [0, 1], outputRange: [px(a), px(b)] });
  // Tasarım 844 yüksekliğe göre; fark çarkın altına ve üstüne paylaştırılır.
  const extra = (m.H - m.top - m.bottom - 844) / 2;

  return (
    <Screen gradient={G.sunset}>
      <Animated.View
        style={[
          S({ position: 'absolute', left: 24, right: 24, top: 122 + m.top, gap: 8 }),
          { opacity: reveal.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0, 0] }) },
        ]}
      >
        <Title size={34} center>Bugün ne konuşacaksın?</Title>
        <T size={16} center>Çarkı çevir, konun çıksın.</T>
      </Animated.View>

      <Animated.View
        style={[
          S({ position: 'absolute', left: (m.W - 370) / 2, top: m.top }),
          { transform: [{ translateY: slide(286 + extra, 116 + Math.min(0, extra)) }] },
        ]}
      >
        <Pressable accessibilityRole="button" accessibilityLabel="Çarkı çevir" onPress={spin}>
          <Wheel labels={labels} turn={turn} rest={rest} win={win} dim={reveal} />
        </Pressable>
      </Animated.View>

      <View style={S({ position: 'absolute', left: 24, right: 24, top: 52 + m.top, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' })}>
        <T size={23} w={800} ls={-0.03}>talksy</T>
        <View style={S({ flexDirection: 'row', gap: 8 })}>
          <Pressable
            accessibilityRole="button"
            onPress={() => !busy.current && nav.navigate('Level')}
            style={S({ backgroundColor: C.white, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 9 })}
          >
            <T size={15} w={600} c={C.blue}>{`Seviye ${store.level ?? 'B1'}`}</T>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ayarlar"
            hitSlop={6}
            onPress={() => !busy.current && nav.navigate('Settings')}
            style={S({ backgroundColor: C.white, borderRadius: 14, paddingHorizontal: 9, justifyContent: 'center' })}
          >
            <Icon name="settings" size={20} c={C.blue} />
          </Pressable>
        </View>
      </View>

      <Animated.View
        pointerEvents={open ? 'none' : 'box-none'}
        style={[
          S({ position: 'absolute', left: 0, right: 0, bottom: 0, height: 100 + m.bottom }),
          { transform: [{ translateY: slide(0, 130 + m.bottom) }] },
        ]}
      >
        <Tabs active={0} onTab={(i) => !busy.current && onTab(i)} />
      </Animated.View>

      {win !== null && (
        <Animated.View style={[S({ position: 'absolute', left: 0, right: 0, bottom: 0 }), { transform: [{ translateY: slide(460, 0) }] }]}>
          <Sheet pad={58}>
            <T size={16} w={500} c={C.muted} center>Konun hazır</T>
            <Gap h={4} />
            <Title size={30} center>{topics[win].title}</Title>
            <Gap h={24} />
            <Btn label="Süreyi seç" onPress={() => nav.navigate('Duration', { topic: topics[win].title })} />
            <Gap h={10} />
            <LinkBtn label="Tekrar çevir" onPress={spin} />
          </Sheet>
          <View style={S({ position: 'absolute', right: 18, top: 18 })}>
            <NavBtn icon="cross" label="Vazgeç" onPress={close} />
          </View>
          <View pointerEvents="none" style={S({ position: 'absolute', left: 0, right: 0, top: -50, alignItems: 'center' })}>
            <Buddy size={94} mood="party" />
          </View>
        </Animated.View>
      )}
    </Screen>
  );
}

/** 9. Geçmiş */
function HistoryTab({ onTab }: TabProps) {
  const { sessions } = useStore();
  return (
    <Screen color={C.tint}>
      <ScrollView contentContainerStyle={S({ paddingTop: 66 + m.top, paddingHorizontal: 20, paddingBottom: 108 + m.bottom, gap: 12 })}>
        <View style={S({ paddingHorizontal: 4, paddingBottom: 10, gap: 6 })}>
          <Title size={34}>Konuşmaların</Title>
          <T size={16} c={C.muted}>{sessions.length ? 'Dokun, ne dediğini ve hatalarını gör.' : 'İlk konuşman burada görünecek.'}</T>
        </View>
        {sessions.map((s) => <HistoryRow key={s.date + s.topic} s={s} />)}
      </ScrollView>
      <Tabs active={1} onTab={onTab} />
    </Screen>
  );
}

export function HistoryRow({ s }: { s: Session }) {
  const nav = useNav();
  const { now } = useStore();
  const { score } = s.feedback;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => nav.navigate('Session', { session: s })}
      style={[
        S({ height: 88, borderRadius: 24, paddingHorizontal: 14, gap: 14, flexDirection: 'row', alignItems: 'center', backgroundColor: C.white }),
        { boxShadow: shadow(3, '#D9E1FF') },
      ]}
    >
      <Ring size={56} value={score / 10} stroke={7} track={C.line} colors={score < 7 ? [C.amber, C.rose] : [C.blueSoft, C.blue]}>
        <T size={20} w={700}>{score}</T>
      </Ring>
      <View style={S({ flex: 1, gap: 3 })}>
        <T size={15.5} w={600} h={1.3} ls={-0.01} lines={2}>{s.topic}</T>
        <T size={13.5} c={C.muted}>{`${dayLabel(s.date, now())}, ${s.level}, ${minutesOf(s.duration_sec)} dakika`}</T>
      </View>
      <Icon name="next" size={20} c={C.muted} />
    </Pressable>
  );
}

export const dayNames = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

/** 10. İlerleme */
function ProgressTab({ onTab }: TabProps) {
  const nav = useNav();
  const { sessions, now } = useStore();
  const days = streak(sessions, now());
  const talked = week(sessions, now());
  const mistakes = countErrors(sessions).slice(0, 4);
  return (
    <Screen gradient={G.sunset}>
      <View style={S({ position: 'absolute', left: 24, right: 24, top: 58 + m.top, gap: 16 })}>
        <View style={S({ flexDirection: 'row', alignItems: 'center', gap: 10 })}>
          <View style={{ flex: 1 }}>
            <Title size={31} width={m.W - 156}>{days ? `${days} gündür konuşuyorsun` : 'Bugün konuşmaya başla'}</Title>
            <Gap h={10} />
            <Pressable
              accessibilityRole="button"
              hitSlop={6}
              onPress={() => nav.navigate('Calendar')}
              style={S({ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, height: 38, borderRadius: 13, paddingHorizontal: 13, backgroundColor: C.white })}
            >
              <Icon name="calendar" size={18} c={C.blue} />
              <T size={15} w={600} c={C.blue}>Takvim</T>
            </Pressable>
          </View>
          <Buddy size={98} mood="party" />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {dayNames.map((d, i) => (
            <View key={d} accessible accessibilityLabel={`${d}, ${talked[i] ? 'konuştun' : 'konuşma yok'}`} style={S({ alignItems: 'center', gap: 6 })}>
              <View style={S({ width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: talked[i] ? C.white : 'transparent' })}>
                {talked[i] ? (
                  <Icon name="check" size={20} stroke={3.2} c="#D62F66" />
                ) : (
                  <Svg width={px(38)} height={px(38)} viewBox="0 0 38 38">
                    <Rect x={1} y={1} width={36} height={36} rx={12} fill="none" stroke={C.ink} strokeOpacity={0.4} strokeWidth={2} strokeDasharray="3.9 2.2" />
                  </Svg>
                )}
              </View>
              <T size={13} w={500}>{d}</T>
            </View>
          ))}
        </View>
      </View>
      <Sheet top={286}>
        <View style={S({ flexDirection: 'row', gap: 12 })}>
          <Stat value={`${totalMinutes(sessions)} dk`} label="toplam konuşma" bg={C.skyBg} />
          <Stat value={averageScore(sessions).toFixed(1).replace('.', ',')} label="ortalama puan" bg={C.lilacBg} />
        </View>
        <Gap h={24} />
        <T size={20} w={600} ls={-0.01}>En sık yaptığın hatalar</T>
        <Gap h={12} />
        {!mistakes.length && <T size={15} c={C.muted}>Konuştukça burada göreceksin.</T>}
        <View style={S({ gap: 13 })}>
          {mistakes.map(({ type, n }, i) => (
            <Pressable
              key={type}
              accessibilityRole="button"
              accessibilityLabel={`${errorLabel(type)}, ${n} kez`}
              hitSlop={6}
              onPress={() => nav.navigate('ErrorType', { type })}
              style={S({ gap: 5 })}
            >
              <View style={S({ flexDirection: 'row', alignItems: 'center', gap: 4 })}>
                <T size={15} w={500} style={{ flex: 1 }}>{errorLabel(type)}</T>
                <T size={15} w={600}>{n}</T>
                <Icon name="next" size={16} c={C.muted} />
              </View>
              <Bar value={n / mistakes[0].n} g={i === 0 ? G.mistakeBar : undefined} />
            </Pressable>
          ))}
        </View>
      </Sheet>
      <Tabs active={2} onTab={onTab} />
    </Screen>
  );
}

const Stat = ({ value, label, bg }: { value: string; label: string; bg: string }) => (
  <View style={S({ flex: 1, borderRadius: 22, paddingHorizontal: 18, paddingVertical: 14, backgroundColor: bg })}>
    <T size={30} w={700} h={1.2} ls={-0.03}>{value}</T>
    <T size={14}>{label}</T>
  </View>
);
