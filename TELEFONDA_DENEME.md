# Telefonda gerçek yapay zekâ ile denemek

Sunucu kendi bilgisayarında çalışır, Cloudflare hesabı gerekmez. Herkes kendi bilgisayarını ve kendi anahtarını kullanır.

```
Telefon (Expo Go)  →  bilgisayarın (server/)  →  OpenAI
```

## Bir kez yapılacaklar

1. Bilgisayara [Node.js](https://nodejs.org), telefona **Expo Go** kur.
2. Son kodu al ve paketleri kur (depo klasöründe):
   ```
   git checkout main
   git pull
   cd server
   npm install
   cd ../app-expo
   npm install
   ```
3. platform.openai.com adresinde kendi hesabına 5 dolar yükle, otomatik yüklemeyi kapalı tut, **API keys** bölümünden bir anahtar oluştur.
4. `server/.dev.vars.example` dosyasını aynı klasörde `.dev.vars` adıyla kopyala. Anahtarı `OPENAI_API_KEY=` satırının yanına yapıştırıp kaydet. Bu dosya Git'e girmez; anahtarı mesajla gönderme.

Anahtarın yoksa `ENGINE=sample` yaz: bağlantı aynı şekilde denenir, ama her konuşmaya aynı örnek cevap gelir. Para harcanmaz.

## Her denemede

Telefon ve bilgisayar aynı Wi-Fi'da olsun. İki ayrı terminal penceresi aç, ikisi de açık kalsın.

**1. pencere: sunucu**
```
cd server
npm run dev
```
`Ready on ...` yazısını bekle. Windows izin sorarsa **izin ver**.

**2. pencere: uygulama**
```
cd app-expo
npm run phone
```
Bu komut bilgisayarın Wi-Fi adresini kendisi bulup uygulamaya verir. Çıkan QR kodu okut (iPhone'da Kamera, Android'de Expo Go ile), mikrofona izin ver ve konuş.

Bitince iki pencerede de Ctrl+C'ye bas.

## Çalışmazsa

Önce telefonun tarayıcısında 2. pencerede yazan adresi aç, örneğin `http://192.168.1.20:8787`.

| Ne oluyor? | Ne yapmalı? |
|---|---|
| `not_found` yazıyor | Bağlantı tamam. Uygulamayı kapatıp QR kodu yeniden okut. |
| Sayfa açılmıyor | Aynı Wi-Fi'da mısınız, VPN kapalı mı? İkisi de tamamsa güvenlik duvarı engelliyordur (aşağıda). |
| "Sunucu çalışmıyor" yazıyor | 1. pencere kapanmış ya da henüz hazır değil. |
| Uygulama açılıyor, sonuç gelmiyor | 1. pencerede hata kodu yazar. `401`: anahtar yanlış. `429`: OpenAI bakiyesi ya da sınırı dolmuş. |
| Yanlış adres bulundu | Doğrusunu elle ver: `npm run phone -- 192.168.1.20` |

**Windows güvenlik duvarı:** Başlat menüsünde "Windows Güvenlik Duvarı üzerinden bir uygulamaya izin ver" diye arat, **Ayarları değiştir**'e bas, listede `workerd` satırını bul. Soldaki kutuyu ve bağlı olduğun ağ türünün kutusunu (Özel ya da Ortak) işaretle. İzin varken sunucu çalıştığı sürece aynı Wi-Fi'daki cihazlar ona ulaşabilir; kafe gibi ortak ağlarda sunucuyu çalıştırma.

## Masraf

2 dakikalık bir konuşma yaklaşık 1 sent. Yerelde cihaz başına günde 50 konuşma sınırı var (yayında 5).
