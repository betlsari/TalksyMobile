// npm run phone: uygulamayı bu bilgisayardaki sunucuya bağlı olarak telefonda açar (TELEFONDA_DENEME.md).
// Adres yanlış bulunursa (VPN açıkken olabilir) elle verilir: npm run phone -- 192.168.1.20
const { spawn } = require('child_process');
const dgram = require('dgram');

/** İnternete çıkan ağ kartının adresi: Docker ve WSL gibi sanal kartlar karışmaz. UDP'de connect paket göndermez. */
const wifiAddress = () =>
  new Promise((resolve, reject) => {
    const socket = dgram.createSocket('udp4');
    socket.once('error', reject);
    socket.connect(53, '1.1.1.1', () => {
      resolve(socket.address().address);
      socket.close();
    });
  });

async function main() {
  const ip = process.argv[2] ?? (await wifiAddress().catch(() => null));
  if (!ip) return fail('Bilgisayar bir ağa bağlı değil. Wi-Fi\'yi aç, tekrar dene.');
  const url = `http://${ip}:8787`;
  const up = await fetch(url, { signal: AbortSignal.timeout(5000) }).then(() => true, () => false);
  if (!up) return fail(`Sunucu çalışmıyor (${url}). Önce başka bir pencerede: cd server, sonra npm run dev`);

  console.log(`\nSunucu: ${url}\nTelefonun tarayıcısında bu adresi aç: "not_found" yazısı görünüyorsa bağlantı tamam.\n`);
  const expo = spawn('npx expo start --clear', { shell: true, stdio: 'inherit', env: { ...process.env, EXPO_PUBLIC_SERVER_URL: url } });
  process.on('SIGINT', () => {}); // Ctrl+C'yi Expo karşılar, ardından bu da kapanır
  expo.on('exit', (code) => process.exit(code ?? 0));
}

function fail(message) {
  console.error(`\n${message}\n`);
  process.exitCode = 1;
}

main();
