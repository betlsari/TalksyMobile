import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';

import '../theme.dart';

/// Tasarım 390 birim genişliğe göre çizildi. Ekranın tamamı bu ölçüye
/// oranlanır, böylece her telefonda aynı görünür. Çok kısa ekranlarda
/// yükseklik en az [minHeight] birim olacak şekilde küçültülür.
class DesignScale extends StatelessWidget {
  const DesignScale({super.key, required this.child});
  final Widget child;
  static const width = 390.0, minHeight = 800.0;

  @override
  Widget build(BuildContext context) {
    final mq = MediaQuery.of(context);
    return ColoredBox(
      color: const Color(0xFFD9DDEC),
      child: LayoutBuilder(
        builder: (context, box) {
          // Geniş pencerede (tarayıcı) telefon oranında ortalanır.
          final w = math.min(box.maxWidth, box.maxHeight * .66);
          final h = box.maxHeight, top = mq.padding.top, bottom = mq.padding.bottom;
          // Telefonun çubukları tasarımdaki boşluğu (44 üst, 20 alt) aşarsa
          // aşan kısım düşüldükten sonra da [minHeight] birim kalmalı.
          final scale = [
            w / width,
            h / minHeight,
            (h - top) / (minHeight - 44),
            (h - bottom) / (minHeight - 20),
            (h - top - bottom) / (minHeight - 64),
          ].reduce(math.min);
          final size = Size(w / scale, box.maxHeight / scale);
          return Center(
            child: SizedBox(
              width: w,
              height: box.maxHeight,
              child: FittedBox(
                fit: BoxFit.fill,
                child: SizedBox.fromSize(
                  size: size,
                  child: MediaQuery(
                    data: mq.copyWith(size: size, padding: mq.padding / scale, viewPadding: mq.viewPadding / scale, textScaler: TextScaler.noScaling),
                    child: ClipRect(child: child),
                  ),
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}

/// Bir ekranın zemini, yazı rengi ve telefonun üst çubuğunun rengi.
/// [builder] üst ve alt güvenli boşluğun tasarımdakini aşan kısmını alır.
class Screen extends StatelessWidget {
  const Screen({super.key, this.gradient, this.color = C.white, this.fg = C.ink, required this.builder});
  final Gradient? gradient;
  final Color color, fg;
  final List<Widget> Function(BuildContext context, double top, double bottom) builder;

  @override
  Widget build(BuildContext context) {
    final p = MediaQuery.paddingOf(context);
    final light = fg == C.white;
    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: (light ? SystemUiOverlayStyle.light : SystemUiOverlayStyle.dark).copyWith(
        statusBarColor: Colors.transparent,
        systemNavigationBarColor: Colors.transparent,
      ),
      child: DecoratedBox(
        decoration: BoxDecoration(color: gradient == null ? color : null, gradient: gradient),
        child: DefaultTextStyle(
          style: ts(16, c: fg),
          child: Stack(fit: StackFit.expand, children: builder(context, math.max(0, p.top - 44), math.max(0, p.bottom - 20))),
        ),
      ),
    );
  }
}

/// Alttan gelen beyaz sayfa.
class Sheet extends StatelessWidget {
  const Sheet({super.key, required this.child, this.padding = const EdgeInsets.fromLTRB(24, 28, 24, 28), this.bottom = 0});
  final Widget child;
  final EdgeInsets padding;
  final double bottom;

  @override
  Widget build(BuildContext context) => Container(
    padding: padding + EdgeInsets.only(bottom: bottom),
    decoration: const BoxDecoration(
      color: C.white,
      borderRadius: BorderRadius.vertical(top: Radius.circular(34)),
    ),
    child: DefaultTextStyle(
      style: ts(16, c: C.ink),
      child: child,
    ),
  );
}

/// Satırları dengeli bölen başlık (CSS "text-wrap: balance" karşılığı).
class Balanced extends StatelessWidget {
  const Balanced(this.text, {super.key, required this.style, this.align = TextAlign.start, this.placeholders = const []}) : span = null;
  const Balanced.rich(this.span, {super.key, required this.style, this.align = TextAlign.start, this.placeholders = const []}) : text = null;
  final String? text;
  final InlineSpan? span;
  final TextStyle style;
  final TextAlign align;
  final List<PlaceholderDimensions> placeholders;

  @override
  Widget build(BuildContext context) {
    final full = TextSpan(style: DefaultTextStyle.of(context).style.merge(style), text: text, children: [?span]);
    return LayoutBuilder(
      builder: (context, box) {
        final tp = TextPainter(text: full, textDirection: TextDirection.ltr, textAlign: align);
        if (placeholders.isNotEmpty) tp.setPlaceholderDimensions(placeholders);
        tp.layout(maxWidth: box.maxWidth);
        final lines = tp.computeLineMetrics().length;
        var lo = box.maxWidth / (lines + 1), hi = box.maxWidth;
        if (lines > 1) {
          while (hi - lo > 1) {
            final mid = (lo + hi) / 2;
            tp.layout(maxWidth: mid);
            // Uzun tek bir kelime ortadan bölünmesin.
            final fits = tp.computeLineMetrics().length <= lines && tp.minIntrinsicWidth <= mid;
            fits ? hi = mid : lo = mid;
          }
        }
        tp.dispose();
        final centered = align == TextAlign.center;
        return Align(
          alignment: centered ? Alignment.topCenter : Alignment.topLeft,
          heightFactor: 1,
          child: SizedBox(
            width: math.min(hi.ceilToDouble(), box.maxWidth),
            child: Text.rich(full, textAlign: align),
          ),
        );
      },
    );
  }
}

enum BtnKind {
  blue(C.blue, C.white, Color(0xFF1A35BF)),
  white(C.white, C.blue, Color(0xFFB9CBFF)),
  ink(C.ink, C.white, Color(0xFF070A26)),
  pink(C.pink, C.ink, Color(0xFFC94D78));

  const BtnKind(this.bg, this.fg, this.edge);
  final Color bg, fg, edge;
}

/// Alt kenarı kalın ana buton; basınca aşağı iner.
class Btn extends StatefulWidget {
  const Btn(this.label, {super.key, this.kind = BtnKind.blue, required this.onTap});
  final String label;
  final BtnKind kind;

  /// null ise buton soluk görünür ve basılmaz.
  final VoidCallback? onTap;

  @override
  State<Btn> createState() => _BtnState();
}

class _BtnState extends State<Btn> {
  bool down = false;

  @override
  Widget build(BuildContext context) {
    final k = widget.kind;
    final on = widget.onTap != null;
    return Semantics(
      button: true,
      enabled: on,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTapDown: on ? (_) => setState(() => down = true) : null,
        onTapCancel: () => setState(() => down = false),
        onTapUp: (_) => setState(() => down = false),
        onTap: widget.onTap,
        child: AnimatedOpacity(
          duration: const Duration(milliseconds: 150),
          opacity: on ? 1 : .45,
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 70),
            height: 56,
            alignment: Alignment.center,
            transform: Matrix4.translationValues(0, down ? 4 : 0, 0),
            decoration: BoxDecoration(
              color: k.bg,
              borderRadius: BorderRadius.circular(18),
              boxShadow: [BoxShadow(color: k.edge, offset: Offset(0, down ? 1 : 5))],
            ),
            child: Text(widget.label, style: ts(17, w: 600, c: k.fg)),
          ),
        ),
      ),
    );
  }
}

/// Dokunulabilen her şey için ortak sarmalayıcı.
class Tap extends StatelessWidget {
  const Tap({super.key, required this.onTap, required this.child, this.label, this.selected});
  final VoidCallback onTap;
  final Widget child;
  final String? label;
  final bool? selected;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    label: label,
    selected: selected,
    child: GestureDetector(behavior: HitTestBehavior.opaque, onTap: onTap, child: child),
  );
}

class LinkBtn extends StatelessWidget {
  const LinkBtn(this.label, {super.key, this.color = C.blue, required this.onTap});
  final String label;
  final Color color;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Tap(
    onTap: onTap,
    child: SizedBox(
      height: 44,
      child: Center(
        child: Text(label, style: ts(15, w: 500, c: color)),
      ),
    ),
  );
}

/// Geri / kapat gibi kare simge butonu.
class NavBtn extends StatelessWidget {
  const NavBtn({super.key, this.icon = Ic.back, this.bg = C.tint, this.label = 'Geri', this.size = const Size(44, 44), this.radius = 14, required this.onTap});
  final Ic icon;
  final Color bg;
  final String label;
  final Size size;
  final double radius;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Tap(
    onTap: onTap,
    label: label,
    child: Container(
      width: size.width,
      height: size.height,
      alignment: Alignment.center,
      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(radius)),
      child: LineIcon(icon, color: C.ink),
    ),
  );
}

enum Ic { back, next, check, cross, flag, wheel, clock, bars }

/// 24x24 çizgi simgeler.
class LineIcon extends StatelessWidget {
  const LineIcon(this.icon, {super.key, this.size = 24, this.stroke = 2.2, required this.color});
  final Ic icon;
  final double size, stroke;
  final Color color;

  @override
  Widget build(BuildContext context) => CustomPaint(size: Size.square(size), painter: _IconPainter(icon, stroke, color));
}

class _IconPainter extends CustomPainter {
  _IconPainter(this.icon, this.stroke, this.color);
  final Ic icon;
  final double stroke;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 24);
    final p = Path();
    void line(List<double> v) {
      p.moveTo(v[0], v[1]);
      for (var i = 2; i < v.length; i += 2) {
        p.lineTo(v[i], v[i + 1]);
      }
    }

    void ring() => p.addOval(Rect.fromCircle(center: const Offset(12, 12), radius: 9));
    switch (icon) {
      case Ic.back:
        line([15, 5, 8, 12, 15, 19]);
      case Ic.next:
        line([9, 5, 16, 12, 9, 19]);
      case Ic.check:
        line([5, 12.5, 9.5, 17, 19, 7.5]);
      case Ic.cross:
        line([6, 6, 18, 18]);
        line([18, 6, 6, 18]);
      case Ic.flag:
        line([6, 21, 6, 4, 17, 4, 15, 8, 17, 12, 6, 12]);
      case Ic.wheel:
        ring();
        line([12, 3, 12, 21]);
        line([4.2, 7.5, 19.8, 16.5]);
        line([19.8, 7.5, 4.2, 16.5]);
      case Ic.clock:
        ring();
        line([12, 7, 12, 12, 15.5, 14]);
      case Ic.bars:
        line([5, 20, 5, 14]);
        line([12, 20, 12, 9]);
        line([19, 20, 19, 4]);
    }
    canvas.drawPath(
      p,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = stroke
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round
        ..color = color,
    );
  }

  @override
  bool shouldRepaint(_IconPainter o) => o.icon != icon || o.color != color || o.stroke != stroke;
}

/// Renk geçişli ilerleme halkası.
class Ring extends StatelessWidget {
  const Ring({
    super.key,
    required this.size,
    required this.value,
    required this.stroke,
    required this.track,
    this.colors = const [C.amber, C.rose],
    this.child,
  });
  final double size, value, stroke;
  final Color track;
  final List<Color> colors;
  final Widget? child;

  @override
  Widget build(BuildContext context) => CustomPaint(
    painter: _RingPainter(value, stroke, track, colors),
    child: SizedBox.square(
      dimension: size,
      child: Center(child: child),
    ),
  );
}

class _RingPainter extends CustomPainter {
  _RingPainter(this.value, this.stroke, this.track, this.colors);
  final double value, stroke;
  final Color track;
  final List<Color> colors;

  @override
  void paint(Canvas canvas, Size size) {
    final r = (size.width - stroke) / 2;
    final rect = Rect.fromCircle(center: Offset.zero, radius: r);
    final p = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = stroke
      ..strokeCap = StrokeCap.round;
    canvas.translate(size.width / 2, size.height / 2);
    canvas.drawCircle(Offset.zero, r, p..color = track);
    if (value <= 0) return;
    canvas.rotate(-math.pi / 2);
    // Rengin saydamlığı geçişi de soldurur; önce opak yapılır.
    p.color = C.white;
    p.shader = LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: colors).createShader(rect);
    canvas.drawArc(rect, 0, 2 * math.pi * value.clamp(0, 1), false, p);
  }

  @override
  bool shouldRepaint(_RingPainter o) => o.value != value || o.colors != colors || o.track != track;
}

/// Yatay ilerleme çubuğu.
class Bar extends StatelessWidget {
  const Bar({super.key, required this.value, this.track = C.line, this.gradient, this.color});
  final double value;
  final Color track;
  final Gradient? gradient;
  final Color? color;

  @override
  Widget build(BuildContext context) => Container(
    height: 12,
    alignment: Alignment.centerLeft,
    decoration: BoxDecoration(color: track, borderRadius: BorderRadius.circular(6)),
    child: FractionallySizedBox(
      widthFactor: value.clamp(0, 1),
      child: Container(
        height: 12,
        decoration: BoxDecoration(color: color, gradient: gradient, borderRadius: BorderRadius.circular(6)),
      ),
    ),
  );
}

/// Alt menü.
class Tabs extends StatelessWidget {
  const Tabs({super.key, required this.active, required this.onTap});
  final int active;
  final ValueChanged<int> onTap;
  static const _items = [('Çark', Ic.wheel), ('Geçmiş', Ic.clock), ('İlerleme', Ic.bars)];

  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.all(8),
    decoration: BoxDecoration(
      color: C.white,
      borderRadius: BorderRadius.circular(26),
      boxShadow: const [BoxShadow(color: Color(0x29151A45), offset: Offset(0, 8), blurRadius: 23.4)],
    ),
    child: Row(
      spacing: 4,
      children: [
        for (final (i, (label, icon)) in _items.indexed)
          Expanded(
            child: Tap(
              onTap: () => onTap(i),
              selected: i == active,
              child: Container(
                height: 56,
                decoration: BoxDecoration(color: i == active ? C.tint : null, borderRadius: BorderRadius.circular(18)),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  spacing: 3,
                  children: [
                    LineIcon(icon, size: 22, stroke: 2, color: i == active ? C.blue : C.muted),
                    Text(
                      label,
                      style: ts(13, w: i == active ? 600 : 500, c: i == active ? C.blue : C.muted),
                    ),
                  ],
                ),
              ),
            ),
          ),
      ],
    ),
  );
}

/// Ekranlar arası yumuşak geçiş.
Route<T> fadeTo<T>(Widget page) => PageRouteBuilder<T>(
  pageBuilder: (_, _, _) => page,
  transitionDuration: const Duration(milliseconds: 280),
  reverseTransitionDuration: const Duration(milliseconds: 200),
  transitionsBuilder: (_, a, _, child) => FadeTransition(
    opacity: CurvedAnimation(parent: a, curve: Curves.easeOut),
    child: child,
  ),
);
