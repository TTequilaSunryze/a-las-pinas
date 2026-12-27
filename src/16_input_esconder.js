/* ===== CONTROLES DE A ESCONDERSE =====
   El que se esconde: moverse, copiar, señuelo y silbar. El que busca: moverse, apuntar con el mouse o la palanca derecha, y tirar.
   Sin mouse se apunta para donde se camina, y engancha lo que haya cerca de esa dirección: cosas y disfrazados por igual. */
Dev.esconder = function (d, i, s) {
  const E = Esconder, K = E.K, V = VEsconder, G = Pad.list(), p = s.p[i], now = performance.now(); let r = 0, a = -1, f = 0, mv = null, mouse = false;
  for (const k of d ? [d] : this.ids) {
    const m = (this.cur[k] || 0) & ~(this.mask[k] || 0), pad = k[0] === 'g', q = pad && G[+k[1]], k0 = k === 'k0', has = b => (m & b) !== 0, te = (...L) => k0 && L.some(c => this.on.has(c)); if (!m && !q && !k0) continue; if (k0) mouse = true;
    const v = this.palanca(m, q); if (v) { mv = v; if (v[0] > .38) r |= K.R; if (v[0] < -.38) r |= K.L; if (v[1] > .38) r |= K.U; if (v[1] < -.38) r |= K.D; }
    if (p.bu) { if (pad ? has(B.LK | B.SU | B.SP | B.LP) : has(B.LK | B.LP) || te('Space', 'KeyE')) { f = 1; if (!pad && now - Ptr.t > 1200) Ptr.auto = true; } if (q) { const x = q.axes[2] || 0, y = (q.mapping === 'standard' || q.axes.length < 6 ? q.axes[3] : q.axes[5]) || 0, z = Math.hypot(x, y); if (z > .35 && z < 1.6) a = Math.round(Math.atan2(y, x) * 128 / Math.PI) & 255; } }
    else { if (has(B.LK) || te('Space', 'KeyE')) r |= K.FI; if (pad ? has(B.HP) : has(B.TG)) r |= K.SE; if (pad ? has(B.LP) : has(B.LP) || te('KeyF')) r |= K.SI; }
  }
  const b = Ptr.b | Ptr.tap, tap = Ptr.tap & 1; Ptr.tap = 0;
  if (!p.bu) { if (tap) { const z = V.at(Ptr.x, Ptr.y); if (z) V.pul = { v: { co: K.FI, se: K.SE, si: K.SI }[z], n: 4 }; } if (V.pul) { r |= V.pul.v; if (!--V.pul.n) V.pul = null; } return r; }
  V.pul = null; if (s.ph !== 'busca') return r & 15 | p.an << K.A; if (mouse && b & 1) { f = 1; Ptr.auto = false; }
  if (a < 0) { if (mouse && !Ptr.auto && this.last[0] !== 'g') a = V.mira(s, i, Ptr.x, Ptr.y); else { const dr = mv ? Math.round(Math.atan2(-mv[1], mv[0]) * 128 / Math.PI) & 255 : V.dr === undefined ? p.an : V.dr; V.dr = dr; a = dr; let be = 17; const ve = q => { const x = q.x - p.x, y = q.y - p.y; if (x * x + y * y > (400 * E.U) ** 2) return; const g = Math.round(Math.atan2(y, x) * 128 / Math.PI) & 255, e = Math.abs(((g - dr + 384) & 255) - 128); if (e < be && E.ve(s.z, p.x, p.y, q.x, q.y)) { be = e; a = g; } }; s.ob.forEach(ve); for (const q of s.p) if (!q.bu) ve(q); } }
  return r | (f ? K.FI : 0) | a << K.A;
};
