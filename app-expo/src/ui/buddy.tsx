import type { ReactNode } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { px } from './scale';
import { C } from './theme';

export type Mood = 'smile' | 'think' | 'listen' | 'party' | 'look';

// store/render.py tek renkli simge için "head" ve "ears" yollarını, simgeler için aynı adlı grupları buradan alır.
const head = 'M150 76C196 76 230 102 246 140C251 151 259 163 268 172C250 202 214 222 150 222C86 222 50 202 32 172C41 163 49 151 54 140C70 102 104 76 150 76Z';
const ears = 'M60 130C47 92 49 52 61 32C66 24 76 23 84 28C107 43 125 62 136 84ZM240 130C253 92 251 52 239 32C234 24 224 23 216 28C193 43 175 62 164 84Z';
const innerEars = 'M72 104C65 82 66 62 72 49C90 60 104 74 112 88C95 90 82 95 72 104ZM228 104C235 82 234 62 228 49C210 60 196 74 188 88C205 90 218 95 228 104Z';
const cheeks = 'M32 172C60 150 98 148 120 159C134 166 140 179 150 179C160 179 166 166 180 159C202 148 240 150 268 172C250 202 214 222 150 222C86 222 50 202 32 172Z';
const bubble = 'M62 216H238Q264 216 264 240V268Q264 292 238 292H112L78 316Q70 320 71 311L74 292H62Q36 292 36 268V240Q36 216 62 216Z';
const band = 'M40 146C46 50 254 50 260 146';

const line = '#3B1712';
const fur = '#F98A3C';
const cream = '#FFFBF5';
const pale = '#A9BEFF';
const eyeX = [101, 199];
const stroke = (width: number, color: string = line) => ({ fill: 'none', stroke: color, strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round' }) as const;
/** Şeklin çevresine kontur ekler. */
const around = (width: number, color: string) => ({ fill: color, stroke: color, strokeWidth: width, strokeLinejoin: 'round' }) as const;

const Eye = ({ x, y = 157 }: { x: number; y?: number }) => (
  <>
    <Ellipse cx={x} cy={y} rx={13} ry={14.5} fill={line} />
    <Circle cx={x + 4.5} cy={y - 5.5} r={4.4} fill={C.white} />
  </>
);
const Closed = ({ x }: { x: number }) => <Path d={`M${x - 14} 162q14 -19 28 0`} {...stroke(7)} />;
const Happy = () => eyeX.map((x) => <Closed key={x} x={x} />);
const Smile = () => <Path d="M134 193Q142 203 150 194Q158 203 166 193" {...stroke(6)} />;
const OpenMouth = () => (
  <>
    <Path d="M130 191Q150 199 170 191Q169 214 150 214Q131 214 130 191Z" fill={line} />
    <Path d="M139 207Q150 199 161 207Q157 213 150 213Q143 213 139 207Z" fill="#FF7F8E" />
  </>
);
const Star = ({ x, y, r, color, outline }: { x: number; y: number; r: number; color: string; outline?: boolean }) => {
  const k = r * 0.2;
  const d = `M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`;
  return <Path d={d} fill={color} stroke={outline ? line : undefined} strokeWidth={5} strokeLinejoin="round" />;
};
const Bars = ({ heights, gap }: { heights: number[]; gap: number }) =>
  heights.map((h, i) => <Rect key={i} x={146 + (i - (heights.length - 1) / 2) * gap} y={262 - h / 2} width={8} height={h} rx={4} fill={i % 2 ? pale : C.white} />);

const faces: Record<Mood, ReactNode> = {
  smile: <><Eye x={101} /><Closed x={199} /><OpenMouth /></>,
  listen: <><Happy /><Smile /></>,
  think: (
    <>
      <Eye x={106} y={151} />
      <Eye x={204} y={151} />
      <Path d="M187 122q14 -9 27 0M140 194Q152 203 163 192" {...stroke(6)} />
    </>
  ),
  look: (
    <>
      {eyeX.map((x) => <Circle key={x} cx={x} cy={158} r={27} fill={C.white} fillOpacity={0.35} stroke={C.blue} strokeWidth={8} />)}
      <Path d="M128 155Q150 146 172 155" {...stroke(8, C.blue)} />
      {eyeX.map((x) => <Eye key={x} x={x} y={160} />)}
      <Smile />
    </>
  ),
  party: (
    <>
      <Happy />
      <OpenMouth />
      <Star x={278} y={64} r={17} color="#FFC93C" outline />
      <Star x={20} y={86} r={13} color={C.pink} outline />
    </>
  ),
};

/** Balonun içi maskotun o an ne yaptığını gösterir. */
const says: Record<Mood, ReactNode> = {
  smile: <Bars heights={[14, 26, 38, 22, 32, 16]} gap={15} />,
  listen: <Bars heights={[18, 34, 46, 28, 42, 24, 14]} gap={14} />,
  think: [pale, '#D3DEFF', C.white].map((color, i) => <Circle key={color} cx={122 + i * 28} cy={264 - i * 3} r={6 + i * 2} fill={color} />),
  look: (
    <>
      <Path d="M118 252H176" {...stroke(7, C.white)} />
      <Path d="M118 272H146" {...stroke(7, pale)} />
      <Path d="M160 271l8 8l16 -18" {...stroke(7, '#7CF0C4')} />
    </>
  ),
  party: (
    <>
      <Star x={150} y={262} r={22} color="#FFC93C" />
      <Star x={116} y={258} r={10} color={C.white} />
      <Star x={184} y={266} r={10} color="#FFB1C8" />
    </>
  ),
};

const Cups = ({ width, color }: { width: number; color: string }) =>
  [22, 244].map((x) => <Rect key={x} x={x} y={126} width={34} height={58} rx={16} fill={color === line ? C.blue : color} stroke={color} strokeWidth={width} />);

/** Maskot: konuşma balonunu patileriyle tutan tilki. */
export function Buddy({ size, mood = 'smile' }: { size: number; mood?: Mood }) {
  // Düşünürken başı hafifçe eğilir.
  const tilt = mood === 'think' ? 'rotate(5 150 200)' : undefined;
  const listening = mood === 'listen';
  return (
    <Svg width={px(size)} height={px(Math.round((size * 334) / 324))} viewBox="-8 -2 324 334">
      <Path d={bubble} {...around(29, C.white)} />
      <G id="head-outline" transform={tilt}>
        <Path d={ears} {...around(29, C.white)} />
        <Path d={head} {...around(29, C.white)} />
      </G>
      {listening && <><Path d={band} {...stroke(37, C.white)} /><Cups width={23} color={C.white} /></>}
      <Path d={bubble} {...around(13, line)} />
      <Path d={bubble} fill={C.blue} />
      {says[mood]}
      {[86, 214].map((x) => (
        <G key={x}>
          <Rect x={x - 17} y={190} width={34} height={60} rx={17} fill={fur} stroke={line} strokeWidth={7} />
          <Path d={`M${x - 17} 231H${x + 17}V233A17 17 0 0 1 ${x - 17} 233Z`} fill={line} />
        </G>
      ))}
      <G id="head" transform={tilt}>
        <Path d={ears} {...around(13, line)} />
        <Path d={head} {...around(13, line)} />
        <Path d={ears} fill={fur} />
        <Path d={innerEars} fill={cream} />
        <Path d={head} fill={fur} />
        <Path d={cheeks} fill={cream} />
        {[70, 230].map((x) => <Ellipse key={x} cx={x} cy={183} rx={11} ry={7} fill="#FFB59A" />)}
        {faces[mood]}
        <Path d="M138 173Q150 166 162 173Q163 182 150 187Q137 182 138 173Z" fill={line} />
      </G>
      {listening && <><Path d={band} {...stroke(21)} /><Path d={band} {...stroke(9, C.blue)} /><Cups width={7} color={line} /></>}
    </Svg>
  );
}
