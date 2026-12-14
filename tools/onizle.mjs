// Bölüm JSON'undan kare ızgarası üretir: node tools/onizle.mjs ornek/deneme.json cikis.jpg [kare/parça=4] [kisa]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { sunucuBaslat } from './sunucu.mjs';
const kok = path.resolve(import.meta.dirname, '..');
const [epYol, cikis, adetS] = process.argv.slice(2); const adet = +(adetS || 4);
const ep = JSON.parse(fs.readFileSync(epYol, 'utf8')); if (process.argv.includes('kisa')) ep.kisa = true;
const srv = await sunucuBaslat(kok);
const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const p = await b.newPage(); const hata = []; p.on('pageerror', e => hata.push(e.message)); p.on('console', m => m.type() === 'error' && hata.push(m.text()));
await p.goto(`http://127.0.0.1:${srv.port}/render/kolaj.html`); await p.waitForFunction('window.HAZIR');
const info = await p.evaluate(e => window.bolumYukle(e), ep); console.log(JSON.stringify(info));
// parça başına eşit aralıklı kareler
const sonuc = await p.evaluate(async (adet, parcalar) => {
  let bas = 0; const kw = 480, kh = Math.round(480 * cv.height / cv.width), C = adet;
  const c = document.createElement('canvas'); c.width = C * kw; c.height = parcalar.length * (kh + 22); const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < parcalar.length; i++) { const d = parcalar[i].sure; for (let j = 0; j < C; j++) { const t = bas + d * (j + .5) / C; const u = window.kare(t); const im = new Image(); im.src = u; await im.decode(); x.drawImage(im, j * kw, i * (kh + 22), kw, kh); x.fillStyle = '#fff'; x.font = '15px sans-serif'; x.fillText(`${parcalar[i].tip} ${parcalar[i].bg} t=${(t - bas).toFixed(1)}`, j * kw + 4, i * (kh + 22) + kh + 16); } bas += d; }
  return c.toDataURL('image/jpeg', .85); }, adet, info.parcalar);
fs.writeFileSync(cikis, Buffer.from(sonuc.split(',')[1], 'base64'));
console.log('hatalar:', hata.length ? hata : 'yok'); await b.close(); srv.kapat();
