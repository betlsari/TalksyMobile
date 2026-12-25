import { missingFor } from '../scripts/missing';
import release from './release.json';

// Yayından önce release.json doldurulur. Boşken geliştirme ve test sürümleri çalışır, yayın sürümü derlenmez ve açılmaz.

/** Konuşmayı işleyen yapay zekâ servisi, ekranda görüneceği adla: ör. "OpenAI". Sunucudaki ENGINE ile aynı olmalı. */
export const AI_SERVICE: string | null = release.aiService;

/** Herkese açık gizlilik politikası sayfası (https). İki mağaza da ister. */
export const PRIVACY_URL: string | null = release.privacyUrl;

/** Verilmezse örnek motor çalışır. */
export const SERVER_URL = process.env.EXPO_PUBLIC_SERVER_URL;

/** eas.json'daki "test" sürümü: mağazada yayınlanmaz, eksik bilgiyle ve örnek veriyle de açılır. */
export const TEST_BUILD = process.env.EXPO_PUBLIC_TEST_BUILD === '1';

export const missing = missingFor({ url: SERVER_URL, service: AI_SERVICE, privacy: PRIVACY_URL });

/** Onay metninde ne gönderildiği ya da neden gönderildiği değişirse artırılır; herkese yeniden sorulur. */
const CONSENT_VERSION = 1;

/** Kullanıcının neyi onayladığı. Servis değişince eski onay geçersiz olur. */
export const consentKey = `${CONSENT_VERSION}:${AI_SERVICE ?? ''}`;
