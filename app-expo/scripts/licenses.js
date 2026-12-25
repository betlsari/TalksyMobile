// Uygulamayla dağıtılan paketlerin lisans metinlerini toplar: src/data/licenses.json
// Paket ekleyip çıkarınca çalıştır: npm run licenses
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.join(__dirname, '..');
const modules = path.join(root, 'node_modules');
const pkg = require('../package.json');

/** Metro paketinin içine gerçekten giren npm paketleri: ad ve node_modules içindeki yeri (iç içe olabilir). */
function bundled() {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'licenses-'));
  const names = new Map();
  for (const platform of ['android', 'ios']) {
    const dir = path.join(out, platform);
    const env = { ...process.env, EXPO_PUBLIC_TEST_BUILD: '1' };
    execFileSync('npx', ['expo', 'export', '--platform', platform, '--source-maps', '--output-dir', dir], { cwd: root, env, stdio: 'ignore', shell: process.platform === 'win32' });
    for (const file of fs.readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.map'))) {
      for (const source of JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')).sources ?? []) {
        const all = [...source.matchAll(/node_modules\/((?:@[^/]+\/)?[^/]+)/g)];
        const last = all.at(-1);
        if (last) names.set(last[1], source.slice(all[0].index + 'node_modules/'.length, last.index + last[0].length));
      }
    }
  }
  fs.rmSync(out, { recursive: true, force: true });
  return names;
}

function licenseText(place) {
  const dir = path.join(modules, place);
  const file = fs.readdirSync(dir).find((f) => /^(licen[cs]e|copying)(\.|-|$)/i.test(f));
  return file ? fs.readFileSync(path.join(dir, file), 'utf8').replace(/\r\n/g, '\n').trim() : null;
}

// Kendi lisans dosyasını paketlemeyenler: aynı deponun lisansını taşıyan paket.
const sameAs = (name) => (/^(expo$|expo-|@expo\/)/.test(name) ? 'expo' : /^@react-native\//.test(name) ? 'react-native' : null);

const names = bundled();
// Yalnızca yerel (native) kodu olan doğrudan bağımlılıklar paket haritasında görünmez. react-dom ve web telefona girmez.
for (const name of Object.keys(pkg.dependencies)) if (!['react-dom', 'react-native-web'].includes(name)) names.set(name, name);

const missing = [];
const texts = [];
const add = (name, license, text) => {
  let i = texts.indexOf(text);
  if (i < 0) i = texts.push(text) - 1;
  return { name, license, text: i };
};
const packages = [...names.keys()].sort((a, b) => a.replace('@', '').localeCompare(b.replace('@', ''), 'en')).flatMap((name) => {
  const place = names.get(name);
  const { license } = JSON.parse(fs.readFileSync(path.join(modules, place, 'package.json'), 'utf8'));
  const text = licenseText(place) ?? (sameAs(name) && licenseText(sameAs(name)));
  if (!text) missing.push(`${name} (${license})`);
  return text ? [add(name, license, text)] : [];
});
if (missing.length) {
  console.error('Lisans metni bulunamadı:', missing.join(', '));
  process.exit(1);
}
// Yazı tipinin kendi lisansı npm paketinde yok.
packages.push(add('Lexend (yazı tipi)', 'OFL-1.1', fs.readFileSync(path.join(root, 'assets/fonts/Lexend-OFL.txt'), 'utf8').replace(/\r\n/g, '\n').trim()));
// npm dışından gelen yerel kitaplıklar.
packages.push(add('Hermes', 'MIT', licenseText('react-native')));
packages.push(add('AndroidX, Media3, Kotlin, OkHttp, Material (Android)', 'Apache-2.0', licenseText('typescript')));

fs.writeFileSync(path.join(root, 'src/data/licenses.json'), JSON.stringify({ packages, texts }, null, 1) + '\n');
console.log(`${packages.length} paket, ${texts.length} farklı metin`);
