# Talksy sunucusu

Uygulama ile yapay zekâ modeli arasındaki katman. API anahtarını saklar, günlük sınırları uygular, modelin cevabını ortak şemaya göre denetler. Cloudflare Workers üzerinde çalışır; ücretsiz plana sığacak şekilde yazıldı.

İki motor var. `sample` (şu an açık olan) her sese aynı örnek cevabı verir. `openai` sesi `gpt-transcribe` ile yazıya çevirir, geri bildirimi `OPENAI_MODEL` ile yazar (`src/openai.ts`); yönerge `eval/prompts/v2.md` dosyasından gelir.

## Çalıştırma

```
npm install
npm run dev        # http://localhost:8787, hesap gerekmez
npm test
npm run typecheck
```

## OpenAI ile denemek

`.dev.vars.example` dosyasını `.dev.vars` adıyla kopyala, anahtarı içine yaz, `npm run dev` çalıştır. Sonra ayrı bir terminalde, depo klasöründen:

```
python -m eval.run_eval --engine server --model gpt-6-luna   # 30 örneklik test seti
python -m eval.asr.dene                                      # eval/asr/kayitlar içindeki sesler: hatalar metinde kalıyor mu?
```

`--model` yalnızca raporun adıdır; model `OPENAI_MODEL` ile seçilir (`.dev.vars` içine de yazılabilir). Bütün örnekler tek IP'den gider: günde `PER_IP` istekten fazlası için `.dev.vars` içine `PER_IP=1000` yaz.

## İstekler

Hepsi `x-device-id: <uuid>` başlığı ister. Kimliği uygulama ilk açılışta rastgele üretir.

| Yol | Gövde | Cevap |
|---|---|---|
| `GET /v1/quota` | yok | `{ "ok": true }` ya da `daily_limit` / `busy`; hak harcamaz |
| `POST /v1/transcribe` | ses dosyasının kendisi, `content-type: audio/mp4` (en çok 3 MB) | `{ "text": "..." }` |
| `POST /v1/evaluate` | `{ "text", "level", "topic", "duration_sec" }` (`SOZLESME.md` 1. bölüm) | `eval/schema/feedback.schema.json` |
| `POST /v1/report` | `{ "level", "topic", "type", "original", "correction", "explanation" }` | `{ "ok": true }`; cihaz başına günde 20 |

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
3. Anahtar koda ya da `wrangler.jsonc`'ye yazılmaz. Yerelde `.dev.vars` dosyasına (Git'e girmez), yayında `npx wrangler secret put OPENAI_API_KEY` ile eklenir.

Ücretsiz planda istek başına 10 ms işlemci süresi vardır. Modelin cevabını beklemek buna sayılmaz, ama sesi base64'e çevirmek sayılır; büyük dosyada ölç, gerekirse sağlayıcının dosya yükleme API'sine akıt.

## Hata bildirimleri

Kullanıcının "bu düzeltme yanlış" bildirimleri D1 veritabanına yazılır. İlk yayından önce `npx wrangler d1 create talksy` çalıştırılıp verilen `database_id` `wrangler.jsonc`'ye yazılır, sonra `npx wrangler d1 migrations apply talksy --remote`. Okumak için:

```
npx wrangler d1 execute talksy --remote --command "SELECT * FROM reports ORDER BY id DESC LIMIT 50"
```

## Sınırlar

`wrangler.jsonc` içinde: cihaz başına `PER_DEVICE`, IP başına `PER_IP`, toplam `TOTAL`. Ses ve metin istekleri ayrı sayılır. Haklar Türkiye saatiyle gece yarısı yenilenir. Başarısız istekte cihazın hakkı geri verilir.

Cihaz kimliği taklit edilebilir; asıl korumayı `PER_IP` ve `TOTAL` sağlar. Yayından önce App Check / App Attest eklenmeli.

## Gizlilik

Ses ve konuşma metni saklanmaz, kayıtlara yazılmaz. Kullanıcı bir düzeltmeyi yanlış diye bildirirse yalnızca o cümle, düzeltmesi, konu ve seviye, kimlik olmadan 180 gün saklanır. Sayaçlarda cihaz kimliği ve IP adresi tutulur, ertesi günün ilk isteğinde silinir. Gizlilik politikasında bu, sesin gönderildiği yapay zekâ servisi ve yazılı geçmişin kullanıcının kendi telefon yedeğine (iCloud, Google) girebileceği yazmalı.
