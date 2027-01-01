// Bölümü headless Chrome'da kare kare çizip sesli WebM'e çevirir; çıktı parça parça diske yazılır.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sunucuBaslat } from '../tools/sunucu.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function chromeBul() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const adaylar = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium-browser', '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  ];
  const bulunan = adaylar.find(p => fs.existsSync(p));
  if (!bulunan) throw new Error('Chrome bulunamadı; CHROME_PATH ortam değişkenini ayarlayın.');
  return bulunan;
}

// ep: { kisa, parcalar:[{tip, arkaplan, kadro, hedef, seed}] }
export async function videoyaDok(ep, cikisYolu, { kapakYolu } = {}) {
  // ses/muzik/ içindeki parçaların listesi motor tarafından okunur (YouTube Ses Kitaplığı, kullanıcı indirir)
  const mDiz = path.join(kok, 'ses', 'muzik');
  if (fs.existsSync(mDiz)) fs.writeFileSync(path.join(mDiz, 'liste.json'), JSON.stringify(fs.readdirSync(mDiz).filter(f => /\.(mp3|wav|ogg|m4a)$/i.test(f))));
  const srv = await sunucuBaslat(kok);
  const tarayici = await puppeteer.launch({
    executablePath: chromeBul(),
    headless: true,
    protocolTimeout: 4 * 60 * 60 * 1000,
    // 3D sahne WebGL ister: Windows'ta gerçek GPU (ANGLE/D3D11) kendiliğinden; GPU'suz Linux (GitHub) için SwiftShader
    args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox', '--disable-dev-shm-usage', ...(process.platform === 'win32' ? [] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])]
  });
  const fd = fs.openSync(cikisYolu, 'w');
  let bayt = 0;
  try {
    const sayfa = await tarayici.newPage();
    const hatalar = [];
    sayfa.on('pageerror', e => hatalar.push(e.message));
    let son = -1;
    const bas = Date.now();
    await sayfa.exposeFunction('ilerleme', p => {
      const y = Math.floor(p * 10) * 10;
      if (y !== son) { son = y; process.stdout.write(`  video %${y} (${((Date.now() - bas) / 1000).toFixed(0)} sn)\n`); }
    });
    await sayfa.exposeFunction('yaz', (b64, pos) => {
      const b = Buffer.from(b64, 'base64');
      fs.writeSync(fd, b, 0, b.length, pos);
      bayt = Math.max(bayt, pos + b.length);
    });
    await sayfa.goto(`http://127.0.0.1:${srv.port}/render/kolaj.html?toplu`);
    await sayfa.waitForFunction('window.HAZIR === true && window.U3_HAZIR === true', { timeout: 60000 });
    if (hatalar.length) throw new Error('Sahne yüklenemedi: ' + hatalar.join(' | '));
    const bilgi = await sayfa.evaluate(e => window.bolumYukle(e), ep);
    console.log(`  sahne: ${(bilgi.toplam / 60).toFixed(1)} dk — ${bilgi.parcalar.map(p => p.tip).join(', ')}`);
    console.log(`  parça: ${bilgi.sprite} sprite, ${bilgi.ses} kayıt, ${bilgi.muzik} müzik`);
    if (bilgi.eksikArkaplan.length) console.warn('  uyarı: eksik arka plan → yedek çizim:', bilgi.eksikArkaplan.join(', '));
    if (kapakYolu) {
      const d = await sayfa.evaluate(() => window.kapak());
      fs.writeFileSync(kapakYolu, Buffer.from(d.split(',')[1], 'base64'));
    }
    await sayfa.evaluate(() => window.videoUret());
    if (hatalar.length) throw new Error('Video üretiminde hata: ' + hatalar.join(' | '));
    return { sure: bilgi.toplam, bayt, parcalar: bilgi.parcalar };
  } finally {
    fs.closeSync(fd);
    // Windows bazen geçici Chrome profilini kilitli tutar (EPERM); video zaten yazıldı, kapanış hatası işi düşürmesin
    await tarayici.close().catch(e => console.warn('  uyarı: Chrome kapanışı:', e.message));
    srv.kapat();
  }
}
