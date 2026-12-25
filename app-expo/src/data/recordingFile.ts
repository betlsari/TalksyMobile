import { File } from 'expo-file-system';
import { Platform } from 'react-native';

/** Sunucuya gönderilecek ses. */
export async function readRecording(uri: string): Promise<{ data: Uint8Array<ArrayBuffer>; type: string }> {
  if (Platform.OS === 'web') return { data: new Uint8Array(await (await fetch(uri)).arrayBuffer()), type: 'audio/webm' };
  return { data: await new File(uri).bytes(), type: 'audio/mp4' };
}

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
