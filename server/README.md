# Talksy sunucusu

Uygulama ile yapay zekâ modeli arasındaki katman. API anahtarını saklar, günlük sınırları uygular, modelin cevabını ortak şemaya göre denetler. Cloudflare Workers üzerinde çalışır; ücretsiz plana sığacak şekilde yazıldı.

Şu an `sample` motoru açık: her sese aynı örnek cevabı verir.

## Çalıştırma

```
npm install
npm run dev        # http://localhost:8787, hesap gerekmez
npm test
npm run typecheck
```

## İstekler

Hepsi `x-device-id: <uuid>` başlığı ister. Kimliği uygulama ilk açılışta rastgele üretir.

| Yol | Gövde | Cevap |
|---|---|---|
| `GET /v1/quota` | yok | `{ "ok": true }` ya da `daily_limit` / `busy`; hak harcamaz |
| `POST /v1/transcribe` | ses dosyasının kendisi, `content-type: audio/mp4` (en çok 3 MB) | `{ "text": "..." }` |
| `POST /v1/evaluate` | `{ "text", "level", "topic", "duration_sec" }` (`SOZLESME.md` 1. bölüm) | `eval/schema/feedback.schema.json` |

Hatalar `{ "error": "<kod>" }` biçimindedir:

| Kod | Durum | Anlamı |
|---|---|---|
| `daily_limit` | 429 | Bu cihazın ya da IP'nin günlük hakkı doldu |
| `busy` | 503 | Bütün kullanıcıların günlük toplamı doldu |
| `no_speech` | 422 | Kayıtta konuşma yok |
| `ai_failed` | 502 | Model hata verdi, 60 saniyede bitmedi ya da cevabı şemaya uymadı; tekrar denenebilir |
| `bad_request`, `bad_device`, `bad_audio`, `too_large`, `bad_method`, `not_found` | 4xx | Uygulama yanlış istek attı |
| `server` | 500 | Beklenmeyen hata |

## Model bağlamak

1. `src/engines.ts` içindeki `Engine` arayüzünü yaz (`transcribe`, `evaluate`) ve `ENGINES`'e ekle.
2. `wrangler.jsonc` içinde `ENGINE` değerini o ada çevir.
3. Anahtar koda ya da `wrangler.jsonc`'ye yazılmaz. Yerelde `.dev.vars` dosyasına (Git'e girmez), yayında `npx wrangler secret put GEMINI_API_KEY` ile eklenir.

Ücretsiz planda istek başına 10 ms işlemci süresi vardır. Modelin cevabını beklemek buna sayılmaz, ama sesi base64'e çevirmek sayılır; büyük dosyada ölç, gerekirse sağlayıcının dosya yükleme API'sine akıt.

## Sınırlar

`wrangler.jsonc` içinde: cihaz başına `PER_DEVICE`, IP başına `PER_IP`, toplam `TOTAL`. Ses ve metin istekleri ayrı sayılır. Haklar Türkiye saatiyle gece yarısı yenilenir. Başarısız istekte cihazın hakkı geri verilir.

Cihaz kimliği taklit edilebilir; asıl korumayı `PER_IP` ve `TOTAL` sağlar. Yayından önce App Check / App Attest eklenmeli.

## Gizlilik

Ses ve metin saklanmaz, kayıtlara yazılmaz. Sayaçlarda cihaz kimliği ve IP adresi tutulur, ertesi günün ilk isteğinde silinir. Gizlilik politikasında bu ve sesin gönderildiği yapay zekâ servisi yazmalı.
