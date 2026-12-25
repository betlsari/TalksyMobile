import type { Trouble } from './engine';

/** again: aynı kayıtla tekrar denemek işe yarayabilir. */
export const troubles: Record<Trouble, { title: string; text: string; again: boolean }> = {
  offline: { title: 'Bağlantı kurulamadı', text: 'İnternetini kontrol edip tekrar dene.', again: true },
  timeout: { title: 'Biraz uzun sürdü', text: 'Cevap zamanında gelmedi. Tekrar dener misin?', again: true },
  daily_limit: { title: 'Bugünlük bu kadar', text: 'Günlük konuşma hakkın doldu. Yarın yeni bir konuyla devam ederiz!', again: false },
  busy: { title: 'Bugün çok yoğunuz', text: 'Şu an yeni konuşma alamıyorum. Lütfen yarın tekrar dene.', again: false },
  no_speech: { title: 'Seni duyamadım', text: 'Kayıtta konuşma bulamadım. Telefona biraz daha yakın konuşup yeniden dene.', again: false },
  failed: { title: 'Değerlendirme yapılamadı', text: 'Sorun sende değil, bende. Tekrar dener misin?', again: true },
};
