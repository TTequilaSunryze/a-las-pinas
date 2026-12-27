/* ===== A PURO VERSO: DIBUJO =====
   Estás sentado a la mesa: abajo tus cartas y tus botones, enfrente los demás. En la misma PC se ven todos enfrente. El motor está en 14_verso.js. */
const VVerso = (() => {
  const mk = (w, h) => { const q = document.createElement('canvas'); q.width = w; q.height = h; return q; }, CW = 120, CH = 168, RED = '#d8283a', NEG = '#1b1826', V = Verso;
  const NUM = ['', '', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'], pin = n => n + (n === 1 ? ' piña' : ' piñas'), T7 = { f: TXT, w: 700 };
  const st = (c, w, col) => { c.strokeStyle = col || INK; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); };

  /* ---------- cartas ---------- */
  function palo(c, p, x, y, z) {
    c.save(); c.translate(x, y); c.scale(z / 50, z / 50); c.fillStyle = p & 1 ? RED : NEG; c.beginPath();
    if (p === 1) { c.moveTo(0, 25); c.bezierCurveTo(-34, 0, -26, -25, -12, -25); c.bezierCurveTo(-5, -25, 0, -19, 0, -13); c.bezierCurveTo(0, -19, 5, -25, 12, -25); c.bezierCurveTo(26, -25, 34, 0, 0, 25); }
    else if (p === 3) { c.moveTo(0, -27); c.quadraticCurveTo(9, -10, 21, 0); c.quadraticCurveTo(9, 10, 0, 27); c.quadraticCurveTo(-9, 10, -21, 0); c.quadraticCurveTo(-9, -10, 0, -27); }
    else { if (p === 0) { c.moveTo(0, -27); c.bezierCurveTo(6, -14, 25, -4, 25, 8); c.bezierCurveTo(25, 20, 8, 21, 3, 11); c.lineTo(-3, 11); c.bezierCurveTo(-8, 21, -25, 20, -25, 8); c.bezierCurveTo(-25, -4, -6, -14, 0, -27); } else for (const [u, v] of [[0, -14], [-12.5, 5], [12.5, 5]]) { c.moveTo(u + 11.5, v); c.arc(u, v, 11.5, 0, TAU); } c.fill(); c.beginPath(); c.moveTo(-3, 2); c.lineTo(3, 2); c.quadraticCurveTo(4, 18, 11, 25); c.lineTo(-11, 25); c.quadraticCurveTo(-4, 18, -3, 2); }
    c.fill(); c.restore();
  }
  const marco = c => { c.beginPath(); c.roundRect(5, 5, CW * 2 - 10, CH * 2 - 10, 26); st(c, 9); c.fillStyle = '#fffaf0'; c.fill(); }, C1 = new Map(), C2 = new Map(); let DOS = null;
  /* las figuras son los amigos con corona */
  function cara(c, k) { const F = ROSTER[k % ROSTER.length]; c.save(); c.beginPath(); c.roundRect(84, 74, 134, 236, 14); c.fillStyle = F.color; c.fill(); st(c, 5); c.clip(); c.translate(144, 214); c.scale(1.5, 1.5); drawHead(c, F, 'n', 60, -1); c.beginPath(); c.moveTo(-34, -40); c.lineTo(-40, -76); c.lineTo(-20, -58); c.lineTo(-2, -82); c.lineTo(16, -58); c.lineTo(36, -76); c.lineTo(30, -40); c.closePath(); st(c, 6); c.fillStyle = '#ffd23a'; c.fill(); c.restore(); }
  function carta(k) {
    let q = C1.get(k); if (q) return q; q = mk(CW * 2, CH * 2); C1.set(k, q); const c = q.getContext('2d'), r = (k >> 2) + 2, p = k & 3, col = p & 1 ? RED : NEG; marco(c); if (r > 10 && r < 14) cara(c, (r - 11) * 4 + p); else palo(c, p, 136, 212, r === 14 ? 150 : 118);
    txt(c, NUM[r], r === 10 ? 54 : 46, 56, 78, col, { st: 0, mw: 84 }); palo(c, p, 46, 118, 46); return q;
  }
  /* versión chica: solo número y palo, bien grandes */
  function mini(k) { let q = C2.get(k); if (q) return q; q = mk(CW * 2, CH * 2); C2.set(k, q); const c = q.getContext('2d'), r = (k >> 2) + 2; marco(c); txt(c, NUM[r], CW, 104, 150, k & 1 ? RED : NEG, { st: 0, mw: 200 }); palo(c, k & 3, CW, 246, 118); return q; }
  function dorso() {
    if (DOS) return DOS; DOS = mk(CW * 2, CH * 2); const c = DOS.getContext('2d'); marco(c); c.beginPath(); c.roundRect(20, 20, CW * 2 - 40, CH * 2 - 40, 16); c.fillStyle = '#c2263a'; c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(255,210,58,.4)'; c.lineWidth = 7; c.beginPath(); for (let i = -8; i < 16; i++) { c.moveTo(i * 34, 0); c.lineTo(i * 34 + 340, 340); c.moveTo(i * 34, 340); c.lineTo(i * 34 + 340, 0); } c.stroke(); c.restore();
    c.beginPath(); c.arc(CW, CH, 62, 0, TAU); st(c, 8); c.fillStyle = '#ffd23a'; c.fill(); c.save(); c.translate(CW, CH + 4); c.scale(1.25, 1.25); VTiros.ICO.puno(c); c.restore(); return DOS;
  }
  /* u: 0 boca abajo, 1 boca arriba (en el medio se da vuelta) · o.g borde dorado · o.d apagada */
  function pone(c, k, x, y, z, a, u, o) { o = o || {}; const f = u === undefined ? 1 : u, sx = Math.max(.04, Math.abs(1 - 2 * f)), im = f < .5 ? dorso() : o.m ? mini(k) : carta(k); c.save(); c.translate(x, y); c.rotate(a || 0); c.scale(z * sx, z); c.fillStyle = 'rgba(6,4,14,.35)'; c.beginPath(); c.roundRect(-CW / 2 + 4, -CH / 2 + 7, CW, CH, 14); c.fill(); if (o.g) { c.beginPath(); c.roundRect(-CW / 2 - 5, -CH / 2 - 5, CW + 10, CH + 10, 17); c.fillStyle = '#ffd23a'; c.fill(); } c.drawImage(im, -CW / 2, -CH / 2, CW, CH); if (o.d) { c.globalAlpha *= .5; c.fillStyle = '#0b1420'; c.beginPath(); c.roundRect(-CW / 2 + 1, -CH / 2 + 1, CW - 2, CH - 2, 14); c.fill(); } c.restore(); }

  /* ---------- guante: la ficha del juego ---------- */
  let GU = null; const guante = () => {
    if (GU) return GU; GU = mk(256, 256); const c = GU.getContext('2d'); c.translate(128, 128); c.scale(2.3, 2.3); const f = () => { c.beginPath(); c.moveTo(-22, 34); c.lineTo(-24, 8); c.bezierCurveTo(-44, -4, -40, -44, -6, -45); c.bezierCurveTo(30, -46, 42, -26, 36, -4); c.quadraticCurveTo(33, 8, 20, 12); c.lineTo(20, 34); c.closePath(); };
    f(); st(c, 11); c.fillStyle = '#e5352b'; c.fill(); c.save(); f(); c.clip(); c.fillStyle = 'rgba(80,0,20,.35)'; c.beginPath(); c.ellipse(8, 30, 50, 24, -.2, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-12, -30, 15, 7, -.5, 0, TAU); c.fill(); c.restore();
    c.beginPath(); c.moveTo(-22, 2); c.bezierCurveTo(-30, -22, 2, -26, 6, -8); c.quadraticCurveTo(6, 4, -6, 8); st(c, 5); c.beginPath(); c.roundRect(-26, 24, 50, 17, 5); st(c, 8); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.moveTo(-10, 32); c.lineTo(8, 32); st(c, 4, '#e5352b'); return GU;
  };
  const gu = (c, x, y, z, a) => { c.save(); c.translate(x, y); if (a) c.rotate(a); c.drawImage(guante(), -z / 2, -z / 2, z, z); c.restore(); };
  const fila = (c, x, y, z, n, col) => { for (let i = 0; i < 6; i++) { const X = x + (i - 2.5) * z; if (i < n) gu(c, X, y, z * 1.12); else { c.beginPath(); c.arc(X, y, z * .15, 0, TAU); c.fillStyle = col || 'rgba(6,20,14,.55)'; c.fill(); } } };
  const cora = (c, x, y, z, on) => { c.save(); c.translate(x, y); c.scale(z / 50, z / 50); c.beginPath(); c.moveTo(0, 24); c.bezierCurveTo(-36, 0, -27, -25, -12, -25); c.bezierCurveTo(-5, -25, 0, -19, 0, -13); c.bezierCurveTo(0, -19, 5, -25, 12, -25); c.bezierCurveTo(27, -25, 36, 0, 0, 24); st(c, 13); c.fillStyle = on ? '#ff4a5a' : '#454355'; c.fill(); c.restore(); };

  /* ---------- el bar ---------- */
  let BG = null, MESA = null;
  function bg() {
    if (BG) return BG; BG = mk(VW, VH); const c = BG.getContext('2d'), R = rnd(4242); let g = c.createLinearGradient(0, 0, 0, 460); g.addColorStop(0, '#2a1220'); g.addColorStop(1, '#5a2622'); c.fillStyle = g; c.fillRect(0, 0, VW, VH);
    c.fillStyle = 'rgba(255,190,120,.045)'; for (let x = 0; x < VW; x += 64) c.fillRect(x, 0, 32, 300); c.fillStyle = '#3a1c1a'; c.fillRect(0, 292, VW, VH); c.fillStyle = '#6b3524'; c.fillRect(0, 284, VW, 12); for (let x = 14; x < VW; x += 106) { c.fillStyle = '#4a251e'; c.fillRect(x, 312, 80, 150); }
    /* estantería con botellas */
    glow(c, 640, 150, 430, 'rgba(255,170,80,.34)'); c.fillStyle = '#25110f'; c.fillRect(352, 34, 576, 236); c.fillStyle = '#8a4a2a'; for (const [x, y, w, h] of [[344, 26, 592, 14], [344, 26, 14, 250], [922, 26, 14, 250]]) c.fillRect(x, y, w, h); g = c.createLinearGradient(0, 40, 0, 270); g.addColorStop(0, 'rgba(255,190,110,.42)'); g.addColorStop(1, 'rgba(255,140,60,.1)'); c.fillStyle = g; c.fillRect(358, 40, 564, 230);
    for (const y of [118, 196, 272]) { let x = 372; while (x < 900) { const w = 16 + R() * 12, h = 40 + R() * 24, k = ['#3f8f56', '#b5702a', '#d8c9a0', '#8a2f4a', '#3a78a8', '#c9a13a', '#5d3f8a'][R() * 7 | 0]; c.fillStyle = k; c.beginPath(); c.roundRect(x, y - h * .68, w, h * .68, 4); c.fill(); c.fillRect(x + w * .33, y - h, w * .34, h * .4); c.fillStyle = 'rgba(255,245,220,.75)'; c.fillRect(x + 2, y - h * .42, w - 4, h * .2); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 3, y - h * .62, 3, h * .55); x += w + 5 + R() * 9; } c.fillStyle = '#8a4a2a'; c.fillRect(352, y, 576, 9); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(352, y + 9, 576, 5); }
    /* cartel de neón */
    c.save(); c.translate(170, 128); c.rotate(-.05); for (const [w, a] of [[34, .1], [20, .16], [9, .5]]) { c.globalAlpha = a; c.strokeStyle = '#ff4f9a'; c.lineWidth = w; c.lineJoin = 'round'; c.font = `400 40px ${DISP}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText('EL VERSERO', 0, 0, 280); } c.globalAlpha = 1; txt(c, 'EL VERSERO', 0, 0, 40, '#ffe3f0', { st: 0, mw: 280 }); c.restore(); c.save(); c.translate(170, 178); for (const [w, a] of [[16, .16], [6, .6]]) { c.globalAlpha = a; c.strokeStyle = '#5ad8ff'; c.lineWidth = w; c.beginPath(); c.moveTo(-104, 0); c.lineTo(104, -10); c.stroke(); } c.globalAlpha = 1; c.strokeStyle = '#e6faff'; c.lineWidth = 3; c.beginPath(); c.moveTo(-104, 0); c.lineTo(104, -10); c.stroke(); c.restore(); glow(c, 170, 140, 240, 'rgba(255,80,150,.2)');
    /* camiseta enmarcada y banderín */
    c.fillStyle = '#7a4326'; c.fillRect(1010, 62, 132, 150); c.fillStyle = '#efe4cc'; c.fillRect(1020, 72, 112, 130); c.save(); c.translate(1076, 134); c.beginPath(); c.moveTo(-20, -44); c.lineTo(20, -44); c.lineTo(46, -24); c.lineTo(34, -6); c.lineTo(26, -14); c.lineTo(26, 46); c.lineTo(-26, 46); c.lineTo(-26, -14); c.lineTo(-34, -6); c.lineTo(-46, -24); c.closePath(); st(c, 6); c.fillStyle = '#fff'; c.fill(); c.clip(); c.fillStyle = '#7cc4ee'; for (const x of [-46, -20, 6, 32]) c.fillRect(x, -50, 13, 110); c.restore(); txt(c, '10', 1076, 146, 38, NEG, { st: 0 });
    c.beginPath(); c.moveTo(1180, 70); c.lineTo(1252, 70); c.lineTo(1216, 176); c.closePath(); st(c, 6); c.fillStyle = '#ffd23a'; c.fill(); gu(c, 1216, 104, 46);
    const v = c.createRadialGradient(640, 260, 260, 640, 330, 800); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(6,2,12,.72)'); c.fillStyle = v; c.fillRect(0, 0, VW, VH); return BG;
  }
  const TX = 640, TY = 598, RX = 700, RY = 276, borde = x => TY - RY * Math.sqrt(Math.max(0, 1 - (x - TX) * (x - TX) / RX / RX));
  function mesa() {
    if (MESA) return MESA; MESA = mk(VW, VH); const c = MESA.getContext('2d'), E = (d, e) => { c.beginPath(); c.ellipse(TX, TY + (e || 0), RX - d, RY - d * .62, 0, 0, TAU); }; E(-6, 8); c.fillStyle = 'rgba(4,2,10,.45)'; c.fill(); E(0); st(c, 9); c.fillStyle = '#8a4a26'; c.fill(); E(8); c.fillStyle = '#a65e32'; c.fill(); E(26); c.fillStyle = '#5a2c18'; c.fill(); E(31); const g = c.createRadialGradient(TX, 430, 40, TX, 480, 700); g.addColorStop(0, '#2fa06a'); g.addColorStop(.45, '#1c7a50'); g.addColorStop(1, '#0a3a2c'); c.fillStyle = g; c.fill(); E(48); st(c, 3, 'rgba(255,220,120,.35)');
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(TX, TY - RY + 12, 330, 4, 0, 0, TAU); c.fill(); return MESA;
  }

  /* ---------- dónde se sienta cada uno ---------- */
  const SX = [0, 0, 300, 390, 465, 505, 530, 545, 558], SZ = [1, 1.16, 1.14, 1.1, 1.04, .94, .86, .8, .74];
  const lugares = (n, me) => { const L = []; if (me < 0) for (let i = 0; i < n; i++) L.push(i); else for (let k = 1; k < n; k++) L.push((me + k) % n); const m = L.length, Q = []; L.forEach((i, j) => { const u = m < 2 ? 0 : j / (m - 1) * 2 - 1, x = TX + u * SX[m], e = borde(x), z = SZ[m]; Q[i] = { x, e, z, d: x > TX + 5 ? -1 : 1, y: e + 124 * z, px: x + u * 8, py: e + 42, m }; }); return Q; };
  const SIT = P([0, 118], 4, 0, [54, 176], [82, 180], [-40, 0], [40, 0]), ARM = P([0, 118], -3, 2, [44, 172], [-6, 166], [-40, 0], [40, 0]), PEN = P([0, 118], 8, 4, [40, 236], [82, 176], [-40, 0], [40, 0]), GOL = P([4, 114], 16, -8, [112, 140], [82, 172], [-40, 0], [40, 0]), REC = P([-10, 118], -14, -6, [10, 190], [50, 214], [-40, 0], [40, 0]);

  /* ---------- botones: 1 me voy · 2 paso o igualo · 3 a 7 subo ---------- */
  const BY = 636, BH = 70, BOT = [null, { x: 322, w: 146 }, { x: 480, w: 236 }].concat([0, 1, 2, 3, 4].map(i => ({ x: 830 + i * 86, w: 78 }))), PX = i => 640 + (i - 3.5) * 104, PY = 476, CARAS = [0, 1, 2].map(i => ({ x: 1066 + i * 70, y: 574, r: 31 })), GUIA = { x: 900, y: 572, w: 118, h: 48 }, MOS = { x: 520, y: 636, w: 300, h: 70 }, TRB = { x: 512, y: 572, w: 252, h: 48 }, AMB = { x: 774, y: 572, w: 116, h: 48 };
  const MY = 478, dnd = q => ({ x: clamp(q.x - 74, 6, VW - 154), y: q.e - 62 * q.z, w: 148, h: 42 }), VJ = '#ff7ad0'; // MY: altura de las cartas de la mesa · dnd: el botón para denunciar a cada uno
  const en = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
  function boton(c, x, y, w, h, s, o) { c.save(); if (o.dis) c.globalAlpha *= .32; c.beginPath(); c.roundRect(x, y + 5, w, h, 13); c.fillStyle = INK; c.fill(); if (o.on) { c.beginPath(); c.roundRect(x - 5, y - 5, w + 10, h + 10, 17); c.fillStyle = '#fff'; c.fill(); } c.beginPath(); c.roundRect(x, y, w, h, 13); c.fillStyle = o.col; c.fill(); st(c, 4); c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.roundRect(x + 5, y + 4, w - 10, h * .36, 9); c.fill(); if (s) txt(c, s, x + w / 2, y + h / 2 + (o.sub ? -11 : 1), o.z || 27, o.tc || '#fff', { st: o.tc ? 0 : 7, mw: w - 16 }); if (o.sub) txt(c, o.sub, x + w / 2, y + h / 2 + 19, 20, o.tc || '#fff', Object.assign({ st: o.tc ? 0 : 5, mw: w - 14 }, T7)); c.restore(); }

  return Object.assign(Object.create(View), {
    tags: [], cols: [], me: -1, bg, carta, mini, pone, gu, pin, olvida() { C1.clear(); C2.clear(); BG = DOS = null; },
    reset(F, stage) { View.reset.call(this, F, stage); this.cam = { x: 640, y: 0, z: 1 }; this.hd = F.map(() => [640, 200]); this.ban = null; this.guia = false; this.ch = null; this.chk = ''; this.vs = F.map(() => 0); this.fly = null; this.conf = []; this.zaf = 0; this.esp = 0; },
    nm(i) { return this.me === i ? 'VOS' : this.F[i].name; },
    cart(s, sub, col, dur) { this.ban = { s, sub, col: col || '#ffd23a', t: 0, dur: dur || 120 }; },
    /* a quién le muestra los botones esta pantalla */
    quien(s) { return this.me >= 0 ? this.me : s.tu >= 0 && s.hu >> s.tu & 1 ? s.tu : s.ph === 'roba' && s.hu >> s.gn[0] & 1 ? s.gn[0] : -1; },
    /* qué tocó el mouse o el dedo: n elección directa, g cara */
    at(x, y, s, i) {
      if (i === this.me && en(GUIA, x, y) && !['elige', 'lista', 'caja', 'sigue'].includes(s.ph)) { this.guia = !this.guia; return 0; } if (this.guia) { this.guia = false; return 0; }
      const Q = lugares(s.n, this.me), yo = s.p[i]; if (!yo.out && !yo.de && ['apuesta', 'junta'].includes(s.ph)) for (const q of s.p) if (Q[q.i] && q.i !== i && q.sn > 0) { const b = dnd(Q[q.i]); if (en({ x: b.x - 8, y: b.y - 90 * Q[q.i].z, w: b.w + 16, h: b.h + 98 * Q[q.i].z }, x, y)) return V.DEN | q.i + 1; }
      if (i === this.me && en(TRB, x, y)) return V.TRA; if (i === this.me && en(AMB, x, y)) return V.FIN;
      if (i === this.me) for (let k = 0; k < 3; k++) if (Math.hypot(x - CARAS[k].x, y - CARAS[k].y) < CARAS[k].r + 4) return k + 1 << V.CARA;
      if (s.ph === 'apuesta' && s.tu === i && y > BY - 6 && y < BY + BH + 12) for (let k = 1; k < 8; k++) if (x >= BOT[k].x - 3 && x <= BOT[k].x + BOT[k].w + 3) return k;
      if (s.ph === 'roba' && s.gn[0] === i && en(MOS, x, y)) return 2; if (s.ph === 'elige' && s.q.includes(i) && Math.abs(y - PY - 18) < 66) for (let k = 1; k < 7; k++) if (Math.abs(x - PX(k)) < 50) return k; return 0;
    },

    event(e, s, quiet) {
      const S = quiet ? () => { } : (k, p) => Snd.play(k, p), yo = e.i !== undefined && (e.i === this.me || (this.me < 0 && s.hu >> e.i & 1)), nm = e.i === undefined ? '' : this.nm(e.i), vos = e.i === this.me;
      switch (e.k) {
        case 'vreparte': S('naipes'); this.ban = null; if (e.n === 1) { this.announce('¡A PURO VERSO!', '#ffd23a', 66); } break;
        case 'vsube': this.cart(`AHORA SE ARRANCA CON ${e.n} PIÑAS`, 'Cierra el bar: cada vez más picante', '#ff8a5a', 150); S('bell'); break;
        case 'vmano': this.esp = 150; S('bell'); break;
        case 'vtrampa': S('silbo', .5); if (vos) S('ok'); break;
        case 'vagarra': this.announce('¡TRAMPA!', '#ff4a3a', 80, vos ? `Te vio ${this.F[e.a].name}` : `${e.a === this.me ? 'Agarraste' : this.F[e.a].name + ' agarró'} a ${this.F[e.i].name}`); this.cart(V.TR[e.n].n.toUpperCase(), vos ? 'Quedás afuera de la mano, con dos piñas más' : 'Queda afuera de la mano, con dos piñas más', VJ, 170); S('bocina', 4); S('cheer'); this.shk = 12; break;
        case 'vfalso': this.cart(vos ? '¡TE ACUSARON DE MÁS!' : `${nm} NO HIZO NADA`, `${e.a === this.me ? 'Te comés' : this.F[e.a].name + ' se come'} una piña más por denunciar mal`, '#8fdcff', 170); S('bad'); break;
        case 'vturno': if (yo) S('aviso'); break; case 'vsel': if (yo) S('ui'); break; case 'vapura': if (yo) S('beep'); break;
        case 'vpasa': S(e.n ? 'pone' : 'toc'); break; case 'vido': S('naipe'); break; case 'vmesa': for (let k = 0; k < (e.n === 3 ? 3 : 1); k++) S('naipe', k); break;
        case 'vsubo': if (e.n >= V.TOPE) { this.announce('¡A TODO!', '#ff4a3a', 74, `${nm} ${vos ? 'ponés' : 'pone'} las seis piñas`); S('quake'); this.shk = 14; } else { S('sube', e.n); this.shk = Math.max(this.shk, 3); } break;
        case 'vcara': S('ui'); break; case 'vmuestra': S('naipes'); break;
        case 'vgana': { const L = s.gn.map(i => this.nm(i)); this.cart(e.n > 1 ? `EMPATAN ${L.join(' Y ')}` : vos ? '¡GANASTE LA MANO!' : `GANA ${nm}`, V.nombre(e.v) + (V.juegan(s).some(p => !s.gn.includes(p.i) && V.nombre(p.mj) === V.nombre(e.v)) ? s.mo === 4 ? ' · gana por la carta más baja' : ' · gana por la carta más alta' : s.mo === 4 ? ' · era la peor de todas' : ''), this.cols[e.i], 170); S(yo || this.me < 0 ? 'cheer' : 'bad'); break; }
        case 'vroba': this.cart(vos ? '¡SE FUERON TODOS!' : `SE LA LLEVA ${nm}`, vos ? 'Zafaste sin mostrar' : 'Sin mostrar las cartas', this.cols[e.i], 150); S('ok'); break;
        case 'vabre': { const m = V.tipo(e.v) < 1; this.cart(m ? '¡ERA PURO VERSO!' : 'LO TENÍA', `${nm}: ${V.nombre(e.v)}`, m ? '#ff7ad0' : '#ffd23a', 150); S(m ? 'bocina' : 'ok', 4); break; }
        case 'velige': this.ban = null; S('puertas'); break; case 'vpuerta': if (yo) S('ok'); break; case 'vcaja': S('redoble'); break;
        case 'vpina': { S('resorte'); S('hit', 2); this.shk = vos ? 34 : 18; this.fl = vos ? 9 : 3; const [x, y] = this.hd[e.i]; if (!vos) { this.spark(x, y, 26, '#ffd23a', 12, 7); this.words.push({ s: WORDS[(Math.random() * WORDS.length) | 0], x: x + 50, y: y - 40, t: 0, r: -.12 }); } break; }
        case 'vzafa': S('zafa'); break;
        case 'vfuera': S('blast'); if (vos) this.announce('¡TE DORMIERON!', '#ff4a3a', 84, 'Quedaste abajo de la mesa'); else this.cart(`¡${nm}, AFUERA!`, e.q > 1 ? `Quedan ${e.q}` : 'No queda nadie más', '#ff6a5a', 90); break;
        case 'over': S('ko'); this.cart(vos ? '¡GANASTE!' : `¡GANÓ ${nm}!`, 'El único que quedó en pie', '#ffd23a', 420); for (let k = 0; k < 90; k++) this.conf.push({ x: Math.random() * VW, y: -20 - Math.random() * 500, v: 2 + Math.random() * 3, a: Math.random() * 6, c: SC[k % 8] }); break;
      }
    },
    tick(s) {
      this.t++; if (this.esp > 0) this.esp--; if (this.shk > .3) this.shk *= .87; else this.shk = 0; if (this.fl > 0) this.fl--; if (this.ann && ++this.ann.t > this.ann.dur) this.ann = null; if (this.ban && ++this.ban.t > this.ban.dur) this.ban = null;
      for (const p of this.parts) { p.l--; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .93; } this.parts = this.parts.filter(p => p.l > 0); for (const w of this.words) w.t++; this.words = this.words.filter(w => w.t < 46); for (const q of this.conf) { q.y += q.v; q.a += .1; } this.conf = this.conf.filter(q => q.y < VH + 20);
      if (this.train && this.me >= 0) { const p = s.p[this.me], k = V.juegan(s).length - 1, key = s.hn + '-' + s.nb + '-' + k + p.ido + p.us + p.c; if (key !== this.chk) { this.chk = key; this.ch = p.c.length && !p.ido && k > 0 ? V.suerte(s, this.me, 700) : null; } }
    },

    draw(c, s) {
      const t = this.t, me = this.me, Q = lugares(s.n, me), fin = s.ph === 'fin', cj = s.ph === 'caja', tg = cj ? s.q[s.qi] : -1; c.save(); c.translate((Math.random() - .5) * this.shk, (Math.random() - .5) * this.shk); c.drawImage(bg(), 0, 0, VW, VH);
      c.save(); c.globalAlpha = .5 + .12 * Math.sin(t * .7) * (Math.sin(t * .031) > .93 ? 1 : 0); glow(c, 170, 140, 210, 'rgba(255,90,160,.3)'); c.restore();
      s.p.forEach((p, i) => { if (Q[i] && !(fin && s.w === p.te)) this.gente(c, s, p, Q[i], tg === i); }); c.drawImage(mesa(), 0, 0, VW, VH); glow(c, 640, 470, 420, 'rgba(255,235,180,.13)');
      if (fin) { const p = s.p.find(q => q.te === s.w), k = Math.min(1, s.pt / 16); c.save(); c.translate(640, 560 - eo(k) * 20); c.scale(1.24, 1.24); c.fillStyle = 'rgba(4,20,12,.4)'; c.beginPath(); c.ellipse(0, 2, 84, 13, 0, 0, TAU); c.fill(); drawFighter(c, this.F[p.i], mix(PO.win, PO.winB, .5 + .5 * Math.sin(t * .16)), 1, { exp: 'w', t }); c.restore(); }
      else { this.centro(c, s); s.p.forEach((p, i) => { if (Q[i]) this.frente(c, s, p, Q[i]); }); }
      for (const p of this.parts) this.part(c, p); if (tg >= 0) this.golpe(c, s, s.p[tg]); for (const w of this.words) { c.globalAlpha = clamp((46 - w.t) / 12, 0, 1); txt(c, w.s, w.x, w.y - w.t * .6, 38, '#ffd23a', { st: 11, rot: w.r }); c.globalAlpha = 1; }
      if (!this.noHud && !fin) s.p.forEach((p, i) => { if (Q[i]) this.placa(c, s, p, Q[i]); }); if (me >= 0 && !fin && !this.noHud) this.mio(c, s); if (!fin && !this.noHud) this.barra(c, s); for (const q of this.conf) { c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.fillStyle = q.c; c.fillRect(-6, -4, 12, 8); c.restore(); } c.restore();
      if (this.fl > 0) { c.fillStyle = `rgba(255,255,255,${this.fl / 13})`; c.fillRect(0, 0, VW, VH); } if (this.noHud) return;
      if (!fin && s.hn) { txt(c, `Mano ${s.hn}`, 18, 28, 24, '#fff', { al: 'left', st: 7 }); txt(c, s.tr ? 'Practicando: no perdés vidas' : s.mo ? V.ESP[s.mo].t : `Se arranca con ${pin(s.ba)}`, 18, 56, 20, '#ffd9a0', Object.assign({ al: 'left', st: 5 }, T7)); if (s.mo) txt(c, V.ESP[s.mo].n, 146, 28, 23, VJ, { al: 'left', st: 7, mw: 300 }); }
      if (this.esp > 0 && s.mo) { const a = 150 - this.esp, k = a < 10 ? .6 + .4 * eo(a / 10) : 1; c.save(); c.globalAlpha = clamp(Math.min(a / 6, this.esp / 14), 0, 1); c.translate(640, 330); c.scale(k, k); c.beginPath(); c.roundRect(-330, -74, 660, 148, 22); c.fillStyle = 'rgba(12,8,24,.94)'; c.fill(); st(c, 5, VJ); txt(c, 'MANO ESPECIAL', 0, -46, 21, '#fff', Object.assign({ st: 0 }, T7)); txt(c, V.ESP[s.mo].n, 0, -4, 50, VJ, { st: 0, mw: 620 }); txt(c, V.ESP[s.mo].t, 0, 44, 27, '#fff', Object.assign({ st: 0, mw: 620 }, T7)); c.restore(); }
      if (this.ban) { const b = this.ban, k = b.t < 9 ? .7 + .3 * eo(b.t / 9) : 1; c.globalAlpha = clamp(Math.min(b.t / 5, (b.dur - b.t) / 12), 0, 1); c.save(); c.translate(640, 58); c.scale(k, k); c.font = `400 40px ${DISP}`; const w = Math.max(360, Math.min(900, c.measureText(b.s).width + 70)); c.beginPath(); c.roundRect(-w / 2, -44, w, 90, 16); c.fillStyle = 'rgba(12,8,24,.93)'; c.fill(); st(c, 4, b.col); txt(c, b.s, 0, b.sub ? -13 : 1, 38, b.col, { st: 0, mw: w - 40 }); if (b.sub) txt(c, b.sub, 0, 24, 25, '#fff', Object.assign({ st: 0, mw: w - 40 }, T7)); c.restore(); c.globalAlpha = 1; }
      this.annDraw(c); if (this.guia) this.tabla(c, s);
    },

    /* cada uno en su silla, detrás de la mesa */
    gente(c, s, p, q, tg) {
      const t = this.t + p.i * 37, i = p.i, br = Math.sin(t * .05), turno = s.tu === i, dt = s.f - p.lt, abre = tg ? s.pt - V.TA : -1, k3 = s.ph === 'caja' ? 1 : 0; let o = SIT, e = 'n', x = q.x, y = q.y, rot = 0, vis = true;
      if (p.out && !(tg && abre < 60)) { this.silla(c, q); return; } const gan = s.gn.includes(i) && (s.ph === 'muestra' && s.pt > 70 || s.ph === 'roba'), en1 = p.c.length && !p.ido && !p.sh && !['elige', 'lista', 'caja', 'sigue', 'intro'].includes(s.ph) && !(s.ph === 'reparte' && s.pt < 44);
      if (!en1) o = ARM; if (turno && s.f % 260 > 90) o = PEN; if (dt < 34 && p.la > 3 && s.ph !== 'reparte') o = GOL; if (gan) o = mix(PO.win, PO.winB, .5 + .5 * Math.sin(t * .2));
      if (p.sn > 0) { o = Object.assign({}, p.sn % 90 < 45 ? PEN : SIT); o.hd += p.sn % 40 < 20 ? -9 : 9; x += Math.sin(s.f * .5) * 1.6; e = 'd'; } else if (p.la === 6 && dt < 120) { o = REC; e = 'd'; } else if (p.ca) e = ['n', 'w', 'd', 'b'][p.ca]; else if (gan) e = 'w'; else if (p.ido && s.ph === 'apuesta') e = 'n'; else if (s.cur > 4 && !p.ido && s.ph !== 'caja') e = 'b';
      if (tg && abre < 0) { o = REC; e = 'd'; x += Math.sin(s.f * 1.3) * 2.4; } else if (tg && p.res === 2) { const a = Math.max(0, abre); e = 'k'; if (p.out) { rot = -q.d * a * .16; x -= q.d * a * 7; y -= a * 13 - a * a * .2; o = PO.lau1; } else { o = a < 26 ? PO.hitH : PO.dizzy; x -= q.d * 26 * Math.max(0, 1 - a / 26); } } else if (tg && p.res === 1) { o = mix(PO.win, PO.winB, .5 + .5 * Math.sin(t * .2)); e = 'w'; }
      o = Object.assign({}, o, { hy: o.hy + br * 2, hd: o.hd + (turno ? Math.sin(t * .04) * 5 : Math.sin(t * .021) * 3) }); this.silla(c, q); c.save(); c.translate(x, y); if (rot) { c.translate(0, -150 * q.z); c.rotate(rot); c.translate(0, 150 * q.z); } c.scale(q.z, q.z); if (p.ido && s.ph === 'apuesta') c.filter = 'none';
      const h = drawFighter(c, this.F[i], o, q.d, { exp: e, t }); if (en1 && o !== GOL && !gan) { const [hx, hy] = h.f; for (const [a, dx] of [[-.16, -9], [.14, 11]]) pone(c, 0, hx + dx * q.d, hy - 22, .42, a * q.d + .05, 0); c.fillStyle = this.F[i].look.skin; c.beginPath(); c.ellipse(hx + 2 * q.d, hy + 4, 11, 7, .3 * q.d, 0, TAU); st(c, 5); c.fill(); }
      if (tg && p.res === 2 && !p.out && abre > 14) for (let k = 0; k < 4; k++) { const a = t * .09 + k * TAU / 4; c.save(); c.translate(h.head[0] + Math.cos(a) * 58, h.head[1] - 50 + Math.sin(a) * 14); star(c, 11, 5, 5, '#ffd23a', 3); c.restore(); }
      /* anda en algo raro: transpira y silba, sea cierto o no */
      if (p.sn > 0) { for (let k = 0; k < 3; k++) { const a = (s.f * .022 + k / 3) % 1, X = h.head[0] + [-46, 44, 26][k], Y = h.head[1] - 34 + a * 46; c.save(); c.globalAlpha = 1 - a; c.beginPath(); c.moveTo(X, Y - 11); c.quadraticCurveTo(X + 10, Y + 5, X, Y + 8); c.quadraticCurveTo(X - 10, Y + 5, X, Y - 11); st(c, 4); c.fillStyle = '#8fdcff'; c.fill(); c.restore(); } for (let k = 0; k < 2; k++) { const a = (s.f * .012 + k / 2) % 1; c.globalAlpha = 1 - a; txt(c, '♪', h.head[0] + q.d * (46 + a * 40), h.head[1] + 6 - a * 50, 34, '#fff', { st: 7, rot: Math.sin(a * 9) * .3 }); c.globalAlpha = 1; } }
      c.restore(); this.hd[i] = [x + h.head[0] * q.z, y + h.head[1] * q.z];
    },
    silla(c, q) { c.save(); c.translate(q.x, q.e + 30); c.scale(q.z, q.z); c.beginPath(); c.roundRect(-52, -108, 104, 140, 20); c.fillStyle = '#3a1a14'; c.fill(); st(c, 6); c.beginPath(); c.roundRect(-38, -94, 76, 110, 12); c.fillStyle = '#7a2a2a'; c.fill(); c.restore(); },
    /* lo que tiene adelante, sobre el paño */
    frente(c, s, p, q) {
      if (p.out || !s.hn) return; const z = q.m > 5 ? 20 : 26, ab = p.sh && ['muestra', 'roba'].includes(s.ph) || (p.sh && s.ph === 'elige' && s.pt < 10), mira = this.me < 0 && p.mi && s.hu >> p.i & 1 && p.c.length && !p.ido, w = q.m > 5 ? 25 : 30; let y = q.py;
      if (s.ph === 'reparte') { const k = eo(clamp((s.pt - 6 - p.i * 3) / 22, 0, 1)); if (s.pt < 48 && k > 0) for (const d of [-1, 1]) pone(c, 0, lerp(640, q.px + d * 12, k), lerp(470, y, k), .32, d * .1 + (1 - k) * 5, 0); }
      if (ab || mira) { const u = mira ? 1 : clamp((s.pt - 4 - p.i * 5) / 16, 0, 1), g = s.gn.includes(p.i) && s.pt > 70 && s.ph === 'muestra', m = s.ph === 'muestra' && s.pt > 70, B5 = g ? V.mejores(p.c.concat(s.bd)) : []; if (mira && p.tk && !this.noHud) txt(c, p.us && p.sk && p.us >= (s.mo === 3 ? 2 : 1) ? V.TR[p.sk].y.replace('{n}', this.F[p.sj].name) : p.us >= (s.mo === 3 ? 2 : 1) ? 'Ya amagaste en esta mano' : `Tu trampa: ${V.TR[p.tk].n}. ${V.TR[p.tk].t.replace('{n}', this.lad(s, p.i))}`, clamp(q.px, 190, VW - 190), y + 50, 18, VJ, Object.assign({ st: 6, mw: 370 }, T7)); p.c.forEach((k, j) => pone(c, k, q.px + (j ? w : -w), y + 1 - (g && B5.includes(k) ? 7 : 0), q.m > 5 ? .4 : .47, (j ? 1 : -1) * .05, u, { m: 1, g: g && B5.includes(k), d: m && !g })); if (m && !this.noHud) txt(c, V.nombre(p.mj), q.px, y + (q.m > 5 ? 48 : 54), q.m > 5 ? 17 : 21, g ? '#ffd23a' : '#dfe6ee', Object.assign({ st: 6, mw: q.m > 5 ? 146 : 210 }, T7)); if (m) this.chanta(c, p, q, y + (q.m > 5 ? 70 : 78)); return; }
      const ve = this.vista(s, p); if (ve) { pone(c, p.c[0], q.px - (q.m > 5 ? 40 : 58), y - 6, q.m > 5 ? .34 : .4, -.08, 1, { m: 1, g: ve === 2 }); }
      if (s.ph === 'roba' && s.pt > 20) this.chanta(c, p, q, y + 58);
      if (p.ido && s.ph !== 'elige' && s.ph !== 'lista' && s.ph !== 'caja') { pone(c, 0, q.px - 9, y - 4, .27, .5, 0, { d: 1 }); pone(c, 0, q.px + 10, y - 2, .27, -.3, 0, { d: 1 }); y += 34; } else y += 4; if (p.pu && !(s.ph === 'sigue')) { const bx = ['elige', 'lista', 'caja'].includes(s.ph), n = bx ? V.total(p) : clamp(p.pu + p.mu, 0, V.TOPE), x = q.px + (ve ? (q.m > 5 ? 34 : 40) : 0); fila(c, x, y, z * (ve ? .74 : 1), n); if (p.mu && !bx) txt(c, (p.mu > 0 ? '+' : '−') + Math.abs(p.mu), x + z * 3.7, y, 22, p.mu > 0 ? '#ff8a7a' : '#7df09a', { st: 6 }); }
    },
    lad(s, i) { const j = V.lado(s, i); return j < 0 ? 'nadie' : this.F[j].name; },
    /* la carta que se le ve a otro: 1 porque es a la vista, 2 porque la espiaste */
    vista(s, p) { if (p.out || p.ido || p.c.length < 2 || !['apuesta', 'junta', 'mesa'].includes(s.ph) || p.i === this.me) return 0; return s.mo === 1 ? 1 : this.me >= 0 && s.p[this.me].es ? 2 : this.me < 0 && s.p.some(o => o.es && o.mi && o.i !== p.i && s.hu >> o.i & 1) ? 2 : 0; },
    /* al final de la mano se sabe quién hizo trampa y nadie lo vio */
    chanta(c, p, q, y) { if (this.noHud || p.ag || !p.h.length) return; const L = p.h.filter(k => k); txt(c, L.length ? 'Hizo trampa: ' + L.map(k => V.TR[k].n.toLowerCase()).join(' y ') : 'Amagó, y nada más', q.px, y, q.m > 5 ? 15 : 19, L.length ? VJ : '#c9d4e4', Object.assign({ st: 6, mw: q.m > 5 ? 150 : 250 }, T7)); },
    /* cartas de la mesa o la caja de las piñas */
    centro(c, s) {
      const bx = ['elige', 'lista', 'caja'].includes(s.ph); if (bx) { this.caja(c, s); return; } if (!s.hn || s.ph === 'sigue') return; const w = s.ph === 'muestra' && s.pt > 70 ? V.mejores(s.p[s.gn[0]].c.concat(s.bd)) : null, ant = s.ph === 'mesa' ? (s.nb === 3 ? 0 : s.nb - 1) : s.nb, lento = s.cur >= V.TOPE ? 24 : 0;
      for (let k = 0; k < 5; k++) {
        const x = 640 + (k - 2) * 92, y = MY + (s.ph === 'muestra' || s.ph === 'roba' ? 48 * eo(clamp(s.pt / 14, 0, 1)) : 0); if (k >= s.nb) { c.beginPath(); c.roundRect(x - 40, y - 57, 80, 114, 11); c.fillStyle = 'rgba(4,34,24,.35)'; c.fill(); st(c, 2.5, 'rgba(255,240,190,.22)'); if (this.me >= 0 ? s.p[this.me].vj : s.p.some(o => o.vj && o.mi && s.hu >> o.i & 1)) { c.save(); c.globalAlpha = .62; pone(c, s.bd[k], x, y, .56, 0, 1); c.restore(); txt(c, 'lo viste', x, y + 48, 16, VJ, Object.assign({ st: 5 }, T7)); } continue; }
        if (k >= ant) { const j = s.pt - (k - ant) * 9 - lento, a = eo(clamp(j / 14, 0, 1)), u = clamp((j - 10) / 14, 0, 1); if (j > 0) pone(c, s.bd[k], lerp(640, x, a), lerp(320, y, a), .69, (1 - a) * 2, u); continue; } const g = w && w.includes(s.bd[k]); pone(c, s.bd[k], x, y - (g ? 9 : 0), .69, 0, 1, { g, d: w && !g });
      }
      if (this.noHud) return; if (!['muestra', 'roba', 'reparte'].includes(s.ph)) { const v = V.juegan(s).length, i = this.quien(s), my = s.ph === 'apuesta' && i >= 0 && s.tu === i, a = (my ? (this.me < 0 ? `Le toca a ${this.F[i].name}` : 'TE TOCA') + ' · ' : '') + `Va por ${pin(s.cur)}` + (v > 1 ? ` · Siguen ${v}` : '') + (my && !s.nt ? ` · ${Math.ceil(s.tt / 60)} s` : ''); txt(c, a, 640, 551, my ? 27 : 25, my ? this.cols[i] : '#fff', Object.assign({ st: 7 }, T7)); }
    },
    caja(c, s) {
      const me = this.me, el = s.ph === 'elige', cj = s.ph === 'caja', p = cj ? s.p[s.q[s.qi]] : me >= 0 && s.q.includes(me) ? s.p[me] : null, a = cj ? s.pt - V.TA : -99, ent = el ? eo(clamp(s.pt / 14, 0, 1)) : 1, W = 668, H = 196, y0 = PY - 82 + (1 - ent) * 60; c.save(); c.globalAlpha = ent;
      c.fillStyle = 'rgba(4,2,10,.4)'; c.beginPath(); c.roundRect(640 - W / 2 + 4, y0 + 10, W, H, 20); c.fill(); c.beginPath(); c.roundRect(640 - W / 2, y0, W, H, 20); st(c, 9); const g = c.createLinearGradient(0, y0, 0, y0 + H); g.addColorStop(0, '#b0402e'); g.addColorStop(1, '#7a2020'); c.fillStyle = g; c.fill(); c.beginPath(); c.roundRect(640 - W / 2 + 9, y0 + 9, W - 18, H - 18, 13); st(c, 3, 'rgba(255,210,58,.65)');
      const tx = this.noHud ? 'LA CAJA DE LAS PIÑAS' : cj ? `${this.nm(p.i)}: ${V.total(p) || 'ninguna'} de 6 puertas ${V.total(p) < 2 ? 'tiene' : 'tienen'} una piña${p.ov ? ' (¡le metieron dos!)' : p.oc ? ' (¡había sacado dos!)' : ''}` : !p ? (me >= 0 && s.gn.includes(me) ? 'Zafaste: mirá cómo la ligan los demás' : 'Cada uno elige su puerta') : p.pk ? 'Elegiste. Faltan los demás…' : `Elegí una puerta: ${V.total(p) || 'ninguna'} de 6 ${V.total(p) < 2 ? 'tiene' : 'tienen'} una piña${p.ov ? ' (¡te metieron dos!)' : ''}`; txt(c, tx, 640, y0 + 33, 27, '#ffe9a8', Object.assign({ st: 7, mw: W - 50 }, T7));
      for (let k = 1; k < 7; k++) {
        const x = PX(k), y = y0 + 118, el1 = p && p.pk === k, tt = cj && el1 && a < 0 ? Math.sin(s.f * 1.7) * 3 : 0, ab = cj && (el1 ? a >= 0 : a >= 38), ti = p && p.bx >> (k - 1) & 1, hov = p && el && !p.pk && (p.sel === k), u = !ab ? 0 : el1 ? 1 : eo(clamp((a - 38) / 10, 0, 1)); c.save(); c.translate(x + tt, y); if (cj && !el1) c.globalAlpha *= .75;
        if (hov || (p && el1)) { c.beginPath(); c.roundRect(-53, -53, 106, 106, 17); c.fillStyle = el1 && cj ? this.cols[p.i] || '#fff' : '#fff'; c.fill(); } c.beginPath(); c.roundRect(-46, -46, 92, 92, 12); c.fillStyle = '#180c14'; c.fill(); st(c, 6);
        if (ab) { if (ti) { if (!el1 || a > 30) gu(c, 0, 2, 74); } else if (el1) drawItem(c, ['empanada', 'mate', 'pizza', 'birra', 'nota', 'playera'][k - 1], 26, Math.sin(s.f * .1) * .15); }
        if (u < 1) { c.save(); c.translate(-46, 0); c.scale(Math.max(.02, 1 - u), 1); const G = c.createLinearGradient(0, -46, 0, 46); G.addColorStop(0, '#e0a24a'); G.addColorStop(1, '#a8682a'); c.beginPath(); c.roundRect(0, -46, 92, 92, 12); c.fillStyle = G; c.fill(); st(c, 5); c.strokeStyle = 'rgba(90,44,14,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(6, -16); c.lineTo(86, -16); c.moveTo(6, 16); c.lineTo(86, 16); c.stroke(); txt(c, k + '', 44, 1, 50, '#fff', { st: 11 }); c.beginPath(); c.arc(78, 0, 5, 0, TAU); c.fillStyle = '#ffd23a'; c.fill(); st(c, 3); c.restore(); } c.restore();
        if (el && me < 0 && !this.noHud) s.q.filter(i => s.hu >> i & 1 && s.p[i].sel === k).forEach((i, j) => { const q = s.p[i]; c.beginPath(); c.roundRect(x - 40 + j * 27, y - 62, 26, 24, 6); st(c, 4); c.fillStyle = this.cols[i]; c.fill(); txt(c, q.pk ? '✓' : (this.tags[i] || '').replace('J', ''), x - 27 + j * 27, y - 49, 17, INK, { st: 0 }); });
      }
      c.restore();
    },
    /* la piña con resorte: a la cara del otro, o a la pantalla si te toca a vos */
    golpe(c, s, p) {
      const a = s.pt - V.TA; if (a < 0 || this.noHud && p.i === this.me) return; if (p.res === 1) { if (a < 60) { c.globalAlpha = clamp((60 - a) / 12, 0, 1); const [x, y] = p.i === this.me ? [640, 330] : this.hd[p.i]; txt(c, '¡ZAFÓ!'.replace('ZAFÓ', p.i === this.me ? 'ZAFASTE' : 'ZAFÓ'), x, y - 66 - a * .3, p.i === this.me ? 74 : 40, '#7df09a', { st: 14, sc: a < 8 ? 1.5 - a * .06 : 1 }); c.globalAlpha = 1; } return; }
      if (a > 30) return; const x0 = PX(p.pk), y0 = PY + 36, k = a < 6 ? eo((a + 1) / 6) : a < 13 ? 1 : 1 - eio((a - 13) / 17), yo = p.i === this.me, [hx, hy] = yo ? [640, 330] : this.hd[p.i], x = lerp(x0, hx, k), y = lerp(y0, hy, k), an = Math.atan2(hy - y0, hx - x0) + Math.PI / 2, D = Math.hypot(x - x0, y - y0), n = 13; c.save(); c.translate(x0, y0); c.rotate(an - Math.PI / 2); for (const [w, cl] of [[13, INK], [7, '#d7dde8']]) { c.beginPath(); c.moveTo(0, 0); for (let i = 1; i < n; i++) c.lineTo(D * i / n, i % 2 ? 15 : -15); c.lineTo(D, 0); st(c, w, cl); } c.restore(); gu(c, x, y, yo ? 90 + k * 760 : 90 + 60 * k, an);
    },
    /* nombre, vidas, y lo que acaba de decir */
    placa(c, s, p, q) {
      const i = p.i, W = q.m > 5 ? 142 : 176, x = clamp(q.x, W / 2 + 6, VW - W / 2 - 6), y = Math.max(34, q.e - 214 * q.z - 24), tn = s.tu === i || (s.ph === 'caja' && s.q[s.qi] === i), col = this.cols[i] || '#fff', dt = s.f - p.lt; c.save(); if (p.out || p.ido && s.ph === 'apuesta') c.globalAlpha = p.out ? .45 : .72;
      c.beginPath(); c.roundRect(x - W / 2, y - 23, W, 46, 12); c.fillStyle = tn ? '#fff' : 'rgba(14,10,24,.88)'; c.fill(); st(c, 4, tn ? col : INK); const nm = (this.tags[i] && this.tags[i][0] === 'J' ? this.tags[i] + ' ' : '') + this.F[i].name; txt(c, nm, x - W / 2 + 12, y + 1, 19, tn ? INK : col, { al: 'left', st: 0, mw: W - 24 - (s.tr ? 0 : s.li * 23) }); if (!s.tr) { if (p.out) txt(c, 'AFUERA', x + W / 2 - 10, y + 1, 18, '#ff8a8a', Object.assign({ al: 'right', st: 0 }, T7)); else for (let k = 0; k < s.li; k++) cora(c, x + W / 2 - 17 - k * 22, y, 19, k < p.hp); }
      if (s.tu === i && !s.nt) { const f = s.tt / V.TT; c.beginPath(); c.roundRect(x - W / 2 + 6, y + 27, (W - 12) * f, 7, 3); c.fillStyle = f < .25 ? '#ff4a3a' : '#7df09a'; c.fill(); } c.restore();
      const ac = this.me >= 0 ? s.p[this.me] : null; if (p.sn > 0) { const b = dnd(q), puedo = this.me < 0 ? s.hu > 0 : !ac.out && !ac.de, hv = performance.now() - Ptr.t < 2500 && en(b, Ptr.x, Ptr.y); if (puedo) { boton(c, b.x, b.y, b.w, b.h, '¡TRAMPA!', { col: Math.sin(this.t * .25) > 0 ? '#e0302a' : '#ff5a3a', z: 22, on: hv }); if (this.me >= 0) txt(c, 'F', b.x + b.w - 8, b.y + 2, 18, '#ffd23a', { st: 6 }); } else txt(c, '¿En qué anda?', x, b.y + 20, 20, '#fff', Object.assign({ st: 6 }, T7)); c.beginPath(); c.roundRect(b.x, b.y + b.h + 7, b.w * p.sn / V.SN, 6, 3); c.fillStyle = '#ffd23a'; c.fill(); }
      if (p.ca) this.globo(c, V.FR[p.ca][p.cf], x + (q.x > TX + 5 ? -1 : 1) * 36, y + 66, q.x > TX + 5 ? -1 : 1, clamp((150 - p.ct) / 7, 0, 1), q); else if (p.la && dt < 110 && ['apuesta', 'junta', 'mesa', 'roba'].includes(s.ph)) { const B2 = [0, ['ME VOY', '#c9ced6'], ['PASO', '#fff'], ['VOY', '#8fdcff'], [`SUBO A ${p.pu}`, '#ffd23a'], ['¡A TODO!', '#ff8a5a'], ['¡AFUERA!', '#ff7ad0']][p.la]; if (!p.sn) txt(c, B2[0], x, q.e - 20 * q.z, q.m > 5 ? 23 : 30, B2[1], { st: 8, sc: dt < 8 ? 1.6 - dt * .075 : 1 }); }
    },
    globo(c, tx, x, y, d, k, q) { c.save(); c.font = `700 23px ${TXT}`; const w = c.measureText(tx).width + 30, X = clamp(x + d * (w / 2 + 14 * q.z), w / 2 + 8, VW - w / 2 - 8); c.translate(X, y); c.scale(k, k); c.beginPath(); c.roundRect(-w / 2, -21, w, 42, 15); c.moveTo(-d * (w / 2 - 4), -6); c.lineTo(-d * (w / 2 + 15), 8); c.lineTo(-d * (w / 2 - 4), 10); st(c, 8); c.fillStyle = '#fff'; c.fill(); txt(c, tx, 0, 1, 23, INK, Object.assign({ st: 0 }, T7)); c.restore(); },

    /* tus cartas, tus vidas y tus caras */
    mio(c, s) {
      const p = s.p[this.me], t = this.t; if (p.out && !(s.ph === 'caja' && s.q[s.qi] === p.i)) { txt(c, 'Quedaste afuera', 24, 640, 32, '#fff', { al: 'left', st: 9 }); txt(c, 'Mirá cómo se mienten los demás', 24, 674, 22, '#ffd9a0', Object.assign({ al: 'left', st: 6 }, T7)); return; } if (!s.hn) return;
      const bx = ['elige', 'lista', 'caja', 'sigue'].includes(s.ph), up = s.tu === p.i ? Math.sin(t * .08) * 3 - 4 : 0, w = s.ph === 'muestra' && s.pt > 70 && s.gn.includes(p.i) ? V.mejores(p.c.concat(s.bd)) : null, per = s.ph === 'muestra' && s.pt > 70 && !w;
      if (p.c.length && !bx) p.c.forEach((k, j) => { const a = s.ph === 'reparte' ? eo(clamp((s.pt - 10 - j * 8) / 20, 0, 1)) : 1, u = s.ph === 'reparte' ? clamp((s.pt - 34 - j * 6) / 14, 0, 1) : 1, x = lerp(640, 94 + j * 116, a), y = lerp(440, 612 + up, a); pone(c, k, x, y, .98, (j ? .05 : -.06) + (1 - a) * 3, u, { d: p.ido || per, g: w && w.includes(k) }); });
      const v = p.c.concat(s.bd.slice(0, s.nb)); if (!bx && p.c.length && s.ph !== 'reparte') { txt(c, p.ido ? 'Te fuiste' : V.nombre(V.vale(v)), s.ph === 'muestra' && s.n > 6 ? 420 : 152, s.ph === 'muestra' && s.n > 6 ? 650 : 510 + up, 25, p.ido ? '#c9ced6' : '#fff', Object.assign({ st: 7, mw: 280 }, T7)); if (this.train && this.ch !== null && !p.ido) txt(c, `Chance de ganar: ${Math.round(this.ch * 100)} %`, 152, 480 + up, 23, this.ch > .5 ? '#7df09a' : this.ch > .3 ? '#ffd23a' : '#ff9a8a', Object.assign({ st: 6 }, T7)); }
      const X = bx ? 44 : 340, Y = bx ? 612 : 562; if (!s.tr) for (let k = 0; k < s.li; k++) cora(c, X - 2 + k * 29, Y, 26, k < p.hp); if (p.pu && s.ph !== 'sigue') fila(c, X + 2.5 * 27 - 5, Y + 42, 27, bx ? V.total(p) : clamp(p.pu + p.mu + p.oc, 0, V.TOPE), 'rgba(4,20,14,.6)'); this.manga(c, s, p, bx); if (bx && s.gn.includes(p.i)) txt(c, 'Ganaste la mano', 28, Y - 40, 24, '#7df09a', Object.assign({ al: 'left', st: 6 }, T7));
      if (p.ca) this.globo(c, V.FR[p.ca][p.cf], 300, 514, 1, clamp((150 - p.ct) / 7, 0, 1), { z: .5 });
      const hz = (x, y, r) => Math.hypot(Ptr.x - x, Ptr.y - y) < r; CARAS.forEach((b, k) => { const F = this.F[this.me], off = p.ct > 0; c.save(); if (off) c.globalAlpha = .4; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fillStyle = hz(b.x, b.y, b.r) && !off ? '#fff' : F.color; c.fill(); st(c, 5); c.save(); c.beginPath(); c.arc(b.x, b.y, b.r - 2, 0, TAU); c.clip(); c.translate(b.x - 1, b.y + 6); c.scale(.56, .56); drawHead(c, F, ['w', 'd', 'b'][k], 60, -1); c.restore(); txt(c, ['Agrandarme', 'Llorar', 'Apurar'][k], b.x, b.y + b.r + 12, 17, '#fff', Object.assign({ st: 5 }, T7)); c.restore(); });
      if (!bx) boton(c, GUIA.x, GUIA.y, GUIA.w, GUIA.h, '¿Qué gana?', { col: '#2f4a78', z: 16 });
    },
    /* tu trampa de esta mano: hacerla, amagar, o qué quedó */
    manga(c, s, p, bx) {
      if (bx || !p.tk || p.ido || !['reparte', 'apuesta', 'junta', 'mesa'].includes(s.ph)) return; const mx = s.mo === 3 ? 2 : 1, B1 = TRB, B2 = AMB, W = B2.x + B2.w - B1.x, hv = b => performance.now() - Ptr.t < 2500 && en(b, Ptr.x, Ptr.y);
      if (p.sn > 0 || p.us >= mx) { c.beginPath(); c.roundRect(B1.x, B1.y, W, B1.h, 12); c.fillStyle = 'rgba(14,10,24,.86)'; c.fill(); st(c, 3, VJ); const y = B1.y + B1.h / 2; txt(c, p.sk ? V.TR[p.sk].y.replace('{n}', this.F[p.sj].name) : 'Amagaste', B1.x + W / 2, y - (p.sn > 0 ? 10 : -1), 21, '#fff', Object.assign({ st: 0, mw: W - 20 }, T7)); if (p.sn > 0) { txt(c, 'Disimulá: todavía te pueden denunciar', B1.x + W / 2, y + 12, 17, VJ, Object.assign({ st: 0, mw: W - 20 }, T7)); c.beginPath(); c.roundRect(B1.x, B1.y + B1.h + 3, W * p.sn / V.SN, 5, 3); c.fillStyle = '#ffd23a'; c.fill(); } return; }
      const no = s.ph !== 'apuesta', T = V.TR[p.tk]; boton(c, B1.x, B1.y, B1.w, B1.h, T.n + ' (E)', { col: '#b0308a', z: 20, dis: no, on: !no && hv(B1), sub: T.t.replace('{n}', this.lad(s, p.i)) }); boton(c, B2.x, B2.y, B2.w, B2.h, 'Amagar (R)', { col: '#4a5478', z: 17, dis: no, on: !no && hv(B2), sub: 'No hacés nada' });
    },
    /* botones de abajo */
    barra(c, s) {
      const i = this.quien(s); if (i < 0) { if (this.me < 0 && s.hu && ['apuesta', 'junta', 'mesa'].includes(s.ph)) txt(c, 'Para mirar tus cartas, mantené apretado cubrirse. ¡Que los demás no miren!', 640, 690, 23, '#fff', Object.assign({ st: 6 }, T7)); return; } const p = s.p[i], mu = this.me >= 0 || (App.run && App.run.seats[i].dev === 'k0'), hv = (x, y, w, h) => mu && performance.now() - Ptr.t < 2500 && Ptr.x > x && Ptr.x < x + w && Ptr.y > y && Ptr.y < y + h;
      if (s.ph === 'roba' && s.gn[0] === i && !p.sh) { boton(c, MOS.x, MOS.y, MOS.w, MOS.h, 'MOSTRAR MIS CARTAS', { col: '#c9408a', z: 24, sub: 'Para que vean si era verso', on: hv(MOS.x, MOS.y, MOS.w, MOS.h) }); return; }
      if (p.out) return; if (s.ph !== 'apuesta') return; if (s.tu !== i) { if (this.me >= 0 && s.tu >= 0) txt(c, `Juega ${this.F[s.tu].name}…`, 780, 672, 27, 'rgba(255,255,255,.85)', Object.assign({ st: 7 }, T7)); return; }
      const f = s.cur > p.pu;
      for (let k = 1; k < 8; k++) { const b = BOT[k], di = !V.puede(s, i, k), on = !di && (hv(b.x, BY, b.w, BH) || (p.sel === k && performance.now() - Ptr.t > 1500)); boton(c, b.x, BY, b.w, BH, k === 1 ? 'ME VOY' : k === 2 ? (f ? 'VOY' : 'PASO') : k - 1 + '', { col: k === 1 ? '#6a6f80' : k === 2 ? '#2f9f5e' : ['', '', '', '#f2b01e', '#ef9422', '#ec7426', '#e8542a', '#e0302a'][k], on, dis: di, z: k > 2 ? 36 : 28, sub: k === 1 ? `Quedo en ${p.pu}` : k === 2 ? (f ? `Pongo ${pin(s.cur)}` : `Sigo con ${p.pu}`) : '' }); }
      txt(c, 'SUBO', 774, BY + 24, 24, '#ffd23a', { st: 7 }); txt(c, 'a', 774, BY + 50, 22, '#ffd23a', Object.assign({ st: 6 }, T7));
    },
    /* qué le gana a qué */
    tabla(c, s) {
      const E = [[8, [48, 44, 40, 36, 32]], [7, [29, 28, 30, 31, 9]], [6, [45, 44, 46, 13, 12]], [5, [51, 39, 27, 15, 7]], [4, [32, 29, 26, 21, 16]], [3, [41, 40, 42, 25, 4]], [2, [49, 48, 33, 32, 15]], [1, [37, 36, 46, 21, 8]], [0, [50, 41, 28, 15, 4]]], p = s.p[this.me], act = p && p.c.length && !p.out ? V.tipo(V.vale(p.c.concat(s.bd.slice(0, s.nb)))) : -1; c.fillStyle = 'rgba(6,4,16,.8)'; c.fillRect(0, 0, VW, VH); c.beginPath(); c.roundRect(300, 14, 680, 692, 20); c.fillStyle = '#141a30'; c.fill(); st(c, 5, '#fff'); txt(c, 'Qué le gana a qué', 640, 48, 34, '#ffd23a', { st: 0 });
      E.forEach(([k, L], j) => { const y = 106 + j * 65; if (k === act) { c.beginPath(); c.roundRect(316, y - 31, 648, 62, 12); c.fillStyle = 'rgba(255,210,58,.24)'; c.fill(); st(c, 3, '#ffd23a'); } txt(c, 9 - k + '', 344, y, 26, '#8fa3c8', { st: 0 }); txt(c, V.MANOS[k], 376, y - (k === act ? 10 : 0), 29, '#fff', Object.assign({ al: 'left', st: 0 }, T7)); if (k === act) txt(c, 'Lo que tenés ahora', 376, y + 16, 19, '#ffd23a', Object.assign({ al: 'left', st: 0 }, T7)); const m = [5, 4, 5, 5, 5, 3, 4, 2, 1][j]; L.forEach((q, i) => pone(c, q, 690 + i * 58, y, .33, 0, 1, { m: 1, d: i >= m })); }); txt(c, 'Tocá para cerrar', 640, 690, 20, '#9fb0d0', Object.assign({ st: 0 }, T7));
    }
  });
})();
