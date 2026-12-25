import { useKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, View } from 'react-native';

import { countWords, minutesOf, type Session } from '../data/models';
import { useStore } from '../data/store';
import { feedbackRoute, type Props } from '../nav';
import { Buddy } from '../ui/buddy';
import { Bar, Btn, Gap, Gradient, NavBtn, Page, Ring, Screen, Sheet, Spacer } from '../ui/common';
import { m, px, S, shadow } from '../ui/scale';
import { T, Title } from '../ui/text';
import { C, G } from '../ui/theme';
import { useClock } from '../ui/useClock';

/** 4. Süre */
export function DurationScreen({ navigation, route }: Props<'Duration'>) {
  const { topic } = route.params;
  const [minutes, setMinutes] = useState(1);
  return (
    <Screen>
      <Page top={52}>
        <NavBtn onPress={() => navigation.goBack()} />
        <Gap h={20} />
        <T size={15} c={C.muted}>Konun</T>
        <T size={19} w={600} ls={-0.01}>{topic}</T>
        <Gap h={28} />
        <Title size={32}>Ne kadar konuşacaksın?</Title>
        <Gap h={22} />
        <View style={S({ gap: 14 })}>
          {[[1, 2], [3, 5]].map((row) => (
            <View key={row[0]} style={S({ flexDirection: 'row', gap: 14 })}>
              {row.map((n) => <MinuteBox key={n} n={n} on={n === minutes} onPress={() => setMinutes(n)} />)}
            </View>
          ))}
        </View>
        <Spacer />
        <T size={14} c={C.muted} center>Başlamadan önce 20 saniye hazırlanırsın.</T>
        <Gap h={14} />
        <Btn label="Hazırlan" onPress={() => navigation.navigate('Prepare', { topic, minutes })} />
      </Page>
    </Screen>
  );
}

function MinuteBox({ n, on, onPress }: { n: number; on: boolean; onPress: () => void }) {
  const box = S({ height: 168, borderRadius: 28, alignItems: 'center', justifyContent: 'center' });
  const ring = (
    <Ring size={122} value={n / 5} stroke={12} track={on ? 'rgba(255,255,255,0.5)' : C.line} colors={on ? [C.ink, C.ink] : [C.blueSoft, C.blue]}>
      <T size={38} w={700} h={1}>{n}</T>
      <T size={14} w={500}>dakika</T>
    </Ring>
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${n} dakika`}
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={[{ flex: 1, borderRadius: px(28) }, on && { boxShadow: shadow(6, '#E0607F') }]}
    >
      {on ? (
        <Gradient g={G.sunset} style={box}>{ring}</Gradient>
      ) : (
        <View style={[box, S({ borderWidth: 2, borderColor: C.line, backgroundColor: C.white })]}>{ring}</View>
      )}
    </Pressable>
  );
}

const PREPARE = 20;

/** 5. Hazırlık: 20 saniye geri sayar, süre bitince kayda geçer. */
export function PrepareScreen({ navigation, route }: Props<'Prepare'>) {
  const { topic, minutes, frozen } = route.params;
  const start = () => navigation.replace('Record', { topic, minutes });
  const left = PREPARE - useClock(PREPARE, start, frozen);
  return (
    <Screen gradient={G.sunset}>
      <Page top={52}>
        <NavBtn bg="rgba(255,255,255,0.5)" onPress={() => navigation.goBack()} />
        <Gap h={22} />
        <Title size={36}>{topic}</Title>
        <Gap h={12} />
        <T size={16} w={500}>Ne anlatacağını kafanda kur. Hata yapmaktan çekinme.</T>
        <Gap h={74} />
        <View style={{ alignItems: 'center' }}>
          <View style={[S({ padding: 14, borderRadius: 127, backgroundColor: C.white }), { boxShadow: shadow(10, 'rgba(196,20,79,0.16)') }]}>
            <Ring size={226} value={left / PREPARE} stroke={18} track="#FFE1DC" colors={['#5B86FF', C.blue]}>
              <Gap h={22} />
              <T size={84} w={700} h={1} ls={-0.04}>{Math.ceil(left)}</T>
              <T size={16} w={500}>saniye</T>
            </Ring>
          </View>
          <View style={S({ position: 'absolute', top: -62 })}>
            <Buddy size={98} mood="think" />
          </View>
        </View>
        <Spacer />
        <Btn label="Hazırım, başlat" kind="ink" onPress={start} />
      </Page>
    </Screen>
  );
}

const waves = [16, 30, 48, 28, 62, 84, 44, 70, 100, 56, 80, 38, 60, 92, 48, 28, 66, 42, 24, 36, 16];

/** 6. Kayıt. Mikrofon henüz bağlı değil; süre ve ses dalgası gösterimdir. */
export function RecordScreen({ navigation, route }: Props<'Record'>) {
  useKeepAwake();
  const { topic, minutes, frozen } = route.params;
  const total = minutes * 60;
  const finish = (spoken: number) => navigation.replace('Evaluating', { topic, seconds: Math.max(1, Math.round(spoken)) });
  const elapsed = useClock(total, () => finish(total), frozen);
  const left = Math.ceil(total - elapsed);
  return (
    <Screen gradient={G.night} light>
      <Page top={62}>
        <View style={S({ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 9, borderRadius: 14, backgroundColor: '#2A3287' })}>
          <View style={S({ width: 10, height: 10, borderRadius: 5, backgroundColor: C.rose })} />
          <T size={15} w={500} c={C.white}>Seni dinliyorum</T>
        </View>
        <Gap h={18} />
        <Title size={25} c={C.white} center>{topic}</Title>
        <Gap h={92} />
        <View style={{ alignItems: 'center' }}>
          <Ring size={260} value={1 - elapsed / total} stroke={16} track="#2E3790" colors={[C.sky, '#4C74FF']}>
            <Gap h={20} />
            <T size={72} w={700} h={1} ls={-0.04} c={C.white} style={{ fontVariant: ['tabular-nums'] }}>
              {`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}
            </T>
            <Gap h={4} />
            <T size={16} c="#C9D2FF">kaldı</T>
          </Ring>
          <View style={S({ position: 'absolute', top: -70 })}>
            <Buddy size={110} mood="listen" />
          </View>
        </View>
        <Gap h={46} />
        <View style={S({ height: 100, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 })}>
          {waves.map((h, i) => {
            const k = frozen === undefined ? 0.62 + 0.38 * Math.sin(elapsed * 5.5 + i * 1.7) * Math.sin(elapsed * 2.3 + i * 0.6) : 1;
            return <Gradient key={i} g={G.warm} style={S({ width: 8, height: Math.max(10, h * k), borderRadius: 4 })} />;
          })}
        </View>
        <Spacer />
        <Btn label="Konuşmayı bitir" kind="pink" onPress={() => finish(elapsed)} />
      </Page>
    </Screen>
  );
}

/** 7. Değerlendirme hazırlanıyor: konuşma metni salt okunur gösterilir. */
export function EvaluatingScreen({ navigation, route }: Props<'Evaluating'>) {
  useKeepAwake();
  const { topic, seconds } = route.params;
  const store = useStore();
  const latest = useRef(store);
  useEffect(() => {
    latest.current = store;
  });
  const [speech, setSpeech] = useState<{ text: string; seconds: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [bar] = useState(() => new Animated.Value(0));
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const id = bar.addListener(({ value }) => setProgress(value));
    return () => bar.removeListener(id);
  }, [bar]);

  useEffect(() => {
    let alive = true;
    const { engine } = latest.current;
    const level = latest.current.level ?? 'B1';
    async function work() {
      // Gerçek süre bilinmediği için çubuk gittikçe yavaşlar, sonuç gelince dolar.
      bar.setValue(0);
      Animated.timing(bar, { toValue: 0.95, duration: 20000, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
      try {
        const said = await engine.transcribe({ topic, seconds });
        if (!alive) return;
        setSpeech(said);
        const feedback = await engine.evaluate({ text: said.text, level, topic, seconds: said.seconds });
        if (!alive) return;
        const { now, add } = latest.current;
        const session: Session = { topic, date: now().toISOString(), level, duration_sec: said.seconds, text: said.text, feedback };
        add(session);
        Animated.timing(bar, { toValue: 1, duration: 350, useNativeDriver: false }).start(() => {
          if (alive) navigation.replace(feedbackRoute(session), { session });
        });
      } catch (e) {
        console.warn('Değerlendirme başarısız', e);
        if (!alive) return;
        bar.stopAnimation();
        setFailed(true);
      }
    }
    work();
    return () => {
      alive = false;
    };
  }, [attempt, bar, navigation, seconds, topic]);

  return (
    <Screen gradient={G.night} light>
      <View style={S({ position: 'absolute', left: 24, right: 24, top: 70 + m.top })}>
        <View style={S({ flexDirection: 'row', alignItems: 'center', gap: 18 })}>
          <Buddy size={104} mood="think" />
          <View style={{ flex: 1 }}>
            <Title size={23} c={C.white} width={m.W - 170}>{failed ? 'Değerlendirme yapılamadı' : 'Değerlendirmen hazırlanıyor'}</Title>
          </View>
        </View>
        <Gap h={20} />
        <Bar value={progress} track="rgba(255,255,255,0.32)" g={G.waitBar} />
        <Gap h={10} />
        {failed ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setFailed(false);
              setAttempt(attempt + 1);
            }}
          >
            <T size={15} w={600} c={C.white}>Bir sorun çıktı. Tekrar denemek için dokun.</T>
          </Pressable>
        ) : (
          <T size={15} c={C.white}>Bu sırada konuşmana göz atabilirsin.</T>
        )}
      </View>
      <Sheet top={268} pad={26} bottom={-m.bottom}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <T size={19} w={600}>Konuşman</T>
          {speech && <T size={14} c={C.muted}>{`${minutesOf(speech.seconds)} dakika, ${countWords(speech.text)} kelime`}</T>}
        </View>
        <Gap h={14} />
        <ScrollView contentContainerStyle={S({ paddingBottom: 28 + m.bottom })}>
          <T size={17} h={1.68}>{speech?.text ?? ''}</T>
        </ScrollView>
      </Sheet>
    </Screen>
  );
}
