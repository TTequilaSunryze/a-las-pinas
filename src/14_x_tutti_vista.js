/* ===== TUTTI FRUTTI: DIBUJO Y TECLADO =====
   La hoja sobre el mantel, la votación con una tarjeta por persona y la tabla de la ronda. Se escribe en un casillero invisible del
   navegador (así andan los acentos y el borrar) y de ahí la lapicera del motor manda letra por letra. El motor está en 14_x_tutti.js. */
const VTutti = (() => {
  const K = Tutti, mk = (w, h) => { const q = document.createElement('canvas'); q.width = w; q.height = h; return q; }, T7 = { f: TXT, w: 700 }, AZ = '#2338a8', RJ = '#d8283a', VD = '#1f9a55';
  const CC = ['#e5352b', '#2a9d5c', '#f08a24', '#2f7fd6', '#8a4fd0', '#d8408c', '#1fa3a3', '#c9731f', '#a8341f', '#5a6b8c', '#c2203a', '#b0628a', '#6b7a2f', '#3a6ea5'];
  const caja = (c, x, y, w, h, r, f, b, lw) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); if (b) { c.strokeStyle = b; c.lineWidth = lw || 4; c.lineJoin = 'round'; c.stroke(); } }, eo = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3), en = (b, x, y) => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3];
  const ent = (c, s, x, y, z, col, mw, o) => { let k = z; c.font = `700 ${k}px ${TXT}`; const m = c.measureText(s).width; if (m > mw) k = Math.max(12, z * mw / m); txt(c, s, x, y, k, col, Object.assign({ f: TXT, w: 700, st: 0, mw }, o)); return Math.min(m, mw); };

  /* ---------- el mantel de la abuela ---------- */
  let BG = null, HJ = {};
  function bg() {
    if (BG) return BG; BG = mk(VW, VH); const c = BG.getContext('2d'), R = rnd(771); c.fillStyle = '#f3e7d2'; c.fillRect(0, 0, VW, VH); const q = 64; c.fillStyle = 'rgba(196,40,52,.42)'; for (let x = 0; x < VW; x += q * 2) c.fillRect(x, 0, q, VH); for (let y = 0; y < VH; y += q * 2) c.fillRect(0, y, VW, q);
    c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1; for (let i = -VH; i < VW; i += 7) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + VH, VH); c.stroke(); }
    /* migas, galletitas y lápices */
    for (let i = 0; i < 46; i++) { c.fillStyle = ['#b9792f', '#d79b4a', '#8a5a24'][i % 3]; c.beginPath(); c.arc(R() * VW, 90 + R() * 620, 1.5 + R() * 2.6, 0, TAU); c.fill(); }
    const gal = (x, y, r, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(40,10,10,.28)'; c.beginPath(); c.arc(4, 7, r, 0, TAU); c.fill(); c.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * TAU, q2 = r * (1 + .05 * Math.cos(t * 12)); c.lineTo(Math.cos(t) * q2, Math.sin(t) * q2); } c.closePath(); c.fillStyle = '#e2a655'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.arc(0, 0, r * .42, 0, TAU); c.fillStyle = '#c2203a'; c.fill(); c.lineWidth = 3; c.stroke(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-r * .14, -r * .16, r * .13, r * .07, -.6, 0, TAU); c.fill(); c.restore(); };
    gal(62, 660, 38, .3); gal(134, 688, 34, 1); gal(1238, 610, 32, 2); const lap = (x, y, a, col) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(40,10,10,.25)'; c.fillRect(-72, 8, 160, 14); c.beginPath(); c.moveTo(-76, -8); c.lineTo(66, -8); c.lineTo(94, 0); c.lineTo(66, 8); c.lineTo(-76, 8); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(66, -8); c.lineTo(94, 0); c.lineTo(66, 8); c.closePath(); c.fillStyle = '#f2d3a0'; c.fill(); c.stroke(); c.fillStyle = '#ff9ab0'; c.fillRect(-76, -7, 14, 14); c.strokeRect(-76, -7, 14, 14); c.restore(); };
    lap(1150, 560, -.5, '#ffd23a'); lap(1190, 668, .25, '#2f7fd6'); const v = c.createRadialGradient(640, 340, 260, 640, 380, 860); v.addColorStop(0, 'rgba(40,8,20,0)'); v.addColorStop(1, 'rgba(40,8,24,.62)'); c.fillStyle = v; c.fillRect(0, 0, VW, VH); return BG;
  }
  /* la hoja cuadriculada, con agujeritos */
  function hoja(w, h) {
    const k = w + 'x' + h; if (HJ[k]) return HJ[k]; const q = HJ[k] = mk(w + 24, h + 28), c = q.getContext('2d'); c.translate(8, 6); c.fillStyle = 'rgba(40,8,16,.34)'; c.fillRect(8, 12, w, h); c.fillStyle = '#fffdf3'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(70,130,210,.2)'; c.lineWidth = 1; c.beginPath(); for (let x = 20.5; x < w; x += 20) { c.moveTo(x, 0); c.lineTo(x, h); } for (let y = 20.5; y < h; y += 20) { c.moveTo(0, y); c.lineTo(w, y); } c.stroke();
    c.lineWidth = 4; c.strokeStyle = INK; c.strokeRect(0, 0, w, h); return q;
  }
  const pon = (c, x, y, w, h) => c.drawImage(hoja(w, h), x - 8, y - 6);
  function boton(c, b, s, col, on, sub) { const [x, y, w, h] = b; c.save(); if (!on) c.globalAlpha *= .5; caja(c, x, y + 6, w, h, 18, INK); caja(c, x, y, w, h, 18, col, INK, 5); caja(c, x + 8, y + 6, w - 16, h * .3, 10, 'rgba(255,255,255,.24)'); txt(c, s, x + w / 2, y + h / 2 + (sub ? -7 : 2), Math.min(34, h * .5), '#fff', { st: 8, mw: w - 24 }); if (sub) txt(c, sub, x + w / 2, y + h - 13, 17, '#fff', Object.assign({}, T7, { st: 4 })); c.restore(); }

  /* ---------- medidas ---------- */
  const HX = 296, HY = 92, HW = 716, HH = 586, BB = [1050, 196, 194, 194], BL = [500, 636, 280, 62], fil = s => (HH - 26) / s.nc;
  const grilla = n => { const cols = n < 5 ? n : Math.ceil(n / 2), rows = n < 5 ? 1 : 2, w = Math.min(n < 3 ? 380 : 300, (1216 - (cols - 1) * 14) / cols), h = rows > 1 ? 214 : 330, L = []; for (let i = 0; i < n; i++) { const r = i / cols | 0, m = r ? n - cols : cols, k = i - r * cols; L.push([640 - (m * w + (m - 1) * 14) / 2 + k * (w + 14), (rows > 1 ? 172 : 206) + r * (h + 16), w, h]); } return L; };

  /* ---------- el casillero invisible ---------- */
  let INP = null; const W = { r: -1, w: [], a: 0, P: null, q: [], k: '', no: 0, sn: 0, li: 0, ok: 0 };
  const mira = () => App.scr === 'fight' && App.run && App.run.game === 'tutti' && !App.paused && VTutti.eye >= 0 && App.mode !== 'demo';
  function inp() {
    if (INP) return INP; INP = document.createElement('input'); INP.id = 'iTutti'; INP.type = 'text'; INP.maxLength = K.MAX + 4; INP.autocomplete = 'off'; INP.spellcheck = false; INP.setAttribute('aria-label', 'Tutti Frutti: escribí la palabra'); document.getElementById('game').append(INP);
    INP.addEventListener('input', e => { const s = App.s; if (e.isComposing || !s || s.ph !== 'escribe') return; const p = INP.selectionStart, v = K.limpia(INP.value), d = INP.value.length - v.length; if (INP.value !== v) { INP.value = v; const z = Math.max(0, p - Math.max(0, d)); INP.setSelectionRange(z, z); } if (W.w[W.a] !== v) { W.w[W.a] = v; Snd.play('toc'); } });
    INP.addEventListener('compositionend', () => INP.dispatchEvent(new Event('input')));
    INP.addEventListener('keydown', e => {
      const s = App.s; if (!mira() || !s) { INP.blur(); return; } if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) esc(); return; } if (e.isComposing) return;
      if (s.ph === 'escribe') { const d = e.key === 'Tab' ? (e.shiftKey ? -1 : 1) : e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (e.key === 'Enter') { e.preventDefault(); if (e.repeat) return; if (VTutti.lista(s)) VTutti.basta(s); else { const j = s.cs.findIndex((_, k) => !K.va(W.w[(W.a + 1 + k) % s.nc], s.L)); VTutti.va(s, j < 0 ? W.a + 1 : (W.a + 1 + j) % s.nc); } } else if (d) { e.preventDefault(); VTutti.va(s, W.a + d); } }
      else if (s.ph === 'voto' || s.ph === 'tabla') { if (e.key === 'Tab') return; e.preventDefault(); if (e.repeat) return; if (e.key === 'Enter' || e.key === ' ') VTutti.listo(s); else if (s.ph === 'voto' && e.key >= '1' && e.key <= '8') VTutti.vota(s, +e.key - 1); } else if (e.key === 'Enter') e.preventDefault();
    }); return INP;
  }

  return Object.assign(Object.create(View), {
    tags: [], cols: [], me: -1, eye: -1, bg, W, H: { caja, ent, boton, grilla, eo, en },
    olvida() { BG = null; HJ = {}; },
    reset(F, stage) { View.reset.call(this, F, stage); this.cam = { x: 640, y: 0, z: 1 }; W.r = -1; W.w = []; W.a = 0; W.P = null; W.q = []; W.k = ''; W.no = W.sn = 0; W.li = W.ok = 0; this.conf = []; this.b0 = 0; this.vs = F.map(() => 0); this.eye = App.mode === 'demo' || !App.run || App.run.game !== 'tutti' ? -1 : this.me >= 0 ? this.me : App.run.seats.findIndex(q => q.k === 'dev'); if (INP) INP.value = ''; },
    suelta() { if (INP && document.activeElement === INP) INP.blur(); },
    nm(i) { return this.eye === i ? 'VOS' : this.F[i].name; },
    /* ---------- lo que hace uno ---------- */
    lista(s) { return s.cs.every((_, c) => K.va(W.w[c] || '', s.L)); },
    va(s, a) { W.a = (a + s.nc) % s.nc; const I = inp(); I.value = W.w[W.a] || ''; I.setSelectionRange(I.value.length, I.value.length); Snd.play('ui'); },
    basta(s) { if (s.bs < 0 && !W.li && this.lista(s)) { W.li = 1; W.q.push(K.BASTA); } },
    listo(s) { if (!W.li && !(s.ph === 'voto' && !K.debe(s, this.eye))) { W.li = 1; Snd.play('ui'); } },
    puede(s, j) { return j < s.n && j !== this.eye && K.va(s.p[j].w[s.c], s.L) && K.juez(s, j).some(q => q.i === this.eye); },
    vota(s, j) { if (s.ph !== 'voto' || W.li || !this.puede(s, j)) return; W.no ^= 1 << j; Snd.play(W.no >> j & 1 ? 'bad' : 'ok'); },
    clic(x, y, s) {
      if (s.ph === 'escribe') { if (x > HX && x < HX + HW && y > HY + 13 && y < HY + 13 + fil(s) * s.nc) this.va(s, clamp((y - HY - 13) / fil(s) | 0, 0, s.nc - 1)); else if (Math.hypot(x - BB[0] - 97, y - BB[1] - 97) < 104) { if (this.lista(s)) this.basta(s); else { this.nega = 24; Snd.play('bad'); } } }
      else if (s.ph === 'voto') { if (en(BL, x, y)) { this.listo(s); return; } const j = grilla(s.n).findIndex(b => en(b, x, y)); if (j >= 0) this.vota(s, j); } else if (s.ph === 'tabla' && en(BL, x, y)) this.listo(s);
    },
    /* la orden de este cuadro */
    lee(i, s) {
      if (Ptr.tap & 1) this.clic(Ptr.x, Ptr.y, s); Ptr.tap = 0; const I = inp(); if (mira() && document.activeElement !== I) I.focus({ preventScroll: true });
      if (W.r !== s.r) { const tg = W.P ? W.P.tg : 0; W.r = s.r; W.w = s.p[i].w.slice(); W.P = K.pluma(W.w); W.P.tg = tg; W.a = 0; W.q = []; W.li = 0; W.k = ''; I.value = W.w[0] || ''; }
      if (s.ph === 'escribe' || s.ph === 'cierra') { const v = K.escribe(W.P, W.w); if (v) { W.qt = 0; return v; } if (W.q.length) return K.orden1(W.P, W.q.shift(), 0); if (++W.qt > 90) { W.qt = 0; if (s.p[i].w.some((w, c) => w !== W.P.w[c])) W.P.w = s.p[i].w.slice(); if (W.li && s.bs < 0) W.li = 0; } return 0; }
      const k = s.r + s.ph + s.c; if (W.k !== k) { W.k = k; W.no = W.sn = 0; W.li = W.ok = 0; } if (s.ph !== 'voto' && s.ph !== 'tabla') return 0;
      if (W.no !== W.sn) for (let j = 0; j < s.n; j++) if ((W.no ^ W.sn) >> j & 1) { W.sn ^= 1 << j; return K.orden1(W.P, W.no >> j & 1 ? K.NOVA : K.VALE, j); } if (W.li && !W.ok) { W.ok = 1; return K.orden1(W.P, K.LISTO, 0); } return 0;
    },

    event(e, s, quiet) {
      const S = quiet ? () => { } : (k, p) => Snd.play(k, p);
      switch (e.k) {
        case 'uletra': S('redoble'); this.ann = null; break; case 'uya': S('bell'); this.announce(`¡CON LA ${K.LET[e.l]}!`, '#ffd23a', 50); break;
        case 'ubasta': S('bocina'); this.shk = 12; this.announce(e.i === this.eye ? '¡CANTASTE BASTA!' : `¡BASTA DE ${this.F[e.i].name}!`, '#ff6a4a', e.i === this.eye ? 80 : 38, e.i === this.eye ? 'A los demás les quedan cinco segundos' : ''); break;
        case 'utic': S('beep'); break; case 'ucierra': S('whistle'); this.announce('¡MANOS ARRIBA!', '#fff', 46); break; case 'uvoto': S('carta'); this.ann = null; break; case 'ulisto': S('ui'); break;
        case 'ures': { const m = this.eye >= 0 ? s.p[this.eye].pt[e.c] : 0; S(e.m === this.eye && e.m >= 0 ? 'bad' : m > 10 ? 'cheer' : e.n ? 'pone' : 'toc'); if (!quiet) grilla(s.n).forEach((b, i) => { if (s.p[i].pt[e.c] === 20) this.spark(b[0] + b[2] / 2, b[1] + b[3] / 2, 26, '#ffd23a', 11, 7); }); break; }
        case 'utabla': S('ok'); break; case 'udesempate': this.announce('¡EMPATE!', '#ffd23a', 90, 'Una letra más y se define'); S('bell'); break;
        case 'over': S('ko'); this.announce(s.p.find(p => p.te === e.w).i === this.eye ? '¡GANASTE!' : `¡GANÓ ${this.F[s.p.findIndex(p => p.te === e.w)].name}!`, '#ffd23a', 130); for (let k = 0; k < 90; k++) this.conf.push({ x: Math.random() * VW, y: -20 - Math.random() * 500, v: 2 + Math.random() * 3, a: Math.random() * 6, c: SC[k % 8] }); break;
      }
    },
    tick(s) {
      this.t++; if (this.shk > .3) this.shk *= .87; else this.shk = 0; if (this.nega > 0) this.nega--; if (this.ann && ++this.ann.t > this.ann.dur) this.ann = null; s.p.forEach((p, i) => { const d = p.sc - this.vs[i]; if (d) this.vs[i] += Math.sign(d) * Math.min(Math.abs(d), 1); });
      for (const p of this.parts) { p.l--; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .93; } this.parts = this.parts.filter(p => p.l > 0); for (const q of this.conf) { q.y += q.v; q.a += .1; } this.conf = this.conf.filter(q => q.y < VH + 20);
    },

    draw(c, s) {
      c.save(); c.translate((Math.random() - .5) * this.shk, (Math.random() - .5) * this.shk); c.drawImage(bg(), 0, 0, VW, VH);
      if (s.ph === 'intro' || s.ph === 'end') this.podio(c, s); else if (s.ph === 'letra' || s.ph === 'escribe' || s.ph === 'cierra') this.hoja(c, s); else if (s.ph === 'tabla') this.tabla(c, s); else this.votos(c, s);
      if (!(this.noHud && s.ph === 'end')) this.arriba(c, s); for (const p of this.parts) this.part(c, p); for (const q of this.conf) { c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.fillStyle = q.c; c.fillRect(-6, -4, 12, 8); c.restore(); } c.restore(); this.annDraw(c);
    },
    cara(c, i, x, y, z, col) { caja(c, x - 3, y - 3, z + 6, z + 6, z * .24, col || INK); c.save(); c.beginPath(); c.roundRect(x, y, z, z, z * .2); c.clip(); c.drawImage(this.pt[i], x, y, z, z); c.restore(); },
    /* arriba, todos: puntos y cuántas llevan escritas */
    arriba(c, s) {
      const n = s.n, w = Math.min(214, (1264 - (n - 1) * 8) / n), x0 = 640 - (n * w + (n - 1) * 8) / 2, esc1 = s.ph === 'escribe' || s.ph === 'cierra', mx = Math.max(1, ...s.p.map(p => p.sc)), pt = this.pt;
      s.p.forEach((p, i) => {
        const x = x0 + i * (w + 8), yo = i === this.eye, col = this.cols[i] || SC[i % 8], sal = s.bs === i && esc1 ? Math.abs(Math.sin(this.t * .2)) * 5 : 0; c.save(); c.translate(0, sal); caja(c, x, 8, w, 60, 14, 'rgba(24,12,30,.9)', yo ? '#fff' : col, yo ? 4 : 3); this.cara(c, i, x + 9, 15, 46, col); const tx = x + 64; ent(c, this.nm(i), tx, 26, 20, yo ? '#fff' : col, w - 72, { al: 'left' }); txt(c, this.vs[i] + '', tx, 50, 24, '#ffd23a', { al: 'left', st: 5 });
        if (p.sc && p.sc === mx) { c.save(); c.translate(x + w - 18, 24); c.fillStyle = '#ffd23a'; c.beginPath(); c.moveTo(-10, 7); c.lineTo(-12, -6); c.lineTo(-5, 0); c.lineTo(0, -9); c.lineTo(5, 0); c.lineTo(12, -6); c.lineTo(10, 7); c.closePath(); c.fill(); c.restore(); }
        if (esc1) { const g = i === this.eye ? W.w : p.w; for (let k = 0; k < s.nc; k++) { const z = Math.min(9, (w - 118) / s.nc); if (z < 3) break; c.fillStyle = K.va(g[k] || '', s.L) ? '#6cf08a' : g[k] ? '#ffb14a' : 'rgba(255,255,255,.22)'; c.beginPath(); c.arc(x + w - 12 - (s.nc - 1 - k) * z * 1.35, 51, z * .5, 0, TAU); c.fill(); } }
        else if ((s.ph === 'voto' && K.debe(s, i) || s.ph === 'tabla') && (p.li || yo && W.li)) txt(c, '✓', x + w - 18, 50, 24, '#6cf08a', { st: 5 }); c.restore();
      });
    },
    /* la hoja de uno, la letra, el reloj y el botón */
    hoja(c, s) {
      const i = this.eye, w = i >= 0 ? W.r === s.r ? W.w : s.p[i].w : s.p[0].w, l = K.LET[s.L], esp = s.ph === 'letra', gira = esp && s.t < 104, h = fil(s), col = '#ffd23a';
      /* la letra */
      const k = esp && !gira ? 1 + .35 * (1 - eo((s.t - 104) / 14)) : 1; c.save(); c.translate(150, 206); c.rotate(-.05); c.scale(k, k); caja(c, -96, -98, 200, 208, 26, 'rgba(40,8,16,.35)'); caja(c, -100, -104, 200, 208, 26, col, INK, 7); caja(c, -86, -90, 172, 180, 18, '#fff6cf'); txt(c, gira ? K.LET[(s.t / 5 | 0) * 7 % K.LET.length] : l, 0, 8, 150, gira ? '#b8ab86' : RJ, { st: 14, stc: INK }); c.restore();
      txt(c, s.nr > 1 || !s.tr ? s.de && s.r === s.nr ? 'DESEMPATE' : `RONDA ${s.r} DE ${s.nr}` : 'PRÁCTICA', 150, 342, 27, '#fff', { st: 8, mw: 250 });
      /* el reloj */
      const q = K.quedan(s), sec = Math.ceil(q / 60), tt = s.bs >= 0 ? K.GR : s.ti, ap = !esp && !s.tr && sec <= 10 || s.bs >= 0; if (s.tr && s.bs < 0) txt(c, 'Sin apuro: no corre el tiempo', 150, 392, 21, '#fff', Object.assign({}, T7, { st: 6 })); else { const p = ap ? 1 + .06 * Math.abs(Math.sin(this.t * .16)) : 1; c.save(); c.translate(150, 446); c.scale(p, p); c.beginPath(); c.arc(0, 0, 66, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 58, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(s.ph === 'cierra' ? 0 : esp ? 1 : q / tt, 0, 1)); c.closePath(); c.fillStyle = ap ? '#ff4a3a' : '#38c172'; c.fill(); c.beginPath(); c.arc(0, 0, 43, 0, TAU); c.fillStyle = '#fffdf3'; c.fill(); txt(c, s.ph === 'cierra' ? '0' : (esp ? s.ti / 60 : sec) + '', 0, 3, 42, ap ? RJ : INK, { st: 0 }); c.restore(); }
      if (i >= 0 && !esp) { const L = [['Enter', 'la que sigue'], ['↑ ↓', 'cambiar de renglón']]; L.forEach(([a, b], j) => { const y = 552 + j * 34; c.font = `700 19px ${TXT}`; const m = c.measureText(a).width + 18; caja(c, 42, y - 14, m, 28, 7, '#fff', INK, 3); txt(c, a, 42 + m / 2, y + 1, 19, INK, Object.assign({}, T7, { st: 0 })); txt(c, b, 52 + m, y + 1, 20, '#fff', Object.assign({}, T7, { al: 'left', st: 6 })); }); }
      /* renglones */
      pon(c, HX, HY, HW, HH); c.strokeStyle = 'rgba(216,40,58,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(HX + 262, HY + 3); c.lineTo(HX + 262, HY + HH - 3); c.stroke();
      s.cs.forEach((ca, j) => {
        const y = HY + 13 + j * h, act = i >= 0 && s.ph === 'escribe' && W.a === j, v = w[j] || '', ok = K.va(v, s.L), z = Math.min(46, h * .5); if (act) { c.fillStyle = 'rgba(255,210,58,.34)'; c.fillRect(HX + 3, y, HW - 6, h); } if (j) { c.strokeStyle = 'rgba(35,56,168,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(HX + 12, y); c.lineTo(HX + HW - 12, y); c.stroke(); }
        const pz = Math.min(50, h * .56); caja(c, HX + 16, y + h / 2 - pz / 2, 232, pz, 12, CC[ca], INK, 4); if (gira) txt(c, '?', HX + 132, y + h / 2 + 2, 26, '#fff', { st: 6 }); else ent(c, K.CAT[ca].n, HX + 132, y + h / 2 + 2, 27, '#fff', 212, { st: 5, stc: 'rgba(20,10,30,.8)' });
        if (esp) return; if (v) ent(c, v, HX + 286, y + h / 2 + 3, z, ok ? AZ : RJ, 370, { al: 'left', rot: 0 }); else if (!act) txt(c, `${l}…`, HX + 286, y + h / 2 + 3, z * .8, 'rgba(35,56,168,.22)', Object.assign({}, T7, { al: 'left', st: 0 })); if (ok) { c.save(); c.translate(HX + HW - 34, y + h / 2); c.strokeStyle = VD; c.lineWidth = 7; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-12, 0); c.lineTo(-3, 10); c.lineTo(13, -11); c.stroke(); c.restore(); } else if (v && v.length > 1) txt(c, `Tiene que empezar con ${l}`, HX + 288, y + h - 11, 17, RJ, Object.assign({}, T7, { al: 'left', st: 0 }));
        if (act && this.t % 50 < 30) { const p = INP && document.activeElement === INP ? INP.selectionStart : v.length; c.font = `700 ${z}px ${TXT}`; const m = c.measureText(v).width, e = m > 370 ? 370 / m : 1, x = HX + 288 + c.measureText(v.slice(0, p)).width * e; c.fillStyle = INK; c.fillRect(x, y + h / 2 - z * .48, 3, z * .96); }
      });
      /* ¡basta! */
      if (i < 0 || esp) return; const L = this.lista(s) && s.bs < 0, x = BB[0] + 97, y = BB[1] + 97, z = L ? 1 + .05 * Math.sin(this.t * .2) : 1; c.save(); c.translate(x + (this.nega ? Math.sin(this.nega * 1.6) * 7 : 0), y); c.scale(z, z); c.beginPath(); c.arc(0, 10, 100, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(0, 0, 96, 0, TAU); c.fillStyle = L ? '#e5352b' : '#8d8794'; c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.ellipse(0, -46, 58, 24, 0, 0, TAU); c.fillStyle = 'rgba(255,255,255,.25)'; c.fill(); txt(c, '¡BASTA!', 0, 4, 38, L ? '#fff' : '#d9d4de', { st: 10 }); c.restore();
      const f = s.cs.filter((_, j) => !K.va(w[j] || '', s.L)).length; txt(c, s.bs >= 0 ? s.bs === i ? 'Lo cantaste vos' : `Cantó ${this.F[s.bs].name}: ¡apurate!` : L ? '¡Enter y cortás!' : f === 1 ? 'Te falta una' : `Te faltan ${f}`, x, y + 134, 25, L ? '#ffd23a' : '#fff', Object.assign({}, T7, { st: 7, mw: 230 }));
    },
    /* votación y resultado de una palabra */
    votos(c, s) {
      const vo = s.ph === 'voto', me = this.eye, ca = s.cs[s.c], l = K.LET[s.L], B = grilla(s.n), ju = vo && me >= 0 && K.debe(s, me); caja(c, 340, 80, 600, 68, 16, CC[ca], INK, 5); ent(c, `${K.CAT[ca].n} CON ${l}`, 640, 108, 38, '#fff', 560, { f: DISP, w: 400, st: 8 });
      s.cs.forEach((_, j) => { c.fillStyle = j < s.c ? '#6cf08a' : j === s.c ? '#fff' : 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(640 + (j - (s.nc - 1) / 2) * 20, 137, j === s.c ? 6 : 4.5, 0, TAU); c.fill(); });
      if (vo) { const k = clamp(1 - s.t / K.tope(s), 0, 1); caja(c, 340, 154, 600, 10, 5, 'rgba(24,12,30,.75)'); if (k > .02) caja(c, 342, 156, 596 * k, 6, 3, k < .25 ? '#ff4a3a' : '#ffd23a'); }
      s.p.forEach((p, i) => {
        const [x, y, w, h] = B[i], v = p.w[s.c], va = K.va(v, s.L), yo = i === me, pu = vo && me >= 0 && this.puede(s, i), no = W.no >> i & 1 && vo, col = this.cols[i] || SC[i % 8], ch = h < 260, in1 = vo ? eo((s.t - i * 3) / 14) : 1, e = !vo ? p.ok[s.c] : 0, enc = pu && !W.li && Ptr.x > x && Ptr.x < x + w && Ptr.y > y && Ptr.y < y + h; c.save(); c.translate(x + w / 2, y + h / 2 + (1 - in1) * 60); c.globalAlpha = in1; if (enc) c.scale(1.025, 1.025); c.translate(-w / 2, -h / 2);
        caja(c, 5, 9, w, h, 16, 'rgba(40,8,16,.4)'); caja(c, 0, 0, w, h, 16, no || e < 0 ? '#f6d9d4' : va ? '#fffdf3' : '#ddd6cc', no ? RJ : yo ? '#ffd23a' : INK, no || yo ? 7 : 5); caja(c, 0, 0, w, ch ? 50 : 66, [16, 16, 0, 0], col, INK, 4); const cz = ch ? 38 : 50; this.cara(c, i, 9, 8 - (ch ? 1 : 0), cz); ent(c, this.nm(i), cz + 20, ch ? 27 : 35, ch ? 25 : 31, '#fff', w - cz - 66, { al: 'left', st: 6 }); if (vo && pu) { caja(c, w - 38, ch ? 11 : 18, 28, 28, 8, 'rgba(20,10,30,.55)'); txt(c, i + 1 + '', w - 24, ch ? 26 : 33, 20, '#fff', Object.assign({}, T7, { st: 0 })); }
        const wy = ch ? 92 : 144; ent(c, v || '(nada)', w / 2, wy, ch ? 38 : 50, !v ? '#a39a92' : va && !(e < 0) ? AZ : RJ, w - 26); if (e < 0 && v) { c.font = `700 ${ch ? 38 : 50}px ${TXT}`; const m = Math.min(w - 26, c.measureText(v).width) / 2 + 6; c.strokeStyle = RJ; c.lineWidth = 5; c.beginPath(); c.moveTo(w / 2 - m, wy + 4); c.lineTo(w / 2 + m, wy - 4); c.stroke(); }
        const by = ch ? h - 82 : h - 118, bh = ch ? 60 : 76;
        if (vo) { if (!va) txt(c, v ? `No empieza con ${l}` : 'La dejó en blanco', w / 2, by + bh / 2, 22, '#7a7068', Object.assign({}, T7, { st: 0, mw: w - 20 })); else if (pu) { caja(c, 14, by + 4, w - 28, bh, 14, INK); caja(c, 14, by, w - 28, bh, 14, no ? RJ : VD, INK, 4); txt(c, no ? 'NO VALE' : 'VALE', w / 2, by + bh / 2 + 1, ch ? 27 : 33, '#fff', { st: 7 }); } else txt(c, yo ? 'La juzgan los demás' : me < 0 ? '¿Vale?' : 'La juzga otro', w / 2, by + bh / 2, 22, '#7a7068', Object.assign({}, T7, { st: 0, mw: w - 20 })); }
        else { /* el sello */
          const [tx, tc, pt] = e === 1 ? p.pt[s.c] === 20 ? ['¡LA ÚNICA!', '#e08a00', '+20'] : p.pt[s.c] === 5 ? ['REPETIDA', '#7a5ac8', '+5'] : ['VALE', VD, '+10'] : e === -2 ? ['NO VALE', RJ, '0'] : e === -1 ? [`SIN LA ${l}`, '#8a8078', '0'] : ['EN BLANCO', '#8a8078', '0'], k = eo((s.t - 8 - i * 4) / 10); if (k > 0) { const z = 1 + (1 - k) * 1.4; c.save(); c.globalAlpha *= k; c.translate(w / 2, by + bh / 2 + (ch ? -4 : 0)); c.rotate(-.05); c.scale(z, z); caja(c, -w / 2 + 18, -bh / 2, w - 36, bh, 12, '#fffdf3', tc, 5); ent(c, tx, -34, 1, ch ? 24 : 29, tc, w - 138, { f: DISP, w: 400 }); txt(c, pt, w / 2 - 62, 1, ch ? 27 : 32, tc, { st: 0, mw: 74 }); c.restore(); }
          if (e === -2 && s.t > 26) { const O = K.juez(s, i).filter(q => q.no >> i & 1).slice(0, 7), z = 24; O.forEach((q, j) => this.cara(c, q.i, w / 2 + (j - O.length / 2) * (z + 8) + 4, h - (ch ? 24 : 38), z, RJ)); }
        }
        c.restore();
      });
      if (!vo) return; if (ju) { boton(c, BL, W.li ? 'ESPERANDO…' : '¡LISTO!', W.li ? '#6a6478' : '#2f7fd6', !W.li, W.li ? '' : 'Enter'); if (!W.li) txt(c, 'Tocá la que no vale (o su número)', 798, 668, 22, '#fff', Object.assign({}, T7, { st: 7, al: 'left' })); } else if (me >= 0) txt(c, 'Están votando la tuya…', 640, 668, 28, '#fff', Object.assign({}, T7, { st: 8 }));
    },
    /* lo que escribió cada uno en la ronda */
    tabla(c, s) {
      const X = 40, Y = 84, WW = 1200, H = 536, O = K.orden(s), h = Math.min(76, (H - 50) / s.n), cw = (WW - 190 - 176) / s.nc, l = K.LET[s.L]; pon(c, X, Y, WW, H); txt(c, `CON ${l}`, X + 95, Y + 28, 28, RJ, { st: 0, mw: 160 }); s.cs.forEach((ca, j) => { caja(c, X + 193 + j * cw, Y + 9, cw - 6, 36, 9, CC[ca], INK, 3); ent(c, K.CAT[ca].n, X + 190 + (j + .5) * cw, Y + 28, 19, '#fff', cw - 18, { st: 4, stc: 'rgba(20,10,30,.8)' }); }); txt(c, 'RONDA', X + WW - 134, Y + 28, 18, INK, Object.assign({}, T7, { st: 0 })); txt(c, 'TOTAL', X + WW - 48, Y + 28, 18, INK, Object.assign({}, T7, { st: 0 }));
      O.forEach((p, r) => {
        const y = Y + 50 + r * h, k = eo((s.t - r * 5) / 16), z = Math.min(46, h - 14); c.save(); c.globalAlpha = k; c.translate((1 - k) * 60, 0); if (p.i === this.eye) { c.fillStyle = 'rgba(255,210,58,.4)'; c.fillRect(X + 3, y, WW - 6, h); } c.strokeStyle = 'rgba(35,56,168,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X + 10, y); c.lineTo(X + WW - 10, y); c.stroke(); this.cara(c, p.i, X + 14, y + (h - z) / 2, z, this.cols[p.i] || INK); ent(c, this.nm(p.i), X + 26 + z, y + h / 2 + 1, 23, INK, 156 - z, { al: 'left' });
        s.cs.forEach((_, j) => { const w = p.w[j], q = p.pt[j], col = q === 20 ? '#c97800' : q === 10 ? VD : q === 5 ? '#7a5ac8' : RJ, cx = X + 190 + (j + .5) * cw; ent(c, w || '—', cx, y + h / 2 - (w ? 9 : 0), Math.min(24, h * .36), q ? AZ : w ? RJ : '#b0a89e', cw - 12); if (w) txt(c, q ? '+' + q : 'no vale', cx, y + h / 2 + 15, q ? 18 : 15, col, Object.assign({}, T7, { st: 0 })); }); txt(c, '+' + p.g, X + WW - 134, y + h / 2 + 1, 27, VD, { st: 0 }); txt(c, p.sc + '', X + WW - 48, y + h / 2 + 1, 32, INK, { st: 0 }); c.restore();
      });
      if (this.eye >= 0) boton(c, BL, W.li ? 'ESPERANDO…' : s.r < s.nr || s.tr ? 'OTRA LETRA' : 'VER QUIÉN GANÓ', W.li ? '#6a6478' : '#2f7fd6', !W.li, W.li ? '' : 'Enter');
    },
    /* al empezar y al terminar: todos alrededor de la mesa */
    podio(c, s) {
      const fin = s.ph === 'end', O = fin ? K.orden(s) : s.p, t = this.t; if (fin) { const G = O[0], k = eo(s.t / 20); O.slice(1).forEach((p, j) => { const m = O.length - 1, x = 640 + (j % 2 ? 1 : -1) * (190 + (j >> 1) * (m > 4 ? 118 : 160)); c.save(); c.translate(x, 566); c.scale(.72, .72); drawFighter(c, this.F[p.i], mix(PO.idle, PO.idleB || PO.idle, .5 + .5 * Math.sin(t * .1 + j)), j % 2 ? -1 : 1, { exp: 'n', t: t + j * 20 }); c.restore(); if (App.scr !== 'end') txt(c, p.sc + '', x, 592, 28, '#fff', { st: 8 }); }); c.save(); c.translate(640, 576 - k * 14); c.scale(1.24, 1.24); drawFighter(c, this.F[G.i], mix(PO.win, PO.winB, .5 + .5 * Math.sin(t * .16)), 1, { exp: 'w', t }); c.restore(); if (!this.noHud && App.scr !== 'end') txt(c, `${G.sc} PUNTOS`, 640, 602, 30, '#ffd23a', { st: 9 }); return; }
      const k = eo(s.t / 20); c.save(); c.translate(640, 330); c.scale(k, k); c.rotate(-.03); 'TUTTI'.split('').forEach((q, i) => { const x = (i - 2) * 118, y = -78 + Math.sin(t * .1 + i) * 7; caja(c, x - 50, y - 50, 104, 110, 18, INK); caja(c, x - 52, y - 56, 104, 108, 18, ['#ffd23a', '#ff8a5a', '#6cf08a', '#8fd8ff', '#ff9ad5'][i], INK, 6); txt(c, q, x, y + 1, 72, '#fff', { st: 14 }); }); 'FRUTTI'.split('').forEach((q, i) => { const x = (i - 2.5) * 118, y = 58 + Math.sin(t * .1 + i + 2) * 7; caja(c, x - 50, y - 50, 104, 110, 18, INK); caja(c, x - 52, y - 56, 104, 108, 18, ['#8fd8ff', '#ff9ad5', '#ffd23a', '#6cf08a', '#ff8a5a', '#c9a6ff'][i], INK, 6); txt(c, q, x, y + 1, 72, '#fff', { st: 14 }); }); c.restore();
      txt(c, 'Llená la hoja con la letra que salga. Después se vota palabra por palabra.', 640, 560, 28, '#fff', Object.assign({}, T7, { st: 8 }));
    }
  });
})();
