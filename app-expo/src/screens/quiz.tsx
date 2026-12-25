import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { errorLabel, highlight, type Mistake } from '../data/models';
import { ask, makeQuiz } from '../data/quiz';
import type { Props } from '../nav';
import { Buddy } from '../ui/buddy';
import { Bar, Btn, Dot, Gap, LinkBtn, native, NavBtn, Screen } from '../ui/common';
import { m, S } from '../ui/scale';
import { MarkedSentence, T, Title } from '../ui/text';
import { C, G } from '../ui/theme';

/** Öğrencinin kendi hatalarından quiz. Bilinmeyen soru sona eklenir ve bilinene kadar yeniden sorulur. */
export function QuizScreen({ navigation, route }: Props<'Quiz'>) {
  const { mistakes, session } = route.params;
  const [queue, setQueue] = useState(() => makeQuiz(mistakes));
  const [total, setTotal] = useState(queue.length);
  const [picked, setPicked] = useState<number | null>(null);
  const [missed, setMissed] = useState<Mistake[]>([]);

  // Yeni konuşmada quiz hatalarla sonuç arasındadır; başka yerden açıldıysa oraya dönülür.
  const leave = () => (session ? navigation.replace('Result', { session }) : navigation.goBack());
  const q = queue[0];
  if (!q) {
    const again = () => {
      const fresh = makeQuiz(mistakes);
      setQueue(fresh);
      setTotal(fresh.length);
      setMissed([]);
    };
    return <QuizResult total={total} missed={missed} button={session ? 'Sonucumu gör' : 'Tamam'} onDone={leave} onAgain={again} />;
  }

  const done = picked !== null;
  const right = picked === q.answer;
  function pick(i: number) {
    setPicked(i);
    const ok = i === q.answer;
    if (native) Haptics.notificationAsync(Haptics.NotificationFeedbackType[ok ? 'Success' : 'Error']).catch(() => {});
    if (!ok && !missed.includes(q.mistake)) setMissed([...missed, q.mistake]);
  }
  function next() {
    setQueue(right ? queue.slice(1) : [...queue.slice(1), ask(q.mistake)]);
    setPicked(null);
  }

  return (
    <Screen color={C.white}>
      <View style={S({ paddingTop: 52 + m.top, paddingHorizontal: 24, paddingBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 14 })}>
        <NavBtn icon="cross" label="Quizden çık" onPress={leave} />
        <View style={{ flex: 1 }}>
          <Bar value={(total - queue.length + (right ? 1 : 0)) / total} g={G.warmBar} />
        </View>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={S({ paddingTop: 14, paddingHorizontal: 24, paddingBottom: 20 })}>
        <T size={14} w={600} c={C.blue}>{errorLabel(q.mistake.type)}</T>
        <Gap h={2} />
        <Title size={28}>Hangisi doğru?</Title>
        <Gap h={20} />
        <View style={S({ gap: 12 })}>
          {q.options.map((text, i) => (
            <Option key={i} text={text} other={q.options[1 - i]} state={!done ? 'open' : i === q.answer ? 'right' : i === picked ? 'wrong' : 'off'} onPress={() => pick(i)} />
          ))}
        </View>
        {done && (
          <View accessibilityLiveRegion="polite" style={S({ marginTop: 20, borderRadius: 22, padding: 18, gap: 4, backgroundColor: right ? C.rightBg : C.peachBg })}>
            <T size={17} w={600}>{right ? 'Doğru!' : 'Olmadı, birazdan tekrar soracağım'}</T>
            <T size={15} h={1.5}>{q.mistake.explanation}</T>
          </View>
        )}
      </ScrollView>
      <View style={S({ paddingHorizontal: 24, paddingTop: 12, paddingBottom: 33 + m.bottom })}>
        <Btn label={right && queue.length === 1 ? 'Bitir' : 'Sıradaki'} onPress={done ? next : undefined} />
      </View>
    </Screen>
  );
}

const looks = {
  open: { border: C.line, bg: C.white },
  off: { border: C.line, bg: C.white },
  right: { border: C.right, bg: C.white },
  wrong: { border: C.wrong, bg: C.white },
};

function Option({ text, other, state, onPress }: { text: string; other: string; state: keyof typeof looks; onPress: () => void }) {
  const told = state === 'right' || state === 'wrong';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={state === 'right' ? `${text}, doğru` : state === 'wrong' ? `${text}, yanlış` : text}
      accessibilityState={{ disabled: state !== 'open' }}
      disabled={state !== 'open'}
      onPress={onPress}
      style={[
        S({ minHeight: 84, borderRadius: 22, borderWidth: 2, paddingHorizontal: 18, paddingVertical: 16, gap: 12, flexDirection: 'row', alignItems: 'center' }),
        { borderColor: looks[state].border, backgroundColor: looks[state].bg, opacity: state === 'off' ? 0.55 : 1 },
      ]}
    >
      <View style={{ flex: 1 }}>
        {told ? (
          <MarkedSentence size={18} parts={highlight(text, other)} fg={state === 'right' ? C.right : C.wrong} bg={state === 'right' ? C.rightBg : C.wrongBg} />
        ) : (
          <T size={18} w={500}>{text}</T>
        )}
      </View>
      {told && <Dot name={state === 'right' ? 'check' : 'cross'} c={state === 'right' ? C.right : C.wrong} />}
    </Pressable>
  );
}

function QuizResult({ total, missed, button, onDone, onAgain }: { total: number; missed: Mistake[]; button: string; onDone: () => void; onAgain: () => void }) {
  const known = total - missed.length;
  return (
    <Screen gradient={G.sunset}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={S({ paddingTop: 72 + m.top, paddingHorizontal: 24, paddingBottom: 20, alignItems: 'center' })}>
        <Buddy size={120} mood={known === total ? 'party' : 'smile'} />
        <Gap h={14} />
        <Title size={30} center>{known === total ? 'Hepsini bildin!' : known * 2 >= total ? 'Güzel gidiyorsun!' : 'Biraz daha çalışalım'}</Title>
        <Gap h={6} />
        <T size={17} center>{`İlk denemede ${total} sorudan ${known} doğru`}</T>
        {missed.length > 0 && (
          <View style={S({ alignSelf: 'stretch', marginTop: 24, borderRadius: 24, padding: 18, gap: 12, backgroundColor: C.white })}>
            <T size={17} w={600}>Bunlara bir daha bak</T>
            {missed.map((e) => (
              <MarkedSentence key={e.original} size={16.5} parts={highlight(e.correction, e.original)} fg={C.right} bg={C.rightBg} />
            ))}
          </View>
        )}
      </ScrollView>
      <View style={S({ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 33 + m.bottom })}>
        <LinkBtn label="Yeniden çöz" c={C.ink} onPress={onAgain} />
        <Gap h={6} />
        <Btn label={button} kind="white" onPress={onDone} />
      </View>
    </Screen>
  );
}
