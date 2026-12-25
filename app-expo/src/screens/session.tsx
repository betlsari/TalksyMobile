import { ScrollView, View } from 'react-native';

import { markText } from '../data/marks';
import { errorLabel, highlight, minutesOf } from '../data/models';
import { quizable } from '../data/quiz';
import { dayLabel } from '../data/stats';
import { useStore } from '../data/store';
import type { Props } from '../nav';
import { Btn, Gap, NavBtn, Ring, Screen } from '../ui/common';
import { m, S } from '../ui/scale';
import { family, MarkedSentence, T, Title } from '../ui/text';
import { C } from '../ui/theme';
import { listCount, listNames } from './lists';

/** Geçmişten açılan konuşma: öğrencinin söyledikleri, hatalı yerler işaretli, altında hatalar ve doğruları. */
export function SessionScreen({ navigation, route }: Props<'Session'>) {
  const { sessions, now } = useStore();
  // Hata silindiyse güncel hâli gösterilir.
  const session = sessions.find((s) => s.date === route.params.session.date) ?? route.params.session;
  const { errors, score } = session.feedback;
  const tips = listNames.some((name) => listCount(name, session.feedback));
  const quiz = quizable(errors).length > 0;
  return (
    <Screen color={C.tint}>
      {/* Geri tuşu ve puan kaydırınca da yerinde kalır. */}
      <View style={S({ paddingTop: 52 + m.top, paddingHorizontal: 20, paddingBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' })}>
        <NavBtn bg={C.white} onPress={() => navigation.goBack()} />
        <Ring size={56} value={score / 10} stroke={7} track={C.line} colors={score < 7 ? [C.amber, C.rose] : [C.blueSoft, C.blue]}>
          <T size={20} w={700}>{score}</T>
        </Ring>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={S({ paddingTop: 6, paddingHorizontal: 20, paddingBottom: 24 })}>
        <Title size={28} width={m.W - 40}>{session.topic}</Title>
        <Gap h={4} />
        <T size={15} c={C.muted}>{`${dayLabel(session.date, now())}, ${session.level}, ${minutesOf(session.duration_sec)} dakika`}</T>

        <Gap h={22} />
        <T size={19} w={600}>Sen ne dedin?</T>
        <Gap h={10} />
        <View style={S({ borderRadius: 24, padding: 18, backgroundColor: C.white })}>
          <T size={16.5} h={1.65}>
            {markText(session.text, errors).map((p, i) =>
              p.wrong ? (
                <T key={i} size={16.5} h={1.65} c={C.wrong} style={{ backgroundColor: C.wrongBg, fontFamily: family[600] }}>{p.text}</T>
              ) : (
                p.text
              ),
            )}
          </T>
        </View>

        <Gap h={24} />
        <T size={19} w={600}>{errors.length ? `Hataların (${errors.length})` : 'Hiç hata bulamadım'}</T>
        <Gap h={10} />
        <View style={S({ gap: 12 })}>
          {errors.map((e, i) => (
            <View key={i} style={S({ borderRadius: 24, padding: 18, backgroundColor: C.white })}>
              <T size={14} w={600} c={C.blue}>{errorLabel(e.type)}</T>
              <Gap h={8} />
              <MarkedSentence size={17} parts={highlight(e.original, e.correction)} fg={C.wrong} bg={C.wrongBg} />
              <Gap h={6} />
              <MarkedSentence size={17} parts={highlight(e.correction, e.original)} fg={C.right} bg={C.rightBg} />
              <Gap h={10} />
              <T size={14.5} c={C.muted}>{e.explanation}</T>
            </View>
          ))}
        </View>
      </ScrollView>
      {/* Hata sayısı ne olursa olsun düğmeler hep görünür. */}
      {(tips || quiz) && (
        <View style={S({ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 33 + m.bottom, flexDirection: 'row', gap: 12 })}>
          {tips && (
            <View style={{ flex: 1 }}>
              <Btn label={quiz ? 'Öneriler' : 'Öneriler ve kelimeler'} kind={quiz ? 'white' : 'blue'} onPress={() => navigation.navigate('Tips', { session })} />
            </View>
          )}
          {quiz && (
            <View style={{ flex: 1 }}>
              <Btn label="Quiz çöz" onPress={() => navigation.navigate('Quiz', { mistakes: errors })} />
            </View>
          )}
        </View>
      )}
    </Screen>
  );
}
