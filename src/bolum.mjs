// Günün bölüm planını doğrular/onarır ve motorun anlayacağı biçime çevirir.
// Claude'un ya da yedek motorun çıktısı buradan geçer.
import { KARAKTER_IDLERI, ARKAPLAN_IDLERI, TIP_IDLERI, uyumluArkaplan } from './katalog.mjs';

// dikey ekranda iyi duran (tek karakter odaklı) tipler
export const SHORT_TIPLER = ['kosu', 'muz', 'kovala', 'domino', 'trambolin', 'delik', 'sayim', 'yuruyus', 'tren'];

const metin = (s, n) => String(s ?? '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const ozet = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

function parcaOnar(p, i, tohum, hedef, yedekKadro) {
  const tip = TIP_IDLERI.includes(p?.tip) ? p.tip : TIP_IDLERI[(tohum + i) % TIP_IDLERI.length];
  const izin = uyumluArkaplan(tip);
  const arkaplan = izin.includes(p?.arkaplan) ? p.arkaplan : izin[(tohum + i * 7) % izin.length];
  let kadro = [...new Set((p?.kadro || []).filter(k => KARAKTER_IDLERI.includes(k)))].slice(0, 8);
  if (kadro.length < 3) kadro = [...new Set([...kadro, ...yedekKadro])].slice(0, 4);
  return { tip, arkaplan, kadro, hedef, seed: (tohum + i * 1013) % 1e9 };
}

// ham: { baslik_jp, baslik_en, aciklama, etiketler, ozet, bolumler:[{tip,arkaplan,kadro}], shortlar:[{baslik_en,tip,arkaplan,kadro}] }
export function onar(ham, { parcaSayisi = 8, uzunDakika = 12, tarih = new Date().toISOString().slice(0, 10) } = {}) {
  const b = ham && typeof ham === 'object' ? ham : {};
  const tohum = ozet(tarih + (b.baslik_en || ''));
  const yedekKadro = KARAKTER_IDLERI.slice(tohum % 10, tohum % 10 + 4);
  const hedef = Math.round(uzunDakika * 60 / parcaSayisi);
  let bolumler = (Array.isArray(b.bolumler) ? b.bolumler : []).slice(0, parcaSayisi);
  while (bolumler.length < parcaSayisi) bolumler.push({});
  let parcalar = bolumler.map((p, i) => parcaOnar(p, i, tohum, hedef, yedekKadro));
  // açılış kancası: ilk parça kosu ya da sayim olsun
  const kanca = parcalar.findIndex(p => ['kosu', 'kovala', 'muz', 'sayim'].includes(p.tip));
  if (kanca > 0) parcalar = [parcalar[kanca], ...parcalar.filter((_, i) => i !== kanca)];
  const shortHam = (Array.isArray(b.shortlar) && b.shortlar.length ? b.shortlar : [bolumler[0]]).slice(0, 2);
  const shortlar = shortHam.map((s, i) => ({
    baslik_en: metin(s?.baslik_en, 70) || metin(b.baslik_en, 70) || 'Railroad Crossing Surprise',
    ep: { kisa: true, parcalar: [parcaOnar(SHORT_TIPLER.includes(s?.tip) ? s : { ...s, tip: SHORT_TIPLER[i % 2], arkaplan: null }, 50 + i, tohum, 52, yedekKadro)] }
  }));
  return {
    baslik_jp: metin(b.baslik_jp, 40) || '踏切カンカン大集合',
    baslik_en: metin(b.baslik_en, 70) || 'Railroad Crossing Party',
    aciklama: metin(b.aciklama, 600),
    etiketler: [...new Set((b.etiketler || []).map(t => metin(t, 30)).filter(Boolean))].slice(0, 12),
    ozet: metin(b.ozet, 200),
    uzun: { kisa: false, parcalar },
    shortlar
  };
}

const KANAL = 'Railroad Crossing Party';
const ABONE = '🎉 New videos every day on ' + KANAL + ' — subscribe and join the party!';
// Etiketler öncelik sırasıyla: YouTube ~500 karakterden sonrasını reddeder, en çok aranan terimler başta.
const CEKIRDEK_ETIKET = ['railroad crossing', '踏切アニメ', 'fumikiri', 'railroad crossing animation', 'railroad crossing cartoon', '踏切', 'railroad crossing party', 'カンカン'];
const GENIS_ETIKET = ['train cartoon for kids', 'trains for kids', 'funny trains', 'level crossing', 'train crossing', 'ふみきり', '電車 アニメ', 'perlintasan kereta api', 'kartun kereta api', 'paso a nivel', 'passagem de nível', 'road signs for kids', 'kids cartoon'];
export function etiketKirp(list) {
  let n = 0;
  return [...new Set(list.map(t => String(t).trim()).filter(Boolean))].filter(t => (n += t.length + (t.includes(' ') ? 3 : 1)) <= 450);
}
const etiketler = (ep, ...ozel) => etiketKirp([...CEKIRDEK_ETIKET, ...ozel, ...(ep.etiketler || []).slice(0, 6), ...GENIS_ETIKET]);
const hashtag = t => '#' + String(t).normalize('NFKC').replace(/[^\p{L}\p{N}]/gu, '');
// Açıklamadaki İLK 3 hashtag başlığın üstünde görünür: en çok aranan üçü başta.
// Toplam 8'i geçmez (çok hashtag spam sayılır; 15+ olunca YouTube hepsini yok sayar).
function hashtagSatiri(ilk, ep) {
  const gunluk = (ep.etiketler || []).slice(0, 2).map(hashtag).filter(h => h.length > 3 && h.length <= 30);
  return [...new Set([...ilk, ...gunluk, '#RailroadCrossingParty', '#踏切', '#trainsforkids'])].slice(0, 8).join(' ');
}
// Sözsüz video: başka dillerde arayan izleyicilere de ulaşsın (bu türün büyük kitlesi JP / ID / LATAM).
const COK_DILLI = '🚃 Railroad crossing animation for kids · 踏切アニメ カンカン · Kartun perlintasan kereta api · Dibujos animados de paso a nivel · Desenho de passagem de nível';
const SOZSUZ = 'No words, just sounds — fun for kids who speak any language. 🔔';

const jpTemiz = s => String(s || '').replace(/^[【\[]?踏切アニメ[】\]]?\s*/, '').trim();
export function uzunMeta(ep) {
  let baslik = `【踏切アニメ】${jpTemiz(ep.baslik_jp)} 🚦 ${ep.baslik_en} | Railroad Crossing Animation`;
  if (baslik.length > 100) baslik = `【踏切アニメ】${jpTemiz(ep.baslik_jp)} 🚦 ${ep.baslik_en}`.slice(0, 100);
  const aciklama = [
    ep.aciklama, '',
    'Railroad crossing friends flash, ring and transform while the trains go by! 🚦🚃',
    '踏切カンカンたちが光って、鳴って、変身します！', SOZSUZ, '', COK_DILLI, '', ABONE, '',
    hashtagSatiri(['#railroadcrossing', '#踏切アニメ', '#fumikiri'], ep)
  ].join('\n').trim();
  return { baslik, aciklama, etiketler: etiketler(ep, 'railroad crossing compilation') };
}

// 30+ dk derleme: TV'de izleyen çocuklar için izlenme süresi (YouTube İş Ortağı şartı 4.000 saat)
export function derlemeMeta(d) {
  const dk = Math.round(d.dakika);
  let baslik = `【踏切アニメ総集編】${d.adlar.length}話 ${dk}分 🚦 Railroad Crossing Stories Collection | ${d.vurgu}`;
  if (baslik.length > 100) baslik = `【踏切アニメ総集編】${dk}分 🚦 Railroad Crossing Stories Collection`.slice(0, 100);
  const aciklama = [
    `${d.adlar.length} wordless railroad crossing stories in one ${dk}-minute collection — funny alarm sounds, slips, splashes, surprises and big finales! 🚦🚃`,
    '踏切カンカンたちのお話を一気に見られる総集編！', SOZSUZ, '', COK_DILLI, '', ABONE, '',
    hashtagSatiri(['#railroadcrossing', '#踏切アニメ', '#fumikiri'], { etiketler: ['railroad crossing compilation'] })
  ].join('\n');
  return { baslik, aciklama, etiketler: etiketKirp([...CEKIRDEK_ETIKET, 'railroad crossing compilation', '踏切 総集編', 'fumikiri collection', 'railroad crossing sounds', '踏切 音', ...GENIS_ETIKET]) };
}

// YouTube bölümleri (chapters): ilk satır 0:00, en az 3 bölüm, her biri ≥10 sn. Açıklamada hashtag satırının üstüne eklenir.
const zaman = s => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, n = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${n}` : `${m}:${n}` };
export function bolumIsaretleri(meta, parcalar, sureler, adlar) {
  const baslar = []; let t = 0, yeni = true;
  parcalar.forEach((p, i) => { if (yeni) baslar.push(t); yeni = p.olay === 'final'; t += sureler[i] || 0 });
  if (baslar.length < 3 || baslar.length !== adlar.length) return meta;
  if (baslar.some((b, i) => (baslar[i + 1] ?? t) - b < 10)) return meta;
  const satir = baslar.map((b, i) => `${zaman(b)} ${adlar[i]}`);
  const L = meta.aciklama.split('\n'); L.splice(L.length - 1, 0, '📖 Stories:', ...satir, '');
  return { ...meta, aciklama: L.join('\n').slice(0, 4900) };
}

export function hikayeMeta(h, ep) {
  const jp = jpTemiz(h.ad_jp) ? `【踏切アニメ】${jpTemiz(h.ad_jp)} 🚦 ` : '【踏切アニメ】';
  let baslik = `${jp}${h.ad}`;
  if (baslik.length > 100) baslik = baslik.slice(0, 100);
  const aciklama = [
    `${h.ad} — a wordless railroad crossing story for kids. 🚦🚃`, SOZSUZ,
    `Watch more stories in today's full episode: ${ep.baslik_en}`, '', COK_DILLI, '', ABONE, '',
    hashtagSatiri(['#railroadcrossing', '#踏切アニメ', '#kidscartoon'], ep)
  ].join('\n');
  return { baslik, aciklama, etiketler: etiketler(ep, 'railroad crossing story') };
}

export function shortMeta(s, ep) {
  let baslik = `${s.baslik_en} 🚦 #shorts #踏切`;
  if (baslik.length > 100) baslik = baslik.slice(0, 100);
  const aciklama = [
    `${s.baslik_en} — full episode on the channel: ${ep.baslik_en}`, SOZSUZ, '', ABONE, '',
    hashtagSatiri(['#shorts', '#railroadcrossing', '#踏切アニメ', '#fumikiri'], ep)
  ].join('\n');
  return { baslik, aciklama, etiketler: etiketler(ep, 'shorts', 'railroad crossing shorts') };
}
