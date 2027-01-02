// Günlük akış: plan yaz → uzun video + Shorts üret → YouTube'a yükle → geçmişe kaydet.
// --derleme [dk]: yayınlanmış hikâyelerden 30+ dk'lık "総集編" derleme (yeni motorla yeniden çizilir)
// Bayraklar: --yukleme-yok  --yedek-hikaye  --bolum plan.json  --short-yok  --hikaye-yok  --dakika N
// İki adımlı kullanım (masaüstü uygulaması): --hazirla → cikti/paketler/<ad>.json ; onaydan sonra --yayinla <paket.json>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';
import { claudeHikaye } from './hikaye.mjs';
import { gununIlhami, mevsimNotu } from './ilham.mjs';
import { yedekKurgu, kurguOnar, SES_HIKAYELERI } from './kurgu.mjs';
import { uzunMeta, shortMeta, hikayeMeta, derlemeMeta, bolumIsaretleri } from './bolum.mjs';
import { videoyaDok } from './render.mjs';
import { youtubeYukle, youtubeHazir, kapakYukle, listelereEkle } from './youtube.mjs';
import { telegram } from './telegram.mjs';
import { ucPlanClaude, ucOnar, ucYedek, ucMeta, ucUzunMeta } from './uc-plan.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// basit .env yükleyici (yerel çalıştırma için; GitHub'da secrets kullanılır)
const envYolu = path.join(kok, '.env');
if (fs.existsSync(envYolu)) {
  for (const satir of fs.readFileSync(envYolu, 'utf8').split(/\r?\n/)) {
    const m = satir.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const arg = process.argv.slice(2);
const bayrak = b => arg.includes(b);
const deger = b => { const i = arg.indexOf(b); return i >= 0 ? arg[i + 1] : null; };

// 2026-12-27: kanalda 20 dk'lık videolar az, 2-5 dk'lıklar çok izleniyor → varsayılan: uzun video yok, her hikâye ayrı 16:9 video.
// Eski davranış (uzun derleme + 1 hikâye) için --uzun veya UZUN_VIDEO=1.
const uzunVar = bayrak('--uzun') || process.env.UZUN_VIDEO === '1';
const uzunDakika = +(deger('--dakika') || process.env.UZUN_DAKIKA || 18);
const hikayeSayisi = uzunVar ? Math.max(2, Math.round(uzunDakika * 60 / 150)) : Math.max(1, +(process.env.HIKAYE_SAYISI || 3));
const shortSayisi = bayrak('--short-yok') ? 0 : +(process.env.SHORT_SAYISI || (uzunVar ? 1 : hikayeSayisi)); // uzun yokken her hikâyeye bir Short (keşif)
const hikayeVideoSayisi = bayrak('--hikaye-yok') ? 0 : +(process.env.HIKAYE_VIDEO_SAYISI || (uzunVar ? 1 : hikayeSayisi)); // her biri 2-5 dk'lık ayrı hikâye videosu

// 2027-01-01: referans @fumikirizone incelemesi → varsayılan günlük set 3D dikey Shorts (20–35 sn). Eski 2D hikâye seti: --klasik / KLASIK=1.
const ucMod = !bayrak('--klasik') && !bayrak('--derleme') && process.env.KLASIK !== '1';
const ucSayisi = Math.max(0, +(deger('--adet') ?? process.env.UC_SAYISI ?? 2));
const ucBolumSayisi = Math.max(0, +(deger('--uzun-adet') ?? process.env.UC_UZUN ?? 2)); // 2027-01-02: günde 2 Short + 2 uzun (~3 dk) bölüm

const gecmisYolu = path.join(kok, 'data', 'gecmis.json');
const gecmis = fs.existsSync(gecmisYolu) ? JSON.parse(fs.readFileSync(gecmisYolu, 'utf8')) : [];
const bugun = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date()); // YYYY-AA-GG
const cikti = path.join(kok, 'cikti');
fs.mkdirSync(cikti, { recursive: true });

const ilham = ucMod ? { etiket: [], ilhamlar: [] } : gununIlhami(gecmis, bugun, hikayeSayisi);
async function planAl() {
  console.log('Günün fikirleri: ' + ilham.etiket.join(' | '));
  if (deger('--bolum')) return { ham: JSON.parse(fs.readFileSync(deger('--bolum'), 'utf8')), kaynak: 'dosya' };
  if (bayrak('--yedek-hikaye')) return { ham: yedekKurgu(Date.now(), gecmis, hikayeSayisi), kaynak: 'yedek' };
  try {
    console.log('Claude günün planını yazıyor…');
    return { ham: await claudeHikaye(gecmis, hikayeSayisi, ilham, mevsimNotu(bugun)), kaynak: 'claude' };
  } catch (e) {
    const neden = e instanceof Anthropic.APIError ? `API ${e.status}: ${e.message}` : e.message;
    console.warn('Claude kullanılamadı, yedek plana geçiliyor →', neden);
    await telegram(`⚠️ Railroad Crossing Party: Claude planı alınamadı, yedek plan kullanıldı.\n${neden}`);
    return { ham: yedekKurgu(Date.now(), gecmis, hikayeSayisi), kaynak: 'yedek' };
  }
}

const LISTELER = {
  uzun: 'Railroad Crossing Party – Full Episodes 踏切アニメ', hikaye: 'Railroad Crossing Stories 踏切アニメ',
  short: 'Railroad Crossing Shorts 踏切', derleme: 'Railroad Crossing Collections 総集編', ses: 'Railroad Crossing Alarm Sounds 踏切の音'
};
async function yukle(dosya, meta, kisa, kapak, listeler = []) {
  const s = await youtubeYukle(dosya, meta, { kisa });
  let not = '';
  if (kapak) not = (await kapakYukle(s.id, kapak, s.jeton).catch(e => 'küçük resim eklenemedi: ' + e.message)) || '';
  if (listeler.length) not += await listelereEkle(s.id, listeler, s.jeton).catch(e => ' oynatma listesi: ' + e.message);
  if (s.gizlilik !== s.istenen) not += ` YouTube videoyu "${s.gizlilik}" yaptı (istenen ${s.istenen}); API projesi denetimden geçene kadar yüklemeler gizli kalır.`;
  console.log(`  yüklendi: ${s.url} [${s.gizlilik}] ${not}`);
  return { ...s, not };
}

// Planı yazar, videoları üretir ve yayınlanmaya hazır paketi diske kaydeder. Hiçbir şey yüklemez.
// Bu bilgisayardaki plan dosyalarından (yayınlanmış ya da yarıda kalmış) hikâyeleri toplar (final sahnesi hikâyeyi bitirir).
function derlemeKur(hedefDk) {
  const planlar = fs.readdirSync(cikti).filter(f => /^\d{4}-\d{2}-\d{2}-[a-z0-9]+\.json$/.test(f)).sort(); // en eski önce: derleme yeni yüklenenleri tekrar etmesin
  const hikayeler = [], gorulen = new Set();
  for (const f of planlar) {
    let ep; try { ep = JSON.parse(fs.readFileSync(path.join(cikti, f), 'utf8')).ep } catch { continue }
    if (!ep?.uzun?.parcalar?.some(p => p.olay)) continue;
    let cur = [], k = 0;
    for (const p of ep.uzun.parcalar) { cur.push(p); if (p.olay === 'final') { const ad = ep.hikayeAdlari?.[k] || 'A Railroad Crossing Story'; if (!gorulen.has(ad)) { gorulen.add(ad); hikayeler.push({ ad, tur: ep.turler?.[k], parcalar: cur }) } cur = []; k++ } }
  }
  if (hikayeler.length < 3) throw new Error('Derleme için yeterli yayınlanmış hikâye yok (en az 3 gerekir).');
  // ses hikâyeleri öne (kanalın tutan türü), sonra karışık; ~13 sn/sahne ile hedef süreye kadar
  const sirali = [...hikayeler.filter(h => SES_HIKAYELERI.includes(h.tur)), ...hikayeler.filter(h => !SES_HIKAYELERI.includes(h.tur))];
  const sec = []; let sn = 0;
  for (const h of sirali) { if (sn >= hedefDk * 60) break; sec.push(h); sn += h.parcalar.length * 13 }
  return { adlar: sec.map(h => h.ad), turler: sec.map(h => h.tur).filter(Boolean), ep: { kisa: false, parcalar: sec.flatMap(h => h.parcalar.map(p => ({ ...p }))) }, dakika: sn / 60, vurgu: sec[0].ad };
}

async function ucHazirla() {
  console.log('[asama] plan');
  let ham, kaynak;
  if (deger('--bolum')) { ham = JSON.parse(fs.readFileSync(deger('--bolum'), 'utf8')); if (ham.ham) ham = ham.ham; kaynak = 'dosya' } // cikti/<ad>.json ({ham, plan}) da kabul
  else if (bayrak('--yedek-hikaye')) { ham = ucYedek(Date.now() % 1e9, ucSayisi, gecmis, ucBolumSayisi); kaynak = 'yedek' }
  else try { console.log('Claude günün 3D planını yazıyor…'); ham = await ucPlanClaude(gecmis, ucSayisi, mevsimNotu(bugun), ucBolumSayisi); kaynak = 'claude' }
  catch (e) { const neden = e instanceof Anthropic.APIError ? `API ${e.status}: ${e.message}` : e.message; console.warn('Claude kullanılamadı, yedek plana geçiliyor →', neden); await telegram(`⚠️ Railroad Crossing Party: Claude planı alınamadı, yedek plan kullanıldı.\n${neden}`); ham = ucYedek(Date.now() % 1e9, ucSayisi, gecmis, ucBolumSayisi); kaynak = 'yedek' }
  const plan = ucOnar(ham, { adet: ucSayisi, bolum: ucBolumSayisi, tarih: bugun, gecmis });
  console.log(`Plan (${kaynak}): ` + [...plan.bolumler.map(b => `[uzun] ${b.baslik_en}: ${b.sahneler.map(x => x.kalip).join('→')}`), ...plan.shortlar.map(s => `[${s.kalip}] ${s.baslik_en}`)].join(' | '));
  const ad = `${bugun}-${Date.now().toString(36)}`;
  fs.writeFileSync(path.join(cikti, `${ad}.json`), JSON.stringify({ ham, plan }, null, 2));
  const uzunlar = plan.bolumler.map((b, i) => ({ tur: 'hikaye', ek: `uzun${i + 1}`, ep: { uc: true, kisa: false, parcalar: b.sahneler.map(x => ({ kalip: x.kalip, seed: x.seed, arkaplan: x.arkaplan, kadro: x.kadro })) }, meta: ucUzunMeta(b, plan.etiketler), kapakli: true, adlar: b.sahneler.map(x => x.ad_en), isaretParca: [{ olay: 'kanca' }, ...b.sahneler.map(() => ({ olay: 'final' }))] }));
  const isler = [...uzunlar, ...plan.shortlar.map((s, i) => ({ tur: 'short', ek: `uc${i + 1}`, ep: { uc: true, kisa: true, parcalar: [{ kalip: s.kalip, seed: s.seed, arkaplan: s.arkaplan, kadro: s.kadro }] }, meta: ucMeta(s, plan.etiketler), kapakli: false }))];
  const ilk = plan.bolumler[0] || plan.shortlar[0];
  return uret(ad, isler, { tarih: bugun, title: ilk.baslik_en, baslik_jp: ilk.baslik_jp, premise: plan.shortlar.map(s => s.fikir).join(' / '), turler: plan.shortlar.map(s => 'uc-' + s.kalip), hikayeler: [...plan.bolumler.map(b => b.baslik_en), ...plan.shortlar.map(s => s.baslik_en)], kaynak, format: 'uc3d', uclar: plan.shortlar.map(s => ({ kalip: s.kalip, fikir: s.fikir, arkaplan: s.arkaplan })), bolumler: plan.bolumler.map(b => ({ baslik: b.baslik_en, fikir: b.fikir, kahraman: b.kahraman.govde + '/' + b.kahraman.bas, kalipler: b.sahneler.map(x => x.kalip) })) });
}

async function hazirla() {
  if (bayrak('--derleme')) return derlemeHazirla(+(deger('--derleme')) || 30);
  if (ucMod) return ucHazirla();
  console.log('[asama] plan');
  const { ham, kaynak } = await planAl();
  let ep;
  try { ep = kurguOnar(ham, { hikayeSayisi, tarih: bugun, hepsi: !uzunVar }); }
  catch (e) { console.warn('Kurgu onarılamadı, yedek kurgu →', e.message); ep = kurguOnar(yedekKurgu(Date.now(), gecmis, hikayeSayisi), { hikayeSayisi, tarih: bugun, hepsi: !uzunVar }); }
  console.log(`Plan (${kaynak}): ${ep.baslik_jp} / ${ep.baslik_en} — ${(ep.hikayeAdlari || []).join(' | ')} — ${ep.uzun.parcalar.length} sahne`);
  const ad = `${bugun}-${Date.now().toString(36)}`;
  fs.writeFileSync(path.join(cikti, `${ad}.json`), JSON.stringify({ ham, ep }, null, 2));

  const isler = [
    ...(uzunVar ? [{ tur: 'uzun', ek: 'uzun', ep: ep.uzun, meta: uzunMeta(ep), kapakli: true, adlar: ep.hikayeAdlari, ses: (ep.turler || []).some(t => SES_HIKAYELERI.includes(t)) }] : []),
    ...(ep.hikayeVideolari || []).slice(0, hikayeVideoSayisi).map((h, i) => ({ tur: 'hikaye', hikaye: h.idx, ek: `hikaye${i + 1}`, ep: { ...h.ep, kanca: true }, meta: hikayeMeta(h, ep), kapakli: true, ses: SES_HIKAYELERI.includes(h.tur) })),
    ...ep.shortlar.slice(0, shortSayisi).map((x, i) => ({ tur: 'short', hikaye: x.hikaye, ek: `short${i + 1}`, ep: x.ep, meta: shortMeta(x, ep), kapakli: false }))
  ];
  return uret(ad, isler, { tarih: bugun, title: ep.baslik_en, baslik_jp: ep.baslik_jp, premise: ep.ozet, turler: ep.turler, hikayeler: ep.hikayeAdlari, kaynak, ilhamlar: kaynak === 'claude' ? ilham.ilhamlar : [] });
}

async function derlemeHazirla(hedefDk) {
  console.log('[asama] plan');
  const d = derlemeKur(hedefDk);
  console.log(`Derleme: ${d.adlar.length} hikâye, ~${d.dakika.toFixed(0)} dk — ${d.adlar.join(' | ')}`);
  const ad = `${bugun}-derleme-${Date.now().toString(36)}`;
  fs.writeFileSync(path.join(cikti, `${ad}.json`), JSON.stringify({ derleme: d }, null, 2));
  return uret(ad, [{ tur: 'derleme', ek: 'derleme', ep: d.ep, meta: derlemeMeta(d), kapakli: true, adlar: d.adlar, ses: d.turler.some(t => SES_HIKAYELERI.includes(t)) }],
    { tarih: bugun, title: 'Collection: ' + d.adlar.slice(0, 3).join(' · '), baslik_jp: '踏切アニメ総集編', premise: 'derleme', turler: [], hikayeler: d.adlar, kaynak: 'derleme', derleme: true });
}

async function uret(ad, isler, kayit) {
  const videolar = [];
  for (const v of isler) {
    console.log(`[asama] ${v.tur}`);
    console.log(`Üretiliyor: ${v.meta.baslik}`);
    const dosya = `${ad}-${v.ek}.webm`, kapak = v.kapakli ? `${ad}-${v.ek}.jpg` : null;
    const u = await videoyaDok(v.ep, path.join(cikti, dosya), kapak ? { kapakYolu: path.join(cikti, kapak) } : {});
    console.log(`  hazır: ${dosya} (${(u.sure / 60).toFixed(1)} dk, ${(u.bayt / 1e6).toFixed(0)} MB)`);
    const meta = v.adlar ? bolumIsaretleri(v.meta, v.isaretParca || v.ep.parcalar, u.parcalar.map(p => p.sure), v.adlar) : v.meta;
    videolar.push({ tur: v.tur, hikaye: v.hikaye, dosya, kapak, sure: u.sure, bayt: u.bayt, meta, secili: true, listeler: [LISTELER[v.tur], ...(v.ses ? [LISTELER.ses] : [])].filter(Boolean) });
  }
  const paket = {
    ad, tarih: bugun, durum: 'onay-bekliyor', olusturma: new Date().toISOString(), videolar,
    kayit: { ...kayit, dakika: +(videolar[0].sure / 60).toFixed(1) }
  };
  const yol = path.join(cikti, 'paketler', `${ad}.json`);
  paketYaz(yol, paket);
  console.log(`[paket] ${ad}`);
  return yol;
}

function paketYaz(yol, p) {
  fs.mkdirSync(path.dirname(yol), { recursive: true });
  fs.writeFileSync(yol + '.tmp', JSON.stringify(p, null, 2)); fs.renameSync(yol + '.tmp', yol);
}

// Paketteki seçili videoları yükler. Her yüklemeden sonra kaydeder: yarıda kalırsa tekrar çalıştırmak yüklenenleri atlar.
async function yayinla(yol) {
  if (!youtubeHazir()) throw new Error('YouTube bilgileri tanımlı değil; yüklemesiz deneme için --yukleme-yok kullanın.');
  const p = JSON.parse(fs.readFileSync(yol, 'utf8'));
  const secili = p.videolar.filter(v => v.secili);
  if (!secili.length) throw new Error('Yayınlanacak video seçilmemiş.');
  const kaydet = () => {
    paketYaz(yol, p);
    const bul = t => p.videolar.filter(v => v.tur === t && v.youtube).map(v => v.youtube.id);
    const kayit = { ...p.kayit, paket: p.ad, youtube: bul('uzun')[0] || bul('derleme')[0] || bul('hikaye')[0] || bul('short')[0], gizlilik: p.videolar.find(v => v.youtube)?.youtube.gizlilik, hikayeVideolari: bul('hikaye'), shortlar: bul('short') };
    const i = gecmis.findIndex(g => g.paket === p.ad);
    if (i >= 0) gecmis[i] = kayit; else gecmis.push(kayit);
    fs.mkdirSync(path.dirname(gecmisYolu), { recursive: true });
    fs.writeFileSync(gecmisYolu, JSON.stringify(gecmis, null, 2) + '\n');
  };
  p.durum = 'yayinlaniyor'; paketYaz(yol, p);
  console.log('YouTube’a yükleniyor…');
  const mesaj = [`🚦 Yeni bölüm: ${p.kayit.baslik_jp} / ${p.kayit.title}`];
  for (const v of secili) {
    if (v.youtube) { console.log('  zaten yüklü, atlandı: ' + v.youtube.url); continue; }
    console.log(`[asama] yukle-${v.tur}`);
    const s = await yukle(path.join(cikti, v.dosya), baglantiEkle(v, p), v.tur === 'short', v.kapak && path.join(cikti, v.kapak), v.listeler || []);
    v.youtube = { id: s.id, url: s.url, gizlilik: s.gizlilik, not: s.not || '' };
    kaydet();
    mesaj.push(s.url + (s.not ? `\n⚠️${s.not}` : ''));
    // Disk dolmasın: yüklenen video dosyası PC'den silinir (kullanıcı kararı, 2027-01-02). Saklamak için --dosya-tut.
    if (s.id && !bayrak('--dosya-tut')) {
      try { fs.unlinkSync(path.join(cikti, v.dosya)); v.dosyaSilindi = true; paketYaz(yol, p); console.log('  PC’den silindi: ' + v.dosya); }
      catch (e) { console.log('  silinemedi: ' + v.dosya + ' (' + e.message + ')'); }
    }
  }
  p.durum = 'yayinlandi'; p.yayin = new Date().toISOString(); paketYaz(yol, p);
  await telegram(mesaj.join('\n'));
}

// Açıklamaya izleyiciyi kanalda tutacak bağlantılar: Short → kendi hikâyesinin videosu; hikâye → bugünün diğer hikâyeleri + son günlerin hikâyeleri.
// (Çocuklara yönelik videolarda bitiş ekranı/kart yok; açıklama bağlantısı ve oynatma listesi kalan araçlar.)
function baglantiEkle(v, p) {
  const yt = id => 'https://youtu.be/' + id;
  const bugun = p.videolar.filter(x => x !== v && x.tur === 'hikaye' && x.youtube);
  const eski = gecmis.filter(g => g.paket !== p.ad).flatMap(g => g.hikayeVideolari || []).slice(-4).reverse();
  const satir = [];
  if (v.tur === 'short') {
    const ana = bugun.find(x => x.hikaye === v.hikaye) || bugun[0];
    if (ana) satir.push('▶ Watch the full story / フルバージョン: ' + yt(ana.youtube.id));
  } else {
    const ids = [...bugun.map(x => x.youtube.id), ...eski].filter((x, i, a) => a.indexOf(x) === i).slice(0, 4);
    if (ids.length) satir.push('▶ More railroad crossing stories / ほかのお話:', ...ids.map(yt));
  }
  if (!satir.length) return v.meta;
  const L = v.meta.aciklama.split('\n').filter(x => !x.startsWith("Watch more stories in today's full episode") && !x.includes('full episode on the channel'));
  L.splice(Math.min(2, L.length), 0, '', ...satir, '');
  return { ...v.meta, aciklama: L.join('\n').replace(/\n{3,}/g, '\n\n').slice(0, 4900) };
}

async function ana() {
  if (deger('--yayinla')) return yayinla(path.resolve(deger('--yayinla')));
  const yol = await hazirla();
  if (bayrak('--hazirla') || bayrak('--yukleme-yok')) { console.log('Videolar hazır, yükleme yapılmadı.'); return; }
  await yayinla(yol);
}

ana().catch(async e => {
  console.error('HATA:', e.stack || e.message);
  await telegram(`❌ Railroad Crossing Party günlük video başarısız:\n${e.message}`);
  process.exit(1);
});
