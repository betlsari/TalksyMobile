import { useRef, useState, type ComponentRef } from 'react';
import { Animated, Modal, Pressable, ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { countFillers, errorLabel, highlight, praise, summary, wordsPerMinute, type Mistake } from '../data/models';
import { useStore } from '../data/store';
import { goHome, type Props } from '../nav';
import { Btn, Dot, Gap, Icon, LinkBtn, native, NavBtn, Ring, Screen, Sheet, Spacer, type IconName } from '../ui/common';
import { NoticeSheet } from '../ui/notice';
import { m, px, S, shadow } from '../ui/scale';
import { MarkedSentence, T, Title } from '../ui/text';
import { C, G } from '../ui/theme';

const GAP = 12;

/** 8a-8c. Hatalar: kartlar yana kayar. */
export function MistakesScreen({ navigation, route }: Props<'Mistakes'>) {
  const { session, start = 0 } = route.params;
  const { errors } = session.feedback;
  const [index, setIndex] = useState(Math.round(start));
  const { engine } = useStore();
  const [reported, setReported] = useState<number[]>([]);
  const [asking, setAsking] = useState<{ i: number; state: 'ask' | 'sending' | 'failed' } | null>(null);
  async function report(i: number) {
    setAsking({ i, state: 'sending' });
    try {
      await engine.report({ mistake: errors[i], level: session.level, topic: session.topic });
      setReported((r) => [...r, i]);
      setAsking(null);
    } catch (e) {
      console.warn('Bildirim gönderilemedi', e);
      setAsking({ i, state: 'failed' });
    }
  }
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  // Kart, kenar boşlukları (24) dışında ekranı kaplar; yanda sonrakinin ucu görünür.
  const card = m.W - 48;
  const step = px(card + GAP);
  const [x] = useState(() => new Animated.Value(start * step));

  const result = () => navigation.replace('Result', { session });
  const move = (to: number) => (to >= errors.length ? result() : list.current?.scrollTo({ x: to * step, animated: true }));
  const onScroll = Animated.event([{ nativeEvent: { contentOffset: { x } } }], {
    useNativeDriver: native,
    listener: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const i = Math.round(e.nativeEvent.contentOffset.x / step);
      setIndex(Math.min(errors.length - 1, Math.max(0, i)));
    },
  });

  return (
    <Screen gradient={G.sunset}>
      <View style={S({ position: 'absolute', left: 24, right: 24, top: 52 + m.top })}>
        <View style={S({ flexDirection: 'row', alignItems: 'center', gap: 14 })}>
          <NavBtn icon="cross" label="Kapat" bg="rgba(255,255,255,0.35)" onPress={result} />
          <View style={S({ flex: 1, flexDirection: 'row', gap: 6 })}>
            {errors.map((_, j) => (
              <View key={j} style={S({ flex: 1, height: 8, borderRadius: 4, backgroundColor: j <= index ? C.ink : 'rgba(255,255,255,0.55)' })} />
            ))}
          </View>
        </View>
        <Gap h={20} />
        <View accessible accessibilityRole="header" style={{ flexDirection: 'row', alignItems: 'baseline' }}>
          <T size={30} w={700} h={1.14} ls={-0.025}>{`${index + 1}. hata`}</T>
          <T size={18} w={500} h={(30 * 1.14) / 18} style={S({ marginLeft: 9 })}>{`/ ${errors.length} hata`}</T>
        </View>
      </View>

      <Animated.ScrollView
        ref={list}
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={step}
        disableIntervalMomentum
        scrollEventThrottle={16}
        contentOffset={{ x: start * step, y: 0 }}
        onLayout={() => {
          // contentOffset web'de çalışmıyor.
          if (!native && start > 0) list.current?.scrollTo({ x: start * step, animated: false });
        }}
        onScroll={onScroll}
        style={S({ position: 'absolute', left: 0, right: 0, top: 188 + m.top, height: 490 })}
        contentContainerStyle={S({ paddingHorizontal: 24, gap: GAP })}
      >
        {errors.map((e, i) => {
          // Geçiş bitince önceki kartın solda kalan ucu da ekrandan çıkar.
          const translateX = x.interpolate({ inputRange: [(i + 0.75) * step, (i + 1) * step], outputRange: [0, -px(GAP)], extrapolate: 'clamp' });
          const flagged = reported.includes(i);
          return (
            <Animated.View key={i} style={{ transform: [{ translateX }] }}>
              <MistakeCard e={e} width={card} flagged={flagged} onFlag={() => setAsking({ i, state: 'ask' })} />
            </Animated.View>
          );
        })}
      </Animated.ScrollView>

      <View style={S({ position: 'absolute', left: 24, right: 24, bottom: 33 + m.bottom, flexDirection: 'row', gap: 12 })}>
        {index > 0 && <NavBtn big label="Önceki hata" bg="rgba(255,255,255,0.35)" onPress={() => move(index - 1)} />}
        <View style={{ flex: 1 }}>
          <Btn label={index === errors.length - 1 ? 'Sonucumu gör' : 'Sonraki hata'} kind="white" onPress={() => move(index + 1)} />
        </View>
      </View>
      {asking && (
        <NoticeSheet
          title={asking.state === 'failed' ? 'Gönderilemedi' : 'Bu düzeltme yanlış mı?'}
          text={
            asking.state === 'failed'
              ? 'İnternetini kontrol edip tekrar dene.'
              : 'Yalnızca bu cümle, düzeltmesi, konun ve seviyen Talksy ekibine gider. Kim olduğun kaydedilmez.'
          }
          button={asking.state === 'sending' ? 'Gönderiliyor…' : asking.state === 'failed' ? 'Tekrar dene' : 'Bildir'}
          onPress={asking.state === 'sending' ? undefined : () => report(asking.i)}
          onClose={() => setAsking(null)}
        />
      )}
    </Screen>
  );
}

function MistakeCard({ e, width, flagged, onFlag }: { e: Mistake; width: number; flagged: boolean; onFlag: () => void }) {
  return (
    <View style={[S({ width, height: 482, borderRadius: 30, padding: 22, backgroundColor: C.white }), { boxShadow: shadow(8, 'rgba(196,20,79,0.22)') }]}>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <View style={S({ alignSelf: 'flex-start', backgroundColor: C.tint, borderRadius: 11, paddingHorizontal: 12, paddingVertical: 6 })}>
          <T size={14} w={600} c={C.blue}>{errorLabel(e.type)}</T>
        </View>
        <Gap h={18} />
        <Tag icon="cross" c={C.wrong} text="Sen böyle dedin" />
        <Gap h={8} />
        <MarkedSentence parts={highlight(e.original, e.correction)} fg={C.wrong} bg={C.wrongBg} />
        <Gap h={20} />
        <Tag icon="check" c={C.right} text="Doğrusu" />
        <Gap h={8} />
        <MarkedSentence parts={highlight(e.correction, e.original)} fg={C.right} bg={C.rightBg} />
        <Gap h={22} />
        <View style={S({ backgroundColor: C.peachBg, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 16, gap: 4 })}>
          <T size={16} w={600}>Neden?</T>
          <T size={15} h={1.5}>{e.explanation}</T>
        </View>
      </ScrollView>
      <Pressable accessibilityRole="button" disabled={flagged} onPress={onFlag} hitSlop={10} style={S({ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 })}>
        <Icon name={flagged ? 'check' : 'flag'} size={16} stroke={2} c={C.muted} />
        <T size={13} c={C.muted}>{flagged ? 'Bildirdin, teşekkürler!' : 'Bu düzeltme yanlışsa bildir'}</T>
      </Pressable>
    </View>
  );
}

const Tag = ({ icon, c, text }: { icon: IconName; c: string; text: string }) => (
  <View style={S({ flexDirection: 'row', alignItems: 'center', gap: 8 })}>
    <Dot name={icon} c={c} size={14} />
    <T size={14} w={600} c={c}>{text}</T>
  </View>
);

type Entry = { title: string; sub?: string; body?: string };

/** 8d. Sonuç */
export function ResultScreen({ navigation, route }: Props<'Result'>) {
  const { session } = route.params;
  const f = session.feedback;
  const [list, setList] = useState<{ title: string; entries: Entry[] } | null>(null);
  const more = (title: string, sub: string, bg: string, entries: Entry[]) => (
    <Pressable
      accessibilityRole="button"
      onPress={() => setList({ title, entries })}
      style={S({ height: 70, borderRadius: 20, paddingLeft: 12, paddingRight: 14, gap: 14, flexDirection: 'row', alignItems: 'center', backgroundColor: bg })}
    >
      <View style={S({ width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: C.white })}>
        <T size={18} w={700}>{entries.length}</T>
      </View>
      <View style={{ flex: 1 }}>
        <T size={16} w={600}>{title}</T>
        <T size={13} h={23.2 / 13} lines={1}>{sub}</T>
      </View>
      <Icon name="next" size={20} />
    </Pressable>
  );
  return (
    <Screen gradient={G.night} light>
      <View style={S({ position: 'absolute', left: 24, right: 24, top: 62 + m.top, flexDirection: 'row', alignItems: 'center', gap: 20 })}>
        <Ring size={138} value={f.score / 10} stroke={14} track="rgba(255,255,255,0.28)" colors={['#FFE0BD', C.peach]}>
          <T size={50} w={700} h={1} ls={-0.03} c={C.white}>{f.score}</T>
          <T size={16} w={500} c={C.white}>/ 10</T>
        </Ring>
        <View style={S({ flex: 1, gap: 8 })}>
          <Title size={28} c={C.white} width={m.W - 206}>{praise(f.score)}</Title>
          <T size={15} c={C.white}>{summary(session)}</T>
        </View>
      </View>
      <Sheet top={232} bottom={33}>
        <View style={{ flexDirection: 'row' }}>
          <Stat n={wordsPerMinute(session)} label="kelime/dakika" />
          <Stat n={countFillers(session.text)} label="dolgu sözcük" />
          <Stat n={f.errors.length} label="hata" />
        </View>
        <Gap h={24} />
        <View style={S({ gap: 10 })}>
          {more(
            'Daha doğal söyle',
            'Cümlelerini güzelleştir',
            C.skyBg,
            f.better_phrases.map((p) => ({ title: p.suggestion, sub: `“${p.original}” yerine`, body: p.explanation })),
          )}
          {more(
            'Yeni kelimeler',
            f.vocabulary.map((v) => v.word).join(', '),
            C.pinkBg,
            f.vocabulary.map((v) => ({ title: v.word, sub: v.meaning_tr, body: v.example })),
          )}
          {more('Şunlara çalış', f.study_topics.join(', '), C.lilacBg, f.study_topics.map((t) => ({ title: t.charAt(0).toUpperCase() + t.slice(1) })))}
        </View>
        <Spacer />
        {f.errors.length > 0 && <LinkBtn label="Hatalarıma tekrar bak" onPress={() => navigation.replace('Mistakes', { session })} />}
        <Gap h={8} />
        <Btn label="Yeni konu çevir" kind="ink" onPress={() => goHome(navigation)} />
      </Sheet>
      {list && <ListModal title={list.title} entries={list.entries} onClose={() => setList(null)} />}
    </Screen>
  );
}

const Stat = ({ n, label }: { n: number; label: string }) => (
  <View style={{ flex: 1, alignItems: 'center' }}>
    <T size={25} w={700} ls={-0.02}>{n}</T>
    <T size={13} c={C.muted}>{label}</T>
  </View>
);

// Bu üç listenin tasarımı henüz çizilmedi; geçici, sade bir görünüm.
function ListModal({ title, entries, onClose }: { title: string; entries: Entry[]; onClose: () => void }) {
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <Pressable accessibilityLabel="Kapat" onPress={onClose} style={{ flex: 1 }} />
        <Sheet bottom={33} style={S({ maxHeight: m.H * 0.75 })}>
          <Title size={24}>{title}</Title>
          <Gap h={16} />
          <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} contentContainerStyle={S({ gap: 10 })}>
            {entries.map((e) => (
              <View key={e.title} style={S({ borderRadius: 20, paddingHorizontal: 18, paddingVertical: 14, backgroundColor: C.tint })}>
                <T size={17} w={600}>{e.title}</T>
                {!!e.sub && <T size={14} c={C.muted}>{e.sub}</T>}
                {!!e.body && <T size={15} style={S({ marginTop: 6 })}>{e.body}</T>}
              </View>
            ))}
          </ScrollView>
          <Gap h={18} />
          <Btn label="Kapat" kind="ink" onPress={onClose} />
        </Sheet>
      </View>
    </Modal>
  );
}
