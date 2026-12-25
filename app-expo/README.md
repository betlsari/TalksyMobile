# Talksy (Expo)

Onaylanan 15 ekranın Expo (React Native) sürümü. iPhone ve Android'de **Expo Go** ile açılır.

## Telefonda açmak

1. Telefona App Store / Play Store'dan **Expo Go** kur.
2. Telefon ve bilgisayar aynı Wi-Fi'da olsun.
3. Bu klasörde:
   ```
   npm install
   npx expo start
   ```
4. Çıkan QR kodu okut (iPhone'da Kamera, Android'de Expo Go ile).

## Klasörler

- `src/screens`: ekranlar
- `src/ui`: ortak parçalar (renkler, yazı, maskot, çark)
- `src/data`: konular, seviye testi, kayıt, örnek motor
- `src/dev/preview.ts`: tarayıcıda tek ekran açmak için (`http://localhost:8081/?ekran=Sonuc`)

Ölçüler tasarımdaki 390 birimlik genişliğe göredir; `src/ui/scale.ts` bunları her telefona uyarlar.

## Gerçek model nasıl bağlanır

`src/data/engine.ts` içindeki `SpeechEngine` arayüzünü uygula (`transcribe`, `evaluate`) ve
`App.tsx` içindeki `defaultEngine` satırını değiştir. Geri bildirim biçimi `SOZLESME.md` ile aynıdır.
Modelin telefonda mı sunucuda mı çalışacağı henüz kararlaştırılmadı; arayüz ikisine de uyar.
Telefonda çalışacaksa Expo Go yetmeyebilir, kendi geliştirme sürümümüzü derlemek gerekir.

## Henüz gerçek olmayanlar

- Ses gerçekten kaydedilir ama henüz dinlenmez: konuşma metni ve geri bildirim önceden yazılmış örneklerdir.
- Kayıt (`m4a`, tek kanal, 16 kHz) `transcribe` işlevine `audio` adresiyle gelir ve değerlendirme ekranından çıkınca silinir.
- Geçmiş ilk açılışta örnek kayıtlarla dolar.
- Seviye testi soruları taslaktır, bir İngilizce öğretmeni kontrol etmeli.
- "Daha doğal söyle", "Yeni kelimeler" ve "Şunlara çalış" listelerinin tasarımı çizilmedi, görünümleri geçicidir.
- "Bu düzeltme yanlışsa bildir" yalnızca ekranda işaretler, bir yere göndermez.
- Uygulama simgesi geçicidir.

## Kontrol

```
npm run typecheck
npm test
```
