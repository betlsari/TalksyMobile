import 'package:material_ui/material_ui.dart';

/// Onaylanan tasarımın renkleri (app/mockups).
abstract final class C {
  static const ink = Color(0xFF151A45);
  static const muted = Color(0xFF5A6087);
  static const line = Color(0xFFE4E7F5);
  static const white = Color(0xFFFFFFFF);
  static const blue = Color(0xFF2B50FF);
  static const blueSoft = Color(0xFF7FA4FF);
  static const sky = Color(0xFF8ACBFF);
  static const pink = Color(0xFFFF7FA6);
  static const peach = Color(0xFFFFB07C);
  static const lilac = Color(0xFFC3B5FF);
  static const tint = Color(0xFFEEF2FF);
  static const amber = Color(0xFFFFC27A);
  static const rose = Color(0xFFFF5C88);
  static const wrong = Color(0xFFC4144F);
  static const wrongBg = Color(0xFFFFE4EC);
  static const right = Color(0xFF08704F);
  static const rightBg = Color(0xFFD9F7EA);
  static const skyBg = Color(0xFFDCEEFF);
  static const pinkBg = Color(0xFFFFE3EA);
  static const lilacBg = Color(0xFFE9E4FF);
  static const peachBg = Color(0xFFFFF0E4);

  static const day = LinearGradient(
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
    colors: [Color(0xFF2448F5), Color(0xFF4F86FF), Color(0xFF86BDFF)],
    stops: [0, .62, 1],
  );
  static const sunset = LinearGradient(
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
    colors: [Color(0xFFFFC58F), Color(0xFFFF9C93), Color(0xFFFF7FA6)],
    stops: [0, .55, 1],
  );
  static const night = LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFF0E1240), Color(0xFF1B2270)]);
  static const warmBar = LinearGradient(colors: [amber, rose]);
}

/// Lexend yazı stili. [ls] em cinsinden harf aralığı, [h] satır yüksekliği.
TextStyle ts(double size, {int w = 400, Color? c, double h = 1.45, double ls = 0}) => TextStyle(
  fontFamily: 'Lexend',
  fontSize: size,
  fontWeight: FontWeight.values[(w ~/ 100) - 1],
  fontVariations: [FontVariation('wght', w.toDouble())],
  color: c,
  height: h,
  letterSpacing: ls * size,
  leadingDistribution: TextLeadingDistribution.even,
  decoration: TextDecoration.none,
);

TextStyle h1(double size, {Color? c}) => ts(size, w: 700, h: 1.14, ls: -.025, c: c);
