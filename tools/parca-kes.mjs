// render/parca/ham/*.png (düz yeşil/mor zemin) → render/parca/<ad>.png (şeffaf, kırpılmış) + parca.json + kontak sayfası
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { sunucuBaslat } from './sunucu.mjs';
const kok = path.resolve(import.meta.dirname, '..'), ham = path.join(kok, 'render', 'parca', 'ham'), cik = path.join(kok, 'render', 'parca');
const zeminler = Object.fromEntries(fs.readdirSync(path.join(kok, 'tools')).filter(f => /^parca-listesi.*\.txt$/.test(f)).map(f => fs.readFileSync(path.join(kok, 'tools', f), 'utf8')).join('\n').split('\n').filter(s => s && !s.startsWith('#')).map(s => { const [ad, , z] = s.split('|'); return [ad, z]; }));
const srv = await sunucuBaslat(kok);
const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const p = await b.newPage(); await p.goto(`http://127.0.0.1:${srv.port}/render/kolaj.html`);
const yalniz = process.argv.slice(2);
const man = fs.existsSync(path.join(cik, 'parca.json')) ? JSON.parse(fs.readFileSync(path.join(cik, 'parca.json'), 'utf8')) : {};
for (const f of fs.readdirSync(ham).filter(f => f.endsWith('.png'))) {
  const ad = f.slice(0, -4); if (yalniz.length && !yalniz.includes(ad)) continue;
  const z = zeminler[ad] || 'yesil';
  const r = await p.evaluate(async (u, z) => {
    const im = new Image(); im.src = u; await im.decode(); const W = im.naturalWidth, H = im.naturalHeight;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, W, H), a = d.data;
    // zemin rengini kenarlardan ölç
    let br = 0, bg = 0, bb = 0, n = 0; for (let i = 0; i < W; i += 8) for (const y of [2, H - 3]) { const k = (y * W + i) * 4; br += a[k]; bg += a[k + 1]; bb += a[k + 2]; n++; }
    br /= n; bg /= n; bb /= n;
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let i = 0; i < W * H; i++) {
      const k = i * 4, R = a[k], G = a[k + 1], B = a[k + 2];
      // anahtar: yeşil zeminde G'nin R,B üstüne taşması; morda (R,B) ortalamasının G üstüne taşması
      const ex = z === 'mor' ? Math.min(R, B) - G : G - Math.max(R, B);
      const ref = z === 'mor' ? Math.min(br, bb) - bg : bg - Math.max(br, bb);
      let al = 1 - (ex - ref * .18) / (ref * .55); al = Math.max(0, Math.min(1, al));
      // yarı saydam pikselden zemin rengini çıkar (C = a·F + (1-a)·Z → F)
      if (al > 0 && al < 1) { const q = Math.max(al, .08); a[k] = Math.max(0, Math.min(255, (R - (1 - al) * br) / q)); a[k + 1] = Math.max(0, Math.min(255, (G - (1 - al) * bg) / q)); a[k + 2] = Math.max(0, Math.min(255, (B - (1 - al) * bb) / q)); }
      if (z === 'mor') { const r2 = a[k], b2 = a[k + 2], g2 = a[k + 1]; if (r2 > g2 && b2 > g2) { const m = Math.max(g2, Math.min(r2, b2) * .5 + g2 * .5); a[k] = Math.min(r2, Math.max(m, r2 - (Math.min(r2, b2) - g2) * .6)); a[k + 2] = Math.min(b2, Math.max(m, b2 - (Math.min(r2, b2) - g2) * .6)); } }
      else { const lim = Math.max(a[k], a[k + 2]); if (a[k + 1] > lim) a[k + 1] = lim; }
      a[k + 3] = Math.round(al * 255);
      if (al > .1) { const px = i % W, py = (i / W) | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
    }
    x.putImageData(d, 0, 0);
    x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(W - 1, x1 + 2); y1 = Math.min(H - 1, y1 + 2);
    const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, -x0, -y0);
    return { W, H, x: x0, y: y0, w: o.width, h: o.height, png: o.toDataURL('image/png') };
  }, `/render/parca/ham/${f}`, z);
  fs.writeFileSync(path.join(cik, ad + '.png'), Buffer.from(r.png.split(',')[1], 'base64'));
  delete r.png; man[ad] = r;
}
fs.writeFileSync(path.join(cik, 'parca.json'), JSON.stringify(man));
const liste = Object.keys(man).sort();
const sayfa = await p.evaluate(async liste => {
  const C = 8, w = 240, h = 200, c = document.createElement('canvas'); c.width = C * w; c.height = Math.ceil(liste.length / C) * (h + 20); const x = c.getContext('2d');
  for (let i = 0; i < liste.length; i++) { const X = (i % C) * w, Y = Math.floor(i / C) * (h + 20); for (let yy = 0; yy < h; yy += 16) for (let xx = 0; xx < w; xx += 16) { x.fillStyle = ((xx + yy) / 16) % 2 ? '#8aa' : '#9bb'; x.fillRect(X + xx, Y + yy, 16, 16); }
    const im = new Image(); im.src = '/render/parca/' + liste[i] + '.png'; await im.decode(); const s = Math.min((w - 10) / im.naturalWidth, (h - 10) / im.naturalHeight); x.drawImage(im, X + (w - im.naturalWidth * s) / 2, Y + (h - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s);
    x.fillStyle = '#fff'; x.fillRect(X, Y + h, w, 20); x.fillStyle = '#000'; x.font = '13px sans-serif'; x.fillText(liste[i], X + 4, Y + h + 15); }
  return c.toDataURL('image/jpeg', .85);
}, liste);
fs.writeFileSync(path.join(kok, 'cikti', 'parca-kontak.jpg'), Buffer.from(sayfa.split(',')[1], 'base64'));
console.log(liste.length, 'parça');
await b.close(); srv.kapat();
