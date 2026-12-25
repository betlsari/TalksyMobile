import 'dart:async';
import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

import '../data/models.dart';
import '../data/store.dart';
import '../theme.dart';
import '../widgets/buddy.dart';
import '../widgets/common.dart';
import 'feedback.dart';

/// 4. Süre
class DurationScreen extends StatefulWidget {
  const DurationScreen({super.key, required this.topic});
  final String topic;

  @override
  State<DurationScreen> createState() => _DurationScreenState();
}

class _DurationScreenState extends State<DurationScreen> {
  int minutes = 1;

  @override
  Widget build(BuildContext context) => Screen(
    builder: (context, t, b) => [
      Padding(
        padding: EdgeInsets.fromLTRB(24, 52 + t, 24, 33 + b),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Align(
              alignment: Alignment.centerLeft,
              child: NavBtn(onTap: () => Navigator.of(context).pop()),
            ),
            const SizedBox(height: 20),
            Text('Konun', style: ts(15, c: C.muted)),
            Text(widget.topic, style: ts(19, w: 600, ls: -.01)),
            const SizedBox(height: 28),
            Balanced('Ne kadar konuşacaksın?', style: h1(32)),
            const SizedBox(height: 22),
            Row(spacing: 14, children: [_box(1), _box(2)]),
            const SizedBox(height: 14),
            Row(spacing: 14, children: [_box(3), _box(5)]),
            const Spacer(),
            Text(
              'Başlamadan önce 20 saniye hazırlanırsın.',
              textAlign: TextAlign.center,
              style: ts(14, c: C.muted),
            ),
            const SizedBox(height: 14),
            Btn(
              'Hazırlan',
              onTap: () => Navigator.of(context).push(fadeTo(PrepareScreen(topic: widget.topic, minutes: minutes))),
            ),
          ],
        ),
      ),
    ],
  );

  Widget _box(int m) {
    final on = m == minutes;
    return Expanded(
      child: Tap(
        selected: on,
        onTap: () => setState(() => minutes = m),
        child: Container(
          height: 168,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            gradient: on ? C.sunset : null,
            color: on ? null : C.white,
            borderRadius: BorderRadius.circular(28),
            border: on ? null : Border.all(color: C.line, width: 2),
            boxShadow: on ? const [BoxShadow(color: Color(0xFFE0607F), offset: Offset(0, 6))] : null,
          ),
          child: Ring(
            size: 122,
            value: m / 5,
            stroke: 12,
            track: on ? C.white.withValues(alpha: .5) : C.line,
            colors: on ? const [C.ink, C.ink] : const [C.blueSoft, C.blue],
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text('$m', style: ts(38, w: 700, h: 1)),
                Text('dakika', style: ts(14, w: 500)),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// 5. Hazırlık: 20 saniye geri sayar, süre bitince kayda geçer.
class PrepareScreen extends StatefulWidget {
  const PrepareScreen({super.key, required this.topic, required this.minutes, this.frozenAt});
  final String topic;
  final int minutes;

  /// Testte ekranı belirli bir saniyede dondurur.
  final int? frozenAt;

  @override
  State<PrepareScreen> createState() => _PrepareScreenState();
}

class _PrepareScreenState extends State<PrepareScreen> with SingleTickerProviderStateMixin {
  static const total = 20;
  late final clock = AnimationController(
    vsync: this,
    duration: const Duration(seconds: total),
    value: widget.frozenAt == null ? 0 : 1 - widget.frozenAt! / total,
  );

  @override
  void initState() {
    super.initState();
    clock.addStatusListener((s) {
      if (s == AnimationStatus.completed) _start();
    });
    if (widget.frozenAt == null) clock.forward();
  }

  @override
  void dispose() {
    clock.dispose();
    super.dispose();
  }

  void _start() => Navigator.of(context).pushReplacement(fadeTo(RecordScreen(topic: widget.topic, minutes: widget.minutes)));

  @override
  Widget build(BuildContext context) => Screen(
    gradient: C.sunset,
    builder: (context, t, b) => [
      Padding(
        padding: EdgeInsets.fromLTRB(24, 52 + t, 24, 33 + b),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            NavBtn(bg: C.white.withValues(alpha: .5), onTap: () => Navigator.of(context).pop()),
            const SizedBox(height: 22),
            Balanced(widget.topic, style: h1(36)),
            const SizedBox(height: 12),
            Text('Ne anlatacağını kafanda kur. Hata yapmaktan çekinme.', style: ts(16, w: 500)),
            const SizedBox(height: 74),
            Center(
              child: Stack(
                clipBehavior: Clip.none,
                alignment: Alignment.topCenter,
                children: [
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: C.white,
                      shape: BoxShape.circle,
                      boxShadow: [BoxShadow(color: const Color(0xFFC4144F).withValues(alpha: .16), offset: const Offset(0, 10))],
                    ),
                    child: AnimatedBuilder(
                      animation: clock,
                      builder: (context, _) {
                        final left = total * (1 - clock.value);
                        return Ring(
                          size: 226,
                          value: left / total,
                          stroke: 18,
                          track: const Color(0xFFFFE1DC),
                          colors: const [Color(0xFF5B86FF), C.blue],
                          child: Column(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const SizedBox(height: 22),
                              Text('${(left - 1e-6).ceil()}', style: ts(84, w: 700, h: 1, ls: -.04)),
                              Text('saniye', style: ts(16, w: 500)),
                            ],
                          ),
                        );
                      },
                    ),
                  ),
                  const Positioned(top: -62, child: Buddy(98, mood: Mood.think)),
                ],
              ),
            ),
            const Spacer(),
            Btn('Hazırım, başlat', kind: BtnKind.ink, onTap: _start),
          ],
        ),
      ),
    ],
  );
}

/// 6. Kayıt. Mikrofon henüz bağlı değil; süre ve ses dalgası gösterimdir.
class RecordScreen extends StatefulWidget {
  const RecordScreen({super.key, required this.topic, required this.minutes, this.frozenAt});
  final String topic;
  final int minutes;
  final int? frozenAt;

  @override
  State<RecordScreen> createState() => _RecordScreenState();
}

class _RecordScreenState extends State<RecordScreen> with SingleTickerProviderStateMixin {
  static const _heights = [16, 30, 48, 28, 62, 84, 44, 70, 100, 56, 80, 38, 60, 92, 48, 28, 66, 42, 24, 36, 16];
  late final int total = widget.minutes * 60;
  late final clock = AnimationController(
    vsync: this,
    duration: Duration(seconds: total),
    value: widget.frozenAt == null ? 0 : 1 - widget.frozenAt! / total,
  );

  @override
  void initState() {
    super.initState();
    clock.addStatusListener((s) {
      if (s == AnimationStatus.completed) _finish();
    });
    if (widget.frozenAt == null) clock.forward();
  }

  @override
  void dispose() {
    clock.dispose();
    super.dispose();
  }

  void _finish() {
    final spoken = math.max(1, (total * clock.value).round());
    Navigator.of(context).pushReplacement(fadeTo(EvaluatingScreen(topic: widget.topic, seconds: spoken)));
  }

  @override
  Widget build(BuildContext context) => Screen(
    gradient: C.night,
    fg: C.white,
    builder: (context, t, b) => [
      Padding(
        padding: EdgeInsets.fromLTRB(24, 62 + t, 24, 33 + b),
        child: AnimatedBuilder(
          animation: clock,
          builder: (context, _) {
            final left = total * (1 - clock.value), shown = (left - 1e-6).ceil();
            return Column(
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 9),
                  decoration: BoxDecoration(color: const Color(0xFF2A3287), borderRadius: BorderRadius.circular(14)),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    spacing: 10,
                    children: [
                      const DecoratedBox(
                        decoration: BoxDecoration(color: C.rose, shape: BoxShape.circle),
                        child: SizedBox.square(dimension: 10),
                      ),
                      Text('Seni dinliyorum', style: ts(15, w: 500)),
                    ],
                  ),
                ),
                const SizedBox(height: 18),
                Balanced(widget.topic, style: h1(25), align: TextAlign.center),
                const SizedBox(height: 92),
                Stack(
                  clipBehavior: Clip.none,
                  alignment: Alignment.topCenter,
                  children: [
                    Ring(
                      size: 260,
                      value: left / total,
                      stroke: 16,
                      track: const Color(0xFF2E3790),
                      colors: const [C.sky, Color(0xFF4C74FF)],
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const SizedBox(height: 20),
                          Text(
                            '${shown ~/ 60}:${'${shown % 60}'.padLeft(2, '0')}',
                            style: ts(72, w: 700, h: 1, ls: -.04).copyWith(fontFeatures: const [FontFeature.tabularFigures()]),
                          ),
                          const SizedBox(height: 4),
                          Text('kaldı', style: ts(16, c: const Color(0xFFC9D2FF))),
                        ],
                      ),
                    ),
                    const Positioned(top: -70, child: Buddy(110, mood: Mood.listen)),
                  ],
                ),
                const SizedBox(height: 46),
                ExcludeSemantics(
                  child: SizedBox(
                    height: 100,
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      spacing: 7,
                      children: [for (final (i, h) in _heights.indexed) _wave(i, h.toDouble(), total * clock.value)],
                    ),
                  ),
                ),
                const Spacer(),
                Btn('Konuşmayı bitir', kind: BtnKind.pink, onTap: _finish),
              ],
            );
          },
        ),
      ),
    ],
  );

  Widget _wave(int i, double h, double time) {
    final live = widget.frozenAt == null && !MediaQuery.disableAnimationsOf(context);
    final k = live ? .62 + .38 * math.sin(time * 5.5 + i * 1.7) * math.sin(time * 2.3 + i * .6) : 1.0;
    return Container(
      width: 8,
      height: math.max(10, h * k),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(4),
        gradient: const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [C.amber, Color(0xFFFF6A8E)]),
      ),
    );
  }
}

/// 7. Değerlendirme hazırlanıyor: konuşma metni salt okunur gösterilir.
class EvaluatingScreen extends StatefulWidget {
  const EvaluatingScreen({super.key, required this.topic, required this.seconds});
  final String topic;
  final int seconds;

  @override
  State<EvaluatingScreen> createState() => _EvaluatingScreenState();
}

class _EvaluatingScreenState extends State<EvaluatingScreen> with SingleTickerProviderStateMixin {
  // Gerçek süre bilinmediği için çubuk gittikçe yavaşlar, sonuç gelince dolar.
  late final bar = AnimationController(vsync: this, duration: const Duration(seconds: 20));
  ({String text, int seconds})? speech;
  bool failed = false, started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!started) {
      started = true;
      _run(Store.of(context));
    }
  }

  @override
  void dispose() {
    bar.dispose();
    super.dispose();
  }

  Future<void> _run(Store store) async {
    setState(() => failed = false);
    bar.forward(from: 0);
    try {
      final level = store.level ?? Level.b1;
      final s = speech ?? await store.engine.transcribe(topic: widget.topic, seconds: widget.seconds);
      if (!mounted) return;
      setState(() => speech = s);
      final f = await store.engine.evaluate(text: s.text, level: level, topic: widget.topic, seconds: s.seconds);
      if (!mounted) return;
      final session = Session(topic: widget.topic, date: store.now(), level: level, seconds: s.seconds, text: s.text, feedback: f);
      store.add(session);
      await bar.animateTo(1, duration: const Duration(milliseconds: 350));
      if (mounted) openFeedback(context, session, replace: true);
    } catch (e, st) {
      debugPrint('Değerlendirme başarısız: $e\n$st');
      if (mounted) {
        bar.stop();
        setState(() => failed = true);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final s = speech;
    final words = s == null ? 0 : s.text.split(RegExp(r'\s+')).length;
    return Screen(
      gradient: C.night,
      fg: C.white,
      builder: (context, t, b) => [
        Positioned(
          left: 24,
          right: 24,
          top: 70 + t,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                spacing: 18,
                children: [
                  const Buddy(104, mood: Mood.think),
                  Expanded(child: Balanced(failed ? 'Değerlendirme yapılamadı' : 'Değerlendirmen hazırlanıyor', style: h1(23))),
                ],
              ),
              const SizedBox(height: 20),
              AnimatedBuilder(
                animation: bar,
                builder: (context, _) => Bar(
                  value: bar.value == 1 ? 1 : .95 * Curves.easeOutCubic.transform(bar.value),
                  track: C.white.withValues(alpha: .32),
                  gradient: const LinearGradient(colors: [Color(0xFFFFE0BD), C.amber]),
                ),
              ),
              const SizedBox(height: 10),
              failed
                  ? Tap(
                      onTap: () => _run(Store.of(context)),
                      child: Text('Bir sorun çıktı. Tekrar denemek için dokun.', style: ts(15, w: 600)),
                    )
                  : Text('Bu sırada konuşmana göz atabilirsin.', style: ts(15)),
            ],
          ),
        ),
        Positioned(
          left: 0,
          right: 0,
          bottom: 0,
          top: 268 + t,
          child: Sheet(
            padding: const EdgeInsets.fromLTRB(24, 26, 24, 0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  crossAxisAlignment: CrossAxisAlignment.baseline,
                  textBaseline: TextBaseline.alphabetic,
                  children: [
                    Text('Konuşman', style: ts(19, w: 600)),
                    if (s != null) Text('${(s.seconds / 60).round().clamp(1, 99)} dakika, $words kelime', style: ts(14, c: C.muted)),
                  ],
                ),
                const SizedBox(height: 14),
                Expanded(
                  child: SingleChildScrollView(
                    padding: EdgeInsets.only(bottom: 28 + b),
                    child: Text(s?.text ?? '', style: ts(17, h: 1.68)),
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
