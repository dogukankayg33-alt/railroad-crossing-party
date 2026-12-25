// RENKLİLER (2026-12-25): kanala özgü tek renk gövdeli karakter ailesi. Türün hit kanallarındaki
// "renkli düz gövde + ifadeli yüz + aksesuar + başta çapraz levha" diline uyar, ama hiçbir üçüncü
// taraf karakterini kopyalamaz: her birinin bir gözü gerçek geçit lambasıdır (kanal imzası).
// sp.renk gövde rengi, sp.sekil gövde biçimi, sp.yuz göz tipi, sp.aks aksesuar.
(function () {
  const koyu = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = c => Math.max(0, Math.min(255, Math.round(c * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})` };
  function govde(sp) {
    const s = sp.sekil || 'fasulye'; g.beginPath();
    if (s === 'kare') g.roundRect(-1.55, -4.0, 3.1, 4.25, .7);
    else if (s === 'yumurta') g.ellipse(0, -1.9, 1.55, 2.2, 0, 0, 7);
    else if (s === 'damla') { g.moveTo(0, -4.3); g.bezierCurveTo(1.1, -3.2, 1.75, -1.6, 1.6, -.6); g.bezierCurveTo(1.5, .3, -1.5, .3, -1.6, -.6); g.bezierCurveTo(-1.75, -1.6, -1.1, -3.2, 0, -4.3) }
    else if (s === 'bulut') { for (const [x, y, r] of [[-.85, -1.0, 1.0], [.85, -1.0, 1.0], [0, -1.3, 1.25], [-.75, -2.7, 1.0], [.75, -2.7, 1.0], [0, -3.1, 1.0]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7) } }
    else g.roundRect(-1.45, -4.0, 2.9, 4.25, 1.45);
  }
  function aksesuar(sp, st, on) {
    const a = sp.aks, c2 = sp.aksRenk || '#ffd400', t = st.zaman || 0; if (!a) return;
    const dol = (c, yol) => { g.fillStyle = c; g.beginPath(); yol(); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = .08; g.stroke() };
    if (on) { // gövdenin önünde
      if (a === 'atki') { dol(c2, () => g.roundRect(-1.6, -.75, 3.2, .55, .27)); dol(c2, () => g.roundRect(.5, -.45, .5, 1.1 + Math.sin(t * 5) * .05, .2)) }
      if (a === 'gozluk') { g.fillStyle = '#121212'; for (const x of [-.65, .65]) { g.beginPath(); g.roundRect(x - .52, -2.95, 1.04, .72, .25); g.fill() } g.fillRect(-.2, -2.75, .4, .12); g.fillStyle = 'rgba(255,255,255,.35)'; for (const x of [-.85, .45]) g.fillRect(x, -2.85, .22, .12) }
      if (a === 'cicek') { g.save(); g.translate(-1.25, -3.55); g.rotate(t * .5); for (let i = 0; i < 6; i++) { g.fillStyle = c2; g.beginPath(); g.ellipse(Math.cos(i * 1.047) * .3, Math.sin(i * 1.047) * .3, .24, .18, i * 1.047, 0, 7); g.fill() } g.fillStyle = '#ffe14d'; g.beginPath(); g.arc(0, 0, .17, 0, 7); g.fill(); g.restore() }
      if (a === 'yildiz') { g.save(); g.translate(1.15, -3.6); g.rotate(Math.sin(t * 3) * .2); yildizCiz(0, 0, .36, c2); g.restore() }
      if (a === 'kurdele') { g.save(); g.translate(1.05, -3.75); for (const s of [-1, 1]) dol(c2, () => { g.moveTo(0, 0); g.lineTo(s * .55, -.35); g.lineTo(s * .55, .35); g.closePath() }); dol(koyu(c2, .8), () => g.arc(0, 0, .14, 0, 7)); g.restore() }
      return;
    }
    // başın üstünde (çapraz levhanın direğinin arkasında)
    if (a === 'bere') { g.save(); g.translate(-.15, -3.95); g.rotate(-.18); dol(c2, () => g.ellipse(0, 0, 1.25, .42, 0, Math.PI, 0)); dol(c2, () => g.arc(.05, -.42, .12, 0, 7)); g.restore() }
    if (a === 'kep') { dol(c2, () => g.ellipse(0, -3.95, 1.25, .62, 0, Math.PI, 0)); dol(koyu(c2, .8), () => g.ellipse(.95, -3.95, .85, .17, 0, 0, 7)) }
    if (a === 'silindir') { dol('#1b1b1b', () => g.roundRect(-.7, -5.0, 1.4, 1.1, .1)); dol('#1b1b1b', () => g.ellipse(0, -3.92, 1.1, .2, 0, 0, 7)); g.fillStyle = c2; g.fillRect(-.7, -4.25, 1.4, .2) }
    if (a === 'tac') dol('#ffc21a', () => { g.moveTo(-.8, -3.85); g.lineTo(-.8, -4.45); g.lineTo(-.4, -4.15); g.lineTo(0, -4.6); g.lineTo(.4, -4.15); g.lineTo(.8, -4.45); g.lineTo(.8, -3.85); g.closePath() });
    if (a === 'yaprak') { g.strokeStyle = '#2f8a2f'; g.lineWidth = .12; g.beginPath(); g.moveTo(.5, -3.95); g.quadraticCurveTo(.6, -4.4, .9, -4.6); g.stroke(); dol('#4cc94c', () => g.ellipse(1.15, -4.62, .38, .18, -.4 + Math.sin(t * 4) * .15, 0, 7)) }
    if (a === 'anten') for (const s of [-1, 1]) { g.strokeStyle = '#333'; g.lineWidth = .1; g.beginPath(); g.moveTo(s * .7, -3.8); g.lineTo(s * 1.15, -4.7); g.stroke(); dol(c2, () => g.arc(s * 1.15, -4.75, .2 + (st.calis ? .05 * Math.sin(t * 20) : 0), 0, 7)) }
  }
  function goz(x, y, r, sp, st, sol) {
    const d = st.duygu, y2 = y, bak = (st.bak || 0) * r * .3;
    if (d === 'mutlu' || (sp.yuz === 'mutlu' && !d)) { g.strokeStyle = '#1a1a1a'; g.lineWidth = r * .28; g.lineCap = 'round'; g.beginPath(); g.arc(x, y2 + r * .25, r * .6, Math.PI + .35, -.35); g.stroke(); return }
    g.fillStyle = '#fff'; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = .07; g.beginPath(); g.ellipse(x, y2, r * .82, r, 0, 0, 7); g.fill(); g.stroke();
    const pr = d === 'sasir' || d === 'korku' ? r * .3 : r * .45; g.fillStyle = '#151515'; g.beginPath(); g.arc(x + bak, y2 + r * .12, pr, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + bak + pr * .35, y2 - pr * .2, pr * .3, 0, 7); g.fill();
    if ((sp.yuz === 'uykulu' && !d) || d === 'sersem') { g.fillStyle = sp.renk; g.beginPath(); g.ellipse(x, y2 - r * .15, r * .9, r * .75, 0, Math.PI, 0); g.fill(); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = .09; g.beginPath(); g.moveTo(x - r * .85, y2 - r * .15); g.lineTo(x + r * .85, y2 - r * .15); g.stroke() }
    if (sp.yuz === 'kirpik') { g.strokeStyle = '#151515'; g.lineWidth = .08; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(x + i * r * .45, y2 - r * .9); g.lineTo(x + i * r * .6 + (sol ? -.08 : .08), y2 - r * 1.3); g.stroke() } }
    if (d === 'kizgin') { g.strokeStyle = '#151515'; g.lineWidth = .14; g.beginPath(); g.moveTo(x - r * .9 * (sol ? 1 : -1), y2 - r * 1.25); g.lineTo(x + r * .7 * (sol ? 1 : -1), y2 - r * .8); g.stroke() }
    if (d === 'uzgun' || d === 'agla') { g.strokeStyle = '#151515'; g.lineWidth = .12; g.beginPath(); g.moveTo(x - r * .8 * (sol ? 1 : -1), y2 - r * .9); g.lineTo(x + r * .6 * (sol ? 1 : -1), y2 - r * 1.25); g.stroke() }
  }
  BAS.renkli = function (sp, st) {
    const t = st.zaman || 0, c = sp.renk || '#ff6fae';
    g.save();
    if (st.calis) { const w = Math.sin(t * 18) * .04; g.scale(1 + w, 1 - w) }
    // çapraz levha direği + aksesuarın arka katmanı
    g.fillStyle = '#2a2a2a'; g.fillRect(-.12, -5.3, .24, 1.6);
    capraz(0, -5.35 - (sp.aks === 'silindir' ? .3 : 0), .72, sp.capraz || 'jp');
    // gövde: düz renk + yumuşak ışık + koyu kontur
    govde(sp); const gr = g.createRadialGradient(-.7, -3.0, .2, 0, -1.9, 3.2); gr.addColorStop(0, koyu(c, 1.18)); gr.addColorStop(.6, c); gr.addColorStop(1, koyu(c, .82));
    g.strokeStyle = koyu(c, .55); g.lineWidth = .28; g.stroke(); g.fillStyle = gr; g.fill();
    g.save(); g.translate(0, -3.95); g.scale(1.3, 1.3); g.translate(0, 3.95); aksesuar(sp, st, false); g.restore();
    // yüz
    const ey = -2.55;
    if (sp.yuz === 'tek') lamba(0, ey, .8, st.calis && Math.floor(t * (sp.hiz || 1.4) * 2) % 2 === 0, LAMBA[sp.lamba] || LAMBA.kirmizi, st);
    else if (sp.yuz === 'cift') for (const s of [-1, 1]) lamba(s * .68, ey, .5, st.calis && (Math.floor(t * (sp.hiz || 1.4) * 2) % 2 === (s > 0 ? 1 : 0)), LAMBA[sp.lamba] || LAMBA.kirmizi, st);
    else { goz(-.66, ey, .5, sp, st, true); lamba(.68, ey, .5, st.calis && Math.floor(t * (sp.hiz || 1.4) * 2) % 2 === 0, LAMBA[sp.lamba] || LAMBA.kirmizi, st) }
    g.fillStyle = 'rgba(255,90,120,.35)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 1.0, -1.75, .3, .18, 0, 0, 7); g.fill() }
    const tur = AGIZ_TUR[st.duygu];
    if (tur) agizCiz(0, -1.45, .95, tur, t);
    else if (st.calis) { const h = .2 + .1 * Math.abs(Math.sin(t * 14)); g.fillStyle = '#3b0a0a'; g.beginPath(); g.ellipse(0, -1.45, .26, h, 0, 0, 7); g.fill() }
    else { g.strokeStyle = 'rgba(30,10,10,.85)'; g.lineWidth = .12; g.lineCap = 'round'; g.beginPath(); g.arc(0, -1.75, .34, .35, Math.PI - .35); g.stroke() }
    aksesuar(sp, st, true);
    g.restore();
  };
  AGIZ_YER.renkli = [0, -1.45, .95];
  // 12 karakter — adları ve görünüşleri kanala özgü
  Object.assign(PRESET, {
    bulutcuk: { bas: 'renkli', renk: '#7cc8ff', sekil: 'bulut', yuz: 'uykulu', aks: 'bere', aksRenk: '#ffd23a', capraz: 'mavi', serit: 'mavi', lamba: 'mavi', ses: 'cin', adim: 'gicirt', kol: 1 },
    limonata: { bas: 'renkli', renk: '#ffd93b', sekil: 'damla', yuz: 'mutlu', aks: 'yaprak', capraz: 'jp', serit: 'sari', lamba: 'amber', ses: 'ksilofon', kol: 1 },
    nane: { bas: 'renkli', renk: '#4fe0a8', sekil: 'fasulye', yuz: 'normal', aks: 'tac', capraz: 'yesil', serit: 'yesil', lamba: 'yesil', ses: 'kus', kol: 1 },
    erik: { bas: 'renkli', renk: '#9b5cff', sekil: 'kare', yuz: 'normal', aks: 'silindir', aksRenk: '#ff4fb8', capraz: 'mor', serit: 'mor', lamba: 'mor', ses: 'gong', adim: 'lastik', boy: 1.08, kol: 1 },
    mandalina: { bas: 'renkli', renk: '#ff8a2a', sekil: 'yumurta', yuz: 'kirpik', aks: 'kep', aksRenk: '#1f7be0', capraz: 'turuncu', serit: 'turuncu', lamba: 'amber', ses: 'kazoo', kol: 1 },
    kiraz: { bas: 'renkli', renk: '#ff3b4e', sekil: 'fasulye', yuz: 'normal', aks: 'yildiz', aksRenk: '#ffe14d', capraz: 'kirmizi', serit: 'kirmizi', lamba: 'kirmizi', ses: 'kankan', kol: 1 },
    pamuk: { bas: 'renkli', renk: '#f2f2f7', sekil: 'bulut', yuz: 'uykulu', aks: 'atki', aksRenk: '#e8262b', capraz: 'beyaz', serit: 'beyaz', lamba: 'kirmizi', ses: 'damla', boy: .9, kol: 1 },
    murekkep: { bas: 'renkli', renk: '#3550c8', sekil: 'kare', yuz: 'tek', aks: 'anten', aksRenk: '#2cff7a', capraz: 'mavi', serit: 'mavi', lamba: 'beyaz', ses: 'robot', adim: 'step', kol: 1 },
    fistik: { bas: 'renkli', renk: '#8bd43a', sekil: 'damla', yuz: 'normal', aks: 'cicek', aksRenk: '#ff6fae', capraz: 'yesil', serit: 'yesil', lamba: 'pembe', ses: 'boop', adim: 'boing', boy: .85, kol: 1 },
    kakao: { bas: 'renkli', renk: '#a8693f', sekil: 'yumurta', yuz: 'cift', aks: 'bere', aksRenk: '#e8262b', capraz: 'jp', serit: 'sari', lamba: 'kirmizi', ses: 'dong', kol: 1 },
    sakiz: { bas: 'renkli', renk: '#ff5fd2', sekil: 'fasulye', yuz: 'kirpik', aks: 'kurdele', aksRenk: '#7cc8ff', capraz: 'pembe', serit: 'pembe', lamba: 'pembe', ses: 'tiz', adim: 'gicirt', boy: .92, kol: 1 },
    cakil: { bas: 'renkli', renk: '#9aa3ad', sekil: 'kare', yuz: 'normal', aks: 'gozluk', capraz: 'beyaz', serit: 'beyaz', lamba: 'kirmizi', ses: 'buzz', boy: 1.15, kol: 2 }
  });
})();
