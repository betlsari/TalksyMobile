import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';

let id: Promise<string> | null = null;

/** Günlük hakkı saymak için rastgele kimlik. Kişiye ya da telefona bağlı değildir; uygulama silinince o da silinir, telefon yedeğinden dönülürse geri gelir. */
export const deviceId = () => (id ??= load());

async function load() {
  try {
    const saved = await AsyncStorage.getItem('device');
    if (saved) return saved;
  } catch (e) {
    console.warn('Kimlik okunamadı', e);
  }
  const fresh = randomUUID();
  await AsyncStorage.setItem('device', fresh).catch((e) => console.warn('Kimlik kaydedilemedi', e));
  return fresh;
}
