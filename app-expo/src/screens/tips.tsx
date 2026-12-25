import { ScrollView, View } from 'react-native';

import type { Props } from '../nav';
import { Gap, NavBtn, Screen } from '../ui/common';
import { m, S } from '../ui/scale';
import { T, Title } from '../ui/text';
import { C } from '../ui/theme';
import { listCount, ListItems, listNames, listTexts } from './lists';

/** Geçmişteki bir konuşmanın önerileri: üç liste alt alta. Puan ve övgü yalnızca yeni konuşmanın sonucunda çıkar. */
export function TipsScreen({ navigation, route }: Props<'Tips'>) {
  const { topic, feedback } = route.params.session;
  return (
    <Screen color={C.white}>
      {/* Geri tuşu kaydırınca da yerinde kalır. */}
      <View style={S({ paddingTop: 52 + m.top, paddingHorizontal: 20, paddingBottom: 10 })}>
        <NavBtn bg={C.tint} onPress={() => navigation.goBack()} />
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={S({ paddingTop: 6, paddingHorizontal: 20, paddingBottom: 40 + m.bottom })}>
        <Title size={28} width={m.W - 40}>Öneriler ve kelimeler</Title>
        <Gap h={4} />
        <T size={15} c={C.muted}>{topic}</T>
        {listNames.filter((name) => listCount(name, feedback)).map((name) => (
          <View key={name}>
            <Gap h={28} />
            <T size={19} w={600}>{listTexts[name].title}</T>
            <T size={14.5} c={C.muted}>{listTexts[name].sub}</T>
            <Gap h={12} />
            <View style={S({ gap: 12 })}>
              <ListItems name={name} feedback={feedback} />
            </View>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}
