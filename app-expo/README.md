# Tilkie (Expo)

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

Telefonda gerçek yapay zekâyla denemenin adım adım hâli: [TELEFONDA_DENEME.md](../TELEFONDA_DENEME.md).

Adres verilmezse uygulama internetsiz, örnek veriyle çalışır. Sunucuyla denemek için:

1. `server/` klasöründe `npm install`, sonra `npm run dev`.
2. `.env.example` dosyasını `.env.local` olarak kopyala. Tarayıcı için adres `http://localhost:8787`; telefon için bilgisayarın Wi-Fi adresi, örneğin `http://192.168.1.20:8787`.
3. `npx expo start --clear` (tarayıcı için `--web`).

Yayın sürümü için adres `https` olmalı, `src/release.json` içindeki yapay zekâ servisinin adı ve gizlilik politikası adresi de doldurulmalıdır; biri eksikse derleme durur. Model sunucuda seçilir (`server/README.md`), uygulama değişmez.

## Telefona kurulacak sürüm

Expo'nun bulut servisi (EAS) derler, Mac gerekmez. Bir kez yapılacaklar:

```
npm install --global eas-cli
eas login
eas init            # app.json'a proje kimliğini ekler, commit edilmeli
```

| Sürüm | Komut | Sonuç |
|---|---|---|
| Android test | `eas build --profile test --platform android` | Bağlantıdan doğrudan kurulan APK |
| iPhone test | `eas build --profile test --platform ios --auto-submit` | TestFlight (Apple geliştirici hesabı gerekir) |
| Yayın | `eas build --profile production --platform all` | Mağaza paketleri |

- Test sürümü sunucu adresi olmadan örnek veriyle çalışır. Gerçek sunucuyla denemek için `eas.json`'daki `test.env` içine `EXPO_PUBLIC_SERVER_URL` (https) eklenir. Test sürümü mağazada yayınlanmaz.
- Yayın sürümü için `production.env` içine `EXPO_PUBLIC_SERVER_URL` yazılır ve `src/release.json` doldurulur. `npm run check:release` eksikleri söyler.
- Derleme numarası kendiliğinden artar; kullanıcıya görünen sürüm `app.json`'daki `version` alanıdır.
- `com.tilkie.tilkie` kimliği mağazaya ilk yüklemeden sonra değiştirilemez.
- Android imza anahtarını EAS saklar; `eas credentials` ile bir yedeğini indirin.

## Henüz gerçek olmayanlar

- Ses kaydedilip sunucuya gönderilir ama model henüz bağlı değildir: metin ve geri bildirim örnektir.
- Kayıt (`m4a`, tek kanal, 16 kHz) `transcribe` işlevine `audio` adresiyle gelir ve değerlendirme ekranından çıkınca silinir.
- Sunucu adresi verilmediğinde geçmiş ilk açılışta örnek kayıtlarla dolar.
- Seviye testi soruları, 150 konu (`src/data/topics.ts`) ve hata kuralları (`src/data/rules.ts`) taslaktır, bir İngilizce öğretmeni kontrol etmeli.

## Kontrol

```
npm run typecheck
npm test
```

Bunlar GitHub'a her gönderimde kendiliğinden çalışır (`.github/workflows/test.yml`).

Paket ekler ya da çıkarırsan `npm run licenses` ile lisans listesini yenile.
