// ============================================================ DUYGULAR, KAZALAR, YÜRÜYÜŞ STİLLERİ (2026-12-17)
// Karakterlere yüz ifadesi (kaş, ağız, gözyaşı, ter), durum (ıslak, yanık, kızgın, yumru, bandaj, alev),
// 9 yürüyüş stili ve 8 yeni hikâye olayı: dere, yanma, islanma, kavga, korku, agla, carpma, ari.
// Yeni sesler sentezdir (indirme yok): çığlık, ağlama, kahkaha, sıçrama, cızırtı, tokat, yumruk, bonk...

// ---------------------------------------------------------------- yürüyüş stilleri
const STILLER = ['normal', 'mars', 'sinsi', 'paytak', 'sek', 'geri', 'sallan', 'kos', 'topal'];
const STIL_SES = { mars: 'mars', sinsi: 'sinsi', paytak: 'ordek', sek: 'boing', kos: 'kosu', topal: 'topal', geri: 'kazoo', sallan: 'palyaco' };
const STIL_HIZ = { kos: 6.5, sinsi: 2.2, mars: 3.6, sek: 2.6, paytak: 3.6, topal: 2.4, sallan: 2.8 };
function stilUygula(stil, s, t, j) {
  switch (stil) {
    case 'mars': return { adim: 1.7, faz: t * 7 + j * .2, kolA: .5 + .5 * Math.abs(Math.sin(t * 7)), zipla: Math.abs(Math.sin(t * 7)) * .35 };
    case 'sinsi': return { adim: .55, faz: t * 4.4 + j, sq: .08, rot: .13, kapak: .3 };
    case 'paytak': return { adim: .45, faz: t * 10 + j, rot: Math.sin(t * 10 + j) * .16 };
    case 'sek': return { adim: .8, faz: t * 6 + j, zipla: Math.abs(Math.sin(t * 6 + j * .8)) * 1.8 };
    case 'geri': return { faz: -(t * 8) + j, adim: 1.1, kolA: .25 };
    case 'sallan': return { faz: t * 7 + Math.sin(t * 3) * 2 + j, rot: Math.sin(t * 3 + j) * .22, adim: 1 };
    case 'kos': return { adim: 1.7, faz: t * 15 + j, rot: .18 * (s.yon || 1), kolA: .7 + .3 * Math.sin(t * 15) };
    case 'topal': { const ph = (t * 5 + j) % (Math.PI * 2); return { adim: .9, faz: t * 5 + j, zipla: Math.max(0, Math.sin(ph)) * .5, rot: Math.sin(ph) * .08 } }
  }
  return {};
}

// ---------------------------------------------------------------- göz: kaş, gözyaşı, ter, sersem spirali
const _lamba = lamba;
lamba = function (x, y, r, acik, c, o = {}) { _lamba(x, y, r, acik, c, o); if (o.duygu && r > .3 && !o.lens) gozDuygu(x, y, r, o) };
function kas(x, y, r, egim) {
  g.save(); g.translate(x, y); g.rotate(egim); g.strokeStyle = '#121212'; g.lineWidth = r * .32; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-r * .85, 0); g.quadraticCurveTo(0, -r * .28, r * .85, 0); g.stroke(); g.restore();
}
const KAS = { kizgin: [.55, 1.35], agla: [-.45, 1.45], uzgun: [-.4, 1.4], korku: [-.25, 1.8], ciglik: [-.2, 1.85], sasir: [0, 1.85], sersem: [-.15, 1.5], yanik: [-.2, 1.6], islak: [-.4, 1.45] };
function gozDuygu(x, y, r, o) {
  const d = o.duygu, t = o.zaman || 0, s = x < -.05 ? -1 : x > .05 ? 1 : 0, k = KAS[d];
  if (k) {
    const [a, yy] = k, by = y - r * yy;
    if (s) kas(x, by, r, -s * a);
    else { kas(x - r * .5, by, r * .6, a); kas(x + r * .5, by, r * .6, -a) }
  }
  if (d === 'agla') { // iki yana fışkıran gözyaşı
    for (let i = 0; i < 12; i++) {
      const p = ((t * 2.3 + i / 12) % 1), yon = s || (i % 2 ? 1 : -1);
      const px = x + yon * (r * .55 + p * r * 3.4), py = y + r * .55 - p * r * 1.1 + p * p * r * 4.2;
      g.fillStyle = `rgba(90,170,255,${.95 - p * .5})`; g.beginPath(); g.ellipse(px, py, r * .2 * (1 - p * .35), r * .26 * (1 - p * .35), 0, 0, 7); g.fill();
    }
    g.fillStyle = 'rgba(120,190,255,.75)'; g.beginPath(); g.roundRect(x + (s || 1) * r * .45 - r * .12, y + r * .5, r * .24, r * 1.6, r * .12); g.fill();
  }
  if ((d === 'korku' || d === 'ciglik') && s >= 0) { const q = (t * 1.2) % 1; g.fillStyle = 'rgba(150,210,255,.9)'; g.beginPath(); g.ellipse(x + r * 1.45, y - r * .9 + q * r * 1.4, r * .22, r * .32, 0, 0, 7); g.fill() }
  if (d === 'sersem') {
    g.save(); g.translate(x, y); g.rotate(t * 9 * (s || 1)); g.strokeStyle = 'rgba(20,20,20,.85)'; g.lineWidth = r * .14; g.beginPath();
    for (let a = 0; a < 14; a += .3) { const rr = r * .07 * a; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) } g.stroke(); g.restore();
  }
}

// ---------------------------------------------------------------- ağız (her baş tipinde yaklaşık yeri)
const AGIZ_TUR = { agla: 'agla', ciglik: 'ciglik', korku: 'o', kizgin: 'dis', uzgun: 'uzgun', mutlu: 'gulus', sasir: 'o', sersem: 'dalga', yanik: 'o', islak: 'uzgun' };
const AGIZ_YER = { cift: [0, -.3, 1], tek: [0, -.05, 1.1], kutu: [0, -2.08, .85], kule: [0, -.25, .8], izgara: [0, -.02, .9], halka: [0, -1.2, .75] };
function agizYeri(bas, sp) {
  if (bas !== 'nesne') return AGIZ_YER[bas];
  if (['trafik', 'yaya', 'kamera', 'hoparlor'].includes(sp.nesne)) return null;
  const goz = GOZ[sp.nesne] || [[-.62, -.1, .5], [.62, -.1, .5]];
  const alt = Math.max(...goz.map(e => e[1] + e[2]));
  return [0, -1.9 + Math.min(1.25, alt + .42), .9];
}
function agizCiz(x, y, s, tur, t) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; g.lineJoin = 'round';
  const ic = () => { g.fillStyle = '#3b0a0a'; g.fill(); g.strokeStyle = '#140303'; g.lineWidth = .07; g.stroke() };
  const dil = (yy, w) => { g.save(); g.clip(); g.fillStyle = '#ff6b81'; g.beginPath(); g.ellipse(0, yy, w, w * .55, 0, 0, 7); g.fill(); g.restore() };
  if (tur === 'ciglik') { const h = .42 * (1 + .12 * Math.sin(t * 38)); g.beginPath(); g.ellipse(0, .05, .27, h, 0, 0, 7); ic(); g.beginPath(); g.ellipse(0, .05, .27, h, 0, 0, 7); dil(h * .75, .2) }
  else if (tur === 'agla') { const w = .42, tr = Math.sin(t * 14) * .03; g.beginPath(); g.moveTo(-w, .22 + tr); g.quadraticCurveTo(0, -.32, w, .22 - tr); g.quadraticCurveTo(0, .02, -w, .22 + tr); ic() }
  else if (tur === 'o') { g.beginPath(); g.ellipse(0, 0, .14, .19, 0, 0, 7); ic() }
  else if (tur === 'uzgun') { g.strokeStyle = 'rgba(40,8,8,.9)'; g.lineWidth = .11; g.beginPath(); g.arc(0, .32, .3, Math.PI + .5, -.5); g.stroke() }
  else if (tur === 'gulus') { g.beginPath(); g.moveTo(-.36, -.05); g.quadraticCurveTo(0, -.02, .36, -.05); g.quadraticCurveTo(.3, .42, 0, .44); g.quadraticCurveTo(-.3, .42, -.36, -.05); ic(); g.beginPath(); g.moveTo(-.36, -.05); g.quadraticCurveTo(.3, .42, .36, -.05); dil(.36, .17) }
  else if (tur === 'dis') { g.rotate(Math.sin(t * 30) * .05); g.fillStyle = '#fbfbf6'; g.strokeStyle = '#140303'; g.lineWidth = .07; g.beginPath(); g.roundRect(-.34, -.1, .68, .24, .06); g.fill(); g.stroke(); g.lineWidth = .04; g.beginPath(); for (const xx of [-.17, 0, .17]) { g.moveTo(xx, -.1); g.lineTo(xx, .14) } g.moveTo(-.34, .02); g.lineTo(.34, .02); g.stroke() }
  else if (tur === 'dalga') { g.strokeStyle = 'rgba(40,8,8,.9)'; g.lineWidth = .09; g.beginPath(); for (let i = 0; i <= 12; i++) { const xx = -.34 + i * .057; g.lineTo(xx, Math.sin(i * 1.3 + t * 8) * .06) } g.stroke() }
  g.restore();
}
for (const k of Object.keys(BAS)) { const asil = BAS[k]; BAS[k] = function (sp, st) { asil(sp, st); const tur = st && AGIZ_TUR[st.duygu]; if (tur) { const y = agizYeri(k, sp); if (y) agizCiz(y[0], y[1], y[2], tur, st.zaman || 0) } } }

// ---------------------------------------------------------------- karakter durumları (ciz sarmalayıcı)
function alevCiz(x, y, s, t, a = 1) {
  if (s < 1 || a <= 0) return; g.save(); g.globalAlpha *= a;
  const gz = g.createRadialGradient(x, y, 0, x, y, s * .9); gz.addColorStop(0, 'rgba(255,150,40,.45)'); gz.addColorStop(1, 'rgba(255,120,20,0)'); g.fillStyle = gz; g.beginPath(); g.ellipse(x, y, s * .9, s * .3, 0, 0, 7); g.fill();
  for (const [sc, c1, c2] of [[1, '#c81e00', '#ff5a00'], [.7, '#ff7a00', '#ffb300'], [.42, '#ffd23a', '#fff6c8']]) for (let i = 0; i < 5; i++) {
    const ph = t * (8 + i * 1.3) + i * 1.9 + sc * 3, hx = x + (i - 2) * s * .15 * sc + Math.sin(ph) * s * .04, hh = s * sc * (.72 + .28 * Math.sin(ph * 1.4)) * (1 - Math.abs(i - 2) * .2), w = s * .17 * sc, tip = hx + Math.sin(ph * 1.7) * w * .9;
    const gr = g.createLinearGradient(0, y, 0, y - hh); gr.addColorStop(0, c1); gr.addColorStop(.55, c2); gr.addColorStop(1, rgba(c2, 0)); g.fillStyle = gr;
    g.beginPath(); g.moveTo(hx - w, y); g.bezierCurveTo(hx - w * 1.25, y - hh * .45, tip - w * .35, y - hh * .72, tip, y - hh); g.bezierCurveTo(tip + w * .35, y - hh * .72, hx + w * 1.25, y - hh * .45, hx + w, y); g.quadraticCurveTo(hx, y + w * .45, hx - w, y); g.fill();
  }
  for (let i = 0; i < 6; i++) { const p = (t * .9 + i / 6) % 1; g.fillStyle = `rgba(255,${150 + i * 15},40,${1 - p})`; g.beginPath(); g.arc(x + Math.sin(i * 2.1 + t * 3) * s * .35, y - s * (.3 + p * 1.1), s * .03 * (1 - p * .5), 0, 7); g.fill() }
  g.restore(); parilti(x, y - s * .3, s * 1.3, '#ff8c1a', .55 * a);
}
function dumanSutun(x, y, s, a, t) { g.save(); for (let i = 0; i < 5; i++) { const p = (t * .55 + i / 5) % 1; g.globalAlpha = a * .55 * (1 - p); g.fillStyle = '#4a4a4a'; g.beginPath(); g.arc(x + Math.sin(t * 2 + i * 1.7) * s * .25 * p, y - p * s * 2.2, s * (.18 + p * .32), 0, 7); g.fill() } g.restore() }
function damlalar(x, gy, k, a, t) {
  g.save(); g.fillStyle = `rgba(70,140,255,${.28 * a})`; g.beginPath(); g.ellipse(x, gy + k * .1, k * 2.6, k * .45, 0, 0, 7); g.fill();
  for (let i = 0; i < 7; i++) { const p = (t * 1.7 + i * .37) % 1, dx = (i - 3) * k * .55, y0 = gy - k * (2.5 + (i % 3) * 2.2); g.fillStyle = `rgba(110,180,255,${a * .9})`; g.beginPath(); g.ellipse(x + dx, y0 + p * (gy - y0), k * .13, k * .2, 0, 0, 7); g.fill() }
  g.restore();
}
function buharPuf(x, y, k, t) { g.save(); for (const sn of [-1, 1]) for (let i = 0; i < 3; i++) { const p = (t * 1.6 + i / 3) % 1; g.fillStyle = `rgba(255,255,255,${.8 * (1 - p)})`; g.beginPath(); g.arc(x + sn * k * (1 + p * 1.6), y - p * k * 2.4, k * (.35 + p * .7), 0, 7); g.fill() } g.restore() }
function yumruCiz(x, y, k, a) { if (a <= 0) return; const r = k * .5 * a; const gr = g.createRadialGradient(x - r * .3, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, '#ffc2c2'); gr.addColorStop(.6, '#ff5c6a'); gr.addColorStop(1, '#c2213a'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.fill() }
function bandajCiz(x, y, k) { g.save(); g.translate(x, y); for (const a of [.6, -.6]) { g.save(); g.rotate(a); g.fillStyle = '#f2cf9a'; g.strokeStyle = '#b8945c'; g.lineWidth = k * .08; g.beginPath(); g.roundRect(-k * 1.1, -k * .3, k * 2.2, k * .6, k * .25); g.fill(); g.stroke(); g.fillStyle = '#d9b37a'; for (const d of [-.3, 0, .3]) { g.beginPath(); g.arc(d * k, 0, k * .06, 0, 7); g.fill() } g.restore() } g.restore() }
function kalpler(x, y, k, t, a) { for (let i = 0; i < 4; i++) { const p = (t * .7 + i / 4) % 1; g.save(); g.globalAlpha *= a * (1 - p); const xx = x + Math.sin(i * 2.4 + t * 2) * k * 2, yy = y - p * k * 5; if (!sprKutu('efekt-kalp', xx, yy, k * 1.6 * (.7 + p * .5))) { g.fillStyle = '#ff3d6e'; g.beginPath(); g.arc(xx - k * .3, yy, k * .35, 0, 7); g.arc(xx + k * .3, yy, k * .35, 0, 7); g.moveTo(xx - k * .62, yy + k * .1); g.lineTo(xx, yy + k * .8); g.lineTo(xx + k * .62, yy + k * .1); g.fill() } g.restore() } }
const _ciz = ciz;
ciz = function (sp, x, gy, h, st = {}) {
  const t = st.zaman || 0;
  if (st.titre) x += Math.sin(t * 63 + x * .013) * h * .014 * st.titre;
  const f = [];
  if (st.yanik > 0) f.push(`brightness(${(1 - .7 * st.yanik).toFixed(2)})`, `sepia(${(.35 * st.yanik).toFixed(2)})`);
  if (st.islak > 0) f.push(`saturate(${(1 + .4 * st.islak).toFixed(2)})`, `brightness(${(1 - .12 * st.islak).toFixed(2)})`);
  if (st.kizar > 0) f.push(`sepia(${(.55 * st.kizar).toFixed(2)})`, `saturate(${(1 + 2.4 * st.kizar).toFixed(2)})`, 'hue-rotate(-25deg)');
  if (st.siluet) f.push('brightness(0)');
  const once = g.filter; if (f.length) g.filter = (once && once !== 'none' ? once + ' ' : '') + f.join(' ');
  _ciz(sp, x, gy, h, st); g.filter = once;
  if (st.siluet || (st.alfa != null && st.alfa < .5)) return;
  const k = h / 10 * (sp.boy || 1), rot = st.rot || 0, sq = st.sq || 0;
  const nokta = yy => [x + Math.sin(rot) * yy * k * (1 - sq), gy - Math.cos(rot) * yy * k * (1 - sq) - (st.zipla || 0) * k];
  const [bx, by] = nokta(8.4);
  if (st.islak > 0) damlalar(x, gy, k, st.islak, t);
  if (st.yanik > 0) dumanSutun(bx, by, k * 2, st.yanik, t);
  if (st.alev > 0) { const [ax, ay] = nokta(st.alevY ?? 4.8); alevCiz(ax, ay, k * 3.2 * st.alev, t) }
  if (st.buhar) buharPuf(bx, by, k, t);
  if (st.yumru > 0) { const [ux, uy] = nokta(9.3); yumruCiz(ux + k * .6, uy, k * 1.4, st.yumru) }
  if (st.bandaj) { const [ux, uy] = nokta(8.9); bandajCiz(ux - k * .9, uy, k * .9) }
  if (st.kalp > 0) kalpler(bx, by, k, t, st.kalp);
};

// ---------------------------------------------------------------- dünya efektleri
function sicrat(x, y, s, p, n = 18, seed = 3) {
  if (p <= 0 || p >= 1) return; const R = RNG(seed); g.save();
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (R() - .5) * 2.3, v = s * (1.6 + R() * 2.2), px = x + Math.cos(a) * v * p, py = y + Math.sin(a) * v * p + p * p * s * 4.5; g.fillStyle = `rgba(${150 + R() * 60 | 0},${200 + R() * 40 | 0},255,${1 - p})`; g.beginPath(); g.ellipse(px, py, s * .07, s * .11, a, 0, 7); g.fill() }
  g.strokeStyle = `rgba(230,245,255,${.9 * (1 - p)})`; g.lineWidth = s * .06; g.beginPath(); g.ellipse(x, y, s * (.3 + p * 1.6), s * (.08 + p * .3), 0, 0, 7); g.stroke(); g.restore();
}
function kabarcik(x, y, s, t, a = 1) { for (let i = 0; i < 6; i++) { const p = (t * 1.3 + i / 6) % 1; g.strokeStyle = `rgba(230,245,255,${a * (1 - p)})`; g.lineWidth = s * .03; g.beginPath(); g.arc(x + Math.sin(i * 1.9 + t * 4) * s * .3, y - p * s * 1.4, s * (.05 + (i % 3) * .03), 0, 7); g.stroke() } }
function dereCiz(x0, x1, ys, yb, t) {
  const cx = (x0 + x1) / 2, cy = (ys + yb) / 2, rx = (x1 - x0) / 2, ry = (yb - ys) / 2, kn = ry * .22; g.save();
  g.fillStyle = '#5e4326'; g.beginPath(); g.ellipse(cx, cy + kn * .3, rx + kn * 1.6, ry + kn * 1.3, 0, 0, 7); g.fill();
  const gr = g.createLinearGradient(0, ys, 0, yb); gr.addColorStop(0, '#2c6fae'); gr.addColorStop(.5, '#3fa3e8'); gr.addColorStop(1, '#1d5a96');
  g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill(); g.clip();
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = H * .0035;
  for (let r = 0; r < 6; r++) { const yy = ys + (r + .6) * (yb - ys) / 6.5, o = (t * rx * .25 * (1 + r * .15)) % (rx * .3); g.beginPath(); for (let xx = x0 - rx * .3 + o; xx < x1; xx += rx * .3) { g.moveTo(xx, yy); g.quadraticCurveTo(xx + rx * .075, yy - ry * .06, xx + rx * .15, yy) } g.stroke() }
  const sp = g.createRadialGradient(cx - rx * .3, cy - ry * .3, 0, cx - rx * .3, cy - ry * .3, rx * .6); sp.addColorStop(0, 'rgba(255,255,255,.35)'); sp.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sp; g.fillRect(x0, ys, x1 - x0, yb - ys); g.restore();
  for (const [xx, yy, ss] of [[x0 + rx * .1, cy - ry * .6, 1], [x1 - rx * .15, cy + ry * .55, .8], [x1 - rx * .05, cy - ry * .4, .6]]) { g.fillStyle = '#80838a'; g.beginPath(); g.ellipse(xx, yy, kn * 2.2 * ss, kn * 1.3 * ss, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(xx - kn * .5 * ss, yy - kn * .4 * ss, kn * .9 * ss, kn * .4 * ss, 0, 0, 7); g.fill() }
}
function kampAtesi(x, gy, s, t) {
  g.save(); g.fillStyle = '#5b3a1a'; for (const a of [-.35, .35]) { g.save(); g.translate(x, gy - s * .08); g.rotate(a); g.beginPath(); g.roundRect(-s * .55, -s * .07, s * 1.1, s * .14, s * .06); g.fill(); g.restore() }
  g.fillStyle = '#777'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(x + (i - 3) * s * .17, gy, s * .09, s * .06, 0, 0, 7); g.fill() } g.restore();
  alevCiz(x, gy - s * .1, s * 1.05, t); if (SPR['efekt-kivilcim']) { g.save(); g.globalAlpha = .5 + .5 * Math.sin(t * 7); sprKutu('efekt-kivilcim', x, gy - s * .9, s * .6); g.restore() }
}
function bulutCiz(x, y, s, t, yuz = 'uzgun', a = 1) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x + Math.sin(t * 2.2) * s * .05, y);
  const gr = g.createLinearGradient(0, -s * .6, 0, s * .45); gr.addColorStop(0, '#9aa3b2'); gr.addColorStop(1, '#4b5262'); g.fillStyle = gr;
  g.beginPath(); for (const [cx, cy, r] of [[-.55, .1, .38], [-.2, -.18, .48], [.25, -.12, .44], [.6, .1, .34], [0, .15, .42]]) { g.moveTo(cx * s + r * s, cy * s); g.arc(cx * s, cy * s, r * s, 0, 7) } g.fill();
  for (const sn of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(sn * s * .2, 0, s * .1, s * .12, 0, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(sn * s * .2, s * .03, s * .05, 0, 7); g.fill();
    g.strokeStyle = '#1c1c1c'; g.lineWidth = s * .04; g.beginPath(); const e = yuz === 'kizgin' ? -sn * .5 : yuz === 'mutlu' ? 0 : sn * .35; g.save(); g.translate(sn * s * .2, -s * .17); g.rotate(e); g.moveTo(-s * .1, 0); g.lineTo(s * .1, 0); g.restore(); g.stroke() }
  g.strokeStyle = '#1c1c1c'; g.lineWidth = s * .035; g.beginPath(); if (yuz === 'mutlu') g.arc(0, s * .12, s * .1, .2, Math.PI - .2); else g.arc(0, s * .24, s * .09, Math.PI + .3, -.3); g.stroke();
  g.restore();
}
function yagmurCiz(x, y0, y1, w, t, a = 1) { if (a <= 0) return; g.save(); g.strokeStyle = `rgba(170,205,255,${.8 * a})`; g.lineWidth = H * .003; g.lineCap = 'round'; const L = y1 - y0;
  for (let i = 0; i < 26; i++) { const xx = x + (((i * .6180339) % 1) - .5) * w, p = (t * 1.9 + i * .37) % 1, yy = y0 + p * L; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx - H * .004, yy + H * .03); g.stroke(); if (p > .9) { g.beginPath(); g.ellipse(xx, y1, H * .01, H * .003, 0, Math.PI, 0); g.stroke() } } g.restore() }
function gokkusagi(x, y, r, a) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.lineWidth = r * .07; for (let i = 0; i < 6; i++) { g.strokeStyle = GK[i]; g.beginPath(); g.arc(x, y, r * (1 - i * .07), Math.PI, 0); g.stroke() } g.restore() }
function ariCiz(x, y, s, t, i, yon = 1) {
  g.save(); g.translate(x, y); g.scale(yon, 1); g.rotate(Math.sin(t * 20 + i) * .15);
  g.fillStyle = 'rgba(235,245,255,.75)'; const k = .4 + .6 * Math.abs(Math.sin(t * 55 + i)); for (const sx of [-.1, .15]) { g.beginPath(); g.ellipse(sx * s, -s * .45, s * .22, s * .38 * k, -.3, 0, 7); g.fill() }
  g.fillStyle = '#ffcc00'; g.beginPath(); g.ellipse(0, 0, s * .55, s * .38, 0, 0, 7); g.fill();
  g.save(); g.clip(); g.fillStyle = '#1b1b1b'; for (const sx of [-.2, .12]) g.fillRect(sx * s, -s * .4, s * .14, s * .8); g.restore();
  g.fillStyle = '#1b1b1b'; g.beginPath(); g.moveTo(-s * .55, -s * .05); g.lineTo(-s * .8, 0); g.lineTo(-s * .55, s * .07); g.fill(); g.beginPath(); g.arc(s * .55, -s * .05, s * .17, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(s * .6, -s * .1, s * .06, 0, 7); g.fill(); g.restore();
}
function tabelaDirek(x, gy, h, sal) {
  g.save(); g.translate(x, gy); g.rotate(sal); const w = h * .045, gr = g.createLinearGradient(-w, 0, w, 0); gr.addColorStop(0, '#6d7178'); gr.addColorStop(.5, '#c9ccd2'); gr.addColorStop(1, '#5a5e64');
  g.fillStyle = gr; g.fillRect(-w / 2, -h, w, h); if (!sprKutu('levha-sekizgen', 0, -h, h * .36)) { g.fillStyle = '#d8202a'; g.beginPath(); g.arc(0, -h, h * .17, 0, 7); g.fill() } g.restore();
}
const pow = (x, y, s, p) => { if (p <= 0 || p >= 1) return; g.save(); g.globalAlpha = 1 - p * p; g.translate(x, y); g.rotate(p * .6); if (!sprKutu('efekt-patlama', 0, 0, s * (.6 + p * .6))) yildizCiz(0, 0, s * .4, '#ffd60a'); g.restore() };

// ---------------------------------------------------------------- sesler (sentez)
function sesAgiz(S, t, d, f, v, { f2, vib = 6, vibD = .03, formant = [1000, 2600], tip = 'sawtooth', trem = 0 } = {}) {
  const { ac, o } = S; const os = ac.createOscillator(); os.type = tip; os.frequency.setValueAtTime(f * .8, t); os.frequency.linearRampToValueAtTime(f, t + .08); if (f2) os.frequency.linearRampToValueAtTime(f2, t + d);
  const lf = ac.createOscillator(); lf.frequency.value = vib; const lg = ac.createGain(); lg.gain.value = f * vibD; lf.connect(lg); lg.connect(os.frequency);
  const gg = ac.createGain(); gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(v, t + .04); gg.gain.setValueAtTime(v, t + d * .75); gg.gain.linearRampToValueAtTime(0, t + d);
  let son = gg; if (trem) { const tg = ac.createGain(); const tl = ac.createOscillator(); tl.frequency.value = trem; const td = ac.createGain(); td.gain.value = .45; tl.connect(td); td.connect(tg.gain); tg.gain.value = .55; gg.connect(tg); son = tg; tl.start(t); tl.stop(t + d + .05) }
  for (const [i, ff] of formant.entries()) { const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = ff; bp.Q.value = 3 + i * 2; const fg = ac.createGain(); fg.gain.value = i ? .6 : 1; son.connect(bp); bp.connect(fg); fg.connect(o) }
  os.connect(gg); os.start(t); lf.start(t); os.stop(t + d + .05); lf.stop(t + d + .05);
}
function rngT(t) { return RNG((t * 1000) | 0) }
const SES_EK = window.SES_EK = {
  ciglik(e, S) { const p = e.p || 1, d = e.d || 1.1; sesAgiz(S, S.t, d, 640 * p, S.v * .5, { f2: 560 * p, vib: 8, vibD: .04, formant: [1100, 2700] }); S.gur(S.t, d * .8, S.v * .12, S.o, { tip: 'highpass', f: 3000, att: .05 }) },
  agla(e, S) { const p = e.p || 1, d = e.d || 2; let tt = S.t; for (let i = 0; tt < S.t + d - .2; i++) { const L = Math.min(.75, S.t + d - tt); sesAgiz(S, tt, L, 540 * p, S.v * .45, { f2: 430 * p, vib: 5, vibD: .025, formant: [800, 1300], trem: 7 }); tt += L + .05; if (tt < S.t + d - .3) { S.gur(tt, .14, S.v * .25, S.o, { f: 1800, f2: 3200, q: 2, att: .1 }); tt += .18 } } },
  hickirik(e, S) { S.ton(S.t, 420 * (e.p || 1), .09, S.v * .35, S.o, 'triangle', 950 * (e.p || 1)); S.gur(S.t, .07, S.v * .25, S.o, { f: 2500, q: 2 }) },
  kahkaha(e, S) { const d = e.d || 1.3, p = e.p || 1; for (let tt = S.t, i = 0; tt < S.t + d; tt += .15, i++) sesAgiz(S, tt, .11, (360 - i * 6) * p, S.v * .38, { vib: 1, vibD: 0, formant: [850, 1800] }) },
  sicrama(e, S) { const { t, v, o } = S; S.gur(t, .7, v * 1.1, o, { tip: 'lowpass', f: 3200, f2: 350, att: .005 }); S.gur(t, .25, v * .6, o, { f: 900, q: .8 }); S.ton(t, 120, .25, v * .5, o, 'sine', 50); const R = rngT(t); for (let i = 0; i < 7; i++) S.ton(t + .12 + R() * .55, 500 + R() * 700, .07, v * .18, o, 'sine', 1300 + R() * 900) },
  blup(e, S) { const R = rngT(S.t); for (let tt = S.t; tt < S.t + (e.d || .8); tt += .1 + R() * .15) S.ton(tt, 260 + R() * 200, .08, S.v * .3, S.o, 'sine', 700 + R() * 500) },
  cizirti(e, S) { const R = rngT(S.t), d = e.d || 1.2; S.gur(S.t, d, S.v * .45, S.o, { tip: 'highpass', f: 4500, att: .02 }); for (let tt = S.t; tt < S.t + d; tt += .02 + R() * .05) S.gur(tt, .012, S.v * (.2 + R() * .3), S.o, { tip: 'highpass', f: 2500 + R() * 3000 }) },
  ates(e, S) { const R = rngT(S.t), d = e.d || 3; S.gur(S.t, d, S.v * .35, S.o, { tip: 'lowpass', f: 380, att: .4 }); for (let tt = S.t; tt < S.t + d; tt += .04 + R() * .12) S.gur(tt, .015, S.v * (.15 + R() * .35), S.o, { tip: 'bandpass', f: 1500 + R() * 3000, q: 2 }) },
  fwoosh(e, S) { S.gur(S.t, .7, S.v * .9, S.o, { f: 300, f2: 2400, q: .7, att: .03 }); S.ton(S.t, 90, .5, S.v * .5, S.o, 'sine', 45) },
  buhar(e, S) { S.gur(S.t, e.d || 1.2, S.v * .55, S.o, { tip: 'highpass', f: 5000, att: .03 }) },
  oksuruk(e, S) { for (const [k, dt] of [[1, 0], [.8, .22]]) { S.gur(S.t + dt, .14, S.v * .55 * k, S.o, { f: 650, q: 1.2, att: .005 }); S.ton(S.t + dt, 190, .12, S.v * .25 * k, S.o, 'sawtooth', 120) } },
  tokat(e, S) { S.gur(S.t, .06, S.v * 1.1, S.o, { tip: 'highpass', f: 1600, att: .001 }); S.gur(S.t, .04, S.v * .6, S.o, { f: 3200, q: 1.5, att: .001 }) },
  yumruk(e, S) { S.ton(S.t, 150, .2, S.v * .9, S.o, 'sine', 45); S.gur(S.t, .12, S.v * .7, S.o, { tip: 'lowpass', f: 900, att: .002 }); S.gur(S.t, .02, S.v * .5, S.o, { tip: 'highpass', f: 3000, att: .001 }) },
  bonk(e, S) { const p = e.p || 1; S.can(S.t, 640 * p, S.v * .7, .22, S.o, [[1, 1], [2.76, .35], [5.4, .12]]); S.ton(S.t, 200 * p, .15, S.v * .5, S.o, 'sine', 90); S.ton(S.t + .05, 900 * p, .5, S.v * .12, S.o, 'sine', 300 * p) },
  kavga(e, S) { const R = rngT(S.t), d = e.d || 3, k = ['tokat', 'yumruk', 'bonk', 'tokat', 'yumruk']; S.gur(S.t, d, S.v * .25, S.o, { f: 700, q: .6, att: .3 }); for (let tt = S.t; tt < S.t + d - .1; tt += .11 + R() * .16) { const f = SES_EK[k[Math.floor(R() * k.length)]]; f({ p: .8 + R() * .5 }, { ...S, t: tt, v: S.v * (.5 + R() * .4) }); if (R() < .12) SES_EK.ciglik({ d: .35, p: .8 + R() * .6 }, { ...S, t: tt, v: S.v * .5 }) } },
  homur(e, S) { const d = e.d || .8; const os = S.ac.createOscillator(); os.type = 'sawtooth'; os.frequency.value = 95 * (e.p || 1); const tl = S.ac.createOscillator(); tl.frequency.value = 24; const tg = S.ac.createGain(); tg.gain.value = 25; tl.connect(tg); tg.connect(os.frequency); const lp = S.ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 650; const gg = S.ac.createGain(); gg.gain.setValueAtTime(0, S.t); gg.gain.linearRampToValueAtTime(S.v * .45, S.t + .08); gg.gain.linearRampToValueAtTime(0, S.t + d); os.connect(lp); lp.connect(gg); gg.connect(S.o); os.start(S.t); tl.start(S.t); os.stop(S.t + d + .05); tl.stop(S.t + d + .05) },
  brr(e, S) { sesAgiz(S, S.t, e.d || .9, 170, S.v * .55, { vib: 1, vibD: 0, formant: [500, 900], trem: 28 }) },
  gok(e, S) { S.gur(S.t, .15, S.v * .6, S.o, { tip: 'highpass', f: 2000, att: .002 }); S.gur(S.t + .05, e.d || 1.6, S.v * 1, S.o, { tip: 'lowpass', f: 260, f2: 80, att: .05 }) },
  yagmur(e, S) { const R = rngT(S.t), d = e.d || 3; S.gur(S.t, d, S.v * .35, S.o, { f: 3000, q: .4, att: .3 }); for (let tt = S.t; tt < S.t + d; tt += .05 + R() * .08) S.ton(tt, 1800 + R() * 1500, .02, S.v * .08, S.o, 'sine') },
  vizilti(e, S) { const d = e.d || 2; for (const [f, k] of [[230, 1], [246, .7]]) { const os = S.ac.createOscillator(); os.type = 'sawtooth'; os.frequency.value = f; const lf = S.ac.createOscillator(); lf.frequency.value = 1.3 + k; const lg = S.ac.createGain(); lg.gain.value = 30; lf.connect(lg); lg.connect(os.frequency); const bp = S.ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 1.5; const gg = S.ac.createGain(); gg.gain.setValueAtTime(0, S.t); gg.gain.linearRampToValueAtTime(S.v * .22 * k, S.t + .3); gg.gain.setValueAtTime(S.v * .22 * k, S.t + d - .3); gg.gain.linearRampToValueAtTime(0, S.t + d); os.connect(bp); bp.connect(gg); gg.connect(S.o); os.start(S.t); lf.start(S.t); os.stop(S.t + d + .05); lf.stop(S.t + d + .05) } },
  kayan(e, S) { const d = e.d || .6, a = e.asagi ? 1500 : 450, b = e.asagi ? 380 : 1600; sesAgiz(S, S.t, d, a, S.v * .4, { f2: b, tip: 'sine', vib: 7, vibD: .02, formant: [a < b ? 900 : 1200] }); S.ton(S.t, a, d, S.v * .25, S.o, 'sine', b) },
  urkunc(e, S) { const d = e.d || 2.5; S.ton(S.t, 55, d, S.v * .5, S.o, 'sawtooth', 52); S.ton(S.t, 82, d, S.v * .25, S.o, 'triangle', 78); S.gur(S.t, d, S.v * .3, S.o, { f: 400, f2: 200, q: 3, att: .8 }) }
};
const ADIM_EK = window.ADIM_EK = {
  cip(tt, p, v, o, j, S) { S.gur(tt, .12, v * .45, o, { tip: 'lowpass', f: 900, f2: 250, q: 2 }); S.ton(tt, 230 * p, .1, v * .18, o, 'sine', 120 * p) },
  mars(tt, p, v, o, j, S) { if (j % 2) S.gur(tt, .07, v * .4, o, { f: 1900, q: .9 }); else S.ton(tt, 150, .14, v * .45, o, 'sine', 60) },
  sinsi(tt, p, v, o, j, S) { S.can(tt, [392, 440, 494, 523, 494, 440][j % 6] * p, v * .25, .14, o, [[1, 1], [2, .2]]) },
  kosu(tt, p, v, o, j, S) { S.gur(tt, .03, v * .32, o, { tip: 'bandpass', f: 1100 + (j % 2) * 300, q: 1.6 }) },
  topal(tt, p, v, o, j, S) { if (j % 2) S.gur(tt, .03, v * .2, o, { f: 1400, q: 2 }); else S.ton(tt, 120, .2, v * .45, o, 'sine', 55) }
};

// ---------------------------------------------------------------- yeni olaylar
function ortak(c, olcek = 1) {
  const p = c.p || {}, R = RNG((c.seed ^ 0x5bd1e995) >>> 0), kisa = c.kisa, hs = p.hseed || 1;
  let ch = ((p.kadro && p.kadro.length ? p.kadro : c.kadro) || []).filter(k => PRESET[k]).slice(0, kisa ? 4 : 6).map(id => kisiSabit(id, hs));
  if (!ch.length) ch = [kisiSabit(pick(Object.keys(PRESET), R), hs)];
  const yeni = p.yeni && PRESET[p.yeni] ? kisiSabit(p.yeni, hs) : null;
  const n = ch.length, gy = zeminY(c.bg), HB = c.HB * (n > 4 ? .82 : .92) * (kisa ? .95 : 1) * olcek, sp = HB * (kisa ? .42 : .5);
  const stil = STILLER.includes(p.stil) ? p.stil : pick(STILLER, R);
  const ev = [{ k: 'muzik', t: 0, d: 30, bpm: 118 + (hs % 18), seed: hs, v: .24 }];
  const adimEv = (t, d, v = .3, st = stil, tur) => ev.push({ k: 'adim', t, d, hiz: STIL_HIZ[st] || 3.2, v, tur: tur || STIL_SES[st] });
  // st.adim varsa yürüyüş stili uygulanır (st.stil ile başka stil seçilebilir)
  const kc = (s, x, y, st, h = HB) => { const o = { ...st }; const sl = o.stil || stil; if (o.adim && sl !== 'normal') Object.assign(o, stilUygula(sl, o, o.zaman || 0, o.j || 0)); ciz(s, x, y, h, o) };
  const kurbanSec = (haric = -1) => { const a = ch.map((_, i) => i).filter(i => i !== haric); return a.length ? a[Math.floor(R() * a.length)] : 0 };
  return { p, R, kisa, hs, ch, yeni, n, gy, HB, sp, stil, ev, adimEv, kc, kurbanSec };
}
const gir = (t, a, b, x0, x1) => lerp(x0, x1, ease.out(seg01(t, a, b)));
const panikX = (t, t0, cx, amp, w) => cx + Math.sin((t - t0) * w) * amp;
const panikYon = (t, t0, w) => Math.cos((t - t0) * w) >= 0 ? 1 : -1;

// DERE: herkes dereden atlar, sonuncu düşer; sırılsıklam çıkar, titrer, ağlar, hapşırır; sarılma, köpek gibi silkelenme
function segDere(c) {
  const O = ortak(c, c.kisa ? .5 : 1), { ch, n, gy, HB, sp, ev, adimEv, kc, kisa } = O;
  const sx = W * (kisa ? .43 : .5), sw = HB * (kisa ? .8 : .9), bL = sx - sw / 2, bR = sx + sw / 2, ust = gy - HB * .1, alt = gy + HB * .2, ys = (ust + alt) / 2, kenar = HB * .22, sp2 = Math.min(sp * .85, (bL - HB * .3 - kenar) / Math.max(1, n - 1), (W - kenar - bR - HB * .38) / Math.max(1, n - 1));
  const k = n - 1, tj = i => 3.4 + i * .75, tv = tj(k), qx = j => bL - HB * .3 - j * sp2, ix = i => bR + HB * .38 + (n - 1 - i) * sp2, dur = tv + 8.4;
  adimEv(0, 3); adimEv(tv + 6, 2.4); ev.push({ k: 'adim', t: tv + 6, d: 2.4, hiz: 3, v: .4, tur: 'cip' });
  for (let i = 0; i < k; i++) { ev.push({ k: 'zipla', t: tj(i), v: .45 }, { k: 'gum', t: tj(i) + .55, v: .35 }); zilEv(ev, ch[i], tj(i) + .6, .7, .4) }
  ev.push({ k: 'zipla', t: tv, v: .6 }, { k: 'kayan', t: tv + .15, d: .45, asagi: 1, v: .7 }, { k: 'sicrama', t: tv + .58, v: 1 }, { k: 'blup', t: tv + .9, d: .8, v: .6 }, { k: 'kayan', t: tv + 1.7, d: .4, v: .6 }, { k: 'sicrama', t: tv + 1.72, v: .35 },
    { k: 'gum', t: tv + 2.35, v: .5 }, { k: 'brr', t: tv + 2.5, d: 1, v: .7 }, { k: 'kahkaha', t: tv + 2.7, d: 1.5, v: .55 }, { k: 'agla', t: tv + 3.1, d: 1.2, v: .75, p: ch[k].perde || 1 }, { k: 'hapsu', t: tv + 4.35, v: .85 },
    { k: 'sihir', t: tv + 4.8, v: .3 }, { k: 'sicrama', t: tv + 5.1, v: .45 }, { k: 'brr', t: tv + 5.1, d: .5, v: .5 }, { k: 'alkis', t: tv + 5.6, d: 1.4, v: .35 });
  zilEv(ev, ch[k], tv + 5.7, 1, .7);
  const draw = t => {
    dereCiz(bL - HB * .1, bR + HB * .1, ust, alt, t);
    const u = t - tv;
    for (let j = n - 1; j >= 0; j--) {
      const s = ch[j], st = { zaman: t, j };
      if (j < k) {
        if (t < tj(j)) { Object.assign(st, { adim: t < 3 ? 1 : 0, faz: t * 8 + j, yon: 1, bak: t > 3 ? .3 : 0 }); kc(s, t < 3 ? gir(t, 0, 3, -W * .1 - j * sp2, qx(j)) : qx(j), gy, st); continue }
        const q = seg01(t, tj(j), tj(j) + .55);
        if (q < 1) { kc(s, lerp(qx(j), ix(j), q), gy - Math.sin(q * Math.PI) * HB * .75, { ...st, kolA: 1, golge: false, rot: Math.sin(q * Math.PI) * .25 }); continue }
        const izle = u > 2.4 && u < 4.6, gid = u > 6;
        Object.assign(st, { bak: izle ? -.8 : .3, duygu: izle ? 'mutlu' : (u > .6 && u < 2.4 ? 'sasir' : null), zipla: izle ? Math.abs(Math.sin(t * 10 + j)) * .5 : 0, adim: gid ? 1 : 0, faz: t * 8 + j, yon: 1, sq: izle ? Math.sin(t * 14 + j) * .04 : 0 });
        kc(s, ix(j) + (gid ? ease.in(seg01(t, tv + 6, dur)) * W * .8 : 0), gy, st); continue;
      }
      // kurban
      if (u < 0) { kc(s, t < 3 ? gir(t, 0, 3, -W * .1 - j * sp2, qx(j)) : qx(j), gy, { ...st, adim: t < 3 ? 1 : 0, faz: t * 8, yon: 1, duygu: t > 3 ? 'korku' : null, titre: t > 3 ? .35 : 0 }); continue }
      if (u < .58) { const q = u / .58; kc(s, lerp(qx(j), sx, q), lerp(gy, ys + HB * .1, q) - Math.sin(q * Math.PI) * HB * .5, { ...st, kolA: 1, golge: false, duygu: 'ciglik', rot: q * .6 }); continue }
      if (u < 1.7) { const d = ease.out(seg01(u, .58, .95)) * HB * 1.1; g.save(); g.beginPath(); g.rect(-W, -H * 2, W * 3, ys + H * 2); g.clip(); kc(s, sx, ys + HB * .1 + d, { ...st, golge: false, duygu: 'ciglik', kolA: 1 }); g.restore(); kabarcik(sx, ys, HB * .5, t, seg01(u, .8, 1)); continue }
      if (u < 2.35) { const q = seg01(u, 1.7, 2.35); const x = lerp(sx, ix(k), q), y = lerp(ys + HB * .5, gy, q) - Math.sin(q * Math.PI) * HB * .9; if (q < .4) { g.save(); g.beginPath(); g.rect(-W, -H * 2, W * 3, ys + H * 2); g.clip() } kc(s, x, y, { ...st, islak: 1, golge: false, duygu: 'sasir', rot: -q * 6.28 }); if (q < .4) g.restore(); continue }
      const kur = 1 - seg01(u, 5, 5.6), silk = u > 5 && u < 5.6, gid = u > 6;
      kc(s, ix(k) + (gid ? ease.in(seg01(t, tv + 6, dur)) * W * .8 : 0), gy, { ...st, islak: kur, titre: u < 4.6 ? 1 : 0, duygu: u > 3.1 && u < 4.3 ? 'agla' : u < 4.6 ? 'uzgun' : 'mutlu', kapak: u < 3.1 ? .3 : 0, rot: silk ? Math.sin(t * 50) * .35 : 0, kalp: u > 4.7 && u < 6 ? 1 : 0, adim: gid ? 1 : 0, stil: 'paytak', faz: t * 8, yon: 1, basEg: u > 4.3 && u < 4.5 ? .4 : 0, sq: u > 4.3 && u < 4.45 ? .1 : 0 });
      if (silk) sicrat(ix(k), gy - HB * .5, HB * .45, seg01(u, 5, 5.6), 22, 9);
    }
    sicrat(sx, ys, HB * .5, seg01(u, .58, 1.4), 24, 5); sicrat(sx, ys, HB * .3, seg01(u, 1.7, 2.3), 14, 7);
  };
  const cam = t => { const u = t - tv, kk = seg01(u, .3, .6) * (1 - seg01(u, 4.4, 4.9)); return { z: 1 + (kisa ? .05 : .14) * ease.io(kk), fx: lerp(W / 2, (sx + ix(k)) / 2, kk), fy: gy - HB * .35, sy: u > .58 && u < .8 ? Math.sin(t * 80) * H * .008 : 0 } };
  return { dur, draw, cam, ev };
}

// YANMA: kamp ateşi; biri geri geri gidip popoyu tutuşturur, çığlık atıp koşar, arkadaşı su atar, isli kalır, öksürür, silkelenir
function segYanma(c) {
  const O = ortak(c), { ch, n, gy, HB, sp, ev, adimEv, kc, kurbanSec } = O;
  const fx = W * .5, v = n > 1 ? kurbanSec(0) : 0, f = v === 0 ? (n > 1 ? 1 : -1) : 0;
  const pos = j => fx + (j % 2 ? 1 : -1) * (HB * .62 + Math.floor(j / 2) * sp * .95);
  const tG = 5.6, tP = 5.9, tS = 9, tK = 10, tC = 11.5, dur = 13.8, amp = W * .3, w = 2.6;
  const xP = t => panikX(t, tP, pos(v), amp, w), xS = xP(tS);
  adimEv(0, 3); adimEv(12.3, 1.5);
  ev.push({ k: 'ates', t: 0, d: dur, v: .45 }, { k: 'fwoosh', t: tG, v: .9 }, { k: 'zipla', t: tG + .05, v: .6 }, { k: 'ciglik', t: tG + .15, d: 1.3, v: .9, p: ch[v].perde || 1 }, { k: 'ciglik', t: 7.2, d: 1, v: .75, p: (ch[v].perde || 1) * 1.1 }, { k: 'ciglik', t: 8.2, d: .8, v: .7 },
    { k: 'adim', t: tP, d: tS - tP, hiz: 7, v: .45, tur: 'kosu' }, { k: 'whoosh', t: tS - .1, d: .5, v: .6 }, { k: 'sicrama', t: tS + .3, v: .7 }, { k: 'cizirti', t: tS + .35, d: 1.1, v: .7 }, { k: 'buhar', t: tS + .4, d: 1.3, v: .5 },
    { k: 'oksuruk', t: tK + .4, v: .7 }, { k: 'oksuruk', t: tK + 1.1, v: .6 }, { k: 'kahkaha', t: tK + .6, d: 1.4, v: .5 }, { k: 'brr', t: tC - .3, d: .4, v: .4 }, { k: 'poof', t: tC, v: .8 }, { k: 'alkis', t: tC + .4, d: 1.4, v: .4 });
  zilEv(ev, ch[v], tC + .3, 1.1, .8);
  const draw = t => {
    kampAtesi(fx, gy, HB * .55, t);
    for (let j = n - 1; j >= 0; j--) {
      const s = ch[j], st = { zaman: t, j, yon: pos(j) < fx ? 1 : -1 };
      let x = t < 3 ? gir(t, 0, 3, -W * .12 - j * sp, pos(j)) : pos(j);
      if (t > 12.3) { x += ease.in(seg01(t, 12.3, dur)) * W * .9; st.adim = 1; st.yon = 1 } else st.adim = t < 3 ? 1 : 0;
      st.faz = t * 8 + j;
      if (j === v) {
        if (t > 4.9 && t < tG) { const q = seg01(t, 4.9, tG); x = lerp(pos(j), fx + (pos(j) < fx ? -1 : 1) * HB * .28, q); st.adim = 1; st.stil = 'geri'; st.bak = -.6 }
        else if (t >= tG && t < tP) { x = fx + (pos(j) < fx ? -1 : 1) * HB * .28; st.zipla = Math.sin(seg01(t, tG, tP) * Math.PI) * 3; st.duygu = 'ciglik'; st.alev = 1 }
        else if (t >= tP && t < tS) { x = xP(t); st.yon = panikYon(t, tP, w); st.adim = 1; st.stil = 'kos'; st.duygu = 'ciglik'; st.alev = 1; st.kolA = 1 }
        else if (t >= tS && t < 12.3) { x = xS; st.alev = 1 - seg01(t, tS + .3, tS + .6); st.yanik = t > tS + .3 && t < tC + .1 ? 1 : 0; st.duygu = t < tK ? 'sasir' : t < tC ? 'sersem' : 'mutlu'; st.titre = t > tC - .3 && t < tC ? 1 : 0; st.basEg = (t > tK + .4 && t < tK + .55) || (t > tK + 1.1 && t < tK + 1.25) ? .3 : 0; st.kolA = t > tC ? 1 : 0; st.calis = t > tC + .3 && t < tC + 1.4 }
        else if (t >= 12.3) { x = xS + ease.in(seg01(t, 12.3, dur)) * W * .9 }
        if (t > 4.9 && t < tG) st.yon = pos(j) < fx ? -1 : 1;
      } else {
        const panik = t > tG && t < tS, gul = t > tK + .5 && t < tC;
        Object.assign(st, { duygu: panik ? 'korku' : gul ? 'mutlu' : t > 3 && t < 4.9 ? 'mutlu' : null, titre: panik ? .5 : 0, zipla: panik ? Math.abs(Math.sin(t * 9 + j)) * 1.2 : gul ? Math.abs(Math.sin(t * 10 + j)) * .5 : 0, bak: t > 3 && t < 12.3 ? (pos(j) < fx ? .7 : -.7) : 0, kolA: t > 3 && t < 4.9 ? .5 : panik ? 1 : 0, dans: t > 3 && t < 4.9 });
        if (j === f && t > tS - .4 && t < tS + .6) { st.kolA = 1; st.basEg = .2 }
      }
      kc(s, x, gy, st);
    }
    // su: arkadaş (ya da gökten kova) kurbanın üstüne
    if (t > tS - .1 && t < tS + .5) { const q = seg01(t, tS - .1, tS + .4), x0 = f >= 0 ? pos(f) : xS, y0 = f >= 0 ? gy - HB * .9 : -H * .1; for (let i = 0; i < 14; i++) { const qq = clamp(q * 1.3 - i * .025, 0, 1); if (qq <= 0 || qq >= 1) continue; const xx = lerp(x0, xS, qq), yy = lerp(y0, gy - HB * .6, qq) - Math.sin(qq * Math.PI) * HB * (f >= 0 ? .6 : 0); g.fillStyle = 'rgba(90,170,255,.85)'; g.beginPath(); g.arc(xx, yy, HB * .05, 0, 7); g.fill() } }
    sicrat(xS, gy - HB * .6, HB * .4, seg01(t, tS + .3, tS + 1), 18, 4);
    if (t > tS + .35 && t < tS + 2) buharPuf(xS, gy - HB * .9, HB * .12, t);
    if (t > tC && t < tC + .8) duman(xS, gy - HB * .5, HB * .5, seg01(t, tC, tC + .8));
  };
  const cam = t => { const kk = seg01(t, tG - .3, tG) * (1 - seg01(t, tP + .2, tP + .6)), k2 = seg01(t, tK - .2, tK + .2) * (1 - seg01(t, tC + .5, tC + 1)); const z = Math.max(kk, k2); return { z: 1.02 + .15 * ease.io(z), fx: kk > k2 ? fx : xS, fy: gy - HB * .5, sx: t > tG && t < tG + .3 ? Math.sin(t * 70) * H * .006 : 0 } };
  return { dur, draw, cam, ev };
}

// ISLANMA: tek kişinin tepesinde yağmur bulutu; nereye gitse peşinden gelir; arkadaşı şemsiye açar, bulut gökkuşağına döner
function segIslanma(c) {
  const O = ortak(c), { ch, n, gy, HB, sp, ev, adimEv, kc, kurbanSec } = O;
  const v = n > 1 ? kurbanSec() : 0, f = n > 1 ? (v === 0 ? 1 : 0) : -1, merkez = W * .56 + (n - 1) * sp * .5, pos = j => merkez - j * sp;
  const tB = 3.2, tY = 3.6, tS = 6.6, tG = 8.6, dur = 12.6;
  const vx = t => { let x = pos(v); x += -HB * .7 * ease.io(seg01(t, 4.2, 4.8)) * (1 - ease.io(seg01(t, 5.2, 5.8))) + HB * .7 * ease.io(seg01(t, 5.2, 5.8)) * (1 - ease.io(seg01(t, 6.0, 6.5))); return x };
  const bx = t => vx(t - .35), fxp = t => f < 0 ? 0 : lerp(pos(f), pos(v) + (pos(f) > pos(v) ? 1 : -1) * HB * .4, ease.io(seg01(t, tS - .8, tS)));
  adimEv(0, 3); adimEv(10.6, 2);
  ev.push({ k: 'poof', t: tB, v: .6 }, { k: 'kayan', t: tB + .1, d: .5, asagi: 1, v: .4 }, { k: 'yagmur', t: tY, d: tG - tY, v: .6 }, { k: 'gok', t: 4.1, d: 1.2, v: .5 }, { k: 'kahkaha', t: 4.8, d: 1.3, v: .5 }, { k: 'agla', t: 5.4, d: 1.8, v: .7, p: ch[v].perde || 1 },
    { k: 'adim', t: 4.2, d: .6, hiz: 3, v: .3, tur: 'cip' }, { k: 'adim', t: 5.2, d: .6, hiz: 3, v: .3, tur: 'cip' }, { k: 'pop', t: tS, v: .7 }, { k: 'boing', t: tS + .05, v: .5 }, { k: 'gok', t: 7.6, d: 1.4, v: .65 },
    { k: 'poof', t: tG, v: .8 }, { k: 'sihir', t: tG + .05, v: .6 }, { k: 'fanfar', t: tG + .4, v: .45 }, { k: 'alkis', t: tG + .6, d: 1.6, v: .4 });
  zilEv(ev, ch[v], 9.2, 1.2, .8);
  const draw = t => {
    const by = gy - HB * 1.42;
    if (t > tG) gokkusagi(W / 2, gy + HB * .2, W * .45, seg01(t, tG, tG + .8) * (1 - seg01(t, 11.4, 12.4)) * .8);
    for (let j = n - 1; j >= 0; j--) {
      const s = ch[j], st = { zaman: t, j, faz: t * 8 + j, yon: 1, adim: t < 3 || t > 10.6 ? 1 : 0 };
      let x = t < 3 ? gir(t, 0, 3, -W * .1 - j * sp, pos(j)) : pos(j);
      if (j === v) { if (t > 3) x = vx(t); const isl = seg01(t, tY, tY + 1.4) * (1 - seg01(t, 9, 9.8)); Object.assign(st, { islak: isl, duygu: t > 5.4 && t < 7.2 ? 'agla' : t > tY && t < tG ? 'uzgun' : t > tG ? 'mutlu' : null, kapak: t > tY && t < 5.4 ? .3 : 0, adim: st.adim || (t > 4.2 && t < 4.8) || (t > 5.2 && t < 5.8) || (t > 6 && t < 6.5) ? 1 : 0, yon: t > 4.2 && t < 4.8 ? -1 : 1, kalp: t > 9.2 && t < 10.4 ? 1 : 0, zipla: t > tG && t < 9.6 ? Math.abs(Math.sin(t * 9)) * 1.2 : 0 }) }
      else if (j === f && t > tS - .8 && t < 10.6) { x = fxp(t); Object.assign(st, { kolA: t > tS ? 1 : 0, adim: t < tS ? 1 : 0, yon: pos(f) > pos(v) ? -1 : 1, duygu: t > tG ? 'mutlu' : null, kalp: t > 9.2 && t < 10.4 ? 1 : 0 }) }
      else Object.assign(st, { duygu: t > 4.6 && t < 6.2 ? 'mutlu' : null, bak: t > 3.2 && t < tG ? (pos(j) < pos(v) ? .8 : -.8) : 0, zipla: t > 4.6 && t < 6.2 ? Math.abs(Math.sin(t * 10 + j)) * .5 : t > tG && t < 9.8 ? Math.abs(Math.sin(t * 8 + j)) : 0 });
      if (t > 10.6) x += ease.in(seg01(t, 10.6, dur)) * W * .9;
      kc(s, x, gy, st);
    }
    if (t > tB && t < tG + .3) { const x = t > 10.6 ? 0 : bx(t), a = seg01(t, tB, tB + .4) * (1 - seg01(t, tG, tG + .3)); bulutCiz(x, by, HB * .42, t, t > 7.4 ? 'kizgin' : 'uzgun', a);
      const sem = f >= 0 && t > tS ? ease.back(seg01(t, tS, tS + .4)) : 0, yalt = sem > .5 ? gy - HB * 1.25 : gy;
      if (t > tY) yagmurCiz(x, by + HB * .15, yalt, HB * .65, t, a);
      if (t > 7.6 && t < 7.8) { g.strokeStyle = '#fff6a0'; g.lineWidth = H * .006; g.beginPath(); g.moveTo(x, by + HB * .2); g.lineTo(x + HB * .15, by + HB * .45); g.lineTo(x - HB * .05, by + HB * .6); g.lineTo(x + HB * .1, gy - HB * 1.25); g.stroke(); parilti(x, by + HB * .5, HB * .8, '#fff6a0', 1) } }
    if (f >= 0 && t > tS && t < 10.6) { const sem = ease.back(seg01(t, tS, tS + .4)), sx_ = (fxp(t) + vx(t)) / 2; g.save(); g.translate(sx_, gy - HB * 1.12); g.scale(1, Math.max(.05, sem)); if (!sprKutu('nesne-semsiye', 0, 0, HB * 1.05)) { g.fillStyle = '#e8262b'; g.beginPath(); g.arc(0, 0, HB * .5, Math.PI, 0); g.fill() } g.restore() }
    if (t > tG && t < tG + .9) duman(bx(tG), by, HB * .6, seg01(t, tG, tG + .9));
  };
  const cam = t => { const kk = seg01(t, tY, tY + .5) * (1 - seg01(t, tS - .5, tS)); return { z: 1.02 + .1 * ease.io(kk), fx: vx(t), fy: gy - HB * .8, sy: (t > 4.1 && t < 4.3) || (t > 7.6 && t < 7.85) ? Math.sin(t * 80) * H * .006 : 0 } };
  return { dur, draw, cam, ev };
}

// KAVGA: iki karakter çarpışır, kızar, çekiçle bonk, toz bulutu kavgası (POW), yumru+bandaj, ağlama, barışma sarılması
function segKavga(c) {
  const O = ortak(c), { ch, n, gy, HB, sp, ev, adimEv, kc, R, hs } = O;
  const A = ch[0], B = n > 1 ? ch[1] : kisiSabit(pick(Object.keys(PRESET).filter(k => k !== A.id), R), hs), izl = ch.slice(2);
  const xa = W * .5 - HB * .32, xb = W * .5 + HB * .32, tC = 3, tH = 5.7, tF = 7.2, tE = 10.2, tB = 12, dur = 14.6, cekic = R() < .75;
  adimEv(0, tC); adimEv(13, 1.6);
  ev.push({ k: 'bonk', t: tC, v: .8 }, { k: 'boing', t: tC + .05, v: .5 }, { k: 'homur', t: tC + .7, d: 1, v: .7, p: 1.1 }, { k: 'homur', t: tC + 1.6, d: 1, v: .7, p: .85 }, { k: 'buhar', t: tC + .9, d: 1.6, v: .3 });
  if (cekic) ev.push({ k: 'kayan', t: tH - .6, d: .55, v: .5 }, { k: 'bonk', t: tH, v: 1, p: .8 }, { k: 'kayan', t: tH + .05, d: .5, asagi: 1, v: .5 }, { k: 'boing', t: tH + .8, v: .7 }, { k: 'homur', t: tH + 1, d: .7, v: .8, p: .8 });
  else ev.push({ k: 'tokat', t: tH, v: 1 }, { k: 'tokat', t: tH + .4, v: 1 }, { k: 'ciglik', t: tH + .5, d: .5, v: .5 });
  ev.push({ k: 'whoosh', t: tF - .3, d: .4, v: .7 }, { k: 'kavga', t: tF, d: tE - tF, v: .95 }, { k: 'poof', t: tE, v: .9 }, { k: 'agla', t: tE + .6, d: 1.3, v: .6, p: A.perde || 1 }, { k: 'agla', t: tE + .7, d: 1.2, v: .55, p: (B.perde || 1) * 1.2 },
    { k: 'sihir', t: tB, v: .45 }, { k: 'alkis', t: tB + .3, d: 1.8, v: .45 });
  zilEv(ev, A, tB + .5, 1.1, .7, -.3); zilEv(ev, B, tB + .7, 1.1, .7, .3);
  const iz = (i) => { const sol = i % 2 === 0; return sol ? xa - HB * .7 - Math.floor(i / 2) * sp * .8 : xb + HB * .7 + Math.floor(i / 2) * sp * .8 };
  const draw = t => {
    izl.forEach((s, i) => { const x = t < tC ? gir(t, 0, tC, i % 2 ? W * 1.15 : -W * .15, iz(i)) : iz(i) + (t > 13 ? ease.in(seg01(t, 13, dur)) * W : 0); const kork = t > tF && t < tE;
      kc(s, x, gy, { zaman: t, j: i + 2, adim: t < tC || t > 13 ? 1 : 0, faz: t * 8 + i, yon: t > 13 ? 1 : i % 2 ? -1 : 1, duygu: kork ? 'korku' : t > tC && t < tF ? 'sasir' : t > tB ? 'mutlu' : null, titre: kork ? .5 : 0, kapak: kork && i % 2 ? .7 : 0, bak: x < W / 2 ? .7 : -.7, zipla: t > tB ? Math.abs(Math.sin(t * 9 + i)) : 0 }, HB * .9) });
    const kavgada = t >= tF && t < tE;
    if (!kavgada) {
      for (const [s, sol] of [[A, 1], [B, 0]]) {
        let x = sol ? (t < tC ? lerp(-W * .1, xa, seg01(t, 0, tC)) : xa) : (t < tC ? lerp(W * 1.1, xb, seg01(t, 0, tC)) : xb);
        const st = { zaman: t, j: sol ? 0 : 1, adim: t < tC ? 1 : 0, faz: t * 8, yon: sol ? 1 : -1, bak: sol ? .6 : -.6 };
        if (t > tC && t < tC + .4) { x += (sol ? -1 : 1) * Math.sin(seg01(t, tC, tC + .4) * Math.PI) * HB * .25; st.sq = .12; st.duygu = 'sasir' }
        if (t >= tC + .4 && t < tF) { Object.assign(st, { duygu: 'kizgin', kizar: seg01(t, tC + .4, tC + 1), buhar: true }); x += (sol ? 1 : -1) * Math.max(0, Math.sin(t * 6)) * HB * .06 }
        if (!sol && t >= tH && t < tH + .8) { st.sq = cekic ? .45 * (1 - seg01(t, tH + .6, tH + .8)) : 0; st.duygu = 'sersem'; st.rot = cekic ? 0 : Math.sin(t * 30) * .2 }
        if (t >= tE && t < tB) { x = sol ? xa - HB * .2 : xb + HB * .2; Object.assign(st, { rot: sol ? -.25 : .25, sq: .12, yumru: ease.back(seg01(t, tE, tE + .4)), bandaj: true, duygu: t < tE + .6 ? 'sersem' : 'agla', kizar: 0 }) }
        if (t >= tB) { x = lerp(sol ? xa - HB * .2 : xb + HB * .2, sol ? W / 2 - HB * .22 : W / 2 + HB * .22, ease.io(seg01(t, tB, tB + .6))); Object.assign(st, { yumru: 1, bandaj: true, duygu: 'mutlu', kolA: 1, kalp: t < 13.2 ? 1 : 0, bak: sol ? .8 : -.8 }); if (t > 13) { x += ease.in(seg01(t, 13, dur)) * W; st.adim = 1; st.yon = 1 } }
        kc(s, x, gy, st);
        if (t >= tE && t < tE + 1.2) sersem(x, gy - HB * 1.05, HB * .22, t - tE);
      }
      if (cekic && t > tH - .9 && t < tH + .35) { const q = seg01(t, tH - .9, tH - .3), vur = seg01(t, tH - .08, tH); const a = lerp(-1.9, -.4, q) + vur * 1.5; g.save(); g.translate(xa + HB * .1, gy - HB * .85); g.rotate(a); if (!sprKutu('nesne-cekic', HB * .4, 0, HB * .85)) { g.fillStyle = '#8b5a2b'; g.fillRect(0, -HB * .03, HB * .6, HB * .06); g.fillStyle = '#ff3b6b'; g.fillRect(HB * .55, -HB * .14, HB * .22, HB * .28) } g.restore() }
      if (t > tH && t < tH + .6) pow(xb, gy - HB * 1.05, HB * .8, seg01(t, tH, tH + .6));
    } else {
      const u = t - tF, cx = W / 2 + Math.sin(u * 3.1) * HB * .25, cy = gy - HB * .5, Rr = RNG(Math.floor(u * 9) + 77);
      for (let i = 0; i < 9; i++) { g.save(); g.translate(cx + Math.cos(i * .7 + u * 5) * HB * .4, cy + Math.sin(i * 1.3 + u * 4) * HB * .25); g.rotate(u * 3 + i); g.globalAlpha = .9; if (!sprKutu('efekt-toz', 0, 0, HB * .9)) { g.fillStyle = '#e8e1d2'; g.beginPath(); g.arc(0, 0, HB * .35, 0, 7); g.fill() } g.restore() }
      for (const [s, k] of [[A, 0], [B, 1]]) if (Rr() < .7) kc(s, cx + (Rr() - .5) * HB * .7, cy + HB * (.2 + Rr() * .3), { zaman: t, rot: (Rr() - .5) * 5, kolA: Rr(), duygu: Rr() < .5 ? 'kizgin' : 'ciglik', golge: false, kizar: .6 }, HB * .6);
      for (let i = 0; i < 3; i++) { const pp = ((u * 2.5 + i / 3) % 1); pow(cx + (RNG(Math.floor(u * 2.5 + i / 3) * 13 + i)() - .5) * HB * 1.1, cy - HB * .3 + i * HB * .2, HB * .55, pp) }
      sersem(cx, cy - HB * .55, HB * .35, u);
    }
    if (t >= tE && t < tE + .9) duman(W / 2, gy - HB * .5, HB * .9, seg01(t, tE, tE + .9));
  };
  const cam = t => { const kv = t > tF && t < tE; return { z: kv ? 1.1 : 1.02 + .08 * ease.io(seg01(t, tC + .3, tC + 1)) * (1 - seg01(t, tF - .5, tF)), fx: W / 2, fy: gy - HB * .5, sx: kv ? Math.sin(t * 47) * H * .006 : (t > tH && t < tH + .25 ? Math.sin(t * 80) * H * .01 : 0), sy: kv ? Math.cos(t * 39) * H * .006 : 0 } };
  return { dur, draw, cam, ev };
}

// KORKU: karanlıkta dev gölge; herkes çığlık atıp kaçar, parmak ucunda döner; gölgenin sahibi minicik biri çıkar
function segKorku(c) {
  const O = ortak(c), { ch, n, gy, HB, sp, ev, adimEv, kc, yeni, R, hs } = O;
  const T = yeni || kisiSabit(pick(['minik', 'ordek', 'cilek', 'kek', 'donut', 'top'].filter(k => PRESET[k]), R), hs);
  const merkez = W * .44 + (n - 1) * sp * .5, pos = j => merkez - j * sp, gx = W * .78, tS = 3.2, tC = 4.6, tK = 5.1, tD = 6.9, tR = 8.8, dur = 13.2, kat = yeni && !ch.includes(yeni);
  adimEv(0, 3, .25, 'sinsi'); adimEv(tD, 1.8, .25, 'sinsi'); ev.push({ k: 'adim', t: tK, d: 1.4, hiz: 7, v: .4, tur: 'kosu' }); adimEv(11.4, 1.8);
  ev.push({ k: 'urkunc', t: tS, d: 2, v: .7 }, { k: 'kayan', t: tS + .1, d: 1.2, asagi: 1, v: .35 }, { k: 'brr', t: tS + .9, d: .6, v: .4 }, { k: 'ciglik', t: tC, d: 1.2, v: .9, p: ch[0].perde || 1 }, { k: 'ciglik', t: tC + .08, d: 1.1, v: .7, p: (ch[Math.min(1, n - 1)].perde || 1) * 1.25 },
    { k: 'zipla', t: tC, v: .7 }, { k: 'whoosh', t: tK, d: .6, v: .8 }, { k: 'kayan', t: tR, d: .7, asagi: 1, v: .45 }, { k: 'pop', t: tR + .7, v: .6 }, { k: 'kahkaha', t: 9.9, d: 1.6, v: .6 }, { k: 'alkis', t: 10.3, d: 1.2, v: .35 });
  zilEv(ev, T, 9.2, 1.1, .8, .5);
  const draw = t => {
    const kar = .6 * (1 - seg01(t, tR, tR + 1)) * seg01(t, 0, 1.5); if (kar > 0) { g.fillStyle = `rgba(5,8,30,${kar})`; g.fillRect(-W, -H, W * 3, H * 3) }
    const golge = seg01(t, tS, tS + 1.2) * (1 - seg01(t, tR, tR + .8)), olcek = lerp(1, 3.4, golge);
    if (golge > 0) { g.save(); g.globalAlpha = .7 * golge; kc(T, gx + HB * .2, gy + HB * .05, { zaman: t, siluet: true, golge: false, kolA: .5 + .5 * Math.sin(t * 3), titre: .3 }, HB * .55 * olcek); g.restore() }
    if (t > tR) kc(T, gx, gy, { zaman: t, duygu: 'mutlu', calis: t > 9.2 && t < 10.3, kolA: t > 9.2 ? 1 : 0, zipla: t > 9.2 && t < 10.3 ? Math.abs(Math.sin(t * 9)) : 0, adim: t > 11.4 ? 1 : 0, faz: t * 9, yon: kat ? -1 : 1, bak: -.6, j: 9 }, HB * .55);
    for (let j = n - 1; j >= 0; j--) {
      const st = { zaman: t, j, faz: t * 8 + j, yon: 1 };
      let x = pos(j);
      if (t < 3) { x = gir(t, 0, 3, -W * .1 - j * sp, pos(j)); st.adim = 1; st.stil = 'sinsi' }
      else if (t < tC) Object.assign(st, { duygu: t > tS + .6 ? 'korku' : null, titre: t > tS + .6 ? 1 : 0, bak: .9 });
      else if (t < tK) Object.assign(st, { duygu: 'ciglik', zipla: Math.sin(seg01(t, tC, tK) * Math.PI) * 4, kolA: 1, rot: Math.sin(t * 40) * .05 });
      else if (t < tD) { x = pos(j) - ease.in(seg01(t, tK + j * .05, tK + 1.3)) * W * 1.2; Object.assign(st, { adim: 1, stil: 'kos', yon: -1, duygu: 'ciglik', kolA: 1 }) }
      else if (t < tR) { x = lerp(-W * .15 - j * sp, pos(j), seg01(t, tD, tD + 1.8)); Object.assign(st, { adim: 1, stil: 'sinsi', duygu: 'korku', titre: .3, bak: .9 }) }
      else Object.assign(st, { duygu: t < 9.9 ? 'sasir' : 'mutlu', zipla: t > 9.9 && t < 11.2 ? Math.abs(Math.sin(t * 10 + j)) * .7 : 0, bak: .6 });
      if (t > 11.4) { x += ease.in(seg01(t, 11.4, dur)) * W; st.adim = 1; st.stil = null }
      kc(ch[j], x, gy, st);
    }
  };
  const cam = t => ({ z: 1.02 + .1 * ease.io(seg01(t, tS, tC)) * (1 - seg01(t, tC + .2, tK)) + .12 * ease.io(seg01(t, tR - .2, tR + .4)) * (1 - seg01(t, 10.2, 10.8)), fx: t > tR - .3 ? gx : W * .55, fy: gy - HB * .6, sx: t > tC && t < tC + .4 ? Math.sin(t * 80) * H * .008 : 0 });
  return { dur, draw, cam, ev };
}

// AGLA: rüzgâr balonu kapar; kurban ağlar (gözyaşı fıskiyesi); biri dans eder, öbürü sihirle yeni balon getirir
function segAgla(c) {
  const O = ortak(c), { ch, n, gy, HB, sp, ev, adimEv, kc, kurbanSec } = O;
  const v = n > 1 ? kurbanSec() : 0, dz = n > 1 ? (v === 0 ? 1 : 0) : -1, sh = n > 2 ? [...Array(n).keys()].find(i => i !== v && i !== dz) : dz;
  const merkez = W * .55 + (n - 1) * sp * .5, pos = j => merkez - j * sp, tR = 3.6, tA = 5.2, tD = 6.6, tY = 8.6, dur = 12.4, renk = pick(GK, O.R);
  adimEv(0, 3); adimEv(10.6, 1.8);
  ev.push({ k: 'whoosh', t: tR - .2, d: 1.2, v: .8 }, { k: 'kayan', t: tR, d: 1.2, v: .45 }, { k: 'zipla', t: 4.1, v: .5 }, { k: 'zipla', t: 4.5, v: .5 }, { k: 'zipla', t: 4.9, v: .5 }, { k: 'agla', t: tA, d: tY - tA, v: .8, p: ch[v].perde || 1 }, { k: 'hickirik', t: tY + .4, v: .6 }, { k: 'hickirik', t: tY + .9, v: .5 },
    { k: 'poof', t: tY, v: .8 }, { k: 'sihir', t: tY - .1, v: .6 }, { k: 'alkis', t: tY + 1.2, d: 1.4, v: .4 });
  if (dz >= 0) zilEv(ev, ch[dz], tD, 1.6, .7); zilEv(ev, ch[v], tY + 1.2, 1.1, .85);
  const balon = (x, y, a = 1, r = renk) => { g.save(); g.globalAlpha *= a; const R_ = HB * .2; g.strokeStyle = '#ddd'; g.lineWidth = H * .002; g.beginPath(); g.moveTo(x, y + R_ * 1.1); g.quadraticCurveTo(x + R_ * .3, y + R_ * 2, x, y + R_ * 3); g.stroke(); const gr = g.createRadialGradient(x - R_ * .3, y - R_ * .4, R_ * .05, x, y, R_ * 1.1); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.3, r); gr.addColorStop(1, mix(r, '#000000', .4)); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, R_ * .9, R_ * 1.08, 0, 0, 7); g.fill(); g.restore() };
  const draw = t => {
    for (let j = n - 1; j >= 0; j--) {
      const st = { zaman: t, j, faz: t * 8 + j, yon: 1, adim: t < 3 || t > 10.6 ? 1 : 0 };
      let x = t < 3 ? gir(t, 0, 3, -W * .1 - j * sp, pos(j)) : pos(j);
      if (t > 10.6) x += ease.in(seg01(t, 10.6, dur)) * W;
      if (j === v) Object.assign(st, { duygu: t > tR && t < tA ? 'sasir' : t >= tA && t < tY ? 'agla' : t >= tY ? 'mutlu' : 'mutlu', kolA: (t > 4 && t < 5.1) || t > tY ? 1 : 0, zipla: t > 4 && t < 5.1 ? Math.abs(Math.sin((t - 4) * Math.PI / .4)) * 1.6 : t > tY && t < 10 ? Math.abs(Math.sin(t * 9)) : 0, titre: t > tA && t < tY ? .4 : 0, kalp: t > tY + .3 && t < 10.4 ? 1 : 0, bak: t > tR && t < tA ? .4 : 0, bakY: t > tR && t < tA ? -1 : 0 });
      else if (j === dz && t > tD - .2 && t < tY) Object.assign(st, { dans: true, calis: t > tD && t < tD + 1.6, kolA: .5 + .5 * Math.sin(t * 8), zipla: Math.abs(Math.sin(t * 7)) * 1.4, rot: Math.sin(t * 7) * .2, duygu: 'mutlu', sq: Math.sin(t * 14) * .06 });
      else if (j === sh && t > tY - .5 && t < tY + .4) Object.assign(st, { kolA: 1, duygu: 'mutlu', calis: true });
      else Object.assign(st, { duygu: t > tA && t < tY ? 'uzgun' : t > tY ? 'mutlu' : null, kapak: t > tA && t < tY ? .3 : 0, zipla: t > tY && t < 10 ? Math.abs(Math.sin(t * 8 + j)) * .8 : 0 });
      kc(ch[j], x, gy, st);
      if (j === v) { const hx = x + HB * .22, hy = gy - HB * .62; if (t < tR) balon(hx + HB * .12, hy - HB * .7); else if (t < tR + 3) { const q = seg01(t, tR, tR + 3); balon(hx + HB * .12 + q * W * .45 + Math.sin(t * 3) * HB * .1, hy - HB * .7 - q * H * .9) }
        if (t > tY) { const q = ease.back(seg01(t, tY, tY + .5)); for (const [dx, r] of [[0, renk], [HB * .22, GK[(GK.indexOf(renk) + 2) % 6]], [-HB * .2, GK[(GK.indexOf(renk) + 4) % 6]]]) balon(hx + HB * .12 + dx * q, hy - HB * .7 - Math.abs(dx) * .3 * q, q, r) } }
    }
    if (t > tY && t < tY + .9) duman(pos(v) + HB * .3, gy - HB * 1.3, HB * .4, seg01(t, tY, tY + .9));
  };
  const cam = t => { const kk = seg01(t, tA - .2, tA + .3) * (1 - seg01(t, tD - .4, tD)); return { z: 1.02 + .16 * ease.io(kk), fx: pos(v), fy: gy - HB * .7 } };
  return { dur, draw, cam, ev };
}

// CARPMA: arkasına bakarak yürüyen lider tabelaya çarpar, kayarak yere iner; sonra ikinci biri de aynı şeyi yapar
function segCarpma(c) {
  const O = ortak(c), { ch, n, gy, HB, sp, ev, adimEv, kc } = O;
  const px = W * .62, ph = HB * 1.45, t1 = 2.6, t2 = 7.2, dur = 11.6, ikinci = n > 1 ? 1 : -1;
  const x0 = t => lerp(-W * .12, px - HB * .2, seg01(t, 0, t1)), dur0 = px - HB * .2;
  adimEv(0, t1); adimEv(9.3, 2.3); ev.push({ k: 'adim', t: 5.4, d: 1.4, hiz: 2.8, v: .3, tur: 'palyaco' });
  const vur = tt => ev.push({ k: 'bonk', t: tt, v: 1, p: .7 }, { k: 'gum', t: tt + .02, v: .6 }, { k: 'boing', t: tt + .1, v: .5 }, { k: 'kayan', t: tt + .45, d: .7, asagi: 1, v: .5 }, { k: 'gum', t: tt + 1.2, v: .5 });
  vur(t1); ev.push({ k: 'kahkaha', t: t1 + 1.3, d: 1.5, v: .55 }, { k: 'boing', t: 5.2, v: .6 });
  if (ikinci > 0) { vur(t2); ev.push({ k: 'kahkaha', t: t2 + 1.2, d: 1.6, v: .6 }) }
  ev.push({ k: 'alkis', t: 9, d: 1.2, v: .3 });
  const sal = t => { let s = 0; for (const tt of [t1, t2]) if (t > tt && t < tt + 1.5) s += Math.sin((t - tt) * 22) * .05 * (1 - (t - tt) / 1.5); return s };
  const dus = (t, tt, x) => { const q = seg01(t, tt, tt + .25), k = seg01(t, tt + .45, tt + 1.2), kalk = seg01(t, tt + 2.5, tt + 2.8); return { x: x - k * HB * .15, st: { sq: q < 1 ? -.3 * Math.sin(q * Math.PI) : 0, rot: -1.45 * ease.in(k) * (1 - ease.back(kalk)), duygu: t < tt + .45 ? 'sasir' : 'sersem', yumru: ease.back(seg01(t, tt, tt + .5)), golge: k > .9, titre: q < 1 ? .6 : 0 } } };
  const draw = t => {
    tabelaDirek(px, gy, ph, sal(t));
    for (let j = n - 1; j >= 0; j--) {
      const st = { zaman: t, j, faz: t * 8 + j, yon: 1 }; let x;
      if (j === 0) {
        if (t < t1) { x = x0(t); Object.assign(st, { adim: 1, bak: -.9, kolA: .5 + .5 * Math.sin(t * 6) }) }
        else if (t < t1 + 2.8) { const d = dus(t, t1, dur0); x = d.x; Object.assign(st, d.st); if (t > t1 + .5 && t < t1 + 2.5) sersem(x - HB * .8, gy - HB * .22, HB * .22, t - t1) }
        else if (t < 9.3) { x = dur0 - HB * .15 - ease.io(seg01(t, 5.4, 6.8)) * HB * .8; Object.assign(st, { adim: t > 5.4 && t < 6.8 ? 1 : 0, stil: 'sallan', yumru: 1, bandaj: t > 6.8, duygu: t > t2 + .3 && t < t2 + 2.6 ? 'mutlu' : 'sersem', zipla: t > t2 + 1.2 && t < t2 + 2.6 ? Math.abs(Math.sin(t * 10)) * .6 : 0, bak: .6 }) }
        else { x = dur0 - HB * .95 + ease.in(seg01(t, 9.3, dur)) * W * .9; Object.assign(st, { adim: 1, yumru: 1, bandaj: true, duygu: 'mutlu', zipla: t > 9.6 && t < 10.3 ? Math.sin(seg01(t, 9.6, 10.3) * Math.PI) * 2.5 : 0 }) }
      } else if (j === ikinci) {
        const hedef = dur0 - HB * .05;
        if (t < 3) { x = x0(t) - sp; st.adim = 1 }
        else if (t < 6.2) { x = x0(t1) - sp; Object.assign(st, { duygu: t > t1 + .2 && t < t1 + 1.2 ? 'sasir' : 'mutlu', zipla: t > t1 + 1.3 && t < t1 + 2.8 ? Math.abs(Math.sin(t * 10)) * .7 : 0, bak: .7 }) }
        else if (t < t2) { x = lerp(x0(t1) - sp, hedef, seg01(t, 6.2, t2)); Object.assign(st, { adim: 1, bak: -.9, kolA: .5 + .5 * Math.sin(t * 6), duygu: 'mutlu' }) }
        else if (t < t2 + 2.8) { const d = dus(t, t2, hedef); x = d.x; Object.assign(st, d.st); if (t > t2 + .5 && t < t2 + 2.5) sersem(x - HB * .8, gy - HB * .22, HB * .22, t - t2) }
        else { x = hedef + ease.in(seg01(t, 9.3, dur)) * W * .9 - (t < 9.3 ? 0 : 0); Object.assign(st, { adim: t > 9.3 ? 1 : 0, yumru: 1, bandaj: true, duygu: 'mutlu', zipla: t > 9.6 && t < 10.3 ? Math.sin(seg01(t, 9.6, 10.3) * Math.PI) * 2.5 : 0 }) }
      } else {
        x = (t < 3 ? x0(t) : x0(t1)) - j * sp; Object.assign(st, { adim: t < 3 || t > 9.3 ? 1 : 0, duygu: (t > t1 + 1.2 && t < t1 + 2.8) || (t > t2 + 1.1 && t < t2 + 2.8) ? 'mutlu' : t > t1 && t < t1 + 1.2 ? 'sasir' : null, zipla: (t > t1 + 1.3 && t < t1 + 2.8) || (t > t2 + 1.2 && t < t2 + 2.8) ? Math.abs(Math.sin(t * 10 + j)) * .7 : 0 });
        if (t > 9.3) x += ease.in(seg01(t, 9.3, dur)) * W * .9;
      }
      kc(ch[j], x, gy, st);
    }
    for (const tt of [t1, ikinci > 0 ? t2 : -9]) if (t > tt && t < tt + .5) pow(px - HB * .1, gy - HB * 1.05, HB * .6, seg01(t, tt, tt + .5));
  };
  const cam = t => { let kk = 0; for (const tt of [t1, t2]) kk = Math.max(kk, seg01(t, tt - .3, tt) * (1 - seg01(t, tt + 1.8, tt + 2.4))); return { z: 1.02 + .16 * ease.io(kk), fx: px - HB * .3, fy: gy - HB * .55, sx: (t > t1 && t < t1 + .2) || (t > t2 && t < t2 + .2) ? Math.sin(t * 90) * H * .01 : 0 } };
  return { dur, draw, cam, ev };
}

// ARI: arı sürüsü birinin başında vızıldar, sokar (yumru), çığlıklarla kovalar; liderin yüksek alarmı arıları kaçırır
function segAri(c) {
  const O = ortak(c), { ch, n, gy, HB, sp, ev, adimEv, kc, kurbanSec } = O;
  const v = n > 1 ? kurbanSec(0) : 0, kah = 0, merkez = W * .55 + (n - 1) * sp * .5, pos = j => merkez - j * sp;
  const tA = 3.2, tS = 4.7, tK = 5.1, tZ = 8.6, tL = 9.4, dur = 12.6, amp = W * .3, w = 2.4;
  const vx = t => t < tK ? pos(v) : t < tZ ? panikX(t, tK, pos(v), amp, w) : panikX(tZ, tK, pos(v), amp, w);
  const suru = t => { if (t < tA) return null; if (t < tK) { const q = ease.out(seg01(t, tA, tA + .9)); return [lerp(W * 1.15, pos(v), q), gy - HB * 1.25] } if (t < tL) return [vx(t - .3), gy - HB * 1.15] ; const q = ease.in(seg01(t, tL, tL + 1.2)); return [lerp(vx(tZ), W * 1.3, q), gy - HB * 1.15 - q * H * .5] };
  adimEv(0, 3); adimEv(11, 1.6);
  ev.push({ k: 'vizilti', t: tA, d: tL + 1.2 - tA, v: .7 }, { k: 'tokat', t: 3.9, v: .5 }, { k: 'tokat', t: 4.3, v: .5 }, { k: 'tokat', t: tS, v: .8 }, { k: 'ciglik', t: tS + .05, d: 1, v: .95, p: ch[v].perde || 1 }, { k: 'zipla', t: tS, v: .6 },
    { k: 'adim', t: tK, d: tZ - tK, hiz: 7, v: .45, tur: 'kosu' }, { k: 'ciglik', t: 6.4, d: .9, v: .8 }, { k: 'ciglik', t: 7.6, d: .8, v: .75 }, { k: 'kayan', t: tL, d: .8, v: .5 }, { k: 'agla', t: 9.8, d: 1.1, v: .6, p: ch[v].perde || 1 }, { k: 'alkis', t: 10.6, d: 1.2, v: .4 });
  zilEv(ev, ch[kah], tZ, 1.4, 1.25);
  const draw = t => {
    for (let j = n - 1; j >= 0; j--) {
      const st = { zaman: t, j, faz: t * 8 + j, yon: 1, adim: t < 3 || t > 11 ? 1 : 0 };
      let x = t < 3 ? gir(t, 0, 3, -W * .1 - j * sp, pos(j)) : pos(j);
      if (j === v) { if (t > tK) x = vx(t); Object.assign(st, { duygu: t > tA + .5 && t < tS ? 'korku' : t >= tS && t < tZ ? 'ciglik' : t >= tZ && t < 9.8 ? 'sersem' : t >= 9.8 && t < 10.9 ? 'agla' : t > 10.9 ? 'mutlu' : null, kolA: t > 3.6 && t < tS ? .5 + .5 * Math.sin(t * 25) : t > tK && t < tZ ? 1 : 0, zipla: t > tS && t < tK ? Math.sin(seg01(t, tS, tK) * Math.PI) * 3 : 0, yumru: t > tS ? ease.back(seg01(t, tS, tS + .4)) * 1.4 : 0, adim: st.adim || (t > tK && t < tZ) ? 1 : 0, stil: t > tK && t < tZ ? 'kos' : null, yon: t > tK && t < tZ ? panikYon(t, tK, w) : 1, titre: t > tA + .5 && t < tS ? .6 : 0, kalp: t > 10.6 && t < 11.4 ? 1 : 0 }) }
      else if (j === kah && n > 1) Object.assign(st, { calis: t > tZ && t < tZ + 1.4, kolA: t > tZ - .3 && t < tZ + 1.5 ? 1 : 0, sq: t > tZ - .3 && t < tZ ? .1 : 0, zipla: t > tZ && t < tZ + 1.4 ? .6 : 0, duygu: t > tK && t < tZ ? 'korku' : t > 9.8 ? 'mutlu' : null, titre: t > tK && t < tZ ? .4 : 0 });
      else Object.assign(st, { duygu: t > tK && t < tZ ? 'korku' : t > 9.8 ? 'mutlu' : null, sq: t > tK && t < tZ ? .22 : 0, titre: t > tK && t < tZ ? .5 : 0, kapak: t > tK && t < tZ ? .6 : 0 });
      if (n === 1 && t > tZ && t < tZ + 1.4) { st.calis = true; st.kolA = 1 }
      if (t > 11) x += ease.in(seg01(t, 11, dur)) * W;
      kc(ch[j], x, gy, st);
    }
    const s = suru(t); if (s) for (let i = 0; i < 7; i++) { const yon = t > tL ? 1 : Math.cos(t * 7 + i * 1.3) >= 0 ? 1 : -1; ariCiz(s[0] + Math.cos(t * 7 + i * 1.3) * HB * (.3 + (i % 3) * .08), s[1] + Math.sin(t * 9 + i * 2) * HB * .16, HB * .09, t, i, yon) }
    if (t > tS && t < tS + .5) pow(pos(v), gy - HB * 1.1, HB * .45, seg01(t, tS, tS + .5));
    if (t > tZ && t < tZ + 1.2) { const xx = n > 1 ? pos(kah) : vx(tZ); g.save(); g.strokeStyle = 'rgba(255,240,120,.7)'; g.lineWidth = H * .006; for (let i = 0; i < 3; i++) { const r = HB * (.4 + ((t - tZ) * 1.6 + i / 3) % 1 * 1.2); g.globalAlpha = 1 - (((t - tZ) * 1.6 + i / 3) % 1); g.beginPath(); g.arc(xx, gy - HB * .9, r, -1.2, 1.2); g.stroke() } g.restore() }
  };
  const cam = t => { const kk = seg01(t, tA + .3, tA + .8) * (1 - seg01(t, tK - .2, tK + .3)); return { z: 1.02 + .14 * ease.io(kk), fx: pos(v), fy: gy - HB * .8, sx: t > tS && t < tS + .25 ? Math.sin(t * 80) * H * .008 : 0 } };
  return { dur, draw, cam, ev };
}

const YENI_OLAYLAR = { dere: segDere, yanma: segYanma, islanma: segIslanma, kavga: segKavga, korku: segKorku, agla: segAgla, carpma: segCarpma, ari: segAri };
const _segHikaye = SEGLER.hikaye;
// Konuya göre müzik (2026-12-26): ses/muzik/<tur>__<ad>.mp3 — YouTube Ses Kitaplığı parçaları
const MUZIK_TUR = { alay: 'gezi', yuru: 'gezi', binis: 'gezi', portal: 'gezi', yaris: 'gezi', katil: 'gezi', yakin: 'gezi',
  dusme: 'komik', carpma: 'komik', kavga: 'komik', dere: 'komik', yanma: 'komik', islanma: 'komik', sekil: 'komik', buyume: 'komik', sesdegis: 'komik', ari: 'komik',
  korku: 'gizem', agla: 'gece', hediye: 'final', konser: 'final', final: 'final' };
SEGLER.hikaye = c => { const o = (c.p || {}).olay; const s = YENI_OLAYLAR[o] ? YENI_OLAYLAR[o](c) : _segHikaye(c);
  for (const e of s.ev || []) if (e.k === 'muzik' && !e.tur) e.tur = MUZIK_TUR[o] || 'gezi'; return s };
window.HAZIR = true;
