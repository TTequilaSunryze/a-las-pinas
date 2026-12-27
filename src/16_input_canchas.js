/* ===== CONTROLES DE A LA RED Y A LOS CAÑOS =====
   Traducen teclado, mouse y joystick a los botones de cada motor. La dirección es la que se ve en la pantalla. */
/* hacia dónde apuntan las teclas o la palanca: [x, y] con y para arriba, o nada */
Dev.palanca = function (v, q) {
  let x = v & B.R ? 1 : v & B.L ? -1 : 0, y = v & B.U ? 1 : v & B.D ? -1 : 0; if (q) { const ax = q.axes[0] || 0, ay = -(q.axes[1] || 0), m = Math.hypot(ax, ay); if (m > .3 && m < 1.6) { x = ax; y = ay; } } const l = Math.hypot(x, y); return l ? [x / l, y / l] : null;
};
/* en qué de las n direcciones cae el vector del mundo (x, z). La 1 mira hacia +z y siguen hacia +x; 0 es quieto */
const rumbo = (d, n) => d ? (Math.round(Math.atan2(d[0], d[1]) / TAU * n) + n) % n + 1 : 0;

/* A LA RED: moverse, golpear, armar, saltar, tirarse o bloquear, y a dónde va la pelota (con el mouse, o con la dirección apretada) */
Dev.voley = function (d, i, s) {
  const K = Voley, P = Pad.list(), w = K.sg(s.p[i].te), now = performance.now(); let r = 0, mv = null, ap = null, mouse = false;
  for (const k of d ? [d] : this.ids) {
    const v = (this.cur[k] || 0) & ~(this.mask[k] || 0), pad = k[0] === 'g', k0 = k === 'k0', q = pad && P[+k[1]], has = m => (v & m) !== 0; if (!v && !q && !k0) continue; const te = (...L) => k0 && L.some(c => this.on.has(c));
    if (pad ? has(B.LP | B.SU) : has(B.LK | B.LP)) { r |= K.H; if (k0 && now - Ptr.t > 1200) Ptr.auto = true; } if ((pad ? has(B.HP | B.SP) : has(B.HK | B.HP)) || te('KeyE')) r |= K.S; if ((pad ? has(B.LK) : has(B.TH)) || te('Space')) r |= K.J; if (pad ? has(B.HK | B.TH | B.BL) : has(B.BL)) r |= K.D;
    const m = this.palanca(v, q); if (m) mv = m; if (k0) mouse = true; if (q) { const x = q.axes[2] || 0, y = (q.mapping === 'standard' || q.axes.length < 6 ? q.axes[3] : q.axes[5]) || 0; if (Math.hypot(x, y) > .4 && Math.hypot(x, y) < 1.6) ap = [x, -y]; }
  }
  if (mouse) { const b = Ptr.b | Ptr.tap; Ptr.tap = 0; if (b & 1) r |= K.H; if (b & 2) r |= K.D; } const g = mv && VVoley.gira(mv[0], mv[1]); r |= rumbo(g, 8);
  let a; if (mouse && !Ptr.auto && Ptr.t > 0 && (d || this.last[0] !== 'g')) a = VVoley.apunta(s, i, Ptr.x, Ptr.y); else { const u = ap ? VVoley.gira(ap[0], ap[1]) : g, f = u ? -u[1] * w : 0; a = [u ? clamp(u[0] * .95, -.88, .88) : 0, f > .35 ? .95 : f < -.35 ? .08 : .6]; if (!d) VVoley.ai = [a[0] * s.W, -w * (.24 + .7 * a[1]) * s.L]; }
  return r | Math.round((clamp(a[0], -1, 1) + 1) * 7.5) << 8 | 1 + Math.round(clamp(a[1], 0, 1) * 14) << 12;
};

/* A RAQUETAZOS: moverse o apuntar, golpe fuerte, cortado y globo */
Dev.tenis = function (d, i, s) {
  const K = Tenis, P = Pad.list(); let r = 0, mv = null; for (const k of d ? [d] : this.ids) {
    const v = (this.cur[k] || 0) & ~(this.mask[k] || 0), pad = k[0] === 'g', k0 = k === 'k0', q = pad && P[+k[1]]; if (!v && !q && !k0) continue; const te = (...L) => k0 && L.some(c => this.on.has(c)), on = (p, t, b) => { if (v & (pad ? p : t)) r |= b; };
    on(B.LK, B.LK | B.LP, K.A); on(B.LP | B.HK, B.HK | B.HP, K.B); on(B.HP | B.SP, B.BL, K.C); if (te('Space')) r |= K.A; const m = this.palanca(v, q); if (m) mv = m;
  }
  const D = rumbo(mv && VTenis.gira(mv[0], mv[1]), 8); VTenis.dir[i] = D; return r | D;
};

/* A LOS CAÑOS: pase o quitar, patear o barrer, truco, poder y cambiar de jugador. Se corre siempre */
Dev.calle = function (d) {
  const K = Calle, P = Pad.list(); let r = 0, mv = null; for (const k of d ? [d] : this.ids) {
    const v = (this.cur[k] || 0) & ~(this.mask[k] || 0), pad = k[0] === 'g', k0 = k === 'k0', q = pad && P[+k[1]]; if (!v && !q && !k0) continue; const te = (...L) => k0 && L.some(c => this.on.has(c)), on = (p, t, b) => { if (v & (pad ? p : t)) r |= b; };
    on(B.LK, B.LK, K.PA); on(B.LP, B.HK, K.TI); on(B.HK, k0 ? B.SP : B.TH, K.PO); on(B.SP | B.TH, B.BL, K.TR); on(B.HP, B.TG | (k0 ? 0 : B.LP), K.CA); if (te('Space')) r |= K.PO; if (te('KeyE')) r |= K.CA; const m = this.palanca(v, q); if (m) mv = m;
  }
  return r | K.SP | rumbo(mv && VCalle.gira(mv[0], mv[1]), 16);
};
