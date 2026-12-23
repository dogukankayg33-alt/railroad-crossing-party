// YouTube Data API v3: yenileme jetonuyla erişim jetonu al, videoyu resumable upload ile yükle.
import fs from 'node:fs';

async function erisimJetonu() {
  const { YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN } = process.env;
  if (!YT_CLIENT_ID || !YT_CLIENT_SECRET || !YT_REFRESH_TOKEN) throw new Error('YouTube bilgileri eksik (YT_CLIENT_ID / YT_CLIENT_SECRET / YT_REFRESH_TOKEN)');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: YT_CLIENT_ID, client_secret: YT_CLIENT_SECRET, refresh_token: YT_REFRESH_TOKEN, grant_type: 'refresh_token' })
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`YouTube jetonu alınamadı (${r.status}): ${j.error} ${j.error_description || ''}. Yenileme jetonu süresi dolmuş olabilir: tools/youtube-yetki.mjs ile yeniden alın.`);
  return j.access_token;
}

export const youtubeHazir = () => Boolean(process.env.YT_CLIENT_ID && process.env.YT_CLIENT_SECRET && process.env.YT_REFRESH_TOKEN);

export async function youtubeYukle(dosya, { baslik, aciklama, etiketler }, { kisa = false } = {}) {
  const jeton = await erisimJetonu();
  const boyut = fs.statSync(dosya).size;
  const gizlilik = ['public', 'unlisted', 'private'].includes(process.env.YT_GIZLILIK) ? process.env.YT_GIZLILIK : 'public';
  const meta = {
    snippet: { title: baslik, description: aciklama, tags: etiketler, categoryId: '1', defaultLanguage: 'en' },
    status: { privacyStatus: gizlilik, selfDeclaredMadeForKids: true, embeddable: true }
  };
  const bas = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${jeton}`,
      'content-type': 'application/json; charset=UTF-8',
      'x-upload-content-type': 'video/webm',
      'x-upload-content-length': String(boyut)
    },
    body: JSON.stringify(meta)
  });
  if (!bas.ok) throw new Error(`YouTube yükleme başlatılamadı (${bas.status}): ${await bas.text()}`);
  const adres = bas.headers.get('location');
  // 32 MB'lık parçalarla gönder (büyük dosyalar belleğe tamamen alınmaz; geçici hata olursa parça yeniden denenir)
  const PARCA = 32 * 1024 * 1024;
  const fd = fs.openSync(dosya, 'r');
  let j = {};
  try {
    for (let ofs = 0; ofs < boyut;) {
      const n = Math.min(PARCA, boyut - ofs);
      const buf = Buffer.alloc(n);
      fs.readSync(fd, buf, 0, n, ofs);
      let yuk;
      for (let deneme = 1; ; deneme++) {
        try {
          yuk = await fetch(adres, { method: 'PUT', headers: { 'content-length': String(n), 'content-range': `bytes ${ofs}-${ofs + n - 1}/${boyut}` }, body: buf });
          if (yuk.status < 500) break;
        } catch (e) { if (deneme >= 5) throw e; }
        if (deneme >= 5) break;
        await new Promise(r => setTimeout(r, 2000 * deneme));
      }
      if (yuk.status === 308) { const r = yuk.headers.get('range'); ofs = r ? +r.split('-')[1] + 1 : ofs + n; continue; }
      j = await yuk.json().catch(() => ({}));
      if (!yuk.ok) throw new Error(`YouTube yüklemesi başarısız (${yuk.status}): ${JSON.stringify(j).slice(0, 400)}`);
      ofs += n;
    }
  } finally { fs.closeSync(fd); }
  return { id: j.id, url: kisa ? `https://youtube.com/shorts/${j.id}` : `https://youtu.be/${j.id}`, gizlilik: j.status?.privacyStatus, istenen: gizlilik, jeton };
}

// Oynatma listeleri: izleyiciyi bir videodan ötekine taşır (oturum süresi). "youtube" yetkisi ister;
// eski jeton yalnız yükleme yetkiliyse sessizce atlanır ve not döner.
const LISTE_ON = {};
async function listeBul(ad, jeton) {
  if (LISTE_ON[ad]) return LISTE_ON[ad];
  const h = { authorization: `Bearer ${jeton}` };
  let tok = '';
  for (let s = 0; s < 5; s++) {
    const r = await fetch(`https://www.googleapis.com/youtube/v3/playlists?part=snippet&mine=true&maxResults=50${tok ? '&pageToken=' + tok : ''}`, { headers: h });
    const j = await r.json(); if (!r.ok) throw Object.assign(new Error(JSON.stringify(j.error || j).slice(0, 300)), { durum: r.status });
    const b = (j.items || []).find(x => x.snippet.title === ad); if (b) return LISTE_ON[ad] = b.id;
    if (!(tok = j.nextPageToken)) break;
  }
  const r = await fetch('https://www.googleapis.com/youtube/v3/playlists?part=snippet,status', { method: 'POST', headers: { ...h, 'content-type': 'application/json' }, body: JSON.stringify({ snippet: { title: ad, description: 'Wordless railroad crossing cartoons for kids — 踏切アニメ. New videos every day on Railroad Crossing Party!', defaultLanguage: 'en' }, status: { privacyStatus: 'public' } }) });
  const j = await r.json(); if (!r.ok) throw Object.assign(new Error(JSON.stringify(j.error || j).slice(0, 300)), { durum: r.status });
  return LISTE_ON[ad] = j.id;
}
export async function listelereEkle(videoId, adlar, jeton) {
  const notlar = [];
  for (const ad of adlar) {
    try {
      const id = await listeBul(ad, jeton);
      const r = await fetch('https://www.googleapis.com/youtube/v3/playlistItems?part=snippet', { method: 'POST', headers: { authorization: `Bearer ${jeton}`, 'content-type': 'application/json' }, body: JSON.stringify({ snippet: { playlistId: id, resourceId: { kind: 'youtube#video', videoId } } }) });
      if (!r.ok) throw Object.assign(new Error((await r.text()).slice(0, 300)), { durum: r.status });
    } catch (e) {
      if (e.durum === 403 || e.durum === 401) return ' oynatma listesine eklenmedi (yetki yalnız yükleme için; tools/youtube-yetki.mjs ile yeniden yetki verin).';
      notlar.push(`"${ad}" listesine eklenemedi: ${e.message.slice(0, 120)}`);
    }
  }
  return notlar.length ? ' ' + notlar.join(' ') : '';
}

// Özel küçük resim: kanal telefonla doğrulanmamışsa YouTube reddeder; o zaman sessizce atlanır.
export async function kapakYukle(videoId, jpgYolu, jeton) {
  const r = await fetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${videoId}&uploadType=media`, {
    method: 'POST', headers: { authorization: `Bearer ${jeton}`, 'content-type': 'image/jpeg' }, body: fs.readFileSync(jpgYolu)
  });
  if (!r.ok) return `küçük resim eklenemedi (${r.status}) — kanalı youtube.com/verify ile telefonla doğrulayın`;
  return null;
}
