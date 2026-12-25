// ALAY (2026-12-24): büyük geçit alayı — 8-10 karakterlik uzun sıra, her biri kendi stiliyle ve
// kendi komik adım sesiyle yürür, sırayla alarm dalgası yapar ve ekrandan çıkar. Referans: tek
// "gezi" videolarında karakter sırası mekândan mekâna yürür, mekân her ~8 sn değişir.
// Girişler: yuru (soldan yürüyerek), poof (önce boş mekân, sonra tek tek belirir), zipla (zıplayarak).
function segAlay(c) {
  const p = c.p || {}, R = RNG((c.seed ^ 0x2c1b3c6d) >>> 0), kisa = c.kisa, hs = p.hseed || 1;
  const max = kisa ? 5 : 10;
  let ids = ((p.kadro && p.kadro.length ? p.kadro : c.kadro) || []).filter(k => PRESET[k]);
  const havuz = Object.keys(PRESET).filter(k => !ids.includes(k));
  const R2 = RNG(hs * 7919 + 13); // aynı hikâyede ek kadro sabit kalsın
  const renkli = havuz.filter(k => PRESET[k].bas === 'renkli'), diger = havuz.filter(k => PRESET[k].bas !== 'renkli');
  // dolgu: önce Renkliler (parlak kalabalık), sonra diğerleri
  while (ids.length < max && (renkli.length || diger.length)) { const h = renkli.length && (R2() < .7 || !diger.length) ? renkli : diger; ids.push(h.splice(Math.floor(R2() * h.length), 1)[0]) }
  ids = ids.slice(0, max);
  const ch = ids.map(id => kisiSabit(id, hs)), n = ch.length;
  const gy = zeminY(c.bg), HB = c.HB * (kisa ? .62 : .6), sp = HB * (kisa ? .4 : .44);
  const ev = [{ k: 'muzik', t: 0, d: 30, bpm: 120 + (hs % 16), seed: hs, v: .22 }];
  // her karakterin kendi yürüyüş stili; ses için en fazla 3 farklı adım katmanı
  const stiller = ch.map((_, j) => j === 0 && STILLER.includes(p.stil) ? p.stil : pick(STILLER, R));
  const giris = ['yuru', 'poof', 'zipla'].includes(p.giris) ? p.giris : pick(['yuru', 'yuru', 'poof', 'zipla'], R);
  const bos = giris === 'poof' ? .9 : 0;
  const tGel = bos + (giris === 'poof' ? .35 * n + .4 : 3.6), tDalga = tGel + .2, DAL = kisa ? .5 : .38;
  const tBirlikte = tDalga + n * DAL + .2, tCik = tBirlikte + 1.4, dur = tCik + 2.8;
  const merkez = W * .5 + (n - 1) * sp * .5, pos = j => merkez - j * sp;
  const katman = [...new Set(stiller)].slice(0, 3);
  katman.forEach((s, i) => {
    if (giris !== 'poof') ev.push({ k: 'adim', t: bos, d: tGel - bos, hiz: STIL_HIZ[s] || 3.2, v: .26 - i * .05, tur: STIL_SES[s] });
    ev.push({ k: 'adim', t: tCik, d: dur - tCik, hiz: STIL_HIZ[s] || 3.2, v: .26 - i * .05, tur: STIL_SES[s] });
  });
  if (giris === 'poof') ch.forEach((_, j) => ev.push({ k: 'pop', t: bos + j * .35, v: .45 }));
  ch.forEach((s, j) => zilEv(ev, s, tDalga + j * DAL, DAL * 2.2, .62, (j / (n - 1 || 1) - .5) * -.8));
  ch.forEach(s => zilEv(ev, s, tBirlikte, 1.2, .28));
  ev.push({ k: 'alkis', t: tBirlikte + .9, d: 1, v: .25 });
  const draw = t => {
    for (let j = n - 1; j >= 0; j--) {
      const st = { zaman: t, j, faz: t * 8 + j * 1.3, yon: 1, adim: 1, stil: stiller[j] };
      let x = pos(j), y = gy + (j % 2 ? H * .01 : 0), olc = 1;
      if (giris === 'poof') {
        const a = bos + j * .35; if (t < a) continue;
        const q = seg01(t, a, a + .3); olc = ease.out(q) * (1 + .25 * Math.sin(q * Math.PI)); st.adim = 0;
        if (q < 1) poofCiz && poofCiz(x, y - HB * .5, HB * .6, q);
      } else if (t < tGel) {
        const q = seg01(t, bos, tGel); x = lerp(pos(j) - W * .8, pos(j), ease.out(q));
        if (giris === 'zipla') st.zipla = Math.abs(Math.sin(t * 6 + j)) * 1.4;
      } else st.adim = 0;
      if (t > tCik) { x += ease.in(seg01(t, tCik, dur)) * W * 1.15; st.adim = 1 }
      const a = tDalga + j * DAL, on = t > a && t < a + DAL * 2.2, hep = t > tBirlikte && t < tBirlikte + 1.2;
      if (on || hep) Object.assign(st, { calis: true, kolA: .5 + .5 * Math.sin(t * 12 + j), zipla: Math.abs(Math.sin((t - a) * 8)) * (hep ? .5 : 1), duygu: 'mutlu', adim: 0 });
      else if (t >= tGel && t < tCik) st.bak = .5;
      const o = { ...st }; if (o.adim && o.stil !== 'normal') Object.assign(o, stilUygula(o.stil, o, t, j));
      ciz(ch[j], x, y, HB * olc, o);
    }
  };
  const cam = t => ({ z: 1 + .04 * ease.io(seg01(t, tGel, tGel + 1)) * (1 - seg01(t, tCik - .4, tCik)), fx: W / 2, fy: gy - HB * .5 });
  return { dur, draw, cam, ev };
}
const poofCiz = (x, y, r, q) => { g.save(); g.globalAlpha = 1 - q; g.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; g.beginPath(); g.arc(x + Math.cos(a) * r * q, y + Math.sin(a) * r * q, r * .28 * (1 - q * .5), 0, 7); g.fill() } g.restore() };
Object.assign(YENI_OLAYLAR, { alay: segAlay });

// YAKIN: yakın plan tanıtım — kahraman kameraya çok yakından yükselir (ayakları kadraj dışında),
// etrafına bakar, göz kırpar, alarmını çalar; arkada küçük arkadaşlar belirip ona katılır.
function segYakin(c) {
  const p = c.p || {}, R = RNG((c.seed ^ 0x51ed27) >>> 0), kisa = c.kisa, hs = p.hseed || 1;
  const ids = ((p.kadro && p.kadro.length ? p.kadro : c.kadro) || []).filter(k => PRESET[k]);
  if (!ids.length) ids.push(pick(Object.keys(PRESET), R));
  const kah = kisiSabit(ids[0], hs), arka = ids.slice(1, kisa ? 4 : 7).map(id => kisiSabit(id, hs));
  const gy = zeminY(c.bg), HBk = c.HB * (kisa ? 1.55 : 2.1), HBa = c.HB * .5, dur = 8.2;
  const ev = [{ k: 'muzik', t: 0, d: 30, bpm: 116 + (hs % 18), seed: hs, v: .2 }, { k: 'pop', t: .2, v: .4 }];
  zilEv(ev, kah, 2.7, 2.0, .8); ev.push({ k: 'pirilti', t: 2.2, v: .4 });
  arka.forEach((s, j) => { ev.push({ k: 'pop', t: 4.9 + j * .3, v: .35 }); zilEv(ev, s, 6.0, 1.4, .3) });
  const draw = t => {
    // arka plandaki arkadaşlar (küçük, uzakta)
    arka.forEach((s, j) => { const a = 4.9 + j * .3; if (t < a) return; const q = ease.out(seg01(t, a, a + .3)); const k2 = Math.floor(j / 2), ofs = kisa ? .3 + k2 * .12 : .17 + k2 * .09, x = W * Math.min(.93, Math.max(.07, j % 2 ? .5 + ofs : .5 - ofs));
      ciz(s, x, gy - H * .02, HBa * q, { zaman: t, j, calis: t > 6 && t < 7.4, zipla: t > 6 && t < 7.4 ? Math.abs(Math.sin(t * 8 + j)) * .8 : 0, duygu: 'mutlu', kolA: t > 6 ? .5 + .5 * Math.sin(t * 10 + j) : 0 }) });
    const yuk = ease.out(seg01(t, 0, .9)), yy = H * (kisa ? 1.18 : 1.42) + (1 - yuk) * H * .9;
    const st = { zaman: t, faz: 0, adim: 0, bak: t > 1 && t < 2.1 ? Math.sin((t - 1) * 5) : 0 };
    if (t > 2.1 && t < 2.55) st.duygu = 'mutlu';
    if (t > 2.7 && t < 4.7) Object.assign(st, { calis: true, kolA: .5 + .5 * Math.sin(t * 12), zipla: Math.abs(Math.sin(t * 7)) * .5, duygu: 'mutlu' });
    if (t > 7.4) st.duygu = 'mutlu';
    ciz(kah, W * .5, yy, HBk, st);
  };
  const cam = t => ({ z: 1 + .05 * Math.abs(Math.sin(Math.max(0, t - 2.7) * 3)) * (t > 2.7 && t < 4.7 ? 1 : 0), fx: W / 2, fy: H * .5 });
  return { dur, draw, cam, ev };
}
Object.assign(YENI_OLAYLAR, { yakin: segYakin });
