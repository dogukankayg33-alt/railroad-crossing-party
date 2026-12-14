// Claude'a ulaşılamazsa kanal yine o gün paylaşsın diye: rastgele ama dengeli günlük plan.
import { KARAKTER_IDLERI, TIP_IDLERI, uyumluArkaplan } from './katalog.mjs';

function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const sec = (R, a) => a[Math.floor(R() * a.length)];
const karistir = (R, a) => [...a].sort(() => R() - 0.5);

// her başlık videoda gerçekten olan bir sahneyi anlatır
const BASLIK = {
  kosu: ['走ってくる踏切たち', 'Railroad Crossings Running Straight at You!'],
  sayim: ['踏切カウントアップ大行進', 'Counting Railroad Crossings: Bigger and Bigger!'],
  yuruyus: ['踏切カンカン変身大作戦', 'Railroad Crossing Transformation Party!'],
  delik: ['穴に落ちてくしゃみする踏切', 'Crossings Fall in a Hole and Sneeze!'],
  meyve: ['フルーツ踏切に変身', 'Fruits Turn into Railroad Crossings!'],
  sahne: ['踏切ダンスショー', 'Railroad Crossing Dance Show!'],
  birlesme: ['巨大踏切が誕生', 'Crossings Merge into a GIANT Crossing!'],
  tren: ['踏切と電車がいっぱい', 'Railroad Crossings and Trains Passing By!'],
  muz: ['バナナの皮で転ぶ踏切', 'Railroad Crossings Slip on Banana Peels! 🍌'],
  domino: ['くしゃみでドミノ倒し', 'One Sneeze Knocks Over ALL the Crossings!'],
  trambolin: ['トランポリンで宇宙まで', 'Railroad Crossings on a Trampoline… Too High!'],
  kovala: ['電車から逃げろ！', 'RUN! The Train Is Chasing the Crossing!']
};

export function yedekHikaye(seed = Date.now(), parcaSayisi = 8) {
  const R = rng(seed);
  const KOMIK = ['muz', 'domino', 'trambolin', 'kovala', 'delik'];
  const ilk = sec(R, ['kosu', 'kovala', 'muz']);
  const tipler = [ilk, ...karistir(R, TIP_IDLERI.filter(t => t !== ilk))];
  while (tipler.length < parcaSayisi) { const t = sec(R, R() < .6 ? KOMIK : TIP_IDLERI); if (t !== tipler[tipler.length - 1]) tipler.push(t); }
  while (tipler.length < parcaSayisi) tipler.push(sec(R, TIP_IDLERI));
  const bolumler = tipler.slice(0, parcaSayisi).map(tip => ({ tip, arkaplan: sec(R, uyumluArkaplan(tip)), kadro: karistir(R, KARAKTER_IDLERI).slice(0, 3 + Math.floor(R() * 4)) }));
  const [jp, en] = BASLIK[sec(R, tipler.slice(0, Math.min(parcaSayisi, 3)))];
  return {
    baslik_jp: jp, baslik_en: en,
    aciklama: 'Colorful railroad crossing characters flash their lamps, ring their bells, transform and dance while trains pass by.',
    etiketler: ['railroad crossing meme', 'crossing animation', 'train animation for kids', 'fumikiri animation'],
    ozet: `yedek: ${tipler.slice(0, parcaSayisi).join(', ')}`,
    bolumler,
    shortlar: [{ baslik_en: en, ...bolumler.find(b => ['muz', 'kovala', 'domino', 'trambolin', 'kosu'].includes(b.tip)) }]
  };
}
