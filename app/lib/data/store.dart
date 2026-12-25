import 'dart:convert';

import 'package:flutter/widgets.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'engine.dart';
import 'models.dart';

/// Seviye ve geçmiş; telefonda saklanır, hesap gerekmez.
class Store extends ChangeNotifier {
  Store({required this.engine, this.prefs, this.level, List<Session>? sessions, DateTime Function()? now})
    : sessions = sessions ?? [],
      now = now ?? DateTime.now;

  final SpeechEngine engine;
  final SharedPreferences? prefs;
  final DateTime Function() now;
  Level? level;

  /// En yeni konuşma başta.
  final List<Session> sessions;

  static Future<Store> load(SpeechEngine engine) async {
    final prefs = await SharedPreferences.getInstance();
    final saved = prefs.getStringList('sessions');
    return Store(
      engine: engine,
      prefs: prefs,
      level: Level.parse(prefs.getString('level')),
      sessions: saved != null
          ? [for (final s in saved) Session.fromJson(jsonDecode(s))]
          : engine is SampleEngine
          ? engine.demoHistory(DateTime.now())
          : [],
    );
  }

  void setLevel(Level l) {
    level = l;
    prefs?.setString('level', l.code);
    notifyListeners();
  }

  void add(Session s) {
    sessions.insert(0, s);
    prefs?.setStringList('sessions', [for (final s in sessions) jsonEncode(s.toJson())]);
    notifyListeners();
  }

  static DateTime _day(DateTime d) => DateTime(d.year, d.month, d.day);
  Set<DateTime> get _days => {for (final s in sessions) _day(s.date)};

  /// Aralıksız konuşulan gün sayısı. Bugün henüz konuşulmadıysa dünden sayılır.
  int get streak {
    final days = _days, t = now();
    var back = days.contains(_day(t)) ? 0 : 1, n = 0;
    while (days.contains(DateTime(t.year, t.month, t.day - back))) {
      n++;
      back++;
    }
    return n;
  }

  /// Bu haftanın pazartesiden pazara konuşulan günleri.
  List<bool> get week {
    final t = now(), days = _days;
    return [for (var i = 1; i <= 7; i++) days.contains(DateTime(t.year, t.month, t.day - t.weekday + i))];
  }

  int get totalMinutes => sessions.fold(0, (n, s) => n + s.minutes);
  double get averageScore => sessions.isEmpty ? 0 : sessions.fold(0, (n, s) => n + s.feedback.score) / sessions.length;

  static const _months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

  String dayLabel(DateTime d) {
    final t = now();
    if (_day(d) == _day(t)) return 'Bugün';
    if (_day(d) == DateTime(t.year, t.month, t.day - 1)) return 'Dün';
    return '${d.day} ${_months[d.month - 1]}';
  }

  static Store of(BuildContext context) => context.dependOnInheritedWidgetOfExactType<StoreScope>()!.notifier!;
}

class StoreScope extends InheritedNotifier<Store> {
  const StoreScope({super.key, required Store store, required super.child}) : super(notifier: store);
}
