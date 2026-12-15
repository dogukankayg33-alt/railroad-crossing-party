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
const SABIT_ETIKET = ['railroad crossing party', 'railroad crossing', 'railroad crossing cartoon', 'funny trains', 'traffic light cartoon', 'road signs for kids', 'railroad crossing animation', 'fumikiri', '踏切', '踏切アニメ', 'ふみきり', 'カンカン', 'train', 'trains for kids', 'level crossing'];
function etiketKirp(list) { let n = 0; return [...new Set(list)].filter(t => (n += t.length + 3) < 480); }

const jpTemiz = s => String(s || '').replace(/^[【\[]?踏切アニメ[】\]]?\s*/, '').trim();
export function uzunMeta(ep) {
  let baslik = `【踏切アニメ】${jpTemiz(ep.baslik_jp)} 🚦 ${ep.baslik_en} | Railroad Crossing Animation`;
  if (baslik.length > 100) baslik = `【踏切アニメ】${jpTemiz(ep.baslik_jp)} 🚦 ${ep.baslik_en}`.slice(0, 100);
  const aciklama = [
    ep.aciklama, '',
    'Railroad crossing friends flash, ring and transform while the trains go by! 🚦🚃',
    '踏切カンカンたちが光って、鳴って、変身します！', '', ABONE, '',
    '#RailroadCrossingParty #踏切アニメ #railroadcrossing #fumikiri #踏切 #train #kidsvideo'
  ].join('\n').trim();
  return { baslik, aciklama, etiketler: etiketKirp([...ep.etiketler, ...SABIT_ETIKET]) };
}

export function hikayeMeta(h, ep) {
  const jp = jpTemiz(h.ad_jp) ? `【踏切アニメ】${jpTemiz(h.ad_jp)} 🚦 ` : '【踏切アニメ】';
  let baslik = `${jp}${h.ad}`;
  if (baslik.length > 100) baslik = baslik.slice(0, 100);
  const aciklama = [
    `${h.ad} — a wordless railroad crossing story for kids. 🚦🚃`,
    `Watch more stories in today's full episode: ${ep.baslik_en}`, '', ABONE, '',
    '#RailroadCrossingParty #踏切アニメ #railroadcrossing #fumikiri #踏切 #kidscartoon'
  ].join('\n');
  return { baslik, aciklama, etiketler: etiketKirp([...ep.etiketler, ...SABIT_ETIKET, 'railroad crossing story']) };
}

export function shortMeta(s, ep) {
  let baslik = `${s.baslik_en} 🚦 #shorts #踏切`;
  if (baslik.length > 100) baslik = baslik.slice(0, 100);
  const aciklama = [`${s.baslik_en} — full episode on the channel: ${ep.baslik_en}`, '', ABONE, '', '#shorts #RailroadCrossingParty #railroadcrossing #踏切アニメ #fumikiri'].join('\n');
  return { baslik, aciklama, etiketler: etiketKirp([...ep.etiketler, ...SABIT_ETIKET, 'shorts']) };
}
