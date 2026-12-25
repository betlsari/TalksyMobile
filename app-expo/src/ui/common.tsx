import { useIsFocused } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useId, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, G as Group, LinearGradient as SvgGradient, Path, Stop } from 'react-native-svg';

import { m, px, S, shadow } from './scale';
import { C, G, type Grad } from './theme';
import { T } from './text';

/** Web'de animasyonlar tarayıcıda çalışır; telefonda sistemin kendi sürücüsü kullanılır. */
export const native = Platform.OS !== 'web';

export function Gradient({ g, style, children }: { g: Grad; style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  return (
    <LinearGradient colors={g.colors} locations={g.locations} start={g.start ?? [0.5, 0]} end={g.end ?? [0.5, 1]} style={style}>
      {children}
    </LinearGradient>
  );
}

/** Bir ekranın zemini ve telefonun üst çubuğunun rengi. */
export function Screen({ gradient, color = C.white, light, children }: { gradient?: Grad; color?: string; light?: boolean; children: ReactNode }) {
  const focused = useIsFocused();
  return (
    <View style={{ flex: 1, backgroundColor: color, overflow: 'hidden' }}>
      {focused && <StatusBar style={light ? 'light' : 'dark'} />}
      {gradient && <Gradient g={gradient} style={StyleSheet.absoluteFill} />}
      {children}
    </View>
  );
}

/** Üst ve alt güvenli boşluğu hesaba katan dikey sayfa. */
export function Page({ top, children }: { top: number; children: ReactNode }) {
  return <View style={S({ flex: 1, paddingTop: top + m.top, paddingHorizontal: 24, paddingBottom: 33 + m.bottom })}>{children}</View>;
}

/** Alttan gelen beyaz sayfa. top verilirse oradan ekranın altına kadar uzanır. */
export function Sheet({ top, bottom = 28, pad = 28, style, children }: { top?: number; bottom?: number; pad?: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  return (
    <View
      style={[
        S({
          backgroundColor: C.white,
          borderTopLeftRadius: 34,
          borderTopRightRadius: 34,
          paddingTop: pad,
          paddingHorizontal: 24,
          paddingBottom: bottom + m.bottom,
        }),
        top !== undefined && S({ position: 'absolute', left: 0, right: 0, bottom: 0, top: top + m.top }),
        style,
      ]}
    >
      {children}
    </View>
  );
}

export const Gap = ({ h }: { h: number }) => <View style={{ height: px(h) }} />;
export const Spacer = () => <View style={{ flex: 1 }} />;

const kinds = {
  blue: [C.blue, C.white, '#1A35BF'],
  white: [C.white, C.blue, '#B9CBFF'],
  ink: [C.ink, C.white, '#070A26'],
  pink: [C.pink, C.ink, '#C94D78'],
};

/** Alt kenarı kalın ana buton; basınca aşağı iner. onPress yoksa soluk durur ve basılmaz. */
export function Btn({ label, kind = 'blue', onPress }: { label: string; kind?: keyof typeof kinds; onPress?: () => void }) {
  const [bg, fg, edge] = kinds[kind];
  const [down, setDown] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      onPress={onPress}
      onPressIn={() => setDown(true)}
      onPressOut={() => setDown(false)}
      style={{ opacity: onPress ? 1 : 0.45 }}
    >
      <View
        style={[
          S({ height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: bg }),
          { boxShadow: shadow(down ? 1 : 5, edge), transform: [{ translateY: down ? px(4) : 0 }] },
        ]}
      >
        <T size={17} w={600} c={fg}>{label}</T>
      </View>
    </Pressable>
  );
}

export function LinkBtn({ label, c = C.blue, onPress }: { label: string; c?: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={S({ height: 44, alignItems: 'center', justifyContent: 'center' })}>
      <T size={15} w={500} c={c}>{label}</T>
    </Pressable>
  );
}

/** Geri / kapat gibi kare simge butonu. */
export function NavBtn({ icon = 'back', label = 'Geri', bg = C.tint, big, onPress }: { icon?: IconName; label?: string; bg?: string; big?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={S({ width: big ? 60 : 44, height: big ? 56 : 44, borderRadius: big ? 18 : 14, alignItems: 'center', justifyContent: 'center', backgroundColor: bg })}
    >
      <Icon name={icon} />
    </Pressable>
  );
}

const ring = 'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0';
const icons = {
  back: 'M15 5 8 12 15 19',
  next: 'M9 5 16 12 9 19',
  check: 'M5 12.5 9.5 17 19 7.5',
  cross: 'M6 6 18 18M18 6 6 18',
  flag: 'M6 21V4H17L15 8 17 12H6',
  wheel: `${ring}M12 3V21M4.2 7.5 19.8 16.5M19.8 7.5 4.2 16.5`,
  clock: `${ring}M12 7V12L15.5 14`,
  settings: 'M4 7H14M18 7H20M4 17H6M10 17H20M18 7a2 2 0 1 1-4 0a2 2 0 1 1 4 0M10 17a2 2 0 1 1-4 0a2 2 0 1 1 4 0',
  calendar: 'M7 5H17a3 3 0 0 1 3 3V17a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM4 10H20M8.5 3V6.5M15.5 3V6.5',
  bars: 'M5 20V14M12 20V9M19 20V4',
};
export type IconName = keyof typeof icons;

export function Icon({ name, size = 24, stroke = 2.2, c = C.ink }: { name: IconName; size?: number; stroke?: number; c?: string }) {
  return (
    <Svg width={px(size)} height={px(size)} viewBox="0 0 24 24">
      <Path d={icons[name]} fill="none" stroke={c} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** Dolu daire içinde beyaz simge. */
export function Dot({ name = 'check', c = C.blue, size = 15 }: { name?: IconName; c?: string; size?: number }) {
  return (
    <View style={S({ width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: c })}>
      <Icon name={name} size={size} stroke={3.4} c={C.white} />
    </View>
  );
}

/** Renk geçişli ilerleme halkası. */
export function Ring({ size, value, stroke, track, colors, children }: { size: number; value: number; stroke: number; track: string; colors: [string, string]; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  const v = Math.min(1, Math.max(0, value));
  // Halkalar birbirinin geçişini almasın.
  const id = `r${useId()}`.replace(/\W/g, '');
  return (
    <View style={S({ width: size, height: size, alignItems: 'center', justifyContent: 'center' })}>
      <Svg width={px(size)} height={px(size)} viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`} style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgGradient id={id} gradientUnits="userSpaceOnUse" x1={-r} y1={-r} x2={r} y2={r}>
            <Stop offset="0" stopColor={colors[0]} />
            <Stop offset="1" stopColor={colors[1]} />
          </SvgGradient>
        </Defs>
        <Circle r={r} fill="none" stroke={track} strokeWidth={stroke} />
        {v > 0 && (
          <Group transform="rotate(-90)">
            <Circle r={r} fill="none" stroke={`url(#${id})`} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${len * v} ${len}`} />
          </Group>
        )}
      </Svg>
      {children}
    </View>
  );
}

/** Yatay ilerleme çubuğu. */
export function Bar({ value, track = C.line, g }: { value: number; track?: string; g?: Grad }) {
  const fill = [S({ height: 12, borderRadius: 6 }), { width: `${Math.min(1, Math.max(0, value)) * 100}%` as const }];
  return (
    <View style={S({ height: 12, borderRadius: 6, backgroundColor: track, overflow: 'hidden' })}>
      {g ? <Gradient g={g} style={fill} /> : <View style={[fill, { backgroundColor: C.blue }]} />}
    </View>
  );
}

const tabItems = [
  ['Çark', 'wheel'],
  ['Geçmiş', 'clock'],
  ['İlerleme', 'bars'],
] as const;

/** Alt menü. active verilmezse hiçbir sekme seçili görünmez. */
export function Tabs({ active, onTab }: { active?: number; onTab: (i: number) => void }) {
  return (
    <View
      style={[
        S({ position: 'absolute', left: 16, right: 16, bottom: 16 + m.bottom, padding: 8, borderRadius: 26, backgroundColor: C.white, flexDirection: 'row', gap: 4 }),
        { boxShadow: shadow(8, 'rgba(21,26,69,0.16)', 24) },
      ]}
    >
      {tabItems.map(([label, icon], i) => {
        const on = i === active;
        const c = on ? C.blue : C.muted;
        return (
          <Pressable
            key={label}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onTab(i)}
            style={S({ flex: 1, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', gap: 3, backgroundColor: on ? C.tint : 'transparent' })}
          >
            <Icon name={icon} size={22} stroke={2} c={c} />
            <T size={13} w={on ? 600 : 500} c={c}>{label}</T>
          </Pressable>
        );
      })}
    </View>
  );
}
