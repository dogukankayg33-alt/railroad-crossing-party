// ============================================================ SES DÜNYASI (2026-12-23)
// Kanalın tutan videosu (Speaker Crossing'in alarm grubu) ses/alarm temalıydı. Bu dosya:
//  - 25 yeni alarm (ZIL_EK) ve 11 yeni adım sesi (ADIM_EK) ekler; SESLER/ADIMLAR havuzları büyür,
//    böylece şekil değiştirme ve rastgele adım seçimi de yenilerini kullanır
//  - 4 yeni yürüyüş stili (robot, tapdans, tavsan, kaykay)
//  - sesi merkeze alan 3 yeni olay: konser (alarm konseri), sesdegis (ses değişimi), yaris (en yüksek ses yarışması)
// Hepsi sentez: dosya indirme yok. duygular.js'ten sonra yüklenir; HAZIR'ı bu dosya verir.

// ---------------------------------------------------------------- yeni alarmlar
const sesA = (S, o) => ({ ac: S.ac, o });
const nota = n => 440 * 2 ** ((n - 69) / 12);
const ZIL_EK = window.ZIL_EK = {
  guguk: { per: 1.0, vur: (t, p, v, o, i, S) => { S.ton(t, 830 * p, .22, v * .35, o, 'sine'); S.ton(t + .26, 660 * p, .3, v * .35, o, 'sine') } },
  muzikkutusu: { per: .3, vur: (t, p, v, o, i, S) => S.can(t, nota([76, 79, 84, 79, 81, 77, 74, 72][i % 8]) * p, v * .3, .5, o, [[1, 1], [4.1, .2], [8.3, .05]]) },
  palyaco: { per: .55, vur: (t, p, v, o, i, S) => { for (const [dt, f] of [[0, 420], [.2, 330]]) { S.ton(t + dt, f * p, .16, v * .3, o, 'sawtooth', f * p * .92); S.gur(t + dt, .14, v * .2, o, { f: 1500 * p, q: 4 }) } } },
  kaydirak: { per: 1.1, vur: (t, p, v, o, i, S) => { S.ton(t, 600 * p, .5, v * .3, o, 'sine', 1800 * p); S.ton(t + .52, 1800 * p, .45, v * .3, o, 'sine', 500 * p) } },
  celik: { per: .25, vur: (t, p, v, o, i, S) => S.can(t, nota([67, 71, 74, 79, 74, 71][i % 6]) * p, v * .4, .45, o, [[1, 1], [2, .35], [3.01, .2], [4.2, .08]]) },
  marimba: { per: .22, vur: (t, p, v, o, i, S) => S.can(t, nota([60, 64, 67, 72, 67, 64, 62, 65][i % 8]) * p, v * .5, .3, o, [[1, 1], [3.93, .25], [9.2, .04]]) },
  org: { per: 1.2, vur: (t, p, v, o, i, S) => [0, 4, 7, 12].forEach(s => { S.ton(t, nota(60 + s + (i % 2 ? 5 : 0)) * p, 1.1, v * .07, o, 'square'); S.ton(t, nota(48 + s) * p, 1.1, v * .06, o, 'triangle') }) },
  ufo: { per: 1.0, vur: (t, p, v, o, i, S) => { const os = S.ac.createOscillator(); os.frequency.setValueAtTime(500 * p, t); os.frequency.exponentialRampToValueAtTime(1400 * p, t + .45); os.frequency.exponentialRampToValueAtTime(700 * p, t + .9); const lf = S.ac.createOscillator(); lf.frequency.value = 9; const lg = S.ac.createGain(); lg.gain.value = 40; lf.connect(lg); lg.connect(os.frequency); const gg = S.ac.createGain(); gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(v * .3, t + .08); gg.gain.linearRampToValueAtTime(0, t + .95); os.connect(gg); gg.connect(o); os.start(t); lf.start(t); os.stop(t + 1); lf.stop(t + 1) } },
  lazer: { per: .3, vur: (t, p, v, o, i, S) => S.ton(t, 2400 * p, .2, v * .22, o, 'square', 300 * p) },
  hav: { per: .5, vur: (t, p, v, o, i, S) => { sesAgiz(sesA(S, o), t, .16, 300 * p, v * .55, { f2: 220 * p, vib: 1, vibD: 0, formant: [700, 1500] }); S.gur(t, .1, v * .3, o, { f: 900, q: 1.5 }) } },
  miyav: { per: .9, vur: (t, p, v, o, i, S) => sesAgiz(sesA(S, o), t, .6, 620 * p, v * .4, { f2: 480 * p, vib: 6, vibD: .02, formant: [900, 2200], tip: 'triangle' }) },
  vrak: { per: .6, vur: (t, p, v, o, i, S) => sesAgiz(sesA(S, o), t, .28, 140 * p, v * .6, { f2: 110 * p, vib: 1, vibD: 0, formant: [450, 1100], trem: 32 }) },
  inek: { per: .35, vur: (t, p, v, o, i, S) => { S.ton(t, 545 * p, .25, v * .22, o, 'square'); S.ton(t, 815 * p, .25, v * .18, o, 'square'); S.gur(t, .05, v * .2, o, { f: 3000, q: 3 }) } },
  ruzgar: { per: .16, vur: (t, p, v, o, i, S) => S.can(t, nota(84 + [0, 3, 7, 10, 12, 15][(i * 5) % 6]) * p, v * .18, 1.2, o, [[1, 1], [2.7, .15]]) },
  itfaiye: { per: .32, vur: (t, p, v, o, i, S) => S.ton(t, 700 * p, .3, v * .2, o, 'sawtooth', 1500 * p) },
  dondurma: { per: .26, vur: (t, p, v, o, i, S) => S.ton(t, nota([72, 74, 76, 72, 76, 72, 76, 79, 77, 76, 74, 72][i % 12]) * p, .22, v * .14, o, 'square') },
  tuba: { per: .5, vur: (t, p, v, o, i, S) => { const f = nota(i % 2 ? 43 : 36) * p; S.ton(t, f, .35, v * .5, o, 'sawtooth'); S.ton(t, f, .35, v * .4, o, 'sine') } },
  arp: { per: 1.1, vur: (t, p, v, o, i, S) => [0, 2, 4, 7, 9, 12, 14, 16, 19, 24].forEach((s, j) => S.can(t + j * .045, nota(67 + s) * p, v * .18, .7, o, [[1, 1], [2, .25]])) },
  borazan: { per: 1.0, vur: (t, p, v, o, i, S) => [[0, 67, .14], [.16, 67, .14], [.32, 72, .5]].forEach(([dt, n, d]) => { S.ton(t + dt, nota(n) * p, d, v * .2, o, 'sawtooth'); S.ton(t + dt, nota(n + 4) * p, d, v * .1, o, 'sawtooth') }) },
  polis: { per: .9, vur: (t, p, v, o, i, S) => { S.ton(t, 960 * p, .44, v * .18, o, 'triangle'); S.ton(t + .45, 720 * p, .44, v * .18, o, 'triangle') } },
  okul: { per: .05, vur: (t, p, v, o, i, S) => S.can(t, 1500 * p, v * .14, .09, o, [[1, 1], [2.4, .3]]) },
  kapizili: { per: 1.3, vur: (t, p, v, o, i, S) => { S.can(t, 660 * p, v * .5, 1.0, o, [[1, 1], [2, .2]]); S.can(t + .5, 523 * p, v * .5, 1.2, o, [[1, 1], [2, .2]]) } },
  calarsaat: { per: .06, vur: (t, p, v, o, i, S) => { if ((i % 16) < 11) S.can(t, (i % 2 ? 2300 : 2050) * p, v * .16, .07, o, [[1, 1], [2.7, .25]]) } },
  beatbox: { per: .2, vur: (t, p, v, o, i, S) => { const k = i % 4; if (k === 0) S.ton(t, 140, .18, v * .6, o, 'sine', 45); else if (k === 2) { S.gur(t, .14, v * .5, o, { f: 1800, q: .8 }); S.ton(t, 220, .08, v * .2, o, 'triangle', 160) } else S.gur(t, .04, v * .2, o, { tip: 'highpass', f: 7000 }) } },
  banjo: { per: .18, vur: (t, p, v, o, i, S) => { const f = nota([67, 71, 74, 79, 74, 71][i % 6]) * p; S.ton(t, f, .25, v * .25, o, 'sawtooth', f * .995); S.ton(t, f * 2, .12, v * .08, o, 'square') } }
};
SESLER.push(...Object.keys(ZIL_EK));

// ---------------------------------------------------------------- yeni adım sesleri
Object.assign(ADIM_EK, {
  tap(tt, p, v, o, j, S) { S.gur(tt, .018, v * .7, o, { tip: 'highpass', f: 4200, att: .001 }); S.gur(tt + .07, .015, v * .45, o, { tip: 'highpass', f: 5200, att: .001 }) },
  takunya(tt, p, v, o, j, S) { S.gur(tt, .05, v * .7, o, { f: 1150 * p, q: 6, att: .001 }); S.ton(tt, 420 * p, .05, v * .2, o, 'triangle') },
  cizme(tt, p, v, o, j, S) { S.gur(tt, .16, v * .55, o, { tip: 'lowpass', f: 1800, f2: 300, q: 3, att: .01 }); S.ton(tt + .02, 300, .12, v * .15, o, 'sine', 700) },
  terlik(tt, p, v, o, j, S) { S.gur(tt, .03, v * .55, o, { tip: 'highpass', f: 2000, att: .001 }); S.gur(tt + .09, .025, v * .4, o, { tip: 'highpass', f: 2600, att: .001 }) },
  servo(tt, p, v, o, j, S) { S.ton(tt, (j % 2 ? 380 : 300) * p, .11, v * .14, o, 'square', (j % 2 ? 520 : 420) * p); S.gur(tt + .1, .02, v * .3, o, { f: 3500, q: 4 }) },
  kar(tt, p, v, o, j, S) { const R = rngT(tt); for (let k = 0; k < 6; k++) S.gur(tt + k * .018, .02, v * (.15 + R() * .2), o, { f: 900 + R() * 1800, q: 2, att: .002 }) },
  yay(tt, p, v, o, j, S) { const os = S.ac.createOscillator(); os.frequency.setValueAtTime(220 * p, tt); const lf = S.ac.createOscillator(); lf.frequency.value = 26; const lg = S.ac.createGain(); lg.gain.setValueAtTime(140 * p, tt); lg.gain.exponentialRampToValueAtTime(1, tt + .3); lf.connect(lg); lg.connect(os.frequency); const gg = S.ac.createGain(); gg.gain.setValueAtTime(v * .3, tt); gg.gain.exponentialRampToValueAtTime(.001, tt + .3); os.connect(gg); gg.connect(o); os.start(tt); lf.start(tt); os.stop(tt + .32); lf.stop(tt + .32) },
  cingirak(tt, p, v, o, j, S) { const R = rngT(tt); for (let k = 0; k < 4; k++) S.can(tt + k * .015, (2600 + R() * 1400) * p, v * .09, .18, o, [[1, 1], [2.3, .3]]) },
  davul(tt, p, v, o, j, S) { if (j % 2) S.gur(tt, .09, v * .45, o, { f: 1700, q: .9 }); else S.ton(tt, 120, .16, v * .55, o, 'sine', 50) },
  piyano(tt, p, v, o, j, S) { S.can(tt, nota([60, 62, 64, 65, 67, 69, 71, 72][j % 8]) * p, v * .3, .35, o, [[1, 1], [2, .4], [3, .15], [4, .08]]) },
  kastanyet(tt, p, v, o, j, S) { for (const dt of [0, .05]) S.gur(tt + dt, .02, v * .5, o, { f: 2900, q: 5, att: .001 }) }
});
ADIMLAR.push('tap', 'takunya', 'cizme', 'terlik', 'servo', 'kar', 'yay', 'cingirak', 'davul', 'piyano', 'kastanyet');

// ---------------------------------------------------------------- yeni yürüyüş stilleri
STILLER.push('robot', 'tapdans', 'tavsan', 'kaykay');
Object.assign(STIL_SES, { robot: 'servo', tapdans: 'tap', tavsan: 'yay', kaykay: 'kar' });
Object.assign(STIL_HIZ, { robot: 2.6, tapdans: 6, tavsan: 2, kaykay: 1.4 });
const _stilUygula = stilUygula;
stilUygula = function (stil, s, t, j) {
  switch (stil) {
    case 'robot': { const f = Math.floor(t * 5.2 + j) ; return { adim: .9, faz: f * 1.2, kolA: f % 2 ? 1 : .1, rot: 0, sq: (f % 2) * .03 } }
    case 'tapdans': return { adim: 1.3, faz: t * 18 + j, zipla: Math.abs(Math.sin(t * 9 + j)) * .35, kolA: .5 + .5 * Math.sin(t * 9), rot: Math.sin(t * 4.5 + j) * .08 };
    case 'tavsan': { const ph = (t * 2 + j * .3) % 1; return { adim: 0, zipla: Math.sin(ph * Math.PI) * 2.6, sq: ph < .1 || ph > .9 ? .12 : -.05, kolA: ph > .2 && ph < .8 ? 1 : 0 } }
    case 'kaykay': return { adim: .1, faz: j, rot: .1 + Math.sin(t * 1.6 + j) * .06, zipla: Math.abs(Math.sin(t * 1.6 + j)) * .15, kolA: .6 };
  }
  return _stilUygula(stil, s, t, j);
};

// ---------------------------------------------------------------- yardımcı çizimler ve sesler
function notaCiz(x, y, s, renk, a = 1, cift = false) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a; g.fillStyle = renk; g.strokeStyle = renk; g.lineWidth = s * .12;
  g.beginPath(); g.ellipse(x, y, s * .3, s * .22, -.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + s * .27, y - s * .05); g.lineTo(x + s * .27, y - s * 1.1); g.stroke();
  if (cift) { g.beginPath(); g.ellipse(x + s * .65, y - s * .12, s * .3, s * .22, -.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + s * .92, y - s * .17); g.lineTo(x + s * .92, y - s * 1.2); g.stroke(); g.lineWidth = s * .2; g.beginPath(); g.moveTo(x + s * .27, y - s * 1.05); g.lineTo(x + s * .92, y - s * 1.15); g.stroke() }
  else { g.beginPath(); g.moveTo(x + s * .27, y - s * 1.1); g.quadraticCurveTo(x + s * .7, y - s * .8, x + s * .55, y - s * .45); g.stroke() }
  g.restore();
}
// kaynaktan yükselen notalar
function notalar(x, y, s, t, t0, d, seed, n = 5) { if (t < t0 || t > t0 + d + 1.2) return; for (let i = 0; i < n; i++) { const p = ((t - t0) * .8 + i / n) % 1, son = t > t0 + d ? 1 - (t - t0 - d) / 1.2 : 1; notaCiz(x + Math.sin(p * 6 + i * 2 + seed) * s * .6 + (i - n / 2) * s * .12, y - p * s * 2.6, s * .28, GK[(i + seed) % 6], Math.sin(p * Math.PI) * son, i % 2 === 0) } }
function sesDalga(x, y, r, a, renk = '255,240,120', yay = 1.25) { if (a <= 0) return; g.save(); g.strokeStyle = `rgba(${renk},${.8 * a})`; g.lineWidth = H * .006; g.lineCap = 'round'; for (const sn of [1, -1]) { g.beginPath(); g.arc(x, y, r, sn > 0 ? -yay / 2 : Math.PI - yay / 2, sn > 0 ? yay / 2 : Math.PI + yay / 2); g.stroke() } g.restore() }
function dalgalar(x, y, t, t0, d, R, k = 1, renk) { if (t < t0 || t > t0 + d) return; for (let i = 0; i < 3; i++) { const q = ((t - t0) * 1.7 + i / 3) % 1; sesDalga(x, y, R * (.35 + q * 1.1 * k), 1 - q, renk) } }
function spot(x, ust, alt, w, a, renk = '255,250,220') { if (a <= 0) return; g.save(); const gr = g.createLinearGradient(0, ust, 0, alt); gr.addColorStop(0, `rgba(${renk},${.05 * a})`); gr.addColorStop(1, `rgba(${renk},${.42 * a})`); g.fillStyle = gr; g.beginPath(); g.moveTo(x - w * .12, ust); g.lineTo(x + w * .12, ust); g.lineTo(x + w * .6, alt); g.lineTo(x - w * .6, alt); g.closePath(); g.fill(); g.fillStyle = `rgba(${renk},${.35 * a})`; g.beginPath(); g.ellipse(x, alt, w * .62, w * .12, 0, 0, 7); g.fill(); g.restore() }
function karart(a) { if (a <= 0) return; g.save(); g.fillStyle = `rgba(8,6,20,${a})`; g.fillRect(-W, -H, W * 3, H * 3); g.restore() }
function soruIsareti(x, y, s, a) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.font = `900 ${s}px sans-serif`; g.textAlign = 'center'; g.lineWidth = s * .12; g.strokeStyle = '#1b1b1b'; g.fillStyle = '#ffd60a'; g.strokeText('?', x, y); g.fillText('?', x, y); g.restore() }

Object.assign(SES_EK, {
  tezahurat(e, S) { S.orn && S.orn('cocuk-tezahurat', S.t, S.v, S.o) },
  ritim(e, S) { const b = 60 / (e.bpm || 120), d = e.d || 4; for (let i = 0; S.t + i * b / 2 < S.t + d; i++) { const tt = S.t + i * b / 2; if (i % 4 === 0 || i % 8 === 3) S.ton(tt, 150, .22, S.v * .8, S.o, 'sine', 45); if (i % 4 === 2) { S.gur(tt, .16, S.v * .55, S.o, { f: 1800, q: .8 }); S.ton(tt, 200, .09, S.v * .25, S.o, 'triangle', 150) } S.gur(tt, .035, S.v * .2, S.o, { tip: 'highpass', f: 7500 }) } },
  isik(e, S) { S.ton(S.t, 70, .25, S.v * .7, S.o, 'sine', 40); S.gur(S.t, .06, S.v * .6, S.o, { tip: 'highpass', f: 1500, att: .001 }) },
  bum(e, S) { S.ton(S.t, 90, 1.4, S.v, S.o, 'sine', 30); S.gur(S.t, 1.6, S.v * .9, S.o, { tip: 'lowpass', f: 1200, f2: 90, att: .005 }); S.gur(S.t, .3, S.v * .5, S.o, { tip: 'highpass', f: 2500, att: .001 }) },
  ruzgarSes(e, S) { S.gur(S.t, e.d || 1.6, S.v * .8, S.o, { f: 500, f2: 1600, q: .6, att: .2 }) },
  pirilti(e, S) { [0, 4, 7, 12, 16].forEach((s, j) => S.can(S.t + j * .06, nota(84 + s), S.v * .2, .5, S.o, [[1, 1], [2.7, .2]])) },
  davulsurusu(e, S) { const d = e.d || 1.2; for (let tt = S.t, i = 0; tt < S.t + d; tt += .06, i++) S.gur(tt, .05, S.v * (.3 + .4 * (tt - S.t) / d), S.o, { f: 1600, q: .9, att: .002 }); S.can(S.t + d, 300, S.v * .6, 1.2, S.o, [[1, 1], [1.5, .5], [2.4, .3]]) }
});

// zil olayını farklı bir sesle (ses değişimi, konser enstrümanı) çaldırır
const zilSes = (ev, ses, t, d, v = 1, p = 1) => ev.push({ k: 'zil', t, d, ses, p, v, pan: 0, hiz: 1 });
const SACMA = ['ordek', 'miyav', 'hav', 'vrak', 'guguk', 'palyaco', 'kaydirak', 'kazoo', 'inek', 'lazer', 'ufo'];
const ENSTRUMAN = ['marimba', 'celik', 'banjo', 'muzikkutusu', 'tuba', 'org', 'borazan', 'arp', 'dondurma', 'ksilofon'];

// KONSER: sahne kararır, her karakter spot altında kendi alarmıyla solo yapar; sonra ritimle hep birlikte çalarlar
function segKonser(c) {
  const O = ortak(c), { ch, n, gy, HB, sp, ev, adimEv, kc, R } = O;
  ev[0].v = .08;
  const merkez = W * .5 + (n - 1) * sp * .55, pos = j => merkez - j * sp * 1.1, tK = 3.2, SOLO = 1.25, tB = tK + .8 + n * SOLO, tF = tB + 5.2, dur = tF + 2.6, bpm = 112 + Math.floor(R() * 20), b = 60 / bpm;
  const ens = ch.map((_, j) => R() < .5 ? null : pick(ENSTRUMAN, R));
  adimEv(0, 3); adimEv(tF + .9, 1.6);
  ev.push({ k: 'isik', t: tK, v: .7 }, { k: 'alkis', t: tB - .4, d: 1, v: .3 }, { k: 'ritim', t: tB, d: tF - tB, bpm, v: .6 }, { k: 'davulsurusu', t: tF - 1.2, d: 1.2, v: .6 }, { k: 'alkis', t: tF, d: 2, v: .55 }, { k: 'tezahurat', t: tF + .1, v: .4 });
  for (let j = 0; j < n; j++) { const ts = tK + .8 + j * SOLO; ens[j] ? zilSes(ev, ens[j], ts, SOLO - .15, .8) : zilEv(ev, ch[j], ts, SOLO - .15, .8) }
  // birlikte: her karakter kendi vuruşunda (sıra sıra), son iki ölçü hepsi birden
  for (let k = 0, tt = tB + .1; tt < tF - 1.3; k++, tt += b * 2) { const j = k % n; ens[j] && k % 3 === 1 ? zilSes(ev, ens[j], tt, b * 1.8, .55) : zilEv(ev, ch[j], tt, b * 1.6, .55) }
  for (let j = 0; j < n; j++) zilEv(ev, ch[j], tF - 1.2, 1.2, .35);
  const sol = t => { const k = Math.floor((t - tK - .8) / SOLO); return t > tK + .8 && t < tB ? Math.min(n - 1, k) : -1 };
  const draw = t => {
    const kar = .55 * seg01(t, tK - .1, tK + .3) * (1 - seg01(t, tF + .5, tF + 1.2));
    karart(kar);
    const s = sol(t);
    if (s >= 0) spot(pos(s), -H * .1, gy, HB * 1.2, 1);
    if (t > tB && t < tF + 1) for (let j = 0; j < n; j++) { const sw = Math.sin(t * 1.6 + j * 1.3) * HB * .5; spot(pos(j) + sw, -H * .1, gy, HB * .9, .55 * seg01(t, tB, tB + .4), ['255,120,140', '120,200,255', '255,220,90', '160,255,150', '220,140,255', '255,170,90'][j % 6]) }
    const vurus = t > tB && t < tF ? Math.abs(Math.sin((t - tB) * Math.PI / b)) : 0;
    for (let j = n - 1; j >= 0; j--) {
      const st = { zaman: t, j, faz: t * 8 + j, yon: 1, adim: t < 3 || t > tF + .9 ? 1 : 0 };
      let x = t < 3 ? gir(t, 0, 3, -W * .1 - j * sp, pos(j)) : pos(j);
      if (t > tF + .9) x += ease.in(seg01(t, tF + .9, dur)) * W;
      const solo = s === j, grup = t > tB && t < tF;
      Object.assign(st, { calis: solo || (grup && Math.floor((t - tB - .1) / (b * 2)) % n === j) || (t > tF - 1.2 && t < tF), duygu: solo || grup ? 'mutlu' : s >= 0 ? 'sasir' : null, kolA: solo ? .5 + .5 * Math.sin(t * 12) : grup ? .5 + .5 * Math.sin(t * Math.PI / b + j) : 0, zipla: solo ? Math.abs(Math.sin(t * 8)) * .8 : grup ? vurus * (.5 + (j % 2) * .4) : t > tF && t < tF + .9 ? Math.abs(Math.sin(t * 9 + j)) * 1.5 : 0, rot: grup ? Math.sin(t * Math.PI / b + j) * .14 : 0, sq: grup ? vurus * .05 : 0, kapak: s >= 0 && !solo ? .25 : 0 });
      kc(ch[j], x, gy, st);
      if (solo) { const ts = tK + .8 + j * SOLO; notalar(x, gy - HB * 1.05, HB * .55, t, ts, SOLO, j); dalgalar(x, gy - HB * .9, t, ts, SOLO, HB) }
    }
    if (t > tB && t < tF + .6) for (let j = 0; j < n; j++) notalar(pos(j), gy - HB * 1.05, HB * .45, t, tB, tF - tB - .6, j + 3, 3);
    if (t > tF) konfeti(t - tF, O.hs);
  };
  const cam = t => { const s = sol(t), kk = seg01(t, tK + .6, tK + 1.1) * (1 - seg01(t, tB - .4, tB)); return { z: 1 + .18 * ease.io(kk) + (t > tB && t < tF ? .03 * Math.abs(Math.sin((t - tB) * Math.PI / b)) : 0), fx: s >= 0 ? pos(s) : W / 2, fy: gy - HB * .6 } };
  return { dur, draw, cam, ev };
}

// SESDEGIS: lider çalmaya çalışır ama ağzından saçma sesler çıkar (ördek, kedi, köpek...); herkes güler;
// büyü toplar, sesler birbirine karışır; sonunda gerçek sesi geri gelir ve herkes kutlar
function segSesdegis(c) {
  const O = ortak(c), { ch, n, gy, HB, sp, ev, adimEv, kc, R } = O;
  const merkez = W * .55 + (n - 1) * sp * .5, pos = j => merkez - j * sp, L = 0, ikinci = n > 1 ? n - 1 : -1;
  const sacma = [...SACMA].sort(() => R() - .5), T = [3.4, 5.2, 7.0], tS = 9, tD = 10.6, tG = 12.4, dur = 15.6;
  adimEv(0, 3); adimEv(13.8, 1.8);
  T.forEach((tt, k) => { zilSes(ev, sacma[k], tt, .9, .9, ch[L].perde || 1); ev.push({ k: 'kahkaha', t: tt + .95, d: .8, v: .45 + k * .08 }) });
  ev.push({ k: 'homur', t: T[2] + 1.7, d: .6, v: .5 });
  if (ikinci > 0) { zilSes(ev, sacma[3], tS, .9, .9); ev.push({ k: 'kahkaha', t: tS + .9, d: .7, v: .5 }) }
  ev.push({ k: 'sihir', t: tD - .1, v: .7 }, { k: 'pirilti', t: tD + .1, v: .8 }, { k: 'poof', t: tD + .6, v: .7 });
  zilEv(ev, ch[L], tG, 1.5, 1); ev.push({ k: 'alkis', t: tG + .8, d: 1.5, v: .45 });
  if (ikinci > 0) zilEv(ev, ch[ikinci], tG + .9, 1, .8);
  const deneme = t => { for (const tt of T) if (t > tt - .3 && t < tt + 1.2) return tt; return -1 };
  const draw = t => {
    for (let j = n - 1; j >= 0; j--) {
      const st = { zaman: t, j, faz: t * 8 + j, yon: 1, adim: t < 3 || t > 13.8 ? 1 : 0 };
      let x = t < 3 ? gir(t, 0, 3, -W * .1 - j * sp, pos(j)) : pos(j);
      if (t > 13.8) x += ease.in(seg01(t, 13.8, dur)) * W;
      const d = deneme(t);
      if (j === L) Object.assign(st, { calis: (d > 0 && t > d && t < d + .9) || (t > tG && t < tG + 1.5), sq: d > 0 && t < d ? .12 : 0, kolA: d > 0 ? 1 : t > tG ? 1 : 0, duygu: d > 0 && t > d + .2 ? 'sasir' : t > T[2] + 1.2 && t < tD ? 'kizgin' : t > tG ? 'mutlu' : null, kizar: t > T[2] + 1.4 && t < tD ? 1 : 0, buhar: t > T[2] + 1.6 && t < tD - .3 ? 1 : 0, zipla: t > tG ? Math.abs(Math.sin(t * 9)) * 1.4 : 0, rot: d > 0 && t > d + .3 ? Math.sin(t * 8) * .08 : 0 });
      else if (j === ikinci && t > tS - .3 && t < tS + 1.3) Object.assign(st, { calis: t > tS && t < tS + .9, kolA: 1, duygu: t > tS + .2 ? 'sasir' : null });
      else if (j === 1 % n && t > tD - 1 && t < tD + .8) Object.assign(st, { kolA: 1, duygu: 'mutlu', calis: t > tD - .2 && t < tD + .4 });
      else Object.assign(st, { duygu: d > 0 && t > d + .9 ? 'mutlu' : t > tG ? 'mutlu' : null, zipla: (d > 0 && t > d + .9) || t > tG ? Math.abs(Math.sin(t * 10 + j)) * .7 : 0, rot: d > 0 && t > d + .9 ? Math.sin(t * 12 + j) * .1 : 0 });
      kc(ch[j], x, gy, st);
    }
    for (const [k, tt] of T.entries()) { const a = seg01(t, tt, tt + .15) * (1 - seg01(t, tt + 1, tt + 1.3)); soruIsareti(pos(L) + HB * .45, gy - HB * 1.35, HB * .45, a); if (a > 0) notaCiz(pos(L) - HB * .5 + Math.sin(t * 6) * HB * .1, gy - HB * 1.2 - seg01(t, tt, tt + 1) * HB * .4, HB * .2, GK[k * 2], a) }
    if (t > tD - .3 && t < tD + 1.2) { const q = seg01(t, tD - .3, tD + .9); for (let i = 0; i < 14; i++) { const a = i / 14 * 7 + t * 3, r = HB * (1.2 - q); yildizCiz(pos(L) + Math.cos(a) * r, gy - HB * .7 + Math.sin(a) * r * .6, HB * .05, GK[i % 6]) } }
    duman(pos(L), gy - HB * .7, HB * .7, seg01(t, tD + .5, tD + 1.4));
    if (t > tG) { dalgalar(pos(L), gy - HB * .9, t, tG, 1.5, HB, 1.2); notalar(pos(L), gy - HB, HB * .5, t, tG, 1.5, 2) }
  };
  const cam = t => { const kk = seg01(t, 3.1, 3.5) * (1 - seg01(t, T[2] + 1.8, T[2] + 2.3)); return { z: 1.02 + .16 * ease.io(kk), fx: pos(L), fy: gy - HB * .7 } };
  return { dur, draw, cam, ev };
}

// YARIS: kim en yüksek sesle çalacak? Her biri öncekinden yüksek; dalgalar büyür, ekran sallanır;
// sonuncusu o kadar yüksek çalar ki herkes savrulur, sersemler; sonra gülüp sarılırlar
function segYaris(c) {
  const O = ortak(c, c.kisa ? .7 : 1), { ch, n, gy, HB, sp, ev, adimEv, kc, kisa } = O;
  const sira = [...Array(n).keys()].reverse(), son = sira[sira.length - 1], merkez = kisa ? W * .74 : W * .55 + (n - 1) * sp * .5, pos = j => merkez - j * sp * (kisa ? .72 : 1);
  const T0 = 3.4, ADIM = 1.7, tB = T0 + (n - 1) * ADIM + .4, tU = tB + 1.6, dur = tU + 4.6;
  adimEv(0, 3); adimEv(dur - 1.8, 1.8);
  sira.slice(0, -1).forEach((j, k) => { const v = .45 + k * .18, tt = T0 + k * ADIM; zilEv(ev, ch[j], tt, 1.1, v); ev.push({ k: 'alkis', t: tt + 1.15, d: .5, v: .15 + k * .05 }) });
  ev.push({ k: 'davulsurusu', t: tB - 1.1, d: 1.1, v: .5 });
  zilEv(ev, ch[son], tB, 1.6, 1.4, 0, { hiz: 1.4 }); ev.push({ k: 'bum', t: tB + .05, v: 1 }, { k: 'ruzgarSes', t: tB + .1, d: 1.5, v: .8 }, { k: 'ciglik', t: tB + .2, d: .9, v: .6 }, { k: 'gum', t: tB + 1.2, v: .6 }, { k: 'gum', t: tB + 1.35, v: .5 });
  ev.push({ k: 'kahkaha', t: tU + .6, d: 1.6, v: .6 }, { k: 'alkis', t: tU + 1.2, d: 1.4, v: .45 });
  const sallan = t => t > tB && t < tB + 1.6 ? (1 - seg01(t, tB, tB + 1.6)) : 0;
  const draw = t => {
    const sl = sallan(t);
    for (let j = n - 1; j >= 0; j--) {
      const st = { zaman: t, j, faz: t * 8 + j, yon: 1, adim: t < 3 || t > dur - 1.8 ? 1 : 0 };
      let x = t < 3 ? gir(t, 0, 3, -W * .1 - j * sp, pos(j)) : pos(j);
      const k = sira.indexOf(j), tt = T0 + k * ADIM;
      if (j === son) Object.assign(st, { calis: t > tB && t < tB + 1.6, sq: t > tB - .6 && t < tB ? .18 * seg01(t, tB - .6, tB) : 0, kolA: t > tB - .6 && t < tB + 1.6 ? 1 : 0, duygu: t > tB && t < tB + 1.6 ? 'ciglik' : t > tU ? 'mutlu' : 'mutlu', zipla: t > tU + .5 && t < tU + 3 ? Math.abs(Math.sin(t * 9)) * 1.2 : 0, kizar: t > tB - .6 && t < tB + 1.6 ? 1 : 0 });
      else {
        const sav = seg01(t, tB + .05, tB + .6), kalk = seg01(t, tU + .2, tU + .7);
        x -= ease.out(sav) * HB * (kisa ? .12 : .3 + (n - 1 - j) * .05) * (1 - kalk * .6);
        Object.assign(st, { calis: t > tt && t < tt + 1.1, kolA: t > tt - .2 && t < tt + 1.2 ? 1 : 0, duygu: t > tB && t < tU + .4 ? (t < tB + .6 ? 'sasir' : 'sersem') : t > tU + .4 ? 'mutlu' : t > tt + 1.1 ? 'mutlu' : null, rot: -1.3 * ease.out(sav) * (1 - ease.back(kalk)), golge: sav < .9 || kalk > .2, zipla: t > tU + .8 && t < tU + 3 ? Math.abs(Math.sin(t * 9 + j)) * .9 : 0 });
      }
      if (t > dur - 1.8) x += ease.in(seg01(t, dur - 1.8, dur)) * W;
      kc(ch[j], x, gy, st);
      if (j !== son) dalgalar(pos(j), gy - HB * .9, t, tt, 1.1, HB * (.6 + k * .3), 1, '255,240,120');
    }
    if (t > tB && t < tB + 1.6) { dalgalar(pos(son), gy - HB * .9, t, tB, 1.6, HB * 3, 1.4, '255,120,90'); pow(pos(son), gy - HB * 1.2, HB * .8, seg01(t, tB, tB + .6)) }
    if (t > tB && t < tB + .8) { g.save(); g.fillStyle = `rgba(255,255,255,${.35 * (1 - seg01(t, tB, tB + .8))})`; g.fillRect(-W, -H, W * 3, H * 3); g.restore() }
  };
  const cam = t => { const sl = sallan(t), kk = seg01(t, tB - .7, tB - .2) * (1 - seg01(t, tB + 1.4, tB + 1.9)); return { z: 1 + .05 * ease.io(kk), fx: lerp(W / 2, pos(son), kk * .4), fy: gy - HB * .7, sx: Math.sin(t * 70) * H * .02 * sl, sy: Math.cos(t * 63) * H * .015 * sl } };
  return { dur, draw, cam, ev };
}

Object.assign(YENI_OLAYLAR, { konser: segKonser, sesdegis: segSesdegis, yaris: segYaris });
window.HAZIR = true;
