// ses/*.mp3 → süre, tepe, 0.25 sn'lik RMS zarfı (dB) — örnek bölümlerini seçmek için
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { sunucuBaslat } from './sunucu.mjs';
const kok = path.resolve(import.meta.dirname, '..');
const srv = await sunucuBaslat(kok);
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const p = await b.newPage(); await p.goto(`http://127.0.0.1:${srv.port}/render/kolaj.html`);
const adim = +(process.env.ADIM || .25);
for (const f of fs.readdirSync(path.join(kok, 'ses')).filter(f => f.endsWith('.mp3')).filter(f => !process.argv[2] || f.startsWith(process.argv[2]))) {
  const r = await p.evaluate(async (u, adim) => {
    const ab = await (await fetch(u)).arrayBuffer(); const ac = new OfflineAudioContext(2, 1, 48000); const bf = await ac.decodeAudioData(ab);
    const d = bf.getChannelData(0), n = Math.floor(bf.sampleRate * adim); let pk = 0; const z = [];
    for (let i = 0; i < d.length; i += n) { let s = 0; for (let j = i; j < Math.min(d.length, i + n); j++) { s += d[j] * d[j]; pk = Math.max(pk, Math.abs(d[j])); } z.push(Math.round(10 * Math.log10(s / n + 1e-12))); }
    return { dur: bf.duration.toFixed(2), kanal: bf.numberOfChannels, pk: pk.toFixed(2), z: z.map(x => Math.max(-60, x)).join(' ') };
  }, '/ses/' + f, adim);
  console.log(f.padEnd(24), r.dur + 's', 'ch' + r.kanal, 'pk' + r.pk, '|', r.z);
}
await b.close(); srv.kapat();
