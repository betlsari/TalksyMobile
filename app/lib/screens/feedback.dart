import 'package:material_ui/material_ui.dart';

import '../data/models.dart';
import '../theme.dart';
import '../widgets/common.dart';
import 'home.dart';

/// Önce hatalar tek tek, sonra sonuç. Hata yoksa doğrudan sonuç açılır.
void openFeedback(BuildContext context, Session s, {bool replace = false}) {
  final page = s.feedback.errors.isEmpty ? ResultScreen(s) : MistakesScreen(s);
  final nav = Navigator.of(context);
  replace ? nav.pushReplacement(fadeTo(page)) : nav.push(fadeTo(page));
}

/// 8a-8c. Hatalar: kartlar yana kayar.
class MistakesScreen extends StatefulWidget {
  const MistakesScreen(this.session, {super.key, this.start = 0});
  final Session session;
  final int start;

  @override
  State<MistakesScreen> createState() => MistakesScreenState();
}

class MistakesScreenState extends State<MistakesScreen> {
  // Kart 342, aralık 12 birim (tasarım genişliği 390).
  static const _gap = 12.0;
  PageController? pages;
  double? _width;
  late int index = widget.start;
  final reported = <int>{};
  List<Mistake> get errors => widget.session.feedback.errors;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final w = MediaQuery.sizeOf(context).width;
    if (w == _width) return;
    _width = w;
    pages?.dispose();
    pages = PageController(initialPage: index, viewportFraction: (w - 48 + _gap) / w);
  }

  @override
  void dispose() {
    pages?.dispose();
    super.dispose();
  }

  void _result() => Navigator.of(context).pushReplacement(fadeTo(ResultScreen(widget.session)));

  void _move(int to) {
    if (to >= errors.length) return _result();
    pages!.animateToPage(to, duration: const Duration(milliseconds: 420), curve: Curves.easeInOutCubic);
  }

  @override
  Widget build(BuildContext context) => Screen(
    gradient: C.sunset,
    builder: (context, t, b) => [
      Positioned(
        left: 24,
        right: 24,
        top: 52 + t,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              spacing: 14,
              children: [
                NavBtn(icon: Ic.cross, label: 'Kapat', bg: C.white.withValues(alpha: .35), onTap: _result),
                Expanded(
                  child: Row(
                    spacing: 6,
                    children: [
                      for (var j = 0; j < errors.length; j++)
                        Expanded(
                          child: AnimatedContainer(
                            duration: const Duration(milliseconds: 250),
                            height: 8,
                            decoration: BoxDecoration(color: j <= index ? C.ink : C.white.withValues(alpha: .55), borderRadius: BorderRadius.circular(4)),
                          ),
                        ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 20),
            Text.rich(
              TextSpan(
                text: '${index + 1}. hata ',
                style: h1(30),
                children: [
                  TextSpan(
                    text: '/ ${errors.length} hata',
                    style: ts(18, w: 500, h: 30 * 1.14 / 18),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
      Positioned(
        left: 0,
        right: 0,
        top: 188 + t,
        height: 482 + 8,
        child: PageView.builder(
          controller: pages,
          clipBehavior: Clip.none,
          itemCount: errors.length,
          onPageChanged: (i) => setState(() => index = i),
          itemBuilder: (context, i) => Padding(
            padding: const EdgeInsets.only(left: _gap / 2, right: _gap / 2, bottom: 8),
            child: _tucked(i, _card(i)),
          ),
        ),
      ),
      Positioned(
        left: 24,
        right: 24,
        bottom: 33 + b,
        child: Row(
          spacing: 12,
          children: [
            if (index > 0)
              NavBtn(label: 'Önceki hata', size: const Size(60, 56), radius: 18, bg: C.white.withValues(alpha: .35), onTap: () => _move(index - 1)),
            Expanded(
              child: Btn(index == errors.length - 1 ? 'Sonucumu gör' : 'Sonraki hata', kind: BtnKind.white, onTap: () => _move(index + 1)),
            ),
          ],
        ),
      ),
    ],
  );

  /// Geçiş bitince önceki kartın solda kalan ucu da ekrandan çıkar.
  Widget _tucked(int i, Widget card) => AnimatedBuilder(
    animation: pages!,
    builder: (context, child) {
      final p = pages!;
      final page = p.hasClients && p.position.haveDimensions ? p.page! : index.toDouble();
      return Transform.translate(offset: Offset(-_gap * ((page - i - .75) * 4).clamp(0, 1), 0), child: child);
    },
    child: card,
  );

  Widget _card(int i) {
    final e = errors[i];
    return Container(
      padding: const EdgeInsets.all(22),
      decoration: BoxDecoration(
        color: C.white,
        borderRadius: BorderRadius.circular(30),
        boxShadow: [BoxShadow(color: C.wrong.withValues(alpha: .22), offset: const Offset(0, 8))],
      ),
      child: Column(
        children: [
          Expanded(
            child: SingleChildScrollView(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                    decoration: BoxDecoration(color: C.tint, borderRadius: BorderRadius.circular(11)),
                    child: Text(errorLabel(e.type), style: ts(14, w: 600, c: C.blue)),
                  ),
                  const SizedBox(height: 18),
                  _tag(Ic.cross, C.wrong, 'Sen böyle dedin'),
                  const SizedBox(height: 8),
                  _sentence(highlight(e.original, e.correction), C.wrong, C.wrongBg),
                  const SizedBox(height: 20),
                  _tag(Ic.check, C.right, 'Doğrusu'),
                  const SizedBox(height: 8),
                  _sentence(highlight(e.correction, e.original), C.right, C.rightBg),
                  const SizedBox(height: 22),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
                    decoration: BoxDecoration(color: C.peachBg, borderRadius: BorderRadius.circular(20)),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      spacing: 4,
                      children: [
                        Text('Neden?', style: ts(16, w: 600)),
                        Text(e.explanation, style: ts(15, h: 1.5)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
          Tap(
            onTap: () => setState(() => reported.contains(i) ? reported.remove(i) : reported.add(i)),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              spacing: 6,
              children: [
                LineIcon(reported.contains(i) ? Ic.check : Ic.flag, size: 16, stroke: 2, color: C.muted),
                Text(reported.contains(i) ? 'Yanlış olarak işaretlendi' : 'Bu düzeltme yanlışsa bildir', style: ts(13, c: C.muted)),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _tag(Ic icon, Color c, String t) => Row(
    spacing: 8,
    children: [
      Container(
        width: 24,
        height: 24,
        alignment: Alignment.center,
        decoration: BoxDecoration(color: c, shape: BoxShape.circle),
        child: LineIcon(icon, size: 14, stroke: 3.4, color: C.white),
      ),
      Text(t, style: ts(14, w: 600, c: c)),
    ],
  );

  Widget _sentence((String, String, String) parts, Color fg, Color bg) {
    final (before, mark, after) = parts;
    return Text.rich(
      TextSpan(
        style: ts(20, w: 500, h: 1.4),
        children: [
          TextSpan(text: before),
          if (mark.isNotEmpty)
            WidgetSpan(
              alignment: PlaceholderAlignment.baseline,
              baseline: TextBaseline.alphabetic,
              child: Stack(
                clipBehavior: Clip.none,
                children: [
                  Positioned.fill(
                    left: -2,
                    right: -2,
                    child: DecoratedBox(
                      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(8)),
                    ),
                  ),
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 4),
                    child: Text(mark, style: ts(20, w: 700, h: 1.35, c: fg)),
                  ),
                ],
              ),
            ),
          TextSpan(text: after),
        ],
      ),
    );
  }
}

/// 8d. Sonuç
class ResultScreen extends StatelessWidget {
  const ResultScreen(this.session, {super.key});
  final Session session;

  @override
  Widget build(BuildContext context) {
    final f = session.feedback;
    return Screen(
      gradient: C.night,
      fg: C.white,
      builder: (context, t, b) => [
        Positioned(
          left: 24,
          right: 24,
          top: 62 + t,
          child: Row(
            spacing: 20,
            children: [
              Ring(
                size: 138,
                value: f.score / 10,
                stroke: 14,
                track: C.white.withValues(alpha: .28),
                colors: const [Color(0xFFFFE0BD), C.peach],
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text('${f.score}', style: ts(50, w: 700, h: 1, ls: -.03)),
                    Text('/ 10', style: ts(16, w: 500)),
                  ],
                ),
              ),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  spacing: 8,
                  children: [
                    Balanced(session.praise, style: h1(28)),
                    Text(session.summary, style: ts(15)),
                  ],
                ),
              ),
            ],
          ),
        ),
        Positioned(
          left: 0,
          right: 0,
          bottom: 0,
          top: 232 + t,
          child: Sheet(
            bottom: b + 5,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(children: [_stat(session.wordsPerMinute, 'kelime/dakika'), _stat(session.fillers, 'dolgu sözcük'), _stat(f.errors.length, 'hata')]),
                const SizedBox(height: 24),
                _more(context, f.betterPhrases.length, 'Daha doğal söyle', 'Cümlelerini güzelleştir', C.skyBg, [
                  for (final p in f.betterPhrases) _entry(p.suggestion, '“${p.original}” yerine', p.explanation),
                ]),
                const SizedBox(height: 10),
                _more(context, f.vocabulary.length, 'Yeni kelimeler', f.vocabulary.map((v) => v.word).join(', '), C.pinkBg, [
                  for (final v in f.vocabulary) _entry(v.word, v.meaningTr, v.example),
                ]),
                const SizedBox(height: 10),
                _more(context, f.studyTopics.length, 'Şunlara çalış', f.studyTopics.join(', '), C.lilacBg, [
                  for (final s in f.studyTopics) _entry('${s[0].toUpperCase()}${s.substring(1)}', null, null),
                ]),
                const Spacer(),
                if (f.errors.isNotEmpty) LinkBtn('Hatalarıma tekrar bak', onTap: () => Navigator.of(context).pushReplacement(fadeTo(MistakesScreen(session)))),
                const SizedBox(height: 8),
                Btn('Yeni konu çevir', kind: BtnKind.ink, onTap: () => Navigator.of(context).pushAndRemoveUntil(fadeTo(const HomeScreen()), (_) => false)),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _stat(int v, String label) => Expanded(
    child: Column(
      children: [
        Text('$v', style: ts(25, w: 700, ls: -.02)),
        Text(label, style: ts(13, c: C.muted)),
      ],
    ),
  );

  Widget _more(BuildContext context, int n, String title, String sub, Color bg, List<Widget> entries) => Tap(
    onTap: () => _openList(context, title, entries),
    child: Container(
      height: 70,
      padding: const EdgeInsets.only(left: 12, right: 14),
      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(20)),
      child: Row(
        spacing: 14,
        children: [
          Container(
            width: 42,
            height: 42,
            alignment: Alignment.center,
            decoration: BoxDecoration(color: C.white, borderRadius: BorderRadius.circular(13)),
            child: Text('$n', style: ts(18, w: 700)),
          ),
          Expanded(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: ts(16, w: 600)),
                Text(
                  sub,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: ts(13, h: 23.2 / 13),
                ),
              ],
            ),
          ),
          const LineIcon(Ic.next, size: 20, color: C.ink),
        ],
      ),
    ),
  );

  // Bu üç listenin tasarımı henüz çizilmedi; geçici, sade bir görünüm.
  void _openList(BuildContext context, String title, List<Widget> entries) => showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    backgroundColor: Colors.transparent,
    builder: (context) => ConstrainedBox(
      constraints: BoxConstraints(maxHeight: MediaQuery.sizeOf(context).height * .75),
      child: Sheet(
        bottom: MediaQuery.paddingOf(context).bottom,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(title, style: h1(24)),
            const SizedBox(height: 16),
            Flexible(
              child: SingleChildScrollView(child: Column(spacing: 10, children: entries)),
            ),
            const SizedBox(height: 18),
            Btn('Kapat', kind: BtnKind.ink, onTap: () => Navigator.of(context).pop()),
            const SizedBox(height: 5),
          ],
        ),
      ),
    ),
  );

  Widget _entry(String title, String? sub, String? body) => Container(
    width: double.infinity,
    padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
    decoration: BoxDecoration(color: C.tint, borderRadius: BorderRadius.circular(20)),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: ts(17, w: 600)),
        if (sub != null) Text(sub, style: ts(14, c: C.muted)),
        if (body != null)
          Padding(
            padding: const EdgeInsets.only(top: 6),
            child: Text(body, style: ts(15)),
          ),
      ],
    ),
  );
}
