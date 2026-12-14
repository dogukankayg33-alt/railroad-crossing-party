// Katalog kimlikleri kolaj motoruyla tutarlı mı, yedek planlar ve onarım geçerli mi?
import fs from 'node:fs';
import { KARAKTER_IDLERI, ARKAPLAN_IDLERI, TIP_IDLERI, uyumluArkaplan } from '../src/katalog.mjs';
import { yedekHikaye } from '../src/yedek-hikaye.mjs';
import { onar, uzunMeta, shortMeta } from '../src/bolum.mjs';

const motor = fs.readFileSync(new URL('../render/kolaj.html', import.meta.url), 'utf8');
let hata = 0;
const kontrol = (ok, msg) => { if (!ok) { hata++; console.error('✗', msg); } };
const varMi = id => new RegExp(`(^|[{,\\s])'?${id.replace('-', '\\-')}'?:`, 'm').test(motor);

for (const id of KARAKTER_IDLERI) kontrol(varMi(id), `karakter "${id}" motorda yok`);
for (const id of ARKAPLAN_IDLERI) {
  kontrol(varMi(id), `arka plan "${id}" motorda yok`);
  kontrol(fs.existsSync(new URL(`../render/arkaplan/${id}.jpg`, import.meta.url)), `arka plan dosyası yok: ${id}.jpg`);
}
for (const id of TIP_IDLERI) kontrol(new RegExp(`${id}:seg`).test(motor), `bölüm tipi "${id}" motorda yok`);

for (let s = 1; s <= 150; s++) {
  const ep = onar(yedekHikaye(s * 7919, 8), { parcaSayisi: 8, uzunDakika: 12, tarih: '2026-12-14' });
  kontrol(ep.uzun.parcalar.length === 8, `seed ${s}: parça sayısı`);
  kontrol(['kosu', 'kovala', 'muz', 'sayim'].includes(ep.uzun.parcalar[0].tip), `seed ${s}: ilk parça kanca değil`);
  for (const p of ep.uzun.parcalar) kontrol(uyumluArkaplan(p.tip).includes(p.arkaplan), `seed ${s}: ${p.tip} için uyumsuz arka plan ${p.arkaplan}`);
  kontrol(uzunMeta(ep).baslik.length <= 100 && shortMeta(ep.shortlar[0], ep).baslik.length <= 100, `seed ${s}: başlık çok uzun`);
  kontrol(ep.shortlar[0].ep.kisa === true, `seed ${s}: short dikey değil`);
}
const bozuk = onar({ bolumler: [{ tip: 'yok', arkaplan: 'yok', kadro: ['x'] }, { tip: 'kosu', arkaplan: 'ray-col' }] }, { parcaSayisi: 4, uzunDakika: 6 });
kontrol(bozuk.uzun.parcalar.length === 4 && ['kosu','sayim'].includes(bozuk.uzun.parcalar[0].tip) && bozuk.uzun.parcalar.every(p => uyumluArkaplan(p.tip).includes(p.arkaplan)) && bozuk.uzun.parcalar.every(p => p.kadro.length >= 3), 'onar bozuk girdiyi düzeltemedi');

console.log(hata ? `${hata} hata` : 'Tüm testler geçti ✓');
process.exit(hata ? 1 : 0);
