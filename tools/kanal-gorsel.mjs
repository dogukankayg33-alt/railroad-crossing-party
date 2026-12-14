// Kanal görselleri: profil (800x800), kapak (2560x1440, güvenli alan 1546x423), filigran (150x150) → kanal/
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { sunucuBaslat } from './sunucu.mjs';
const kok = path.resolve(import.meta.dirname, '..'), cik = path.join(kok, 'kanal');
const srv = await sunucuBaslat(kok);
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const p = await b.newPage(); const hata = []; p.on('pageerror', e => hata.push(e.message));
await p.goto(`http://127.0.0.1:${srv.port}/render/kolaj.html`); await p.waitForFunction('window.HAZIR');
const sonuc = await p.evaluate(async () => {
  await parcaYukle(); await bgYukle('ray-cimen'); await bgYukle('tiyatro');
  const yaz = (x, y, metin, boy, renkler, hiza = 'center') => {
    g.save(); g.font = `900 ${boy}px "Arial Black", Arial, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle';
    const harf = [...metin], gen = harf.map(h => g.measureText(h).width), top = gen.reduce((a, b) => a + b, 0) - boy * .04 * (harf.length - 1);
    let cx = hiza === 'center' ? x - top / 2 : x;
    harf.forEach((h, i) => {
      const ry = y + Math.sin(i * .9) * boy * .05, rr = Math.sin(i * 1.7) * .06;
      g.save(); g.translate(cx + gen[i] / 2, ry); g.rotate(rr);
      g.lineJoin = 'round'; g.strokeStyle = '#1a1a1a'; g.lineWidth = boy * .2; g.strokeText(h, -gen[i] / 2, boy * .06);
      g.strokeStyle = '#ffffff'; g.lineWidth = boy * .12; g.strokeText(h, -gen[i] / 2, 0);
      const c = renkler[i % renkler.length], gr = g.createLinearGradient(0, -boy / 2, 0, boy / 2); gr.addColorStop(0, mix(c, '#ffffff', .35)); gr.addColorStop(.55, c); gr.addColorStop(1, mix(c, '#000000', .25));
      g.fillStyle = gr; g.fillText(h, -gen[i] / 2, 0); g.restore(); cx += gen[i] - boy * .04;
    }); g.restore();
  };
  const R = RNG(2026), REN = ['#ff3b30', '#ff9500', '#ffd60a', '#34c759', '#0a84ff', '#bf5af2'];
  const sus = (n, x0, y0, w, h, sd) => { const r = RNG(sd); for (let i = 0; i < n; i++) { g.save(); g.translate(x0 + r() * w, y0 + r() * h); g.rotate(r() * 6); g.fillStyle = REN[i % 6]; const s = 6 + r() * 12; g.fillRect(-s, -s * .45, s * 2, s * .9); g.restore(); } };
  const st = (o = {}) => ({ calis: true, zaman: .05, kolA: 1, dans: false, ...o });
  const out = {};
  // ---------- profil 800x800 (YouTube daire kırpar)
  boyutla(800, 800); GLOWS = [];
  { const gr = g.createRadialGradient(400, 380, 40, 400, 400, 560); gr.addColorStop(0, '#fff6b0'); gr.addColorStop(.45, '#ffc53d'); gr.addColorStop(1, '#ff6a1a'); g.fillStyle = gr; g.fillRect(0, 0, 800, 800);
    g.save(); g.globalAlpha = .18; g.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(400, 400); g.arc(400, 400, 800, i * Math.PI / 8, i * Math.PI / 8 + Math.PI / 16); g.fill(); } g.restore();
    sus(60, 40, 40, 720, 720, 5);
    const sp = { ...PRESET.kanka, gov: 'jp', ayk: 'kirmizi', hiz: 1.4 };
    CUR_GOV = 'jp'; g.save(); g.translate(400, 905); const k = 96; g.scale(k, k);
    capraz(0, -7.4, 1.25, 'jp');
    for (let i = 0; i < 2; i++) lamba(i ? 1.62 : -1.62, -4.3, 1.28, i === 0, LAMBA.kirmizi, { bak: .35, bakY: .1 });
    g.strokeStyle = 'rgba(60,10,10,.85)'; g.lineWidth = .2; g.lineCap = 'round'; g.beginPath(); g.arc(0, -2.75, .55, .25, Math.PI - .25); g.stroke();
    g.restore(); parlat(); out.profil = cv.toDataURL('image/png'); }
  // ---------- kapak 2560x1440
  boyutla(2560, 1440); GLOWS = [];
  { bgCiz('ray-cimen'); const yy = 931; // güvenli şerit 508..931
    g.fillStyle = 'rgba(255,255,255,.0)';
    const kadro = [['donut', 85], ['trafik', 260], ['dur', 440], ['trenucgen', 2120], ['kanka', 2300], ['ananas', 2480]];
    for (const [id, x] of kadro) { const sp = kisi(id, R); ciz(sp, x, yy - 10, 360, st({ bak: x < 1280 ? .6 : -.6, kolA: .9 })); }
    sus(160, 0, 420, 2560, 560, 9);
    // başlık
    
    yaz(1280, 665, 'RAILROAD CROSSING', 112, REN);
    yaz(1280, 800, 'PARTY!', 150, ['#ffd60a', '#ff3b30', '#0a84ff', '#34c759', '#bf5af2', '#ff9500']);
    parlat(); out.kapak = cv.toDataURL('image/jpeg', .92); }
  // ---------- filigran 150x150 (şeffaf)
  boyutla(150, 150); g.clearRect(0, 0, 150, 150); GLOWS = [];
  { g.fillStyle = '#ffc53d'; g.beginPath(); g.arc(75, 75, 72, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1a1a1a'; g.stroke();
    CUR_GOV = 'jp'; g.save(); g.translate(75, 120); g.scale(15, 15); capraz(0, -5.4, 1, 'jp'); lamba(-1.45, -2.6, 1.15, true, LAMBA.kirmizi, {}); lamba(1.45, -2.6, 1.15, false, LAMBA.kirmizi, {}); g.restore(); out.filigran = cv.toDataURL('image/png'); }
  return out;
});
fs.writeFileSync(path.join(cik, 'profil-800.png'), Buffer.from(sonuc.profil.split(',')[1], 'base64'));
fs.writeFileSync(path.join(cik, 'kapak-2560x1440.jpg'), Buffer.from(sonuc.kapak.split(',')[1], 'base64'));
fs.writeFileSync(path.join(cik, 'filigran-150.png'), Buffer.from(sonuc.filigran.split(',')[1], 'base64'));
console.log('hatalar:', hata.length ? hata : 'yok'); await b.close(); srv.kapat();
