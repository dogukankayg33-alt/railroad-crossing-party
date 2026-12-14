import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs';
const dosya = process.argv[2];
const srv = http.createServer((q, r) => { if (q.url === '/v.webm') { r.writeHead(200, {'content-type':'video/webm'}); r.end(fs.readFileSync(dosya)); } else { r.writeHead(200,{'content-type':'text/html'}); r.end('<video id=v src=/v.webm></video>'); } }).listen(8111);
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const p = await b.newPage(); await p.goto('http://127.0.0.1:8111/');
const sonuc = await p.evaluate(async () => {
  const v = document.getElementById('v');
  await new Promise(r => v.readyState >= 1 ? r() : v.onloadedmetadata = r);
  const buf = await (await fetch('/v.webm')).arrayBuffer();
  const a = await new OfflineAudioContext(2, 48000, 48000).decodeAudioData(buf);
  const d = a.getChannelData(0); let s = 0, pk = 0; for (const x of d) { s += x*x; pk = Math.max(pk, Math.abs(x)); }
  return { videoSure: v.duration, gen: v.videoWidth, yuk: v.videoHeight, sesSure: a.duration, rms: Math.sqrt(s/d.length), tepe: pk };
});
console.log(sonuc); await b.close(); srv.close();
