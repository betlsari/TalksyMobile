import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { levelFor, questions, type Question } from '../data/levelTest';
import { levels, levelTexts, type Level } from '../data/models';
import { useStore } from '../data/store';
import { goHome, type Props } from '../nav';
import { Buddy } from '../ui/buddy';
import { Bar, Btn, Dot, Gap, Gradient, LinkBtn, NavBtn, Page, Screen, Sheet, Spacer } from '../ui/common';
import { m, S } from '../ui/scale';
import { BlankSentence, T, Title } from '../ui/text';
import { C, G } from '../ui/theme';

const levelColors: Record<Level, string> = { A2: C.sky, B1: C.pink, B2: C.lilac, C1: C.peach };
const option = (on: boolean) =>
  S({
    height: 62,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: on ? C.blue : C.line,
    backgroundColor: on ? C.tint : C.white,
    flexDirection: 'row',
    alignItems: 'center',
  });

/** 1. Seviye */
export function LevelScreen({ navigation }: Props<'Level'>) {
  const store = useStore();
  const [picked, setPicked] = useState<Level>(store.level ?? 'B1');
  return (
    <Screen gradient={G.day} light>
      <View style={S({ position: 'absolute', left: 24, top: 72 + m.top, width: 220, gap: 8 })}>
        <Title size={30} c={C.white} width={220}>Merhaba, ben Talksy!</Title>
        <T size={15} c={C.white}>Sana uygun konular için seviyeni öğreneyim.</T>
      </View>
      <View style={S({ position: 'absolute', right: 18, top: 82 + m.top })}>
        <Buddy size={122} />
      </View>
      <Sheet top={226} bottom={33}>
        <T size={20} w={600} ls={-0.01}>İngilizcen hangi seviyede?</T>
        <Gap h={14} />
        <View style={S({ gap: 9 })}>
          {levels.map((l) => (
            <Pressable
              key={l}
              accessibilityRole="button"
              accessibilityState={{ selected: l === picked }}
              onPress={() => setPicked(l)}
              style={[option(l === picked), S({ paddingLeft: 10, paddingRight: 16, gap: 14 })]}
            >
              <View style={S({ width: 46, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: levelColors[l] })}>
                <T size={17} w={700}>{l}</T>
              </View>
              <T size={15} w={500} style={{ flex: 1 }}>{levelTexts[l].claim}</T>
              {l === picked && <Dot />}
            </Pressable>
          ))}
        </View>
        <Gap h={16} />
        <Gradient g={G.unknown} style={S({ borderRadius: 20, paddingLeft: 18, paddingRight: 14, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 12 })}>
          <View style={{ flex: 1 }}>
            <T size={16} w={600}>Seviyemi bilmiyorum</T>
            <T size={14} h={23.2 / 14}>10 kısa soru, 3 dakika</T>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('LevelTest')}
            style={S({ backgroundColor: C.ink, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11 })}
          >
            <T size={14} w={600} c={C.white}>Seviyemi belirle</T>
          </Pressable>
        </Gradient>
        <Spacer />
        <Btn
          label="Devam et"
          onPress={() => {
            store.setLevel(picked);
            goHome(navigation);
          }}
        />
      </Sheet>
    </Screen>
  );
}

/** 1a. Seviye testi */
export function LevelTestScreen({ navigation, route }: Props<'LevelTest'>) {
  const [index, setIndex] = useState(route.params?.start ?? 0);
  const [picked, setPicked] = useState<number | undefined>(route.params?.picked);
  const [correct, setCorrect] = useState(0);
  const q = questions[index];
  const last = index === questions.length - 1;

  function next(answer?: number) {
    const n = correct + (answer === q.answer ? 1 : 0);
    if (last) return navigation.replace('LevelResult', { level: levelFor(n) });
    setCorrect(n);
    setIndex(index + 1);
    setPicked(undefined);
  }

  return (
    <Screen>
      <Page top={52}>
        <View style={S({ flexDirection: 'row', alignItems: 'center', gap: 14 })}>
          <NavBtn icon="cross" label="Testten çık" onPress={() => navigation.goBack()} />
          <View style={{ flex: 1 }}>
            <Bar value={(index + 1) / questions.length} g={G.warmBar} />
          </View>
          <T size={15} w={600}>{`${index + 1}/${questions.length}`}</T>
        </View>
        <Gap h={78} />
        <QuestionBox q={q} />
        <Gap h={22} />
        <View style={S({ gap: 10 })}>
          {q.options.map((o, i) => (
            <Pressable
              key={`${index}-${i}`}
              accessibilityRole="button"
              accessibilityState={{ selected: picked === i }}
              onPress={() => setPicked(i)}
              style={[option(picked === i), S({ paddingHorizontal: 18, justifyContent: 'space-between' })]}
            >
              <T size={18} w={500}>{o}</T>
              {picked === i ? <Dot /> : <View style={S({ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#A9AFCF' })} />}
            </Pressable>
          ))}
        </View>
        <Spacer />
        <LinkBtn label="Bu soruyu bilmiyorum" c={C.muted} onPress={() => next()} />
        <Gap h={6} />
        <Btn label={last ? 'Testi bitir' : 'Sonraki soru'} onPress={picked === undefined ? undefined : () => next(picked)} />
      </Page>
    </Screen>
  );
}

function QuestionBox({ q }: { q: Question }) {
  return (
    <View>
      <Gradient g={G.sunset} style={S({ borderRadius: 28, paddingTop: 46, paddingHorizontal: 22, paddingBottom: 26, gap: 8 })}>
        <T size={15} center>Boşluğa hangisi gelir?</T>
        <BlankSentence before={q.before} after={q.after} width={m.W - 92} />
      </Gradient>
      <View style={S({ position: 'absolute', left: 0, right: 0, top: -54, alignItems: 'center' })}>
        <Buddy size={88} mood="look" />
      </View>
    </View>
  );
}

/** 1b. Seviye sonucu */
export function LevelResultScreen({ navigation, route }: Props<'LevelResult'>) {
  const store = useStore();
  const { level } = route.params;
  return (
    <Screen gradient={G.day} light>
      <View style={S({ position: 'absolute', left: 0, right: 0, top: 66 + m.top, alignItems: 'center' })}>
        <Buddy size={132} mood="party" />
        <Gap h={14} />
        <T size={17} w={500} c={C.white}>Senin seviyen</T>
        <T size={92} w={800} h={1} ls={-0.04} c={C.white}>{level}</T>
      </View>
      <Sheet top={378} bottom={33}>
        <Title size={24}>{levelTexts[level].praise}</Title>
        <Gap h={8} />
        <T size={15} c={C.muted}>Konuların bu seviyeden gelecek. İstediğin zaman değiştirebilirsin.</T>
        <Gap h={18} />
        <View accessible accessibilityLabel={`Seviye ölçeği, ${level} işaretli`} style={S({ height: 182, flexDirection: 'row', alignItems: 'flex-end', gap: 12 })}>
          {levels.map((l, i) => {
            const on = l === level;
            const box = S({ height: 44 + 34 * i, borderRadius: 14, alignSelf: 'stretch' });
            return (
              <View key={l} style={S({ flex: 1, alignItems: 'center', gap: 8 })}>
                {on ? <Gradient g={G.warm} style={box} /> : <View style={[box, { backgroundColor: '#DDE4FF' }]} />}
                <T size={16} w={on ? 700 : 500} c={on ? C.ink : C.muted}>{l}</T>
              </View>
            );
          })}
        </View>
        <Spacer />
        <Btn
          label="Çarka geç"
          onPress={() => {
            store.setLevel(level);
            goHome(navigation);
          }}
        />
      </Sheet>
    </Screen>
  );
}
