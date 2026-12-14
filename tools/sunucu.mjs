// Depo kökünü yerelde sunan küçük statik sunucu (tuval kirlenmesin diye file:// yerine http).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webm': 'video/webm' };
export function sunucuBaslat(kok) {
  return new Promise(res => {
    const s = http.createServer((q, r) => {
      const yol = path.join(kok, decodeURIComponent(new URL(q.url, 'http://x').pathname));
      if (!yol.startsWith(kok) || !fs.existsSync(yol) || fs.statSync(yol).isDirectory()) { r.writeHead(404); r.end(); return; }
      r.writeHead(200, { 'content-type': TUR[path.extname(yol)] || 'application/octet-stream' });
      fs.createReadStream(yol).pipe(r);
    }).listen(0, '127.0.0.1', () => res({ port: s.address().port, kapat: () => s.close() }));
  });
}
