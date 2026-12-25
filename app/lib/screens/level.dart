import 'package:material_ui/material_ui.dart';

import '../data/level_test.dart';
import '../data/models.dart';
import '../data/store.dart';
import '../theme.dart';
import '../widgets/buddy.dart';
import '../widgets/common.dart';
import 'home.dart';

const _tick = DecoratedBox(
  decoration: BoxDecoration(color: C.blue, shape: BoxShape.circle),
  child: SizedBox.square(
    dimension: 24,
    child: Center(child: LineIcon(Ic.check, size: 15, stroke: 3.4, color: C.white)),
  ),
);

void _goHome(BuildContext context) => Navigator.of(context).pushAndRemoveUntil(fadeTo(const HomeScreen()), (_) => false);

/// 1. Seviye
class LevelScreen extends StatefulWidget {
  const LevelScreen({super.key});

  @override
  State<LevelScreen> createState() => _LevelScreenState();
}

class _LevelScreenState extends State<LevelScreen> {
  late Level picked = Store.of(context).level ?? Level.b1;
  static const _colors = [C.sky, C.pink, C.lilac, C.peach];

  @override
  Widget build(BuildContext context) => Screen(
    gradient: C.day,
    fg: C.white,
    builder: (context, t, b) => [
      Positioned(
        left: 24,
        top: 72 + t,
        width: 220,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: 8,
          children: [
            Balanced('Merhaba, ben Talksy!', style: h1(30)),
            Text('Sana uygun konular için seviyeni öğreneyim.', style: ts(15)),
          ],
        ),
      ),
      Positioned(right: 18, top: 82 + t, child: const Buddy(122)),
      Positioned(
        left: 0,
        right: 0,
        bottom: 0,
        top: 226 + t,
        child: Sheet(
          bottom: b + 5,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text('İngilizcen hangi seviyede?', style: ts(20, w: 600, ls: -.01)),
              const SizedBox(height: 14),
              for (final l in Level.values) ...[if (l.index > 0) const SizedBox(height: 9), _levelRow(l)],
              const SizedBox(height: 16),
              _unknown(),
              const Spacer(),
              Btn(
                'Devam et',
                onTap: () {
                  Store.of(context).setLevel(picked);
                  _goHome(context);
                },
              ),
            ],
          ),
        ),
      ),
    ],
  );

  Widget _levelRow(Level l) {
    final on = l == picked;
    return Tap(
      selected: on,
      onTap: () => setState(() => picked = l),
      child: Container(
        height: 62,
        // Kenarlık 2 birim; iç boşluk CSS'teki gibi kenarlığa eklenir.
        padding: const EdgeInsets.only(left: 10, right: 16),
        decoration: BoxDecoration(
          color: on ? C.tint : C.white,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: on ? C.blue : C.line, width: 2),
        ),
        child: Row(
          spacing: 14,
          children: [
            Container(
              width: 46,
              height: 42,
              alignment: Alignment.center,
              decoration: BoxDecoration(color: _colors[l.index], borderRadius: BorderRadius.circular(13)),
              child: Text(l.code, style: ts(17, w: 700)),
            ),
            Expanded(child: Text(l.claim, style: ts(15, w: 500))),
            if (on) _tick,
          ],
        ),
      ),
    );
  }

  Widget _unknown() => Container(
    padding: const EdgeInsets.fromLTRB(18, 14, 14, 14),
    decoration: BoxDecoration(
      borderRadius: BorderRadius.circular(20),
      gradient: const LinearGradient(begin: Alignment(-1.02, -.64), end: Alignment(1.02, .64), colors: [Color(0xFFFFD3AC), Color(0xFFFFB3C8)]),
    ),
    child: Row(
      spacing: 12,
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Seviyemi bilmiyorum', style: ts(16, w: 600)),
              Text('10 kısa soru, 3 dakika', style: ts(14, h: 23.2 / 14)),
            ],
          ),
        ),
        Tap(
          onTap: () => Navigator.of(context).push(fadeTo(const LevelTestScreen())),
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
            decoration: BoxDecoration(color: C.ink, borderRadius: BorderRadius.circular(14)),
            child: Text('Seviyemi belirle', style: ts(14, w: 600, c: C.white)),
          ),
        ),
      ],
    ),
  );
}

/// 1a. Seviye testi
class LevelTestScreen extends StatefulWidget {
  const LevelTestScreen({super.key, this.start = 0, this.picked});
  final int start;
  final int? picked;

  @override
  State<LevelTestScreen> createState() => _LevelTestScreenState();
}

class _LevelTestScreenState extends State<LevelTestScreen> {
  late int index = widget.start;
  late int? picked = widget.picked;
  int correct = 0;

  void _next({bool skip = false}) {
    if (!skip && picked == questions[index].answer) correct++;
    if (index == questions.length - 1) {
      Navigator.of(context).pushReplacement(fadeTo(LevelResultScreen(levelFor(correct))));
    } else {
      setState(() {
        index++;
        picked = null;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final q = questions[index];
    return Screen(
      builder: (context, t, b) => [
        Padding(
          padding: EdgeInsets.fromLTRB(24, 52 + t, 24, 33 + b),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                spacing: 14,
                children: [
                  NavBtn(icon: Ic.cross, label: 'Testten çık', onTap: () => Navigator.of(context).pop()),
                  Expanded(
                    child: Bar(value: (index + 1) / questions.length, gradient: C.warmBar),
                  ),
                  Text('${index + 1}/${questions.length}', style: ts(15, w: 600)),
                ],
              ),
              const SizedBox(height: 78),
              _question(q),
              const SizedBox(height: 22),
              for (final (i, o) in q.options.indexed) ...[if (i > 0) const SizedBox(height: 10), _option(o, i)],
              const Spacer(),
              LinkBtn('Bu soruyu bilmiyorum', color: C.muted, onTap: () => _next(skip: true)),
              const SizedBox(height: 6),
              Btn(index == questions.length - 1 ? 'Testi bitir' : 'Sonraki soru', onTap: picked == null ? null : _next),
            ],
          ),
        ),
      ],
    );
  }

  Widget _question(Question q) {
    final style = ts(25, w: 600, h: 1.3, ls: -.015);
    const blank = Size(78, 23);
    return Stack(
      clipBehavior: Clip.none,
      alignment: Alignment.topCenter,
      children: [
        Container(
          width: double.infinity,
          padding: const EdgeInsets.fromLTRB(22, 46, 22, 26),
          decoration: BoxDecoration(gradient: C.sunset, borderRadius: BorderRadius.circular(28)),
          child: Column(
            spacing: 8,
            children: [
              Text('Boşluğa hangisi gelir?', style: ts(15)),
              Balanced.rich(
                TextSpan(
                  children: [
                    TextSpan(text: q.before),
                    WidgetSpan(
                      alignment: PlaceholderAlignment.aboveBaseline,
                      baseline: TextBaseline.alphabetic,
                      child: Semantics(
                        label: 'boşluk',
                        child: Container(
                          width: blank.width,
                          height: blank.height,
                          decoration: const BoxDecoration(
                            border: Border(bottom: BorderSide(color: C.ink, width: 3)),
                          ),
                        ),
                      ),
                    ),
                    TextSpan(text: q.after),
                  ],
                ),
                style: style,
                align: TextAlign.center,
                placeholders: const [PlaceholderDimensions(size: blank, alignment: PlaceholderAlignment.aboveBaseline, baseline: TextBaseline.alphabetic)],
              ),
            ],
          ),
        ),
        const Positioned(top: -54, child: Buddy(88, mood: Mood.look)),
      ],
    );
  }

  Widget _option(String text, int i) {
    final on = picked == i;
    return Tap(
      selected: on,
      onTap: () => setState(() => picked = i),
      child: Container(
        height: 62,
        padding: const EdgeInsets.symmetric(horizontal: 18),
        decoration: BoxDecoration(
          color: on ? C.tint : C.white,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: on ? C.blue : C.line, width: 2),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(text, style: ts(18, w: 500)),
            on
                ? _tick
                : Container(
                    width: 24,
                    height: 24,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(color: const Color(0xFFA9AFCF), width: 2),
                    ),
                  ),
          ],
        ),
      ),
    );
  }
}

/// 1b. Seviye sonucu
class LevelResultScreen extends StatelessWidget {
  const LevelResultScreen(this.level, {super.key});
  final Level level;

  @override
  Widget build(BuildContext context) => Screen(
    gradient: C.day,
    fg: C.white,
    builder: (context, t, b) => [
      Positioned(
        left: 0,
        right: 0,
        top: 66 + t,
        child: Column(
          children: [
            const Buddy(132, mood: Mood.party),
            const SizedBox(height: 14),
            Text('Senin seviyen', style: ts(17, w: 500)),
            Text(level.code, style: ts(92, w: 800, h: 1, ls: -.04)),
          ],
        ),
      ),
      Positioned(
        left: 0,
        right: 0,
        bottom: 0,
        top: 378 + t,
        child: Sheet(
          bottom: b + 5,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Balanced(level.praise, style: h1(24)),
              const SizedBox(height: 8),
              Text('Konuların bu seviyeden gelecek. İstediğin zaman değiştirebilirsin.', style: ts(15, c: C.muted)),
              const SizedBox(height: 18),
              Semantics(
                label: 'Seviye ölçeği, ${level.code} işaretli',
                excludeSemantics: true,
                child: SizedBox(
                  height: 182,
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    spacing: 12,
                    children: [for (final l in Level.values) Expanded(child: _bar(l))],
                  ),
                ),
              ),
              const Spacer(),
              Btn(
                'Çarka geç',
                onTap: () {
                  Store.of(context).setLevel(level);
                  _goHome(context);
                },
              ),
            ],
          ),
        ),
      ),
    ],
  );

  Widget _bar(Level l) {
    final on = l == level;
    return Column(
      mainAxisAlignment: MainAxisAlignment.end,
      spacing: 8,
      children: [
        Container(
          height: 44.0 + 34 * l.index,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(14),
            color: on ? null : const Color(0xFFDDE4FF),
            gradient: on ? const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [C.amber, Color(0xFFFF6A8E)]) : null,
          ),
        ),
        Text(
          l.code,
          style: ts(16, w: on ? 700 : 500, c: on ? C.ink : C.muted),
        ),
      ],
    );
  }
}
