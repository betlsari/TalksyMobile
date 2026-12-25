import type { RecordingOptions } from 'expo-audio';

/** Konuşma için yeterli, küçük dosya: tek kanal, 16 kHz, dakikada yaklaşık 240 KB. */
export const speechOptions: RecordingOptions = {
  isMeteringEnabled: true,
  extension: '.m4a',
  sampleRate: 16000,
  numberOfChannels: 1,
  bitRate: 32000,
  android: { outputFormat: 'mpeg4', audioEncoder: 'aac' },
  ios: { outputFormat: 'aac ', audioQuality: 96, linearPCMBitDepth: 16, linearPCMIsBigEndian: false, linearPCMIsFloat: false },
  web: { mimeType: 'audio/webm', bitsPerSecond: 32000 },
};

/** Bundan kısa kayıt değerlendirilmez (saniye). */
const SHORTEST = 3;
/** Kayıt boyunca ses hiç bu düzeye çıkmadıysa mikrofon kapalı ya da kimse konuşmamış demektir (dB). */
const SILENT = -50;

/** Ses düzeyini (dB) dalga için 0-1 arasına çevirir. */
export const loudness = (db = -160) => Math.min(1, Math.max(0, (db + 50) / 35));

export type Problem = 'failed' | 'short' | 'silent';

/** Kayıt değerlendirilebilir mi? peak: en yüksek ses düzeyi; ölçülemediyse null. */
export function check(seconds: number, peak: number | null): Problem | null {
  if (seconds < SHORTEST) return 'short';
  if (peak !== null && peak < SILENT) return 'silent';
  return null;
}
