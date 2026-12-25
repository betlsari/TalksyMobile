import type { EdgeInsets } from 'react-native-safe-area-context';
import type { ImageStyle, TextStyle, ViewStyle } from 'react-native';

/**
 * Tasarım 390 birim genişliğe göre çizildi. Bütün ölçüler `k` ile çarpılır,
 * böylece her telefonda aynı görünür. Çok kısa ekranlarda yükseklik en az
 * 800 birim kalacak şekilde küçültülür.
 */
const WIDTH = 390;
const MIN_HEIGHT = 800;

/** W, H: ekranın tasarım birimiyle boyutu. top, bottom: güvenli boşluğun tasarımdakini (44 üst, 20 alt) aşan kısmı. */
export const m = { k: 1, W: WIDTH, H: 844, top: 0, bottom: 0 };

export function measure(width: number, height: number, insets: EdgeInsets) {
  const { top, bottom } = insets;
  // Telefonun çubukları tasarımdaki boşluğu aşarsa, aşan kısım düşüldükten sonra da 800 birim kalmalı.
  m.k = Math.min(
    width / WIDTH,
    height / MIN_HEIGHT,
    (height - top) / (MIN_HEIGHT - 44),
    (height - bottom) / (MIN_HEIGHT - 20),
    (height - top - bottom) / (MIN_HEIGHT - 64),
  );
  m.W = width / m.k;
  m.H = height / m.k;
  m.top = Math.max(0, top / m.k - 44);
  m.bottom = Math.max(0, bottom / m.k - 20);
  return m;
}

export const px = (n: number) => n * m.k;

const unitless = new Set(['flex', 'flexGrow', 'flexShrink', 'opacity', 'zIndex']);
type Style = ViewStyle & TextStyle & ImageStyle;

/** Stildeki bütün sayısal ölçüleri ekrana göre ölçekler. */
export function S(style: Style): Style {
  const out: Record<string, unknown> = {};
  for (const [key, v] of Object.entries(style)) out[key] = typeof v === 'number' && !unitless.has(key) ? px(v) : v;
  return out as Style;
}

/** CSS gölgesi: aşağı kayma, bulanıklık, renk. */
export const shadow = (y: number, color: string, blur = 0) => `0px ${px(y)}px ${px(blur)}px ${color}`;
