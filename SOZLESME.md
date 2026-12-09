# Ortak sözleşme (v1)

Model (`feature/model`) ve değerlendirme (`feature/feedback-eval`) ayrı branch'lerde aynı anda geliştiriliyor.
Bu dosya, iki tarafın birbirine nasıl bağlanacağını tanımlar. **Buradaki dosyaları değiştirmek
gerekirse önce ayrı bir PR ile `main`'e alın ve diğer kişiye haber verin.**

## 1. Girdi: modele ne verilir

`shared/feedback_engine.py` → `FeedbackRequest`

| Alan | Tür | Açıklama |
|---|---|---|
| `text` | str | Konuşmanın yazıya çevrilmiş ham hali (hatalar düzeltilmeden) |
| `level` | str | `A2`, `B1`, `B2` veya `C1` |
| `topic` | str | Çarktan gelen konu |
| `duration_sec` | float \| None | Konuşma süresi (isteğe bağlı) |

## 2. Çıktı: model ne döndürür

`eval/schema/feedback.schema.json` (örnek: `eval/schema/ornek_cikti.json`)

- `errors[]`: `original`, `correction`, `explanation` (Türkçe), `type`. En fazla 5.
- `better_phrases[]`: `original`, `suggestion`, `explanation`
- `vocabulary[]`: `word`, `meaning_tr`, `example`
- `score`: 1–10 arası tam sayı
- `study_topics[]`: Türkçe kısa başlıklar

Hata türleri (`type`): `tense`, `subject_verb_agreement`, `article`, `preposition`,
`word_order`, `word_choice`, `plural`, `other`.

Akıcılık ölçüleri (dakikadaki kelime, "um/like" sayısı) modelden **istenmez**; uygulama metinden kendisi hesaplar.

## 3. Arayüz: model nasıl bağlanır

```python
from shared import FeedbackEngine, FeedbackRequest

class GemmaEngine(FeedbackEngine):
    name = "gemma-4-e2b"

    def _generate(self, request: FeedbackRequest) -> dict:
        ...  # modeli çalıştır, şemaya uyan dict döndür
```

`engine.generate(request)` çağrıldığında çıktı otomatik olarak şemaya karşı doğrulanır; uymazsa
`FeedbackValidationError` fırlatılır.

## 4. Test seti formatı

`eval/testset/*.jsonl`: her satır bir örnek, şema `eval/schema/testcase.schema.json`
(örnek: `eval/testset/ornek.jsonl`).

`expected_errors` modelin bulması gereken gerçek hatalardır. Hatasız metinlerde boş liste bırakılır;
böylece modelin uydurma hata bulup bulmadığı da ölçülür.

## Kim nereye dokunur

| Klasör | Sahibi |
|---|---|
| `model/` | model tarafı |
| `eval/prompts`, `eval/testset`, `eval/results`, değerlendirme kodu | değerlendirme tarafı |
| `shared/`, `eval/schema/`, bu dosya | **ortak**, yalnızca PR + haberleşme ile değişir |

## Kurulum

```powershell
python -m pip install -r requirements.txt
```
```powershell
copy .env.example .env
```

`.env` içine kendi API anahtarını yaz; bu dosya Git'e girmez.
