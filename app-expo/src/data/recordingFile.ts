import { File } from 'expo-file-system';
import { Platform } from 'react-native';

/** Ses kaydı telefonda biriktirilmez; işi bitince silinir. */
export function deleteRecording(uri: string | null) {
  if (!uri) return;
  try {
    if (Platform.OS === 'web') return URL.revokeObjectURL(uri);
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch (e) {
    console.warn('Ses kaydı silinemedi', e);
  }
}
