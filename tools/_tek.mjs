import puppeteer from 'puppeteer-core'; import fs from 'node:fs'; import path from 'node:path'; import { sunucuBaslat } from './sunucu.mjs';
const kok = path.resolve(import.meta.dirname, '..'); const [epYol, cikis, ...ts] = process.argv.slice(2);
const ep = JSON.parse(fs.readFileSync(epYol, 'utf8')); const srv = await sunucuBaslat(kok);
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const p = await b.newPage(); await p.goto(`http://127.0.0.1:${srv.port}/render/kolaj.html`); await p.waitForFunction('window.HAZIR');
await p.evaluate(e => window.bolumYukle(e), ep);
for (const t of ts) { const d = await p.evaluate(t => window.kare(+t), t); fs.writeFileSync(`${cikis}-${t}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
await b.close(); srv.kapat();
