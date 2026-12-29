/* ===== LA PAPA CALIENTE: MOTOR =====
   Uno (o dos, si son muchos) tiene la papa: la pasa tocando a otro. Nadie sabe cuánto falta. Al que le explota queda afuera y el último en pie
   gana la ronda. Un solo botón: el pique. El que cayó sigue de fantasma y tira cáscaras de banana. Se mide en metros, visto de arriba. */
const Papa = (() => {
  const CN = ['El Quincho', 'El Lavadero', 'La Plaza', 'La Calesita'], LI = [1, 2, 3, 5], A = 32, R = .42, GIRO = .013, SALTO = 50;
  const DIR = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return [Math.round(Math.sin(a) * 1e6) / 1e6, Math.round(Math.cos(a) * 1e6) / 1e6]; });
  const emit = (s, k, o) => s.ev.push(Object.assign({ k }, o)), rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; }, cl = (v, a, b) => v < a ? a : v > b ? b : v, hz = (a, b) => { let h = Math.imul(a ^ 0x5bd1e995, 374761393) + Math.imul(b + 11, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  /* lo que hay en cada lugar. c: redondo, con r. b: rectangular, con medio ancho y medio fondo. zo: zonas que hacen algo */
  const LU = [
    { ob: [{ k: 'mesa', x: 0, z: 0, w: 2.3, d: .62 }, { k: 'parrilla', x: -5.4, z: 2.7, w: .95, d: .6 }, { k: 'heladera', x: 5.4, z: -2.7, w: .95, d: .6 }, { k: 'maceta', x: -3.3, z: -3.2, r: .58 }, { k: 'maceta', x: 3.3, z: 3.2, r: .58 }, { k: 'tacho', x: 6.4, z: 1.7, r: .5 }, { k: 'tacho', x: -6.4, z: -1.7, r: .5 }], zo: [] },
    { ob: [{ k: 'auto0', x: -4.3, z: 2.5, w: 1.75, d: .85 }, { k: 'auto1', x: 4.3, z: -2.5, w: 1.75, d: .85 }, { k: 'cepillo', x: 0, z: 3.1, r: .62 }, { k: 'cepillo', x: 0, z: -3.1, r: .62 }, { k: 'tacho', x: 6.9, z: 1.9, r: .5 }, { k: 'tacho', x: -6.9, z: -1.9, r: .5 }], zo: [{ k: 'jabon', x: 0, z: 0, r: 1.9 }, { k: 'jabon', x: 4.6, z: 2.4, r: 1.6 }, { k: 'jabon', x: -4.6, z: -2.4, r: 1.6 }] },
    { ob: [{ k: 'hamaca', x: 0, z: 0, w: 1.9, d: .4 }, { k: 'arbol', x: 6.6, z: 0, r: .58 }, { k: 'arbol', x: -6.6, z: 0, r: .58 }, { k: 'banco', x: 0, z: 4, w: 1, d: .34 }, { k: 'banco', x: 0, z: -4, w: 1, d: .34 }], zo: [{ k: 'cama', x: 3.7, z: 2.6, r: .95 }, { k: 'cama', x: -3.7, z: -2.6, r: .95 }, { k: 'cama', x: 3.7, z: -2.6, r: .95 }, { k: 'cama', x: -3.7, z: 2.6, r: .95 }] },
    { ob: [{ k: 'eje', x: 0, z: 0, r: 1.25 }, { k: 'arbol', x: 6.9, z: 3.2, r: .58 }, { k: 'arbol', x: -6.9, z: -3.2, r: .58 }, { k: 'banco', x: -6.4, z: 3, w: 1, d: .34 }, { k: 'banco', x: 6.4, z: -3, w: 1, d: .34 }], zo: [{ k: 'disco', x: 0, z: 0, r: 4 }] }
  ], memo = {};
  /* con más de 4 el lugar es más grande y se agregan cosas en las puntas */
  const lugar = s => { const k = s.cn + (s.W > 10 ? 8 : 0); if (memo[k]) return memo[k]; const L = LU[s.cn]; if (s.W < 10) return memo[k] = L; const g = 1.28, m = o => Object.assign({}, o, { x: o.x * g, z: o.z * g }), E = s.cn === 1 ? 'cepillo' : s.cn === 0 ? 'maceta' : 'arbol'; return memo[k] = { ob: L.ob.map(m).concat([{ k: E, x: 9.6, z: 5, r: .58 }, { k: E, x: -9.6, z: -5, r: .58 }, { k: 'tacho', x: -9.6, z: 5, r: .5 }, { k: 'tacho', x: 9.6, z: -5, r: .5 }]), zo: L.zo.map(m).map(o => o.k === 'disco' ? Object.assign(o, { r: 4.9 }) : o) }; };

  function make(F, te, rot, op) {
    op = op || {}; const n = F.length, G = n > 4, s = { f: 0, t: 0, ph: 'intro', n, W: G ? 12.2 : 9.2, H: G ? 7.6 : 5.7, cn: op.cn | 0, to: op.li || 2, tr: op.tr ? 1 : 0, dm: op.dm ? 1 : 0, rg: (op.sd | 0) ^ 0x51f7a2d, ro: 0, ck: 0, w: -1, gr: -1, re: 0, tv: 0, pa: [], ca: [], id: 0, p: [], pts: [], ev: [] };
    for (let i = 0; i < n; i++) { s.p.push({ i, te: te[i], x: 0, z: 0, y: 0, vx: 0, vz: 0, dx: 0, dz: 1, pi: 0, ds: 0, cd: 0, st: 0, re: 0, im: 0, sa: 0, cb: 0, pp: 0, out: 0, mu: -999, pl: 0, pas: 0, ch: 0, mv: 0 }); s.pts[te[i]] = 0; } for (let i = 0; i < s.pts.length; i++) s.pts[i] = 0; arma(s, rot | 0); return s;
  }
  function arma(s, rot) {
    const n = s.n, eq = s.pts.length === 2 && n > 2, c = [0, 0]; s.pa = []; s.ca = []; s.ck = 0; s.gr = -1; s.re = 50; s.tv = 0;
    for (const p of s.p) { let x, z; if (eq) { const k = c[p.te]++, m = s.p.filter(q => q.te === p.te).length; x = (p.te ? 1 : -1) * (s.W - 1.2); z = m < 2 ? 0 : (k / (m - 1) - .5) * (s.H * 1.5); } else { const d = DIR[Math.round((p.i + rot) % n * 16 / n + (n === 2 ? 4 : 2)) % 16]; x = d[0] * (s.W - 1.1); z = d[1] * (s.H - .9); } Object.assign(p, { x, z, y: 0, vx: 0, vz: 0, dx: x > 0 ? -1 : 1, dz: 0, ds: 0, cd: 0, st: 0, re: 0, im: 0, sa: 0, cb: 0, pp: 0, out: 0, pl: 0, mv: 0 }); limite(s, p); choca(s, p); }
  }
  const clone = s => { const c = Object.assign({}, s); c.pts = s.pts.slice(); c.pa = s.pa.map(b => Object.assign({}, b)); c.ca = s.ca.map(b => Object.assign({}, b)); c.p = s.p.map(p => Object.assign({}, p)); c.ev = []; return c; };
  const hash = s => { let h = 2166136261; const a = v => { h = Math.imul(h ^ (v | 0), 16777619); }, d = v => a(Math.round(v * 1e4)); for (const v of [s.f, s.rg, s.t, s.w, s.ck, s.ro, s.re, s.gr]) a(v); for (const v of s.pts) a(v); for (const b of s.pa) { a(b.o); a(b.t); } for (const b of s.ca) { d(b.x); d(b.z); a(b.t); } for (const p of s.p) { d(p.x); d(p.z); d(p.y); d(p.vx); d(p.vz); for (const v of [p.out, p.ds, p.cd, p.st, p.re, p.im, p.sa, p.cb, p.pas]) a(v); } return h >>> 0; };

  /* ---------- lugar y choques ---------- */
  function limite(s, p) { const a = s.W - R, b = s.H - R; if (p.x > a) { p.x = a; if (p.vx > 0) p.vx = 0; } else if (p.x < -a) { p.x = -a; if (p.vx < 0) p.vx = 0; } if (p.z > b) { p.z = b; if (p.vz > 0) p.vz = 0; } else if (p.z < -b) { p.z = -b; if (p.vz < 0) p.vz = 0; } }
  const saca = (p, nx, nz, m) => { p.x += nx * m; p.z += nz * m; const v = p.vx * nx + p.vz * nz; if (v < 0) { p.vx -= nx * v; p.vz -= nz * v; } };
  function choca(s, p) {
    for (const o of lugar(s).ob) {
      if (o.r) { const x = p.x - o.x, z = p.z - o.z, m = o.r + R, d2 = x * x + z * z; if (d2 < m * m) { const d = Math.sqrt(d2) || .001; saca(p, d2 ? x / d : 1, d2 ? z / d : 0, m - d); } }
      else { const x = p.x - o.x, z = p.z - o.z, qx = cl(x, -o.w, o.w), qz = cl(z, -o.d, o.d), ex = x - qx, ez = z - qz, d2 = ex * ex + ez * ez; if (d2 > 0) { if (d2 < R * R) { const d = Math.sqrt(d2); saca(p, ex / d, ez / d, R - d); } } else { const a = o.w - Math.abs(x), b = o.d - Math.abs(z); if (a < b) saca(p, x < 0 ? -1 : 1, 0, a + R); else saca(p, 0, z < 0 ? -1 : 1, b + R); } }
    }
  }
  const zona = (s, p, k) => { for (const z of lugar(s).zo) if (z.k === k) { const x = p.x - z.x, y = p.z - z.z, r = z.r; if (x * x + y * y < r * r) return z; } return null; };
  const tiene = (s, i) => { for (const b of s.pa) if (b.o === i) return b; return null; }, vivos = s => s.p.filter(p => !p.out);

  /* a quién le toca: al que menos veces empezó con ella, y en equipos, una de cada lado */
  function reparte(s) {
    const V = vivos(s), k = V.length > 4 ? 2 : 1, eq = s.pts.length === 2 && s.n > 2; for (let j = 0; j < k; j++) {
      let L = V.filter(p => !tiene(s, p.i)); if (eq) { const c = [0, 1].map(t => V.filter(p => p.te === t).length), t = j ? 1 - s.p[s.pa[0].o].te : c[0] === c[1] ? rnd(s, 2) : c[0] > c[1] ? 0 : 1, M = L.filter(p => p.te === t); if (M.length) L = M; }
      const m = Math.min(...L.map(p => p.ch)); L = L.filter(p => p.ch === m); const p = L[rnd(s, L.length)], T = 60 * (V.length < 3 ? 9 : 11) + rnd(s, 60 * 8) + j * 100; p.ch++; p.st = 0; p.im = 0; s.pa.push({ id: ++s.id, o: p.i, t: T, u: 0 }); emit(s, 'zagarra', { i: p.i, a: -1, x: p.x, z: p.z });
    } s.tv++;
  }
  function explota(s, b) {
    const p = s.p[b.o]; emit(s, 'zbum', { i: p.i, x: p.x, z: p.z, a: b.d === undefined ? -1 : b.d });
    for (const q of s.p) if (q !== p && !q.out && !q.sa) { const x = q.x - p.x, z = q.z - p.z, d = Math.sqrt(x * x + z * z); if (d < 2.6) { q.vx += x / (d || 1) * .2; q.vz += z / (d || 1) * .2; q.re = 14; } }
    if (s.tr) { p.re = 70; p.vx = p.vz = 0; return; } p.out = 1; p.mu = s.f; p.pl = vivos(s).length + 1; p.cb = 150; p.ds = p.sa = p.st = p.re = 0; p.y = 0;
  }

  function step(s, I) {
    s.f++; s.t++; s.ev = []; const J = s.ph === 'juego';
    if (s.ph === 'intro') { const T = s.ro ? 120 : 200; if (!s.dm && !s.tr) { if (s.ro ? s.t === 15 : s.t === 20 || s.t === 80 || s.t === 140) emit(s, s.ro ? 'zronda' : 'kcnt', { n: s.ro ? s.ro + 1 : 3 - (s.t - 20) / 60 }); } if (s.t >= (s.dm ? 1 : s.tr ? 30 : T)) { s.ph = 'juego'; s.t = 0; if (!s.dm) emit(s, 'kgo'); } for (const p of s.p) p.pi = I[p.i] | 0; return s; }
    if (s.ph === 'ronda' && s.t >= 165) { if (s.w >= 0) { s.ph = 'end'; s.t = 0; emit(s, 'over', { w: s.w }); } else { s.ro++; arma(s, s.ro); s.ph = 'intro'; s.t = 0; return s; } } else if (s.ph === 'end' && s.t === 150) emit(s, 'match', { i: s.w });
    if (J) { s.ck++; if (!s.pa.length) { if (s.re > 0) s.re--; else reparte(s); } }
    for (const c of s.ca) c.t--; if (s.ca.length) s.ca = s.ca.filter(c => c.t > 0);
    /* cada uno se mueve */
    for (const p of s.p) {
      const v = J || s.ph === 'ronda' ? I[p.i] | 0 : 0, pr = v & ~p.pi, d = v & 31, D = d > 0 && d < 17 ? DIR[d - 1] : null, b = tiene(s, p.i); p.pi = v; if (p.cd > 0) p.cd--; if (p.im > 0) p.im--; if (p.pp > 0) p.pp--;
      if (p.out) { if (p.cb > 0) p.cb--; const w = .115; p.vx += ((D ? D[0] * w : 0) - p.vx) * .14; p.vz += ((D ? D[1] * w : 0) - p.vz) * .14; p.x += p.vx; p.z += p.vz; limite(s, p); p.mv = D ? 1 : 0; if (D) { p.dx = D[0]; p.dz = D[1]; } if (pr & A && !p.cb && J && libre(s, p)) { s.ca.push({ id: ++s.id, x: p.x, z: p.z, o: p.i, t: 780 }); if (s.ca.length > 10) s.ca.shift(); p.cb = 300; emit(s, 'ztira', { i: p.i, x: p.x, z: p.z }); } continue; }
      const jab = s.cn === 1 && !p.sa && zona(s, p, 'jabon'), top = (b ? .098 : .088) * (jab ? 1.12 : 1); let ac = jab ? .035 : .24;
      if (p.st > 0) { p.st--; p.vx *= .965; p.vz *= .965; p.mv = 0; } // patinó con una cáscara
      else if (p.re > 0) { p.re--; p.vx *= .8; p.vz *= .8; p.mv = 0; } // recién se la pasaron: un instante de susto
      else if (p.sa) { p.mv = 0; if (D) { p.vx += D[0] * .0022; p.vz += D[1] * .0022; } }
      else {
        if (D) { p.dx = D[0]; p.dz = D[1]; } if (pr & A && !p.cd && J) { p.ds = 11; p.cd = b ? 80 : 115; emit(s, 'zpique', { i: p.i, x: p.x, z: p.z }); }
        if (p.ds > 0) { p.ds--; p.vx = p.dx * .225; p.vz = p.dz * .225; if (!p.ds) { p.vx *= .5; p.vz *= .5; } } else { p.vx += ((D ? D[0] * top : 0) - p.vx) * ac; p.vz += ((D ? D[1] * top : 0) - p.vz) * ac; } p.mv = D ? 1 : 0;
      }
      p.x += p.vx; p.z += p.vz; if (s.cn === 3 && !p.sa && zona(s, p, 'disco')) { const x = p.x, z = p.z; p.x = x + z * GIRO; p.z = z - x * GIRO; }
      if (p.sa) { p.sa--; const u = p.sa / SALTO; p.y = 4 * 2.5 * u * (1 - u); if (!p.sa) { p.y = 0; emit(s, 'zcae', { i: p.i, x: p.x, z: p.z }); } } else if (s.cn === 2 && J) { const c = zona(s, p, 'cama'); if (c && !p.st) { const sp = Math.sqrt(p.vx * p.vx + p.vz * p.vz), k = sp > .02 ? .125 / sp : 0; p.sa = SALTO; p.vx *= k; p.vz *= k; p.ds = 0; p.y = .01; emit(s, 'zsalta', { i: p.i, x: p.x, z: p.z }); } }
      limite(s, p); if (p.y < 1.15) { choca(s, p); limite(s, p); }
      if (!p.sa && !p.st && J) for (const c of s.ca) { const x = p.x - c.x, z = p.z - c.z; if (c.t < 750 && x * x + z * z < .42) { c.t = 0; p.st = 42; p.ds = 0; const sp = Math.sqrt(p.vx * p.vx + p.vz * p.vz); if (sp < .06) { p.vx = p.dx * .08; p.vz = p.dz * .08; } else { p.vx *= 1.35; p.vz *= 1.35; } emit(s, 'zpatina', { i: p.i, a: c.o, x: p.x, z: p.z }); break; } }
    }
    /* se empujan entre ellos */
    const V = vivos(s); for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) { const a = V[i], b = V[j], x = b.x - a.x, z = b.z - a.z, d2 = x * x + z * z; if (Math.abs(a.y - b.y) > 1 || d2 > .64 || !d2) continue; const d = Math.sqrt(d2), m = (.8 - d) / 2; a.x -= x / d * m; a.z -= z / d * m; b.x += x / d * m; b.z += z / d * m; }
    if (!J) return s; for (const p of V) { limite(s, p); if (p.y < 1.15) choca(s, p); }
    /* la papa pasa de mano */
    for (const b of s.pa) {
      const p = s.p[b.o]; b.u++; if (p.st > 0 && p.st < 40 || p.re > 0) { /* no puede pasarla */ } else { let e = null, m = p.ds > 0 || p.cd > 60 ? 1.18 : 1.02; m *= m; for (const q of V) { if (q === p || q.im || q.te === p.te || tiene(s, q.i) || Math.abs(q.y - p.y) > .9) continue; const x = q.x - p.x, z = q.z - p.z, d = x * x + z * z; if (d < m) { m = d; e = q; } } if (e) { b.o = e.i; b.d = p.i; if (b.t < 45) b.t = 45; e.re = 16; e.ds = 0; p.im = 50; p.pas++; p.pp = 12; emit(s, 'zpasa', { i: p.i, a: e.i, x: (p.x + e.x) / 2, z: (p.z + e.z) / 2 }); } }
      b.t--; const iv = 7 + (Math.min(420, b.t) * 27 / 420 | 0); if (b.t > 0 && b.u % iv === 0) emit(s, 'ztic', { i: b.o, n: iv });
    }
    const X = s.pa.filter(b => b.t <= 0); if (X.length) { s.pa = s.pa.filter(b => b.t > 0); for (const b of X) explota(s, b); s.re = s.tr ? 90 : 85; }
    if (!s.tr) { const Q = vivos(s), T = new Set(Q.map(p => p.te)); if (T.size < 2) { s.ph = 'ronda'; s.t = 0; s.pa = []; s.gr = Q.length ? Q[0].te : -1; if (s.gr >= 0) { s.pts[s.gr]++; for (const p of Q) p.pl = 1; if (s.pts[s.gr] >= s.to) s.w = s.gr; } emit(s, 'zgana', { te: s.gr }); } } return s;
  }
  /* el fantasma no puede tirar la cáscara justo debajo de alguien ni adentro de una mesa */
  function libre(s, p) { for (const q of s.p) if (!q.out) { const x = q.x - p.x, z = q.z - p.z; if (x * x + z * z < 1.6) return false; } return !tapa(s, p.x, p.z, .3); }
  const tapa = (s, x, z, r) => { for (const o of lugar(s).ob) { if (o.r) { const a = x - o.x, b = z - o.z, m = o.r + r; if (a * a + b * b < m * m) return true; } else if (Math.abs(x - o.x) < o.w + r && Math.abs(z - o.z) < o.d + r) return true; } return Math.abs(x) > s.W - r || Math.abs(z) > s.H - r; };

  /* ---------- la compu: prueba los 16 rumbos y se queda con el que más le conviene ---------- */
  const LV = [{ de: 16, pq: .12, er: .3, ve: 1.2 }, { de: 9, pq: .4, er: .1, ve: 2 }, { de: 5, pq: .85, er: 0, ve: 2.8 }];
  function ai(s, i, lv) {
    const p = s.p[i], C = LV[lv === undefined ? 1 : lv]; if (s.ph !== 'juego') return 0; const ho = (k, n) => hz((s.f / n | 0) * 31 + k, i), b = tiene(s, i), dist = (a, q) => Math.sqrt((a.x - q.x) * (a.x - q.x) + (a.z - q.z) * (a.z - q.z));
    if ((s.f + i * 3) % C.de) return p.pi & 31; const V = vivos(s);
    if (p.out) { const L = V.filter(q => q.te !== p.te && !tiene(s, q.i)), q = L.length ? L[(ho(1, 240) * L.length) | 0] : null; if (!q) return 0; const tx = q.x + q.vx * 26, tz = q.z + q.vz * 26; if (!p.cb && Math.abs(tx - p.x) + Math.abs(tz - p.z) < 1.8 && !(p.pi & A)) return A; return hacia(tx - p.x, tz - p.z); }
    let t = null, best = -1e9, dir = 0; if (b) { let m = 1e9; for (const q of V) if (q.te !== p.te && !tiene(s, q.i)) { const d = dist(p, q) + (q.im ? 1.5 : 0) + (q.y > .5 ? 2 : 0); if (d < m) { m = d; t = q; } } if (!t) return 0; }
    const M = b ? [] : s.pa.map(k => s.p[k.o]).filter(q => q.te !== p.te), cer = M.reduce((a, q) => Math.min(a, dist(p, q)), 99); if (!b && cer > 5.5 && ho(2, 90) < .55) return 0;
    for (let k = 0; k < 17; k++) {
      const D = k ? DIR[k - 1] : [0, 0]; let v = k ? 0 : -.6; for (let j = 1; j < 4; j++) { const x = p.x + D[0] * j * .55, z = p.z + D[1] * j * .55; if (tapa(s, x, z, .36)) { v -= (4 - j) * (k ? 1.6 : 0); if (j === 1) v -= 2; } if (k) for (const c of s.ca) if (Math.abs(c.x - x) + Math.abs(c.z - z) < .9) v -= 1.2 * C.pq + .2; }
      const x = p.x + D[0] * 1.5, z = p.z + D[1] * 1.5; if (b) { const q = Math.min(14, dist(p, t) / .1) * .6, X = t.x + t.vx * q - x, Z = t.z + t.vz * q - z; v -= Math.sqrt(X * X + Z * Z) * 2; }
      else { for (const q of M) { const X = q.x + q.vx * 8 - x, Z = q.z + q.vz * 8 - z, d = Math.sqrt(X * X + Z * Z); v += Math.min(d, 6) * C.ve - (d < 2 ? (2 - d) * 5 : 0); } const ex = s.W - Math.abs(x), ez = s.H - Math.abs(z); v -= Math.max(0, 2 - ex) * 1.3 + Math.max(0, 2 - ez) * 1.3; for (const q of V) if (q !== p) { const d = Math.abs(q.x - x) + Math.abs(q.z - z); if (d < 1.4) v -= .8; } }
      if (k && (p.pi & 31) === k) v += .45; if (C.er) v += (hz(s.f * 17 + k, i) - .5) * C.er * 12; if (v > best) { best = v; dir = k; }
    }
    let r = dir; if (!p.cd && !(p.pi & A) && dir && ho(5, C.de) < C.pq) { const D = DIR[dir - 1]; if (b) { const d = dist(p, t), al = ((t.x - p.x) * D[0] + (t.z - p.z) * D[1]) / (d || 1); if (d < 2.7 && al > .9) r |= A; } else if (cer < 2.1) r |= A; } return r;
  }
  function hacia(x, z) { let k = 0, m = .3; for (let i = 0; i < 16; i++) { const v = x * DIR[i][0] + z * DIR[i][1]; if (v > m) { m = v; k = i + 1; } } return k; }
  return { K: { A }, CN, LI, R, SALTO, GIRO, lugar, make, step, clone, hash, ai, tiene, tapa, vivos };
})();
