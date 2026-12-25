import 'package:flutter/foundation.dart';
import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';

import 'data/engine.dart';
import 'data/store.dart';
import 'screens/home.dart';
import 'screens/level.dart';
import 'theme.dart';
import 'widgets/common.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  LicenseRegistry.addLicense(() async* {
    yield LicenseEntryWithLineBreaks(['Lexend'], await rootBundle.loadString('assets/fonts/OFL.txt'));
  });
  await SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);
  SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
  // Gerçek model hazır olunca yalnızca bu satır değişecek.
  final store = await Store.load(await SampleEngine.load());
  runApp(TalksyApp(store: store));
}

class TalksyApp extends StatelessWidget {
  const TalksyApp({super.key, required this.store, this.home});
  final Store store;
  final Widget? home;

  @override
  Widget build(BuildContext context) => StoreScope(
    store: store,
    child: MaterialApp(
      title: 'Talksy',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        fontFamily: 'Lexend',
        colorScheme: ColorScheme.fromSeed(seedColor: C.blue, primary: C.blue),
      ),
      builder: (context, child) => DesignScale(child: child!),
      home: home ?? (store.level == null ? const LevelScreen() : const HomeScreen()),
    ),
  );
}
