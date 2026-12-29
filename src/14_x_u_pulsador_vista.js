/* ===== AL PULSADOR: DIBUJO =====
   Un estudio de tele: arriba la pregunta, en el medio las cuatro opciones en cruz (como los botones del joystick) y abajo cada uno en su atril.
   El motor está en 14_x_u_pulsador.js. */
const VPulsador = (() => {
  const K = Pulsador, { caja, ent, eo, en } = VTutti.H, T7 = { f: TXT, w: 700 }, AM = '#ffd23a', VD = '#1fae62', RJ = '#e5303f', CO = ['#2f7fd6', '#d63a8a', '#e08a1a', '#7a4fe0'];
  const TI = [['CONTESTAN TODOS', 'El que acierta más rápido, suma más', '#2f7fd6'], ['AL PULSADOR', 'El primero que pulsa contesta solo. Si le erra, pierde 100', '#e5303f'], ['LOS PIBES', 'Suma el que vota lo mismo que la mayoría', '#b03ac0']];
  const OP = [[380, 256, 520, 60], [60, 324, 570, 60], [650, 324, 570, 60], [380, 392, 520, 60]], FL = [[0, -1], [-1, 0], [1, 0], [0, 1]], BZ = [540, 300, 200, 150];
  let BG = null; function bg() {
    if (BG) return BG; BG = document.createElement('canvas'); BG.width = VW; BG.height = VH; const c = BG.getContext('2d'), R = rnd(9127); let g = c.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#2a1066'); g.addColorStop(.6, '#5a1a8a'); g.addColorStop(1, '#1a0a3a'); c.fillStyle = g; c.fillRect(0, 0, VW, VH);
    for (let i = 0; i < 9; i++) { c.strokeStyle = `rgba(${i % 2 ? '255,90,170' : '90,200,255'},${.32 - i * .03})`; c.lineWidth = 16; c.beginPath(); c.arc(640, 560, 300 + i * 62, Math.PI, TAU); c.stroke(); } for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,240,190,${.15 + R() * .5})`; c.beginPath(); c.arc(R() * VW, R() * 420, 1 + R() * 2.6, 0, TAU); c.fill(); }
    for (const [x, a] of [[90, .35], [400, .12], [880, -.12], [1190, -.35]]) { c.save(); c.translate(x, -10); c.rotate(-a); g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, 'rgba(255,250,210,.38)'); g.addColorStop(1, 'rgba(255,250,210,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-18, 0); c.lineTo(18, 0); c.lineTo(130, 640); c.lineTo(-130, 640); c.fill(); c.restore(); }
    c.fillStyle = '#12062c'; c.beginPath(); c.moveTo(0, 640); c.quadraticCurveTo(640, 590, VW, 640); c.lineTo(VW, VH); c.lineTo(0, VH); c.fill(); c.strokeStyle = '#ff7ac0'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 640); c.quadraticCurveTo(640, 590, VW, 640); c.stroke(); return BG;
  }
  /* parte un texto en renglones que entren */
  function renglones(c, s, z, mw, mx) { for (; z > 20; z -= 2) { c.font = `700 ${z}px ${TXT}`; const L = ['']; for (const w of s.split(' ')) { const q = L[L.length - 1], v = q ? q + ' ' + w : w; if (c.measureText(v).width > mw && q) L.push(w); else L[L.length - 1] = v; } if (L.length <= mx) return [L, z]; } return [[s], 22]; }

  return Object.assign(Object.create(View), {
    tags: [], cols: [], me: -1, bg, cara: VTutti.cara, OP, BZ, olvida() { BG = null; },
    reset(F, stage) { View.reset.call(this, F, stage); this.cam = { x: 640, y: 0, z: 1 }; this.conf = []; this.vs = F.map(() => 0); this.fx = F.map(() => 0); this.bt = 0; },
    nm(i) { return this.me === i ? 'VOS' : /^J\d/.test(this.tags[i] || '') ? this.tags[i] + ' ' + this.F[i].name : this.F[i].name; },
    mio(i) { return i === this.me || /^J\d/.test(this.tags[i] || '') && this.me < 0; },
    /* qué toca el mouse: una opción o el pulsador */
    clic(x, y, s) { const A = K.act(s); if (!A) return 0; if (A.t === K.PULSA && s.ph === 'juega') return y > 230 && y < 500 ? K.K.A : 0; for (let k = 0; k < A.o.length; k++) if (en(OP[k], x, y)) return K.POS[k]; return 0; },
    event(e, s, quiet) {
      const S = quiet ? () => { } : (k, p) => Snd.play(k, p), R = (k, o) => { if (!quiet && window.Rel && !s.dm) Rel.di(k, o); }, nm = i => this.F[i].name;
      switch (e.k) {
        case 'nanuncia': S('redoble'); this.ann = null; if (!e.n) R('j_pulsador'); else if (K.doble(s)) R('doble'); else if (e.a === K.PIBE) R('n_pibes', { p: .7 }); break; case 'npregunta': S('ui'); break; case 'nya': S('bell'); break;
        case 'nresp': S('pone'); this.fx[e.i] = 14; break; case 'ntic': S('beep'); break; case 'npulsa': S('bocina', 1); this.shk = 8; this.fx[e.i] = 20; this.bt = 14; break; case 'nmal': S('bad'); S('golmio'); this.shk = 8; R('n_mal', { n: nm(e.i), p: .5 }); break;
        case 'nresul': S(e.n ? 'ok' : 'bad'); if (this.me >= 0 && s.p[this.me].g > 0) { S('cheer'); } if (e.a === K.PULSA && e.i >= 0) R('n_bien', { n: nm(e.i), p: .5 }); else if (!e.n) R('n_nadie', { p: .7 }); if (!quiet) s.p.forEach((p, i) => { if (p.g > 0) { const x = this.px(s, i); this.spark(x, 560, 14, AM, 9, 6); } }); break;
        case 'over': S('ko'); this.announce(s.p.find(p => p.te === e.w).i === this.me ? '¡GANASTE!' : `¡GANÓ ${nm(s.p.findIndex(p => p.te === e.w))}!`, AM, 130); for (let k = 0; k < 90; k++) this.conf.push({ x: Math.random() * VW, y: -20 - Math.random() * 500, v: 2 + Math.random() * 3, a: Math.random() * 6, c: SC[k % 8] }); break;
      }
    },
    tick(s) {
      this.t++; if (this.shk > .3) this.shk *= .87; else this.shk = 0; if (this.bt) this.bt--; if (this.ann && ++this.ann.t > this.ann.dur) this.ann = null; s.p.forEach((p, i) => { const d = p.sc - this.vs[i]; if (d) this.vs[i] += Math.sign(d) * Math.min(Math.abs(d), 5); if (this.fx[i]) this.fx[i]--; });
      for (const p of this.parts) { p.l--; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .93; } this.parts = this.parts.filter(p => p.l > 0); for (const q of this.conf) { q.y += q.v; q.a += .1; } this.conf = this.conf.filter(q => q.y < VH + 20);
    },
    pw(s) { return Math.min(190, 1250 / s.n); }, px(s, i) { return 640 + (i - (s.n - 1) / 2) * this.pw(s); },
    draw(c, s) {
      c.save(); c.translate((Math.random() - .5) * this.shk, (Math.random() - .5) * this.shk); c.drawImage(bg(), 0, 0, VW, VH); const A = K.act(s);
      for (let i = 0; i < 26; i++) { c.fillStyle = (i + (this.t / 14 | 0)) % 3 ? '#8a4a10' : AM; c.beginPath(); c.arc(25 + i * 49.2, 14, 6, 0, TAU); c.fill(); }
      if (s.ph === 'end') this.podio(c, s); else { if (s.ph === 'intro' || !A) this.titulo(c, s); else if (s.ph === 'anuncia') this.anuncio(c, s, A); else { this.pregunta(c, s, A); if (A.t === K.PULSA && (s.ph === 'juega' || s.ph === 'pifia')) this.boton(c, s, A); else if (s.ph !== 'lee') this.opciones(c, s, A); else txt(c, 'Leé bien…', 640, 360, 40, '#fff', { st: 11 }); } this.atriles(c, s, A); }
      for (const p of this.parts) this.part(c, p); for (const q of this.conf) { c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.fillStyle = q.c; c.fillRect(-6, -4, 12, 8); c.restore(); } c.restore(); this.annDraw(c);
    },
    titulo(c, s) { const k = eo(s.t / 20); txt(c, 'AL PULSADOR', 640, 210, 126, AM, { st: 30, sc: k, rot: -.03 }); txt(c, 'Preguntas para quedar bien o para quedar como el que no sabía', 640, 320, 32, '#fff', Object.assign({}, T7, { st: 9 })); },
    anuncio(c, s, A) { const [a, b, col] = TI[A.t], k = eo(s.t / 14); c.save(); c.translate(640, 250); c.scale(k, k); caja(c, -430, -110, 860, 230, 34, INK); caja(c, -420, -104, 840, 212, 28, col, '#fff', 5); txt(c, `PREGUNTA ${s.q + 1} DE ${s.L.length}`, 0, -70, 26, '#fff', Object.assign({}, T7, { st: 5 })); txt(c, a, 0, -8, 72, '#fff', { st: 17, mw: 780 }); txt(c, b, 0, 58, 28, AM, Object.assign({}, T7, { st: 7, mw: 780 })); c.restore(); if (K.doble(s)) txt(c, '¡LA ÚLTIMA VALE DOBLE!', 640, 410, 52, AM, { st: 14, sc: 1 + .05 * Math.sin(this.t * .2) }); else if (A.g) txt(c, A.a >= 0 ? `Esta la escribió ${this.F[A.a].name}` : 'Esta es de las de ustedes', 640, 410, 38, '#ffb0e0', { st: 11 }); },
    pregunta(c, s, A) {
      const pu = A.t === K.PULSA, len = pu && s.ph === 'juega' || pu && (s.ph === 'zumba' || s.ph === 'pifia') ? Math.ceil(s.tx / 3) : A.q.length, [L, z] = renglones(c, A.q, 46, 1050, 3), k = eo(s.ph === 'lee' ? s.t / 12 : 1); c.save(); c.translate(640, 140); c.scale(.9 + .1 * k, .9 + .1 * k); caja(c, -585, -96, 1170, 200, 26, INK); caja(c, -578, -92, 1156, 186, 22, '#fffdf3', TI[A.t][2], 7); txt(c, A.c + (K.doble(s) ? ' · VALE DOBLE' : '') + (A.a >= 0 ? ' · LA ESCRIBIÓ ' + this.F[A.a].name : ''), 0, -68, 22, TI[A.t][2], { st: 0, mw: 1100 }); let q = 0; L.forEach((r, i) => { const v = r.slice(0, Math.max(0, len - q)); q += r.length + 1; c.font = `700 ${z}px ${TXT}`; const w = c.measureText(r).width; txt(c, v, -w / 2, 12 + (i - (L.length - 1) / 2) * z * 1.08, z, INK, Object.assign({}, T7, { st: 0, al: 'left' })); }); c.restore();
      const T = s.ph === 'zumba' ? 420 : pu ? K.TZ + 30 : A.t === K.PIBE ? Math.max(s.ti, 900) : s.ti, u = s.ph === 'juega' || s.ph === 'zumba' ? clamp(1 - s.t / T, 0, 1) : s.ph === 'lee' ? 1 : 0; if (u > 0 && !(pu && s.ph === 'juega' && s.tx < A.q.length * 3)) { caja(c, 100, 240, 1080, 12, 6, INK); if (u > .02) caja(c, 102, 242, 1076 * u, 8, 4, u < .3 ? '#ff4a3a' : AM); } txt(c, `${s.q + 1}/${s.L.length}`, 92, 32, 24, '#fff', { st: 6 });
    },
    opciones(c, s, A) {
      const re = s.ph === 'resul', me = this.me, mia = me >= 0 && s.p[me].r, puedo = s.ph === 'zumba' ? this.mio(s.bz) : A.a !== me; A.o.forEach((o, k) => {
        const [x, y, w, h] = OP[k], bien = re && s.co === k, dim = re && !bien, sel = mia === k && me >= 0, enc = !re && puedo && Ptr.x > x && Ptr.x < x + w && Ptr.y > y && Ptr.y < y + h && me >= 0 && mia < 0, e = eo((s.ph === 'juega' ? s.t - k * 3 : 20) / 10); if (e <= 0) return; c.save(); c.globalAlpha = (dim ? .5 : 1) * e; c.translate(x + w / 2, y + h / 2); const zz = bien ? 1.04 + .015 * Math.sin(this.t * .25) : enc ? 1.02 : 1; c.scale(zz, zz); c.translate(-w / 2, -h / 2); caja(c, 0, 7, w, h, 20, INK); caja(c, 0, 0, w, h, 20, bien ? VD : CO[k], sel ? AM : '#fff', sel ? 8 : 4);
        /* en qué dirección está */
        c.save(); c.translate(38, h / 2); c.fillStyle = 'rgba(12,6,30,.55)'; c.beginPath(); c.arc(0, 0, 21, 0, TAU); c.fill(); c.rotate(Math.atan2(FL[k][1], FL[k][0])); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(14, 0); c.lineTo(-7, -12); c.lineTo(-7, 12); c.closePath(); c.fill(); c.restore(); txt(c, k + 1 + '', w - 22, 20, 18, 'rgba(255,255,255,.75)', Object.assign({}, T7, { st: 0 }));
        if (A.t === K.PIBE) { this.cara(c, o, 78, 8, 50, '#fff'); ent(c, this.F[o].name, 146, h / 2 + 2, 32, '#fff', w - 190, { al: 'left', st: 7 }); } else ent(c, o, 76 + (w - 108) / 2, h / 2 + 2, 33, '#fff', w - 116, { st: 7 });
        if (re) { const V = s.p.filter(p => p.r === k); V.forEach((p, j) => this.cara(c, p.i, w - 40 - j * 42, h - 22, 34, bien ? VD : RJ)); } c.restore();
      });
      const av = re ? A.t === K.PIBE ? s.co >= 0 && s.p.some(p => p.g > 0) ? `¡${this.F[A.o[s.co]].name}, dicen los pibes!` : 'No hay acuerdo: no suma nadie' : '' : s.ph === 'zumba' ? `Contesta ${this.nm(s.bz)}` : A.a === me && me >= 0 ? 'Es la tuya: esperá a ver quién la sabe' : mia >= 0 && me >= 0 ? 'Listo. Esperando a los demás…' : ''; if (av) txt(c, av, 640, 478, 27, re ? AM : '#fff', { st: 9, mw: 1000 });
    },
    boton(c, s, A) {
      const x = 640, y = 388, me = this.me, bl = me >= 0 && !K.puede(s, me), dn = this.bt ? 14 : 0; caja(c, x - 150, y + 26, 300, 60, 24, INK); caja(c, x - 144, y + 22, 288, 54, 20, '#c9ced9', INK, 5); c.beginPath(); c.ellipse(x, y + 16, 116, 40, 0, 0, TAU); c.fillStyle = INK; c.fill(); const col = bl ? '#7a7484' : '#e5303f', cl2 = bl ? '#a8a2b0' : '#ff6a6a', z = 1 + (bl ? 0 : .025 * Math.sin(this.t * .15)); c.save(); c.translate(x, y - 6 + dn); c.scale(z, z); c.beginPath(); c.ellipse(0, 18, 106, 36, 0, 0, Math.PI); c.lineTo(-106, -16); c.ellipse(0, -16, 106, 36, 0, Math.PI, TAU); c.lineTo(106, 18); c.fillStyle = col; c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.ellipse(0, -16, 106, 36, 0, 0, TAU); c.fillStyle = cl2; c.fill(); c.stroke(); c.restore();
      const g = Dev.last[0] === 'g'; txt(c, s.ph === 'pifia' ? `¡Le erró ${this.nm(s.bz)}!` : bl ? (A.a === me ? 'Es la tuya: mirá quién la sabe' : 'Ya le erraste: quedaste afuera') : me >= 0 ? (g ? '¡Cualquier botón!' : '¡Espacio, J o clic!') : '¡El primero que pulsa!', x, 300, 36, s.ph === 'pifia' ? '#ff8a7a' : AM, { st: 11 });
    },
    atriles(c, s, A) {
      const w = this.pw(s), re = s.ph === 'resul', mx = Math.max(1, ...s.p.map(p => p.sc)), z = Math.min(.45, w / 330); s.p.forEach((p, i) => {
        const x = this.px(s, i), col = this.cols[i] || SC[i % 8], act = s.ph === 'zumba' && s.bz === i, con = A && s.ph === 'juega' && A.t !== K.PULSA && p.r >= 0, bien = re && p.g > 0, mal = re && !bien && (p.r >= 0 || p.li) || s.ph === 'pifia' && s.bz === i, sal = this.fx[i] ? Math.sin(this.fx[i] / 20 * Math.PI) * 14 : 0; c.save(); c.translate(x, 648 - sal); c.scale(z, z); drawFighter(c, this.F[i], bien ? mix(PO.win, PO.winB, .5 + .5 * Math.sin(this.t * .2 + i)) : PO.idle, i < s.n / 2 ? 1 : -1, { exp: bien ? 'w' : 'n', t: this.t + i * 17 }); c.restore();
        const W = w - 12, lu = act ? this.t % 10 < 5 ? AM : '#fff' : bien ? VD : mal ? RJ : con ? '#3ac0ff' : p.li ? '#6a6478' : col; caja(c, x - W / 2, 592, W, 124, 14, INK); caja(c, x - W / 2 + 4, 596, W - 8, 116, 11, lu); caja(c, x - W / 2 + 9, 602, W - 18, 40, 8, '#12062c'); txt(c, this.vs[i] + '', x, 623, 30, AM, { st: 0, mw: W - 24 }); ent(c, this.nm(i), x, 664, Math.min(24, w * .17), this.mio(i) ? '#fff' : '#fff', W - 18, { st: 6 }); txt(c, act ? '¡CONTESTA!' : con ? '¡YA ESTÁ!' : p.li && !re ? 'AFUERA' : A && A.a === i ? 'SU PREGUNTA' : '', x, 694, 16, '#fff', Object.assign({}, T7, { st: 5, mw: W - 16 }));
        if (p.sc && p.sc === mx) { c.save(); c.translate(x + W / 2 - 20, 602); c.fillStyle = AM; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-13, 8); c.lineTo(-15, -9); c.lineTo(-6, -1); c.lineTo(0, -13); c.lineTo(6, -1); c.lineTo(15, -9); c.lineTo(13, 8); c.closePath(); c.stroke(); c.fill(); c.restore(); }
        if ((re || s.ph === 'pifia') && p.g) { const k = eo(Math.min(1, s.t / 16)); txt(c, (p.g > 0 ? '+' : '') + p.g, x, 548 - k * 26, 34, p.g > 0 ? '#7df09a' : '#ff7a6a', { st: 10, sc: k }); }
      });
    },
    podio(c, s) { const t = this.t, O = K.orden(s), G = O[0], k = eo(s.t / 20); O.slice(1).forEach((p, j) => { const m = O.length - 1, x = 640 + (j % 2 ? 1 : -1) * (190 + (j >> 1) * (m > 4 ? 118 : 160)); c.save(); c.translate(x, 566); c.scale(.72, .72); drawFighter(c, this.F[p.i], PO.idle, j % 2 ? -1 : 1, { exp: 'n', t: t + j * 20 }); c.restore(); if (App.scr !== 'end') txt(c, p.sc + '', x, 592, 28, '#fff', { st: 8 }); }); c.save(); c.translate(640, 576 - k * 14); c.scale(1.24, 1.24); drawFighter(c, this.F[G.i], mix(PO.win, PO.winB, .5 + .5 * Math.sin(t * .16)), 1, { exp: 'w', t }); c.restore(); if (!this.noHud && App.scr !== 'end') txt(c, `${G.sc} PUNTOS`, 640, 602, 30, AM, { st: 9 }); }
  });
})();
