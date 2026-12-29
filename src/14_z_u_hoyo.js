/* ===== AL HOYO: MINIGOLF, MOTOR (determinista) =====
   Todos tiran a la vez, cada uno su pelota, y las pelotas se chocan. Gana el que termina con menos golpes.
   Las canchas miden 118 x 54. x a la derecha, z para abajo. */
const Hoyo = (() => {
  const { cx, cz, len, lee, gira, carga, pared, redondo, choque, adentro, dist2, rnd, emit, huella, ang, A } = Bola, CN = ['La Costanera', 'La Fábrica', 'El Glaciar', 'El Baldío'], NH = [3, 5, 10, 20], R = 1, RH = 1.75, MX = 8, TH = 60 * 75, W = 118, H = 54, VM = 2.15;
  /* P contorno · O paredes · b resortes · a arena · w agua · s pendientes [zona, empuje] · h hielo · m molinos [x, z, largo, aspas, velocidad] · v prensas [x, z, ancho, alto, dx, dz, período, fase] · t caños [entrada, salida, ángulo] · i salida · c hoyo */
  const re = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]], HO = [
    { n: 'Para entrar en calor', p: 2, P: re(10, 16, 108, 38), O: [[[56, 27], [60, 22.5], [64, 27], [60, 31.5]]], i: [19, 27], c: [98, 27] },
    { n: 'La ele', p: 3, P: [[10, 6], [36, 6], [36, 28], [108, 28], [108, 48], [22, 48], [10, 36]], a: [[62, 28, 76, 37]], i: [23, 12], c: [98, 38] },
    { n: 'El molino', p: 3, P: re(8, 10, 110, 44), O: [re(56, 10, 60, 21), re(56, 33, 60, 44)], m: [[58, 27, 5, 2, 22]], i: [18, 27], c: [100, 27] },
    { n: 'El lago', p: 3, P: re(8, 5, 110, 49), w: [[59, 27, 11.5]], b: [[82, 13, 2.6], [82, 41, 2.6]], i: [18, 27], c: [100, 27] },
    { n: 'El zigzag', p: 4, P: re(8, 5, 110, 49), O: [re(31, 5, 34, 34), re(57.5, 20, 60.5, 49), re(84, 5, 87, 34)], a: [[62, 5, 72, 14]], i: [18, 14], c: [100, 13] },
    { n: 'La cinta', p: 2, P: re(8, 12, 110, 42), s: [[34, 12, 58, 42, 0, .02], [60, 12, 84, 42, 0, -.02]], i: [18, 27], c: [100, 27] },
    { n: 'Las prensas', p: 3, P: re(8, 10, 110, 44), v: [[36, 27, 5, 15, 0, 9, 240, 0], [60, 27, 5, 15, 0, 9, 190, 60], [84, 27, 5, 15, 0, 9, 150, 30]], i: [18, 27], c: [101, 27] },
    { n: 'Los caños', p: 3, P: re(8, 5, 110, 49), O: [re(57, 5, 61, 49)], t: [[48, 12, 67, 42, 0], [48, 42, 67, 12, 0]], b: [[34, 27, 3]], a: [[78, 34, 90, 49]], i: [17, 27], c: [101, 12] },
    { n: 'Los resortes', p: 3, P: re(8, 5, 110, 49), b: [[40, 14, 2.6], [40, 40, 2.6], [54, 27, 2.6], [68, 14, 2.6], [68, 40, 2.6], [82, 27, 2.6]], i: [18, 27], c: [98, 27] },
    { n: 'La loma', p: 3, P: re(8, 10, 110, 44), s: [[52, 10, 70, 44, -.03, 0], [96, 10, 110, 44, .03, 0]], a: [[72, 10, 82, 19], [72, 35, 82, 44]], i: [18, 27], c: [88, 27] },
    { n: 'La pista', p: 2, P: re(8, 12, 110, 42), h: [[28, 12, 94, 42]], b: [[52, 20, 2.4], [52, 34, 2.4], [74, 27, 2.4]], i: [17, 27], c: [101, 20] },
    { n: 'El iglú', p: 3, P: re(8, 5, 110, 49), O: [re(70, 16, 73, 38), re(73, 16, 92, 19), re(73, 35, 92, 38)], h: [[93, 5, 110, 49]], i: [18, 27], c: [80, 27] },
    { n: 'Las grietas', p: 3, P: re(8, 5, 110, 49), w: [[36, 5, 42, 21], [36, 32, 42, 49], [66, 5, 72, 11], [66, 22, 72, 49]], i: [18, 27], c: [98, 38] },
    { n: 'El tobogán', p: 3, P: re(8, 8, 110, 46), s: [[34, 8, 78, 46, .02, 0]], w: [[104, 8, 110, 46]], O: [re(50, 22, 54, 32)], i: [18, 27], c: [93, 15] },
    { n: 'La vuelta larga', p: 3, P: re(8, 5, 110, 49), O: [re(8, 25, 84, 29)], h: [[86, 5, 110, 49]], b: [[97, 27, 2.6]], i: [16, 15], c: [18, 39] },
    { n: 'Los molinetes', p: 3, P: re(8, 12, 110, 42), O: [re(34, 12, 37, 19), re(34, 35, 37, 42), re(58, 12, 61, 19), re(58, 35, 61, 42), re(82, 12, 85, 19), re(82, 35, 85, 42)], m: [[35.5, 27, 6.4, 2, 20], [59.5, 27, 6.4, 2, -26], [83.5, 27, 6.4, 2, 32]], i: [17, 27], c: [101, 27] },
    { n: 'La diagonal', p: 2, P: [[8, 6], [30, 6], [110, 32], [110, 49], [88, 49], [8, 23]], b: [[57, 27, 2.4]], i: [17, 14], c: [101, 41] },
    { n: 'La isla', p: 3, P: re(8, 5, 110, 49), w: [[70, 10, 104, 16], [70, 38, 104, 44], [98, 16, 104, 38], [70, 16, 76, 22.5], [70, 31.5, 76, 38]], i: [18, 27], c: [88, 27] },
    { n: 'La calesita', p: 3, P: [[8, 18], [30, 18], [42, 4], [76, 4], [88, 18], [110, 18], [110, 36], [88, 36], [76, 50], [42, 50], [30, 36], [8, 36]], m: [[59, 27, 15, 4, 13]], i: [16, 27], c: [102, 27] },
    { n: 'El que diseñó esto', p: 4, P: re(8, 5, 110, 49), O: [re(32, 14, 35, 49), re(74, 5, 77, 40)], w: [[42, 38, 66, 49]], a: [[8, 34, 32, 40]], v: [[54, 20, 4, 12, 0, 9, 200, 0]], b: [[92, 26, 3]], h: [[78, 40, 110, 49]], i: [20, 44], c: [101, 12] }
  ];
  /* cada pared como tramos sueltos, para chocar rápido */
  for (const q of HO) { q.S = []; for (const L of [q.P].concat(q.O || [])) L.forEach((a, i) => { const b = L[(i + 1) % L.length]; q.S.push([a[0], a[1], b[0], b[1]]); }); }
  const en = (z, x, y) => z.length === 3 ? (x - z[0]) * (x - z[0]) + (y - z[1]) * (y - z[1]) < z[2] * z[2] : x > z[0] && x < z[2] && y > z[1] && y < z[3], hay = (L, x, y) => { if (L) for (const z of L) if (en(z, x, y)) return z; return null; };
  /* dónde está la prensa en el cuadro t: va y vuelve en línea recta */
  const prensa = (v, t) => { const T = v[6], u = (t + v[7]) % T, k = u * 2 < T ? u * 4 / T - 1 : 3 - u * 4 / T, d = (u * 2 < T ? 4 : -4) / T; return [v[0] + v[4] * k, v[1] + v[5] * k, v[4] * d, v[5] * d]; }, giro = (m, t) => ((t * m[4] >> 2) % A + A) % A;

  /* op: nh hoyos · cn cancha por la que se arranca · sd semilla · tr practicar · dm demo */
  function make(F, te, rot, op) {
    op = op || {}; const n = F.length, nh = op.nh || 5, s = { f: 0, t: 0, ph: 'intro', n, nt: n, nh, cn: op.cn | 0, k: 0, h: 0, th: 0, tq: 0, tr: op.tr ? 1 : 0, dm: op.dm ? 1 : 0, rg: (op.sd | 0) ^ 0x51f0a3b, w: -1, tu: -1, p: [], ev: [] };
    for (let i = 0; i < n; i++) s.p.push({ i, te: te[i], x: 0, z: 0, vx: 0, vz: 0, ox: 0, oz: 0, an: 0, hl: 0, pw: 0, ca: 0, dir: 1, ok: 1, g: 0, T: 0, tm: 0, ho: 0, gh: 1, mv: 0, qt: 0, pr: 0, lt: 0, lb: 0, L: [] }); pone(s); if (s.dm) s.ph = 'juego'; return s;
  }
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => { const q = Object.assign({}, p); q.L = p.L.slice(); return q; }); c.ev = []; return c; };
  const hash = s => { const h = huella(); for (const v of [s.f, s.t, s.k, s.h, s.th, s.tq, s.rg, s.w]) h.a(v); h.s(s.ph); for (const p of s.p) { h.d(p.x); h.d(p.z); h.d(p.vx); h.d(p.vz); h.a(p.an); h.a(p.pw); h.a(p.g); h.a(p.T); h.a(p.ho); h.a(p.tm); } return h.fin(); };
  function pone(s) { s.h = (s.cn * 5 + s.k) % HO.length; s.th = 0; s.tq = TH; const q = HO[s.h]; for (const p of s.p) { p.x = p.ox = q.i[0]; p.z = p.oz = q.i[1]; p.vx = p.vz = 0; p.g = p.ho = p.mv = p.qt = p.ca = p.pw = p.pr = 0; p.gh = p.ok = 1; const X = q.c[0] - p.x, Z = q.c[1] - p.z, l = len(X, Z) || 1; let m = -9; for (let a = 0; a < A; a += 32) { const v = (cx(a) * X + cz(a) * Z) / l; if (v > m) { m = v; p.an = a; } } } }

  function step(s, I) {
    s.f++; s.t++; s.ev = [];
    switch (s.ph) {
      case 'intro': if (s.t >= 90) { s.ph = 'hoyo'; s.t = 0; emit(s, 'gohoyo', { n: s.k + 1 }); } break;
      case 'hoyo': if (s.t >= 110) { s.ph = 'juego'; s.t = 0; emit(s, 'goya'); } break;
      case 'juego': juega(s, I); break;
      case 'cuenta': if (s.t >= 230) { if (++s.k < s.nh || s.tr) { if (s.k >= HO.length) { s.k = 0; for (const p of s.p) { p.L = []; p.T = 0; } } pone(s); s.ph = 'hoyo'; s.t = 0; emit(s, 'gohoyo', { n: s.k + 1 }); } else { let b = s.p[0]; for (const p of s.p) if (p.T < b.T || p.T === b.T && p.tm < b.tm) b = p; s.w = b.te; s.ph = 'end'; s.t = 0; emit(s, 'over', { w: s.w }); } } break;
      case 'end': if (s.t === 210) emit(s, 'match', { i: s.w }); break;
    } return s;
  }
  function juega(s, I) {
    s.th++; const q = HO[s.h]; if (!s.tr) s.tq--;
    for (const p of s.p) if (!p.ho) {
      if (p.mv) { p.ca = 0; p.pw = 0; p.ok = 1; bola(s, q, p); continue; } const e = lee(I[p.i] | 0); gira(p, e); const c = carga(p, e.ok, 17);
      if (c === 1) emit(s, 'gocarga', { i: p.i }); if (c === 2) { const v = .14 + VM * p.pw / 1000 * (.35 + .65 * p.pw / 1000); p.vx = cx(p.an) * v; p.vz = cz(p.an) * v; p.ox = p.x; p.oz = p.z; p.mv = 1; p.qt = 0; p.g++; p.pr = 1; emit(s, 'gotira', { i: p.i, x: p.x, z: p.z, n: p.pw / 10 | 0 }); p.pw = 0; }
    }
    for (let i = 0; i < s.n; i++) for (let j = i + 1; j < s.n; j++) { const a = s.p[i], b = s.p[j]; if (a.ho || b.ho || a.gh || b.gh || !a.mv && !b.mv) continue; const v = choque(a, b, R, .9); if (v > .02) { for (const p of [a, b]) if (!p.mv) { p.mv = 1; p.qt = 0; p.pr = 0; p.ox = p.x; p.oz = p.z; p.ca = p.pw = 0; } emit(s, 'gochoca', { i: a.i, a: b.i, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, n: Math.min(99, v * 60 | 0) }); } }
    const F = s.p.filter(p => !p.ho); if (F.length === 1 && s.n > 1 && s.tq > 60 * 20) { s.tq = 60 * 20; emit(s, 'gosolo', { i: F[0].i }); } if (s.tq === 600 && F.length) emit(s, 'goapura');
    if (s.tq <= 0) for (const p of F) { p.g = Math.min(MX, Math.max(p.g + 2, q.p + 3)); afuera(s, p, 2); } if (s.p.every(p => p.ho)) { s.ph = 'cuenta'; s.t = 0; emit(s, 'gocuenta'); }
  }
  /* termina el hoyo para uno. k: 1 embocó · 2 se quedó sin tiempo o sin golpes */
  function afuera(s, p, k) { p.ho = k; p.mv = p.vx = p.vz = 0; p.T += p.g; p.L.push(p.g); p.tm += s.th; emit(s, k === 1 ? 'gomete' : 'gofuera', { i: p.i, x: p.x, z: p.z, n: p.g, d: p.g - HO[s.h].p }); }
  function frena(s, p) { p.mv = 0; p.vx = p.vz = 0; p.gh = 0; if (p.g >= MX) afuera(s, p, 2); }
  /* un cuadro de pelota */
  function bola(s, q, p) {
    let fr = .9875, ro = .0042, on = 0; if (hay(q.a, p.x, p.z)) { fr = .94; ro = .01; } else if (hay(q.h, p.x, p.z)) { fr = .997; ro = .001; } const S = hay(q.s, p.x, p.z); if (S) { p.vx += S[4]; p.vz += S[5]; on = 1; }
    let v = len(p.vx, p.vz); const u = v > ro ? (v - ro) / v * fr : 0; p.vx *= u; p.vz *= u; v *= u; if (v > 2.6) { p.vx *= 2.6 / v; p.vz *= 2.6 / v; v = 2.6; } if (p.gh === 1 && (p.x - q.i[0]) * (p.x - q.i[0]) + (p.z - q.i[1]) * (p.z - q.i[1]) > 9) p.gh = 0;
    const X0 = p.x, Z0 = p.z, ns = Math.ceil(v / .45) || 1; let t = 0;
    for (let k = 0; k < ns; k++) {
      p.x += p.vx / ns; p.z += p.vz / ns; for (const w of q.S) { const e = pared(p, R, w[0], w[1], w[2], w[3], .74); if (e > t) t = e; } if (q.b) for (const b of q.b) if (redondo(p, R, b[0], b[1], b[2], .7, .55) > 0) emit(s, 'gosalta', { i: p.i, x: b[0], z: b[1] });
      if (q.m) for (const m of q.m) { const g = giro(m, s.th), w = m[4] / 4 * 6.283185 / A; for (let j = 0; j < m[3]; j++) { const a = (g + j * A / m[3]) & (A - 1), ex = m[0] + cx(a) * m[2], ez = m[1] + cz(a) * m[2]; if (dist2(p.x, p.z, m[0], m[1], ex, ez) < (R + .5) * (R + .5)) { const e = pared(p, R + .5, m[0], m[1], ex, ez, .6, -(p.z - m[1]) * w, (p.x - m[0]) * w); if (e > t) t = e; } } }
      if (q.v) for (const V of q.v) { const [x, z, vx, vz] = prensa(V, s.th), a = V[2] / 2, b = V[3] / 2; if (p.x < x - a - R || p.x > x + a + R || p.z < z - b - R || p.z > z + b + R) continue; if (p.x > x - a && p.x < x + a && p.z > z - b && p.z < z + b) { const dl = p.x - x + a, dr = x + a - p.x, du = p.z - z + b, dd = z + b - p.z, m = Math.min(dl, dr, du, dd); if (m === dl) p.x = x - a - R; else if (m === dr) p.x = x + a + R; else if (m === du) p.z = z - b - R; else p.z = z + b + R; } for (const L of [[x - a, z - b, x + a, z - b], [x + a, z - b, x + a, z + b], [x + a, z + b, x - a, z + b], [x - a, z + b, x - a, z - b]]) { const e = pared(p, R, L[0], L[1], L[2], L[3], .6, vx, vz); if (e > t) t = e; } }
      if (q.t) for (const c of q.t) if ((p.x - c[0]) * (p.x - c[0]) + (p.z - c[1]) * (p.z - c[1]) < 4.4) { const w = Math.max(.6, len(p.vx, p.vz) * .85); emit(s, 'gocano', { i: p.i, x: c[0], z: c[1], a: c[2], n: c[3] }); p.x = c[2]; p.z = c[3]; p.vx = cx(c[4]) * w; p.vz = cz(c[4]) * w; break; }
      const dx = q.c[0] - p.x, dz = q.c[1] - p.z, d = len(dx, dz); if (d < RH) { const w = len(p.vx, p.vz); if (w < 1.05 || d < .5 && w < 1.45) { p.x = q.c[0]; p.z = q.c[1]; afuera(s, p, 1); return; } p.vx = p.vx * .9 + dx * .16; p.vz = p.vz * .9 + dz * .16; if (!p.lb) emit(s, 'golabio', { i: p.i, x: p.x, z: p.z }); p.lb = 1; } else if (d > RH + 2) p.lb = 0;
    }
    if (t > .12) emit(s, 'gopared', { i: p.i, x: p.x, z: p.z, n: Math.min(99, t * 50 | 0) });
    if (!adentro(q.P, p.x, p.z) || hay(q.w, p.x, p.z)) { const w = hay(q.w, p.x, p.z); emit(s, 'goagua', { i: p.i, x: p.x, z: p.z, n: w && p.pr ? 1 : 0 }); if (w && p.pr) p.g = Math.min(MX, p.g + 1); p.x = p.ox; p.z = p.oz; if ((p.x - q.i[0]) * (p.x - q.i[0]) + (p.z - q.i[1]) * (p.z - q.i[1]) < 9) { frena(s, p); p.gh = 1; } else frena(s, p); return; }
    const mo = len(p.x - X0, p.z - Z0); if (mo < .035 || on && mo < .07) p.qt++; else p.qt = 0; if (p.qt > (on ? 26 : 5)) frena(s, p); else if (++p.lt > 900) { p.lt = 0; frena(s, p); } if (!p.mv) p.lt = 0;
  }

  /* ---------- la compu ---------- imagina varios tiros y se queda con el que la deja más cerca */
  const MP = {}, G = 2, GX = W / G | 0, GZ = H / G | 0; /* cuánto falta desde cada lugar, esquivando paredes y agua */
  function mapa(h) {
    if (MP[h]) return MP[h]; const q = HO[h], N = GX * GZ, D = new Float32Array(N).fill(1e9), L = new Uint8Array(N); for (let i = 0; i < N; i++) { const x = (i % GX + .5) * G, z = ((i / GX | 0) + .5) * G; L[i] = adentro(q.P, x, z) && !(q.O || []).some(o => adentro(o, x, z)) && !hay(q.w, x, z) ? 1 : 0; } const Q = [(q.c[1] / G | 0) * GX + (q.c[0] / G | 0)]; D[Q[0]] = 0; const V = [[1, 0, 2], [-1, 0, 2], [0, 1, 2], [0, -1, 2], [1, 1, 2.83], [1, -1, 2.83], [-1, 1, 2.83], [-1, -1, 2.83]];
    for (let k = 0; k < Q.length; k++) { const i = Q[k], x = i % GX, z = i / GX | 0; for (const [a, b, c] of V) { const X = x + a, Z = z + b, j = Z * GX + X; if (X < 0 || Z < 0 || X >= GX || Z >= GZ || !L[j] || D[j] <= D[i] + c + .01) continue; D[j] = D[i] + c; Q.push(j); } for (const t of q.t || []) if (Math.abs((x + .5) * G - t[2]) < 2 && Math.abs((z + .5) * G - t[3]) < 2) { const j = (t[1] / G | 0) * GX + (t[0] / G | 0); if (D[j] > D[i] + 3) { D[j] = D[i] + 3; Q.push(j); } } } return MP[h] = D;
  }
  const falta = (h, x, z) => { const q = HO[h], d = len(q.c[0] - x, q.c[1] - z), i = Math.min(GZ - 1, Math.max(0, z / G | 0)) * GX + Math.min(GX - 1, Math.max(0, x / G | 0)), m = mapa(h)[i]; return m > 1e8 ? d + 60 : d < 4 ? d : Math.max(d, m); };
  const LV = [{ n: 7, a: 90, p: 95 }, { n: 16, a: 34, p: 45 }, { n: 34, a: 9, p: 16 }], Rn = Math.random;
  function prueba(s, p, an, pw, es) { const q = HO[s.h], m = { h: s.h, th: s.th + es, mudo: 1, ev: [], rg: 0 }, b = { i: 0, x: p.x, z: p.z, ox: p.x, oz: p.z, vx: 0, vz: 0, mv: 1, qt: 0, g: 1, gh: 0, pr: 1, L: [], T: 0, tm: 0, ho: 0, lt: 0 }, v = .14 + VM * pw / 1000 * (.35 + .65 * pw / 1000); b.vx = cx(an) * v; b.vz = cz(an) * v; for (let k = 0; k < 420 && b.mv; k++) { m.th++; bola(m, q, b); } return b.ho === 1 ? -50 : falta(s.h, b.x, b.z) + (b.g > 1 ? 40 : 0); }
  function ai(s, i, lv, Q) {
    const p = s.p[i], C = LV[lv === undefined ? 1 : lv]; if (s.ph !== 'juego' || p.ho || p.mv) { Q.n = 0; Q.m = 1e9; Q.w = 0; Q.go = 0; return 0; } if (Q.n === undefined) { Q.n = 0; Q.m = 1e9; Q.w = 0; }
    if (Q.n < C.n) { if ((s.f + i) % 2) return 0; const q = HO[s.h], D = ang(q.c[0] - p.x, q.c[1] - p.z), d = len(q.c[0] - p.x, q.c[1] - p.z), k = Q.n++; let a, w; if (k === 0) { a = D; w = Math.min(1000, 170 + d * 8.6); } else if (Q.m < 1e8 && k > C.n * .55) { a = Q.a + (Rn() - .5) * 90; w = Q.p + (Rn() - .5) * 170; } else { a = k % 3 ? Rn() * A : D + (Rn() - .5) * 500; w = 250 + Rn() * 750; } a = Math.round(a) & (A - 1); w = Math.max(70, Math.min(990, w)); const v = prueba(s, p, a, w, 30 + w / 17 | 0); if (v < Q.m) { Q.m = v; Q.a = a; Q.p = w; } if (Q.n >= C.n) { const f = d < 14 ? .45 : 1; Q.a = Math.round(Q.a + (Rn() + Rn() - 1) * C.a * f) & (A - 1); Q.p = Math.max(60, Math.min(985, Q.p + (Rn() + Rn() - 1) * C.p * f)); Q.w = 20 + Rn() * 40; } return 0; }
    if (--Q.w > 0) return Bola.K.ABS | Q.a; if (!p.ca && !Q.go) { Q.go = p.ok ? 0 : 1; return p.ok ? Bola.K.ABS | Q.a : Bola.K.ABS | Q.a | Bola.K.AOK; } if (p.pw + 9 < Q.p && p.ca) return Bola.K.ABS | Q.a | Bola.K.AOK; Q.go = 0; return Bola.K.ABS | Q.a;
  }
  return { make, step, clone, hash, ai, CN, NH, HO, R, RH, MX, W, H, prensa, giro, prueba, falta };
})();
