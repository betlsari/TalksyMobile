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

## Sunucuya bağlamak

Adres verilmezse uygulama internetsiz, örnek veriyle çalışır. Sunucuyla denemek için:

1. `server/` klasöründe `npm install`, sonra `npm run dev`.
2. `.env.example` dosyasını `.env.local` olarak kopyala. Tarayıcı için adres `http://localhost:8787`; telefon için bilgisayarın Wi-Fi adresi, örneğin `http://192.168.1.20:8787`.
3. `npx expo start --clear` (tarayıcı için `--web`).

Yayın sürümü için adres `https` olmalı, `src/config.ts` içindeki yapay zekâ servisinin adı ve gizlilik politikası adresi de doldurulmalıdır; biri eksikse uygulama açılmaz. Model sunucuda seçilir (`server/README.md`), uygulama değişmez.

## Henüz gerçek olmayanlar

- Ses kaydedilip sunucuya gönderilir ama model henüz bağlı değildir: metin ve geri bildirim örnektir.
- Kayıt (`m4a`, tek kanal, 16 kHz) `transcribe` işlevine `audio` adresiyle gelir ve değerlendirme ekranından çıkınca silinir.
- Sunucu adresi verilmediğinde geçmiş ilk açılışta örnek kayıtlarla dolar.
- Seviye testi soruları ve 150 konu (`src/data/topics.ts`) taslaktır, bir İngilizce öğretmeni kontrol etmeli.
- "Daha doğal söyle", "Yeni kelimeler" ve "Şunlara çalış" listelerinin tasarımı çizilmedi, görünümleri geçicidir.
- "Bu düzeltme yanlışsa bildir" yalnızca ekranda işaretler, bir yere göndermez.
- Uygulama simgesi geçicidir.

## Kontrol

```
npm run typecheck
npm test
```
