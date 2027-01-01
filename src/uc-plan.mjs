// 3D plan (2027-01-01; 2027-01-02'den beri günde N Short + M uzun bölüm). Referans kanal (@fumikirizone) incelemesinden: 20–35 sn dikey, tek güçlü fikir,
// melez geçit karakterleri, 3 kez tırmanan tekrar + büyük final. Claude her gün N Short planlar; olmazsa yedek plan.
// Kalıpların sahne/zamanlaması render/uc3d.js'te; burada yalnızca seçimler (kalıp, kadro tarifleri, arka plan, başlık).
import Anthropic from '@anthropic-ai/sdk';

export const KALIPLAR = {
  donusum: { kadro: 3, tarif: 'TRANSFORMATION: a swirl of sand/light forms a character part by part, flash, it comes alive with its alarm; happens 3 times, each creature weirder (3rd is bigger); finale all 3 dance. Cast order = order of appearance.' },
  kapi: { kadro: 4, tarif: 'DOOR REVEAL: knock knock, a door opens and a stranger creature walks out each time (4 times, weirder each time); the 4th is a GIANT who bursts the door apart; finale line dance. Cast order = order through the door.' },
  duello: { kadro: 4, tarif: 'ALARM DUEL: the hero (cast[0]) faces 3 rivals one by one (cast[1..3]); they trade alarm sounds, then lasers; rival 1 explodes, rival 2 knocks the hero down first, rival 3 is a GIANT boss beaten when two classic crossing friends join a triple laser.' },
  sorun: { kadro: 2, tarif: 'PROBLEM → FIX: the hero (cast[0]) runs out of battery (lights dim, alarm slows, sad); a helper (cast[1]) brings a giant battery and charges it; overcharged it dances, grows huge, the helper runs, POP — it becomes tiny and everyone laughs.' },
  kaos: { kadro: 4, tarif: 'PHYSICS CHAOS: crossings walk one by one, trip on a rock, fly and land stacked into a wobbly tower (cast[0..3]); a tiny classic crossing jumps the rock, bumps the tower, everything collapses; the rock opens its eyes.' },
  tren: { kadro: 3, tarif: 'TRAIN IS COMING: two guard crossings (cast[0], cast[1], best classic) close their barrier arms; a naughty hybrid (cast[2]) keeps trying to cross, gets bonked back; a train roars past and the wind blows everyone; gates open, the naughty one dances on the tracks — SURPRISE second train from the other side, it jumps high, lands on the train roof and rides away, comes back dizzy; finale dance.' },
  yaris: { kadro: 4, tarif: 'RACE: countdown beeps, four racers sprint toward the camera; the leader (cast[0]) trips on a rock and flies; the tiny last one (cast[3], shrunk, best classic) leaps over the leader\'s head to win the golden trophy.' },
  meyve: { kadro: 1, tarif: 'HUNGRY CROSSING: the hero (cast[0], classic is funniest) is hungry; fruits fall from the sky one by one, it gobbles each and its head TRANSFORMS into that fruit (watermelon, pineapple, pumpkin, orange); then a GIANT watermelon squashes it flat — POP — it returns as a giant rainbow LED crossing.' }
};
export const GOVDELER = ['direk', 'kaktus', 'kopek', 'orumcek'];
export const BASLAR = ['lamba2', 'kafatasi', 'karpuz', 'ananas', 'balkabagi', 'portakal', 'led', 'tv'];
export const CAPRAZLAR = ['jp', 'eu', 'us', 'mavi', 'pembe', 'yesil'];
export const LAMBALAR = ['kirmizi', 'mavi', 'yesil', 'pembe', 'mor', 'amber', 'beyaz', 'turuncu'];
const SERITLER = ['sari', 'kirmizi', 'mavi', 'yesil', 'pembe', 'mor', 'siyah'];
// dikeyde önünde açık zemin kalan fotoğraflar (render/arkaplan)
export const ARKAPLANLAR = ['ray-cimen', 'ray-col', 'ray-kar', 'ray-sakura', 'ray-deniz', 'ray-pirinc', 'ray-sonbahar', 'ray-gunbatimi', 'ray-tepeler', 'persp-cimen', 'persp-col', 'persp-kar',
  'mekan-cicek-tarla', 'mekan-col-vaha', 'mekan-ciftlik', 'mekan-kayak', 'mekan-fuji', 'mekan-lunapark', 'mekan-oyun-parki', 'mekan-stadyum', 'sahil', 'seker-diyari', 'mekan-ay', 'mekan-orman', 'orman-yol',
  'mekan-sonbahar', 'mekan-yaya-gecidi', 'mekan-kale', 'mekan-deniz-feneri', 'mekan-tapinak', 'mekan-sakura-sokak', 'uzay', 'mekan-buz-magara'];

const ACIKLAMA = {
  govde: 'direk = classic striped pole on two legs (with gate-barrier arms) · kaktus = walking cactus body · kopek = four-legged robot dog · orumcek = eight-legged spider',
  bas: 'lamba2 = classic two-lamp crossing head · kafatasi = friendly cartoon skull with glowing eye lamps · karpuz/ananas/balkabagi/portakal = fruit head with lamp eyes · led = 3×3 rainbow LED panel · tv = retro TV with a smiling screen',
  capraz: 'crossbuck sign on top: jp yellow-black, eu red-white, us white "RAILROAD CROSSING", mavi, pembe, yesil',
  lamba: 'lamp color'
};

export const SAHNE_SAYISI = 7;
const SISTEM = `You plan the daily videos of "Railroad Crossing Party", a wordless 3D cartoon channel for kids about living railroad crossings (踏切).
Every day there are two kinds of videos:
1) SHORTS: 20–35 seconds, vertical, one strong idea = ONE pattern.
2) EPISODES: about 3 minutes, horizontal 16:9 = ONE hero on an adventure through ${SAHNE_SAYISI} scenes. Each scene is one pattern (all different within the episode) in a different place. The hero ("kahraman") is cast[0] of EVERY scene, so kids follow the same character all the way. The scenes must read as one story with a clear arc: a hook-y start, a journey that escalates (silly → weirder → BIG), and a feel-good finale scene. Give each scene a short chapter name ("ad_en", 2-5 words, e.g. "The train surprise").
The PATTERNS:
${Object.entries(KALIPLAR).map(([k, v]) => `- "${k}" (cast of ${v.kadro}): ${v.tarif}`).join('\n')}

Characters are hybrids you compose from parts:
- govde: ${ACIKLAMA.govde}
- bas: ${ACIKLAMA.bas}
- capraz: ${ACIKLAMA.capraz}
- lamba: ${LAMBALAR.join(', ')}
Backgrounds (photo places): ${ARKAPLANLAR.join(', ')}

Rules:
- Exactly the number of Shorts and Episodes the user asks for; every Short uses a DIFFERENT pattern. Prefer the patterns listed by the user as least used lately.
- MAXIMUM FUN for 4–8 year olds: surprise, silly contrast (tiny vs giant, spooky skull being sweet, a cactus being hugged…), slapstick that never hurts, a clear payoff. Every Short must feel DIFFERENT from every other — different pattern, different place, different creatures, different color mood. Never repeat a cast combination or a title idea from the recent days.
- Make each cast a surprising but readable combo (e.g. a cactus body with a skull head, a spider with a watermelon head, a robot dog with a TV head). Escalate weirdness through the cast. Classic heads ("lamba2" on "direk") are the "normal" crossings — use them for heroes in duello/sorun and as the first in kaos.
- Pick a background that fits the idea (desert for cactus, snow for ice, moon/space for strange creatures, amusement park for silly ones…). Do not reuse a background within one video or among the Shorts; an episode's scene order should feel like a trip (e.g. farm → desert → snow → space).
- The two episodes must have DIFFERENT heroes, different scene orders and a different overall theme (e.g. "the tiny crossing's world tour" vs "the skull crossing's spooky-but-sweet day"). Episode titles promise the adventure ("tiny crossing's big train adventure 🚂🚦").
- In an episode, list only the OTHER cast members in each scene's "kadro" (the hero is added as cast[0] automatically), so a scene with a cast of 4 needs 3 others.
- Do not repeat the pattern+cast ideas of the recent days listed by the user.
- "baslik_en": short, lowercase-friendly English title that says what happens, under 45 characters, 1-2 emoji at the end (e.g. "cactus crossings come alive 🌵🚦", "skull vs railroad crossing 💀🚦"). No brand or franchise names.
- "baslik_jp": Japanese title under 20 characters in 踏切 cartoon style.
- "fikir": one line describing the idea (used to avoid repeats).
- "etiketler": 6-10 English search phrases parents/kids type for these Shorts (1-4 words each).`;

const TARIF = { type: 'object', additionalProperties: false, required: ['govde', 'bas', 'capraz', 'lamba'], properties: {
  govde: { type: 'string', enum: GOVDELER }, bas: { type: 'string', enum: BASLAR }, capraz: { type: 'string', enum: CAPRAZLAR }, lamba: { type: 'string', enum: LAMBALAR } } };
const SEMA = { type: 'object', additionalProperties: false, required: ['shortlar', 'bolumler', 'etiketler'], properties: {
  etiketler: { type: 'array', items: { type: 'string' } },
  bolumler: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['baslik_en', 'baslik_jp', 'fikir', 'kahraman', 'sahneler'], properties: {
    baslik_en: { type: 'string' }, baslik_jp: { type: 'string' }, fikir: { type: 'string' }, kahraman: TARIF,
    sahneler: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['kalip', 'arkaplan', 'ad_en', 'kadro'], properties: {
      kalip: { type: 'string', enum: Object.keys(KALIPLAR) }, arkaplan: { type: 'string', enum: ARKAPLANLAR }, ad_en: { type: 'string' }, kadro: { type: 'array', items: TARIF } } } } } } },
  shortlar: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['kalip', 'arkaplan', 'kadro', 'baslik_en', 'baslik_jp', 'fikir'], properties: {
    kalip: { type: 'string', enum: Object.keys(KALIPLAR) }, arkaplan: { type: 'string', enum: ARKAPLANLAR }, baslik_en: { type: 'string' }, baslik_jp: { type: 'string' }, fikir: { type: 'string' },
    kadro: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['govde', 'bas', 'capraz', 'lamba'], properties: {
      govde: { type: 'string', enum: GOVDELER }, bas: { type: 'string', enum: BASLAR }, capraz: { type: 'string', enum: CAPRAZLAR }, lamba: { type: 'string', enum: LAMBALAR } } } } } } } } };

// son günlerde az kullanılan kalıplar önce
export function kalipSirasi(gecmis = []) { const say = Object.fromEntries(Object.keys(KALIPLAR).map(k => [k, 0])); gecmis.slice(-10).forEach((g, i) => (g.uclar || []).forEach(u => { if (u.kalip in say) say[u.kalip] += 1 + i / 10 })); return Object.keys(say).sort((a, b) => say[a] - say[b]) }

export async function ucPlanClaude(gecmis = [], adet = 2, mevsim = '', bolum = 2) {
  const client = new Anthropic();
  const son = gecmis.slice(-14).flatMap(g => [...(g.uclar || []).map(u => `- ${g.tarih} short: [${u.kalip}] ${u.fikir}`), ...(g.bolumler || []).map(b => `- ${g.tarih} episode: ${b.baslik} — ${b.fikir}`)]).join('\n') || '- (no 3D videos yet)';
  const az = kalipSirasi(gecmis).slice(0, adet + 1).join(', ');
  const yanit = await client.beta.messages.stream({
    model: 'claude-opus-5-5', max_tokens: 32000, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
    output_config: { effort: 'high', format: { type: 'json_schema', schema: SEMA } }, system: SISTEM,
    messages: [{ role: 'user', content: `Recent 3D videos (do NOT repeat these ideas or heroes):\n${son}\n\nLeast used patterns lately (prefer these): ${az}\n\n${mevsim}\n\nPlan today's set: exactly ${adet} Shorts and exactly ${bolum} Episodes (${SAHNE_SAYISI} scenes each).` }]
  }).finalMessage();
  if (yanit.stop_reason === 'refusal') throw new Error(`Claude planı reddetti: ${yanit.stop_details?.category ?? 'bilinmiyor'}`);
  if (yanit.stop_reason === 'max_tokens') throw new Error('Claude yanıtı max_tokens sınırında kesildi');
  return JSON.parse(yanit.content.filter(b => b.type === 'text').map(b => b.text).join(''));
}

const metin = (s, n) => String(s ?? '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const ozet = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
function RNG(seed) { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const pick = (a, R) => a[Math.floor(R() * a.length) % a.length];

const YEDEK_AD = { tren: ['naughty crossing rides the train 🚂😂', 'two trains surprise the crossings 🚂🚦'], yaris: ['tiny crossing wins the race 🏆🚦', 'railroad crossing race day 🏁🚦'], meyve: ['hungry crossing eats fruits 🍉🚦', 'fruit head crossing transforms 🍍🚦'], donusum: ['{b} crossings come alive ✨🚦', 'magic sand makes {b} crossings 🌪️🚦'], kapi: ['who is behind the door? 🚪🚦', 'giant {b} crossing breaks the door 🚪💥'], duello: ['crossing vs {b} monster ⚡🚦', 'railroad crossing laser battle ⚡🚦'], sorun: ['crossing battery is empty 🔋🚦', 'overcharged crossing goes BIG 🔋😂'], kaos: ['crossing tower falls over 🪨😂', 'rock trips every crossing 🪨🚦'] };
const BAS_EN = { lamba2: 'classic', kafatasi: 'skull', karpuz: 'watermelon', ananas: 'pineapple', balkabagi: 'pumpkin', portakal: 'orange', led: 'LED', tv: 'TV' };
function tarifOnar(k, R, i) { return { govde: GOVDELER.includes(k?.govde) ? k.govde : pick(GOVDELER, R), bas: BASLAR.includes(k?.bas) ? k.bas : pick(BASLAR, R), capraz: CAPRAZLAR.includes(k?.capraz) ? k.capraz : pick(CAPRAZLAR, R), lamba: LAMBALAR.includes(k?.lamba) ? k.lamba : pick(LAMBALAR, R) } }

// Plan doğrulama: geçerli adlar, gün içinde farklı kalıp ve arka plan, eksikleri tamamlar. Motor ayrıntıları (ses, şerit, ayakkabı) tohumdan seçer.
export function ucOnar(ham, { adet = 4, bolum = 0, tarih = '', gecmis = [] } = {}) {
  const b = ham && typeof ham === 'object' ? ham : {}; const R = RNG(ozet(tarih + JSON.stringify(b).slice(0, 200)));
  const kalanK = kalipSirasi(gecmis), kalanA = ARKAPLANLAR.slice().sort(() => R() - .5); const kullanK = new Set(), kullanA = new Set();
  const src = (Array.isArray(b.shortlar) ? b.shortlar : []).slice(0, adet); while (src.length < adet) src.push({});
  const shortlar = src.map((s, i) => {
    let kalip = KALIPLAR[s.kalip] && !kullanK.has(s.kalip) ? s.kalip : (kalanK.find(k => !kullanK.has(k)) || pick(Object.keys(KALIPLAR), R)); kullanK.add(kalip); if (kullanK.size >= Object.keys(KALIPLAR).length) kullanK.clear();
    let arkaplan = ARKAPLANLAR.includes(s.arkaplan) && !kullanA.has(s.arkaplan) ? s.arkaplan : kalanA.find(a => !kullanA.has(a)); kullanA.add(arkaplan);
    const n = KALIPLAR[kalip].kadro; const kadro = (Array.isArray(s.kadro) ? s.kadro : []).slice(0, n).map((k, j) => tarifOnar(k, R, j));
    const seed = (ozet(tarih + i + kalip) % 1e6) + 1;
    const bas = BAS_EN[kadro.find(k => k.bas !== 'lamba2')?.bas] || 'funny';
    const baslik_en = metin(s.baslik_en, 60) || pick(YEDEK_AD[kalip], R).replace('{b}', bas);
    return { kalip, arkaplan, kadro, seed, baslik_en, baslik_jp: metin(s.baslik_jp, 30) || '踏切カンカン', fikir: metin(s.fikir, 200) || `${kalip} with ${kadro.map(k => k.govde + '/' + k.bas).join(', ')}` };
  });
  const bolumler = bolumOnar(b.bolumler, { bolum, tarih, gecmis, R, shortlar });
  return { shortlar, bolumler, etiketler: (Array.isArray(b.etiketler) ? b.etiketler : []).map(x => metin(x, 40)).filter(Boolean).slice(0, 10) };
}

// Uzun bölüm: SAHNE_SAYISI sahne, bölüm içinde kalıp ve arka plan tekrarsız, kahraman her sahnede kadro[0]; iki bölümün kahramanı ve sırası farklı.
const BOLUM_AD = ['{b} crossing\'s big adventure 🚦✨', 'the {b} crossing travels the world 🌍🚦', 'a crazy day for the {b} crossing 😂🚦', '{b} crossing meets new friends 🚦🎉'];
function bolumOnar(liste, { bolum, tarih, gecmis, R, shortlar }) {
  const src = (Array.isArray(liste) ? liste : []).slice(0, bolum); while (src.length < bolum) src.push({}); const kahramanlar = new Set();
  return src.map((b, bi) => {
    let kahraman = tarifOnar(b.kahraman, R); const imza = k => k.govde + '/' + k.bas; if (kahramanlar.has(imza(kahraman))) kahraman = { ...kahraman, bas: BASLAR.find(x => !kahramanlar.has(kahraman.govde + '/' + x)) || kahraman.bas }; kahramanlar.add(imza(kahraman));
    const sirala = kalipSirasi(gecmis).sort(() => R() - .5); const kK = new Set(), kA = new Set(shortlar.map(s => s.arkaplan)); const arkalar = ARKAPLANLAR.slice().sort(() => R() - .5);
    const ham = (Array.isArray(b.sahneler) ? b.sahneler : []).slice(0, SAHNE_SAYISI); while (ham.length < SAHNE_SAYISI) ham.push({});
    const sahneler = ham.map((s, i) => {
      const kalip = KALIPLAR[s.kalip] && !kK.has(s.kalip) ? s.kalip : (sirala.find(k => !kK.has(k)) || pick(Object.keys(KALIPLAR), R)); kK.add(kalip);
      const arkaplan = ARKAPLANLAR.includes(s.arkaplan) && !kA.has(s.arkaplan) ? s.arkaplan : (arkalar.find(a => !kA.has(a)) || pick(ARKAPLANLAR, R)); kA.add(arkaplan);
      const n = KALIPLAR[kalip].kadro; const kadro = [kahraman, ...(Array.isArray(s.kadro) ? s.kadro : []).slice(0, n - 1).map(k => tarifOnar(k, R))];
      return { kalip, arkaplan, kadro, seed: (ozet(tarih + 'b' + bi + i + kalip) % 1e6) + 1, ad_en: metin(s.ad_en, 40) || `${kalip} time` };
    });
    const bas = BAS_EN[kahraman.bas] === 'classic' ? 'little' : BAS_EN[kahraman.bas] || 'funny';
    return { kahraman, sahneler, baslik_en: metin(b.baslik_en, 60) || BOLUM_AD[(bi * 2 + ozet(tarih)) % 4].replace('{b}', bas), baslik_jp: metin(b.baslik_jp, 30) || '踏切カンカンの大冒険', fikir: metin(b.fikir, 240) || `${imza(kahraman)} hero through ${sahneler.map(x => x.kalip).join(' → ')}` };
  });
}

// Claude yoksa: kalıpları karıştırıp rastgele melez kadro (motor tarifleri tohumdan tamamlar).
export function ucYedek(tohum, adet = 4, gecmis = [], bolum = 0) {
  const R = RNG(tohum); const ks = kalipSirasi(gecmis).slice(0, adet + 2).sort(() => R() - .5);
  return { shortlar: [...Array(adet)].map((_, i) => ({ kalip: ks[i % ks.length], arkaplan: pick(ARKAPLANLAR, R), kadro: [] })), bolumler: [...Array(bolum)].map(() => ({ kahraman: { govde: pick(GOVDELER, R), bas: pick(BASLAR, R) } })), etiketler: [] };
}

const KANAL = 'Railroad Crossing Party';
export function ucMeta(s, etiketler = []) {
  let baslik = `${s.baslik_en} #shorts #踏切`; if (baslik.length > 100) baslik = baslik.slice(0, 100);
  const aciklama = [`${s.baslik_en} — a wordless 3D railroad crossing cartoon for kids. 🚦`, 'No words, just sounds — fun for kids who speak any language. 🔔', '',
    `🎉 New Shorts every day on ${KANAL} — subscribe and join the party!`, '', '#shorts #railroadcrossing #踏切アニメ #fumikiri #trainsforkids #RailroadCrossingParty'].join('\n');
  const et = [...etiketler, 'railroad crossing', '踏切アニメ', 'fumikiri', 'railroad crossing animation', '3d cartoon for kids', 'funny railroad crossing', 'train cartoon for kids', 'kids shorts'];
  let n = 0; const temiz = [...new Set(et)].filter(t => (n += t.length + (t.includes(' ') ? 3 : 1)) <= 450);
  return { baslik, aciklama, etiketler: temiz };
}

// uzun 3D bölüm meta'sı: bölüm işaretleri (chapters) gunluk.mjs'te bolumIsaretleri ile eklenir
export function ucUzunMeta(b, etiketler = []) {
  let baslik = `【踏切アニメ】${b.baslik_jp} 🚦 ${b.baslik_en} | Railroad Crossing Cartoon`; if (baslik.length > 100) baslik = `【踏切アニメ】${b.baslik_jp} 🚦 ${b.baslik_en}`.slice(0, 100);
  const aciklama = [`${b.baslik_en} — a wordless 3D railroad crossing cartoon for kids. 🚦🚃`, '踏切カンカンの3Dアニメ！光って、鳴って、大冒険！', 'No words, just sounds — fun for kids who speak any language. 🔔', '',
    '🚃 Railroad crossing animation for kids · 踏切アニメ カンカン · Kartun perlintasan kereta api · Dibujos animados de paso a nivel', '', `🎉 New videos every day on ${KANAL} — subscribe and join the party!`, '', '#railroadcrossing #踏切アニメ #fumikiri #kidscartoon #RailroadCrossingParty'].join('\n');
  const et = [...etiketler, 'railroad crossing', '踏切アニメ', 'fumikiri', 'railroad crossing animation', '3d cartoon for kids', 'railroad crossing cartoon', 'train cartoon for kids', 'funny railroad crossing', '踏切 カンカン'];
  let n = 0; const temiz = [...new Set(et)].filter(t => (n += t.length + (t.includes(' ') ? 3 : 1)) <= 450);
  return { baslik, aciklama, etiketler: temiz };
}
