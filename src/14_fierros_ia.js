/* ===== A LOS FIERROS: LA COMPU =====
   Maneja con los mismos botones que una persona. Solo la calcula la PC que creó la sala, así que puede usar el azar.
   M es la memoria de cada uno. lv: 0 fácil · 1 normal · 2 brava */
function FierrosIA(s, i, lv, M) {
  const F = Fierros, K = F.K, p = s.p[i]; if (!F.vivo(p) || s.ph === 'end') return 0; const A = Arenas, W = A.get(s.cn, s.mz), V = A.nav(W), n = V.n, X = F.HP[Fondo.CARS[p.car].id], wrap = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
  if (s.ph === 'intro') return s.t > 150 ? K.A : 0; if (M.t === undefined) Object.assign(M, { t: Math.random() * 40 | 0, g: null, e: -1, atr: 0, qui: 0, hu: 0, dx: 0, w: 0, sd: Math.random() < .5 ? -1 : 1 }); M.t++;
  const D2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), sp = Math.hypot(p.vx, p.vz), riv = s.p.filter(q => q.te !== p.te && F.vivo(q)), balas = p.wp.reduce((a, b) => a + b, 0) - p.wp[4];
  /* a quién: el más a mano, y mejor si está golpeado */
  if (M.t % 45 === 1 || M.e < 0 || !F.vivo(s.p[M.e])) { let b = -1, m = 1e9; for (const q of riv) { const v = D2(p, q) + q.hp * .22 + (q.i === M.e ? -9 : 0) + (q.inv > 0 ? 30 : 0) + Math.random() * 14 - (q.i === p.la && p.lt > 0 ? 8 : 0); if (v < m) { m = v; b = q.i; } } M.e = b; }
  const e = M.e >= 0 ? s.p[M.e] : null, de = e ? D2(p, e) : 1e9;
  /* qué hace: curarse, juntar armas, cargar contra alguien, o tomar distancia después de un choque */
  if (M.hu > 0) M.hu--; if (M.t % 24 === 0 || !M.g || (M.gi >= 0 && s.iw[M.gi] > 0)) {
    const cerca = f => { let b = -1, m = 1e9; W.I.forEach((q, k) => { if (q.no || s.iw[k] > 0 || !f(q, k)) return; const v = D2(p, q) + Math.random() * 6; if (v < m) { m = v; b = k; } }); return b; }, va = k => { M.gi = k; M.g = k >= 0 ? W.I[k] : null; }; va(-1);
    if (p.hp < X * [.3, .42, .5][lv] && !s.ap) va(cerca(q => q.t === 1)); if (!M.g && (balas < 1 || M.hu > 0 || (de > 30 && balas < 3))) va(cerca(q => q.t === 0 || (q.t === 2 && p.tb < 40))); if (!M.g && e) M.g = e; if (!M.g) va(cerca(() => true)); if (!M.g) M.g = { x: 0, z: 20 };
    /* camino: de casillero en casillero, bajando la distancia */ const to = V.en(M.g.x, M.g.z); if (M.to !== to || M.t % 72 === 0) { M.to = to; M.D = A.lejos(W, to); }
  }
  const g = M.g; let tx = g.x, tz = g.z; const dg = D2(p, g), recto = dg < 34 && Math.abs((g.y || 0) - p.y) < 1.2 && !(W.A.length && Math.sign(g.z) !== Math.sign(p.z)) && A.ve(W, p, { x: g.x, y: g.y || 0, z: g.z });
  if (!recto && M.D) {
    if (M.t % 4 === 0 || M.px === undefined) {
      let c = V.en(p.x, p.z); if (M.D[c] < 0) { let m = 1e9, b = c; const ci = c / n | 0, cj = c % n; for (let a = -2; a < 3; a++) for (let h = -2; h < 3; h++) { const q = (ci + a) * n + cj + h; if (ci + a >= 0 && ci + a < n && cj + h >= 0 && cj + h < n && M.D[q] >= 0 && M.D[q] + Math.abs(a) + Math.abs(h) < m) { m = M.D[q] + Math.abs(a) + Math.abs(h); b = q; } } c = b; }
      /* el casillero más lejano del camino al que se llega derecho, sin rozar nada con el ancho del auto */
      const pasa = (x, z, y) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 1.6) return true; const u = dx / d, v = dz / d; for (const o of [-1.1, 1.1]) if (A.recta(W, p.x + v * o, p.y + .75, p.z - u * o, u, (y - p.y) / d, v, d) < d) return false; return !(W.A.length && Math.sign(z) !== Math.sign(p.z) && Math.abs(x - p.x) > 3); };
      M.px = V.X(c / n | 0); M.pz = V.X(c % n); for (let k = 0; k < 9 && M.D[c] > 0; k++) { const a = c / n | 0, h = c % n; let b = -1; for (let d = 0; d < 8; d++) if (V.ad[c] & 1 << d) { const q = (a + V.DI[d][0]) * n + h + V.DI[d][1]; if (M.D[q] >= 0 && M.D[q] < M.D[c] && (b < 0 || M.D[q] < M.D[b])) b = q; } if (b < 0) break; c = b; const x = V.X(c / n | 0), z = V.X(c % n); if (k > 0 && !pasa(x, z, V.H[c])) break; M.px = x; M.pz = z; }
    } tx = M.px; tz = M.pz;
  }
  else if (g === e && e) { const t = Math.min(26, de / .6); tx += e.vx * t; tz += e.vz * t; if (p.wp[p.ws] > 0 && de < 16 && de > 5 && M.t % 200 < 34) { const a = Math.atan2(tx - p.x, tz - p.z) + M.sd * .5; tx = p.x + Math.sin(a) * de; tz = p.z + Math.cos(a) * de; } }
  /* lo propio de la arena: no quedarse donde va a caer algo ni en la calle del 60 */
  if (lv && s.cn > 1 && s.hz.t < 80 && Math.hypot(p.x - s.hz.x, p.z - s.hz.z) < 6.5) { tx = p.x + (p.x - s.hz.x || 1) * 3; tz = p.z + (p.z - s.hz.z || 1) * 3; }
  let er = wrap(Math.atan2(tx - p.x, tz - p.z) - p.a), r = 0, w = clamp(er * 2.3, -1, 1);
  /* esquiva la pared que tiene enfrente */
  if (recto && sp > .15) { const L = 5 + sp * 16, y = p.y + .75, f = a => A.recta(W, p.x, y, p.z, Math.sin(p.a + a), 0, Math.cos(p.a + a), L), c = f(0); if (c < L && c < dg - 2) { const a = f(-.5), b = f(.5); w = a > b ? -1 : 1; } }
  /* trabado: marcha atrás doblando */
  if (M.atr > 0) { M.atr--; r = K.B; w = M.w; } else {
    M.qui = sp < .05 && p.sp <= 0 && p.fz <= 0 ? M.qui + 1 : Math.max(0, M.qui - 2); if (M.qui > 30) { M.qui = 0; M.atr = 34 + Math.random() * 26 | 0; M.w = Math.random() < .5 ? -1 : 1; }
    const ab = Math.abs(er); if (!(ab > .7 && sp > .3) && !(ab > 1.3 && sp > .18)) r |= K.A; else if (sp > .26) r |= K.B; if (ab > .85 && sp > .14) r |= K.D; if (lv === 0 && M.t % 90 < 22) r &= ~K.A;
    if (p.tb > (M.tu ? 4 : 45) && ab < .22 && p.g && ((g === e && de < 30 && recto) || dg > 30)) { r |= K.T; M.tu = 1; } else M.tu = 0;
  }
  /* si lo acaban de chocar o está muy pegado, se abre un rato */
  if (e && de < 4.2 && M.hu <= 0 && Math.random() < .05) { M.hu = 70 + Math.random() * 90 | 0; M.g = null; M.sd = -M.sd; }
  /* tiros */
  const pul = [.35, .7, .95][lv], lim = [44, 30, 22][lv]; if (e && riv.length) {
    const t = F.mira(s, i, .975, 42); if (t >= 0 && p.ht < 88 && p.hl <= 0 && (M.f || Math.random() < pul * .2)) { r |= K.F; M.f = 1; } else M.f = 0; if (M.t % 180 < 10 && lv < 2) r &= ~K.F;
    if (M.t % lim === 0 && p.wc <= 0) { const k = p.ws, a = F.mira(s, i, k === 1 ? .6 : k === 5 ? .8 : .95, k === 5 ? 32 : 50), d = a >= 0 ? D2(p, s.p[a]) : 1e9, atras = F.mira(s, i, .8, 14, true) >= 0; if (p.wp[k] > 0 && Math.random() < pul && (k === 4 ? atras || M.hu > 40 : k === 6 ? de < 14 : k === 5 ? d > 9 && d < 32 : d > (k === 2 ? 7 : 4))) r |= K.W; else if (p.wp[k] <= 0 ? balas > 0 || p.wp[4] > 0 : M.t % (lim * 4) === 0) r |= K.N; }
    if (p.en >= 100 && M.t % 12 === 0 && Math.random() < pul) { const id = Fondo.CARS[p.car].id, a = F.mira(s, i, .8, 40); if (id === 'citro' ? de < 9 : id === 'torino' ? de < 24 && Math.abs(er) < .3 && recto && g === e : id === 'tacho' ? de < 34 : id === 'fitito' ? de < 40 : a >= 0) r |= K.E; }
  }
  if (Math.random() < .0006) r |= K.H; return r | Fondo.wheel(w);
}
