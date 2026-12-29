/* ===== AL METEGOL, AL HOYO y AL POOL: teclado, joystick y mouse =====
   El mouse anda para el que juega solo en su pantalla. Si toca las flechas o WASD, manda el teclado hasta que vuelva a mover el mouse. */
Dev.bolas = function (d, abs) {
  const P = Pad.list(), K = Bola.K; let r = 0; for (const k of d ? [d] : this.ids) {
    const v = (this.cur[k] || 0) & ~(this.mask[k] || 0), has = m => (v & m) !== 0, pad = k[0] === 'g', q = pad && P[+k[1]]; if (pad && !q) continue; const key = c => k === 'k0' && !(this.mask[k]) && this.on.has(c);
    if (has(B.L)) r |= K.L; if (has(B.R)) r |= K.R; if (has(B.U) && !key('Space')) r |= K.U; if (has(B.D)) r |= K.D; if (key('KeyW')) r |= K.U; if (has(B.LK | B.LP) || key('Space') || key('KeyJ') || key('Enter')) r |= K.OK; if (has(B.BL | B.TH | B.SP | B.HP) || key('ShiftLeft') || key('KeyE')) r |= K.FI;
  } if (r & (abs || 12)) Ptr.auto = true; return r;
};
/* ¿manda el mouse? */
Dev.raton = d => (!d || d === 'k0') && !Ptr.auto && Ptr.t > 0;
Dev.hoyo = function (d, i, s) { const r = this.bolas(d), K = Bola.K, p = s.p[i]; if (!this.raton(d)) return r; const b = Ptr.b | Ptr.tap; Ptr.tap = 0; const x = (Ptr.x - 50) / 10 - p.x, z = (Ptr.y - 88) / 10 - p.z; return K.ABS | (p.ca || x * x + z * z < .5 ? p.an : Bola.ang(x, z)) | (b & 1 || r & K.OK ? K.AOK : 0); };
Dev.pool = function (d, i, s) {
  const r = this.bolas(d, s.ph === 'mano' ? 15 : 12), K = Bola.K, p = s.p[i]; if (!this.raton(d)) return r; const b = Ptr.b | Ptr.tap; Ptr.tap = 0; const x = (Ptr.x - 640) / 9.3, z = (Ptr.y - 366) / 9.3, ok = b & 1 || r & K.OK ? K.AOK : 0; if (s.tu !== i) return K.ABS;
  if (s.ph === 'mano') { const q = (v, m) => clamp(Math.round((v / m + 1) / 2 * 63), 0, 63); return K.ABS | q(x, 50) | q(z, 25) << 6 | ok; } const B0 = s.b[0], X = x - B0.x, Z = z - B0.z; let u = r & K.U ? K.AU : r & K.D ? K.AD : 0; if (Ptr.r && !this.pue) { u = Ptr.r > 0 ? K.AU : K.AD; Ptr.r = 0; this.pue = 1; } else this.pue = 0; return K.ABS | (p.ca || X * X + Z * Z < 1 ? p.an : Bola.ang(X, Z)) | ok | u;
};
/* metegol: mover, patear (J, Espacio) y pisarla (K, Shift) */
Dev.metegol = function (d, i, s) {
  const P = Pad.list(), K = Metegol.K; let r = 0; for (const k of d ? [d] : this.ids) { const v = (this.cur[k] || 0) & ~(this.mask[k] || 0), has = m => (v & m) !== 0, pad = k[0] === 'g'; if (pad && !P[+k[1]]) continue; const key = c => k === 'k0' && !(this.mask[k]) && this.on.has(c); if (has(B.U) && !key('Space') || key('KeyW')) r |= K.U; if (has(B.D)) r |= K.D; if (has(pad ? B.LK | B.SU | B.SP : B.LK) || key('Space')) r |= K.OK; if (has(pad ? B.LP | B.BL | B.TH : B.HK) || key('ShiftLeft')) r |= K.PI; }
  if (r & 3) Ptr.auto = true; if (!this.raton(d)) return r; const b = Ptr.b | Ptr.tap; Ptr.tap = 0; return K.ABS | clamp(Math.round((Ptr.y - 372) / 200 * 127 + 127), 0, 254) | (b & 1 || r & K.OK ? K.AOK : 0) | (b & 2 || r & K.PI ? K.API : 0);
};
addEventListener('wheel', e => { if (e.deltaY) Ptr.r = e.deltaY < 0 ? 1 : -1; }, { passive: true });
