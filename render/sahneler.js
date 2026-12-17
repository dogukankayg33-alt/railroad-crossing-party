// ============================================================ HİKÂYE SAHNELERİ (2026-12-15)
// Her video bir hikâye: kahraman + yolculuk + katılan arkadaşlar + şakalar + final.
// Sahne tipi 'hikaye', alt olay p.olay: yuru | katil | binis | portal | hediye | final | dusme | sekil | buyume
// Kadro görünümü hikâye boyunca sabit kalır (p.hseed ile tohumlanır).

// yeni mekân arka planları (Codex: tools/arkaplan-listesi-2.txt) — zemin oranı: karakterlerin bastığı yükseklik
Object.assign(BGS, Object.fromEntries([
  'mekan-kapi', 'mekan-kopru', 'mekan-asansor', 'mekan-ev', 'mekan-peron-deniz', 'mekan-vagon-ici', 'mekan-fuji', 'mekan-okul',
  'mekan-avm-merdiven', 'mekan-benzinlik', 'mekan-tapinak', 'mekan-neon', 'mekan-yaya-gecidi', 'mekan-kutuphane', 'mekan-oyun-parki',
  'mekan-ciftlik', 'mekan-liman', 'mekan-havalimani', 'mekan-lunapark', 'mekan-kale', 'mekan-sakura-sokak', 'mekan-yagmurlu',
  'mekan-sonbahar', 'mekan-deniz-feneri', 'mekan-kayak', 'mekan-volkan', 'mekan-orman', 'mekan-buz-magara', 'mekan-ay', 'mekan-stadyum',
  'mekan-konser', 'mekan-supermarket', 'mekan-hastane', 'mekan-itfaiye', 'mekan-col-vaha', 'mekan-gokdelen', 'mekan-bulut',
  'mekan-cicek-tarla', 'mekan-muze', 'mekan-kazi'
].map(k => [k, { tip: 'sahne', zemin: .86 }])));
for (const k of ['mekan-neon', 'mekan-ay', 'mekan-konser']) BG_GECE[k] = 1;
UYUM.hikaye = ['sahne', 'yatay'];

function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
const _sabit = {};
function kisiSabit(id, hs) { const k = id + '#' + hs; if (!_sabit[k]) _sabit[k] = kisi(id, RNG((hashStr(id) ^ (hs || 1)) >>> 0)); return _sabit[k] }

// araç sprite'ı (sola bakar) — gövde orta noktası x, tekerlek zemini gy, uzunluk L; çatı yüksekliğini döndürür
function aracCiz(ad, x, gy, L, yon = -1, tit = 0) {
  if (!SPR[ad]) return null; const m = SPM[ad], s = L / m.w, h = m.h * s;
  g.save(); g.translate(x, gy - h / 2 + tit); if (yon > 0) g.scale(-1, 1); g.drawImage(SPR[ad], -L / 2, -h / 2, L, h); g.restore();
  return gy - h * .97 + tit
}
function portalCiz(x, y, r, t, a = 1) {
  if (r < 2) return; g.save(); g.globalAlpha *= a;
  if (SPR['efekt-portal']) { g.translate(x, y); g.rotate(t * 2.4); sprKutu('efekt-portal', 0, 0, r * 2.2); g.restore(); parilti(x, y, r * 1.8, '#c86bff', .6 * a); return }
  g.translate(x, y); for (let i = 7; i >= 0; i--) { g.rotate(t * .7 + i * .3); g.strokeStyle = GK[i % 6]; g.lineWidth = r * .09; g.beginPath(); g.ellipse(0, 0, r * (1 - i * .1), r * (1 - i * .1) * 1.15, 0, 0, 5.6); g.stroke() }
  g.restore(); parilti(x, y, r * 1.6, '#c86bff', .6 * a)
}
function hediyeCiz(x, gy, L, acik, sal) {
  g.save(); g.translate(x, gy); g.rotate(sal || 0);
  if (!sprKutu(acik && SPR['nesne-hediye-acik'] ? 'nesne-hediye-acik' : 'nesne-hediye', 0, -L * .45, L)) { g.fillStyle = '#e8262b'; g.fillRect(-L * .4, -L * .8, L * .8, L * .8); g.fillStyle = '#ffd400'; g.fillRect(-L * .06, -L * .8, L * .12, L * .8) }
  g.restore()
}
const ARACLAR = ['arac-kamyon', 'arac-otobus', 'arac-araba', 'arac-itfaiye', 'arac-ambulans'];

function segHikaye(c) {
  const p = c.p || {}, R = RNG(c.seed), kisa = c.kisa, hs = p.hseed || 1, olay = p.olay || 'yuru';
  const ids = ((p.kadro && p.kadro.length ? p.kadro : c.kadro) || []).filter(k => PRESET[k]).slice(0, kisa ? 4 : 6);
  const ch = ids.map(id => kisiSabit(id, hs));
  const yeni = p.yeni && PRESET[p.yeni] ? kisiSabit(p.yeni, hs) : null;
  const gy = zeminY(c.bg), HB = c.HB * (ch.length > 4 ? .82 : .92) * (kisa ? .95 : 1), sp = HB * (kisa ? .42 : .5), n = ch.length;
  const ev = [{ k: 'muzik', t: 0, d: 30, bpm: 118 + (hs % 18), seed: hs, v: .3 }];
  const stil = STILLER.includes(p.stil) ? p.stil : pick(STILLER, R);
  const adimEv = (t, d, v = .3) => ev.push({ k: 'adim', t, d, hiz: STIL_HIZ[stil] || 3.2, v, tur: STIL_SES[stil] });
  // sıra: lider önde (sağda), diğerleri arkada; X = liderin x'i
  const sira = (X, t, st = {}) => { for (let j = n - 1; j >= 0; j--) { const o = { adim: 1, faz: t * 8 + j * 1.3, yon: 1, zaman: t, ...st, ...(st.f ? st.f(j) : {}) }; if (o.adim && stil !== 'normal') Object.assign(o, stilUygula(stil, o, t, j)); ciz(ch[j], X - j * sp, gy + (j % 2 ? H * .012 : 0), HB, o) } };
  const merkez = W * (kisa ? .62 : .58) + (n - 1) * sp * .5;
  let dur = 11, draw, cam = () => ({ z: 1.02 }), ilgi = null;

  if (olay === 'yuru') {
    dur = 10.5; const giris = 3.4, dur1 = 7.2;
    adimEv(0, giris); adimEv(dur1, dur - dur1);
    ch.forEach((s, j) => zilEv(ev, s, giris + .3 + j * .45, 1.6, .75, (j / (n - 1 || 1) - .5) * .7));
    ev.push({ k: 'pop', t: dur1 - .2, v: .5 });
    draw = t => { let X; if (t < giris) X = lerp(-W * .08, merkez, ease.out(seg01(t, 0, giris))); else if (t < dur1) X = merkez; else X = merkez + (t - dur1) * W * .34;
      const dur_ = t >= giris && t < dur1; sira(X, t, { adim: dur_ ? 0 : 1, f: j => { const a = giris + .3 + j * .45, on = t > a && t < a + 1.6; return { calis: on, kolA: on ? 1 : 0, zipla: on ? Math.abs(Math.sin((t - a) * 7)) * .9 : 0, bak: dur_ ? .55 : 0, duygu: on ? 'mutlu' : null } } }) };
    cam = t => ({ z: 1 + .06 * ease.io(seg01(t, giris, giris + 1)) * (1 - seg01(t, dur1 - .5, dur1)), fx: merkez - (n - 1) * sp * .5, fy: gy - HB * .5 });
  }

  else if (olay === 'katil' && yeni) {
    dur = 13; const giris = 3.2, gel = 3.6, solo = 4.5, tepki = 7.2, katil = 8.6, cik = 10.2, xg = merkez - W * .06, xy = Math.min(W * .86, xg + HB * 1.6);
    const tarz = p.giris || pick(['poof', 'dus', 'yuru', 'zipla'], R);
    adimEv(0, giris); adimEv(cik, dur - cik);
    if (tarz === 'poof') ev.push({ k: 'sihir', t: gel - .2, v: .55 }, { k: 'poof', t: gel, v: .8 });
    else if (tarz === 'dus') ev.push({ k: 'whoosh', t: gel - .3, d: .5, v: .8 }, { k: 'gum', t: gel + .35, v: .9 }, { k: 'boing', t: gel + .45, v: .5 });
    else if (tarz === 'zipla') ev.push({ k: 'boing', t: gel, v: .7 }, { k: 'boing', t: gel + .45, v: .6 }, { k: 'boing', t: gel + .85, v: .5 });
    else adimEv(gel - .9, 1.2, .35);
    zilEv(ev, yeni, solo, 2.4, 1, .45); ev.push({ k: 'alkis', t: tepki, d: 1.4, v: .4 }, { k: 'zipla', t: tepki + .1, v: .5 }, { k: 'pop', t: katil + 1.3, v: .5 });
    ch.forEach((s, j) => zilEv(ev, s, tepki + .15 + j * .12, .9, .4, -.3));
    draw = t => {
      let X = t < giris ? lerp(-W * .08, xg, ease.out(seg01(t, 0, giris))) : t < cik ? xg : xg + (t - cik) * W * .34;
      const bekle = t >= giris && t < cik;
      sira(X, t, { adim: bekle ? 0 : 1, f: j => { const tp = t > tepki && t < katil; return { bak: bekle && t > gel ? .8 : 0, zipla: tp ? Math.abs(Math.sin((t - tepki) * 8 + j)) * 1.4 : 0, kolA: tp ? 1 : 0, calis: tp && j % 2 === 0, dans: tp, duygu: tp ? 'mutlu' : t > gel && t < gel + 1 ? 'sasir' : null } } });
      if (t < gel - (tarz === 'yuru' ? .9 : 0)) return;
      // yeni gelen
      let x = xy, y = gy, st = { zaman: t, bak: -.8 };
      if (tarz === 'dus') { const q = seg01(t, gel - .3, gel + .35); y = gy - (1 - ease.in(q)) * H * .9; st.sq = t > gel + .35 && t < gel + .65 ? Math.sin((t - gel - .35) / .3 * Math.PI) * .25 : 0 }
      if (tarz === 'zipla') { const q = seg01(t, gel, gel + 1.3); x = lerp(W * 1.1, xy, q); st.zipla = Math.abs(Math.sin(q * Math.PI * 3)) * 3 * (1 - q) }
      if (tarz === 'yuru') { const q = seg01(t, gel - .9, gel + .3); x = lerp(W * 1.1, xy, ease.out(q)); st.adim = q < 1 ? 1 : 0; st.faz = t * 8; st.yon = -1 }
      const s1 = t > solo && t < solo + 2.4; st.calis = s1; st.kolA = s1 ? 1 : 0; st.dans = s1; st.duygu = 'mutlu';
      if (t > katil) { const q = seg01(t, katil, cik); x = lerp(xy, xg - n * sp, ease.io(q)); st.adim = q < 1 || t > cik ? 1 : 0; st.yon = q < 1 ? -1 : 1; st.faz = t * 8; st.bak = 0; if (t > cik) x = xg - n * sp + (t - cik) * W * .34 }
      ciz(yeni, x, y, HB, st);
      if (tarz === 'poof') duman(xy, gy - HB * .5, HB * .45, seg01(t, gel, gel + .8))
    };
    cam = t => { const k = seg01(t, solo - .3, solo + .3) * (1 - seg01(t, solo + 2.2, solo + 2.7)); return { z: 1 + .16 * ease.io(k), fx: lerp(W / 2, xy, ease.io(k)), fy: gy - HB * .5 } };
  }

  else if (olay === 'binis') {
    dur = 11; const tren = p.arac === 'tren' || (!p.arac && R() < .3), ad = tren ? null : (SPR[p.arac] ? p.arac : pick(ARACLAR.filter(a => SPR[a]), R));
    const L = W * (kisa ? .8 : .4), gel = 3, git = 7.4, hs2 = HB * (kisa ? .5 : .56), cx = W * .52;
    ev.push({ k: 'whoosh', t: .5, d: 2.2, v: .4 }, { k: 'korna', t: gel + .1, d: .5, tip: 'kisa', v: .6 }, { k: 'korna', t: git - .3, d: .7, tip: 'kisa', v: .6 }, { k: 'whoosh', t: git + .2, d: 2.5, v: .55 });
    if (tren) ev.push({ k: 'tren', t: 0, d: dur, tip: 'banliyo', hiz: .4, yon: -1, v: .55 });
    ch.forEach((s, j) => zilEv(ev, s, gel + .6 + j * .35, 2.6, .55, 0));
    const trn = TRENLER[pick(['banliyo', 'oyuncak', 'tramvay', 'buhar'], R)] || TRENLER.banliyo;
    draw = t => {
      const x = t < gel ? lerp(W * 1.4, cx, ease.out(seg01(t, 0, gel))) : t < git ? cx : cx - ease.in(seg01(t, git, dur)) * W * 1.5;
      const tit = (t < gel || t > git) ? Math.sin(t * 40) * H * .002 : 0; let cat;
      if (ad) cat = aracCiz(ad, x, gy, L, -1, tit);
      if (!ad || cat == null) { const chh = HB * .42; const tl = trenUzun(trn, chh); trenCiz(trn, x - tl / 2, gy, chh, -1, t, t < gel || t > git ? 20 : 0); cat = gy - chh * 1.12 }
      const durdu = t > gel && t < git;
      ch.forEach((s, j) => { const ox = (j - (n - 1) / 2) * hs2 * .55; const on = t > gel + .6 + j * .35 && t < gel + 3.2 + j * .35; ciz(s, x + ox, cat, hs2, { zaman: t, calis: on, kolA: durdu ? .6 + .4 * Math.sin(t * 6 + j) : .3, dans: durdu, zipla: durdu ? Math.abs(Math.sin(t * 5 + j)) * .8 : 0, bak: durdu ? .5 : -.4, golge: false }) })
    };
    cam = t => ({ z: 1.02, sx: t > gel && t < gel + .25 ? Math.sin(t * 70) * H * .004 : 0 });
  }

  else if (olay === 'portal') {
    dur = 11.5; const px = W * (kisa ? .7 : .72), py = gy - HB * .55, pr = HB * .5, ac_ = .4, giris = 3, kapan = 3.6 + n * .6 + .8;
    adimEv(0, giris); ev.push({ k: 'sihir', t: ac_, v: .7 }, { k: 'whoosh', t: ac_ + .2, d: 1.5, v: .35 });
    ch.forEach((s, j) => { const a = 3.6 + j * .6; ev.push({ k: 'whoosh', t: a, d: .7, v: .7 }, { k: 'ciglik', t: a + .05, d: .6, v: .45, p: (s.perde || 1) * (1 + j * .08) }); zilEv(ev, s, a, .7, .6, .4) });
    ev.push({ k: 'pop', t: kapan, v: .8 }, { k: 'sihir', t: kapan + .1, v: .4 });
    const xg = W * (kisa ? .42 : .45);
    draw = t => {
      const r = pr * ease.back(seg01(t, ac_, ac_ + .9)) * (1 - ease.in(seg01(t, kapan, kapan + .5)));
      portalCiz(px, py, r, t);
      for (let j = n - 1; j >= 0; j--) { const a = 3.6 + j * .6; let x = t < giris ? lerp(-W * .1, xg, ease.out(seg01(t, 0, giris))) - j * sp : xg - j * sp, y = gy, st = { zaman: t, adim: t < giris ? 1 : 0, faz: t * 8 + j, yon: 1 };
        if (t > a) { const q = seg01(t, a, a + .7); if (q >= 1) continue; x = lerp(x, px, ease.in(q)); y = lerp(gy, py + HB * .4, ease.in(q)); st.rot = q * 9; st.alfa = 1 - q; st.calis = true; st.duygu = 'ciglik'; st.golge = false; ciz(ch[j], x, y, HB * (1 - q * .8), st); continue }
        st.bak = t > giris ? .9 : 0; st.sq = t > giris ? Math.sin(t * 9 + j) * .03 : 0; st.duygu = t > giris ? 'korku' : null; st.titre = t > giris ? .3 : 0; ciz(ch[j], x, y, HB, st) }
      if (t > kapan && t < kapan + .4) { g.fillStyle = `rgba(255,220,255,${(1 - (t - kapan) / .4) * .5})`; g.fillRect(-W, -H, W * 3, H * 3) }
    };
    dur = kapan + 1.6;
    cam = t => ({ z: 1 + .05 * ease.io(seg01(t, 3.2, 4)), fx: px, fy: py });
  }

  else if (olay === 'hediye' && yeni) {
    dur = 11.5; const bx = W * (kisa ? .66 : .64), bl = HB * .55, giris = 3, sal = 3.3, ac_ = 5.2, solo = 6.1, tepki = 8.6, xg = W * (kisa ? .36 : .4);
    adimEv(0, giris); ev.push({ k: 'gum', t: sal + .2, v: .5 }, { k: 'gum', t: sal + .8, v: .6 }, { k: 'gum', t: sal + 1.3, v: .7 }, { k: 'davul', t: sal + .2, d: 1.8, v: .5 }, { k: 'poof', t: ac_, v: .8 }, { k: 'boing', t: ac_ + .1, v: .7 }, { k: 'fanfar', t: ac_ + .3, v: .55 });
    zilEv(ev, yeni, solo, 2.3, 1, .4); ev.push({ k: 'alkis', t: tepki, d: 2, v: .45 }, { k: 'zipla', t: tepki + .1, v: .5 });
    draw = t => {
      const acik = t > ac_; const salla = t > sal && t < ac_ ? Math.sin((t - sal) * 25) * .07 * seg01(t, sal, ac_) : 0;
      hediyeCiz(bx, gy, bl, acik, salla);
      if (acik) { const q = seg01(t, ac_, ac_ + .7); const y = gy - bl * .5 * ease.back(q); const s1 = t > solo && t < solo + 2.3;
        ciz(yeni, bx, y + (1 - q) * HB * .3, HB * (.4 + .6 * ease.back(q)), { zaman: t, calis: s1, kolA: s1 ? 1 : .4, dans: s1, zipla: s1 ? Math.abs(Math.sin(t * 6)) : 0, bak: -.5, golge: false }); duman(bx, gy - bl * .6, HB * .45, seg01(t, ac_, ac_ + .8)) }
      const X = t < giris ? lerp(-W * .1, xg, ease.out(seg01(t, 0, giris))) : xg;
      sira(X, t, { adim: t < giris ? 1 : 0, f: j => { const tp = t > tepki; return { bak: t > giris ? .8 : 0, zipla: tp ? Math.abs(Math.sin((t - tepki) * 8 + j)) * 1.5 : (t > ac_ && t < ac_ + .5 ? 1.2 : 0), kolA: tp ? 1 : 0, calis: tp, dans: tp, sq: t > sal && t < ac_ ? .04 * Math.sin(t * 20) : 0, duygu: tp ? 'mutlu' : t > sal && t < ac_ + .8 ? 'sasir' : null } } });
      if (t > ac_ + .2) konfeti(t - ac_ - .2, hs)
    };
    cam = t => { const k = seg01(t, solo - .3, solo + .3) * (1 - seg01(t, solo + 2.1, solo + 2.6)); return { z: 1 + .15 * ease.io(k), fx: lerp(W / 2, bx, ease.io(k)), fy: gy - HB * .55 } };
  }

  else if (olay === 'dusme') {
    dur = 11; const giris = 3.2, kay = 3.8, kalk = 6.6, cik = 8;
    const k = n > 1 ? Math.min(n - 1, 1 + Math.floor(R() * (n - 1))) : 0, agl = R() < .65;
    adimEv(0, giris + .6); adimEv(cik, dur - cik);
    ev.push({ k: 'whoosh', t: kay, d: .5, v: .8 }, { k: 'gum', t: kay + .45, v: 1 }, { k: 'awawa', t: kay + .7, v: .85 }, { k: 'kahkaha', t: kay + .9, d: 1.4, v: .45 }, { k: 'alkis', t: kay + 1.4, d: 1.2, v: .3 }, { k: 'boing', t: kalk, v: .7 });
    zilEv(ev, ch[k], kalk + .2, 1.1, .7); if (agl) ev.push({ k: 'agla', t: kay + 1.3, d: kalk - kay - 1.4, v: .65, p: ch[k].perde || 1 });
    draw = t => { const X = t < giris + .6 ? lerp(-W * .08, merkez, ease.out(seg01(t, 0, giris + .6))) : t < cik ? merkez : merkez + (t - cik) * W * .34;
      for (let j = n - 1; j >= 0; j--) { const x = X - j * sp, yur = t < giris + .6 || t > cik;
        if (j === k && t > kay && t < kalk + .4) { const q = seg01(t, kay, kay + .45); const kalk_ = seg01(t, kalk, kalk + .4);
          ciz(ch[j], x + q * HB * .2, gy - Math.sin(q * Math.PI) * HB * .3, HB, { rot: -1.5 * ease.out(q) * (1 - ease.back(kalk_)), zaman: t, calis: t > kalk, bakY: -1, sq: t > kay + .45 && t < kay + .7 ? .15 : 0, golge: q > .9, duygu: t < kay + .45 ? 'ciglik' : agl && t > kay + 1.3 ? 'agla' : 'sersem', yumru: ease.back(seg01(t, kay + .45, kay + .8)) });
          if (t > kay + .5 && t < kalk) sersem(x - HB * .5, gy - HB * .25, HB * .2, t - kay); continue }
        const gul = t > kay + .6 && t < kalk; ciz(ch[j], x, gy + (j % 2 ? H * .012 : 0), HB, { adim: yur ? 1 : 0, faz: t * 8 + j, yon: 1, zaman: t, bak: gul ? (j < k ? -.8 : .8) : 0, zipla: gul ? Math.abs(Math.sin(t * 10 + j)) * .5 : 0, sq: gul ? Math.sin(t * 14 + j) * .05 : 0, duygu: gul ? 'mutlu' : null }) } };
    cam = t => { const kk = seg01(t, kay, kay + .3) * (1 - seg01(t, kalk, kalk + .5)); return { z: 1 + .12 * ease.io(kk), fx: merkez - k * sp, fy: gy - HB * .3, sy: t > kay + .45 && t < kay + .6 ? Math.sin(t * 90) * H * .01 : 0 } };
  }

  else if (olay === 'sekil') {
    dur = 10; const giris = 3, don = 4.2, solo = 5, xg = W * (kisa ? .55 : .5) + (n - 1) * sp * .5; const yeniS = donustur(ch[0], R);
    adimEv(0, giris); ev.push({ k: 'sihir', t: don - .3, v: .7 }, { k: 'poof', t: don, v: .9 }, { k: 'boing', t: don + .1, v: .6 }); zilEv(ev, yeniS, solo, 2.6, 1, 0); ev.push({ k: 'alkis', t: solo + 2.8, d: 1.5, v: .4 });
    draw = t => { const X = t < giris ? lerp(-W * .08, xg, ease.out(seg01(t, 0, giris))) : xg;
      for (let j = n - 1; j >= 1; j--) ciz(ch[j], X - j * sp, gy, HB, { adim: t < giris ? 1 : 0, faz: t * 8 + j, yon: 1, zaman: t, bak: t > don ? .9 : 0, duygu: t > don && t < solo + 2.8 ? 'sasir' : t > solo + 2.8 ? 'mutlu' : null, zipla: t > don && t < don + .5 ? 1.4 : (t > solo + 2.8 ? Math.abs(Math.sin(t * 8 + j)) : 0), kolA: t > solo + 2.8 ? 1 : 0 });
      const s1 = t > solo && t < solo + 2.6, sp_ = t > don ? yeniS : ch[0]; const pp = seg01(t, don, don + .4);
      ciz(sp_, X, gy, HB * (t > don ? 1.12 : 1), { adim: t < giris ? 1 : 0, faz: t * 8, yon: 1, zaman: t, calis: s1, kolA: s1 ? 1 : 0, dans: s1, sq: pp < 1 && t > don ? Math.sin(pp * Math.PI) * -.2 : 0 });
      duman(X, gy - HB * .55, HB * .5, seg01(t, don, don + .8)) };
    cam = t => { const k = seg01(t, don - .4, don + .2) * (1 - seg01(t, solo + 2.4, solo + 2.9)); return { z: 1 + .18 * ease.io(k), fx: xg, fy: gy - HB * .55 } };
  }

  else if (olay === 'buyume') {
    dur = 10; const xg = W / 2, adim = [3, 4.6, 6.2];
    adimEv(0, 2.4); adim.forEach((a, i) => { ev.push({ k: 'pop', t: a, v: .7 }, { k: 'boing', t: a + .05, v: .5 + i * .1 }); zilEv(ev, { ...ch[0], perde: (ch[0].perde || 1) * (1 - i * .18) }, a + .3, 1.1, .8 + i * .1) }); ev.push({ k: 'stomp', t: 7.8, v: .8 }, { k: 'alkis', t: 8.2, d: 1.5, v: .4 });
    const bs = [ch[0], ...adim.map((_, i) => buyut(ch[0], (i + 1) / 3, R, i === 2))];
    draw = t => { const X = t < 2.4 ? lerp(-W * .08, xg, ease.out(seg01(t, 0, 2.4))) : xg; let i = 0; adim.forEach((a, k) => { if (t > a) i = k + 1 });
      const sc = 1 + i * .35 + (i ? ease.back(seg01(t, adim[i - 1], adim[i - 1] + .35)) * .0 : 0);
      for (let j = n - 1; j >= 1; j--) ciz(ch[j], X - HB * .6 - j * sp * .8, gy, HB * .8, { adim: t < 2.4 ? 1 : 0, faz: t * 8 + j, yon: 1, zaman: t, bak: .9, duygu: t > 3 && t < 8.2 ? 'sasir' : t > 8.2 ? 'mutlu' : null, zipla: t > 8.2 ? Math.abs(Math.sin(t * 8 + j)) : 0 });
      ciz(bs[i], X + HB * .3, gy, HB * Math.min(sc, kisa ? 1.8 : 1.9), { adim: t < 2.4 ? 1 : 0, faz: t * 8, yon: 1, zaman: t, calis: i > 0, kolA: i > 0 ? 1 : 0, sq: i && t < adim[i - 1] + .3 ? -.15 : 0 }) };
    cam = t => ({ z: 1.08 - seg01(t, 3, 7) * .08, fx: xg, fy: gy - HB * .6, sy: t > 7.8 && t < 8 ? Math.sin(t * 90) * H * .012 : 0 });
  }

  else { // final: herkes sahnede, dalga halinde zil korosu + dans + konfeti
    dur = 12; const m = n, pos = j => W * (m === 1 ? .5 : (kisa ? .14 : .12) + (kisa ? .72 : .76) * j / (m - 1));
    adimEv(0, 2.6, .35); ev.push({ k: 'davul', t: 2.4, d: 1.4, v: .55 }, { k: 'fanfar', t: 3.9, v: .7 }, { k: 'alkis', t: 4.1, d: 3.5, v: .5 });
    ch.forEach((s, j) => { zilEv(ev, s, 4 + j * .25, 2.2, .55, (j / (m - 1 || 1) - .5) * .9); zilEv(ev, s, 8 + j * .12, 2.5, .4, (j / (m - 1 || 1) - .5) * .9) });
    draw = t => { for (let j = 0; j < m; j++) { const x = t < 2.6 ? lerp(j % 2 ? W * 1.1 : -W * .1, pos(j), ease.out(seg01(t, 0, 2.6))) : pos(j);
        const on = (t > 4 + j * .25 && t < 6.2 + j * .25) || t > 8 + j * .12; ciz(ch[j], x, gy, HB * (kisa ? .95 : 1), { adim: t < 2.6 ? 1 : 0, faz: t * 8 + j, yon: j % 2 ? -1 : 1, zaman: t, calis: on, kolA: t > 3.9 ? .5 + .5 * Math.sin(t * 6 + j) : 0, dans: t > 3.9, zipla: t > 3.9 ? Math.max(0, Math.sin((t - 3.9) * 6 - j * .7)) * 1.6 : 0, bak: Math.sin(t * 2 + j) * .5, duygu: t > 3.9 ? 'mutlu' : null }) }
      if (t > 3.9) konfeti(t - 3.9, hs) };
    cam = t => ({ z: 1.08 - .08 * ease.io(seg01(t, 3.5, 10)), fx: W / 2, fy: gy - HB * .5 });
  }
  return { dur, draw, cam, ev }
}
SEGLER.hikaye = segHikaye;
