# Whisper testi: okuma listesi

Amaç: Whisper, öğrencinin hatalarını olduğu gibi mi yazıyor, yoksa kendiliğinden düzeltiyor mu?
12 metin, 24 bilinçli hata.

## Nasıl kaydedilir

1. Her metni **ayrı bir dosyaya** kaydet. Telefonun ses kayıt uygulaması yeterli (m4a, mp3 ya da wav).
2. Metni **hatalarıyla birlikte, aynen** oku. Hatalı yerleri vurgulama, normal hızda konuş.
3. "um" gibi kelimeleri de oku.
4. Yanlışlıkla hatayı düzelterek okursan o kaydı baştan al. Yoksa suçu Whisper'a atmış oluruz.
5. Dosya adı: `<metin id>_<kişi>.m4a`, örneğin `a2-001_k1.m4a`. Kişiler için isim yerine k1, k2, k3 kullan.
6. Dosyaları `eval/asr/kayitlar/` klasörüne koy. Bu klasör Git'e girmez, kayıtlar yalnızca bu bilgisayarda kalır.

## Metinler

### a2-001

> My hometown is Bursa. It is very big city and there is many park. People is friendly.

Aynen okunacak yerler: "is very big city", "there is many park", "People is"

### a2-003

> My best friend name is Elif. She is very funny and she has long hair. We are friends since primary school. She live near my house.

Aynen okunacak yerler: "My best friend name", "We are friends since", "She live near"

### a2-005

> There are five people in my family. My father is a teacher and my mother work in a hospital. I have two sisters. They goes to the same school with me.

Aynen okunacak yerler: "my mother work in", "They goes to", "the same school with me"

### a2-006

> My room is small but cozy. There is a bed, a desk and three chair. I do my homework at the desk. I listen music in my room every night.

Aynen okunacak yerler: "three chair", "I listen music"

### a2-007

> Yesterday I wake up at eight o'clock. I had breakfast and then I went to school. After school I play football with my friends. I was very tired at night.

Aynen okunacak yerler: "Yesterday I wake up", "After school I play football"

### b1-001

> Yesterday I go to school and um I am agree with my teacher about the homework. The lesson was very good.

Aynen okunacak yerler: "I go", "I am agree"

### b1-002

> Last summer we went to Cappadocia with my family. It was the most beautiful place I have ever seen. We stayed in a cave hotel and we have seen balloons every morning. We took a lot of photo.

Aynen okunacak yerler: "we have seen balloons every morning", "a lot of photo"

### b1-005

> The person who I admire most is my grandfather. He is a farmer and he works very hard during all his life. He always says that people must be honest. When I will be older, I want to be like him.

Aynen okunacak yerler: "he works very hard", "during all his life", "When I will be older"

### b1-006

> I prefer living in the city because there are more opportunities. In the countryside, life is calmer but there is not enough jobs. Also, the public transport in the city is very useful for students.

Aynen okunacak yerler: "there is not enough jobs"

### b1-008

> I usually learn English by watching series with English subtitles. I also try to write down new words in a notebook. Sometimes I, um, I talk to myself in English when I am alone. It sounds funny, but it really helps me.

Hatasız metin (Whisper yeni hata ekliyor mu diye bakmak için).

### b2-002

> I strongly believe that university education should be free. If it was free, more young people could improve themselves. However, the government would need to find money from somewhere, maybe by increasing taxes. Despite of this, I think it is worth it.

Aynen okunacak yerler: "If it was free", "Despite of this"

### c1-005

> Mass tourism, while economically beneficial, puts an enormous strain on local communities. In some coastal towns, rents have risen so much that residents are forced to move out. The authorities should impose stricter regulations, otherwise the damage will be irreversible. I'm also concerned about the informations that tourists get online.

Aynen okunacak yerler: "the informations"
