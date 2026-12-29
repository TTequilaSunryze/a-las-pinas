/* ===== A LAS CORRIDAS y AGUANTAR LA QUINTA: teclado, joystick y mouse ===== */
/* las corridas: cuatro direcciones y un solo botón (Espacio, J, Enter, clic o cualquiera de los de la derecha del joystick) */
Dev.corridas = function (d) {
  const P = Pad.list(), K = Corridas.K; let r = 0; for (const k of d ? [d] : this.ids) {
    const v = (this.cur[k] || 0) & ~(this.mask[k] || 0), has = m => (v & m) !== 0, pad = k[0] === 'g'; if (pad && !P[+k[1]]) continue; const key = c => k === 'k0' && !(this.mask[k]) && this.on.has(c);
    if (has(B.L)) r |= K.L; if (has(B.R)) r |= K.R; if (has(B.U) && !key('Space') || key('KeyW')) r |= K.U; if (has(B.D)) r |= K.D; if (has(B.LK | B.HK | B.LP | B.HP) || key('Space') || key('Enter')) r |= K.A;
  } if ((!d || d === 'k0') && (Ptr.b | Ptr.tap) & 1) r |= K.A; Ptr.tap = 0; return r;
};
/* la quinta: moverse, tirar y empujar. Con el mouse o la palanca derecha se apunta a mano; si no, apunta sola al más cercano */
Dev.aguante = function (d, i, s) {
  const P = Pad.list(), K = Aguante.K, p = s.p[i]; let r = 0, a = -1; const pone = (x, y) => { a = Math.round(Math.atan2(y, x) / TAU * 256) & 255; }; for (const k of d ? [d] : this.ids) {
    const v = (this.cur[k] || 0) & ~(this.mask[k] || 0), has = m => (v & m) !== 0, pad = k[0] === 'g', q = pad && P[+k[1]]; if (pad && !q) continue; const key = c => k === 'k0' && !(this.mask[k]) && this.on.has(c);
    if (has(B.L)) r |= K.L; if (has(B.R)) r |= K.R; if (has(B.U) && !key('Space') || key('KeyW')) r |= K.U; if (has(B.D)) r |= K.D;
    if (pad) { if (has(B.LP | B.LK | B.SU | B.SP)) r |= K.F; if (has(B.HK | B.BL | B.TH)) r |= K.X; const x = q.axes[2] || 0, y = (q.mapping === 'standard' || q.axes.length < 6 ? q.axes[3] : q.axes[5]) || 0, m = Math.hypot(x, y); if (m > .4 && m < 1.6) { pone(x, y); r |= K.F; } }
    else { if (has(B.LK | B.LP)) { r |= K.F; if (k === 'k0' && performance.now() - Ptr.t > 1200) Ptr.auto = true; } if (has(B.HK | B.BL | B.TH) || key('Space') || key('ShiftLeft') || key('KeyE')) r |= K.X; }
  }
  if (this.raton(d)) { const b = Ptr.b | Ptr.tap; Ptr.tap = 0; if (b & 1) r |= K.F; if (b & 2) r |= K.X; if (a < 0) pone(Ptr.x - p.x, Ptr.y + 20 - p.y); } return a < 0 ? r : r | K.ABS | a << 7;
};
