/// Geri bildirim biçimi SOZLESME.md ve eval/schema/feedback.schema.json ile aynıdır.
library;

enum Level {
  a2('A2', 'Kısa, basit cümleler kurarım', 'Basit cümleler kurabiliyorsun'),
  b1('B1', 'Yaşadıklarımı anlatırım', 'Yaşadıklarını anlatabiliyorsun'),
  b2('B2', 'Görüşümü savunurum', 'Görüşünü savunabiliyorsun'),
  c1('C1', 'Zor konularda akıcıyım', 'Zor konularda akıcı konuşuyorsun');

  const Level(this.code, this.claim, this.praise);
  final String code, claim, praise;

  static Level? parse(String? code) => values.where((l) => l.code == code).firstOrNull;
}

/// Çarktaki bir dilim: kısa etiket ve konuşma konusu.
typedef Topic = ({String label, String title});

const topics = <Topic>[
  (label: 'Hometown', title: 'Describe your hometown'),
  (label: 'Music', title: 'What music do you love?'),
  (label: 'Dream job', title: 'What is your dream job?'),
  (label: 'Birthday', title: 'Describe your last birthday'),
  (label: 'Homework', title: 'Is homework useful?'),
  (label: 'Travel', title: 'Describe a memorable trip'),
  (label: 'Best friend', title: 'Describe your best friend'),
  (label: 'City life', title: 'City or countryside?'),
  (label: 'Social media', title: 'Social media: good or bad?'),
  (label: 'Food', title: 'What is your favourite food?'),
];

/// Hata türlerinin ekranda görünen adı ve sonuç cümlesindeki hâli.
const errorLabels = <String, (String, String)>{
  'tense': ('Geçmiş zaman', 'Geçmiş zamana'),
  'subject_verb_agreement': ('Özne-fiil uyumu', 'Özne-fiil uyumuna'),
  'article': ('Artikel', 'Artikellere'),
  'preposition': ('Edat', 'Edatlara'),
  'word_order': ('Kelime sırası', 'Kelime sırasına'),
  'word_choice': ('Kelime seçimi', 'Kelime seçimine'),
  'plural': ('Tekil / çoğul', 'Tekil ve çoğula'),
  'other': ('Diğer', 'Ayrıntılara'),
};

String errorLabel(String type) => (errorLabels[type] ?? errorLabels['other']!).$1;

class Mistake {
  const Mistake(this.original, this.correction, this.explanation, this.type);
  Mistake.fromJson(Map<String, dynamic> j) : this(j['original'], j['correction'], j['explanation'], j['type']);
  final String original, correction, explanation, type;
  Map<String, dynamic> toJson() => {'original': original, 'correction': correction, 'explanation': explanation, 'type': type};
}

class BetterPhrase {
  const BetterPhrase(this.original, this.suggestion, this.explanation);
  BetterPhrase.fromJson(Map<String, dynamic> j) : this(j['original'], j['suggestion'], j['explanation']);
  final String original, suggestion, explanation;
  Map<String, dynamic> toJson() => {'original': original, 'suggestion': suggestion, 'explanation': explanation};
}

class Vocab {
  const Vocab(this.word, this.meaningTr, this.example);
  Vocab.fromJson(Map<String, dynamic> j) : this(j['word'], j['meaning_tr'], j['example']);
  final String word, meaningTr, example;
  Map<String, dynamic> toJson() => {'word': word, 'meaning_tr': meaningTr, 'example': example};
}

class SpeechFeedback {
  SpeechFeedback.fromJson(Map<String, dynamic> j)
    : errors = [for (final e in j['errors']) Mistake.fromJson(e)],
      betterPhrases = [for (final e in j['better_phrases']) BetterPhrase.fromJson(e)],
      vocabulary = [for (final e in j['vocabulary']) Vocab.fromJson(e)],
      score = j['score'],
      studyTopics = List<String>.from(j['study_topics']);
  final List<Mistake> errors;
  final List<BetterPhrase> betterPhrases;
  final List<Vocab> vocabulary;
  final int score;
  final List<String> studyTopics;

  Map<String, dynamic> toJson() => {
    'errors': [for (final e in errors) e.toJson()],
    'better_phrases': [for (final e in betterPhrases) e.toJson()],
    'vocabulary': [for (final e in vocabulary) e.toJson()],
    'score': score,
    'study_topics': studyTopics,
  };
}

/// Biten bir konuşma ve geri bildirimi.
class Session {
  const Session({required this.topic, required this.date, required this.level, required this.seconds, required this.text, required this.feedback});
  Session.fromJson(Map<String, dynamic> j)
    : topic = j['topic'],
      date = DateTime.parse(j['date']),
      level = Level.parse(j['level']) ?? Level.b1,
      seconds = j['duration_sec'],
      text = j['text'],
      feedback = SpeechFeedback.fromJson(j['feedback']);
  final String topic, text;
  final DateTime date;
  final Level level;
  final int seconds;
  final SpeechFeedback feedback;

  Map<String, dynamic> toJson() => {
    'topic': topic,
    'date': date.toIso8601String(),
    'level': level.code,
    'duration_sec': seconds,
    'text': text,
    'feedback': feedback.toJson(),
  };

  int get minutes => (seconds / 60).round().clamp(1, 99);

  // Akıcılık ölçülerini sözleşme gereği uygulama hesaplar.
  int get words => text.split(RegExp(r'\s+')).where((w) => w.isNotEmpty).length;
  int get wordsPerMinute => seconds <= 0 ? 0 : (words * 60 / seconds).round();
  int get fillers => RegExp(r'\b(?:um|uh|er|hmm)\b|, like,|, you know,', caseSensitive: false).allMatches(text).length;

  String get praise => switch (feedback.score) {
    >= 7 => 'Güzel anlattın!',
    >= 5 => 'İyi gidiyorsun!',
    _ => 'Devam et!',
  };

  String get summary {
    final fluent = wordsPerMinute >= 70 ? 'Akıcıydın.' : 'Biraz daha hızlanabilirsin.';
    if (feedback.errors.isEmpty) return '$fluent Hiç hata bulamadım.';
    final top = countErrors([this]).first.$1;
    return '$fluent ${(errorLabels[top] ?? errorLabels['other']!).$2} biraz daha dikkat.';
  }
}

/// Hata türlerini çoktan aza sayar; eşitlikte ilk görülen önde kalır.
List<(String, int)> countErrors(Iterable<Session> sessions) {
  final m = <String, int>{};
  for (final s in sessions) {
    for (final e in s.feedback.errors) {
      m[e.type] = (m[e.type] ?? 0) + 1;
    }
  }
  final order = m.keys.toList();
  final out = [for (final e in m.entries) (e.key, e.value)];
  return out..sort((a, b) => a.$2 != b.$2 ? b.$2 - a.$2 : order.indexOf(a.$1) - order.indexOf(b.$1));
}

/// Cümlenin vurgulanacak parçasını ayırır: önce, vurgulu kısım, sonra.
/// Cümlede {süslü ayraç} varsa o kısım, yoksa diğer cümleden farklı olan kelimeler.
(String, String, String) highlight(String s, String other) {
  final m = RegExp(r'^(.*?)\{(.+?)\}(.*)$').firstMatch(s);
  if (m != null) return (m[1]!, m[2]!, m[3]!);
  final a = s.split(' '), b = other.replaceAll(RegExp('[{}]'), '').split(' ');
  var p = 0, q = 0;
  while (p < a.length && p < b.length && a[p] == b[p]) {
    p++;
  }
  while (q < a.length - p && q < b.length - p && a[a.length - 1 - q] == b[b.length - 1 - q]) {
    q++;
  }
  if (p + q >= a.length) {
    // Yalnızca kelime eklenmiş: eksik yerin iki yanındaki kelimeler vurgulanır.
    if (a.join(' ') == b.join(' ')) return (s, '', '');
    if (p > 0) p--;
    if (q > 0) q--;
  }
  final before = a.sublist(0, p).join(' '), after = a.sublist(a.length - q).join(' ');
  return (before.isEmpty ? '' : '$before ', a.sublist(p, a.length - q).join(' '), after.isEmpty ? '' : ' $after');
}
