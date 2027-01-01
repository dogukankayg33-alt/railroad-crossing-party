// ============================================================ 3D SAHNE MOTORU (2027-01-01)
// Referans: @fumikirizone — 20–35 sn dikey Shorts, fotoğraf zemin üstünde 3D melez geçit karakterleri.
// Kendi karakterlerimiz ilkel geometrilerden kurulur (kopya değil). Her şey t'nin saf fonksiyonu:
// aynı t → aynı kare (kayıt, atlama ve kapak için). kolaj.html bu modülü yükler; ses/kodlama orada.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, seg01 = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const ease = { io: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, out: t => 1 - Math.pow(1 - t, 3), in: t => t * t * t,
  back: t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) },
  el: t => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * 2.094) + 1 };
function RNG(seed) { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const pick = (a, R) => a[Math.floor(R() * a.length) % a.length];
const hsh = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x) };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- dokular ve malzemeler
const DOKU = {};
function tuval(k, w, h, ciz) { if (DOKU[k]) return DOKU[k]; const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return DOKU[k] = t }
const bantDoku = (c1, c2, n) => tuval('bant' + c1 + c2 + n, 64, 512, (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? c2 : c1; g.fillRect(0, i * h / n, w, h / n + 1) } });
const caprazDoku = (c1, c2, n, kenar, yazi) => tuval('cap' + c1 + c2 + n + kenar + yazi, 1024, 128, (g, w, h) => {
  g.fillStyle = c1; g.fillRect(0, 0, w, h);
  if (n > 1) { g.fillStyle = c2; const s = w / n; for (let i = -2; i < n + 2; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s + s / 2, 0); g.lineTo(i * s + s / 2 - h * .7, h); g.lineTo(i * s - h * .7, h); g.fill() } }
  if (kenar) { g.strokeStyle = kenar; g.lineWidth = 12; g.strokeRect(8, 8, w - 16, h - 16) }
  if (yazi) { g.fillStyle = '#151515'; g.font = '900 88px Arial Black,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(yazi, w / 2, h / 2 + 4) } });
const yuvarDoku = (k, ic, dis) => tuval('yuv' + k, 128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, ic); r.addColorStop(.35, ic.replace(/[\d.]+\)$/, '.55)')); r.addColorStop(1, dis); g.fillStyle = r; g.fillRect(0, 0, w, w) });
const PD = { yumusak: () => yuvarDoku('y', 'rgba(255,255,255,1)', 'rgba(255,255,255,0)'),
  yildiz: () => tuval('yildiz', 128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.15, 'rgba(255,255,255,.8)'); r.addColorStop(.4, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? 10 : 62; g.lineTo(64 + Math.cos(a) * rr, 64 + Math.sin(a) * rr) } g.fill() }),
  kare: () => tuval('kare', 32, 32, (g) => { g.fillStyle = '#fff'; g.fillRect(4, 8, 24, 16) }),
  duman: () => tuval('duman', 128, 128, (g, w) => { for (let i = 0; i < 9; i++) { const x = 64 + Math.cos(i * 2.4) * 22 * (i ? 1 : 0), y = 64 + Math.sin(i * 2.4) * 22 * (i ? 1 : 0), rr = i ? 30 : 42; const r = g.createRadialGradient(x, y, 0, x, y, rr); r.addColorStop(0, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w) } }) };
const MC = {};
function mat(k, o) { return MC[k] || (MC[k] = new THREE.MeshStandardMaterial({ roughness: .45, metalness: .08, ...o })) }
const M = { siyah: () => mat('siyah', { color: 0x1a1a1a, roughness: .32, metalness: .35 }), siyahCift: () => mat('siyahC', { color: 0x151515, roughness: .4, metalness: .3, side: THREE.DoubleSide }),
  krom: () => mat('krom', { color: 0xdddddd, roughness: .18, metalness: 1 }), beyaz: () => mat('beyaz', { color: 0xf4f4f2, roughness: .5 }), kemik: () => mat('kemik', { color: 0xe8dfc8, roughness: .75, map: gurultuDoku('kemik', '#e8dfc8', 18) }) };
function gurultuDoku(k, taban, g0) { return tuval('gur' + k, 256, 256, (g, w, h) => { g.fillStyle = taban; g.fillRect(0, 0, w, h); const R = RNG(k.length * 99); for (let i = 0; i < 2400; i++) { const v = (R() - .5) * g0; g.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${Math.abs(v) / 100})`; g.fillRect(R() * w, R() * h, 3, 3) } }) }
const MEYVE_DOKU = {
  karpuz: () => tuval('karpuz', 512, 256, (g, w, h) => { g.fillStyle = '#3f9b3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d5c22'; for (let i = 0; i < 14; i++) { g.beginPath(); const x = i * w / 14; for (let y = 0; y <= h; y += 8) g.lineTo(x + Math.sin(y * .09 + i) * 7, y); for (let y = h; y >= 0; y -= 8) g.lineTo(x + 13 + Math.sin(y * .09 + i + 1) * 7, y); g.fill() } }),
  ananas: () => tuval('ananas', 512, 256, (g, w, h) => { g.fillStyle = '#e0a22a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a5a12'; g.lineWidth = 5; for (let i = -20; i < 40; i++) { g.beginPath(); g.moveTo(i * 26, 0); g.lineTo(i * 26 + h, h); g.stroke(); g.beginPath(); g.moveTo(i * 26, 0); g.lineTo(i * 26 - h, h); g.stroke() } }),
  balkabagi: () => tuval('balkabagi', 512, 256, (g, w, h) => { const r = g.createLinearGradient(0, 0, w / 10, 0); r.addColorStop(0, '#c4540f'); r.addColorStop(.5, '#f08a24'); r.addColorStop(1, '#c4540f'); g.fillStyle = r; for (let i = 0; i < 10; i++) { g.save(); g.translate(i * w / 10, 0); g.fillRect(0, 0, w / 10, h); g.restore() } }),
  portakal: () => gurultuDoku('portakal', '#f59a1a', 30),
  kaktus: () => tuval('kaktus', 512, 256, (g, w, h) => { g.fillStyle = '#4f8f3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { const x = i * w / 16; const r = g.createLinearGradient(x, 0, x + w / 16, 0); r.addColorStop(0, 'rgba(20,60,20,.55)'); r.addColorStop(.5, 'rgba(140,200,110,.25)'); r.addColorStop(1, 'rgba(20,60,20,.55)'); g.fillStyle = r; g.fillRect(x, 0, w / 16, h) } }) };
const tvYuz = () => tuval('tvyuz', 256, 192, (g, w, h) => { g.fillStyle = '#062a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#7ff6ff'; for (const x of [80, 176]) { g.beginPath(); g.ellipse(x, 80, 30, 38, 0, 0, 7); g.fill() } g.fillStyle = '#062a3a'; for (const x of [88, 184]) { g.beginPath(); g.arc(x, 88, 14, 0, 7); g.fill() } g.strokeStyle = '#7ff6ff'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.arc(128, 122, 36, .3, Math.PI - .3); g.stroke(); g.fillStyle = 'rgba(255,255,255,.06)'; for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2) });

// ---------------------------------------------------------------- yapı taşları
const LAMBA = { kirmizi: 0xff2a1f, mavi: 0x2aa8ff, yesil: 0x2cff7a, pembe: 0xff4fb8, mor: 0xb45cff, amber: 0xffb000, beyaz: 0xfff3c8, turuncu: 0xff7a00 };
const SERIT = { sari: ['#f7c600', '#161616'], kirmizi: ['#e8262b', '#f4f4f2'], mavi: ['#1f7be0', '#f4f4f2'], yesil: ['#22b35a', '#f4f4f2'], pembe: ['#ff6fae', '#fff0f6'], mor: ['#8a4bff', '#f4f4f2'], siyah: ['#f4f4f2', '#181818'], kaktus: ['#4f8f3a', '#2f6a27'] };
const CAPRAZ = { jp: ['#f7c600', '#141414', 7], eu: ['#e8262b', '#f6f6f4', 5], us: ['#f8f8f6', '#f8f8f6', 1, '#151515'], mavi: ['#1f7be0', '#f4f4f2', 7], pembe: ['#ff6fae', '#ffffff', 7], yesil: ['#22b35a', '#f4f4f2', 7] };
function golgeli(o) { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true } }); return o }
function silindir(r, L, malz, seg = 24) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, seg), malz); return m }
function kutu(w, h, d, malz, r = .04) { return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), malz) }
function lamba(renk, r = .13, gozbebek = true) {
  const gr = new THREE.Group();
  const gov = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.28, r * 1.34, r * .6, 32), M.siyah()); gov.rotation.x = Math.PI / 2; gr.add(gov);
  const lm = new THREE.MeshStandardMaterial({ color: renk, emissive: renk, emissiveIntensity: .05, roughness: .22 });
  const mer = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), lm); mer.scale.z = .45; mer.position.z = r * .32; gr.add(mer);
  const sip = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.38, r * 1.38, r * 1.15, 24, 1, true, Math.PI / 2, Math.PI), M.siyahCift()); sip.rotation.x = Math.PI / 2; sip.position.z = r * .55; gr.add(sip);
  let gb = null; if (gozbebek) { gb = new THREE.Mesh(new THREE.SphereGeometry(r * .3, 16, 12), M.siyah()); gb.position.z = r * .72; gb.scale.z = .5; gr.add(gb) }
  gr.userData = { yak: a => { lm.emissiveIntensity = .04 + a * 11 }, renk: c => { lm.color.set(c); lm.emissive.set(c) }, gb };
  return gr;
}
function capraz(tip, s = 1) {
  const [c1, c2, n, kenar] = CAPRAZ[tip] || CAPRAZ.jp; const gr = new THREE.Group();
  ['RAILROAD', 'CROSSING'].forEach((yz, i) => { const m = kutu(1.6 * s, .26 * s, .05 * s, mat('cap' + tip + i, { map: caprazDoku(c1, c2, n, kenar, tip === 'us' ? yz : ''), roughness: .5 }), .02); m.rotation.z = i ? -.62 : .62; m.position.z = i * .03 * s; gr.add(m) });
  const c = silindir(.045 * s, .1 * s, M.krom(), 12); c.rotation.x = Math.PI / 2; c.position.z = .04 * s; gr.add(c);
  return gr;
}
function bacak(c1, c2, uz, ayakRenk, r = .062) {
  const kalca = new THREE.Group();
  const ust = silindir(r, uz, mat('bc' + c1 + c2, { map: bantDoku(c1, c2, 4) })); ust.position.y = -uz / 2; kalca.add(ust);
  const diz = new THREE.Group(); diz.position.y = -uz; kalca.add(diz);
  diz.add(new THREE.Mesh(new THREE.SphereGeometry(r * 1.35, 16, 12), M.siyah()));
  const alt = silindir(r * .92, uz, mat('bc' + c1 + c2, {})); alt.position.y = -uz / 2; diz.add(alt);
  const ayak = kutu(.2, .13, .34, mat('ayk' + ayakRenk, { color: ayakRenk, roughness: .35 }), .05); ayak.position.set(0, -uz - .03, .07); diz.add(ayak);
  return { kalca, diz, tip: 'iki' };
}
function kolYap(serit, yon) {
  const piv = new THREE.Group(); const L = .85; const [c1, c2] = SERIT[serit] || SERIT.kirmizi;
  const m = kutu(L, .085, .05, mat('kol' + serit, { map: caprazDoku(c1 === '#f7c600' ? '#e8262b' : c1, '#f6f6f4', 5) }), .02); m.position.x = yon * L / 2; piv.add(m);
  const uc = lamba(LAMBA.kirmizi, .05, false); uc.position.set(yon * L * .88, .075, 0); piv.add(uc);
  return { piv, uc, yon };
}

// ---------------------------------------------------------------- karakter kurucu
// tf: { govde:'direk|kaktus|kopek|orumcek', bas:'lamba2|kafatasi|karpuz|ananas|balkabagi|portakal|led|tv', capraz, lamba, serit, ayak, kol, olcek, ses }
const GOVDELER = ['direk', 'direk', 'direk', 'kaktus', 'kopek', 'orumcek'];
const BASLAR = ['lamba2', 'kafatasi', 'karpuz', 'ananas', 'balkabagi', 'portakal', 'led', 'tv'];
const ZILLER = ['kankan', 'ding', 'bip', 'dong', 'cin', 'tiz', 'yodel', 'vuvu', 'boop', 'robot', 'kus', 'ksilofon', 'kazoo', 'siren', 'muzikkutusu', 'guguk', 'palyaco'];
export function tarifUret(R, seviye = 1) {
  if (seviye <= 0) return { govde: 'direk', bas: 'lamba2', capraz: pick(['jp', 'eu', 'us'], R), lamba: 'kirmizi', serit: 'sari', ayak: pick(['#d62828', '#222222', '#f7c600'], R), kol: true, ses: pick(['kankan', 'ding', 'bip', 'dong'], R) };
  const govde = seviye >= 2 ? pick(['kaktus', 'kopek', 'orumcek', 'direk'], R) : pick(GOVDELER, R);
  const bas = pick(seviye >= 2 ? BASLAR.slice(1) : BASLAR, R);
  return { govde, bas, capraz: pick(Object.keys(CAPRAZ), R), lamba: pick(Object.keys(LAMBA), R), serit: govde === 'kaktus' ? 'kaktus' : pick(['sari', 'kirmizi', 'mavi', 'yesil', 'pembe', 'mor', 'siyah'], R),
    ayak: pick(['#d62828', '#222222', '#f7c600', '#1f7be0', '#ff6fae', '#22b35a'], R), kol: govde !== 'orumcek' && R() < .75, ses: pick(ZILLER, R), olcek: seviye >= 2 ? 1.12 : 1 };
}
function basYap(K, tf) {
  const g = new THREE.Group(); const rk = LAMBA[tf.lamba] ?? LAMBA.kirmizi; let ust = .55;
  const goz = (x, y, z, r) => { const l = lamba(rk, r); l.position.set(x, y, z); g.add(l); K.lambalar.push(l); return l };
  switch (tf.bas) {
    case 'kafatasi': { const k = new THREE.Mesh(new THREE.SphereGeometry(.42, 40, 28), M.kemik()); k.scale.set(1, 1.02, 1.08); k.position.y = .12; g.add(k);
      const ch = kutu(.52, .22, .36, M.kemik(), .08); ch.position.set(0, -.2, .12); g.add(ch);
      for (const s of [-1, 1]) { const y = new THREE.Mesh(new THREE.SphereGeometry(.15, 20, 14), M.siyah()); y.position.set(s * .16, .07, .34); y.scale.z = .55; g.add(y); goz(s * .16, .07, .4, .085) }
      const bu = new THREE.Mesh(new THREE.ConeGeometry(.06, .1, 3), M.siyah()); bu.rotation.x = Math.PI; bu.position.set(0, -.07, .45); g.add(bu);
      for (let i = 0; i < 6; i++) { const d = kutu(.055, .08, .04, M.beyaz(), .01); d.position.set(-.14 + i * .056, -.2, .31); g.add(d) } ust = .62; break }
    case 'karpuz': case 'ananas': case 'balkabagi': case 'portakal': {
      const sk = { karpuz: [1.05, .95, 1], ananas: [.82, 1.15, .82], balkabagi: [1.1, .82, 1.1], portakal: [.95, .95, .95] }[tf.bas];
      const m = new THREE.Mesh(new THREE.SphereGeometry(.42, 48, 32), mat('mv' + tf.bas, { map: MEYVE_DOKU[tf.bas](), roughness: tf.bas === 'portakal' ? .8 : .45 })); m.scale.set(...sk); g.add(m);
      goz(-.15, .06, .37 * sk[2], .095); goz(.15, .06, .37 * sk[2], .095);
      const ag = new THREE.Mesh(new THREE.TorusGeometry(.12, .022, 8, 20, Math.PI), M.siyah()); ag.rotation.z = Math.PI; ag.position.set(0, -.1, .4 * sk[2]); g.add(ag);
      if (tf.bas === 'ananas') for (let i = 0; i < 9; i++) { const y = new THREE.Mesh(new THREE.ConeGeometry(.06, .42, 6), mat('yaprak', { color: 0x2f8f3a })); const a = i * 2.4; y.position.set(Math.cos(a) * .07, .52, Math.sin(a) * .07); y.rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); g.add(y) }
      else { const sp = silindir(.035, .16, mat('sap', { color: 0x5b3a1a }), 8); sp.position.y = .42 * sk[1] + .06; g.add(sp) }
      ust = .42 * sk[1] + .35; break }
    case 'led': { g.add(kutu(.92, .92, .16, M.siyah(), .06)); const R0 = ['kirmizi', 'amber', 'yesil', 'mavi', 'mor', 'pembe'];
      for (let i = 0; i < 9; i++) { const l = lamba(LAMBA[R0[i % 6]], .11, false); l.position.set(((i % 3) - 1) * .28, (1 - Math.floor(i / 3)) * .28, .08); g.add(l); K.lambalar.push(l) } ust = .72; break }
    case 'tv': { g.add(kutu(.86, .64, .52, mat('tv', { color: 0xb9b2a4, roughness: .55 }), .07));
      const e = new THREE.Mesh(new THREE.PlaneGeometry(.66, .48), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: tvYuz(), emissiveIntensity: 1.6 })); e.position.z = .265; g.add(e); K.ekran = e;
      for (const s of [-1, 1]) { const a = silindir(.012, .4, M.krom(), 6); a.position.set(s * .12, .48, 0); a.rotation.z = -s * .4; g.add(a); goz(s * .48, 0, 0, .09).rotation.y = s * Math.PI / 2 } ust = .72; break }
    default: { g.add(kutu(.9, .42, .2, M.siyah(), .06)); goz(-.26, 0, .1, .14); goz(.26, 0, .1, .14); const d = silindir(.035, .35, M.siyah(), 10); d.position.y = .35; g.add(d); ust = .62 }
  }
  const c = capraz(tf.capraz, tf.bas === 'lamba2' ? .62 : .5); c.position.y = ust; g.add(c);
  return g;
}
export function karakter(tf) {
  const K = { kok: new THREE.Group(), gov: new THREE.Group(), bas: null, lambalar: [], bacaklar: [], kollar: [], parcalar: [], tf, boy: 2.3 };
  K.kok.add(K.gov); const [c1, c2] = SERIT[tf.serit] || SERIT.sari;
  const montaj = (o, ebeveyn) => { const m = new THREE.Group(); m.add(o); ebeveyn.add(m); K.parcalar.push(m); return m };
  const basG = basYap(K, tf); const basPiv = new THREE.Group(); K.bas = basPiv;
  if (tf.govde === 'kopek' || tf.govde === 'orumcek') {
    const kopek = tf.govde === 'kopek', y0 = kopek ? .78 : .82;
    const t = kopek ? kutu(.52, .34, 1.0, mat('gv' + tf.serit, { map: bantDoku(c1, c2, 6) }), .1) : new THREE.Mesh(new THREE.SphereGeometry(.4, 32, 24), mat('gv' + tf.serit + 'o', { map: bantDoku(c1, c2, 8) }));
    if (!kopek) t.scale.set(1, .8, 1.25); t.position.set(0, y0, kopek ? 0 : -.2); montaj(t, K.gov);
    if (kopek) { for (const [x, z] of [[-.2, .36], [.2, .36], [-.2, -.36], [.2, -.36]]) { const b = bacak(c1, c2, .34, tf.ayak, .05); b.kalca.position.set(x, y0 - .1, z); b.faz = (x > 0) !== (z > 0) ? Math.PI : 0; montaj(b.kalca, K.gov); K.bacaklar.push(b) }
      const kuyruk = silindir(.025, .45, M.siyah(), 8); kuyruk.position.set(0, y0 + .25, -.62); kuyruk.rotation.x = -.7; montaj(kuyruk, K.gov); const kl = lamba(LAMBA[tf.lamba] ?? LAMBA.kirmizi, .05, false); kl.position.set(0, y0 + .43, -.75); montaj(kl, K.gov); K.lambalar.push(kl) }
    else for (let i = 0; i < 8; i++) { const s = i < 4 ? -1 : 1, j = i % 4, yaw = s > 0 ? (-.9 + j * .6) : (Math.PI + .9 - j * .6);
      const kok = new THREE.Group(); kok.position.set(s * .25, y0, -.2 + (j - 1.5) * .12); kok.rotation.y = yaw;
      const p1 = new THREE.Group(); p1.rotation.z = .7; kok.add(p1); const m1 = silindir(.035, .55, mat('bc' + c1 + c2, { map: bantDoku(c1, c2, 4) }), 10); m1.rotation.z = -Math.PI / 2; m1.position.x = .275; p1.add(m1);
      const dz = new THREE.Group(); dz.position.x = .55; dz.rotation.z = -1.95; p1.add(dz); dz.add(new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 8), M.siyah())); const m2 = silindir(.03, 1.05, mat('bc' + c1 + c2, {}), 10); m2.rotation.z = -Math.PI / 2; m2.position.x = .525; dz.add(m2);
      montaj(kok, K.gov); K.bacaklar.push({ kalca: kok, diz: dz, p1, yaw, tip: 'cok', faz: i * 1.3 }) }
    basPiv.position.set(0, y0 + (kopek ? .42 : .3), kopek ? .55 : .25); basG.scale.setScalar(kopek ? .78 : .8); basPiv.add(basG); montaj(basPiv, K.gov); K.boy = y0 + 1.4;
  } else {
    const uz = .46, hipY = uz * 2 + .07;
    for (const s of [-1, 1]) { const b = bacak(c1 === '#f7c600' ? '#f7c600' : c1, '#161616', uz, tf.ayak); b.kalca.position.set(s * .16, hipY, 0); b.faz = s > 0 ? Math.PI : 0; montaj(b.kalca, K.gov); K.bacaklar.push(b) }
    const pel = kutu(.5, .2, .26, M.siyah(), .06); pel.position.y = hipY; montaj(pel, K.gov);
    let tepe;
    if (tf.govde === 'kaktus') {
      const km = mat('kaktusg', { map: MEYVE_DOKU.kaktus(), roughness: .7 });
      const g0 = new THREE.Mesh(new THREE.CapsuleGeometry(.3, .9, 8, 24), km); g0.position.y = hipY + .72; montaj(g0, K.gov);
      for (const s of [-1, 1]) { const a = new THREE.Group(); const y1 = new THREE.Mesh(new THREE.CapsuleGeometry(.11, .28, 6, 12), km); y1.rotation.z = Math.PI / 2; y1.position.x = s * .38; a.add(y1); const y2 = new THREE.Mesh(new THREE.CapsuleGeometry(.11, .42, 6, 12), km); y2.position.set(s * .52, .22, 0); a.add(y2); a.position.y = hipY + .55 + (s > 0 ? .12 : 0); montaj(a, K.gov) }
      const dk = new THREE.InstancedMesh(new THREE.ConeGeometry(.012, .07, 4), mat('diken', { color: 0xf3f0d0 }), 60); const q = new THREE.Object3D();
      for (let i = 0; i < 60; i++) { const a = i * 2.39, y = hipY + .35 + (i / 60) * 1.0; q.position.set(Math.cos(a) * .31, y, Math.sin(a) * .31); q.lookAt(Math.cos(a) * 2, y, Math.sin(a) * 2); q.rotateX(Math.PI / 2); q.updateMatrix(); dk.setMatrixAt(i, q.matrix) } montaj(dk, K.gov);
      tepe = hipY + 1.32; basG.scale.setScalar(.82);
    } else { const d = silindir(.075, 1.0, mat('dr' + tf.serit, { map: bantDoku(c1, c2, 8) })); d.position.y = hipY + .5; montaj(d, K.gov); tepe = hipY + 1.0 }
    if (tf.kol) for (const s of [-1, 1]) { const k = kolYap(tf.serit, s); k.piv.position.set(s * .1, tepe - .12, .05); montaj(k.piv, K.gov); K.kollar.push(k); K.lambalar.push(k.uc) }
    basPiv.position.y = tepe + .22; basPiv.add(basG); montaj(basPiv, K.gov); K.boy = tepe + 1.0;
  }
  const s = tf.olcek || 1; K.kok.scale.setScalar(s); K.taban = s; golgeli(K.kok);
  return K;
}
// st: { faz, amp, zipla, dans, kolA, calis, isik, bak, egil, sq, olcek, hiz, sersem, yan }
export function poz(K, st, t) {
  const a = st.amp ?? 0, f = st.faz ?? 0, d = st.dans ?? 0;
  for (const b of K.bacaklar) {
    const ph = f + (b.faz || 0);
    if (b.tip === 'cok') { b.kalca.rotation.y = b.yaw + Math.sin(ph) * .28 * a; b.p1.rotation.z = .7 + Math.max(0, Math.sin(ph + 1.2)) * .35 * a + (st.cokme || 0) * -.5 }
    else { b.kalca.rotation.x = Math.sin(ph) * .55 * a - (st.cokme || 0) * .9; b.diz.rotation.x = Math.max(0, Math.sin(ph + 1.4)) * .9 * a + (st.cokme || 0) * 1.7 }
  }
  K.gov.position.y = Math.abs(Math.sin(f)) * .05 * a + (st.zipla || 0) + Math.abs(Math.sin(t * 6)) * .08 * d - (st.cokme || 0) * .35;
  K.gov.rotation.z = Math.sin(t * 6) * .11 * d + (st.yan || 0); K.gov.rotation.x = (st.egil || 0);
  K.bas.rotation.y = (st.bak || 0) + Math.sin(t * 3) * .15 * d; K.bas.rotation.z = (st.sersem ? Math.sin(t * 9) * .22 * st.sersem : 0) + (st.basEgim || 0);
  const kA = st.kolA ?? 0;
  for (const k of K.kollar) k.piv.rotation.z = k.yon * (lerp(-1.25, .95, kA) + Math.sin(t * 7 + k.yon) * .45 * d);
  const hz = st.hiz || 1.6, fl = Math.floor(t * hz * 2);
  K.lambalar.forEach((l, i) => { const v = st.calis ? ((i + fl) % 2 === 0 ? 1 : .05) * (st.isik ?? 1) : (st.isik ?? 0); l.userData.yak(v); if (l.userData.gb) { l.userData.gb.position.x = Math.sin(st.bak || 0) * .03 + (st.sersem ? Math.sin(t * 12 + i) * .03 : 0) } });
  if (K.ekran) K.ekran.material.emissiveIntensity = .4 + 1.4 * Math.max(st.isik ?? 0, st.calis ? .8 : 0);
  const sq = st.sq || 0, o = (st.olcek ?? 1) * K.taban; K.kok.scale.set(o * (1 + sq * .5), o * (1 - sq), o * (1 + sq * .5));
}
export function montaj(K, fn) { K.parcalar.forEach((m, i) => { const o = fn ? fn(i, K.parcalar.length, m) : null; if (!o) { m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.setScalar(1); m.visible = true; return } m.position.set(...o.p); m.rotation.set(...(o.r || [0, 0, 0])); m.scale.setScalar(o.s ?? 1); m.visible = o.g !== false }) }

// ---------------------------------------------------------------- efektler
class Bulut {
  constructor(sc, n, doku, ek = false) {
    this.n = n; const g = new THREE.BufferGeometry(); this.p = new Float32Array(n * 3); this.s = new Float32Array(n); this.a = new Float32Array(n); this.c = new Float32Array(n * 3).fill(1);
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('boy', new THREE.BufferAttribute(this.s, 1)); g.setAttribute('saydam', new THREE.BufferAttribute(this.a, 1)); g.setAttribute('renk', new THREE.BufferAttribute(this.c, 3));
    this.m = new THREE.ShaderMaterial({ uniforms: { harita: { value: doku }, olcek: { value: 1000 } }, transparent: true, depthWrite: false, blending: ek ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: 'attribute float boy;attribute float saydam;attribute vec3 renk;varying float vA;varying vec3 vC;uniform float olcek;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=boy*olcek/max(.1,-mv.z);gl_Position=projectionMatrix*mv;vA=saydam;vC=renk;}',
      fragmentShader: 'uniform sampler2D harita;varying float vA;varying vec3 vC;void main(){vec4 t=texture2D(harita,gl_PointCoord);float a=t.a*vA;if(a<.004)discard;gl_FragColor=vec4(vC*t.rgb,a);}' });
    this.o = new THREE.Points(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = 5; sc.add(this.o);
  }
  guncelle(fn) { for (let i = 0; i < this.n; i++) { const r = fn(i); if (!r || !(r[4] > 0)) { this.a[i] = 0; continue } this.p[i * 3] = r[0]; this.p[i * 3 + 1] = r[1]; this.p[i * 3 + 2] = r[2]; this.s[i] = r[3]; this.a[i] = Math.min(1, r[4]); if (r[5]) { this.c[i * 3] = r[5][0]; this.c[i * 3 + 1] = r[5][1]; this.c[i * 3 + 2] = r[5][2] } }
    const at = this.o.geometry.attributes; at.position.needsUpdate = at.boy.needsUpdate = at.saydam.needsUpdate = at.renk.needsUpdate = true }
}
const GK = [[1, .23, .19], [1, .58, 0], [1, .84, .04], [.2, .78, .35], [.04, .52, 1], [.75, .35, .95]];
function parlama(sc) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PD.yildiz(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.renderOrder = 6; sc.add(s);
  return { o: s, ayar(p, boy, a, renk = [7, 6, 4.2]) { s.visible = a > 0.01; s.position.copy(p); s.scale.setScalar(boy); s.material.color.setRGB(renk[0] * a, renk[1] * a, renk[2] * a) } } }
function lazer(sc, renk = [16, 1.8, 1.4]) { const g = new THREE.Group(); const ic = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(...renk) }));
  const dis = new THREE.Mesh(new THREE.CylinderGeometry(.085, .085, 1, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(renk[0] * .12, renk[1] * .12, renk[2] * .12), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  g.add(ic, dis); sc.add(g); const y = V(0, 1, 0);
  return { ayar(a, b, k) { g.visible = k > .01; if (!g.visible) return; const d = b.clone().sub(a); g.position.copy(a).addScaledVector(d, .5); g.quaternion.setFromUnitVectors(y, d.clone().normalize()); g.scale.set(k, d.length(), k) } } }
function kaya(sc) { const gm = new THREE.IcosahedronGeometry(.34, 3); const p = gm.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const n = 1 + (hsh(i % 97, 3) - .5) * .18 + Math.sin(v.x * 9) * .04; p.setXYZ(i, v.x * n, v.y * n * .72, v.z * n) } gm.computeVertexNormals();
  const m = new THREE.Mesh(gm, mat('kaya', { color: 0x8a847a, roughness: .92, map: gurultuDoku('kaya', '#8a847a', 60) })); m.position.y = .2; golgeli(m); sc.add(m); return m }
function kapiYap(sc) { const g = new THREE.Group(); const ah = mat('cerceve', { color: 0xf1ede4, roughness: .6 });
  const s1 = kutu(.18, 3.1, .3, ah), s2 = kutu(.18, 3.1, .3, ah), u = kutu(2.1, .22, .32, ah); s1.position.set(-.95, 1.55, 0); s2.position.set(.95, 1.55, 0); u.position.set(0, 3.1, 0); g.add(s1, s2, u);
  const ic = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 3.0), new THREE.MeshBasicMaterial({ color: 0x050505 })); ic.position.set(0, 1.5, -.12); g.add(ic);
  const piv = new THREE.Group(); piv.position.set(-.86, 0, .02); g.add(piv); const kp = kutu(1.72, 3.0, .09, mat('kapi', { color: 0xc23b2c, roughness: .4 }), .03); kp.position.set(.86, 1.5, 0); piv.add(kp);
  for (const y of [.9, 2.1]) { const pn = kutu(1.3, .9, .04, mat('kapiP', { color: 0xa8301f, roughness: .45 }), .02); pn.position.set(.86, y, .06); piv.add(pn) }
  const tk = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), mat('tokmak', { color: 0xd4a94a, metalness: 1, roughness: .25 })); tk.position.set(1.5, 1.45, .12); piv.add(tk);
  golgeli(g); sc.add(g); return { g, piv, parcalar: [s1, s2, u, kp] } }
function pilYap(sc) { const g = new THREE.Group(); const gv = silindir(.28, .8, mat('pilG', { color: 0x1b1b1b, roughness: .3, metalness: .4 }), 32); gv.position.y = .4; g.add(gv);
  const bant = silindir(.285, .3, mat('pilB', { color: 0x2fd66b, roughness: .35, emissive: 0x2fd66b, emissiveIntensity: .25 }), 32); bant.position.y = .6; g.add(bant);
  const uc = silindir(.1, .1, M.krom(), 20); uc.position.y = .85; g.add(uc); golgeli(g); sc.add(g); return g }
function seviyeYap(sc) { const g = new THREE.Group(); const cer = kutu(.9, .42, .06, M.beyaz(), .05); g.add(cer); const ic = kutu(.8, .32, .07, mat('svIc', { color: 0x111111 }), .03); ic.position.z = .01; g.add(ic);
  const bm = new THREE.MeshStandardMaterial({ color: 0x2cff7a, emissive: 0x2cff7a, emissiveIntensity: 2.5 }); const bar = kutu(.74, .26, .08, bm, .02); bar.position.z = .02; g.add(bar);
  const uc = kutu(.08, .2, .06, M.beyaz(), .02); uc.position.x = .49; g.add(uc); sc.add(g);
  return { g, ayar(k) { bar.scale.x = Math.max(.02, k); bar.position.x = -.37 * (1 - k); const c = k < .3 ? 0xff2a1f : k < .6 ? 0xffb000 : 0x2cff7a; bm.color.set(c); bm.emissive.set(c) } } }
function sersemYap(sc) { const g = new THREE.Group(); const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .04 : .1, a = i * Math.PI / 5 + Math.PI / 2; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r) }
  const gm = new THREE.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: false }); const m = new THREE.MeshStandardMaterial({ color: 0xffd60a, emissive: 0xffb000, emissiveIntensity: 1.4 });
  for (let i = 0; i < 4; i++) { const y = new THREE.Mesh(gm, m); g.add(y) } sc.add(g);
  return { g, ayar(p, t, a) { g.visible = a > 0; g.position.copy(p); g.children.forEach((y, i) => { const an = t * 5 + i * Math.PI / 2; y.position.set(Math.cos(an) * .4, Math.sin(t * 3 + i) * .05, Math.sin(an) * .25); y.rotation.z = t * 4; y.scale.setScalar(a) }) } } }

// ---------------------------------------------------------------- sahne, kamera, arka plan
let REN = null, COMP = null, BLOOM = null, RP = null, SAHNELER = [], W3 = 0, H3 = 0, SC = null, CAM = null, AKTIF = null, ARKA = null;
function motor(W, H) {
  if (REN && W3 === W && H3 === H) return; W3 = W; H3 = H;
  REN = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); REN.setPixelRatio(1); REN.setSize(W, H, false);
  REN.shadowMap.enabled = true; REN.shadowMap.type = THREE.PCFSoftShadowMap; REN.toneMapping = THREE.ACESFilmicToneMapping; REN.toneMappingExposure = 1.12; REN.outputColorSpace = THREE.SRGBColorSpace; COMP = null;
  CAM = new THREE.PerspectiveCamera(36, W / H, .1, 200);
}
async function arkaYukle(ad) { const im = new Image(); for (const u of ['arkaplan/' + ad + '.jpg', 'arkaplan/' + ad + '.png']) { try { im.src = u; await im.decode(); break } catch (e) { } } if (!im.naturalWidth) return null;
  const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; t.anisotropy = 8; return t }
function sahneKur(tex, ufuk = .55) {
  SC = new THREE.Scene(); const pm = new THREE.PMREMGenerator(REN); SC.environment = pm.fromScene(new RoomEnvironment(), .04).texture; SC.environmentIntensity = .55;
  SC.add(new THREE.HemisphereLight(0xcfe6ff, 0x6b5a3a, .75));
  const gn = new THREE.DirectionalLight(0xfff2dc, 1.9); gn.position.set(-5, 9, 6); gn.castShadow = true; gn.shadow.mapSize.set(2048, 2048); const sc = gn.shadow.camera; sc.left = -9; sc.right = 9; sc.top = 9; sc.bottom = -4; sc.near = 1; sc.far = 30; gn.shadow.bias = -.0004; gn.shadow.radius = 4; SC.add(gn);
  const z = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .42 })); z.rotation.x = -Math.PI / 2; z.receiveShadow = true; SC.add(z);
  // fotoğraf: kameranın arkasında dev düzlem; temel kadrajı tam kaplar, yaklaşınca hafif bulanık derinlik verir
  const D = 34, fh = 2 * (D + 11) * Math.tan(THREE.MathUtils.degToRad(CAM.fov / 2)) * 1.18;
  if (tex) { const ia = tex.image.width / tex.image.height, fw = Math.max(fh * ia, fh * CAM.aspect * 1.2); const h2 = fw / ia;
    ARKA = new THREE.Mesh(new THREE.PlaneGeometry(fw, h2), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false })); ARKA.position.set(0, 1.55 + (ufuk - .5) * h2, -D); ARKA.renderOrder = -1; SC.add(ARKA);
    const ayna = new THREE.Mesh(ARKA.geometry, ARKA.material); ayna.scale.y = -1; ayna.position.set(0, ARKA.position.y - h2, -D); ayna.renderOrder = -1; SC.add(ayna);
    // düzlemin altından taşan bakışlar için fotoğrafın alt şeridinin ortalama rengi
    const c = document.createElement('canvas'); c.width = 16; c.height = 4; const g = c.getContext('2d'); g.drawImage(tex.image, 0, tex.image.height * .94, tex.image.width, tex.image.height * .06, 0, 0, 16, 4); const d = g.getImageData(0, 0, 16, 4).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2] } const n = d.length / 4; SC.background = new THREE.Color().setRGB(r / n / 255, gg / n / 255, b / n / 255, THREE.SRGBColorSpace) }
  else SC.background = new THREE.Color(0x9fd3ff);
  // tek kompozitör; çok sahneli bölümlerde yalnızca RenderPass'in sahnesi değişir (GPU belleği)
  if (!COMP) { COMP = new EffectComposer(REN, new THREE.WebGLRenderTarget(W3, H3, { type: THREE.HalfFloatType, samples: 4 })); COMP.setSize(W3, H3);
    RP = new RenderPass(SC, CAM); COMP.addPass(RP); BLOOM = new UnrealBloomPass(new THREE.Vector2(W3, H3), .42, .35, 2.6); COMP.addPass(BLOOM); COMP.addPass(new OutputPass()) }
  else RP.scene = SC;
}
const TABAN_KAM = { p: [0, 1.6, 9.5], h: [0, 1.25, 0] };
function kamera(p, h, sars = 0, t = 0, fov) { CAM.position.set(p[0] + Math.sin(t * 71) * sars, p[1] + Math.cos(t * 63) * sars, p[2]); CAM.lookAt(h[0], h[1], h[2]); if (fov && Math.abs(CAM.fov - fov) > .01) { CAM.fov = fov; CAM.updateProjectionMatrix() } }
const kl = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
function kamYol(anlar, t) { // anlar: [[t, p, h]] — aralarında yumuşak geçiş
  let i = 0; while (i < anlar.length - 1 && t >= anlar[i + 1][0]) i++; const a = anlar[i], b = anlar[Math.min(i + 1, anlar.length - 1)];
  if (a === b) return [a[1], a[2]]; const k = ease.io(seg01(t, a[0], b[0])); return [kl(a[1], b[1], k), kl(a[2], b[2], k)] }
const yakinKam = (x, y = 1.6, z = 0, u = 6.6) => [[x * .8, y + .3, z + u], [x, y, z]];

// ---------------------------------------------------------------- ortak davranışlar
const zilEv = (ev, tf, t, d, v = .8, p = 1) => ev.push({ k: 'zil', t, d, ses: tf.ses || 'kankan', p, v, pan: 0, hiz: 1 });
function yuru(K, x0, z0, x1, z1, t, t0, t1, st = {}) { const k = seg01(t, t0, t1); const x = lerp(x0, x1, k), z = lerp(z0, z1, k); K.kok.position.set(x, 0, z); const yurur = t > t0 && t < t1; if (yurur) K.kok.rotation.y = Math.atan2(x1 - x0, z1 - z0); return { amp: yurur ? 1 : 0, faz: (t - t0) * 9, ...st } }
function yuzCevir(K, y, k = 1) { K.kok.rotation.y = lerp(K.kok.rotation.y, y, k) }
function parcalanma(K, R, tx, t, guc = 1) { if (t < tx) return montaj(K, null); const u = t - tx; const Rk = RNG(K.parcalar.length * 7 + Math.floor(tx * 10));
  const vs = K.parcalar.map(() => [(Rk() - .5) * 5 * guc, (2.5 + Rk() * 3.5) * guc, (Rk() - .2) * 3 * guc, (Rk() - .5) * 14, (Rk() - .5) * 14]);
  montaj(K, (i, n, m) => { const v = vs[i]; let y = v[1] * u - 4.9 * u * u; const taban = -(m.parent === K.gov ? 0 : 0); const yer = -1.0 + taban; if (y < yer) y = yer; return { p: [v[0] * u, y, v[2] * u], r: [v[3] * u, v[4] * u, v[3] * u * .5], g: u < 2.2 } }) }
function toplanma(K, R, t0, t, sure = 1.1, uzak = 2.8) { if (t >= t0 + sure + .6) return montaj(K, null); const Rk = RNG(K.parcalar.length * 13 + Math.floor(t0 * 10)); const n = K.parcalar.length;
  const ds = K.parcalar.map(() => { const a = Rk() * 6.283; return [Math.cos(a) * uzak, 1 + Rk() * uzak, Math.sin(a) * uzak * .6, (Rk() - .5) * 9] });
  montaj(K, (i) => { const d = t0 + (i / n) * sure; const k = ease.out(seg01(t, d, d + .6)); if (t < d) return { p: [0, 0, 0], g: false }; const q = ds[i]; return { p: [q[0] * (1 - k), q[1] * (1 - k), q[2] * (1 - k)], r: [q[3] * (1 - k), q[3] * (1 - k), 0], s: lerp(.3, 1, k) } }) }
function konfeti(B, t, t0, seed) { B.guncelle(i => { const u = t - t0 - hsh(i, seed) * 1.2; if (u < 0) return null; const x = (hsh(i, 1 + seed) - .5) * 7, z = (hsh(i, 2) - .5) * 4; const y = 6 - u * (1.2 + hsh(i, 3) * .8); if (y < -.2) return null; return [x + Math.sin(u * 2 + i) * .3, y, z, .09, 1, GK[i % 6]] }) }
function kumSarmal(B, t, t0, sure, hedef, renk = [1, .85, .6], n) { B.guncelle(i => { const k = seg01(t, t0 + hsh(i, 9) * .3, t0 + sure); if (k <= 0 || k >= 1) return null; const a = i * 2.4 + t * 5, r = lerp(2.4, .3, ease.io(k)) * (.6 + hsh(i, 4) * .6), y = lerp(hsh(i, 5) * .4, .2 + hsh(i, 6) * 2.8, ease.io(k)); return [hedef.x + Math.cos(a) * r, y, hedef.z + Math.sin(a) * r * .7, .3 + hsh(i, 7) * .35, Math.min(.85, Math.sin(k * Math.PI) * 1.4), renk] }) }
function pirilti(B, t, t0, sure, merkez, yaricap = 1) { B.guncelle(i => { const u = t - t0 - hsh(i, 11) * sure * .5; if (u < 0 || u > sure) return null; const a = hsh(i, 12) * 6.283, b = hsh(i, 13) * 3.14, r = yaricap * (.3 + u * 1.6); return [merkez.x + Math.cos(a) * Math.sin(b) * r, merkez.y + Math.cos(b) * r * .8 + u * .3, merkez.z + Math.sin(a) * Math.sin(b) * r, .16 * (1 - u / sure) + .04, 1 - u / sure, [6, 5, 2.6]] }) }
function dumanPuf(B, t, t0, merkez, boy = 1, sure = 1.1) { B.guncelle(i => { const u = t - t0; if (u < 0 || u > sure) return null; const a = i * 2.39, r = boy * (.2 + ease.out(u / sure) * 1.1); return [merkez.x + Math.cos(a) * r, merkez.y + Math.sin(a * 1.3) * r * .5 + u * .4, merkez.z + Math.sin(a) * r * .5, boy * (.7 + hsh(i, 2) * .5) * (1 + u), (1 - u / sure) * .9] }) }

// ---------------------------------------------------------------- KALIPLAR
// Her kalıp: (ctx) → { dur, ev, guncelle(t) }. ctx: { R, kadro:[tf], seed }
const KALIP = {};

// 1) DÖNÜŞÜM: kum/ışık sarmalı → parçalar uçarak birleşir → parlama → canlanır; 3 tur tırmanır, finalde hepsi dans
KALIP.donusum = ({ R, kadro, seed }) => {
  const T = 7.2, n = 3, FIN = 5, dur = n * T + FIN + .3, xs = [-1.45, 1.45, 0], zs = [.2, .2, 1.1];
  const K = kadro.slice(0, n).map((tf, i) => { const k = karakter({ ...tf, olcek: (tf.olcek || 1) * (i === 2 ? 1.18 : 1) }); k.kok.position.set(xs[i], 0, zs[i]); SC.add(k.kok); return k });
  const kum = new Bulut(SC, 260, PD.duman()), pr = new Bulut(SC, 160, PD.yildiz(), true), kf = new Bulut(SC, 220, PD.kare()); const fl = parlama(SC);
  const renkler = [[.85, .62, .35], [.45, .8, .4], [1, .6, .9]];
  const ev = [{ k: 'muzik', t: 0, d: dur, bpm: 122, seed, v: .34, tur: 'komik' }];
  for (let i = 0; i < n; i++) { const b = i * T; ev.push({ k: 'whoosh', t: b + .2, v: .6 }, { k: 'sihir', t: b + 1.2, v: .7 }); for (let j = 0; j < 4; j++) ev.push({ k: 'pop', t: b + 1.7 + j * .28, v: .55 });
    ev.push({ k: 'poof', t: b + 3.0, v: .9 }, { k: 'fanfar', t: b + 3.05, d: .9, v: .35 }); zilEv(ev, K[i].tf, b + 3.4, 2.6, .85); ev.push({ k: 'boing', t: b + 4.6, v: .7 }, { k: 'kahkaha', t: b + 5.3, v: .5 }) }
  const F = n * T; zilEv(ev, K[0].tf, F + .3, 4, .5); zilEv(ev, K[1].tf, F + .3, 4, .5, 1.1); ev.push({ k: 'fanfar', t: F + .2, d: 1.6, v: .6 }, { k: 'alkis', t: F + .8, d: 3, v: .5 }, { k: 'boing', t: F + 3.6, v: .8 });
  const anlar = []; for (let i = 0; i < n; i++) { const bb = K[i].boy * K[i].taban; const [p, h] = yakinKam(xs[i], bb * .52, zs[i], bb * 2.35); anlar.push([i * T + .1, p, h], [i * T + T - .9, kl(p, [p[0], p[1], p[2] - .9], 1), h]) } anlar.push([F + .3, [0, 1.9, 10.8], [0, 1.55, .4]], [dur, [0, 1.8, 9.8], [0, 1.55, .4]]);
  return { dur, ev, guncelle(t) {
    const r = Math.min(n - 1, Math.floor(t / T)), u = t - r * T, fin = t >= F;
    K.forEach((k, i) => { const b = i * T; k.kok.visible = t > b + 1.55; const uu = t - b;
      if (!k.kok.visible) return; toplanma(k, R, b + 1.6, t, 1.2); k.kok.rotation.y = fin ? 0 : lerp(0, Math.sin(uu * 1.5) * .25, seg01(uu, 3.2, 3.6));
      const canli = uu > 3.05; const zp = uu > 4.5 && uu < 5.2 ? Math.sin(seg01(uu, 4.5, 5.2) * Math.PI) * .9 : 0;
      const fz = fin ? Math.abs(Math.sin((t - F) * 3.1)) * .35 + (t - F > 3.5 && t - F < 4.3 ? Math.sin(seg01(t - F, 3.5, 4.3) * Math.PI) * 1.1 : 0) : 0;
      poz(k, { calis: canli, isik: canli ? 1 : 0, kolA: canli ? .6 + .4 * Math.sin(uu * 4) : 0, dans: canli && (uu > 5.4 || fin) ? 1 : 0, zipla: zp + fz, sq: uu > 3 && uu < 3.25 ? .15 : 0, bak: canli && !fin ? Math.sin(uu * 1.2) * .3 : 0, hiz: 1.6 + i * .3 }, t) });
    if (!fin) { const hd = V(xs[r], 0, zs[r]); kumSarmal(kum, t, r * T, 1.9, hd, renkler[r]); pirilti(pr, t, r * T + 2.9, 1.3, V(xs[r], 1.3, zs[r]), 1.1); const a = Math.max(0, 1 - Math.abs(u - 3.0) / .35); fl.ayar(V(xs[r], 1.3, zs[r] + .4), 4.5 * a + .1, a) }
    else { kum.guncelle(() => null); pirilti(pr, t, F + .1, 2, V(0, 2.2, .5), 2.2); fl.ayar(V(0, 0, 0), 0, 0) }
    konfeti(kf, t, F + .1, seed % 7);
    const [p, h] = kamYol(anlar, t); const sars = Math.max(0, 1 - Math.abs(u - 3.05) / .25) * .05; kamera(p, h, fin ? 0 : sars, t);
  } };
};

// 2) KAPI: kapı her açılışta daha tuhaf biri çıkar; sonuncusu dev, kapıyı patlatır; sırada dans
KALIP.kapi = ({ R, kadro, seed }) => {
  const T = 5.4, n = 4, FIN = 5.2, dur = n * T + FIN + .3; const kp = kapiYap(SC); kp.g.position.set(0, 0, -1.2);
  const slot = [[-1.6, .3], [1.6, .3], [-.75, -.45], [.55, 1.0]];
  const K = kadro.slice(0, n).map((tf, i) => { const k = karakter({ ...tf, olcek: i === n - 1 ? 1.55 : (tf.olcek || 1) }); SC.add(k.kok); return k });
  const dm = new Bulut(SC, 60, PD.duman()), kf = new Bulut(SC, 220, PD.kare()), pr = new Bulut(SC, 120, PD.yildiz(), true);
  const ev = [{ k: 'muzik', t: 0, d: dur, bpm: 118, seed, v: .32, tur: 'gizem' }];
  for (let i = 0; i < n; i++) { const b = i * T; ev.push({ k: 'bonk', t: b + .1, v: .8 }, { k: 'bonk', t: b + .38, v: .8 });
    if (i < n - 1) { ev.push({ k: 'whoosh', t: b + .9, v: .5 }, { k: 'adim', t: b + 1.3, d: 1.3, hiz: 4, v: .5 }); zilEv(ev, K[i].tf, b + 2.7, 1.5, .85); ev.push({ k: 'kahkaha', t: b + 2.9, v: .45 }, { k: 'adim', t: b + 4.1, d: 1.1, hiz: 4, v: .4 }, { k: 'gum', t: b + 5.05, v: .35 }) }
    else { ev.push({ k: 'stomp', t: b + 1.0, v: .9 }, { k: 'stomp', t: b + 1.6, v: 1 }, { k: 'gum', t: b + 2.2, v: 1 }, { k: 'kavga', t: b + 2.25, v: .6 }, { k: 'poof', t: b + 2.25, v: .9 }, { k: 'ciglik', t: b + 2.5, v: .5 }); zilEv(ev, K[i].tf, b + 3.1, 2, .9, .8) } }
  const F = n * T; ev.push({ k: 'fanfar', t: F + .1, d: 1.6, v: .6 }, { k: 'alkis', t: F + .6, d: 3.5, v: .45 }); K.forEach((k, i) => zilEv(ev, k.tf, F + .4 + i * .15, 3.6, .35, 1 + i * .08));
  const anlar = [[0, [0, 1.9, 8.6], [0, 1.5, -1]]]; for (let i = 0; i < n; i++) { const b = i * T; const uz = i === n - 1 ? 10.5 : 6; anlar.push([b + .2, [0, 1.8, 8.6], [0, 1.5, -1]], [b + 2.3, [0, 1.5 + (i === n - 1 ? .8 : 0), uz], [0, 1.2 + (i === n - 1 ? .9 : 0), .6]], [b + 4.6, [0, 1.8, 8.8], [0, 1.4, 0]]) } anlar.push([F + .4, [0, 2.4, 14], [0, 1.8, .4]], [dur, [0, 2.3, 13.2], [0, 1.8, .4]]);
  return { dur, ev, guncelle(t) {
    const r = Math.min(n - 1, Math.floor(t / T)), u = t - r * T, fin = t >= F, son = r === n - 1;
    // kapı: vuruşta titrer, açılır, kapanır; son turda patlar
    const tit = (u > .05 && u < .6) ? Math.sin(u * 60) * .02 : 0; kp.g.position.x = tit;
    const ac = son ? 0 : ease.out(seg01(u, .85, 1.3)) * (1 - ease.io(seg01(u, 4.7, 5.1)));
    kp.piv.rotation.y = fin ? 0 : -ac * 1.9; const patla = son && !fin ? u >= 2.2 : fin || (r === n - 1 && u >= 2.2);
    kp.parcalar.forEach((m, i) => { if (!patla) { m.visible = true; return } const q = (fin ? F - (n - 1) * T - 2.2 : 0) + (son ? u - 2.2 : 0) + (fin ? t - F : 0); m.visible = q < 1.8; m.rotation.x = q * (i + 1) * 1.7; m.position.z = (i === 3 ? 0 : 0) + q * 3; m.position.y = [1.55, 1.55, 3.1, 1.5][i] + 3 * q - 4.9 * q * q });
    kp.piv.visible = !patla; if (patla) kp.g.children.forEach(c => { if (c.isMesh && c.geometry.type === 'PlaneGeometry') c.visible = false });
    K.forEach((k, i) => { const b = i * T, uu = t - b; k.kok.visible = uu > 1.1; if (!k.kok.visible) return; let st;
      const [sx, sz] = slot[i];
      if (fin) { k.kok.position.set(sx, 0, sz); k.kok.rotation.y = 0; st = { calis: true, isik: 1, dans: 1, kolA: .7, zipla: Math.abs(Math.sin((t - F) * 3 + i)) * .3 } }
      else if (i < n - 1) {
        if (uu < 2.5) st = yuru(k, 0, -1.4, 0, 1.1, uu, 1.1, 2.5); else if (uu < 4.1) { k.kok.position.set(0, 0, 1.1); k.kok.rotation.y = 0; st = { calis: true, isik: 1, kolA: ease.back(seg01(uu, 2.6, 3.0)), zipla: uu > 2.6 && uu < 3.1 ? Math.sin(seg01(uu, 2.6, 3.1) * Math.PI) * .6 : 0, bak: Math.sin(uu * 2) * .3 } }
        else if (uu < 5.2) st = yuru(k, 0, 1.1, sx, sz, uu, 4.1, 5.2, { isik: .4 }); else { k.kok.position.set(sx, 0, sz); k.kok.rotation.y = lerp(k.kok.rotation.y, 0, 1); st = { isik: .4, dans: .5, bak: -sx * .15 } }
      } else { // dev
        if (uu < 2.3) { k.kok.position.set(0, 0, -1.6 + seg01(uu, 1.1, 2.2) * .5); k.kok.rotation.y = 0; st = { amp: uu > 1.1 ? .6 : 0, faz: uu * 5, sq: (uu > 1 && uu < 1.15) || (uu > 1.6 && uu < 1.75) ? .08 : 0 } }
        else { const k2 = seg01(uu, 2.3, 3.3); k.kok.position.set(lerp(0, sx, k2), 0, lerp(-1.1, sz, k2)); k.kok.rotation.y = 0; st = { calis: true, isik: 1, kolA: .5 + .5 * Math.sin(uu * 5), amp: k2 < 1 && k2 > 0 ? .7 : 0, faz: uu * 6, dans: uu > 3.6 ? .6 : 0 } } }
      poz(k, st, t) });
    if (son && !fin) dumanPuf(dm, t, r * T + 2.2, V(0, 1.6, -.9), 1.3, 1.4); else dm.guncelle(() => null);
    pirilti(pr, t, fin ? F + .1 : r * T + 2.6, 1.2, fin ? V(0, 2, .8) : V(0, 1.6, 1.1), fin ? 2.4 : .9);
    konfeti(kf, t, F, seed % 5);
    const [p, h] = kamYol(anlar, t); kamera(p, h, son && u > 2.2 && u < 2.7 ? .12 * (1 - seg01(u, 2.2, 2.7)) : (son && (Math.abs(u - 1.0) < .12 || Math.abs(u - 1.6) < .12) ? .05 : 0), t);
  } };
};

// 3) DÜELLO: kahraman geçit sırayla büyüyen rakiplerle lazer düellosu; son rakip dev, arkadaşlar yardıma gelir
KALIP.duello = ({ R, kadro, seed }) => {
  const T = 7.6, n = 3, FIN = 4.6, dur = n * T + FIN + .3;
  const H0 = karakter({ ...kadro[0], kol: true }); SC.add(H0.kok); const hx = -1.25, rx = 1.35;
  const RK = kadro.slice(1, 1 + n).map((tf, i) => { const k = karakter({ ...tf, olcek: [1, 1.2, 1.7][i] }); SC.add(k.kok); return k });
  const AR = [karakter(tarifUret(R, 0)), karakter(tarifUret(R, 0))]; AR.forEach(k => SC.add(k.kok));
  const lz = [lazer(SC), lazer(SC), lazer(SC), lazer(SC), lazer(SC, [1.5, 6, 18]), lazer(SC, [1.5, 6, 18])]; const dm = new Bulut(SC, 60, PD.duman()), kv = new Bulut(SC, 200, PD.yildiz(), true), kf = new Bulut(SC, 200, PD.kare()); const fl = parlama(SC); const ss = sersemYap(SC);
  const ev = [{ k: 'muzik', t: 0, d: dur, bpm: 132, seed, v: .3, tur: 'komik' }];
  for (let i = 0; i < n; i++) { const b = i * T; ev.push({ k: 'poof', t: b + .15, v: .8 }, { k: 'gum', t: b + .75, v: .8 }); zilEv(ev, H0.tf, b + 1.2, .9, .8); zilEv(ev, RK[i].tf, b + 2.2, .9, .85, i === 2 ? .75 : 1);
    if (i === 1) { ev.push({ k: 'fwoosh', t: b + 3.0, v: .8 }, { k: 'bonk', t: b + 3.4, v: .9 }, { k: 'dusus', t: b + 3.5, v: .7 }, { k: 'fwoosh', t: b + 5.0, v: .9 }, { k: 'gum', t: b + 5.6, v: 1 }, { k: 'kavga', t: b + 5.65, v: .5 }) }
    else if (i === 2) { ev.push({ k: 'fwoosh', t: b + 3.0, v: .8 }, { k: 'bonk', t: b + 3.4, v: .9 }, { k: 'ciglik', t: b + 3.6, v: .6 }, { k: 'adim', t: b + 4.2, d: 1.2, hiz: 8, v: .5 }, { k: 'fwoosh', t: b + 5.5, v: 1 }, { k: 'ates', t: b + 5.6, d: 1, v: .6 }, { k: 'gum', t: b + 6.4, v: 1 }, { k: 'kavga', t: b + 6.45, v: .7 }) }
    else ev.push({ k: 'fwoosh', t: b + 3.0, v: .85 }, { k: 'ates', t: b + 3.1, d: .8, v: .5 }, { k: 'gum', t: b + 3.9, v: 1 }, { k: 'kavga', t: b + 3.95, v: .5 }) }
  const F = n * T; ev.push({ k: 'fanfar', t: F + .1, d: 1.6, v: .65 }, { k: 'alkis', t: F + .5, d: 3.5, v: .5 }); zilEv(ev, H0.tf, F + .3, 3.5, .55);
  const patlama = [3.9, 5.6, 6.4];
  const anlar = [[0, [0, 1.8, 9.5], [0, 1.3, 0]]]; for (let i = 0; i < n; i++) { const b = i * T, yk = i === 2 ? 13.5 : 10.5, rb = RK[i].boy * RK[i].taban, hb = H0.boy * H0.taban; anlar.push([b + .3, [0, 1.9 + i * .5, yk], [0, 1.4 + i * .6, 0]], [b + 1.1, [hx * .7, hb * .6, hb * 2.3], [hx, hb * .52, 0]], [b + 2.0, [rx * .7, rb * .6, rb * 2.3], [rx, rb * .52, 0]], [b + 2.8, [0, 1.9 + i * .5, yk], [0, 1.4 + i * .6, 0]]) } anlar.push([F + .3, [0, 2, 10.5], [-.5, 1.3, 0]], [dur, [0, 2, 9.8], [-.5, 1.3, 0]]);
  return { dur, ev, guncelle(t) {
    const r = Math.min(n - 1, Math.floor(t / T)), u = t - r * T, fin = t >= F; let sars = 0; lz.forEach(l => l.ayar(V(0, 0, 0), V(0, 1, 0), 0)); ss.ayar(V(0, 0, 0), t, 0); fl.ayar(V(0, 0, 0), 0, 0);
    // rakipler
    RK.forEach((k, i) => { const b = i * T, uu = t - b, px = patlama[i]; k.kok.visible = uu > .15 && uu < px + 2.3; if (!k.kok.visible) return; const dus = ease.in(seg01(uu, .15, .75)); k.kok.position.set(rx + (i === 2 ? .4 : 0), (1 - dus) * 4, 0); k.kok.rotation.y = -.55;
      poz(k, { calis: uu > 2.1, isik: uu > .8 ? .7 : 0, kolA: uu > 2.1 ? .8 : 0, sq: uu > .75 && uu < .95 ? .15 : 0, bak: -.2, zipla: uu > 2.1 && uu < 2.6 ? Math.sin(seg01(uu, 2.1, 2.6) * Math.PI) * .3 : 0 }, t); parcalanma(k, R, b + px, t, 1 + i * .3) });
    // kahraman + arkadaşlar
    let hst = { calis: false, isik: .6, kolA: .3, bak: .2 }, hxx = hx, hy = 0, hrot = 0; H0.kok.rotation.y = .55;
    if (!fin) {
      if (u > 1.1 && u < 2.1) hst = { calis: true, isik: 1, kolA: 1, zipla: Math.sin(seg01(u, 1.1, 1.6) * Math.PI) * .3, bak: .2 };
      const vurulur = r >= 1 && u > 3.35 && u < (r === 1 ? 4.6 : 5.3); if (r >= 1 && u > 2.9 && u < 3.4) { const a = seg01(u, 2.9, 3.0); const gz = RK[r].lambalar[0] ? RK[r].lambalar[0].getWorldPosition(V(0, 0, 0)) : V(rx, 2, 0); lz[4].ayar(gz, V(hx, 1.5, 0), a * (r === 2 ? 2.2 : 1.2)); lz[5].ayar(gz.clone().add(V(0, -.1, 0)), V(hx, 1.2, 0), a * (r === 2 ? 2.2 : 1.2)) }
      if (vurulur) { const q = u - 3.35; hxx = hx - Math.min(q, .5) * 1.6; hy = Math.max(0, Math.sin(Math.min(q, .6) / .6 * Math.PI) * .6); hrot = Math.min(q / .5, 1) * 1.45; hst = { isik: .2, sersem: 1, kolA: 0 }; if (q > .6) ss.ayar(V(hxx + .4, .6, 0), t, 1); sars = q < .2 ? .06 : 0 }
      if (r >= 1 && u >= (r === 1 ? 4.6 : 5.3) && u < (r === 1 ? 4.9 : 5.6)) { hxx = hx - .8 * (1 - seg01(u, r === 1 ? 4.6 : 5.3, r === 1 ? 4.9 : 5.6)); hrot = 1.45 * (1 - seg01(u, r === 1 ? 4.6 : 5.3, r === 1 ? 4.9 : 5.6)) }
      const ates = r === 0 ? [3.0, 3.9] : r === 1 ? [5.0, 5.6] : [5.5, 6.4];
      if (u >= ates[0] && u < ates[1]) { const a = ease.out(seg01(u, ates[0], ates[0] + .12)) * (1 + Math.sin(u * 50) * .15); hst = { calis: true, isik: 1, kolA: 1 }; const hd = RK[r].kok.position.clone().add(V(0, 1.4 * RK[r].taban, 0));
        H0.lambalar.slice(0, 2).forEach((l, j) => lz[j].ayar(l.getWorldPosition(V(0, 0, 0)), hd, a * (r === 2 ? 1.6 : 1)));
        if (r === 2) AR.forEach((k, j) => { const l = k.lambalar[0]; if (l) lz[2 + j].ayar(l.getWorldPosition(V(0, 0, 0)), hd, a * 1.4) });
        fl.ayar(hd, 1.5 + Math.sin(u * 40) * .3, a); sars = .03 }
      if (u >= patlama[r] && u < patlama[r] + .5) { const a = 1 - seg01(u, patlama[r], patlama[r] + .5); fl.ayar(RK[r].kok.position.clone().add(V(0, 1.3, .3)), 6 * a + 1, a); sars = .12 * a }
      if (u > patlama[r] + .3) hst = { calis: true, isik: 1, dans: 1, kolA: .8, zipla: Math.abs(Math.sin(u * 4)) * .25 };
    } else hst = { calis: true, isik: 1, dans: 1, kolA: .8, zipla: Math.abs(Math.sin((t - F) * 3.5)) * .35 };
    H0.kok.position.set(hxx, hy, 0); H0.gov.rotation.z = 0; poz(H0, hst, t); H0.gov.rotation.z += hrot;
    AR.forEach((k, j) => { const b = 2 * T + 4.2; const gel = t > b; k.kok.visible = gel; if (!gel) return; const yer = [[-2.4, -.6], [-2.2, .9]][j]; const st = yuru(k, -5, yer[1], yer[0], yer[1], t, b, b + 1.1); if (t > b + 1.1) { k.kok.position.set(yer[0], 0, yer[1]); k.kok.rotation.y = .5; Object.assign(st, { calis: true, isik: 1, kolA: 1, dans: fin ? 1 : 0 }) } poz(k, st, t) });
    const pp = patlama[r]; if (!fin && u > pp - .05) { const ce = RK[r].kok.position.clone(); ce.y = 1.3; pirilti(kv, t, r * T + pp, 1.2, ce, 1.2 + r * .5); dumanPuf(dm, t, r * T + pp + .1, ce, .9 + r * .3, 1.5) } else if (fin) { pirilti(kv, t, F, 2, V(-.6, 2, 0), 2); dm.guncelle(() => null) } else { kv.guncelle(() => null); dm.guncelle(() => null) }
    konfeti(kf, t, F, seed % 3);
    const [p, h] = kamYol(anlar, t); kamera(p, h, sars, t);
  } };
};

// 4) SORUN → ÇÖZÜM: pil biter, yardımcı dev pille şarj eder, aşırı şarjla dev olur, pat diye minicik kalır
KALIP.sorun = ({ R, kadro, seed }) => {
  const dur = 26; const C = karakter({ ...kadro[0], kol: true }); SC.add(C.kok); C.kok.position.set(-.85, 0, .3);
  const Y = karakter(kadro[1] || tarifUret(R, 1)); SC.add(Y.kok); const pil = pilYap(SC); const sv = seviyeYap(SC);
  const kablo = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(.55, .95, .3), V(.3, .2, .6), V(-.3, .12, .6), V(-.75, .7, .35)]), 40, .035, 8), M.siyah()); golgeli(kablo); SC.add(kablo);
  const egri = new THREE.CatmullRomCurve3([V(.55, .95, .3), V(.3, .2, .6), V(-.3, .12, .6), V(-.75, .7, .35)]);
  const en = new Bulut(SC, 12, PD.yildiz(), true), pr = new Bulut(SC, 160, PD.yildiz(), true), kf = new Bulut(SC, 200, PD.kare()); const fl = parlama(SC);
  const ev = [{ k: 'muzik', t: 0, d: dur, bpm: 116, seed, v: .3, tur: 'komik' }]; zilEv(ev, C.tf, .2, 2.6, .85);
  for (let i = 0; i < 4; i++) zilEv(ev, C.tf, 3 + i * .8, .6, .7 - i * .14, 1 - i * .12);
  ev.push({ k: 'agla', t: 6.2, v: .6 }, { k: 'adim', t: 6.6, d: 1.6, hiz: 4, v: .5 }, { k: 'pop', t: 8.5, v: .7 }, { k: 'vizilti', t: 8.7, d: 2.4, v: .5 }, { k: 'sihir', t: 9.5, v: .6 }, { k: 'poof', t: 11.1, v: 1 }, { k: 'fanfar', t: 11.15, d: 1.4, v: .6 }, { k: 'boing', t: 11.6, v: .8 });
  zilEv(ev, C.tf, 12.2, 5.5, .8, 1.15); ev.push({ k: 'kahkaha', t: 13.5, v: .5 }, { k: 'brr', t: 18, d: 3, v: .6 }, { k: 'ciglik', t: 19.6, v: .6 }, { k: 'adim', t: 19.8, d: 1.4, hiz: 9, v: .5 }, { k: 'pop', t: 22, v: 1 }, { k: 'kayan', t: 22.05, v: .6 }, { k: 'kahkaha', t: 23.2, v: .6 }); zilEv(ev, C.tf, 23.8, 2, .55, 1.8);
  const anlar = [[0, [-.3, 1.8, 9], [-.4, 1.4, 0]], [2.6, [-.7, 1.75, 6.6], [-.85, 1.55, 0]], [6.2, [-.6, 1.7, 6.4], [-.8, 1.55, 0]], [7.4, [.2, 1.8, 10], [.2, 1.3, 0]], [10.6, [0, 1.7, 9], [0, 1.35, 0]], [12, [.1, 1.9, 10.2], [.1, 1.5, 0]], [17.5, [0, 2.1, 11], [-.2, 1.7, 0]], [21.5, [0, 2.8, 13.5], [-.3, 2.4, 0]], [22.6, [-.3, 1.2, 5.6], [-.4, .7, 0]], [dur, [-.1, 1.35, 6.8], [-.1, .8, 0]]];
  return { dur, ev, guncelle(t) {
    const enerji = t < 3 ? 1 : t < 6 ? 1 - seg01(t, 3, 6) * .9 : t < 8.6 ? .1 : t < 11 ? lerp(.1, 1, seg01(t, 8.7, 11)) : 1;
    const buy = t < 17.6 ? 1 : t < 21.9 ? lerp(1, 1.9, ease.io(seg01(t, 17.6, 21.9))) + Math.sin(t * 30) * .02 * seg01(t, 18, 21.9) : lerp(.38, .42, Math.sin(t * 3) * .5 + .5);
    const kucuk = t >= 22;
    let st = { calis: enerji > .2, isik: enerji, hiz: 1.6 * Math.max(.3, enerji), kolA: lerp(0, .9, enerji), egil: (1 - enerji) * .35, basEgim: (1 - enerji) * .4, olcek: buy };
    if (t > 11 && t < 12.2) st = { ...st, zipla: Math.sin(seg01(t, 11.1, 12.1) * Math.PI) * 1.4, sq: t < 11.2 ? .15 : 0 };
    if (t >= 12.2 && t < 17.6) st = { ...st, dans: 1, kolA: .5 + .5 * Math.sin(t * 5) };
    if (t >= 17.6 && t < 22) st = { ...st, calis: true, hiz: 4, kolA: 1, sq: Math.sin(t * 20) * .03 };
    if (kucuk) st = { ...st, calis: true, hiz: 3, zipla: Math.abs(Math.sin(t * 4)) * .25, dans: .6 };
    C.kok.position.x = kucuk ? -.4 : -.85; poz(C, st, t);
    if (t >= 12.2 && t < 17.6) C.lambalar.forEach((l, i) => l.userData.renk([0xff2a1f, 0xffb000, 0x2cff7a, 0x2aa8ff, 0xb45cff][(i + Math.floor(t * 4)) % 5])); else C.lambalar.forEach(l => l.userData.renk(LAMBA[C.tf.lamba] ?? LAMBA.kirmizi));
    // yardımcı + pil
    let yst; const kac = t > 19.6 && t < 22.2, don = t >= 22.2;
    if (t < 6.6) { Y.kok.visible = false } else { Y.kok.visible = true;
      if (t < 8.2) yst = yuru(Y, 4.2, .5, 1.45, .5, t, 6.6, 8.2); else if (kac) yst = yuru(Y, 1.45, .5, 4.5, .9, t, 19.8, 21.2, { calis: true, isik: 1, kolA: 1 }); else if (don) yst = yuru(Y, 4.5, .9, 1.2, .6, t, 22.6, 23.8);
      else { Y.kok.position.set(1.45, 0, .5); Y.kok.rotation.y = -1.0; yst = { isik: .6, kolA: t > 11 ? .8 : .3, dans: t > 12.2 && t < 17.6 ? 1 : 0, bak: -.3 } }
      if (don && t > 23.8) { Y.kok.position.set(1.2, 0, .6); Y.kok.rotation.y = -1.0; yst = { calis: true, isik: 1, kolA: 1, yan: Math.sin(t * 8) * .25, dans: .5 } } poz(Y, yst, t) }
    const pilVar = t > 6.6 && t < 19.8; pil.visible = pilVar; if (pilVar) { const px = t < 8.2 ? lerp(3.8, .6, seg01(t, 6.6, 8.2)) : .6; pil.position.set(px, 0, .3); pil.rotation.y = t * .2 }
    kablo.visible = t > 8.5 && t < 19.6;
    en.guncelle(i => { if (t < 8.7 || t > 11) return null; const k = ((t * .9 + i / 12) % 1); const p = egri.getPointAt(1 - k); return [p.x, p.y, p.z, .22, 1, [1, 3, 1.4]] });
    sv.g.visible = t > 2.5 && t < 17.8; sv.g.position.set(-.85, (C.boy + .45) * buy, .3); sv.ayar(enerji); sv.g.lookAt(CAM.position);
    const a = Math.max(0, 1 - Math.abs(t - 11.1) / .4), b = Math.max(0, 1 - Math.abs(t - 22) / .3); fl.ayar(V(-.85, 1.5 * (kucuk ? .4 : 1), .6), 5 * Math.max(a, b) + .1, Math.max(a, b));
    if (t > 11 && t < 13) pirilti(pr, t, 11.1, 1.6, V(-.85, 1.5, .4), 1.4); else if (t > 17.6 && t < 22) pr.guncelle(i => { const u = (t * 2 + hsh(i, 1)) % 1; const a2 = hsh(i, 2) * 6.28; return [-.85 + Math.cos(a2) * u * 1.6, (.5 + hsh(i, 3) * 2.5) * buy, .3 + Math.sin(a2) * u, .08, (1 - u) * seg01(t, 17.6, 18.5), [3, 2.2, .8]] }); else if (kucuk) pirilti(pr, t, 22, 1.5, V(-.3, .6, .4), 1.6); else pr.guncelle(() => null);
    konfeti(kf, t, 11.2, seed % 4);
    const [p, h] = kamYol(anlar, t); kamera(p, h, (t > 17.6 && t < 21.9 ? .02 * seg01(t, 17.6, 21.9) : 0) + b * .1 + a * .06, t);
  } };
};

// 5) FİZİK KAOSU: sırayla yürüyen geçitler taşa takılıp uçar, üst üste kule olur; minik sonuncu atlar, çarpar, kule yıkılır
KALIP.kaos = ({ R, kadro, seed }) => {
  const n = 4, T = 4.2, dur = 1 + n * T + 8.6; const ky = kaya(SC); ky.position.set(-.2, .28, .4); ky.scale.setScalar(1.55); ky.material = mat('kaya2', { color: 0xa9a398, roughness: .9, map: gurultuDoku('kaya', '#a9a398', 60) });
  const K = kadro.slice(0, n).map(tf => { const k = karakter({ ...tf, kol: tf.govde === 'direk' ? tf.kol : false }); SC.add(k.kok); return k });
  const M5 = karakter({ ...tarifUret(R, 0), olcek: .55 }); SC.add(M5.kok);
  const ss = [sersemYap(SC), sersemYap(SC), sersemYap(SC)]; const dm = new Bulut(SC, 50, PD.duman()), pr = new Bulut(SC, 80, PD.yildiz(), true); const gozT = []; for (const s of [-1, 1]) { const g = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), M.beyaz()); const gb = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 8), M.siyah()); gb.position.z = .05; g.add(gb); g.position.set(-.2 + s * .15, .6, .88); g.scale.setScalar(1.5); g.visible = false; SC.add(g); gozT.push(g) }
  const kule = [], kx = 1.35; let yk = 0; K.forEach(k => { kule.push(yk); yk += (k.tf.govde === 'kopek' || k.tf.govde === 'orumcek') ? 1.0 : 1.6 });
  const ev = [{ k: 'muzik', t: 0, d: dur, bpm: 126, seed, v: .3, tur: 'komik' }];
  for (let i = 0; i < n; i++) { const b = 1 + i * T; ev.push({ k: 'adim', t: b, d: 1.5, hiz: 5, v: .45 }, { k: 'bonk', t: b + 1.55, v: .8 }, { k: 'awawa', t: b + 1.65, v: .7 }, { k: 'whoosh', t: b + 1.7, v: .6 }, { k: 'gum', t: b + 2.75, v: .85 }, { k: 'boing', t: b + 2.8, v: .6 }); zilEv(ev, K[i].tf, b + 3.0, 1, .6) }
  const S = 1 + n * T; ev.push({ k: 'adim', t: S, d: 1.2, hiz: 9, v: .4 }, { k: 'zipla', t: S + 1.25, v: .8 }, { k: 'fanfar', t: S + 2.0, d: .8, v: .4 }, { k: 'adim', t: S + 2.6, d: .7, hiz: 9, v: .4 }, { k: 'bonk', t: S + 3.3, v: .7 }, { k: 'urkunc', t: S + 3.5, v: .5 }, { k: 'kavga', t: S + 4.1, v: .7 }, { k: 'gum', t: S + 4.6, v: 1 }, { k: 'gum', t: S + 4.9, v: .8 }, { k: 'gum', t: S + 5.2, v: .7 }, { k: 'kahkaha', t: S + 6.6, v: .7 }); zilEv(ev, M5.tf, S + 5.6, 2.5, .5, 1.6);
  const anlar = [[0, [0, 1.9, 9.5], [0, 1.2, 0]], [S - 1, [.6, 2.6 + yk * .3, 11 + yk * .5], [.5, 1.8 + yk * .3, 0]], [S + 3.2, [.6, 2.6 + yk * .3, 11 + yk * .5], [.5, 1.8 + yk * .3, 0]], [S + 4.8, [.3, 1.6, 9], [.4, .8, 0]], [S + 6.2, [-.4, 1.5, 6.2], [0, .6, .4]], [dur, [-.4, 1.45, 5.8], [0, .6, .4]]];
  return { dur, ev, guncelle(t) {
    const yik = t >= S + 3.4, yikU = t - (S + 3.4); let sars = 0; ss.forEach(s => s.ayar(V(0, 0, 0), t, 0));
    K.forEach((k, i) => { const b = 1 + i * T, u = t - b; k.kok.visible = u > 0; if (!k.kok.visible) return; let st;
      if (u < 1.55) st = yuru(k, -4.2, .4, -.55, .4, u, 0, 1.55);
      else if (u < 2.75) { const q = seg01(u, 1.55, 2.75); const x = lerp(-.55, kx, q), y = Math.sin(q * Math.PI) * (1.8 + kule[i] * .5) + lerp(0, kule[i], q); k.kok.position.set(x, y, .4); k.kok.rotation.y = Math.PI / 2; k.gov.rotation.z = 0; st = { kolA: 1, isik: .8, egil: q * Math.PI * 2 * (i % 2 ? -1 : 1), zipla: 0 } }
      else { k.kok.position.set(kx, kule[i], .4); k.kok.rotation.y = 0; st = { isik: .6, calis: u > 3 && u < 4, sq: u < 2.95 ? .22 : 0, sersem: u < 4 ? .8 : .2, kolA: .2 } }
      if (yik) { const d = yikU - i * .12; if (d > 0) { const q = Math.min(d, 1.3); const yon = i % 2 ? 1 : -1; const x = kx + q * (.45 + i * .45), y = Math.max(0, kule[i] + 2 * q - 4.9 * q * q); k.kok.position.set(x, y, .4 + i * .3 * q); k.kok.rotation.y = yon * .4; st = { isik: .4, calis: d > 2, sersem: 1, kolA: 0 }; poz(k, st, t); k.gov.rotation.z = -yon * Math.min(1, d / .9) * 1.5; if (d > 1.5 && i < 3) ss[i].ayar(V(x - yon * .6, .45, .4 + i * .3), t, 1); return } }
      poz(k, st, t) });
    // minik kahraman
    const u5 = t - S; M5.kok.visible = u5 > 0; if (M5.kok.visible) { let st;
      if (u5 < 1.2) st = yuru(M5, -4, .4, -1.05, .4, u5, 0, 1.2); else if (u5 < 1.9) { const q = seg01(u5, 1.2, 1.9); M5.kok.position.set(lerp(-1.05, .45, q), Math.sin(q * Math.PI) * 1.1, .4); M5.kok.rotation.y = Math.PI / 2; st = { kolA: 1, isik: 1, calis: true } }
      else if (u5 < 2.6) { M5.kok.position.set(.45, 0, .4); M5.kok.rotation.y = 0; st = { calis: true, isik: 1, kolA: 1, zipla: Math.abs(Math.sin(u5 * 9)) * .2, dans: 1 } }
      else if (u5 < 3.35) { st = yuru(M5, .45, .4, 1.0, .4, u5, 2.6, 3.35, { calis: true, isik: 1 }) } else { const q = seg01(u5, 3.35, 3.8); M5.kok.position.set(lerp(1.0, .7, q), 0, .4); M5.kok.rotation.y = Math.PI / 2; st = { sersem: u5 < 5 ? 1 : 0, isik: 1, calis: u5 > 5.5, kolA: u5 > 5.5 ? 1 : 0, dans: u5 > 6.5 ? .7 : 0, sq: u5 < 3.5 ? .2 : 0 } }
      poz(M5, st, t) }
    if (yik) { dumanPuf(dm, t, S + 4.5, V(kx + .5, .4, .8), 1.2, 1.4); if (yikU < .4) sars = .07 } else dm.guncelle(() => null);
    if (u5 > 1.9 && u5 < 3) pirilti(pr, t, S + 1.9, 1, V(.45, 1.2, .4), .8); else pr.guncelle(() => null);
    gozT.forEach(g => { g.visible = t > S + 6.2; g.position.x += 0; g.children[0].position.x = Math.sin(t * 2) * .02 });
    K.forEach((k, i) => { const b = 1 + i * T, u = t - b; if (u > 2.7 && u < 2.9) sars = Math.max(sars, .05) });
    const [p, h] = kamYol(anlar, t); kamera(p, h, sars, t);
  } };
};

// ---------------------------------------------------------------- ek sahne nesneleri (2027-01-01 gece)
function rayYap(sc, z = -1.6) { const g = new THREE.Group(); const rm = mat('rayM', { color: 0x9a9ea3, metalness: .9, roughness: .35 }), tm = mat('travers', { color: 0x5a4030, roughness: .85 });
  for (const s of [-1, 1]) { const r = kutu(60, .1, .08, rm, .02); r.position.set(0, .12, z + s * .5); g.add(r) }
  for (let i = 0; i < 80; i++) { const t = kutu(.22, .08, 1.5, tm, .02); t.position.set(-24 + i * .6, .04, z); g.add(t) } golgeli(g); sc.add(g); return g }
const TREN_RENK = [[0xf4f6f8, 0x1d4fa3], [0xfdd835, 0xe8262b], [0xe8262b, 0xf4f4f2], [0x22b35a, 0xfdd835], [0xff6fae, 0x8a4bff]];
function trenYap(sc, [govR, bantR], n = 3) { const g = new THREE.Group(); const gm = mat('tg' + govR, { color: govR, roughness: .35, metalness: .15 }), bm = mat('tb' + bantR, { color: bantR, roughness: .4 }), cm = mat('tcam', { color: 0x1d2a38, roughness: .08, metalness: .6 }), tk = M.siyah();
  for (let i = 0; i < n; i++) { const v = new THREE.Group(); v.position.x = -i * 3.55; g.add(v);
    const b = kutu(3.4, 1.45, 1.2, gm, .14); b.position.y = 1.0; v.add(b); const bn = kutu(3.42, .22, 1.22, bm, .04); bn.position.y = .62; v.add(bn);
    for (let j = 0; j < 4; j++) for (const s of [-1, 1]) { const c = kutu(.55, .45, .04, cm, .05); c.position.set(-1.2 + j * .8, 1.25, s * .61); v.add(c) }
    for (const x of [-1.15, 1.15]) for (const s of [-1, 1]) { const w = silindir(.2, .1, tk, 18); w.rotation.x = Math.PI / 2; w.position.set(x, .28, s * .5); v.add(w) }
    if (i === 0) { const burun = kutu(.5, 1.2, 1.15, gm, .3); burun.position.set(1.85, .9, 0); v.add(burun); const on = kutu(.06, .6, .9, cm, .05); on.position.set(2.1, 1.25, 0); v.add(on);
      for (const s of [-1, 1]) { const goz = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 14), M.beyaz()); goz.position.set(2.12, 1.3, s * .22); goz.scale.x = .5; v.add(goz); const gb = new THREE.Mesh(new THREE.SphereGeometry(.08, 12, 10), M.siyah()); gb.position.set(2.19, 1.28, s * .2); v.add(gb);
        const f = lamba(0xfff3c8, .09, false); f.rotation.y = Math.PI / 2; f.position.set(2.1, .62, s * .38); f.userData.yak(1); v.add(f) } } }
  golgeli(g); sc.add(g); return g }
function kupaYap(sc) { const p = []; for (let i = 0; i <= 12; i++) { const t = i / 12; p.push(new THREE.Vector2([.18, .16, .06, .05, .12, .3, .34, .32][Math.min(7, Math.floor(t * 8))], t * .8)) }
  const m = new THREE.Mesh(new THREE.LatheGeometry(p, 32), new THREE.MeshStandardMaterial({ color: 0xffc83d, metalness: 1, roughness: .22, emissive: 0x553300, emissiveIntensity: .4 })); golgeli(m); sc.add(m); return m }
function bitisYap(sc, z) { const g = new THREE.Group(); const dm = mat('bitisD', { color: 0xf4f4f2 }); for (const s of [-1, 1]) { const d = silindir(.06, 3.8, dm, 12); d.position.set(s * 2.4, 1.9, z); g.add(d) }
  const dk = tuval('dama', 512, 64, (c, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.fillRect(i * 32, j * 32, 32, 32) } });
  const b = new THREE.Mesh(new THREE.PlaneGeometry(4.8, .6), new THREE.MeshStandardMaterial({ map: dk, side: THREE.DoubleSide })); b.position.set(0, 3.5, z); g.add(b); golgeli(g); sc.add(g); return g }
function meyveTop(sc, tur, r = .35) { const sk = { karpuz: [1.05, .95, 1], ananas: [.82, 1.15, .82], balkabagi: [1.1, .82, 1.1], portakal: [.95, .95, .95] }[tur] || [1, 1, 1];
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), mat('mv' + tur, { map: MEYVE_DOKU[tur](), roughness: tur === 'portakal' ? .8 : .45 })); m.scale.set(...sk); golgeli(m); sc.add(m); return m }

// 6) TREN: nöbetçi geçitler yaramaz birini durdurur, tren geçerken rüzgâr savurur; karşıdan sürpriz ikinci tren, yaramaz çatıya zıplayıp gider, sersem döner
KALIP.tren = ({ R, kadro, seed }) => {
  const dur = 27.5; rayYap(SC, -1.6); const G0 = karakter({ ...kadro[0], kol: true }), G1 = karakter({ ...kadro[1], kol: true }), Y = karakter(kadro[2]); [G0, G1, Y].forEach(k => SC.add(k.kok));
  G0.kok.position.set(-1.45, 0, .5); G1.kok.position.set(1.45, 0, .5); const c1 = pick(TREN_RENK, R), c2 = pick(TREN_RENK.filter(c => c !== c1), R);
  const T1 = trenYap(SC, c1), T2 = trenYap(SC, c2); T2.rotation.y = Math.PI; const ss = sersemYap(SC); const kf = new Bulut(SC, 220, PD.kare()), dm = new Bulut(SC, 40, PD.duman());
  const ev = [{ k: 'muzik', t: 0, d: dur, bpm: 124, seed, v: .3, tur: 'komik' }, { k: 'adim', t: .6, d: 1.8, hiz: 5, v: .45 }];
  zilEv(ev, G0.tf, 2.6, 10, .7); zilEv(ev, G1.tf, 2.6, 10, .5, 1.08);
  ev.push({ k: 'adim', t: 3.2, d: 1, hiz: 6, v: .4 }, { k: 'bonk', t: 4.0, v: .9 }, { k: 'awawa', t: 4.05, v: .7 }, { k: 'dusus', t: 4.6, v: .7 }, { k: 'adim', t: 5.6, d: 1.2, hiz: 3, v: .3, tur: 'sinsi' }, { k: 'homur', t: 7.0, v: .5 },
    { k: 'korna', t: 7.6, d: .6, v: .6, tip: 'hizli' }, { k: 'korna', t: 8.7, d: 1, v: .9, tip: 'hizli' }, { k: 'tren', t: 9.8, d: 3.8, v: .8, hiz: .9, tip: 'hizli', yon: 1 }, { k: 'fwoosh', t: 10.2, v: .5 },
    { k: 'fanfar', t: 12.9, d: .8, v: .35 }, { k: 'adim', t: 13.2, d: 1.3, hiz: 5, v: .4 }, { k: 'korna', t: 14.9, d: 1.2, v: 1, tip: 'yuk' }, { k: 'ciglik', t: 15.3, v: .7 }, { k: 'boing', t: 15.4, v: .8 },
    { k: 'tren', t: 16.2, d: 3.6, v: .8, hiz: .9, tip: 'yuk', yon: -1 }, { k: 'gum', t: 17.4, v: .7 }, { k: 'kahkaha', t: 17.7, v: .6 }, { k: 'adim', t: 20.5, d: 2, hiz: 3, v: .4 }, { k: 'fanfar', t: 23.3, d: 1.5, v: .6 }, { k: 'alkis', t: 23.6, d: 3, v: .5 });
  zilEv(ev, Y.tf, 23.5, 3.5, .5, 1.2);
  const anlar = [[0, [0, 2.1, 11.5], [0, 1.4, 0]], [2.8, [.5, 1.6, 7], [.3, 1.1, 1]], [5.6, [0, 1.7, 8], [0, 1.2, .6]], [8.6, [0, 2.2, 12.5], [0, 1.4, -.5]], [12.6, [0, 2.2, 12.5], [0, 1.4, -.5]], [14.4, [0, 2.4, 12], [0, 1.6, -1]], [16.2, [-1, 3.6, 12.5], [-1.5, 2.6, -1.6]], [19, [0, 2.2, 12], [0, 1.4, -.5]], [23, [0, 2, 10.5], [0, 1.4, .5]], [dur, [0, 1.9, 9.8], [0, 1.4, .5]]];
  return { dur, ev, guncelle(t) {
    const alarm = t > 2.6 && t < 12.8, acik = t >= 12.8 && t < 14.9, alarm2 = t >= 14.9 && t < 19.5; let sars = 0;
    const gecis1 = t > 10.3 && t < 13.2, gecis2 = t > 16.6 && t < 19.5; const ruzgar = (gecis1 ? Math.sin(seg01(t, 10.3, 13.2) * Math.PI) : 0) + (gecis2 ? Math.sin(seg01(t, 16.6, 19.5) * Math.PI) : 0);
    T1.position.set(-11 + Math.max(0, t - 9.3) * 6.5, 0, -1.6); T1.visible = t > 9 && t < 13.6; T2.position.set(11 - Math.max(0, t - 15.6) * 6.5, 0, -1.6); T2.visible = t > 15.3 && t < 20;
    if (ruzgar > .2) sars = .03 * ruzgar;
    [G0, G1].forEach((g, i) => { const kap = alarm || alarm2; let st = { calis: kap, isik: kap ? 1 : .3, kolA: kap ? .57 : (t > 22.5 ? .9 : .3), dans: t > 23 ? 1 : (t < 2.6 ? .4 : 0), yan: -ruzgar * .25, hiz: 1.8 };
      if (i === 0 && t > 3.75 && t < 4.2) { g.kok.rotation.y = lerp(0, .9, seg01(t, 3.75, 3.95)) * (1 - seg01(t, 4.0, 4.2)); st.kolA = .57 + Math.sin(seg01(t, 3.75, 4.1) * Math.PI) * .5 } else g.kok.rotation.y = 0;
      if (i === 1) g.kok.position.x = t < 7.4 ? lerp(1.45, .7, ease.io(seg01(t, 5.6, 6.2))) : lerp(.7, 1.45, ease.io(seg01(t, 7.4, 8.0)));
      if (t > 16 && t < 18.5) st.sersem = .8; poz(g, st, t) });
    // yaramaz
    let st = {}; ss.ayar(V(0, 0, 0), t, 0); Y.kok.visible = !(t > 18.6 && t < 20.5); Y.gov.rotation.z = 0;
    if (t < 2.5) st = yuru(Y, 4.2, 1.3, .2, 1.3, t, .6, 2.4, { isik: .6 });
    else if (t < 4.0) { const q = seg01(t, 3.2, 4.0); Y.kok.position.set(.2, 0, lerp(1.3, .3, q)); Y.kok.rotation.y = Math.PI; st = { amp: q > 0 && q < 1 ? 1 : 0, faz: t * 9, isik: .6, bak: 0 } }
    else if (t < 5.6) { const q = seg01(t, 4.0, 4.6); Y.kok.position.set(.2 + q * .3, Math.sin(q * Math.PI) * .9, lerp(.3, 1.9, q)); Y.kok.rotation.y = 0; st = { isik: .2, sersem: 1, kolA: 0, sq: t > 4.6 && t < 4.75 ? .2 : 0 }; if (t > 4.6) ss.ayar(Y.kok.position.clone().add(V(0, Y.boy * Y.taban, 0)), t, 1) }
    else if (t < 7.4) { const q = seg01(t, 5.6, 7.0); Y.kok.position.set(lerp(.5, .9, q), 0, lerp(1.9, .9, q)); Y.kok.rotation.y = Math.PI * .8; st = { amp: .5, faz: t * 5, cokme: .35, isik: .3, bak: .5 } }
    else if (t < 13.2) { Y.kok.position.set(.9, 0, 1.4); Y.kok.rotation.y = 0; st = { isik: .3, yan: -ruzgar * .5 - (t < 9 ? .15 : 0), kolA: 0, basEgim: t < 9 ? .3 : 0 }; if (gecis1) { Y.kok.rotation.y = Math.sin(t * 14) * ruzgar * .6 } }
    else if (t < 15.3) { st = yuru(Y, .9, 1.4, -.3, -1.6, t, 13.2, 14.5, { calis: true, isik: 1 }); if (t >= 14.5) { Y.kok.position.set(-.3, .12, -1.6); Y.kok.rotation.y = 0; st = { calis: true, isik: 1, dans: 1, kolA: .8 } } }
    else if (t < 17.4) { const q = seg01(t, 15.3, 17.4); Y.kok.position.set(-.3, .12 + Math.sin(Math.min(1, q * 1.6) * Math.PI * .5) * 3.1 - (q > .75 ? (q - .75) * 5.5 : 0), -1.6); st = { kolA: 1, isik: 1, calis: true, zipla: 0, sq: q < .08 ? -.2 : 0 } }
    else if (t < 18.6) { Y.kok.position.set(-.3 - (t - 17.4) * 6.5, 1.75, -1.6); Y.kok.rotation.y = -Math.PI / 2; st = { dans: 1, calis: true, isik: 1, kolA: 1 } }
    else { st = yuru(Y, -4.5, 1.2, 0, 1.0, t, 20.5, 22.6, { sersem: 1, isik: .6 }); if (t > 20.5 && t < 23) ss.ayar(Y.kok.position.clone().add(V(0, Y.boy * Y.taban, 0)), t, 1); if (t >= 22.6) { Y.kok.position.set(0, 0, 1.0); Y.kok.rotation.y = 0; st = { dans: 1, calis: true, isik: 1, kolA: .8, zipla: Math.abs(Math.sin(t * 3.5)) * .3 } } }
    poz(Y, st, t);
    dumanPuf(dm, t, 4.55, V(.5, .2, 1.9), .5, .8); konfeti(kf, t, 23.2, seed % 6);
    const [p, h] = kamYol(anlar, t); kamera(p, h, sars + (Math.abs(t - 4.02) < .12 ? .05 : 0), t);
  } };
};

// 7) YARIŞ: melezler geri sayımla kameraya koşar; önde giden taşa takılıp uçar, minik sonuncu liderin kafasından sekip kazanır
KALIP.yaris = ({ R, kadro, seed }) => {
  const dur = 25; const bas = { ...tarifUret(R, 0), kol: true }; const S = karakter(bas); S.kok.position.set(2.6, 0, -4.5); S.kok.rotation.y = -.5; SC.add(S.kok);
  const K = kadro.slice(0, 4).map((tf, i) => { const k = karakter({ ...tf, kol: false, olcek: i === 3 ? .6 : (tf.olcek || 1) }); SC.add(k.kok); return k });
  const ky = kaya(SC); ky.position.set(-1.5, .25, -1.2); ky.scale.setScalar(1.3); bitisYap(SC, 2.6); const kupa = kupaYap(SC); const ss = sersemYap(SC); const kf = new Bulut(SC, 240, PD.kare()), pr = new Bulut(SC, 100, PD.yildiz(), true), tz = new Bulut(SC, 80, PD.duman());
  const X = [-1.5, -.5, .5, 1.5], Z0 = -8, ZF = 2.6;
  // z(t): 0 = hızlı ama taşa takılır, 1 = sabit, 2 = geç hızlanan, 3 = minik (sonda zıplar)
  const zf = [t => t < 3.2 ? Z0 : t < 8.6 ? lerp(Z0, -1.35, ease.in(seg01(t, 3.2, 8.6)) * .4 + seg01(t, 3.2, 8.6) * .6) : t < 9.8 ? lerp(-1.35, 1.6, seg01(t, 8.6, 9.8)) : t < 12.6 ? 1.6 : lerp(1.6, 3.6, seg01(t, 12.6, 14.5)),
    t => t < 3.2 ? Z0 : lerp(Z0, ZF + .6, seg01(t, 3.2, 13.4)), t => t < 3.2 ? Z0 : lerp(Z0, ZF + .3, ease.in(seg01(t, 3.2, 13.9))),
    t => t < 3.2 ? Z0 : t < 11.6 ? lerp(Z0, ZF - 1.4, seg01(t, 3.2, 11.6) * .92) : t < 12.6 ? lerp(ZF - 1.4 * .08 - .1, ZF + .8, seg01(t, 11.6, 12.6)) : ZF + .8];
  const ev = [{ k: 'muzik', t: 3.2, d: dur - 3.2, bpm: 138, seed, v: .32, tur: 'komik' }, { k: 'davul', t: .2, d: 2.6, v: .4 }];
  for (let i = 0; i < 3; i++) ev.push({ k: 'zil', t: .8 + i * .8, d: .25, ses: 'bip', p: 1, v: .8, pan: 0, hiz: 1 }); ev.push({ k: 'zil', t: 3.2, d: .5, ses: 'bip', p: 1.5, v: .9, pan: 0, hiz: 1 }, { k: 'fanfar', t: 3.25, d: .7, v: .5 }, { k: 'adim', t: 3.3, d: 10, hiz: 9, v: .45 });
  ev.push({ k: 'bonk', t: 8.6, v: .9 }, { k: 'ciglik', t: 8.7, v: .6 }, { k: 'whoosh', t: 8.8, v: .6 }, { k: 'gum', t: 9.8, v: .9 }, { k: 'boing', t: 11.7, v: .9 }, { k: 'zipla', t: 11.6, v: .7 }, { k: 'fanfar', t: 12.7, d: 2, v: .7 }, { k: 'alkis', t: 13, d: 4, v: .5 }, { k: 'sihir', t: 14, v: .6 }, { k: 'kahkaha', t: 16.5, v: .5 });
  zilEv(ev, K[3].tf, 14.2, 4, .6, 1.6); zilEv(ev, K[1].tf, 17, 3, .4); zilEv(ev, K[2].tf, 17.5, 3, .4, .9);
  return { dur, ev, guncelle(t) {
    let sars = 0; ss.ayar(V(0, 0, 0), t, 0);
    const bitti = t > 12.8;
    poz(S, { calis: t < 3.2 || t > 12.8, isik: 1, kolA: t < 3.2 ? .3 : 1, hiz: t < 3.2 ? 1.25 : 2.5, dans: bitti ? .6 : 0 }, t);
    S.lambalar.forEach(l => l.userData.renk(t >= 3.2 && t < 5 ? 0x2cff7a : LAMBA[bas.lamba] ?? LAMBA.kirmizi));
    K.forEach((k, i) => { const z = zf[i](t); let st, y = 0; k.kok.rotation.y = 0; k.gov.rotation.z = 0;
      const kos = t > 3.2 && !(i === 0 && t > 8.6 && t < 12.6) && !(bitti && i !== 0) && !(i === 3 && t > 11.6);
      st = { amp: kos ? 1.3 : 0, faz: t * (i === 3 ? 18 : 13) + i, egil: kos ? .18 : 0, isik: .8, kolA: 0, calis: t < 3.2 ? false : undefined };
      if (t < 3.2) st = { isik: .6, cokme: seg01(t, 2.4, 3.1) * .3, bak: Math.sin(t * 2 + i) * .2 };
      if (i === 0 && t > 8.6 && t < 9.8) { const q = seg01(t, 8.6, 9.8); y = Math.sin(q * Math.PI) * 2.2; st = { egil: q * Math.PI * 2.2, kolA: 1, isik: 1 } }
      if (i === 0 && t >= 9.8 && t < 12.6) { st = { sersem: 1, isik: .3, cokme: .3 }; ss.ayar(V(X[0], k.boy * k.taban * .8, 1.6), t, 1) }
      if (i === 3 && t > 11.6 && t < 12.6) { const q = seg01(t, 11.6, 12.6); y = Math.sin(q * Math.PI) * 3.2; st = { kolA: 1, isik: 1, calis: true, egil: -q * Math.PI * 2 } }
      const x = i === 3 && t > 11.6 && t < 12.6 ? lerp(X[3], X[1] * .3 + .3, Math.sin(seg01(t, 11.6, 12.6) * Math.PI)) : X[i];
      if (bitti && i !== 0) st = { calis: true, isik: 1, dans: 1, zipla: i === 3 ? Math.abs(Math.sin(t * 4)) * .5 : Math.abs(Math.sin(t * 3 + i)) * .2, bak: i === 3 ? 0 : -.3 };
      k.kok.position.set(x, y, z); poz(k, st, t) });
    kupa.visible = t > 13.8; if (kupa.visible) { const q = ease.back(seg01(t, 13.8, 14.5)); const kp = K[3].kok.position; kupa.position.set(kp.x, K[3].boy * K[3].taban + .3 + (1 - q) * 2 + Math.abs(Math.sin(t * 4)) * .15, kp.z); kupa.rotation.y = t * 2; kupa.scale.setScalar(q * .9) }
    if (t > 13.8 && t < 16) pirilti(pr, t, 13.8, 1.8, K[3].kok.position.clone().add(V(0, 1.6, 0)), 1.2); else pr.guncelle(() => null);
    tz.guncelle(i => { if (t < 3.2 || t > 13) return null; const j = i % 4, u = ((t * 1.6 + i * .137) % 1); const kp = K[j].kok.position; return [kp.x + (hsh(i, 1) - .5) * .4, .1 + u * .5, kp.z - u * 1.2, .25 + u * .4, (1 - u) * .45, [.82, .72, .55]] });
    konfeti(kf, t, 12.8, seed % 8);
    if (Math.abs(t - 9.8) < .15) sars = .06;
    // kamera: önde giden koşucuyu önden izler
    const lider = Math.max(...K.map((k, i) => i === 0 && t > 9.8 ? -99 : k.kok.position.z));
    let p, h; if (t < 3.2) { p = [0, 2.2 + (3.2 - t) * .25, Z0 + 8.6 - t * .3]; h = [0, 1.55, Z0] } else if (!bitti) { const lz = clamp(lider, Z0, ZF); p = [0, 2.1, Math.min(lz + 7.5, ZF + 6.8)]; h = [0, 1.35, lz - .5] } else { const k = ease.io(seg01(t, 12.8, 14)); p = kl([0, 2.1, ZF + 6.8], [.6, 2.3, ZF + 9.2], k); h = kl([0, 1.35, ZF - .5], [.6, 1.5, ZF + .3], k) }
    kamera(p, h, sars, t);
  } };
};

// 8) AÇ GEÇİT: gökten meyve düşer, geçit yutar ve o meyvenin kafasına dönüşür (4 kez); dev karpuz yassılaştırır, gökkuşağı dev olarak çıkar
KALIP.meyve = ({ R, kadro, seed }) => {
  const dur = 26, T = 4.5, MEY = ['karpuz', 'ananas', 'balkabagi', 'portakal'].sort(() => R() - .5);
  const tf0 = { ...kadro[0], kol: kadro[0].govde === 'orumcek' ? false : true }; const V0 = [karakter(tf0), ...MEY.map(m => karakter({ ...tf0, bas: m }))]; const DEV = karakter({ ...tf0, bas: 'led', olcek: 1.45 });
  [...V0, DEV].forEach(k => { k.kok.position.set(0, 0, .4); SC.add(k.kok) });
  const top = MEY.map(m => meyveTop(SC, m, .3)); const dev = meyveTop(SC, 'karpuz', 1.35); const dm = new Bulut(SC, 60, PD.duman()), pr = new Bulut(SC, 140, PD.yildiz(), true), kf = new Bulut(SC, 260, PD.kare());
  const ev = [{ k: 'muzik', t: 0, d: dur, bpm: 120, seed, v: .3, tur: 'komik' }, { k: 'adim', t: .2, d: 1.4, hiz: 5, v: .4 }, { k: 'homur', t: 1.6, v: .7 }];
  for (let i = 0; i < 4; i++) { const b = 2 + i * T; ev.push({ k: 'kayan', t: b, v: .5 }, { k: 'blup', t: b + 1.0, v: .8 }); for (let j = 0; j < 3; j++) ev.push({ k: 'pop', t: b + 1.15 + j * .16, v: .6 }); ev.push({ k: 'poof', t: b + 1.7, v: .9 }, { k: 'sihir', t: b + 1.75, v: .5 }); zilEv(ev, { ses: pick(ZILLER, R) }, b + 2.0, 1.8, .8); ev.push({ k: 'boing', t: b + 2.3, v: .6 }) }
  ev.push({ k: 'kayan', t: 20, v: .7 }, { k: 'ciglik', t: 20.5, v: .6 }, { k: 'gum', t: 21, v: 1 }, { k: 'sicrama', t: 21.05, v: .6 }, { k: 'pop', t: 22, v: 1 }, { k: 'fanfar', t: 22.05, d: 2, v: .7 }, { k: 'alkis', t: 22.5, d: 3, v: .5 }, { k: 'kahkaha', t: 23.2, v: .5 }); zilEv(ev, { ses: 'muzikkutusu' }, 22.3, 3.5, .5);
  const anlar = [[0, [0, 2, 9], [0, 1.4, 0]], [2, [0, 2.6, 7.5], [0, 2.3, .4]], [4.5, [0, 1.9, 7], [0, 1.6, .4]], [19.8, [0, 1.9, 7], [0, 1.6, .4]], [20.6, [0, 3.2, 10], [0, 2.4, .4]], [21.8, [0, 1.6, 8], [0, 1.1, .4]], [23, [0, 2.6, 10.5], [0, 2.1, .4]], [dur, [0, 2.5, 9.8], [0, 2.1, .4]]];
  return { dur, ev, guncelle(t) {
    const r = t < 2 ? -1 : Math.min(3, Math.floor((t - 2) / T)), u = t - 2 - Math.max(0, r) * T; let sars = 0;
    let aktif = t < 2 ? 0 : (u >= 1.75 ? r + 1 : r); if (t >= 20) aktif = 4; if (t >= 22) aktif = -1;
    const ezil = t >= 21 && t < 22;
    V0.forEach((k, i) => { k.kok.visible = i === aktif; if (!k.kok.visible) return; let st;
      if (t < 1.6) st = yuru(k, -3, .4, 0, .4, t, 0, 1.5, { isik: .6 });
      else if (t < 2) { k.kok.position.set(0, 0, .4); k.kok.rotation.y = 0; st = { isik: .5, egil: .2, sq: Math.sin(t * 30) * .03 } }
      else { k.kok.position.set(0, 0, .4); k.kok.rotation.y = 0; const bak = u < 1.0 && r >= 0 ? -.5 : 0;
        st = { isik: 1, calis: u > 2 && u < 3.8, basEgim: 0, egil: bak * .4, kolA: u < 1 ? .9 : (u > 2 ? .7 + .3 * Math.sin(u * 6) : .3), sq: u > 1.0 && u < 1.6 ? Math.abs(Math.sin(u * 18)) * .12 : 0, zipla: u > 2.2 && u < 2.9 ? Math.sin(seg01(u, 2.2, 2.9) * Math.PI) * .9 : 0, dans: u > 3 ? 1 : 0 } }
      if (t >= 20) { st = { isik: 1, egil: -.3, kolA: 1, calis: true, hiz: 4, sq: ezil ? .82 : 0 }; if (ezil) st.isik = .2 }
      poz(k, st, t) });
    DEV.kok.visible = aktif === -1; if (DEV.kok.visible) { const q = ease.el(seg01(t, 22, 22.9)); poz(DEV, { calis: true, isik: 1, dans: t > 23 ? 1 : 0, kolA: .9, olcek: .2 + .8 * q, zipla: Math.abs(Math.sin(t * 3)) * .3 * seg01(t, 23, 23.5) }, t); DEV.lambalar.forEach((l, i) => l.userData.renk([0xff2a1f, 0xffb000, 0x2cff7a, 0x2aa8ff, 0xb45cff, 0xff4fb8][(i + Math.floor(t * 5)) % 6])) }
    const kb = V0[Math.max(0, aktif)] || V0[0]; const tepe = kb.boy * kb.taban;
    top.forEach((m, i) => { const b = 2 + i * T, q = t - b; m.visible = q > 0 && q < 1.6; if (!m.visible) return; const y = q < 1 ? lerp(8, tepe - .1, ease.in(q)) : tepe - .1; m.position.set(0, y, .55); m.rotation.set(q * 3, q * 5, 0); const s = q < 1 ? 1 : 1 - seg01(q, 1.05, 1.6); m.scale.setScalar(Math.max(.01, s)) });
    dev.visible = t > 19.8 && t < 22; if (dev.visible) { const q = seg01(t, 20, 21); dev.position.set(0, t < 21 ? lerp(12, 1.3 * .95 * .3 + .45, ease.in(q)) : .45 + (1 - seg01(t, 21, 21.2)) * .2, .4); dev.scale.set(1.05, t >= 21 ? .95 * (1 - seg01(t, 21.85, 22) * .9) : .95, 1) }
    if (r >= 0 && t < 20 && u > 1.6 && u < 3) { dumanPuf(dm, t, 2 + r * T + 1.7, V(0, tepe * .8, .6), .9, 1.1); pirilti(pr, t, 2 + r * T + 1.75, 1.2, V(0, tepe * .85, .5), 1) } else if (t > 21.9 && t < 24) { dumanPuf(dm, t, 22, V(0, 1.5, .6), 1.6, 1.4); pirilti(pr, t, 22, 2, V(0, 2.5, .5), 2) } else { dm.guncelle(() => null); pr.guncelle(() => null) }
    konfeti(kf, t, 22, seed % 9);
    if (Math.abs(t - 21) < .2) sars = .1 * (1 - Math.abs(t - 21) / .2); if (r >= 0 && Math.abs(u - 1.0) < .1) sars = .03;
    const [p, h] = kamYol(anlar, t); kamera(p, h, sars, t);
  } };
};

// ---------------------------------------------------------------- dış arayüz
export const KALIPLAR = Object.keys(KALIP);
async function kur(p, { W, H }) {
  motor(W, H); SAHNELER = []; return tekKur(p) }
// çok sahneli uzun bölüm: her sahne ayrı THREE.Scene, aynı kamera ve kompozitör
async function bolumKur(liste, { W, H }) {
  motor(W, H); SAHNELER = []; const sonuc = [];
  for (const p of liste) { const s = await tekKur(p); SAHNELER.push({ SC, A: AKTIF }); sonuc.push(s) }
  return sonuc }
async function tekKur(p) {
  const tex = p.arkaplan ? await arkaYukle(p.arkaplan) : null; sahneKur(tex, p.ufuk ?? .55); CAM.fov = 36; CAM.updateProjectionMatrix();
  const R = RNG((p.seed || 1) * 7919 + 13); const kalip = KALIP[p.kalip] ? p.kalip : pick(KALIPLAR, R);
  const sev = { donusum: [0, 1, 2], kapi: [1, 1, 2, 2], duello: [0, 1, 2, 2], sorun: [0, 1], kaos: [0, 1, 1, 2], tren: [0, 0, 2], yaris: [1, 1, 2, 0], meyve: [0] }[kalip];
  // plan kısmi tarif verebilir (govde/bas/capraz/lamba); kalanı tohumdan
  const kadro = (p.kadro && p.kadro.length ? p.kadro : []).slice(0, sev.length).map((k, i) => { const t = { ...tarifUret(R, sev[i]), ...k }; if (t.govde === 'kaktus') t.serit = 'kaktus'; else if (t.serit === 'kaktus') t.serit = 'sari'; if (t.govde === 'orumcek') t.kol = false; return t });
  while (kadro.length < sev.length) kadro.push(tarifUret(R, sev[kadro.length]));
  AKTIF = KALIP[kalip]({ R, kadro, seed: p.seed || 1 });
  kamera(TABAN_KAM.p, TABAN_KAM.h); AKTIF.guncelle(0);
  return { dur: AKTIF.dur, ev: AKTIF.ev, kalip, kadro };
}
function ciz(t, i) { if (i != null && SAHNELER[i]) { const s = SAHNELER[i]; if (SC !== s.SC) { SC = s.SC; RP.scene = SC; AKTIF = s.A; CAM.fov = 36; CAM.updateProjectionMatrix() } } if (!AKTIF) return REN.domElement; AKTIF.guncelle(clamp(t, 0, AKTIF.dur - 1e-3)); const oz = BLOOM.strength; COMP.render(); return REN.domElement }
window.U3 = { kur, bolumKur, ciz, tarifUret, KALIPLAR };
window.U3_HAZIR = true;
