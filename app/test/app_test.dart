import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:talksy/data/engine.dart';
import 'package:talksy/data/level_test.dart';
import 'package:talksy/data/models.dart';
import 'package:talksy/data/store.dart';
import 'package:talksy/main.dart';
import 'package:talksy/screens/feedback.dart';
import 'package:talksy/screens/home.dart';
import 'package:talksy/screens/level.dart';
import 'package:talksy/screens/practice.dart';

void main() {
  late SampleEngine engine;
  setUpAll(() async => engine = await SampleEngine.load());
  setUp(() => SharedPreferences.setMockInitialValues({}));

  void phone(WidgetTester t, Size size, {double top = 0, double bottom = 0}) {
    t.view
      ..devicePixelRatio = 1
      ..physicalSize = size
      ..padding = FakeViewPadding(top: top, bottom: bottom)
      ..viewPadding = FakeViewPadding(top: top, bottom: bottom);
    addTearDown(t.view.reset);
  }

  Future<void> settle(WidgetTester t, [int ms = 600]) async {
    await t.pump();
    await t.pump(Duration(milliseconds: ms));
    await t.pump(const Duration(milliseconds: 50));
  }

  testWidgets('İlk açılıştan sonuca kadar bütün akış', (t) async {
    phone(t, const Size(390, 844));
    final store = await Store.load(engine);
    await t.pumpWidget(TalksyApp(store: store));
    final before = store.sessions.length;

    // Seviye testi: hepsi doğru, C1 çıkmalı.
    await t.tap(find.text('Seviyemi belirle'));
    await settle(t);
    for (final (i, q) in questions.indexed) {
      expect(find.text('${i + 1}/10'), findsOneWidget);
      await t.tap(find.text(q.options[q.answer]));
      await t.pump();
      await t.tap(find.text(i == 9 ? 'Testi bitir' : 'Sonraki soru'));
      await settle(t);
    }
    expect(find.text('Zor konularda akıcı konuşuyorsun'), findsOneWidget);
    await t.tap(find.text('Çarka geç'));
    await settle(t);
    expect(store.level, Level.c1);
    expect((await SharedPreferences.getInstance()).getString('level'), 'C1');

    // Çark
    await t.tap(find.bySemanticsLabel('Çarkı çevir'));
    await t.pump();
    await t.pump(const Duration(seconds: 5));
    await settle(t);
    expect(find.text('Konun hazır'), findsOneWidget);
    final title = topics.firstWhere((x) => find.text(x.title).evaluate().isNotEmpty).title;
    await t.tap(find.text('Süreyi seç'));
    await settle(t);
    await t.tap(find.text('3'));
    await t.pump();
    await t.tap(find.text('Hazırlan'));
    await settle(t);

    // 20 saniye dolunca kayıt kendiliğinden başlar.
    await t.pump(const Duration(seconds: 20));
    await settle(t);
    expect(find.text('Seni dinliyorum'), findsOneWidget);
    expect(find.text('3:00'), findsOneWidget);
    await t.pump(const Duration(seconds: 1));
    expect(find.text('2:59'), findsOneWidget);
    await t.tap(find.text('Konuşmayı bitir'));
    await settle(t);
    expect(find.text('Değerlendirmen hazırlanıyor'), findsOneWidget);
    await t.pump(const Duration(seconds: 9));
    await settle(t);
    await settle(t);

    // Hatalar tek tek
    final s = store.sessions.first;
    expect(store.sessions.length, before + 1);
    expect(s.topic, title);
    expect(s.level, Level.c1);
    final n = s.feedback.errors.length;
    for (var i = 1; i <= n; i++) {
      expect(find.textContaining('$i. hata', findRichText: true), findsOneWidget);
      await t.tap(find.text(i == n ? 'Sonucumu gör' : 'Sonraki hata'));
      await settle(t);
    }
    expect(find.text('Güzel anlattın!').evaluate().length + find.text('İyi gidiyorsun!').evaluate().length, 1);
    await t.tap(find.text('Yeni kelimeler'));
    await settle(t);
    expect(find.text(s.feedback.vocabulary.first.meaningTr), findsOneWidget);
    await t.tap(find.text('Kapat'));
    await settle(t);
    await t.tap(find.text('Yeni konu çevir'));
    await settle(t);
    await t.tap(find.text('Geçmiş'));
    await settle(t);
    expect(find.text('Konuşmaların'), findsOneWidget);

    // Kapatıp açınca her şey yerinde durur.
    final again = await Store.load(engine);
    expect(again.level, Level.c1);
    expect(again.sessions.length, before + 1);
    expect(again.sessions.first.topic, title);
  });

  // Taşma olursa Flutter testi kendiliğinden düşürür.
  for (final (name, size, top, bottom) in [
    ('küçük 320x568', const Size(320, 568), 20.0, 0.0),
    ('kısa 360x640', const Size(360, 640), 24.0, 48.0),
    ('yaygın 360x800', const Size(360, 800), 32.0, 24.0),
    ('uzun 412x915', const Size(412, 915), 52.0, 48.0),
    ('tablet 800x1280', const Size(800, 1280), 24.0, 24.0),
  ]) {
    testWidgets('Ekranlar sığıyor: $name', (t) async {
      phone(t, size, top: top, bottom: bottom);
      final sessions = engine.samples.map((s) => Session.fromJson({...s, 'level': 'B2', 'date': DateTime.now().toIso8601String()})).toList();
      final pages = <Widget>[
        const LevelScreen(),
        for (var i = 0; i < questions.length; i++) LevelTestScreen(start: i),
        for (final l in Level.values) LevelResultScreen(l),
        const HomeScreen(),
        const HomeScreen(tab: 1),
        const HomeScreen(tab: 2),
        for (var i = 0; i < topics.length; i++) ...[
          HomeScreen(win: i),
          DurationScreen(topic: topics[i].title),
          PrepareScreen(topic: topics[i].title, minutes: 5, frozenAt: 20),
          RecordScreen(topic: topics[i].title, minutes: 5, frozenAt: 300),
        ],
        for (final s in sessions) ...[for (var i = 0; i < s.feedback.errors.length; i++) MistakesScreen(s, start: i), ResultScreen(s)],
      ];
      for (final p in pages) {
        await t.pumpWidget(
          TalksyApp(
            key: UniqueKey(),
            store: Store(engine: engine, level: Level.b1, sessions: sessions),
            home: p,
          ),
        );
        await t.pump();
        expect(t.takeException(), isNull, reason: '$p');
      }
    });
  }

  testWidgets('Motor hata verirse tekrar denenebilir', (t) async {
    phone(t, const Size(390, 844));
    final store = Store(engine: _Flaky(engine.samples), level: Level.b1);
    await t.pumpWidget(
      TalksyApp(
        store: store,
        home: const EvaluatingScreen(topic: 'Is homework useful?', seconds: 60),
      ),
    );
    await settle(t);
    expect(find.text('Değerlendirme yapılamadı'), findsOneWidget);
    await t.tap(find.textContaining('Tekrar denemek için'));
    await settle(t, 1000);
    await settle(t);
    await settle(t);
    expect(find.textContaining('1. hata', findRichText: true), findsOneWidget);
    expect(store.sessions, hasLength(1));
  });

  test('Vurgulanacak kısım', () {
    expect(highlight('On that day I {wake up} early.', ''), ('On that day I ', 'wake up', ' early.'));
    // Modelin ayraçsız çıktısı
    expect(highlight('Yesterday I go to school', 'Yesterday I went to school'), ('Yesterday I ', 'go', ' to school'));
    expect(highlight('We listened music all day', 'We listened to music all day'), ('We ', 'listened music', ' all day'));
    expect(highlight('We listened to music all day', 'We listened music all day'), ('We listened ', 'to', ' music all day'));
    expect(highlight('Same text', 'Same text'), ('Same text', '', ''));
    expect(highlight('go', 'went'), ('', 'go', ''));
  });

  test('Seviye eşikleri', () {
    expect([for (var i = 0; i <= 10; i++) levelFor(i).code], ['A2', 'A2', 'A2', 'A2', 'B1', 'B1', 'B1', 'B2', 'B2', 'C1', 'C1']);
  });

  test('Çarktaki her konunun örneği var', () {
    expect({for (final s in engine.samples) s['topic']}, {for (final t in topics) t.title});
  });

  test('Seri, hafta ve günler', () {
    var now = DateTime(2026, 12, 12, 20);
    final store = Store(engine: engine, sessions: engine.demoHistory(now), now: () => now);
    expect(store.streak, 5);
    expect(store.week, [false, true, true, true, true, true, false]);
    expect((store.totalMinutes, store.averageScore), (9, 6.8));
    expect(countErrors(store.sessions).take(4), [('tense', 8), ('preposition', 5), ('plural', 4), ('subject_verb_agreement', 3)]);
    expect(store.dayLabel(store.sessions[1].date), 'Dün');
    now = DateTime(2026, 12, 13, 9);
    expect(store.streak, 5, reason: 'bugün henüz bitmedi');
    now = DateTime(2026, 12, 14, 9);
    expect(store.streak, 0);
  });
}

class _Flaky extends SampleEngine {
  _Flaky(super.samples) : super(delay: const Duration(milliseconds: 500));
  int calls = 0;

  @override
  Future<SpeechFeedback> evaluate({required String text, required Level level, required String topic, required int seconds}) {
    if (calls++ == 0) throw StateError('deneme hatası');
    return super.evaluate(text: text, level: level, topic: topic, seconds: seconds);
  }
}
