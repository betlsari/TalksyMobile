import { useId } from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { px } from './scale';
import { C } from './theme';

export type Mood = 'smile' | 'think' | 'listen' | 'party' | 'look';

const body = 'M60 6C94 6 112 26 112 56C112 86 94 104 62 104C55 104 49 103 43 101C36 109 26 114 15 114C20 108 23 101 23 92C13 84 8 72 8 56C8 26 26 6 60 6Z';
const line = { fill: 'none', stroke: C.ink, strokeWidth: 4.5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const Eyes = ({ dx, dy }: { dx: number; dy: number }) =>
  [42, 78].map((x) => (
    <G key={x}>
      <Ellipse cx={x} cy={52} rx={10} ry={12} fill={C.white} />
      <Circle cx={x + dx} cy={53 + dy} r={6} fill={C.ink} />
      <Circle cx={x + dx + 2} cy={50.5 + dy} r={2} fill={C.white} />
    </G>
  ));
const Happy = () => [42, 78].map((x) => <Path key={x} d={`M${x - 9} 55q9 -13 18 0`} {...line} />);
const OpenMouth = () => (
  <>
    <Path d="M45 69h30q-1 18 -15 18q-14 0 -15 -18Z" fill="#7C1238" />
    <Path d="M50 82q10 -8 20 0q-4 5 -10 5q-6 0 -10 -5Z" fill="#FF8FB0" />
  </>
);
const Smile = () => <Path d="M49 72q11 11 22 0" {...line} />;

/** Talksy maskotu: yüzü olan bir konuşma balonu. */
export function Buddy({ size, mood = 'smile' }: { size: number; mood?: Mood }) {
  // Tarayıcıda arkada kalan ekrandaki aynı adlı renk geçişi öndekini bozmasın.
  const id = useId().replace(/\W/g, '');
  return (
    <Svg width={px(size)} height={px(Math.round(size * 0.98))} viewBox="-4 -4 128 126">
      <Defs>
        <LinearGradient id={`g${id}`} x1="0" y1="0" x2="0.35" y2="1">
          <Stop offset="0" stopColor={C.amber} />
          <Stop offset="1" stopColor="#FF6A8E" />
        </LinearGradient>
        <ClipPath id={`c${id}`}>
          <Path d={body} />
        </ClipPath>
      </Defs>
      <Path d={body} fill={C.white} stroke={C.white} strokeWidth={9} strokeLinejoin="round" />
      <G clipPath={`url(#c${id})`}>
        <Rect width={120} height={120} fill={`url(#g${id})`} />
        <Path d="M120 20C112 78 74 98 20 96L10 120H120Z" fill="#E8396F" fillOpacity={0.28} />
        <Ellipse cx={38} cy={20} rx={19} ry={8} fill={C.white} fillOpacity={0.45} transform="rotate(-24 38 20)" />
      </G>
      <Ellipse cx={27} cy={69} rx={7} ry={4.5} fill="#FF4F7E" fillOpacity={0.5} />
      <Ellipse cx={93} cy={69} rx={7} ry={4.5} fill="#E22F66" fillOpacity={0.45} />
      {mood === 'smile' && <><Eyes dx={1} dy={0} /><OpenMouth /></>}
      {mood === 'think' && <><Eyes dx={2} dy={-5} /><Path d="M54 76H66" {...line} /></>}
      {mood === 'party' && <><Happy /><OpenMouth /></>}
      {mood === 'look' && <><Eyes dx={0} dy={4} /><Smile /></>}
      {mood === 'listen' && (
        <>
          <Happy />
          <Smile />
          <Path d="M10 56C8 -8 112 -8 110 56" fill="none" stroke={C.white} strokeWidth={8} />
          <Rect x={1} y={42} width={18} height={34} rx={9} fill={C.blue} />
          <Rect x={101} y={42} width={18} height={34} rx={9} fill={C.blue} />
          <Rect x={4} y={47} width={4} height={20} rx={2} fill="#7F9BFF" />
        </>
      )}
    </Svg>
  );
}
