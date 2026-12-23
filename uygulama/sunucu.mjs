// Geçit Kanalı masaüstü uygulaması: hazırla → izle → onayla → yayınla. Yalnızca bu bilgisayardan erişilir.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const burasi = path.dirname(fileURLToPath(import.meta.url)), kok = path.resolve(burasi, '..');
const PORT = +(process.env.GECIT_PORT || 8099), ADRES = `http://localhost:${PORT}`;
const cikti = path.join(kok, 'cikti'), paketDizin = path.join(cikti, 'paketler');
const SSH = 'C:/Windows/System32/OpenSSH/ssh.exe';
fs.mkdirSync(paketDizin, { recursive: true });

const paketYolu = ad => { if (!/^[\w-]+$/.test(ad || '')) throw new Error('Geçersiz paket adı'); return path.join(paketDizin, ad + '.json'); };
const paketOku = ad => JSON.parse(fs.readFileSync(paketYolu(ad), 'utf8'));
const paketYaz = p => { const y = paketYolu(p.ad); fs.writeFileSync(y + '.tmp', JSON.stringify(p, null, 2)); fs.renameSync(y + '.tmp', y); };
const paketler = () => fs.readdirSync(paketDizin).filter(f => f.endsWith('.json')).map(f => { try { return paketOku(f.slice(0, -5)); } catch { return null; } }).filter(Boolean).sort((a, b) => b.olusturma.localeCompare(a.olusturma));
const gecmisOku = () => { try { return JSON.parse(fs.readFileSync(path.join(kok, 'data', 'gecmis.json'), 'utf8')); } catch { return []; } };
const bugun = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());

// uygulama kapanırken yarım kalmış yayınlar yeniden denenebilir hale gelir (yüklenenler atlanır)
for (const p of paketler()) if (p.durum === 'yayinlaniyor') { p.durum = 'onay-bekliyor'; p.yarim = true; paketYaz(p); }

const git = (...a) => new Promise(res => execFile('git', a, { cwd: kok, windowsHide: true, timeout: 120000, env: { ...process.env, GIT_SSH: SSH, GIT_TERMINAL_PROMPT: '0' } }, (e, o, h) => res({ tamam: !e, cikti: (o + h).trim() })));

let is = null;      // süren iş: { tur, asama, yuzde, basla, cocuk }
let hata = null, uyari = null, sonIstek = Date.now();

function calistir(tur, argv, bitince) {
  hata = uyari = null;
  const gunluk = fs.createWriteStream(path.join(cikti, 'uygulama.log'), { flags: 'a' });
  const cocuk = spawn(process.execPath, ['src/gunluk.mjs', ...argv], { cwd: kok, windowsHide: true });
  const bu = is = { tur, asama: tur === 'hazirla' ? 'plan' : 'yukle-uzun', yuzde: 0, basla: Date.now(), cocuk, paket: null };
  let son = '', kalan = '', hataSatiri = null;
  const satir = l => {
    let m;
    if ((m = l.match(/^\[asama\] (.+)$/))) { bu.asama = m[1]; bu.yuzde = 0; }
    else if ((m = l.match(/video %(\d+)/))) bu.yuzde = +m[1];
    else if ((m = l.match(/^\[paket\] (.+)$/))) bu.paket = m[1];
    else if ((m = l.match(/^HATA:\s*(?:Error:\s*)?(.+)$/))) hataSatiri = m[1];
    else if (l.startsWith('Claude kullanılamadı')) uyari = 'Claude hikâye yazamadı, hazır yedek hikâyeler kullanıldı. ' + l.split('→')[1];
    if (l.trim()) son = l.trim();
  };
  const oku = d => { gunluk.write(d); kalan += d; const p = kalan.split(/\r?\n/); kalan = p.pop(); p.forEach(satir); };
  cocuk.stdout.setEncoding('utf8'); cocuk.stderr.setEncoding('utf8');
  cocuk.stdout.on('data', oku); cocuk.stderr.on('data', oku);
  cocuk.on('error', e => { hataSatiri = e.message; });
  cocuk.on('close', async kod => {
    if (kalan) satir(kalan);
    gunluk.end();
    try { if (kod !== 0 && !bu.iptal) hata = hataSatiri || son || `İşlem ${kod} koduyla durdu`; await bitince(kod === 0, bu); }
    catch (e) { hata = e.message; }
    is = null;
    if (Date.now() - sonIstek > 90000) pencereAc(); // pencere kapalıyken bittiyse haber ver
  });
}

async function gecmisGonder() {
  await git('add', 'data/gecmis.json');
  const c = await git('commit', '-m', `bölüm: ${bugun()}`, '--', 'data/gecmis.json');
  if (!c.tamam && !/nothing to commit|no changes/.test(c.cikti)) return c;
  const r = await git('pull', '--rebase', '--autostash', '-q', 'origin', 'main');
  return r.tamam ? git('push', '-q', 'origin', 'HEAD:main') : r;
}

// yayınlanan/silinen paketlerin büyük video dosyalarını temizler; son 2 yayın bilgisayarda kalır
function temizle() {
  paketler().filter(p => p.durum === 'yayinlandi' || p.durum === 'reddedildi').filter((p, i) => p.durum === 'reddedildi' || i >= 2).forEach(p => {
    for (const v of p.videolar) if (/^[\w-]+\.webm$/.test(v.dosya)) fs.rmSync(path.join(cikti, v.dosya), { force: true });
  });
}

const eylem = {
  async hazirla({ yedek, derleme }) {
    if (is) throw new Error('Şu anda başka bir işlem sürüyor.');
    is = { tur: 'hazirla', asama: 'plan', yuzde: 0, basla: Date.now() };
    const g = await git('pull', '--rebase', '--autostash', '-q', 'origin', 'main'); // tekrar eden hikâye olmasın diye güncel geçmiş
    calistir('hazirla', ['--hazirla', ...(derleme ? ['--derleme', '30'] : yedek ? ['--yedek-hikaye'] : [])], async () => {});
    if (!g.tamam) uyari = 'GitHub’daki geçmiş alınamadı, bu bilgisayardaki geçmişle devam edildi.';
  },
  async yayinla({ ad, videolar }) {
    if (is) throw new Error('Şu anda başka bir işlem sürüyor.');
    const p = paketOku(ad);
    if (p.durum !== 'onay-bekliyor') throw new Error('Bu paket onay beklemiyor.');
    p.videolar.forEach((v, i) => {
      if (v.youtube) return;
      const g = videolar?.[i] || {}; v.secili = g.secili === true;
      if (v.secili) { const b = String(g.baslik || '').replace(/[<>]/g, '').trim(); if (!b || [...b].length > 100) throw new Error('Başlık boş olamaz ve 100 karakteri geçemez.'); v.meta.baslik = b; }
    });
    if (!p.videolar.some(v => v.secili && !v.youtube)) throw new Error('En az bir video seç.');
    paketYaz(p);
    calistir('yayinla', ['--yayinla', paketYolu(ad)], async tamam => {
      const s = paketOku(ad);
      if (!tamam) { s.durum = 'onay-bekliyor'; s.yarim = s.videolar.some(v => v.youtube); paketYaz(s); }
      if (s.videolar.some(v => v.youtube)) { const g = await gecmisGonder(); if (!g.tamam) uyari = 'Videolar yüklendi ama geçmiş GitHub’a gönderilemedi: ' + g.cikti.slice(-160); }
      temizle();
    });
  },
  async reddet({ ad }) {
    if (is) throw new Error('Şu anda başka bir işlem sürüyor.');
    const p = paketOku(ad);
    if (p.durum !== 'onay-bekliyor') throw new Error('Bu paket onay beklemiyor.');
    p.durum = p.videolar.some(v => v.youtube) ? 'yayinlandi' : 'reddedildi'; paketYaz(p); temizle();
  },
  async iptal() {
    if (is?.tur !== 'hazirla' || !is.cocuk) throw new Error('Durdurulabilecek bir hazırlık yok.');
    is.iptal = true; execFile('taskkill', ['/PID', String(is.cocuk.pid), '/T', '/F'], { windowsHide: true }, () => {});
  },
  async hatayiKapat() { hata = uyari = null; }
};

function durum() {
  const hepsi = paketler(), bekleyen = hepsi.find(p => ['onay-bekliyor', 'yayinlaniyor'].includes(p.durum));
  return {
    bugun: bugun(), hata, uyari,
    is: is && { tur: is.tur, asama: is.asama, yuzde: is.yuzde, sure: Math.round((Date.now() - is.basla) / 1000) },
    paket: bekleyen && { ad: bekleyen.ad, tarih: bekleyen.tarih, durum: bekleyen.durum, yarim: !!bekleyen.yarim, hikayeler: bekleyen.kayit.hikayeler, videolar: bekleyen.videolar.map(v => ({ tur: v.tur, dosya: v.dosya, kapak: v.kapak, sure: v.sure, baslik: v.meta.baslik, secili: v.secili, youtube: v.youtube || null })) },
    gecmis: gecmisOku().slice(-30).reverse().map(g => ({ tarih: g.tarih, baslik: g.title, uzun: g.youtube, hikayeler: g.hikayeVideolari || [], shortlar: g.shortlar || [] }))
  };
}

const TUR = { '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webm': 'video/webm' };
function dosyaGonder(q, r, yol) {
  if (!fs.existsSync(yol)) { r.writeHead(404); return r.end(); }
  const n = fs.statSync(yol).size, tur = TUR[path.extname(yol)], m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || '');
  if (!m) { r.writeHead(200, { 'content-type': tur, 'content-length': n, 'accept-ranges': 'bytes', 'cache-control': 'no-cache' }); return fs.createReadStream(yol).pipe(r); }
  const a = m[1] ? +m[1] : Math.max(0, n - +m[2]), z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (a > z) { r.writeHead(416, { 'content-range': `bytes */${n}` }); return r.end(); }
  r.writeHead(206, { 'content-type': tur, 'content-length': z - a + 1, 'content-range': `bytes ${a}-${z}/${n}`, 'accept-ranges': 'bytes' });
  const akis = fs.createReadStream(yol, { start: a, end: z }); r.on('close', () => akis.destroy()); akis.pipe(r);
}

const sunucu = http.createServer(async (q, r) => {
  const json = (kod, v) => { r.writeHead(kod, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); r.end(JSON.stringify(v)); };
  try {
    // başka sitelerin bu uygulamaya yayın yaptırmasını engelle
    if (![`localhost:${PORT}`, `127.0.0.1:${PORT}`].includes(q.headers.host)) return json(403, { hata: 'Yasak' });
    const u = decodeURIComponent(new URL(q.url, ADRES).pathname);
    if (q.method === 'POST') {
      if (q.headers.origin !== `http://${q.headers.host}` || !/^application\/json/.test(q.headers['content-type'] || '')) return json(403, { hata: 'Yasak' });
      const f = u.startsWith('/api/') && Object.hasOwn(eylem, u.slice(5)) && eylem[u.slice(5)];
      if (!f) return json(404, { hata: 'Yok' });
      let g = ''; for await (const d of q) { g += d; if (g.length > 1e5) throw new Error('İstek çok büyük'); }
      await f(JSON.parse(g || '{}')); return json(200, durum());
    }
    if (u === '/api/durum') { sonIstek = Date.now(); return json(200, durum()); }
    if (u === '/') return dosyaGonder(q, r, path.join(burasi, 'index.html'));
    if (u === '/ikon.png') return dosyaGonder(q, r, path.join(kok, 'kanal', 'profil-800.png'));
    const m = /^\/medya\/([\w-]+\.(?:webm|jpg))$/.exec(u);
    if (m) return dosyaGonder(q, r, path.join(cikti, m[1]));
    json(404, { hata: 'Yok' });
  } catch (e) { if (!r.headersSent) json(400, { hata: e.message }); else r.end(); }
});

function pencereAc() {
  if (process.argv.includes('--penceresiz')) return;
  const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p => fs.existsSync(p));
  spawn(edge, [`--app=${ADRES}`, '--window-size=1240,900', '--no-first-run', '--user-data-dir=' + path.join(cikti, 'pencere-profili')], { detached: true, stdio: 'ignore' }).unref();
}
sunucu.on('error', e => { if (e.code === 'EADDRINUSE') { pencereAc(); setTimeout(() => process.exit(0), 500); } else throw e; });
sunucu.listen(PORT, '127.0.0.1', () => { console.log('hazır ' + ADRES); pencereAc(); });
// pencere kapatılınca (ve iş yoksa) arka planda boşuna açık kalma
setInterval(() => { if (!is && Date.now() - sonIstek > 5 * 60000) process.exit(0); }, 30000);
