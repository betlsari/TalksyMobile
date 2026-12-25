import { requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { useKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Keyboard, KeyboardAvoidingView, Linking, Pressable, ScrollView, TextInput, View } from 'react-native';

import { troubleOf, type Trouble } from '../data/engine';
import { countWords, minutesOf, type Session } from '../data/models';
import { check, loudness, speechOptions, type Problem } from '../data/recording';
import { deleteRecording } from '../data/recordingFile';
import { useStore } from '../data/store';
import { troubles } from '../data/troubles';
import { feedbackRoute, goHome, type Props } from '../nav';
import { Buddy } from '../ui/buddy';
import { Bar, Btn, Gap, Gradient, LinkBtn, native, NavBtn, Page, Ring, Screen, Sheet, Spacer } from '../ui/common';
import { NoticeSheet, type Notice } from '../ui/notice';
import { m, px, S, shadow } from '../ui/scale';
import { family, T, Title } from '../ui/text';
import { C, G } from '../ui/theme';
import { useClock } from '../ui/useClock';
import { ConsentSheet } from './settings';

/** 4. Süre */
export function DurationScreen({ navigation, route }: Props<'Duration'>) {
  const { topic } = route.params;
  const [minutes, setMinutes] = useState(1);
  const { engine, consent, setConsent } = useStore();
  const [asking, setAsking] = useState(false);
  const [checking, setChecking] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  // Boşuna konuşulmasın diye internet, günlük hak ve mikrofon izni konuşmadan önce burada kontrol edilir.
  async function next(allowed = consent) {
    setNotice(null);
    if (!allowed) return setAsking(true);
    setChecking(true);
    try {
      await engine.ready();
      const { granted, canAskAgain } = await requestRecordingPermissionsAsync();
      if (granted) navigation.navigate('Prepare', { topic, minutes });
      else setNotice(canAskAgain || !native ? askMic : openMic);
    } catch (e) {
      const { title, text, again } = troubles[troubleOf(e)];
      setNotice({ title, text, button: again ? 'Tekrar dene' : undefined });
    } finally {
      setChecking(false);
    }
  }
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
        <Btn label={checking ? 'Bir saniye…' : 'Hazırlan'} onPress={checking ? undefined : () => next()} />
      </Page>
      {asking && (
        <ConsentSheet
          onClose={() => setAsking(false)}
          onAccept={() => {
            setAsking(false);
            setConsent(true);
            next(true);
          }}
        />
      )}
      {notice && (
        <NoticeSheet
          {...notice}
          onClose={() => setNotice(null)}
          onPress={() => {
            if (notice !== openMic) return next();
            setNotice(null);
            Linking.openSettings();
          }}
        />
      )}
    </Screen>
  );
}

const askMic: Notice = { title: 'Seni duymam gerekiyor', text: 'Konuşmanı değerlendirebilmem için mikrofon izni ver.', button: 'İzin ver' };
const openMic: Notice = { title: 'Seni duymam gerekiyor', text: 'Mikrofon izni kapalı. Telefonunun ayarlarından Talksy için mikrofonu aç.', button: 'Ayarları aç' };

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

/** 6. Kayıt. frozen yalnızca önizlemede verilir; o zaman mikrofon açılmaz. */
export function RecordScreen(props: Props<'Record'>) {
  const { topic, minutes, frozen } = props.route.params;
  if (frozen === undefined) return <LiveRecord {...props} />;
  return <RecordView topic={topic} total={minutes * 60} elapsed={minutes * 60 - frozen} status="Seni dinliyorum" onFinish={() => {}} />;
}

const problems: Record<Problem, [title: string, text: string]> = {
  failed: ['Mikrofon açılamadı', 'Başka bir uygulama mikrofonu kullanıyor olabilir. Kapatıp tekrar dene.'],
  short: ['Çok kısa oldu', 'Seni değerlendirebilmem için en az birkaç cümle konuş.'],
  silent: ['Seni duyamadım', 'Mikrofonun açık olduğundan emin ol, telefona biraz daha yakın konuş.'],
};

function LiveRecord({ navigation, route }: Props<'Record'>) {
  useKeepAwake();
  const { topic, minutes } = route.params;
  const total = minutes * 60;
  const [problem, setProblem] = useState<Problem | null>(null);
  const [started, setStarted] = useState(false);
  const ended = useRef(false);
  const peak = useRef<number | null>(null);
  const recorder = useAudioRecorder(speechOptions, (s) => {
    if (!s.hasError) return;
    ended.current = true;
    setProblem('failed');
  });
  // Süre kaydedilen sestir: uygulama arka plandayken kayıt da sayaç da durur, dönünce sürer.
  const { metering, durationMillis, isRecording } = useAudioRecorderState(recorder, 80);

  useEffect(() => {
    let alive = true;
    let file: string | null = null;
    async function start() {
      try {
        await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true, interruptionMode: 'doNotMix' });
        await recorder.prepareToRecordAsync();
        if (!alive) return;
        file = recorder.uri;
        recorder.record();
        setStarted(true);
      } catch (e) {
        if (!alive) return;
        console.warn('Kayıt başlamadı', e);
        ended.current = true;
        setProblem('failed');
      }
    }
    start();
    return () => {
      alive = false;
      if (ended.current) return;
      // Kayıt bitmeden ekrandan çıkıldı: mikrofonu kapat, yarım dosyayı sil.
      ended.current = true;
      if (!native) recorder.stop().catch(() => {}); // Telefonda kayıt, ekranla birlikte kendisi kapanır.
      setAudioModeAsync({ allowsRecording: false }).catch(() => {});
      deleteRecording(file);
    };
  }, [recorder]);

  useEffect(() => {
    if (metering !== undefined && isRecording) peak.current = Math.max(peak.current ?? -160, metering);
  }, [metering, isRecording]);

  async function finish() {
    if (ended.current) return;
    ended.current = true;
    const seconds = Math.min(total, recorder.getStatus().durationMillis / 1000);
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false });
    } catch (e) {
      console.warn('Kayıt kapatılamadı', e);
      return setProblem('failed');
    }
    const audio = recorder.uri;
    const bad = audio ? check(seconds, peak.current) : 'failed';
    if (__DEV__) console.log(`Kayıt: ${seconds.toFixed(1)} sn, en yüksek ses ${peak.current?.toFixed(0)} dB, ${audio}`);
    if (bad) {
      deleteRecording(audio);
      return setProblem(bad);
    }
    navigation.replace('Evaluating', { topic, seconds: Math.round(seconds), audio });
  }

  const full = started && durationMillis >= total * 1000;
  const latest = useRef(finish);
  useEffect(() => {
    latest.current = finish;
  });
  useEffect(() => {
    if (full) latest.current();
  }, [full]);

  if (problem) {
    const [title, text] = problems[problem];
    return (
      <Screen gradient={G.night} light>
        <Page top={62}>
          <Spacer />
          <View style={S({ alignItems: 'center', gap: 14 })}>
            <Buddy size={122} mood="think" />
            <Title size={30} c={C.white} center>{title}</Title>
            <T size={16} c={C.white} center>{text}</T>
          </View>
          <Spacer />
          <Btn label="Tekrar dene" kind="pink" onPress={() => navigation.replace('Record', { topic, minutes })} />
          <Gap h={10} />
          <LinkBtn label="Çarka dön" c={C.white} onPress={() => goHome(navigation)} />
        </Page>
      </Screen>
    );
  }
  return (
    <RecordView
      topic={topic}
      total={total}
      elapsed={Math.min(total, durationMillis / 1000)}
      level={isRecording ? loudness(metering) : 0}
      status={!started ? 'Mikrofon açılıyor' : isRecording ? 'Seni dinliyorum' : 'Kayıt durakladı'}
      onFinish={started ? finish : undefined}
    />
  );
}

/** level: sesin 0-1 arası yüksekliği; verilmezse dalga tasarımdaki hâliyle durur. */
function RecordView({ topic, total, elapsed, level, status, onFinish }: { topic: string; total: number; elapsed: number; level?: number; status: string; onFinish?: () => void }) {
  const left = Math.ceil(total - elapsed);
  return (
    <Screen gradient={G.night} light>
      <Page top={62}>
        <View style={S({ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 9, borderRadius: 14, backgroundColor: '#2A3287' })}>
          <View style={S({ width: 10, height: 10, borderRadius: 5, backgroundColor: C.rose })} />
          <T size={15} w={500} c={C.white}>{status}</T>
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
            const k = level === undefined ? 1 : level * (0.8 + 0.2 * Math.sin(elapsed * 9 + i * 1.7));
            return <Gradient key={i} g={G.warm} style={S({ width: 8, height: Math.max(10, h * k), borderRadius: 4 })} />;
          })}
        </View>
        <Spacer />
        <Btn label="Konuşmayı bitir" kind="pink" onPress={onFinish} />
      </Page>
    </Screen>
  );
}

/** 7. Konuşma yazıya çevrilir, kullanıcı yanlış duyulan yerleri düzeltir, sonra değerlendirilir. */
export function EvaluatingScreen({ navigation, route }: Props<'Evaluating'>) {
  useKeepAwake();
  const { topic, seconds, audio } = route.params;
  const store = useStore();
  const latest = useRef(store);
  useEffect(() => {
    latest.current = store;
  });
  /** Yazıya çevrilmiş konuşma: tekrar denenince yeniden çevrilmez, hak harcanmaz. */
  const said = useRef<{ text: string; seconds: number } | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  /** Kullanıcının onayladığı metin; gelince değerlendirme başlar. */
  const [sent, setSent] = useState<string | null>(null);
  const [typing, setTyping] = useState(false);
  const [trouble, setTrouble] = useState<Trouble | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [bar] = useState(() => new Animated.Value(0));
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const id = bar.addListener(({ value }) => setProgress(value));
    return () => bar.removeListener(id);
  }, [bar]);

  // Tekrar denemek için gerekir; ekrandan çıkınca silinir.
  useEffect(() => () => deleteRecording(audio), [audio]);

  useEffect(() => {
    let alive = true;
    const { engine } = latest.current;
    const level = latest.current.level ?? 'B1';
    // Gerçek süre bilinmediği için çubuk gittikçe yavaşlar: ilk yarısı yazıya çevirme, ikinci yarısı değerlendirme.
    const crawl = (from: number, to: number) => {
      bar.setValue(from);
      Animated.timing(bar, { toValue: to, duration: 20000, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    };
    async function work() {
      try {
        if (!said.current) {
          crawl(0, 0.45);
          const result = await engine.transcribe({ audio, topic, seconds });
          if (!alive) return;
          said.current = result;
          setDraft(result.text);
          Animated.timing(bar, { toValue: 0.5, duration: 350, useNativeDriver: false }).start();
        }
        if (sent === null) return; // Önce kullanıcı metne bakar.
        crawl(0.5, 0.95);
        const spoken = said.current.seconds;
        const feedback = await engine.evaluate({ text: sent, level, topic, seconds: spoken });
        if (!alive) return;
        const { now, add } = latest.current;
        const session: Session = { topic, date: now().toISOString(), level, duration_sec: spoken, text: sent, feedback };
        add(session);
        Animated.timing(bar, { toValue: 1, duration: 350, useNativeDriver: false }).start(() => {
          if (alive) navigation.replace(feedbackRoute(session), { session });
        });
      } catch (e) {
        console.warn('Değerlendirme başarısız', e);
        if (!alive) return;
        bar.stopAnimation();
        setTrouble(troubleOf(e));
      }
    }
    work();
    return () => {
      alive = false;
    };
  }, [attempt, audio, bar, navigation, seconds, sent, topic]);

  const reviewing = draft !== null && sent === null;
  const [title, text] = trouble
    ? [troubles[trouble].title, troubles[trouble].text]
    : reviewing
      ? ['Seni doğru duydum mu?', 'Yanlış duyduğum kelimeleri düzelt.']
      : ['Değerlendirmen hazırlanıyor', draft === null ? 'Konuşmanı yazıya çeviriyorum.' : 'Bu sırada konuşmana göz atabilirsin.'];

  return (
    <Screen gradient={G.night} light>
      <View style={[S({ position: 'absolute', left: 24, right: 24, top: 70 + m.top }), typing && { opacity: 0 }]}>
        <View style={S({ flexDirection: 'row', alignItems: 'center', gap: 18 })}>
          <Buddy size={104} mood="think" />
          <View style={{ flex: 1 }}>
            <Title size={23} c={C.white} width={m.W - 170}>{title}</Title>
          </View>
        </View>
        <Gap h={20} />
        <Bar value={progress} track="rgba(255,255,255,0.32)" g={G.waitBar} />
        <Gap h={10} />
        <T size={15} c={C.white}>{text}</T>
      </View>
      {/* Klavye açılınca sayfa yukarı uzar ve klavyenin üstünde biter. */}
      <KeyboardAvoidingView behavior="padding" style={S({ position: 'absolute', left: 0, right: 0, bottom: 0, top: (typing ? 48 : 268) + m.top })}>
      <Sheet pad={26} bottom={-m.bottom} style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <T size={19} w={600}>Konuşman</T>
          {draft !== null && said.current && <T size={14} c={C.muted}>{`${minutesOf(said.current.seconds)} dakika, ${countWords(draft)} kelime`}</T>}
        </View>
        <Gap h={14} />
        {reviewing && !trouble ? (
          <>
            <TextInput
              accessibilityLabel="Konuşmanın metni"
              multiline
              maxLength={8000}
              value={draft}
              onChangeText={setDraft}
              onFocus={() => setTyping(true)}
              onBlur={() => setTyping(false)}
              // Klavye öğrencinin hatalarını kendiliğinden düzeltmesin.
              autoCorrect={false}
              spellCheck={false}
              autoCapitalize="none"
              allowFontScaling={false}
              textAlignVertical="top"
              style={[
                S({ flex: 1, borderRadius: 20, borderWidth: 2, borderColor: typing ? C.blue : C.line, padding: 16, fontSize: 17, lineHeight: 27 }),
                { fontFamily: family[400], color: C.ink },
              ]}
            />
            <Gap h={12} />
            {!typing && <T size={14} c={C.muted}>Kendi hatalarını düzeltme, onları birlikte bulacağız.</T>}
            <View style={S({ paddingTop: 12, paddingBottom: typing ? 16 : 33 + m.bottom })}>
              {/* key: "Tamam" dokunuşu yerine gelen "Değerlendir"e geçmesin. */}
              {typing ? (
                <Btn key="done" label="Tamam" kind="ink" onPress={() => Keyboard.dismiss()} />
              ) : (
                <Btn key="send" label="Değerlendir" onPress={draft.trim() ? () => setSent(draft.trim()) : undefined} />
              )}
            </View>
          </>
        ) : (
          <ScrollView style={{ flex: 1 }} contentContainerStyle={S({ paddingBottom: 28 + m.bottom })}>
            <T size={17} h={1.68} c={draft !== null ? C.ink : C.muted}>{draft ?? (trouble ? 'Konuşman yazıya çevrilemedi.' : 'Metin birazdan burada görünecek.')}</T>
          </ScrollView>
        )}
        {trouble && (
          <View style={S({ paddingTop: 12, paddingBottom: 33 + m.bottom })}>
            {troubles[trouble].again && (
              <>
                <Btn
                  label="Tekrar dene"
                  onPress={() => {
                    setTrouble(null);
                    setAttempt(attempt + 1);
                  }}
                />
                <Gap h={8} />
              </>
            )}
            {trouble === 'no_speech' && (
              <>
                <Btn label="Yeniden konuş" onPress={() => navigation.replace('Duration', { topic })} />
                <Gap h={8} />
              </>
            )}
            <LinkBtn label="Çarka dön" onPress={() => goHome(navigation)} />
          </View>
        )}
      </Sheet>
      </KeyboardAvoidingView>
    </Screen>
  );
}
