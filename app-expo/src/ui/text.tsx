import type { ReactNode } from 'react';
import { Text, View, type StyleProp, type TextStyle } from 'react-native';

import widths from './lexend-widths.json';
import { m, px, S } from './scale';
import { C } from './theme';

export type Weight = 400 | 500 | 600 | 700 | 800;
export const family: Record<Weight, string> = {
  400: 'Lexend_400Regular',
  500: 'Lexend_500Medium',
  600: 'Lexend_600SemiBold',
  700: 'Lexend_700Bold',
  800: 'Lexend_800ExtraBold',
};

/** Yazı biçimi: w kalınlık, h satır yüksekliği (kat), ls harf aralığı (em), c renk. */
export type Font = { size: number; w?: Weight; h?: number; ls?: number; c?: string };
export const h1 = (size: number, c?: string): Font => ({ size, w: 700, h: 1.14, ls: -0.025, c });

// Lexend'in doğal satır yüksekliği 1.25. Daha sıkı satırda iPhone yazıyı yukarı kaydırır;
// bu yüzden satır doğal bırakılır, fazlası eksi boşlukla alınır. Yalnızca tek satırlık yazılarda kullanılır.
const NATURAL = 1.25;

type Props = Font & { children: ReactNode; center?: boolean; lines?: number; style?: StyleProp<TextStyle> };

export function T({ size, w = 400, h = 1.45, ls = 0, c = C.ink, center, lines, style, children }: Props) {
  return (
    <Text
      allowFontScaling={false}
      numberOfLines={lines}
      style={[
        {
          fontFamily: family[w],
          fontSize: px(size),
          lineHeight: px(size * Math.max(h, NATURAL)),
          marginVertical: h < NATURAL ? px((size * (h - NATURAL)) / 2) : 0,
          letterSpacing: px(size * ls),
          color: c,
          includeFontPadding: false,
        },
        center && { textAlign: 'center' },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

const table = widths as Record<string, Record<string, number>>;

/** Metnin tasarım birimiyle genişliği. */
export function textWidth(text: string, size: number, w: 500 | 600 | 700 = 700, ls = 0) {
  let n = 0;
  for (const ch of text) n += (table[w][ch] ?? 600) / 1000 + ls;
  return n * size;
}

/** Satırları dengeli böler: satır sayısı artmadan en dar genişlik (CSS "text-wrap: balance"). */
export function balanceLines(words: number[], space: number, max: number) {
  const wrap = (limit: number) => {
    const lines: number[][] = [];
    let w = 0;
    words.forEach((x, i) => {
      const line = lines.at(-1);
      if (line && w + space + x <= limit) {
        line.push(i);
        w += space + x;
      } else {
        lines.push([i]);
        w = x;
      }
    });
    return lines;
  };
  let best = wrap(max);
  const count = best.length;
  let lo = Math.max(...words);
  let hi = max;
  while (count > 1 && hi - lo > 0.5) {
    const mid = (lo + hi) / 2;
    const lines = wrap(mid);
    if (lines.length <= count) {
      best = lines;
      hi = mid;
    } else lo = mid;
  }
  return best;
}

/** Satırları dengeli bölünen kalın başlık. width: tasarım birimiyle en geniş alan. */
export function Title({ children, size, width, c, center }: { children: string; size: number; width?: number; c?: string; center?: boolean }) {
  const words = children.split(' ');
  const wide = (t: string) => textWidth(t, size, 700, -0.025);
  // Cihazın kendi ölçümü az da olsa farklı olabilir; küçük bir pay bırakılır.
  const lines = balanceLines(words.map(wide), wide(' '), (width ?? m.W - 48) * 0.985);
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={children}>
      {lines.map((l, i) => (
        <T key={i} {...h1(size, c)} center={center}>
          {l.map((j) => words[j]).join(' ')}
        </T>
      ))}
    </View>
  );
}

/** Boşluklu test cümlesi: "___" yerine altı çizili boşluk çizilir. */
export function BlankSentence({ before, after, width }: { before: string; after: string; width: number }) {
  const size = 25;
  const h = 1.3;
  const ls = -0.015;
  const blank = 78;
  const measureWord = (t: string) => textWidth(t, size, 600, ls);
  const space = measureWord(' ');
  // Boşluğa bitişik noktalama aynı parçada kalır.
  const parts = `${before}\u0000${after}`.split(' ').filter(Boolean);
  const lines = balanceLines(
    parts.map((p) => measureWord(p.replace('\u0000', '')) + (p.includes('\u0000') ? blank : 0)),
    space,
    width * 0.985,
  );
  const font = { size, w: 600 as const, h, ls };
  return (
    <View accessible accessibilityLabel={`${before}boşluk${after}`}>
      {lines.map((l, i) => (
        <View key={i} style={S({ flexDirection: 'row', justifyContent: 'center', columnGap: space })}>
          {l.map((j) => {
            const [a, b] = parts[j].split('\u0000');
            if (b === undefined) return <T key={j} {...font}>{a}</T>;
            return (
              <View key={j} style={{ flexDirection: 'row' }}>
                {!!a && <T {...font}>{a}</T>}
                {/* Çizgi yazının taban çizgisine oturur: (1.3 - 1.25) / 2 + 1 em. */}
                <View style={S({ width: blank, height: size * 1.025, borderBottomWidth: 3, borderColor: C.ink })} />
                {!!b && <T {...font}>{b}</T>}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

/** Bir parçası renkli kutuda duran cümle. */
export function MarkedSentence({ parts, fg, bg, size = 20 }: { parts: [string, string, string]; fg: string; bg: string; size?: number }) {
  const [before, mark, after] = parts;
  const font = { size, w: 500 as const, h: 1.4 };
  const split = (t: string) => t.split(' ').filter(Boolean);
  const head = split(before);
  const tail = split(after);
  // Kutuya bitişik ek ya da noktalama (".", "'s") kutudan ayrılmaz.
  const glued = after && !after.startsWith(' ') ? tail.shift() : undefined;
  return (
    <View
      accessible
      accessibilityLabel={before + mark + after}
      style={S({ flexDirection: 'row', flexWrap: 'wrap', columnGap: textWidth(' ', size, 500) })}
    >
      {head.map((t, i) => <T key={`h${i}`} {...font}>{t}</T>)}
      {!!mark && (
        <View style={{ flexDirection: 'row', flexShrink: 1 }}>
          <View style={S({ paddingHorizontal: 4, flexShrink: 1 })}>
            <View style={[S({ position: 'absolute', left: -2, right: -2, top: 0.5, bottom: 0.5, borderRadius: 8 }), { backgroundColor: bg }]} />
            <T size={size} w={700} h={1.4} c={fg}>{mark}</T>
          </View>
          {!!glued && <T {...font}>{glued}</T>}
        </View>
      )}
      {tail.map((t, i) => <T key={`t${i}`} {...font}>{t}</T>)}
    </View>
  );
}
