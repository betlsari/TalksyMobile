import { missingFor } from '../../../scripts/missing';

test('Yayın sürümü eksik bilgiyle açılmaz', () => {
  expect(missingFor({ service: null, privacy: null })).toHaveLength(3);
  expect(missingFor({ url: 'http://192.168.1.5:8787', service: 'X', privacy: 'https://x' })).toEqual(['EXPO_PUBLIC_SERVER_URL (https)']);
  expect(missingFor({ url: 'https://x', service: 'X', privacy: 'https://x' })).toEqual([]);
});
