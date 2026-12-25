import 'dart:math' as math;
import 'dart:ui' show lerpDouble;

import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';

import '../data/models.dart';
import '../data/store.dart';
import '../theme.dart';
import '../widgets/buddy.dart';
import '../widgets/common.dart';
import '../widgets/wheel.dart';
import 'feedback.dart';
import 'level.dart';
import 'practice.dart';

/// Alt menülü ana sayfa: Çark, Geçmiş, İlerleme.
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key, this.tab = 0, this.win});
  final int tab;

  /// Verilirse çark bu konuda durmuş olarak açılır.
  final int? win;

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  late int tab = widget.tab;
  void _go(int i) => setState(() => tab = i);

  @override
  Widget build(BuildContext context) => switch (tab) {
    0 => WheelTab(win: widget.win, onTab: _go),
    1 => HistoryTab(onTab: _go),
    _ => ProgressTab(onTab: _go),
  };
}

Widget _tabs(int active, double bottom, ValueChanged<int> onTap) => Positioned(
  left: 16,
  right: 16,
  bottom: 16 + bottom,
  child: Tabs(active: active, onTap: onTap),
);

/// 2. Çark ve 3. Konu çıktı. Çark durunca yukarı kayar, konu kartı alttan gelir.
class WheelTab extends StatefulWidget {
  const WheelTab({super.key, this.win, required this.onTab});
  final int? win;
  final ValueChanged<int> onTab;

  @override
  State<WheelTab> createState() => _WheelTabState();
}

class _WheelTabState extends State<WheelTab> with TickerProviderStateMixin {
  late int? win = widget.win;
  late final spin = AnimationController(vsync: this, value: win == null ? 0 : 1);
  late final reveal = AnimationController(vsync: this, duration: const Duration(milliseconds: 520), value: win == null ? 0 : 1);
  double from = 0;
  late double to = win == null ? 0 : -36.0 * win!;
  bool spinning = false;

  @override
  void dispose() {
    spin.dispose();
    reveal.dispose();
    super.dispose();
  }

  Future<void> _spin() async {
    if (spinning) return;
    final still = MediaQuery.disableAnimationsOf(context);
    final w = math.Random().nextInt(topics.length);
    setState(() {
      spinning = true;
      win = null;
      from = to % 360;
      // En az beş tam tur atar ve seçilen dilim iğnenin altında durur.
      to = from + 360 * 5 + (-36.0 * w - from) % 360;
    });
    if (reveal.value > 0) await reveal.reverse();
    if (!mounted) return;
    spin.duration = Duration(milliseconds: still ? 300 : 4200);
    await spin.forward(from: 0);
    if (!mounted) return;
    HapticFeedback.mediumImpact();
    setState(() => win = w);
    await reveal.forward();
    if (mounted) setState(() => spinning = false);
  }

  Future<void> _chooseTime() async {
    await Navigator.of(context).push(fadeTo(DurationScreen(topic: topics[win!].title)));
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: Listenable.merge([spin, reveal]),
    builder: (context, _) {
      final r = Curves.easeInOutCubic.transform(reveal.value);
      final turn = from + (to - from) * Curves.easeOutQuart.transform(spin.value);
      return Screen(
        gradient: C.sunset,
        builder: (context, t, b) {
          final size = MediaQuery.sizeOf(context);
          // Tasarım 844 yüksekliğe göre; fark çarkın altına ve üstüne paylaştırılır.
          final extra = (size.height - t - b - 844) / 2;
          return [
            Positioned(
              left: 24,
              right: 24,
              top: 122 + t,
              child: Opacity(
                opacity: (1 - r * 2).clamp(0, 1),
                child: Column(
                  spacing: 8,
                  children: [
                    Balanced('Bugün ne konuşacaksın?', style: h1(34), align: TextAlign.center),
                    const Text('Çarkı çevir, konun çıksın.'),
                  ],
                ),
              ),
            ),
            Positioned(
              left: (size.width - 370) / 2,
              top: lerpDouble(286, 116, r)! + t + (extra < 0 ? extra : extra * (1 - r)),
              child: Tap(
                onTap: _spin,
                label: 'Çarkı çevir',
                child: Wheel(labels: [for (final x in topics) x.label], turn: turn, restTurn: spin.value == 0 ? from : to, win: win, dim: r),
              ),
            ),
            Positioned(left: 24, right: 24, top: 52 + t, child: _header()),
            if (r < 1)
              Positioned(
                left: 0,
                right: 0,
                bottom: -110 * r,
                height: 100 + b,
                child: Stack(clipBehavior: Clip.none, children: [_tabs(0, b, spinning ? (_) {} : widget.onTab)]),
              ),
            if (win != null)
              Positioned(
                left: 0,
                right: 0,
                bottom: 0,
                child: FractionalTranslation(translation: Offset(0, 1.25 * (1 - r)), child: _result(b)),
              ),
          ];
        },
      );
    },
  );

  Widget _header() => Row(
    mainAxisAlignment: MainAxisAlignment.spaceBetween,
    children: [
      Text('talksy', style: ts(23, w: 800, ls: -.03)),
      Tap(
        onTap: () => spinning ? null : Navigator.of(context).push(fadeTo(const LevelScreen())),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 9),
          decoration: BoxDecoration(color: C.white, borderRadius: BorderRadius.circular(14)),
          child: Text('Seviye ${(Store.of(context).level ?? Level.b1).code}', style: ts(15, w: 600, c: C.blue)),
        ),
      ),
    ],
  );

  Widget _result(double b) => Stack(
    clipBehavior: Clip.none,
    alignment: Alignment.topCenter,
    children: [
      Sheet(
        padding: const EdgeInsets.fromLTRB(24, 58, 24, 28),
        bottom: b,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('Konun hazır', style: ts(16, w: 500, c: C.muted)),
            const SizedBox(height: 4),
            Balanced(topics[win!].title, style: h1(30), align: TextAlign.center),
            const SizedBox(height: 24),
            Btn('Süreyi seç', onTap: _chooseTime),
            const SizedBox(height: 10),
            LinkBtn('Tekrar çevir', onTap: _spin),
          ],
        ),
      ),
      const Positioned(top: -50, child: Buddy(94, mood: Mood.party)),
    ],
  );
}

/// 9. Geçmiş
class HistoryTab extends StatelessWidget {
  const HistoryTab({super.key, required this.onTab});
  final ValueChanged<int> onTab;

  @override
  Widget build(BuildContext context) {
    final store = Store.of(context);
    return Screen(
      color: C.tint,
      builder: (context, t, b) => [
        ListView(
          padding: EdgeInsets.fromLTRB(20, 66 + t, 20, 108 + b),
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(4, 0, 4, 22),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                spacing: 6,
                children: [
                  Text('Konuşmaların', style: h1(34)),
                  Text(store.sessions.isEmpty ? 'İlk konuşman burada görünecek.' : 'Dokun, geri bildirimi yeniden oku.', style: ts(16, c: C.muted)),
                ],
              ),
            ),
            for (final s in store.sessions) Padding(padding: const EdgeInsets.only(bottom: 12), child: _row(context, store, s)),
          ],
        ),
        _tabs(1, b, onTab),
      ],
    );
  }

  Widget _row(BuildContext context, Store store, Session s) {
    final score = s.feedback.score;
    return Tap(
      onTap: () => openFeedback(context, s),
      child: Container(
        height: 88,
        padding: const EdgeInsets.symmetric(horizontal: 14),
        decoration: BoxDecoration(
          color: C.white,
          borderRadius: BorderRadius.circular(24),
          boxShadow: const [BoxShadow(color: Color(0xFFD9E1FF), offset: Offset(0, 3))],
        ),
        child: Row(
          spacing: 14,
          children: [
            Ring(
              size: 56,
              value: score / 10,
              stroke: 7,
              track: C.line,
              colors: score < 7 ? const [C.amber, C.rose] : const [C.blueSoft, C.blue],
              child: Text('$score', style: ts(20, w: 700)),
            ),
            Expanded(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                crossAxisAlignment: CrossAxisAlignment.start,
                spacing: 3,
                children: [
                  Text(s.topic, maxLines: 2, overflow: TextOverflow.ellipsis, style: ts(15.5, w: 600, h: 1.3, ls: -.01)),
                  Text('${store.dayLabel(s.date)}, ${s.level.code}, ${s.minutes} dakika', style: ts(13.5, c: C.muted)),
                ],
              ),
            ),
            const LineIcon(Ic.next, size: 20, color: C.muted),
          ],
        ),
      ),
    );
  }
}

/// 10. İlerleme
class ProgressTab extends StatelessWidget {
  const ProgressTab({super.key, required this.onTab});
  final ValueChanged<int> onTab;
  static const _days = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

  @override
  Widget build(BuildContext context) {
    final store = Store.of(context);
    final week = store.week, streak = store.streak;
    final mistakes = countErrors(store.sessions).take(4).toList();
    return Screen(
      gradient: C.sunset,
      builder: (context, t, b) => [
        Positioned(
          left: 24,
          right: 24,
          top: 58 + t,
          child: Column(
            spacing: 16,
            children: [
              Row(
                spacing: 10,
                children: [
                  Expanded(child: Balanced(streak == 0 ? 'Bugün konuşmaya başla' : '$streak gündür konuşuyorsun', style: h1(31))),
                  const Buddy(98, mood: Mood.party),
                ],
              ),
              Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [for (var i = 0; i < 7; i++) _day(_days[i], week[i])]),
            ],
          ),
        ),
        Positioned(
          left: 0,
          right: 0,
          bottom: 0,
          top: 262 + t,
          child: Sheet(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  spacing: 12,
                  children: [
                    _stat('${store.totalMinutes} dk', 'toplam konuşma', C.skyBg),
                    _stat(store.averageScore.toStringAsFixed(1).replaceAll('.', ','), 'ortalama puan', C.lilacBg),
                  ],
                ),
                const SizedBox(height: 24),
                Text('En sık yaptığın hatalar', style: ts(20, w: 600, ls: -.01)),
                const SizedBox(height: 12),
                if (mistakes.isEmpty) Text('Konuştukça burada göreceksin.', style: ts(15, c: C.muted)),
                for (final (i, (type, n)) in mistakes.indexed) ...[
                  if (i > 0) const SizedBox(height: 13),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(errorLabel(type), style: ts(15, w: 500)),
                      Text('$n', style: ts(15, w: 600)),
                    ],
                  ),
                  const SizedBox(height: 5),
                  Bar(
                    value: n / mistakes.first.$2,
                    color: i == 0 ? null : C.blue,
                    gradient: i == 0 ? const LinearGradient(colors: [C.peach, C.rose]) : null,
                  ),
                ],
              ],
            ),
          ),
        ),
        _tabs(2, b, onTab),
      ],
    );
  }

  Widget _stat(String value, String label, Color bg) => Expanded(
    child: Container(
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(22)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(value, style: ts(30, w: 700, h: 1.2, ls: -.03)),
          Text(label, style: ts(14)),
        ],
      ),
    ),
  );

  Widget _day(String label, bool on) => Semantics(
    label: '$label, ${on ? 'konuştun' : 'konuşma yok'}',
    excludeSemantics: true,
    child: Column(
      spacing: 6,
      children: [
        CustomPaint(
          painter: on ? null : _DashedBox(),
          child: Container(
            width: 38,
            height: 38,
            alignment: Alignment.center,
            decoration: on ? BoxDecoration(color: C.white, borderRadius: BorderRadius.circular(13)) : null,
            child: on ? const LineIcon(Ic.check, size: 20, stroke: 3.2, color: Color(0xFFD62F66)) : null,
          ),
        ),
        Text(label, style: ts(13, w: 500)),
      ],
    ),
  );
}

class _DashedBox extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final path = Path()..addRRect(RRect.fromRectAndRadius((Offset.zero & size).deflate(1), const Radius.circular(12)));
    final paint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2
      ..color = C.ink.withValues(alpha: .4);
    for (final m in path.computeMetrics()) {
      final n = (m.length / 6.2).round(), step = m.length / n;
      for (var i = 0; i < n; i++) {
        canvas.drawPath(m.extractPath(i * step, i * step + step * .64), paint);
      }
    }
  }

  @override
  bool shouldRepaint(_DashedBox o) => false;
}
