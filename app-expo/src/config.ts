/**
 * Yayından önce doldurulacak bilgiler. Boşken geliştirme sürümü çalışır, yayın sürümü açılmaz.
 */

/** Konuşmayı işleyen yapay zekâ servisi, ekranda görüneceği adla: ör. "Google Gemini" ya da "OpenAI". Sunucudaki ENGINE ile aynı olmalı. */
export const AI_SERVICE: string | null = null;

/** Herkese açık gizlilik politikası sayfası (https). İki mağaza da ister. */
export const PRIVACY_URL: string | null = null;

/** Onay metninde ne gönderildiği ya da neden gönderildiği değişirse artırılır; herkese yeniden sorulur. */
const CONSENT_VERSION = 1;

/** Kullanıcının neyi onayladığı. Servis değişince eski onay geçersiz olur. */
export const consentKey = `${CONSENT_VERSION}:${AI_SERVICE ?? ''}`;

/** Yayına engel eksikler. */
export const missingFor = (c: { url?: string; service: string | null; privacy: string | null }) =>
  [
    !c.url?.startsWith('https://') && 'EXPO_PUBLIC_SERVER_URL (https)',
    !c.service && 'AI_SERVICE',
    !c.privacy?.startsWith('https://') && 'PRIVACY_URL (https)',
  ].filter((x) => x !== false);
