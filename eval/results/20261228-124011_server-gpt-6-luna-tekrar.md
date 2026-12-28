# Değerlendirme: server gpt-6-luna-tekrar

- Tarih: 2026-12-28 12:40
- Test seti: `eval/testset/testset_v1.jsonl` (30 örnek)

| Ölçü | Değer |
|---|---|
| Bulunan gerçek hata (recall) | 36/39 (92%) |
| Hata türü farklı (bulunanlar içinde) | 4/36 |
| Beklenmeyen hata (olası uydurma) | 2 |
| Metinde geçmeyen hata (kesin uydurma) | 0 |
| Hatasız metinde hata bulma | 0/6 |
| Şemaya uymayan / başarısız cevap | 0/30 |
| Ortalama puan | 7.8 |
| Ortalama süre | 2.7 sn |

## Örnek bazında

### a2-001 (A2)
- Bulundu: `is very big city → a very big city`; `there is many park → there are many parks`; `People is → People are friendly`
- Beklenmeyen: `many park → many parks`
- Tür farklı: `there is many park: plural → subject_verb_agreement`
- Puan: 5

### a2-002 (A2)
- Bulundu: `We buy vegetable → buy vegetables and fruit`; `my brother watch TV → brother watches TV`
- Puan: 8

### a2-003 (A2)
- Bulundu: `My best friend name → best friend's name`; `We are friends since → We have been friends since primary school`; `She live near → She lives near`
- Puan: 6

### a2-004 (A2)
- Bulundu: `cooks it very good → very well`
- Puan: 8

### a2-005 (A2)
- Bulundu: `my mother work in → my mother works`; `They goes to → They go`
- Kaçırıldı: `the same school with me → the same school as me`
- Puan: 7

### a2-006 (A2)
- Bulundu: `three chair → three chairs`; `I listen music → listen to music`
- Puan: 8

### a2-007 (A2)
- Bulundu: `Yesterday I wake up → I woke up at eight`; `After school I play football → I played football with my friends`
- Puan: 7

### a2-008 (A2)
- Puan: 9

### b1-001 (B1)
- Bulundu: `I go → Yesterday I went to school`; `I am agree → I agree`
- Puan: 5

### b1-002 (B1)
- Bulundu: `we have seen balloons every morning → we saw balloons`; `a lot of photo → a lot of photos`
- Puan: 7

### b1-003 (B1)
- Bulundu: `focus to their work → focus on their work`
- Beklenmeyen: `learn news → get the news`
- Puan: 7

### b1-004 (B1)
- Bulundu: `I am interested in planes → I have been interested in planes`
- Puan: 8

### b1-005 (B1)
- Bulundu: `during all his life → throughout his life`; `When I will be older → When I am older`
- Kaçırıldı: `he works very hard → he has worked very hard`
- Puan: 7

### b1-006 (B1)
- Bulundu: `there is not enough jobs → there are not enough jobs`
- Puan: 8

### b1-007 (B1)
- Bulundu: `made a surprise party → threw a surprise party`; `I didn't know nothing → didn't know anything`
- Puan: 7

### b1-008 (B1)
- Puan: 9

### b2-001 (B2)
- Puan: 8

### b2-002 (B2)
- Bulundu: `Despite of this → Despite this`
- Kaçırıldı: `If it was free → If it were free`
- Puan: 8

### b2-003 (B2)
- Bulundu: `have difficulty to concentrate → difficulty concentrating`
- Puan: 8

### b2-004 (B2)
- Bulundu: `a hybrid model which I can go → where I can go`
- Tür farklı: `a hybrid model which I can go: other → word_choice`
- Puan: 8

### b2-005 (B2)
- Bulundu: `most of people → most people`
- Tür farklı: `most of people: other → article`
- Puan: 9

### b2-006 (B2)
- Bulundu: `who is interesting in → who is interested in Turkish history`
- Puan: 8

### b2-007 (B2)
- Puan: 9

### c1-001 (C1)
- Bulundu: `dependent to these tools → dependent on these tools`
- Puan: 8

### c1-002 (C1)
- Bulundu: `hardly no privacy → hardly any privacy`
- Tür farklı: `hardly no privacy: other → word_choice`
- Puan: 8

### c1-003 (C1)
- Bulundu: `can't afford buying a flat → can't afford to buy a flat`
- Puan: 8

### c1-004 (C1)
- Bulundu: `it lacks of the → lacks the spontaneous`
- Puan: 8

### c1-005 (C1)
- Bulundu: `the informations → the information that tourists get online`
- Puan: 9

### c1-006 (C1)
- Puan: 9

### c1-007 (C1)
- Puan: 9
