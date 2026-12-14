// render/arkaplan/*.png → *.jpg (kalite .9) ve kontrol için kontak sayfası
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { sunucuBaslat } from './sunucu.mjs';
const kok = path.resolve(import.meta.dirname, '..'), dizin = path.join(kok, 'render', 'arkaplan');
const srv = await sunucuBaslat(kok);
const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const p = await b.newPage(); await p.goto(`http://127.0.0.1:${srv.port}/render/kolaj.html`);
const pngler = fs.readdirSync(dizin).filter(f => f.endsWith('.png'));
for (const f of pngler) {
  const d = await p.evaluate(async u => { const im = new Image(); im.src = u; await im.decode(); const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/jpeg', .9); }, `/render/arkaplan/${f}`);
  fs.writeFileSync(path.join(dizin, f.replace('.png', '.jpg')), Buffer.from(d.split(',')[1], 'base64'));
}
const tum = fs.readdirSync(dizin).filter(f => f.endsWith('.jpg')).sort();
const sayfa = await p.evaluate(async liste => { const C = 4, w = 480, h = 320, c = document.createElement('canvas'); c.width = C * w; c.height = Math.ceil(liste.length / C) * (h + 24); const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < liste.length; i++) { const im = new Image(); im.src = '/render/arkaplan/' + liste[i]; await im.decode(); const X = (i % C) * w, Y = Math.floor(i / C) * (h + 24); x.drawImage(im, X, Y, w, h); x.strokeStyle = 'rgba(255,0,255,.8)'; for (const f of [.5, .6, .7, .8]) { x.beginPath(); x.moveTo(X, Y + h * f); x.lineTo(X + w, Y + h * f); x.stroke(); } x.fillStyle = '#fff'; x.font = '16px sans-serif'; x.fillText(liste[i], X + 4, Y + h + 18); }
  return c.toDataURL('image/jpeg', .85); }, tum);
fs.writeFileSync(process.argv[2] || path.join(kok, 'cikti', 'kontak.jpg'), Buffer.from(sayfa.split(',')[1], 'base64'));
console.log(tum.length, 'jpg', fs.readdirSync(dizin).filter(f => f.endsWith('.jpg')).reduce((a, f) => a + fs.statSync(path.join(dizin, f)).size, 0) / 1e6, 'MB');
await b.close(); srv.kapat();
