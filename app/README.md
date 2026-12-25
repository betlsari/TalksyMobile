# Talksy uygulaması

Onaylanan tasarımın (`mockups/`) Flutter karşılığı.

## Çalıştırma

```
flutter pub get
flutter run -d chrome
flutter test
```

Bir ekranın görünüşünü bilerek değiştirdiysen: `flutter test --update-goldens test/screens_test.dart`

## Neresi nerede

- `lib/screens/`: ekranlar
- `lib/widgets/`: maskot, çark, buton, halka gibi ortak parçalar
- `lib/data/engine.dart`: konuşma → metin → geri bildirim arayüzü (`SpeechEngine`)
- `lib/data/store.dart`: seviye ve geçmiş (yalnızca cihazda tutulur)
- `lib/data/level_test.dart`: seviye testi soruları

Geri bildirim biçimi `SOZLESME.md` ile aynıdır.

## Henüz bağlı olmayanlar

- **Mikrofon ve model:** `SampleEngine` ses kaydetmez, `assets/samples.json` içindeki hazır örnekleri gösterir. Model hazır olunca `SpeechEngine` arayüzü gerçeklenip `lib/main.dart` içinde değiştirilir.
- **Geçmiş:** ilk açılışta beş örnek konuşma gelir.
- **Seviye testi:** sorular ve puan eşikleri taslaktır, bir İngilizce öğretmeni kontrol etmeli.
- **Sonuç ekranındaki üç liste:** açılan sayfaların tasarımı henüz yapılmadı, görünüş geçicidir.
- **"Bu düzeltme yanlışsa bildir":** yalnızca ekranda işaretler, bir yere göndermez.
