import 'dart:convert';

import 'package:flutter/services.dart';

import 'models.dart';

/// Konuşmayı yazıya çevirip geri bildirim üreten motorun arayüzü.
///
/// Şimdilik yalnızca [SampleEngine] var. Gerçek model (feature/model) hazır
/// olunca aynı arayüzü uygulayan yeni bir sınıf yazılıp main.dart'ta değiştirilir.
abstract class SpeechEngine {
  /// Konuşmanın yazıya çevrilmiş hâli.
  Future<({String text, int seconds})> transcribe({required String topic, required int seconds});

  /// Sözleşmedeki geri bildirim. Ekran bu sürede metni gösterir.
  Future<SpeechFeedback> evaluate({required String text, required Level level, required String topic, required int seconds});
}

/// Ses kaydetmez, dinlemez: her konu için önceden yazılmış bir örnek döndürür.
class SampleEngine implements SpeechEngine {
  SampleEngine(this.samples, {this.delay = const Duration(seconds: 8)});
  final List<Map<String, dynamic>> samples;
  final Duration delay;

  static Future<SampleEngine> load() async => SampleEngine(List<Map<String, dynamic>>.from(jsonDecode(await rootBundle.loadString('assets/samples.json'))));

  Map<String, dynamic> _find(String topic) => samples.firstWhere((s) => s['topic'] == topic, orElse: () => samples.first);

  @override
  Future<({String text, int seconds})> transcribe({required String topic, required int seconds}) async {
    final s = _find(topic);
    return (text: s['text'] as String, seconds: s['duration_sec'] as int);
  }

  @override
  Future<SpeechFeedback> evaluate({required String text, required Level level, required String topic, required int seconds}) async {
    await Future<void>.delayed(delay);
    return SpeechFeedback.fromJson(_find(topic)['feedback']);
  }

  /// Geçmiş ve ilerleme ekranları boş kalmasın diye son beş güne örnek kayıt.
  List<Session> demoHistory(DateTime now) => [
    for (final (i, s) in samples.take(5).indexed)
      Session.fromJson({...s, 'level': 'B1', 'date': DateTime(now.year, now.month, now.day - i, 12).toIso8601String()}),
  ];
}
