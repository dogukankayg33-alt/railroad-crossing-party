// Bir kez çalıştırılır: tarayıcıda Google hesabınızla izin verirsiniz, YT_REFRESH_TOKEN ekrana yazılır.
// Kullanım:  YT_CLIENT_ID=... YT_CLIENT_SECRET=... node tools/youtube-yetki.mjs   (ya da .env dosyasına yazın)
import http from 'node:http';
import fs from 'node:fs';
import crypto from 'node:crypto';

if (fs.existsSync('.env')) {
  for (const s of fs.readFileSync('.env', 'utf8').split(/\r?\n/)) {
    const m = s.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const { YT_CLIENT_ID: id, YT_CLIENT_SECRET: sir } = process.env;
if (!id || !sir) { console.error('Önce YT_CLIENT_ID ve YT_CLIENT_SECRET tanımlayın (.env ya da ortam değişkeni).'); process.exit(1); }

const PORT = 53682;
const donus = `http://127.0.0.1:${PORT}`;
const durum = crypto.randomBytes(12).toString('hex');
const url = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
  client_id: id, redirect_uri: donus, response_type: 'code', access_type: 'offline', prompt: 'consent',
  scope: 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube', state: durum
});

http.createServer(async (req, res) => {
  const q = new URL(req.url, donus).searchParams;
  if (!q.get('code')) { res.end('Bekleniyor…'); return; }
  if (q.get('state') !== durum) { res.end('Durum uyuşmadı.'); return; }
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ code: q.get('code'), client_id: id, client_secret: sir, redirect_uri: donus, grant_type: 'authorization_code' })
  });
  const j = await r.json();
  if (!j.refresh_token) { res.end('Yenileme jetonu gelmedi: ' + JSON.stringify(j)); console.error(j); process.exit(1); }
  // Jeton ekrana yazılmaz; doğrudan .env'deki YT_REFRESH_TOKEN satırına kaydedilir.
  let env = fs.existsSync('.env') ? fs.readFileSync('.env', 'utf8') : '';
  if (/^YT_REFRESH_TOKEN=.*$/m.test(env)) env = env.replace(/^YT_REFRESH_TOKEN=.*$/m, 'YT_REFRESH_TOKEN=' + j.refresh_token);
  else env += (env.endsWith('\n') || !env ? '' : '\n') + 'YT_REFRESH_TOKEN=' + j.refresh_token + '\n';
  fs.writeFileSync('.env', env);
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end('<h2>Tamam! İzin alındı, bu sekmeyi kapatabilirsiniz.</h2>');
  console.log('\nYT_REFRESH_TOKEN .env dosyasına kaydedildi (GitHub secret için oradan kopyalayın, kimseyle paylaşmayın).\n');
  process.exit(0);
}).listen(PORT, '127.0.0.1', () => {
  console.log('Bu adresi tarayıcıda açın ve kanalın bağlı olduğu Google hesabıyla izin verin:\n\n' + url + '\n');
});
