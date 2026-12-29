/* ===== CONTROLES DE LA PAPA, EL IMPOSTOR Y EL PULSADOR ===== */
/* LA PAPA CALIENTE: correr para cualquier lado y picar */
Dev.papa = function (d) {
  const P = Pad.list(), A = Papa.K.A; let r = 0, mv = null; for (const k of d ? [d] : this.ids) {
    const v = (this.cur[k] || 0) & ~(this.mask[k] || 0), pad = k[0] === 'g', q = pad && P[+k[1]]; if (v & (B.LK | B.LP) || pad && v & (B.HK | B.HP | B.SP | B.SU) || k === 'k0' && this.on.has('Space')) r |= A; const m = this.palanca(v, q); if (m) mv = m;
  } return r | rumbo(mv, 16);
};
/* EL IMPOSTOR: se escribe con el teclado, como el Tutti Frutti */
Dev.impostor = function (d, i, s) { return VImpostor.lee(i, s); };
/* AL PULSADOR: las cuatro opciones están en cruz, como las flechas o los botones del joystick. Para pulsar vale cualquier botón */
Dev.pulsador = function (d, i, s) {
  const Q = Pulsador, K = Q.K, A = Q.act(s), pu = A && A.t === Q.PULSA && s.ph === 'juega'; let r = 0; for (const k of d ? [d] : this.ids) {
    const v = (this.cur[k] || 0) & ~(this.mask[k] || 0), pad = k[0] === 'g'; if (k === 'k0') { ['1', '2', '3', '4'].forEach((n, j) => { if (this.on.has('Digit' + n) || !d && this.on.has('Numpad' + n)) r |= Q.POS[j]; }); if (this.on.has('Space') || !d && this.on.has('NumpadEnter')) r |= K.A; } if (k === 'k1' && this.on.has('NumpadEnter')) r |= K.A;
    if (pad) { if (v & B.HP) r |= K.U; if (v & B.LP) r |= K.L; if (v & B.HK) r |= K.R; if (v & B.LK) r |= K.D; if (v & (B.TH | B.SP | B.BL | B.SU)) r |= K.A; } else if (v & (B.LK | B.LP | B.HP | B.HK)) r |= K.A; if (v & B.U) r |= K.U; if (v & B.D) r |= K.D; if (v & B.L) r |= K.L; if (v & B.R) r |= K.R;
    if (pu && pad && v & (B.LP | B.HP | B.LK | B.HK)) r |= K.A;
  }
  if ((!d || d === 'k0') && Ptr.tap & 1) r |= VPulsador.clic(Ptr.x, Ptr.y, s); if (!d || d === 'k0') Ptr.tap = 0; return r;
};
