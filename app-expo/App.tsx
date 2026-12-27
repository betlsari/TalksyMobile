import { Lexend_400Regular } from '@expo-google-fonts/lexend/400Regular';
import { Lexend_500Medium } from '@expo-google-fonts/lexend/500Medium';
import { Lexend_600SemiBold } from '@expo-google-fonts/lexend/600SemiBold';
import { Lexend_700Bold } from '@expo-google-fonts/lexend/700Bold';
import { Lexend_800ExtraBold } from '@expo-google-fonts/lexend/800ExtraBold';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import { useEffect, useState } from 'react';
import { Platform, useWindowDimensions, View } from 'react-native';
import { initialWindowMetrics, SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { missing, SERVER_URL as url, TEST_BUILD } from './src/config';
import { sampleEngine, type SpeechEngine } from './src/data/engine';
import { deviceId } from './src/data/deviceId';
import { readRecording } from './src/data/recordingFile';
import { serverEngine } from './src/data/serverEngine';
import { loadSaved, StoreProvider, type Saved } from './src/data/store';
import { findPreview } from './src/dev/preview';
import type { Routes } from './src/nav';
import { CalendarScreen } from './src/screens/calendar';
import { ErrorTypeScreen } from './src/screens/errorType';
import { MistakesScreen, ResultScreen } from './src/screens/feedback';
import { HomeScreen } from './src/screens/home';
import { LevelResultScreen, LevelScreen, LevelTestScreen } from './src/screens/level';
import { LicensesScreen } from './src/screens/licenses';
import { DurationScreen, EvaluatingScreen, PrepareScreen, RecordScreen } from './src/screens/practice';
import { QuizScreen } from './src/screens/quiz';
import { SessionScreen } from './src/screens/session';
import { SettingsScreen } from './src/screens/settings';
import { TipsScreen } from './src/screens/tips';
import { measure } from './src/ui/scale';
import { G } from './src/ui/theme';

// Sunucu adresi verilmezse örnek motor çalışır. Mağazaya örnek verili ya da onay metni eksik sürüm çıkmasın.
if (!__DEV__ && !TEST_BUILD && missing.length) throw new Error(`Yayın için eksik: ${missing.join(', ')}`);
const defaultEngine = url ? serverEngine({ url, deviceId, read: readRecording }) : sampleEngine();

const preview = __DEV__ && Platform.OS === 'web' ? findPreview(window.location.search) : null;
const Stack = createNativeStackNavigator<Routes>();

export default function App({ engine = defaultEngine }: { engine?: SpeechEngine }) {
  const [fontsReady, fontError] = useFonts({ Lexend_400Regular, Lexend_500Medium, Lexend_600SemiBold, Lexend_700Bold, Lexend_800ExtraBold });
  const [saved, setSaved] = useState<Saved | null>(preview?.saved ?? null);
  useEffect(() => {
    if (!preview) loadSaved(!url).then(setSaved);
  }, []);
  if (!saved || (!fontsReady && !fontError)) return <View style={{ flex: 1, backgroundColor: G.day.colors[0] }} />;
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <StoreProvider engine={engine} initial={saved} now={preview?.now}>
        <Frame start={saved.level ? 'Home' : 'Level'} />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

function Frame({ start }: { start: 'Home' | 'Level' }) {
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  // Geniş pencerede (tarayıcı) telefon oranında ortalanır.
  const width = Math.min(window.width, window.height * 0.66);
  const { k } = measure(width, window.height, insets);
  return (
    <View style={{ flex: 1, alignItems: 'center', backgroundColor: '#D9DDEC' }}>
      <View key={`${k} ${width}`} style={{ flex: 1, width, overflow: 'hidden' }}>
        <NavigationContainer initialState={preview ? { routes: [preview.shot] } : undefined} documentTitle={{ formatter: () => 'İngilizce Konuşma' }}>
          <Stack.Navigator initialRouteName={start} screenOptions={{ headerShown: false, animation: 'fade' }}>
            <Stack.Screen name="Level" component={LevelScreen} />
            <Stack.Screen name="LevelTest" component={LevelTestScreen} />
            <Stack.Screen name="LevelResult" component={LevelResultScreen} />
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="Licenses" component={LicensesScreen} />
            <Stack.Screen name="Duration" component={DurationScreen} />
            <Stack.Screen name="Prepare" component={PrepareScreen} />
            <Stack.Screen name="Record" component={RecordScreen} />
            <Stack.Screen name="Evaluating" component={EvaluatingScreen} options={{ gestureEnabled: false }} />
            <Stack.Screen name="Mistakes" component={MistakesScreen} options={{ gestureEnabled: false }} />
            <Stack.Screen name="Result" component={ResultScreen} />
            <Stack.Screen name="Session" component={SessionScreen} />
            <Stack.Screen name="Calendar" component={CalendarScreen} />
            <Stack.Screen name="ErrorType" component={ErrorTypeScreen} />
            <Stack.Screen name="Quiz" component={QuizScreen} />
            <Stack.Screen name="Tips" component={TipsScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </View>
    </View>
  );
}
