import 'dart:async';

import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

/// Testlerde de gerçek yazı tipi kullanılır.
Future<void> testExecutable(FutureOr<void> Function() testMain) async {
  TestWidgetsFlutterBinding.ensureInitialized();
  await (FontLoader('Lexend')..addFont(rootBundle.load('assets/fonts/Lexend.ttf'))).load();
  await testMain();
}
