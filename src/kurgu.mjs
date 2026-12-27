// HİKÂYE KURGUSU (2026-12-15): her video birkaç kısa hikâyeden oluşur; her hikâye kahraman + hedef + yolculuk
// + katılan arkadaşlar + şakalar + final. Referans analizi: referans/fumikirimagic-analiz.md
import fs from 'node:fs';
import { KARAKTER_IDLERI, ARKAPLANLAR } from './katalog.mjs';

// ---- mekânlar (gerçek fotoğraf arka planlar). Dosyası olmayan mekân kullanılmaz.
export const MEKANLAR_TUMU = {
  'mekan-kapi': 'old brick building with a big wooden door', 'mekan-kopru': 'stone arch bridge in a green park', 'mekan-asansor': 'modern elevator hall',
  'mekan-ev': 'cozy Japanese house entrance', 'mekan-peron-deniz': 'tiny seaside train station platform', 'mekan-vagon-ici': 'inside an empty commuter train car',
  'mekan-fuji': 'snowy volcano reflected in a lake at sunrise', 'mekan-okul': 'elementary school gate', 'mekan-avm-merdiven': 'shopping mall atrium with a big staircase',
  'mekan-benzinlik': 'gas station', 'mekan-tapinak': 'orange shrine gate and temple', 'mekan-neon': 'neon city street at dusk', 'mekan-yaya-gecidi': 'big city avenue with a zebra crossing',
  'mekan-kutuphane': 'quiet library', 'mekan-oyun-parki': 'colorful playground', 'mekan-ciftlik': 'red farm barn with hay bales', 'mekan-liman': 'harbor with fishing boats',
  'mekan-havalimani': 'airport terminal hall', 'mekan-lunapark': 'amusement park with a ferris wheel', 'mekan-kale': 'fairy-tale castle on a hill',
  'mekan-sakura-sokak': 'street of cherry blossoms', 'mekan-yagmurlu': 'rainy city street with puddles', 'mekan-sonbahar': 'autumn maple park',
  'mekan-deniz-feneri': 'lighthouse on a cliff', 'mekan-kayak': 'snowy ski slope', 'mekan-volkan': 'tropical island with a smoking volcano', 'mekan-orman': 'deep green jungle',
  'mekan-buz-magara': 'glowing blue ice cave', 'mekan-ay': 'surface of the moon with Earth rising', 'mekan-stadyum': 'football stadium', 'mekan-konser': 'concert stage with spotlights',
  'mekan-supermarket': 'supermarket fruit aisle', 'mekan-hastane': 'hospital entrance', 'mekan-itfaiye': 'fire station', 'mekan-col-vaha': 'desert oasis with palms',
  'mekan-gokdelen': 'looking up between skyscrapers', 'mekan-bulut': 'above the clouds', 'mekan-cicek-tarla': 'tulip field with a windmill', 'mekan-muze': 'museum hall with a dinosaur skeleton',
  'mekan-kazi': 'archaeological dig site'
};
const dosyaVar = id => fs.existsSync(new URL(`../render/arkaplan/${id}.jpg`, import.meta.url));
// yürünebilir (yan görünüm) eski arka planlar da mekân sayılır
const ESKI = Object.fromEntries(Object.entries(ARKAPLANLAR).filter(([k]) => !k.startsWith('persp-') && !['koridor', 'market'].includes(k)));
export const MEKANLAR = { ...ESKI, ...Object.fromEntries(Object.entries(MEKANLAR_TUMU).filter(([k]) => dosyaVar(k))) };
export const MEKAN_IDLERI = Object.keys(MEKANLAR);
const RAY = MEKAN_IDLERI.filter(k => k.startsWith('ray-'));

// ---- sahne olayları (motor: render/sahneler.js 'hikaye' + bazı eski komik tipler)
export const OLAYLAR = {
  yuru: 'the cast walks into the place, stops, everyone rings their own alarm one after another, then walks on',
  katil: 'A NEW FRIEND JOINS: the cast walks in, a new character appears (poof / falls from the sky / bounces in / walks in), rings a solo alarm in close-up, everyone cheers and it joins the line. Needs "yeni".',
  binis: 'VEHICLE RIDE: a truck / bus / car / fire engine / ambulance / train arrives with the whole cast standing on its roof dancing, honks, drives away (use "arac")',
  portal: 'a glowing magic portal opens and sucks the cast in one by one, spinning (next scene should be a surprising new place)',
  hediye: 'a big gift box shakes, pops open and a NEW friend jumps out and rings its alarm; confetti. Needs "yeni".',
  dusme: 'GAG: while walking, one of the cast slips and falls flat with spinning stars, the others laugh, it gets up embarrassed and rings',
  sekil: 'the leader suddenly transforms with a magic poof into a weird new shape (lamp ring, tower, rainbow, object head) and rings a new strange alarm',
  buyume: 'the leader grows bigger and bigger in three pops into a giant, its alarm gets deeper, stomp',
  final: 'GRAND FINALE: everyone lines up, dances, alarm chorus wave, confetti (always the last scene of a story)',
  dere: 'MISHAP: a pond blocks the path; everyone jumps over it but the last one falls in — SPLASH, bubbles, it climbs out soaking wet, shivers, cries and sneezes; friends laugh, then hug it and it shakes off the water like a dog',
  yanma: 'MISHAP: a campfire; one character backs into it and its bottom catches fire — it screams and runs around in panic until a friend throws water: sizzle, steam, it stands there black with soot, coughs, then shakes itself clean',
  islanma: 'MISHAP: a tiny grumpy rain cloud follows only ONE character and rains on it wherever it goes; it gets soaked and cries while the others laugh; a friend opens an umbrella and the cloud turns into a rainbow',
  kavga: 'SLAPSTICK FIGHT: two characters bump into each other, get angry (steam, red faces), one bonks the other with a giant toy hammer, then a cartoon dust-cloud fight full of POW stars and bonk/slap sounds; both end up dizzy with bumps and band-aids, cry, then make up with a hug (kadro needs 2+)',
  korku: 'SCARE: in a dim place a giant scary shadow rises; everyone screams, jumps out of their skin and runs away, then tiptoes back — the shadow was made by a tiny cute character ("yeni" joins, optional)',
  agla: 'SAD → HAPPY: the wind steals one character\'s balloon; it cries a fountain of tears; a friend does a silly dance to cheer it up and another makes three new balloons appear',
  carpma: 'GAG: walking while looking back at friends, the hero smacks into a stop-sign pole, slides down dizzy with a big bump; then a second friend does exactly the same (running gag)',
  yakin: 'CLOSE-UP INTRO: the hero rises up HUGE right in front of the camera, looks around, winks, rings its alarm proudly; then small friends pop in far behind and ring along. Great as the FIRST scene of a story (the hero is kadro[0], friends are the rest)',
  alay: 'BIG PARADE ON THE MOVE: a long line of 8-10 crossings (the cast plus extra friends who fill the line automatically) walks into the place, each with its own funny walk and footstep sound, stops, rings a WAVE of alarms one after another, rings all together and marches off to the next place. Optional "giris": yuru (walk in), poof (empty place first, then they pop in one by one), zipla (hop in)',
  konser: 'SOUND SHOW: the lights go down on a stage; each character plays a solo with its own alarm (or a funny instrument sound) under a spotlight with floating music notes, then everyone plays together to a beat, colored spotlights, jumping, confetti',
  sesdegis: 'SOUND SWAP GAG: the hero tries to ring but silly sounds come out instead (a duck quack, a cat meow, a dog bark, a cuckoo, a clown horn…); everyone laughs, the hero gets angry and steams, a friend does magic and the real alarm comes back',
  yaris: 'LOUDEST ALARM CONTEST: the friends take turns ringing louder and louder with growing sound waves; the last one rings SO loud that a boom blows everyone backwards, they fall dizzy, then all laugh together',
  ari: 'ACTION: a bee swarm buzzes around one character, stings its head (big bump), chases it screaming back and forth until the hero\'s loud alarm scares the bees away'
};
// karakterlerin o sahnedeki yürüyüş stili (motor: render/duygular.js STILLER)
export const STILLER = {
  normal: 'normal walk', mars: 'proud march with high knees', robot: 'stiff robot steps with servo sounds', tapdans: 'tap dance with clicking feet', tavsan: 'bunny hops on a spring', kaykay: 'gliding along as if skating', sinsi: 'tiptoe sneaking', paytak: 'duck waddle', sek: 'happy hop-skip',
  geri: 'moonwalk', sallan: 'dizzy wobble', kos: 'fast run', topal: 'limping'
};
export const STIL_IDLERI = Object.keys(STILLER);
export const SES_OLAYLARI = ['konser', 'sesdegis', 'yaris', 'alay'];
export const GEZI_HIKAYESI = 'buyuk_gezi';
export const SES_HIKAYELERI = ['alarm_bandosu', 'ses_yarismasi', 'ses_karisikligi', 'hayvan_sesleri', 'muzik_kutusu', 'siren_kurtarma', 'yanki_magarasi'];
export const DUYGU_OLAYLARI = ['dere', 'yanma', 'islanma', 'kavga', 'korku', 'agla', 'carpma', 'ari', 'dusme', 'muz', 'domino', 'delik'];
// hikâyeler içinde kullanılabilen eski tipler (kısa sürümleri)
export const ESKI_OLAYLAR = {
  muz: 'GAG: crossings slip on banana peels one by one', domino: 'GAG: a sneeze knocks the line over like dominoes against a giant',
  trambolin: 'crossings bounce on a trampoline, the last one flies off the screen', kovala: 'ACTION: a train chases a crossing along the rails (needs a ray-* place)',
  tren: 'crossings flash and ring by the track while a real train passes (needs a ray-* place)', delik: 'GAG: a hole opens, a crossing falls in, pops out transformed and sneezes'
};
const ARACLAR = ['arac-kamyon', 'arac-otobus', 'arac-araba', 'arac-itfaiye', 'arac-ambulans', 'tren'];

// ---- hikâye türleri (referans kanalın en çok izlenen kurgularından türetildi; birebir kopya değil)
export const HIKAYELER = {
  toplanma: 'One lonely crossing walks through many different places; in each place a new friend joins until a big colorful group reaches a grand finale',
  yol_tripi: 'The friends hop on top of a truck and ride through city, countryside, gas station, temple, desert… then jump onto a train',
  portal_macera: 'A magic portal throws the friends into strange worlds (moon, ice cave, above the clouds) and they must find the way home',
  hediye_gunu: 'Mysterious gift boxes appear everywhere; each one releases a surprising new friend',
  dev_olmak: 'A tiny crossing wants to be bigger than everyone; it grows, transforms, gets too big and learns to be itself',
  kaygan_gun: 'A clumsy day: banana peels, holes, slips and sneezes everywhere, but the friends keep helping each other',
  tren_kacisi: 'The friends wander onto the tracks and a train keeps showing up; they run, hide and finally wave it goodbye',
  okul_gunu: 'First day at school: the crossings walk to school, meet classmates, sports in the playground, music in the hall',
  balon_kurtarma: 'A balloon floats away; the friends chase it across the city, the park and a lighthouse until they catch it',
  soguk_yardim: 'The friends travel to the snowy mountains and the ice cave to help a frozen friend',
  fosil_kazisi: 'At a dig site the friends find a fossil crossing, take it to the museum and it comes to life',
  super_market: 'Shopping trip: supermarket, mall staircase, food court gags',
  itfaiye_kahraman: 'Hero day: the crossings ride the fire engine and the ambulance to help everyone',
  konser_turu: 'The crossings form a band, travel by bus to the stadium and give a big concert with their alarm sounds',
  dunya_turu: 'Crossings from different countries meet at the airport and tour famous places around the world',
  tuhaf_sekiller: 'Weird-shape special: every friend transforms into stranger and stranger shapes with stranger sounds',
  lunapark: 'A day at the amusement park: rides, slips, gift prizes and a ferris wheel finale',
  ciftlik: 'Farm day: fruit friends, the barn, a tractor-like truck ride and a harvest party',
  yagmur_gunu: 'A rainy stormy day going to work; puddles, slips and umbrellas, then the sun comes out',
  uzay_yolculugu: 'The friends ride a rocket-like portal to the moon, meet space friends and come back',
  sakura_gezisi: 'Spring walk under cherry blossoms, shrine visit, friends join, petal party',
  firar: 'A naughty crossing sneaks away from the depot, the others chase it through the city and bring it back',
  spor_gunu: 'Sports day: running, trampoline, domino race and a stadium medal finale',
  muze_gecesi: 'Night at the museum: exhibits come to life and join the friends',
  deniz_tatili: 'Beach holiday: seaside platform, harbor, lighthouse, slips in the sand, sunset dance',
  felaket_gunu: 'Everything goes wrong today: pond splash, burnt bottom, a rain cloud and a bee chase — but the friends always help, and it ends in a big party',
  kavga_dostluk: 'Two crossings who cannot stand each other bump, fight in a dust cloud, get bumps and band-aids, cry, and finally become best friends',
  kamp_gecesi: 'Camping trip: crossing a pond, a campfire accident, spooky shadows in the forest, then songs around the fire',
  korkunc_ev: 'A spooky adventure: scary shadows and screams in dark places that always turn out to be tiny cute friends',
  aglayan_minik: 'The smallest crossing cries about everything (lost balloon, rain cloud, a fall); the friends find funny ways to make it laugh',
  ari_macerasi: 'A flower-field trip goes wrong when bees chase everyone; screams, a pond splash, a pole bonk, then a honey party',
  alarm_bandosu: 'SOUND STORY: a crossing with a speaker or a bell starts an alarm band; it collects musicians with the funniest alarms, survives a sound mix-up and a loudest-alarm contest, and gives a huge concert',
  ses_yarismasi: 'SOUND STORY: a talent show for alarms; every contestant rings louder and stranger, there are bonks and falls, and everyone wins on stage',
  ses_karisikligi: 'SOUND STORY: a magic sneeze swaps everybody\'s sounds; the big tower crossing squeaks like a duck, the tiny one booms like a gong; chaos and laughter until the sounds come back',
  hayvan_sesleri: 'SOUND STORY: on the farm the crossings start sounding like animals (moo, quack, woof, ribbit, cuckoo); they chase the funny sounds and end with an animal-sound concert',
  muzik_kutusu: 'SOUND STORY: a lullaby night; a music-box crossing gets scared in the dark, cries, and the friends make the gentlest alarm concert to cheer it up',
  siren_kurtarma: 'SOUND STORY: police, fire and ambulance sirens race to help: a campfire, a rain cloud, a pond; the loudest siren saves the day',
  yanki_magarasi: 'SOUND STORY: in an echo cave every alarm comes back strange and louder; spooky shadows, sound swaps and a loudest-alarm contest',
  dogum_gunu: 'A birthday party: gift boxes with new friends, a lost balloon, a cake gag and a birthday concert',
  sihirbaz_sov: 'A magic show: transformations, sound swaps, growing giants and a portal trick that goes wrong',
  saklambac: 'Hide and seek: friends hide in strange places, scary shadows, pole bonks and splashes, then everybody is found',
  kar_gunu: 'Snow day: skating, slips, a snowball fight, a soaking and a warm concert at the end',
  buyuk_gezi: 'BIG WORLD TOUR — strange sounds on the move: a parade of 8-10 crossings travels from one famous place to the next (snowy mountain, desert, city park, beach, moon, castle, shops…); almost every scene is "alay" in a NEW place, with a few gags and emotions in between and a giant concert finale'
};
export const HIKAYE_IDLERI = Object.keys(HIKAYELER);

// ---------------------------------------------------------------- onarım: ham kurgu → motor parçaları
const metin = (s, n) => String(s ?? '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 };
const TUM_OLAY = [...Object.keys(OLAYLAR), ...Object.keys(ESKI_OLAYLAR)];

function sahneOnar(s, i, hs, onceki) {
  let olay = TUM_OLAY.includes(s?.olay) ? s.olay : 'yuru';
  let arkaplan = MEKAN_IDLERI.includes(s?.arkaplan) ? s.arkaplan : MEKAN_IDLERI[(hs + i * 7) % MEKAN_IDLERI.length];
  if (['kovala', 'tren'].includes(olay)) { const r = RAY.filter(x => x !== onceki); if (!r.includes(arkaplan)) arkaplan = r[(hs + i) % r.length] }
  else if (arkaplan === onceki) { const m = MEKAN_IDLERI.filter(x => x !== onceki); arkaplan = m[(hs + i * 5) % m.length] }
  let kadro = [...new Set((s?.kadro || []).filter(k => KARAKTER_IDLERI.includes(k)))].slice(0, 6);
  let yeni = KARAKTER_IDLERI.includes(s?.yeni) && !kadro.includes(s.yeni) ? s.yeni : null;
  if (['katil', 'hediye'].includes(olay) && !yeni) olay = 'yuru';
  if (!kadro.length) kadro = [KARAKTER_IDLERI[hs % KARAKTER_IDLERI.length]];
  const eski = Object.keys(ESKI_OLAYLAR).includes(olay);
  return {
    tip: eski ? olay : 'hikaye', olay, arkaplan, kadro, yeni, arac: ARACLAR.includes(s?.arac) ? s.arac : null, stil: STIL_IDLERI.includes(s?.stil) ? s.stil : null,
    hseed: hs, hedef: 13, seed: (hs + i * 1013) % 1e9
  };
}
// Karakter dengesi (2026-12-26): kullanıcı kararı — Renkliler ile klasik geçitler yarı yarıya.
// Bir kadroda Renkli sayısı yarıyı geçerse fazlası (kahraman hariç) klasik bir geçitle değiştirilir.
const RENKLILER = ['bulutcuk', 'limonata', 'nane', 'erik', 'mandalina', 'kiraz', 'pamuk', 'murekkep', 'fistik', 'kakao', 'sakiz', 'cakil'];
const KLASIKLER = KARAKTER_IDLERI.filter(k => !RENKLILER.includes(k));
export function kadroDengele(kadro, hs = 0) {
  const k = [...kadro], sinir = Math.ceil(k.length / 2);
  for (let i = k.length - 1, n = 0; i > 0 && k.filter(x => RENKLILER.includes(x)).length > sinir; i--, n++) {
    if (!RENKLILER.includes(k[i])) continue;
    const aday = KLASIKLER.filter(x => !k.includes(x)); if (!aday.length) break;
    k[i] = aday[(hs + i * 13 + n * 7) % aday.length];
  }
  return k;
}
// final her hikâyenin son sahnesi; katılanlar sonraki sahnelerin kadrosuna eklenir (devamlılık)
function hikayeOnar(h, k, tohum, ilkOnceki = null) {
  const hs = (tohum + k * 7919) % 1e9;
  const ham = (Array.isArray(h?.sahneler) ? h.sahneler : []).slice(0, h?.tur === 'buyuk_gezi' ? 26 : 16);
  const sahneler = []; let kadro = null;
  ham.forEach((s, i) => {
    const o = sahneOnar(s, i, hs, sahneler.length ? sahneler.at(-1).arkaplan : ilkOnceki);
    if (kadro) o.kadro = [...new Set([...kadro.filter(x => x !== o.yeni), ...o.kadro.filter(x => x !== o.yeni)])].slice(0, 6);
    o.kadro = kadroDengele(o.kadro, hs + i);
    const cekirdek = [...new Set([...o.kadro, ...(o.yeni ? [o.yeni] : [])])];
    // eski olaylar en az 3 kişi ister; dolgu karakterler hikâye kadrosuna geçmez
    if (o.tip !== 'hikaye') for (let j = 0; o.kadro.length < 3; j++) { const c = KARAKTER_IDLERI[(hs + (i + j) * 11) % KARAKTER_IDLERI.length]; if (!o.kadro.includes(c)) o.kadro.push(c) }
    sahneler.push(o); kadro = cekirdek;
  });
  if (!sahneler.length || sahneler.at(-1).olay !== 'final') sahneler.push(sahneOnar({ olay: 'final', kadro: kadro || [], arkaplan: null }, 99, hs, sahneler.at(-1)?.arkaplan));
  return { tur: HIKAYE_IDLERI.includes(h?.tur) ? h.tur : null, ad: metin(h?.ad, 80), ad_jp: metin(h?.ad_jp, 40), sahneler };
}

// ham: { baslik_jp, baslik_en, aciklama, etiketler, ozet, hikayeler:[{tur, ad, sahneler:[{olay,arkaplan,kadro,yeni?,arac?}]}], shortlar:[{baslik_en, hikaye}] }
export function kurguOnar(ham, { hikayeSayisi = 4, tarih = new Date().toISOString().slice(0, 10), hepsi = false } = {}) {
  const b = ham && typeof ham === 'object' ? ham : {};
  const tohum = hash(tarih + (b.baslik_en || ''));
  const hikayeler = [];
  for (const [k, h] of (Array.isArray(b.hikayeler) ? b.hikayeler : []).slice(0, hepsi ? hikayeSayisi : hikayeSayisi + 1).entries()) { const o = hikayeOnar(h, k, tohum, hikayeler.at(-1)?.sahneler.at(-1).arkaplan); if (o.sahneler.length >= 4) hikayeler.push(o) }
  if (!hikayeler.length) throw new Error('kurguda geçerli hikâye yok');
  const parcalar = hikayeler.flatMap(h => h.sahneler);
  // Short: bir hikâyenin ilk sahnesi + en hareketli 3 sahne + final (dikey, ~55 sn)
  const verilen = Array.isArray(b.shortlar) && b.shortlar.length ? b.shortlar : [{ hikaye: 0 }];
  // hepsi: her hikâyeye bir Short (Claude'un o hikâye için başlığı varsa o, yoksa hikâyenin adı)
  const shortHam = hepsi ? hikayeler.map((h, i) => verilen.find(s => +s?.hikaye === i) || { hikaye: i, baslik_en: h.ad }) : verilen.slice(0, 2);
  // tek hikâye videosu (2-3 dk, 16:9): uzun videonun başlık hikâyesi (0) ve Short'un hikâyesi dışından seçilir
  const shortIdx = shortHam.map(s => Math.min(hikayeler.length - 1, Math.max(0, +s?.hikaye || 0)));
  const aday = hikayeler.map((_, i) => i).filter(i => i !== 0 && !shortIdx.includes(i));
  const hv = aday.length ? aday : hikayeler.map((_, i) => i).filter(i => !shortIdx.includes(i));
  // hepsi: uzun video yokken her hikâye kendi videosu olur (Short'unki dahil)
  const hikayeVideolari = (hepsi ? hikayeler.map((_, i) => i) : hv.length ? hv : [0]).map(i => [hikayeler[i], i]).map(([h, idx]) => ({
    idx, tur: h.tur, ad: h.ad || 'A Railroad Crossing Story!', ad_jp: h.ad_jp,
    ep: { kisa: false, parcalar: h.sahneler.map(x => ({ ...x })) }
  }));
  const shortlar = shortHam.map((s, i) => {
    const h = hikayeler[Math.min(hikayeler.length - 1, Math.max(0, +s?.hikaye || 0))] || hikayeler[0];
    const orta = h.sahneler.slice(1, -1), puan = x => ({ katil: 3, hediye: 3, dusme: 3, binis: 2, portal: 2, muz: 3, domino: 2, kovala: 3, alay: 4, yakin: 4, dere: 5, yanma: 5, kavga: 5, ari: 5, konser: 5, sesdegis: 5, yaris: 5, korku: 4, islanma: 4, agla: 4, carpma: 4 })[x.olay] || 1;
    const sec = [...orta].sort((a, c) => puan(c) - puan(a)).slice(0, 3);
    const sahne = [h.sahneler[0], ...orta.filter(x => sec.includes(x)), h.sahneler.at(-1)].map(x => ({ ...x }));
    return { hikaye: Math.min(hikayeler.length - 1, Math.max(0, +s?.hikaye || 0)), baslik_en: metin(s?.baslik_en, 70) || metin(b.baslik_en, 70) || 'Railroad Crossing Adventure', ep: { kisa: true, parcalar: sahne } };
  });
  return {
    baslik_jp: metin(b.baslik_jp, 40) || '踏切カンカン大冒険',
    baslik_en: metin(b.baslik_en, 70) || 'Railroad Crossing Party Adventure',
    aciklama: metin(b.aciklama, 800),
    etiketler: [...new Set((b.etiketler || []).map(t => metin(t, 30)).filter(Boolean))].slice(0, 12),
    ozet: metin(b.ozet, 300),
    turler: hikayeler.map(h => h.tur).filter(Boolean),
    hikayeAdlari: hikayeler.map(h => h.ad).filter(Boolean),
    uzun: { kisa: false, parcalar },
    shortlar,
    hikayeVideolari
  };
}

// ---------------------------------------------------------------- yedek kurgu (Claude yoksa)
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const sec = (R, a) => a[Math.floor(R() * a.length)];
const karistir = (R, a) => [...a].sort(() => R() - .5);
// her türün sahne iskeleti (K=katılım, D=gag, A=araç...)
const ISKELET = {
  toplanma: ['yuru', 'katil', 'carpma', 'katil', 'dere', 'binis', 'katil', 'agla', 'final'],
  yol_tripi: ['yuru', 'katil', 'binis', 'yanma', 'binis', 'islanma', 'katil', 'tren', 'final'],
  portal_macera: ['yuru', 'katil', 'portal', 'korku', 'katil', 'dusme', 'portal', 'hediye', 'final'],
  hediye_gunu: ['yuru', 'hediye', 'agla', 'hediye', 'kavga', 'hediye', 'sekil', 'final'],
  dev_olmak: ['yuru', 'katil', 'buyume', 'kavga', 'sekil', 'carpma', 'buyume', 'final'],
  kaygan_gun: ['yuru', 'muz', 'katil', 'dere', 'delik', 'katil', 'carpma', 'final'],
  tren_kacisi: ['yuru', 'katil', 'kovala', 'korku', 'binis', 'kovala', 'katil', 'final'],
  tuhaf_sekiller: ['yuru', 'sekil', 'katil', 'islanma', 'portal', 'sekil', 'ari', 'final'],
  spor_gunu: ['yuru', 'katil', 'trambolin', 'carpma', 'katil', 'kavga', 'binis', 'final'],
  felaket_gunu: ['yuru', 'dere', 'katil', 'yanma', 'islanma', 'ari', 'katil', 'final'],
  kavga_dostluk: ['yuru', 'katil', 'kavga', 'carpma', 'agla', 'katil', 'kavga', 'final'],
  kamp_gecesi: ['yuru', 'dere', 'katil', 'yanma', 'korku', 'katil', 'final'],
  korkunc_ev: ['yuru', 'korku', 'katil', 'carpma', 'korku', 'dusme', 'final'],
  aglayan_minik: ['yuru', 'agla', 'katil', 'islanma', 'dusme', 'hediye', 'final'],
  ari_macerasi: ['yuru', 'katil', 'ari', 'dere', 'katil', 'carpma', 'final'],
  alarm_bandosu: ['yuru', 'katil', 'sesdegis', 'katil', 'yaris', 'binis', 'katil', 'konser', 'final'],
  ses_yarismasi: ['yuru', 'katil', 'yaris', 'carpma', 'katil', 'sesdegis', 'konser', 'final'],
  ses_karisikligi: ['yuru', 'sesdegis', 'katil', 'dusme', 'sesdegis', 'hediye', 'konser', 'final'],
  hayvan_sesleri: ['yuru', 'sesdegis', 'katil', 'ari', 'dere', 'katil', 'konser', 'final'],
  muzik_kutusu: ['yuru', 'katil', 'korku', 'agla', 'hediye', 'konser', 'final'],
  siren_kurtarma: ['yuru', 'binis', 'yanma', 'katil', 'islanma', 'yaris', 'binis', 'final'],
  yanki_magarasi: ['yuru', 'portal', 'korku', 'sesdegis', 'katil', 'yaris', 'final'],
  dogum_gunu: ['yuru', 'katil', 'hediye', 'agla', 'hediye', 'kavga', 'konser', 'final'],
  sihirbaz_sov: ['yuru', 'sekil', 'sesdegis', 'hediye', 'buyume', 'portal', 'final'],
  saklambac: ['yuru', 'katil', 'korku', 'carpma', 'dere', 'katil', 'dusme', 'final'],
  kar_gunu: ['yuru', 'katil', 'dusme', 'kavga', 'islanma', 'konser', 'final'],
  buyuk_gezi: ['yakin', 'alay', 'alay', 'katil', 'alay', 'alay', 'dusme', 'alay', 'alay', 'sesdegis', 'alay', 'alay', 'binis', 'alay', 'alay', 'carpma', 'alay', 'alay', 'konser', 'final']
};
const MEKAN_TERCIH = {
  yol_tripi: ['mekan-yaya-gecidi', 'mekan-neon', 'mekan-benzinlik', 'mekan-tapinak', 'mekan-col-vaha', 'mekan-ciftlik', 'mekan-fuji'],
  portal_macera: ['mekan-ay', 'mekan-buz-magara', 'mekan-bulut', 'mekan-orman', 'mekan-volkan', 'uzay', 'su-alti'],
  spor_gunu: ['mekan-stadyum', 'mekan-oyun-parki', 'mekan-okul'],
  kaygan_gun: ['mekan-yagmurlu', 'mekan-supermarket', 'mekan-avm-merdiven', 'mekan-sakura-sokak'],
  kamp_gecesi: ['mekan-orman', 'orman-yol', 'mekan-kopru', 'mekan-ciftlik', 'mekan-fuji'],
  korkunc_ev: ['mekan-muze', 'mekan-kale', 'mekan-neon', 'mekan-buz-magara', 'mekan-kutuphane'],
  ari_macerasi: ['mekan-cicek-tarla', 'mekan-ciftlik', 'mekan-sakura-sokak', 'mekan-oyun-parki'],
  alarm_bandosu: ['mekan-konser', 'mekan-stadyum', 'mekan-neon', 'mekan-okul'], ses_yarismasi: ['mekan-konser', 'mekan-stadyum', 'mekan-oyun-parki'],
  ses_karisikligi: ['mekan-lunapark', 'mekan-kale', 'mekan-konser'], hayvan_sesleri: ['mekan-ciftlik', 'mekan-cicek-tarla', 'mekan-orman'],
  muzik_kutusu: ['mekan-ev', 'mekan-kutuphane', 'mekan-sakura-sokak', 'mekan-konser'], siren_kurtarma: ['mekan-itfaiye', 'mekan-hastane', 'mekan-yaya-gecidi', 'mekan-orman'],
  yanki_magarasi: ['mekan-buz-magara', 'mekan-volkan', 'mekan-kazi'], dogum_gunu: ['mekan-ev', 'mekan-lunapark', 'mekan-oyun-parki', 'mekan-konser'],
  sihirbaz_sov: ['mekan-konser', 'mekan-kale', 'mekan-muze'], saklambac: ['mekan-oyun-parki', 'mekan-kutuphane', 'mekan-muze', 'mekan-orman'], kar_gunu: ['mekan-kayak', 'mekan-fuji', 'mekan-buz-magara'],
  felaket_gunu: ['mekan-kopru', 'mekan-orman', 'mekan-yagmurlu', 'mekan-cicek-tarla'],
  buyuk_gezi: ['mekan-fuji', 'mekan-col-vaha', 'mekan-sakura-sokak', 'mekan-liman', 'mekan-ay', 'mekan-kale', 'mekan-cicek-tarla', 'mekan-neon', 'mekan-sonbahar', 'mekan-volkan', 'mekan-havalimani', 'mekan-kayak', 'mekan-deniz-feneri', 'mekan-lunapark', 'mekan-tapinak', 'mekan-bulut']
};
const BASLIKLAR = {
  buyuk_gezi: ['みんなで移動すると変な音がする？', 'Crossings Make Strange Sounds When They Travel! 🚂'],
  toplanma: ['仲間が集まる踏切カンカン', 'One Lonely Crossing Finds LOTS of Friends!'], yol_tripi: ['トラックで旅する踏切たち', 'Railroad Crossings Ride a Truck Around the World!'],
  portal_macera: ['異次元の扉に吸い込まれた踏切', 'Crossings Sucked Into a Magic Portal!'], hediye_gunu: ['ナゾのプレゼント箱', 'Mystery Gift Boxes With Surprise Crossings Inside!'],
  dev_olmak: ['大きくなりたい踏切カンカン', 'The Tiny Crossing Who Wanted to Be GIANT!'], kaygan_gun: ['ツルツル転ぶ踏切の一日', 'The Clumsiest Day for Railroad Crossings!'],
  tren_kacisi: ['電車から逃げる踏切たち', 'RUN! The Train Keeps Coming!'], tuhaf_sekiller: ['ヘンテコな形の踏切大特集', 'Weird Shapes & Funny Sounds Crossing Special!'],
  spor_gunu: ['踏切カンカン運動会', 'Railroad Crossing Sports Day!'],
  felaket_gunu: ['ついてない踏切の一日', 'The Unluckiest Day Ever! Splash, Fire & Bees!'], kavga_dostluk: ['ケンカする踏切カンカン', 'Railroad Crossing Fight… Then Best Friends!'],
  kamp_gecesi: ['踏切たちのキャンプ', 'Camping Gone Wrong! Railroad Crossing Campfire'], korkunc_ev: ['こわいかげの正体は？', 'Scary Shadow! Who Is It?'],
  aglayan_minik: ['泣き虫ちび踏切', 'The Little Crossing Who Cries a LOT!'], ari_macerasi: ['ハチに追いかけられた踏切', 'RUN! Bees Are Chasing the Railroad Crossings!'],
  alarm_bandosu: ['踏切カンカン警報バンド', 'The Railroad Crossing Alarm Band! 🎵'], ses_yarismasi: ['いちばん大きい音はだれ？', 'Loudest Railroad Crossing Alarm Contest! 🔊'],
  ses_karisikligi: ['音がいれかわった踏切', 'Crossings Swapped Their Sounds! Quack? Boom?'], hayvan_sesleri: ['どうぶつの音で鳴る踏切', 'Railroad Crossings Make Animal Sounds! 🐮'],
  muzik_kutusu: ['オルゴール踏切のこもりうた', 'Music Box Crossing Lullaby Night 🎶'], siren_kurtarma: ['サイレン踏切が出動！', 'Siren Crossings to the Rescue! 🚨'],
  yanki_magarasi: ['こだまの洞くつ', 'Echo Cave! Every Alarm Sounds Weird'], dogum_gunu: ['踏切のたんじょうび会', 'Railroad Crossing Birthday Party! 🎂'],
  sihirbaz_sov: ['踏切マジックショー', 'Railroad Crossing Magic Show! ✨'], saklambac: ['踏切かくれんぼ', 'Railroad Crossing Hide and Seek!'], kar_gunu: ['雪の日の踏切たち', 'Snow Day! Slippery Railroad Crossings ⛄']
};

export function yedekKurgu(seed = Date.now(), gecmis = [], hikayeSayisi = 4) {
  const R = rng(seed);
  const yakin = new Set(gecmis.slice(-6).flatMap(g => g.turler || []));
  const turler = karistir(R, Object.keys(ISKELET).filter(t => !yakin.has(t)));
  { const gi = turler.indexOf('buyuk_gezi'); if (gi >= 0) turler.splice(gi, 1); turler.unshift('buyuk_gezi') } // ilk hikâye her zaman büyük gezi
  while (turler.length < hikayeSayisi) turler.push(sec(R, Object.keys(ISKELET)));
  const hikayeler = turler.slice(0, hikayeSayisi).map(tur => {
    const havuz = karistir(R, KARAKTER_IDLERI); let kadro = [havuz.pop()]; let son = null;
    const mekanlar = karistir(R, [...(MEKAN_TERCIH[tur] || []).filter(m => MEKAN_IDLERI.includes(m)), ...karistir(R, MEKAN_IDLERI)]);
    const sahneler = ISKELET[tur].map(olay => {
      let arkaplan = mekanlar.find(m => m !== son && (['kovala', 'tren'].includes(olay) ? m.startsWith('ray-') : true)) || sec(R, MEKAN_IDLERI);
      mekanlar.splice(mekanlar.indexOf(arkaplan), 1); son = arkaplan;
      const s = { olay, arkaplan, kadro: [...kadro], stil: R() < .6 ? sec(R, STIL_IDLERI) : null };
      if (['katil', 'hediye'].includes(olay)) { s.yeni = havuz.pop(); kadro = [...kadro, s.yeni].slice(-6) }
      if (olay === 'binis') s.arac = sec(R, ARACLAR);
      return s;
    });
    return { tur, ad: BASLIKLAR[tur]?.[1] || tur, ad_jp: BASLIKLAR[tur]?.[0] || '', sahneler };
  });
  const [jp, en] = BASLIKLAR[hikayeler[0].tur] || ['踏切カンカン大冒険', 'Railroad Crossing Adventure!'];
  return {
    baslik_jp: jp, baslik_en: en,
    aciklama: `${hikayeler.length} funny wordless railroad crossing stories: ${hikayeler.map(h => h.ad).join(' · ')}`,
    etiketler: ['railroad crossing cartoon', 'railroad crossing story', 'funny crossing signals', 'train cartoon for kids', 'fumikiri animation'],
    ozet: `yedek: ${hikayeler.map(h => h.tur).join(', ')}`,
    hikayeler,
    shortlar: [{ baslik_en: BASLIKLAR[hikayeler[1]?.tur || hikayeler[0].tur]?.[1] || en, hikaye: hikayeler.length > 1 ? 1 : 0 }]
  };
}
