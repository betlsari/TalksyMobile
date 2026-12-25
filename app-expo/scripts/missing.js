/**
 * Yayına engel eksikler. Hem uygulama açılırken hem de derleme başlamadan kullanılır.
 * @param {{ url?: string, service: string | null, privacy: string | null }} c
 * @returns {string[]}
 */
function missingFor(c) {
  const missing = [];
  if (!c.url || !c.url.startsWith('https://')) missing.push('EXPO_PUBLIC_SERVER_URL (https)');
  if (!c.service) missing.push('aiService');
  if (!c.privacy || !c.privacy.startsWith('https://')) missing.push('privacyUrl (https)');
  return missing;
}

module.exports = { missingFor };
