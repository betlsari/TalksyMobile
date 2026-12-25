import 'package:material_ui/material_ui.dart';

import '../theme.dart';

enum Mood { smile, think, listen, party, look }

/// Talksy maskotu: yüzü olan bir konuşma balonu.
class Buddy extends StatelessWidget {
  const Buddy(this.size, {super.key, this.mood = Mood.smile});
  final double size;
  final Mood mood;

  @override
  Widget build(BuildContext context) => ExcludeSemantics(
    child: CustomPaint(size: Size(size, (size * .98).roundToDouble()), painter: _BuddyPainter(mood)),
  );
}

class _BuddyPainter extends CustomPainter {
  _BuddyPainter(this.mood);
  final Mood mood;

  static final _body = Path()
    ..moveTo(60, 6)
    ..cubicTo(94, 6, 112, 26, 112, 56)
    ..cubicTo(112, 86, 94, 104, 62, 104)
    ..cubicTo(55, 104, 49, 103, 43, 101)
    ..cubicTo(36, 109, 26, 114, 15, 114)
    ..cubicTo(20, 108, 23, 101, 23, 92)
    ..cubicTo(13, 84, 8, 72, 8, 56)
    ..cubicTo(8, 26, 26, 6, 60, 6)
    ..close();

  static Paint _fill(Color c) => Paint()..color = c;
  static Paint _stroke(Color c, double w) => Paint()
    ..color = c
    ..style = PaintingStyle.stroke
    ..strokeWidth = w
    ..strokeCap = StrokeCap.round
    ..strokeJoin = StrokeJoin.round;

  static Rect _oval(double cx, double cy, double rx, double ry) => Rect.fromCenter(center: Offset(cx, cy), width: rx * 2, height: ry * 2);

  @override
  void paint(Canvas canvas, Size size) {
    // viewBox: -4 -4 128 126, en-boy oranı korunur ve ortalanır.
    final s = (size.width / 128) < (size.height / 126) ? size.width / 128 : size.height / 126;
    canvas.translate((size.width - 128 * s) / 2, (size.height - 126 * s) / 2);
    canvas.scale(s);
    canvas.translate(4, 4);

    canvas.drawPath(_body, _fill(C.white));
    canvas.drawPath(_body, _stroke(C.white, 9));

    canvas.save();
    canvas.clipPath(_body);
    const box = Rect.fromLTWH(0, 0, 120, 120);
    canvas.drawRect(
      box,
      Paint()..shader = const LinearGradient(begin: Alignment(-1, -1), end: Alignment(-.3, 1), colors: [C.amber, Color(0xFFFF6A8E)]).createShader(box),
    );
    canvas.drawPath(
      Path()
        ..moveTo(120, 20)
        ..cubicTo(112, 78, 74, 98, 20, 96)
        ..lineTo(10, 120)
        ..lineTo(120, 120)
        ..close(),
      _fill(const Color(0xFFE8396F).withValues(alpha: .28)),
    );
    canvas.translate(38, 20);
    canvas.rotate(-24 * 3.141592653589793 / 180);
    canvas.drawOval(_oval(0, 0, 19, 8), _fill(C.white.withValues(alpha: .45)));
    canvas.restore();

    canvas.drawOval(_oval(27, 69, 7, 4.5), _fill(const Color(0xFFFF4F7E).withValues(alpha: .5)));
    canvas.drawOval(_oval(93, 69, 7, 4.5), _fill(const Color(0xFFE22F66).withValues(alpha: .45)));

    void eyes(double dx, double dy) {
      for (final x in [42.0, 78.0]) {
        canvas.drawOval(_oval(x, 52, 10, 12), _fill(C.white));
        canvas.drawCircle(Offset(x + dx, 53 + dy), 6, _fill(C.ink));
        canvas.drawCircle(Offset(x + dx + 2, 50.5 + dy), 2, _fill(C.white));
      }
    }

    void happy() {
      for (final x in [42.0, 78.0]) {
        canvas.drawPath(
          Path()
            ..moveTo(x - 9, 55)
            ..relativeQuadraticBezierTo(9, -13, 18, 0),
          _stroke(C.ink, 4.5),
        );
      }
    }

    void openMouth() {
      canvas.drawPath(
        Path()
          ..moveTo(45, 69)
          ..relativeLineTo(30, 0)
          ..relativeQuadraticBezierTo(-1, 18, -15, 18)
          ..relativeQuadraticBezierTo(-14, 0, -15, -18)
          ..close(),
        _fill(const Color(0xFF7C1238)),
      );
      canvas.drawPath(
        Path()
          ..moveTo(50, 82)
          ..relativeQuadraticBezierTo(10, -8, 20, 0)
          ..relativeQuadraticBezierTo(-4, 5, -10, 5)
          ..relativeQuadraticBezierTo(-6, 0, -10, -5)
          ..close(),
        _fill(const Color(0xFFFF8FB0)),
      );
    }

    void smile() => canvas.drawPath(
      Path()
        ..moveTo(49, 72)
        ..relativeQuadraticBezierTo(11, 11, 22, 0),
      _stroke(C.ink, 4.5),
    );

    switch (mood) {
      case Mood.smile:
        eyes(1, 0);
        openMouth();
      case Mood.think:
        eyes(2, -5);
        canvas.drawLine(const Offset(54, 76), const Offset(66, 76), _stroke(C.ink, 4.5));
      case Mood.party:
        happy();
        openMouth();
      case Mood.look:
        eyes(0, 4);
        smile();
      case Mood.listen:
        happy();
        smile();
        canvas.drawPath(
          Path()
            ..moveTo(10, 56)
            ..cubicTo(8, -8, 112, -8, 110, 56),
          _stroke(C.white, 8)..strokeCap = StrokeCap.butt,
        );
        RRect pad(double x, double y, double w, double h, double r) => RRect.fromRectAndRadius(Rect.fromLTWH(x, y, w, h), Radius.circular(r));
        canvas.drawRRect(pad(1, 42, 18, 34, 9), _fill(C.blue));
        canvas.drawRRect(pad(101, 42, 18, 34, 9), _fill(C.blue));
        canvas.drawRRect(pad(4, 47, 4, 20, 2), _fill(const Color(0xFF7F9BFF)));
    }
  }

  @override
  bool shouldRepaint(_BuddyPainter o) => o.mood != mood;
}
