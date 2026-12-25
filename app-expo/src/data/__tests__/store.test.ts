import AsyncStorage from '@react-native-async-storage/async-storage';

import { consentKey } from '../../config';
import { loadSaved } from '../store';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

test('Onay yalnızca bugünkü metin ve servis için geçerlidir', async () => {
  expect((await loadSaved(false)).consent).toBe(false);
  await AsyncStorage.setItem('consent', consentKey);
  expect((await loadSaved(false)).consent).toBe(true);
  await AsyncStorage.setItem('consent', '1:Başka servis');
  expect((await loadSaved(false)).consent).toBe(false);
});

test('Silinen geçmiş yerine örnek kayıtlar gelmez', async () => {
  expect((await loadSaved(true)).sessions).toHaveLength(5);
  await AsyncStorage.setItem('sessions', '[]');
  expect((await loadSaved(true)).sessions).toEqual([]);
});

test('Başlangıç günü bir kez yazılır; eski kullanıcıda ilk konuşmanın günüdür', async () => {
  await AsyncStorage.clear();
  const first = (await loadSaved(false)).started;
  expect(first.slice(0, 10)).toBe(new Date().toISOString().slice(0, 10));
  await AsyncStorage.setItem('sessions', JSON.stringify([{ date: '2026-02-03T10:00:00.000Z' }]));
  expect((await loadSaved(false)).started).toBe(first);
  await AsyncStorage.removeItem('started');
  expect((await loadSaved(false)).started).toBe('2026-02-03T10:00:00.000Z');
  await AsyncStorage.setItem('sessions', '[]');
  expect((await loadSaved(false)).started).toBe('2026-02-03T10:00:00.000Z');
});
