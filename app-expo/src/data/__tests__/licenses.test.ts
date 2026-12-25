import pkg from '../../../package.json';
import { packages, texts } from '../licenses.json';

test('Her bağımlılığın lisansı listede (değilse: npm run licenses)', () => {
  const listed = packages.map((p) => p.name);
  const shipped = Object.keys(pkg.dependencies).filter((n) => !['react-dom', 'react-native-web'].includes(n));
  expect(shipped.filter((n) => !listed.includes(n))).toEqual([]);
  for (const p of packages) expect(texts[p.text].length).toBeGreaterThan(200);
});

test('Ticari kullanıma engel olabilecek lisans yok', () => {
  const allowed = ['MIT', 'ISC', '0BSD', 'BSD-2-Clause', 'BSD-3-Clause', 'Apache-2.0', 'OFL-1.1', 'MIT AND OFL-1.1'];
  expect(packages.filter((p) => !allowed.includes(p.license)).map((p) => `${p.name}: ${p.license}`)).toEqual([]);
});
