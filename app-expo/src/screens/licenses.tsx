import { useState } from 'react';
import { FlatList, Pressable, ScrollView, View } from 'react-native';

import licenses from '../data/licenses.json';
import type { Props } from '../nav';
import { Gap, Icon, NavBtn, Screen } from '../ui/common';
import { m, S } from '../ui/scale';
import { T, Title } from '../ui/text';
import { C } from '../ui/theme';

const { packages, texts } = licenses;

/** Ayarlar > Açık kaynak lisansları. Liste scripts/licenses.js ile üretilir. */
export function LicensesScreen({ navigation }: Props<'Licenses'>) {
  const [open, setOpen] = useState<(typeof packages)[number] | null>(null);
  return (
    <Screen>
      <View style={S({ flex: 1, paddingTop: 52 + m.top, paddingHorizontal: 24 })}>
        <NavBtn onPress={() => (open ? setOpen(null) : navigation.goBack())} />
        <Gap h={20} />
        <Title size={open ? 24 : 32}>{open ? open.name : 'Açık kaynak lisansları'}</Title>
        <Gap h={6} />
        <T size={15} c={C.muted}>{open ? open.license : 'Uygulama bu yazılımlarla yapıldı.'}</T>
        <Gap h={16} />
        {open && (
          <ScrollView style={{ flex: 1 }} contentContainerStyle={S({ paddingBottom: 33 + m.bottom })}>
            <T size={13}>{texts[open.text]}</T>
          </ScrollView>
        )}
        {/* Metinden dönünce listede kalınan yer korunsun diye liste yalnızca gizlenir. */}
        <FlatList
          style={open ? { display: 'none' } : { flex: 1 }}
          data={packages}
          keyExtractor={(p) => p.name}
          contentContainerStyle={S({ gap: 8, paddingBottom: 33 + m.bottom })}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => setOpen(item)}
              style={S({ minHeight: 60, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 10, gap: 12, flexDirection: 'row', alignItems: 'center', backgroundColor: C.tint })}
            >
              <View style={{ flex: 1 }}>
                <T size={15} w={600}>{item.name}</T>
                <T size={13} c={C.muted}>{item.license}</T>
              </View>
              <Icon name="next" size={18} c={C.muted} />
            </Pressable>
          )}
        />
      </View>
    </Screen>
  );
}
