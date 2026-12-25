import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { errorLabel, highlight, type Mistake } from '../data/models';
import { quizable } from '../data/quiz';
import { rules } from '../data/rules';
import { dayLabel } from '../data/stats';
import { useStore } from '../data/store';
import { trend, type Trend } from '../data/trend';
import type { Props } from '../nav';
import { Btn, Dot, Gap, Icon, LinkBtn, NavBtn, Screen } from '../ui/common';
import { m, S } from '../ui/scale';
import { MarkedSentence, T, Title } from '../ui/text';
import { C } from '../ui/theme';

const PAGE = 20;

/** İlerlemede bir hata türüne dokununca açılır: azalıyor mu, kısa kural ve öğrencinin kendi cümleleri. */
export function ErrorTypeScreen({ navigation, route }: Props<'ErrorType'>) {
  const { type } = route.params;
  const { sessions, now } = useStore();
  const [count, setCount] = useState(PAGE);
  const mine = sessions.flatMap((s) => s.feedback.errors.filter((e) => e.type === type).map((e) => ({ s, e })));
  const mistakes = mine.map(({ e }) => e);
  const change = trend(sessions, type);
  const rule = rules[type];
  return (
    <Screen color={C.tint}>
      <View style={S({ paddingTop: 52 + m.top, paddingHorizontal: 20, paddingBottom: 10 })}>
        <NavBtn bg={C.white} onPress={() => navigation.goBack()} />
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={S({ paddingTop: 6, paddingHorizontal: 20, paddingBottom: 40 + m.bottom })}>
        <Title size={30} width={m.W - 40}>{errorLabel(type)}</Title>
        <Gap h={4} />
        <T size={15} c={C.muted}>{`Bu hatayı ${mine.length} kez yaptın.`}</T>

        {change && <Change change={change} />}

        {rule && (
          <>
            <Head>Kısa kural</Head>
            <View style={S({ borderRadius: 24, padding: 18, backgroundColor: C.white })}>
              <T size={15.5}>{rule.text}</T>
              {rule.examples.map((x) => (
                <View key={x.wrong} style={S({ marginTop: 14, gap: 8 })}>
                  <Line e={{ original: x.wrong, correction: x.right }} />
                </View>
              ))}
            </View>
          </>
        )}

        <Head>Senin cümlelerin</Head>
        <View style={S({ gap: 12 })}>
          {mine.slice(0, count).map(({ s, e }, i) => (
            <Pressable
              key={i}
              accessibilityRole="button"
              onPress={() => navigation.navigate('Session', { session: s })}
              style={S({ borderRadius: 24, padding: 18, gap: 8, backgroundColor: C.white })}
            >
              <Line e={e} />
              <T size={14.5} c={C.muted}>{e.explanation}</T>
              <View style={S({ flexDirection: 'row', alignItems: 'center', gap: 8 })}>
                <T size={13.5} w={500} c={C.blue} lines={1} style={{ flex: 1 }}>{`${dayLabel(s.date, now())}, ${s.topic}`}</T>
                <Icon name="next" size={16} c={C.blue} />
              </View>
            </Pressable>
          ))}
        </View>
        {mine.length > count && <LinkBtn label="Daha fazla göster" onPress={() => setCount(count + PAGE)} />}
      </ScrollView>
      {quizable(mistakes).length > 0 && (
        <View style={S({ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 33 + m.bottom })}>
          <Btn label="Bu hatalardan quiz çöz" onPress={() => navigation.navigate('Quiz', { mistakes })} />
        </View>
      )}
    </Screen>
  );
}

const Head = ({ children }: { children: string }) => (
  <View style={S({ marginTop: 26, marginBottom: 10 })}>
    <T size={19} w={600}>{children}</T>
  </View>
);

/** Yanlış cümle, altında doğrusu. */
const Line = ({ e }: { e: Pick<Mistake, 'original' | 'correction'> }) => (
  <>
    <View style={S({ flexDirection: 'row', gap: 10 })}>
      <Dot name="cross" c={C.wrong} size={14} />
      <View style={{ flex: 1 }}>
        <MarkedSentence size={16.5} parts={highlight(e.original, e.correction)} fg={C.wrong} bg={C.wrongBg} />
      </View>
    </View>
    <View style={S({ flexDirection: 'row', gap: 10 })}>
      <Dot name="check" c={C.right} size={14} />
      <View style={{ flex: 1 }}>
        <MarkedSentence size={16.5} parts={highlight(e.correction, e.original)} fg={C.right} bg={C.rightBg} />
      </View>
    </View>
  </>
);

const looks = {
  less: { title: 'Azalıyor, böyle devam!', bg: C.rightBg },
  same: { title: 'Pek değişmedi', bg: C.lilacBg },
  more: { title: 'Bu ara biraz arttı', bg: C.peachBg },
};

function Change({ change: { size, now, before, way } }: { change: Trend }) {
  const side = (label: string, n: number) => (
    <View style={{ flex: 1 }}>
      <T size={26} w={700} h={1.25} ls={-0.02}>{n}</T>
      <T size={13.5}>{label}</T>
    </View>
  );
  return (
    <View style={S({ marginTop: 18, borderRadius: 24, padding: 18, gap: 10, backgroundColor: looks[way].bg })}>
      <T size={17} w={600}>{looks[way].title}</T>
      <View style={S({ flexDirection: 'row', gap: 12 })}>
        {side(`önceki ${size} konuşmanda`, before)}
        {side(`son ${size} konuşmanda`, now)}
      </View>
    </View>
  );
}
