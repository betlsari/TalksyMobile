import { memo } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Stop, Text as SvgText } from 'react-native-svg';

import { px } from './scale';
import { family } from './text';
import { C } from './theme';

const R = 164;
const slices = [
  [C.blue, '#4C74FF'],
  ['#FF9F6B', '#FFC08F'],
  ['#6FBBFF', '#A0D6FF'],
  ['#FF6E9A', '#FF96B5'],
  ['#AB9AFF', '#CBBFFF'],
];
const rad = (d: number) => (d * Math.PI) / 180;
const at = (d: number, r: number) => `${(r * Math.cos(rad(d - 90))).toFixed(3)} ${(r * Math.sin(rad(d - 90))).toFixed(3)}`;
const slicePath = (i: number, step: number) => `M0 0L${at((i - 0.5) * step, R)}A${R} ${R} 0 0 1 ${at((i + 0.5) * step, R)}Z`;
const pin = 'M0 -138C-5 -152 -23 -166 -23 -186A23 23 0 0 1 23 -186C23 -166 5 -152 0 -138Z';

// Katmanların hepsi aynı alanı kaplar; yalnızca dilimler döner.
const box = { viewBox: '-190 -212 380 418', width: '100%', height: '100%' } as const;

const Base = memo(() => (
  <Svg {...box} style={StyleSheet.absoluteFill}>
    <Defs>
      <LinearGradient id="rim" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor={C.white} />
        <Stop offset="1" stopColor="#D3DEFF" />
      </LinearGradient>
    </Defs>
    <Circle cy={14} r={184} fill={C.wrong} fillOpacity={0.26} />
    <Circle cy={5} r={184} fill="#A9BEFF" />
    <Circle r={184} fill="url(#rim)" />
  </Svg>
));

/** Yazıların yönü çarkın duracağı açıya (rest) göre seçilir, dönerken takla atmaz. */
const Slices = memo(({ labels, rest }: { labels: string[]; rest: number }) => {
  const step = 360 / labels.length;
  return (
    <Svg {...box} viewBox="-190 -190 380 380">
      <Defs>
        {slices.map(([outer, inner], i) => (
          <RadialGradient key={i} id={`slice${i}`} gradientUnits="userSpaceOnUse" cx={0} cy={0} fx={0} fy={0} r={R} rx={R} ry={R}>
            <Stop offset="0.2" stopColor={inner} />
            <Stop offset="1" stopColor={outer} />
          </RadialGradient>
        ))}
      </Defs>
      {labels.map((label, i) => {
        const mid = i * step;
        const stop = (((mid + rest) % 360) + 360) % 360;
        const left = stop > 180;
        return (
          <G key={label}>
            <Path d={slicePath(i, step)} fill={`url(#slice${i % slices.length})`} stroke={C.white} strokeWidth={2.5} strokeLinejoin="round" />
            <G transform={`rotate(${left ? mid + 90 : mid - 90})`}>
              <SvgText x={left ? -(R - 17) : R - 17} y={5} textAnchor={left ? 'start' : 'end'} fontFamily={family[600]} fontSize={13.8} fill={i % slices.length === 0 ? C.white : C.ink}>
                {label}
              </SvgText>
            </G>
          </G>
        );
      })}
    </Svg>
  );
});

const Dim = memo(({ n, win }: { n: number; win: number }) => (
  <Svg {...box} viewBox="-190 -190 380 380">
    {Array.from({ length: n }, (_, i) => i !== win && <Path key={i} d={slicePath(i, 360 / n)} fill={C.white} fillOpacity={0.58} />)}
  </Svg>
));

// İğne çarkın alanından 20 birim yukarı taşar; alan o kadar büyütülür, yoksa ucu kesilir.
const Top = memo(({ u }: { u: number }) => (
  <Svg viewBox="-190 -232 380 438" width="100%" height={px(438 * u)} style={{ position: 'absolute', left: 0, top: px(-20 * u) }}>
    <Defs>
      <LinearGradient id="hub" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor={C.white} />
        <Stop offset="1" stopColor="#D3DEFF" />
      </LinearGradient>
      <LinearGradient id="pin" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor={C.amber} />
        <Stop offset="1" stopColor={C.rose} />
      </LinearGradient>
    </Defs>
    <Circle r={R} fill="none" stroke={C.ink} strokeOpacity={0.12} strokeWidth={5} />
    {Array.from({ length: 20 }, (_, i) => {
      const a = rad(i * 18 - 81);
      return <Circle key={i} cx={174 * Math.cos(a)} cy={174 * Math.sin(a)} r={3.6} fill={i % 2 ? C.pink : C.amber} />;
    })}
    <Circle cy={5} r={45} fill={C.ink} fillOpacity={0.22} />
    <Circle r={44} fill="url(#hub)" />
    <Circle r={35} fill={C.white} />
    <SvgText y={6} textAnchor="middle" fontFamily={family[700]} fontSize={17} fill={C.blue}>Çevir</SvgText>
    <G transform="translate(0 -18)">
      <Path d={pin} fill={C.ink} fillOpacity={0.22} transform="translate(0 7)" />
      <Path d={pin} fill="url(#pin)" stroke={C.white} strokeWidth={4} />
      <Circle cy={-186} r={8} fill={C.white} />
    </G>
  </Svg>
));

type Props = { labels: string[]; size?: number; turn: Animated.Value; rest: number; win: number | null; dim: Animated.AnimatedInterpolation<number> | Animated.Value };

/** Konu çarkı. turn derece cinsinden dönüş; win seçilen dilim, dim 0-1 arası diğerlerinin solması. */
export function Wheel({ labels, size = 370, turn, rest, win, dim }: Props) {
  const u = size / 380;
  // Dönen kare, çarkın merkezine (viewBox'ta 0,0) oturur.
  const disc = { position: 'absolute' as const, left: 0, top: px(22 * u), width: px(size), height: px(size) };
  const rotate = turn.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });
  return (
    <View style={{ width: px(size), height: px(418 * u) }}>
      <Base />
      <Animated.View style={[disc, { transform: [{ rotate }] }]}>
        <Slices labels={labels} rest={rest} />
        {win !== null && (
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: dim }]}>
            <Dim n={labels.length} win={win} />
          </Animated.View>
        )}
      </Animated.View>
      <Top u={u} />
    </View>
  );
}
