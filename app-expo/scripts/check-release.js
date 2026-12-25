// Eksik bilgiyle mağaza sürümü derlenmesin: EAS derlemeye başlamadan çalışır (package.json, eas-build-pre-install).
const { aiService, privacyUrl } = require('../src/release.json');
const { missingFor } = require('./missing');

if (process.env.EXPO_PUBLIC_TEST_BUILD === '1') {
  console.log('Test sürümü: yayın bilgileri aranmıyor.');
} else {
  const missing = missingFor({ url: process.env.EXPO_PUBLIC_SERVER_URL, service: aiService, privacy: privacyUrl });
  if (missing.length) {
    console.error(`Yayın sürümü derlenemez, eksik: ${missing.join(', ')}. Ayrıntı: app-expo/README.md`);
    process.exit(1);
  }
  console.log('Yayın bilgileri tamam.');
}
