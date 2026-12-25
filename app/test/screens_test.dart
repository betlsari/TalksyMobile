import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:talksy/data/engine.dart';
import 'package:talksy/data/models.dart';
import 'package:talksy/data/store.dart';
import 'package:talksy/main.dart';
import 'package:talksy/screens/feedback.dart';
import 'package:talksy/screens/home.dart';
import 'package:talksy/screens/level.dart';
import 'package:talksy/screens/practice.dart';

/// Onaylanan 15 ekran. Görseli bilerek değiştirdiysen:
///   flutter test --update-goldens test/screens_test.dart
void main() {
  late SampleEngine engine;
  setUpAll(() async => engine = await SampleEngine.load());

  final now = DateTime(2026, 12, 12, 18);
  const topic = 'Describe your last birthday';

  Future<void> shot(WidgetTester tester, String name, Widget Function(Session s) home, {Future<void> Function()? act}) async {
    tester.view
      ..physicalSize = const Size(780, 1688)
      ..devicePixelRatio = 2;
    addTearDown(tester.view.reset);
    final sessions = engine.demoHistory(now);
    final store = Store(engine: engine, level: Level.b1, sessions: sessions, now: () => now);
    await tester.pumpWidget(TalksyApp(store: store, home: home(sessions.first)));
    await tester.pump();
    await act?.call();
    debugDisableShadows = false;
    await tester.pump();
    for (final r in tester.allRenderObjects) {
      r.markNeedsPaint();
    }
    await tester.pump();
    await expectLater(find.byType(MaterialApp), matchesGoldenFile('goldens/$name.png'));
    debugDisableShadows = true;
    // Arkada bekleyen örnek motor varsa süresi dolsun.
    await tester.pumpWidget(const SizedBox());
    await tester.pump(const Duration(seconds: 30));
  }

  testWidgets('1 Seviye', (t) => shot(t, 'Main', (_) => const LevelScreen()));
  testWidgets('1a Seviye testi', (t) => shot(t, 'SeviyeTesti', (_) => const LevelTestScreen(start: 3, picked: 2)));
  testWidgets('1b Seviye sonucu', (t) => shot(t, 'SeviyeSonucu', (_) => const LevelResultScreen(Level.b1)));
  testWidgets('2 Çark', (t) => shot(t, 'Cark', (_) => const HomeScreen()));
  testWidgets('3 Konu çıktı', (t) => shot(t, 'KonuCikti', (_) => const HomeScreen(win: 3)));
  testWidgets('4 Süre', (t) => shot(t, 'Sure', (_) => const DurationScreen(topic: topic)));
  testWidgets('5 Hazırlık', (t) => shot(t, 'Hazirlik', (_) => const PrepareScreen(topic: topic, minutes: 1, frozenAt: 14)));
  testWidgets('6 Kayıt', (t) => shot(t, 'Kayit', (_) => const RecordScreen(topic: topic, minutes: 1, frozenAt: 38)));
  testWidgets(
    '7 Değerlendirme hazırlanıyor',
    (t) => shot(
      t,
      'Degerlendirme',
      (_) => const EvaluatingScreen(topic: topic, seconds: 60),
      act: () async {
        await t.pump(const Duration(milliseconds: 5400));
      },
    ),
  );
  testWidgets('8a İlk hata', (t) => shot(t, 'Hata1', (s) => MistakesScreen(s)));
  testWidgets(
    '8b Geçiş anı',
    (t) => shot(
      t,
      'HataGecis',
      (s) => MistakesScreen(s),
      act: () async {
        // Parmak ekrandayken: kart yarı yolda durur.
        final finger = await t.startGesture(const Offset(370, 400));
        await finger.moveBy(const Offset(-20, 0));
        await finger.moveBy(const Offset(-182, 0));
        await t.pump();
        await t.pump(const Duration(milliseconds: 400));
      },
    ),
  );
  testWidgets('8c Son hata', (t) => shot(t, 'Hata4', (s) => MistakesScreen(s, start: 3)));
  testWidgets('8d Sonuç', (t) => shot(t, 'Sonuc', (s) => ResultScreen(s)));
  testWidgets('9 Geçmiş', (t) => shot(t, 'Gecmis', (_) => const HomeScreen(tab: 1)));
  testWidgets('10 İlerleme', (t) => shot(t, 'Ilerleme', (_) => const HomeScreen(tab: 2)));
}
