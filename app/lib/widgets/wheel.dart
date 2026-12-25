import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

import '../theme.dart';

/// Konu çarkı. [turn] derece cinsinden dönüş; [win] seçilen dilim,
/// [dim] 0-1 arası diğer dilimlerin solma miktarı.
class Wheel extends StatelessWidget {
  const Wheel({super.key, required this.labels, this.size = 370, this.turn = 0, double? restTurn, this.win, this.dim = 0}) : restTurn = restTurn ?? turn;
  final List<String> labels;
  final double size, turn;

  /// Çarkın duracağı açı. Yazıların yönü buna göre seçilir, dönerken takla atmaz.
  final double restTurn;
  final int? win;
  final double dim;

  static double heightFor(double size) => (size * 1.1).roundToDouble();

  @override
  Widget build(BuildContext context) => RepaintBoundary(
    child: CustomPaint(size: Size(size, heightFor(size)), painter: _WheelPainter(labels, turn, restTurn, win, dim)),
  );
}

class _WheelPainter extends CustomPainter {
  _WheelPainter(this.labels, this.turn, this.restTurn, this.win, this.dim);
  final List<String> labels;
  final double turn, restTurn, dim;
  final int? win;

  static const r = 164.0;
  static const slices = [
    (C.blue, Color(0xFF4C74FF)),
    (Color(0xFFFF9F6B), Color(0xFFFFC08F)),
    (Color(0xFF6FBBFF), Color(0xFFA0D6FF)),
    (Color(0xFFFF6E9A), Color(0xFFFF96B5)),
    (Color(0xFFAB9AFF), Color(0xFFCBBFFF)),
  ];

  static double _rad(double d) => d * math.pi / 180;

  void _text(Canvas canvas, String t, TextStyle style, {double? x, double anchor = .5, required double baseline}) {
    final tp = TextPainter(
      text: TextSpan(text: t, style: style),
      textDirection: TextDirection.ltr,
    )..layout();
    tp.paint(canvas, Offset((x ?? 0) - tp.width * anchor, baseline - tp.computeDistanceToActualBaseline(TextBaseline.alphabetic)));
    tp.dispose();
  }

  @override
  void paint(Canvas canvas, Size size) {
    // viewBox: -190 -212 380 418
    final s = math.min(size.width / 380, size.height / 418);
    canvas.translate((size.width - 380 * s) / 2, (size.height - 418 * s) / 2);
    canvas.scale(s);
    canvas.translate(190, 212);

    const c = Offset.zero;
    Paint fill(Color x) => Paint()..color = x;
    Paint rim(double rr) => Paint()
      ..shader = const LinearGradient(
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
        colors: [C.white, Color(0xFFD3DEFF)],
      ).createShader(Rect.fromCircle(center: c, radius: rr));

    canvas.drawCircle(const Offset(0, 14), 184, fill(C.wrong.withValues(alpha: .26)));
    canvas.drawCircle(const Offset(0, 5), 184, fill(const Color(0xFFA9BEFF)));
    canvas.drawCircle(c, 184, rim(184));

    final step = 360 / labels.length;
    for (final (i, label) in labels.indexed) {
      final mid = i * step + turn;
      final path = Path()
        ..moveTo(0, 0)
        ..arcTo(Rect.fromCircle(center: c, radius: r), _rad(mid - step / 2 - 90), _rad(step), false)
        ..close();
      final (outer, inner) = slices[i % slices.length];
      canvas.drawPath(path, Paint()..shader = RadialGradient(colors: [inner, outer], stops: const [.2, 1]).createShader(Rect.fromCircle(center: c, radius: r)));
      canvas.drawPath(
        path,
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2.5
          ..strokeJoin = StrokeJoin.round
          ..color = C.white,
      );
      final rest = (i * step + restTurn) % 360;
      final left = rest > 180 && rest < 360;
      canvas.save();
      canvas.rotate(_rad(left ? mid + 90 : mid - 90));
      _text(
        canvas,
        label,
        ts(13.8, w: 600, c: i % slices.length == 0 ? C.white : C.ink),
        x: left ? -(r - 17) : r - 17,
        anchor: left ? 0 : 1,
        baseline: 5,
      );
      canvas.restore();
      if (win != null && i != win && dim > 0) {
        canvas.drawPath(path, fill(C.white.withValues(alpha: .58 * dim)));
      }
    }

    canvas.drawCircle(
      c,
      r,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 5
        ..color = C.ink.withValues(alpha: .12),
    );
    for (var k = 0; k < 20; k++) {
      final a = _rad(k * 18 - 81);
      canvas.drawCircle(Offset(174 * math.cos(a), 174 * math.sin(a)), 3.6, fill(k.isOdd ? C.pink : C.amber));
    }

    canvas.drawCircle(const Offset(0, 5), 45, fill(C.ink.withValues(alpha: .22)));
    canvas.drawCircle(c, 44, rim(44));
    canvas.drawCircle(c, 35, fill(C.white));
    _text(canvas, 'Çevir', ts(17, w: 700, c: C.blue), baseline: 6);

    canvas.translate(0, -18);
    canvas.drawPath(_pin.shift(const Offset(0, 7)), fill(C.ink.withValues(alpha: .22)));
    canvas.drawPath(
      _pin,
      Paint()..shader = const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [C.amber, C.rose]).createShader(_pin.getBounds()),
    );
    canvas.drawPath(
      _pin,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 4
        ..color = C.white,
    );
    canvas.drawCircle(const Offset(0, -186), 8, fill(C.white));
  }

  static final _pin = Path()
    ..moveTo(0, -138)
    ..cubicTo(-5, -152, -23, -166, -23, -186)
    ..arcToPoint(const Offset(23, -186), radius: const Radius.circular(23))
    ..cubicTo(23, -166, 5, -152, 0, -138)
    ..close();

  @override
  bool shouldRepaint(_WheelPainter o) => o.turn != turn || o.win != win || o.dim != dim || o.restTurn != restTurn;
}
