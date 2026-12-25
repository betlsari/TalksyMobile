import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { dayLabel, monthDays, monthName, monthsBetween, totalMinutes } from '../data/stats';
import { useStore } from '../data/store';
import type { Props } from '../nav';
import { Gap, Icon, NavBtn, Screen } from '../ui/common';
import { m, S } from '../ui/scale';
import { T, Title } from '../ui/text';
import { C } from '../ui/theme';
import { dayNames, HistoryRow } from './home';

/** İleriye en çok kaç ay gidilebilir? */
const AHEAD = 12;

/** Uygulamaya başlanan günden ileriye, konuşulan günlerin aylık takvimi. Güne dokununca yalnızca o günün konuşmaları listelenir. */
export function CalendarScreen({ navigation }: Props<'Calendar'>) {
  const { sessions, started, now } = useStore();
  const today = now();
  const start = new Date(started);
  // 0: bu ay, eksi: önceki aylar, artı: sonraki aylar.
  const [shown, setShown] = useState(0);
  const [day, setDay] = useState<number | null>(null);

  const month = new Date(today.getFullYear(), today.getMonth() + shown, 1);
  const { lead, days } = monthDays(sessions, month);
  const talked = days.filter((d) => d.length);
  const list = day ? days[day - 1] : [...talked].reverse().flat();
  const first = !monthsBetween(start, month);
  const go = (n: number) => {
    setShown(shown + n);
    setDay(null);
  };
  const arrow = (icon: 'back' | 'next', label: string, on: boolean, n: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !on }}
      disabled={!on}
      onPress={() => go(n)}
      style={[S({ width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: C.tint }), { opacity: on ? 1 : 0.35 }]}
    >
      <Icon name={icon} size={20} />
    </Pressable>
  );

  return (
    <Screen color={C.tint}>
      <View style={S({ paddingTop: 52 + m.top, paddingHorizontal: 20, paddingBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 14 })}>
        <NavBtn bg={C.white} onPress={() => navigation.goBack()} />
        <Title size={28}>Takvim</Title>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={S({ paddingTop: 6, paddingHorizontal: 20, paddingBottom: 40 + m.bottom })}>
        <View style={S({ borderRadius: 28, padding: 14, backgroundColor: C.white })}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            {arrow('back', 'Önceki ay', shown > -monthsBetween(start, today), -1)}
            <View style={{ alignItems: 'center' }}>
              <T size={19} w={600}>{`${monthName(month)} ${month.getFullYear()}`}</T>
              <T size={14} c={C.muted}>{talked.length ? `${talked.length} gün, ${totalMinutes(talked.flat())} dakika` : shown > 0 ? 'Henüz gelmedi' : 'Konuşma yok'}</T>
            </View>
            {arrow('next', 'Sonraki ay', shown < AHEAD, 1)}
          </View>
          <Gap h={12} />
          <View style={{ flexDirection: 'row' }}>
            {dayNames.map((d) => (
              <View key={d} style={{ flex: 1, alignItems: 'center' }}>
                <T size={13} w={500} c={C.muted}>{d}</T>
              </View>
            ))}
          </View>
          <Gap h={4} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {Array.from({ length: lead }, (_, i) => <View key={`b${i}`} style={cell} />)}
            {days.map((talks, i) => {
              const n = i + 1;
              const isToday = !shown && n === today.getDate();
              // Başlamadan önceki ve henüz gelmemiş günler soluk durur.
              const off = shown > 0 || (!shown && n > today.getDate()) || (first && n < start.getDate());
              const on = day === n;
              return (
                <Pressable
                  key={n}
                  accessibilityRole="button"
                  accessibilityLabel={`${n} ${monthName(month)}, ${talks.length ? `${talks.length} konuşma` : 'konuşma yok'}`}
                  accessibilityState={{ disabled: !talks.length, selected: on }}
                  disabled={!talks.length}
                  onPress={() => setDay(on ? null : n)}
                  style={[cell, S({ height: 46, alignItems: 'center', justifyContent: 'center' })]}
                >
                  <View
                    style={S({
                      width: 38,
                      height: 38,
                      borderRadius: 13,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: on ? C.ink : talks.length ? C.blue : 'transparent',
                      borderWidth: isToday && !talks.length ? 2 : 0,
                      borderColor: C.blue,
                    })}
                  >
                    <T size={16} w={talks.length || isToday ? 700 : 400} c={talks.length ? C.white : off ? '#A3A9C6' : C.ink}>{n}</T>
                  </View>
                </Pressable>
              );
            })}
          </View>
          {first && (
            <>
              <Gap h={8} />
              <T size={14} c={C.muted} center>{`Başladığın gün: ${start.getDate()} ${monthName(start)} ${start.getFullYear()}`}</T>
            </>
          )}
        </View>

        {list.length > 0 && (
          <>
            <Gap h={24} />
            <T size={19} w={600}>{day ? dayLabel(list[0].date, today) : `${monthName(month)} konuşmaları`}</T>
            <Gap h={12} />
            <View style={S({ gap: 12 })}>
              {list.map((s) => <HistoryRow key={s.date + s.topic} s={s} />)}
            </View>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const cell = { width: `${100 / 7}%` as const };
