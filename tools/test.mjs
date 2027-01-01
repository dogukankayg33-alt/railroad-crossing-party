// Katalog kimlikleri kolaj motoruyla tutarlı mı, yedek planlar ve onarım geçerli mi?
import fs from 'node:fs';
import { KARAKTER_IDLERI, ARKAPLAN_IDLERI, TIP_IDLERI, uyumluArkaplan } from '../src/katalog.mjs';
import { yedekKurgu, kurguOnar, MEKAN_IDLERI, HIKAYE_IDLERI } from '../src/kurgu.mjs';
import { uzunMeta, shortMeta } from '../src/bolum.mjs';
import { ucOnar, ucYedek, ucMeta, ucUzunMeta, SAHNE_SAYISI, KALIPLAR as UC_KALIP, ARKAPLANLAR as UC_ARKA } from '../src/uc-plan.mjs';
const sahneler = fs.readFileSync(new URL('../render/sahneler.js', import.meta.url), 'utf8');

const motor = fs.readFileSync(new URL('../render/kolaj.html', import.meta.url), 'utf8') + fs.readFileSync(new URL('../render/renkliler.js', import.meta.url), 'utf8');
let hata = 0;
const kontrol = (ok, msg) => { if (!ok) { hata++; console.error('✗', msg); } };
const varMi = id => new RegExp(`(^|[{,\\s])'?${id.replace('-', '\\-')}'?:`, 'm').test(motor);

for (const id of KARAKTER_IDLERI) kontrol(varMi(id), `karakter "${id}" motorda yok`);
for (const id of ARKAPLAN_IDLERI) {
  kontrol(varMi(id), `arka plan "${id}" motorda yok`);
  kontrol(fs.existsSync(new URL(`../render/arkaplan/${id}.jpg`, import.meta.url)), `arka plan dosyası yok: ${id}.jpg`);
}
for (const id of TIP_IDLERI) kontrol(new RegExp(`${id}:seg`).test(motor), `bölüm tipi "${id}" motorda yok`);

kontrol(/SEGLER\.hikaye\s*=/.test(sahneler), 'sahneler.js hikaye tipini kaydetmiyor');
kontrol(/<script src="sahneler.js">/.test(motor), 'kolaj.html sahneler.js yüklemiyor');
const motorTipleri = [...TIP_IDLERI, 'hikaye'];
for (let s = 1; s <= 150; s++) {
  const ham = yedekKurgu(s * 7919, s % 3 ? [] : [{ turler: ['toplanma', 'yol_tripi'] }], 5);
  const ep = kurguOnar(ham, { hikayeSayisi: 5, tarih: '2026-12-15' });
  kontrol(ep.uzun.parcalar.length >= 30, `seed ${s}: sahne az (${ep.uzun.parcalar.length})`);
  kontrol(ep.turler.every(t => HIKAYE_IDLERI.includes(t)), `seed ${s}: bilinmeyen hikâye türü`);
  let onceki = null;
  for (const p of ep.uzun.parcalar) {
    kontrol(motorTipleri.includes(p.tip), `seed ${s}: motorda olmayan tip ${p.tip}`);
    kontrol(MEKAN_IDLERI.includes(p.arkaplan), `seed ${s}: bilinmeyen mekân ${p.arkaplan}`);
    if (['kovala', 'tren'].includes(p.tip)) kontrol(p.arkaplan.startsWith('ray-'), `seed ${s}: ${p.tip} raysız mekânda`);
    if (['katil', 'hediye'].includes(p.olay)) kontrol(!!p.yeni, `seed ${s}: ${p.olay} sahnesinde yeni karakter yok`);
    kontrol(p.arkaplan !== onceki, `seed ${s}: aynı mekân üst üste`); onceki = p.arkaplan;
  }
  kontrol(uzunMeta(ep).baslik.length <= 100 && shortMeta(ep.shortlar[0], ep).baslik.length <= 100, `seed ${s}: başlık çok uzun`);
  kontrol(ep.shortlar[0].ep.kisa === true && ep.shortlar[0].ep.parcalar.length >= 4 && ep.shortlar[0].ep.parcalar.length <= 6, `seed ${s}: short yapısı`);
  { const h = ep.hikayeVideolari?.[0]; kontrol(h && h.ep.kisa === false && h.ep.parcalar.at(-1).olay === 'final' && h.ad && h.ep.parcalar[0].hseed !== ep.shortlar[0].ep.parcalar[0].hseed, `seed ${s}: hikâye videosu`); }
}
const bozuk = kurguOnar({ hikayeler: [{ tur: 'yok', sahneler: [{ olay: 'katil', arkaplan: 'yok', kadro: ['x'] }, { olay: 'kovala', arkaplan: 'mekan-ay' }, {}, { olay: 'hediye', yeni: 'kanka', kadro: ['kanka'] }] }] }, { hikayeSayisi: 2 });
kontrol(bozuk.uzun.parcalar.at(-1).olay === 'final' && bozuk.uzun.parcalar.every(p => MEKAN_IDLERI.includes(p.arkaplan) && p.kadro.length >= 1) && bozuk.uzun.parcalar[1].arkaplan.startsWith('ray-') && bozuk.uzun.parcalar[0].olay === 'yuru', 'kurguOnar bozuk girdiyi düzeltemedi');
// 3D Shorts: kalıplar motorda, arka planlar diskte, onarım/yedek plan geçerli
const uc3d = fs.readFileSync(new URL('../render/uc3d.js', import.meta.url), 'utf8');
for (const k of Object.keys(UC_KALIP)) kontrol(uc3d.includes('KALIP.' + k + ' ='), `3D kalıp "${k}" motorda yok`);
for (const a of UC_ARKA) kontrol(fs.existsSync(new URL(`../render/arkaplan/${a}.jpg`, import.meta.url)), `3D arka plan dosyası yok: ${a}.jpg`);
for (const t of [1, 2, 3]) { const p = ucOnar(ucYedek(t, 4), { adet: 4, tarih: '2027-01-0' + t }); kontrol(p.shortlar.length === 4 && new Set(p.shortlar.map(s => s.kalip)).size === 4 && new Set(p.shortlar.map(s => s.arkaplan)).size === 4 && p.shortlar.every(s => s.seed > 0 && ucMeta(s).baslik.length <= 100), `3D yedek plan ${t}`) }
for (const t of [1, 2]) { const p = ucOnar(ucYedek(t, 2, [], 2), { adet: 2, bolum: 2, tarih: '2027-01-0' + t }); kontrol(p.bolumler.length === 2 && p.bolumler.every(b => b.sahneler.length === SAHNE_SAYISI && new Set(b.sahneler.map(x => x.kalip)).size === SAHNE_SAYISI && new Set(b.sahneler.map(x => x.arkaplan)).size === SAHNE_SAYISI && b.sahneler.every(x => x.kadro[0] === b.kahraman && x.kadro.length <= UC_KALIP[x.kalip].kadro) && ucUzunMeta(b).baslik.length <= 100) && p.bolumler[0].kahraman.govde + p.bolumler[0].kahraman.bas !== p.bolumler[1].kahraman.govde + p.bolumler[1].kahraman.bas, `3D uzun bölüm planı ${t}`) }
{ const p = ucOnar({ shortlar: [{ kalip: 'yok', arkaplan: 'yok', kadro: [{ govde: 'x', bas: 'karpuz' }] }, { kalip: 'kaos' }, { kalip: 'kaos' }] }, { adet: 3 }); kontrol(p.shortlar.every(s => UC_KALIP[s.kalip] && UC_ARKA.includes(s.arkaplan)) && p.shortlar[0].kadro[0].bas === 'karpuz' && p.shortlar[1].kalip !== p.shortlar[2].kalip, '3D ucOnar bozuk girdiyi düzeltemedi') }
console.log(hata ? `${hata} hata` : 'Tüm testler geçti ✓');
process.exit(hata ? 1 : 0);
