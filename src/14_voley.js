/* ===== A LA RED: MOTOR DE VÓLEY (determinista) =====
   Vóley de 1 contra 1 hasta 4 contra 4: recibir, armar, saltar y rematar, con tres toques por lado.
   Medidas: x a lo ancho, z a lo largo, y para arriba. La red está en z = 0. El equipo 0 juega en z < 0 y el 1 en z > 0.
   Solo usa + - * / y raíz: da lo mismo en todas las PCs.
   Botones de cada cuadro (16 bits): 4 de dirección (0 quieto, 1 a 8) · golpe · armar · saltar · tirarse o bloquear · 4 de puntería a lo ancho · 4 de puntería a lo largo
   Golpe y armar juntos es "jugala" (sm 1), y armar con tirarse, "jugala suave" (sm 2): el jugador va solo a la pelota y hace lo que toque
   (recibir, armar, saltar y rematar, o bloquear). Así juegan las personas; la compu usa los botones sueltos. Sin puntería (0) busca el hueco. */
const Voley = (() => {
  const H = 16, S = 32, J = 64, D = 128, NH = 2.5, R = .3, GB = .0062, GP = .0088, HB = [2.35, 2.1];
  const CN = ['El Club', 'La Playa', 'La Terraza', 'El Glaciar'], LI = [5, 7, 11, 15];
  const D8 = [[0, 1], [.707107, .707107], [1, 0], [.707107, -.707107], [0, -1], [-.707107, -.707107], [-1, 0], [-.707107, .707107]];
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, len = (x, z) => Math.sqrt(x * x + z * z), sg = te => te ? 1 : -1;
  const emit = (s, k, o) => s.ev.push(Object.assign({ k }, o)), rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; }, rf = s => rnd(s, 2001) / 1000 - 1;
  /* tamaño de la cancha según cuántos hay por lado */
  const DIM = m => m < 2 ? [3.7, 5.4] : m < 3 ? [4.3, 6.4] : [5, 7.6];
  const FORM = [[], [[0, .55]], [[-.5, .55], [.5, .55]], [[0, .22], [-.55, .66], [.55, .66]], [[-.5, .22], [.5, .22], [-.5, .7], [.5, .7]]];
  const base = (s, p) => { const m = s.m, f = FORM[m][p.o % m]; return [f[0] * s.W, sg(p.te) * f[1] * s.L]; };

  /* op: li a cuántos puntos · cn cancha · sd semilla · tr práctica · dm demo */
  function make(F, te, rot, op) {
    op = op || {}; const n = F.length, m = n >> 1, [W, L] = DIM(m), s = { f: 0, t: 0, ph: 'intro', n, m, W, L, cn: op.cn | 0, to: op.li || 7, tr: op.tr ? 1 : 0, dm: op.dm ? 1 : 0, rg: (op.sd | 0) ^ 0x2f6e2b1, pts: [0, 0], sv: op.tr ? 0 : rot & 1, ro: [0, 0], w: -1, ra: 0, mk: 0, p: [], b: { x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, on: 0, lt: 0, lp: -1, n: 0, hot: 0, o: 0 }, ev: [] };
    const c = [0, 0]; for (let i = 0; i < n; i++) s.p.push({ i, te: te[i], o: c[te[i]]++, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, d: te[i] ? 4 : 0, ac: 0, at: 0, hi: 0, jh: 0, ch: -1, pi: 0, ax: 0, az: .6, q: 0, pt: 0, rm: 0, bl: 0, ace: 0, rc: 0, sm: 0, sT: 0, pz: 0, au: 0 });
    for (const p of s.p) { const [x, z] = base(s, p); p.x = x; p.z = z; } return s;
  }
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => Object.assign({}, p)); c.b = Object.assign({}, s.b); c.pts = s.pts.slice(); c.ro = s.ro.slice(); c.ev = []; return c; };
  const hash = s => { let h = 2166136261; const a = v => { h = Math.imul(h ^ (v | 0), 16777619); }, d = v => a(Math.round(v * 1e4)); a(s.f); a(s.rg); a(s.t); a(s.w); a(s.pts[0]); a(s.pts[1]); a(s.sv); for (const p of s.p) { d(p.x); d(p.y); d(p.z); d(p.vx); d(p.vz); a(p.ac); a(p.at); a(p.pt); a(p.sm); a(p.sT); } const b = s.b; d(b.x); d(b.y); d(b.z); d(b.vx); d(b.vy); d(b.vz); a(b.n); a(b.lp); a(b.on); return h >>> 0; };
  const server = s => s.p.find(p => p.te === s.sv && p.o === s.ro[s.sv] % s.m);

  /* ---------- la pelota ---------- */
  /* la manda a un punto en T cuadros */
  const lanza = (b, x, y, z, T) => { b.vx = (x - b.x) / T; b.vz = (z - b.z) / T; b.vy = (y - b.y) / T + GB * (T - 1) / 2; };
  /* a qué altura pasa por la red si sale así */
  const paso = b => { if (b.z * b.vz >= 0) return 99; const t = Math.abs(b.z / b.vz); return b.y + b.vy * t - GB * t * (t - 1) / 2; };
  /* tiro al otro lado: rápido si da la altura; si no, más bombeado hasta que pasa */
  function pasa(b, x, z, V, max) { const dx = x - b.x, dz = z - b.z, dy = b.y - R; let T = Math.sqrt(dx * dx + dz * dz + dy * dy) / V; for (let k = 0; k < (max || 14); k++) { lanza(b, x, R, z, T); if (paso(b) > NH + R + .06) return k; T *= 1.09; } return 99; }
  /* cuándo y dónde baja hasta la altura h */
  function cae(b, h) { const v = b.vy + GB / 2, q = v * v + 2 * GB * (b.y - h); if (q < 0) return null; const t = (v + Math.sqrt(q)) / GB; return t < 0 ? null : [t, b.x + b.vx * t, b.z + b.vz * t]; }
  const puede = (s, p) => { const b = s.b; return b.on && s.ph === 'juego' && b.n < 3 && (s.m === 1 || b.lp !== p.i) && (b.z * sg(p.te) > -.35) && !(p.hi > 0); };
  function toca(s, p, k, q) { const b = s.b; p.sm = p.sT = 0; b.n++; b.lp = p.i; b.lt = p.te; b.hot = 0; b.o = 0; p.hi = 14; p.q = q; s.ra++; emit(s, k, { i: p.i, q: Math.round(q * 100), n: b.n, x: b.x, y: b.y, z: b.z }); }

  function recibe(s, p, dist, low) {
    const b = s.b, w = sg(p.te), v = Math.sqrt(b.vx * b.vx + b.vy * b.vy + b.vz * b.vz), last = b.n >= 2, ax = p.ax, az = p.az; let q = cl(1.05 - dist * .42 - (v > .3 ? (v - .3) * 2.1 : 0) - (low ? .18 : 0), 0, 1); const er = (1 - q) * 2.1; toca(s, p, 'vrecibe', q); if (p.rc !== undefined && v > .3) p.rc++;
    if (last) { b.y = Math.max(b.y, .7); pasa(b, ax * s.W * .85 + rf(s) * er, -w * (.3 + az * .62) * s.L, .2 + .06 * q); return; }
    const x = s.m === 1 ? cl(p.x + ax * 1.7, -s.W * .8, s.W * .8) : ax * s.W * .45, z = w * (s.m === 1 ? 1.25 : 1.5); lanza(b, cl(x + rf(s) * er, -s.W - 1, s.W + 1), 2.1, w * Math.max(.6, z * w + rf(s) * er * .8), s.m === 1 ? 82 : 74 - (1 - q) * 12);
  }
  function arma(s, p, dist) {
    const b = s.b, w = sg(p.te), v = Math.sqrt(b.vx * b.vx + b.vy * b.vy + b.vz * b.vz), last = b.n >= 2, q = cl(1.05 - dist * .4 - (v > .25 ? (v - .25) * 4 : 0), 0, 1), er = (1 - q) * 2; toca(s, p, 'varma', q);
    if (last) { pasa(b, p.ax * s.W * .85 + rf(s) * er, -w * (.25 + p.az * .65) * s.L, .18); return; }
    lanza(b, cl((s.m === 1 ? cl(p.x + p.ax * 1.6, -s.W * .85, s.W * .85) : p.ax * s.W * .82) + rf(s) * er, -s.W - .6, s.W + .6), 2.5, w * cl(.85 + rf(s) * er * .5, .45, 3), 58);
  }
  function remata(s, p, dist, soft) {
    const b = s.b, w = sg(p.te), q = cl(1.12 - dist * .85, .15, 1); b.z = w * Math.max(.12, b.z * w); if (soft) { toca(s, p, 'vtoque', q); pasa(b, p.ax * s.W * .85, -w * (.16 + p.az * .3) * s.L, .15); return; }
    toca(s, p, 'vremata', q); const V = .37 + .15 * q, k = pasa(b, cl(p.ax * .94 + rf(s) * (1 - q) * .22, -1.15, 1.15) * s.W, -w * cl(.24 + p.az * .7 + rf(s) * (1 - q) * .15, .15, 1.12) * s.L, V, 11); p.rm++; const r = Math.sqrt(b.vx * b.vx + b.vz * b.vz); b.hot = r > .3 ? 2 : 1; if (k > 90) b.hot = 1; s.ev[s.ev.length - 1].v = Math.round(r * 100);
  }
  /* el hueco más grande del otro lado: [a lo ancho, a lo largo] */
  function hueco(s, p) { const w = sg(p.te), E = s.p.filter(q => q.te !== p.te); let m = -1, o = [0, .6]; for (const x of [-.82, 0, .82]) for (const z of [.12, .55, .92]) { let d = 99; for (const q of E) d = Math.min(d, len(q.x - x * s.W, q.z + w * (.24 + z * .7) * s.L)); if (d > m + .01) { m = d; o = [x, z]; } } return o; }
  /* "jugala": decide qué hacer con la pelota y a dónde ir. Devuelve el punto al que corre, o nada si se mueve con las flechas */
  function juega(s, p, libre, air, dv) {
    const b = s.b, w = sg(p.te), F = b.on ? cae(b, 1) : null, dx = b.x - p.x, dz = b.z - p.z, h = len(dx, dz), by = b.y - p.y, va = (k, a) => { if (p.au && a) [p.ax, p.az] = hueco(s, p); else if (!a) p.ax = p.au ? 0 : p.ax * .4; p.ac = k; p.at = 0; };
    if (F && b.n < 3 && F[2] * w > -.1 && (b.z * w > -.35 || b.vz * w > 0) && (s.m === 1 || b.lp !== p.i)) {
      const A = air || b.n === 2 ? cae(b, 3.15) : null;
      if (air) { const q = Math.sqrt(dx * dx + (dz + w * .2) * (dz + w * .2) + (by - 2.05) * (by - 2.05)); if (!p.ac && b.z * w > -.3 && (q < .62 || q < 1.02 && by < 2.1)) va(p.sm === 2 ? 4 : 3, 1); return A ? [A[1], A[2] + w * .32] : null; }
      if (A && A[0] > 0 && A[2] * w < 3.6) { const x = A[1], z = A[2] + w * .32, ds = len(x - p.x, z - p.z); if (ds < A[0] * .115 + .6) { if (libre && A[0] <= 15 && ds < .9) { p.ac = 0; p.at = 0; p.vy = .122; p.jh = 9; p.y = .001; emit(s, 'vsalta', { i: p.i }); } return [x, z]; } }
      if (b.n === 1 && !b.hot && b.vy < .3) { const G = cae(b, 2.1); if (G) { if (libre && h < .95 && b.y < 2.7 && b.y > 1.2 && b.vy < 0) { let m = null; for (const q of s.p) if (q.te === p.te && q !== p && (!m || q.z * w < m.z * w)) m = q; va(2, 0); if (m) p.ax = cl(m.x / (s.W * .82) + p.ax * .5, -.9, .9); } return [G[1], G[2] + w * .1]; } }
      if (libre) { if (h < 1.15 && b.y < 1.9 && (b.vy < 0 || b.y < 1)) va(1, b.n === 2); else { const Q = cae(b, .5), m = Q ? len(Q[1] - p.x, Q[2] - p.z) : 0; if (Q && Q[0] < 15 && m > 1.15 && m < 3.1 && b.y < 2.2) { if (p.au) [p.ax, p.az] = b.n === 2 ? hueco(s, p) : [0, .6]; p.ac = 6; p.at = 0; p.vx = (Q[1] - p.x) / m * .215; p.vz = (Q[2] - p.z) / m * .215; emit(s, 'vtira', { i: p.i }); } } }
      return [F[1], F[2] + w * .1];
    }
    if (!air && b.on && b.z * w < .2 && p.z * w < 2.5 && b.n) { /* cerca de la red y la tienen ellos: bloqueo a tiempo */
      const A = cae(b, 3.1), at = s.p.find(q => q.te !== p.te && q.y > .2 && q.z * w > -2.8 && len(q.x - b.x, q.z - b.z) < 1.8); if (at && libre && Math.abs(p.x - b.x) < 1.2 && p.z * w < 1.7 && b.y - at.y < 2.9) { p.vy = .122; p.jh = 9; p.ac = 5; p.at = 0; p.y = .001; emit(s, 'vsalta', { i: p.i }); }
      return dv ? null : [cl(A ? A[1] : b.x, -s.W, s.W), w * .62];
    } return null;
  }
  /* saque: pw 0 a 1. De .7 a .9 sale fuerte y adentro; si te pasás, se va larga */
  function saca(s, p, pw) {
    const b = s.b, w = sg(p.te), good = pw >= .7 && pw <= .9; b.on = 1; b.x = p.x; b.y = 2.75; b.z = p.z; b.n = 0; b.lt = p.te; b.lp = p.i; b.o = 1; b.hot = good ? 2 : 0; s.ph = 'juego'; s.t = 0; s.ra = 0; p.hi = 30; p.ac = 8; p.at = 0; p.ch = -1; const over = pw > .9 ? (pw - .9) * 3.2 : 0;
    pasa(b, cl(p.ax * .92 + rf(s) * (good ? .06 : .16), -1.1, 1.1) * s.W, -w * (.34 + p.az * .58 + over) * s.L, .2 + .17 * pw); emit(s, 'vsaca', { i: p.i, g: good ? 1 : 0, pw: Math.round(pw * 100), x: b.x, z: b.z });
  }

  /* ---------- puntos ---------- */
  function punto(s, te, why, i) {
    s.pts[te]++; s.ph = 'punto'; s.t = 0; s.mk = 0; const b = s.b; let who = i === undefined ? -1 : i; if (who >= 0 && s.p[who].te === te) { s.p[who].pt++; if (why === 'ace') s.p[who].ace++; if (why === 'bloqueo') s.p[who].bl++; } else if (why !== 'red' && why !== 'afuera') who = -1;
    emit(s, 'vpunto', { te, i: who, why, x: b.x, z: b.z, ra: s.ra }); if (s.tr) { s.sv = 1 - s.sv; s.ro[s.sv]++; } else if (te !== s.sv) { s.ro[te]++; s.sv = te; } const [a, z] = s.pts, hi = Math.max(a, z), df = Math.abs(a - z); if (!s.tr && hi >= s.to && (df > 1 || hi >= s.to + 3)) { s.ph = 'end'; s.w = a > z ? 0 : 1; emit(s, 'over', { w: s.w }); }
  }
  function pica(s) { // tocó el piso
    const b = s.b, in1 = Math.abs(b.x) <= s.W + R * .7 && Math.abs(b.z) <= s.L + R * .7, sd = b.z < 0 ? 0 : 1; b.y = R; b.vy = Math.abs(b.vy) * .55; b.vx *= .6; b.vz *= .6; emit(s, 'vpica', { x: b.x, z: b.z, in: in1 ? 1 : 0 }); if (s.ph !== 'juego') return;
    if (in1) { const te = 1 - sd; if (b.lt === te) punto(s, te, b.o ? 'ace' : b.bk ? 'bloqueo' : b.fr ? 'remate' : 'toque', b.lp); else punto(s, te, b.o ? 'saque' : b.rd ? 'red' : 'pifie', b.lp); }
    else punto(s, 1 - b.lt, 'afuera', b.lp);
  }

  function step(s, I) {
    s.f++; s.t++; s.ev = []; const b = s.b;
    if (s.ph === 'intro') { const q = s.dm ? 1 : s.tr ? 30 : 200; if (!s.dm && !s.tr && (s.t === 20 || s.t === 80 || s.t === 140)) emit(s, 'kcnt', { n: 3 - (s.t - 20) / 60 }); if (s.t >= q) { s.ph = 'saque'; s.t = 0; if (!s.dm) emit(s, 'kgo'); emit(s, 'vsaque', { i: server(s).i, te: s.sv }); } }
    else if (s.ph === 'punto' && s.t >= (s.dm ? 70 : 125)) { s.ph = 'saque'; s.t = 0; b.on = 0; for (const p of s.p) { p.ac = 0; p.at = 0; p.ch = -1; } emit(s, 'vsaque', { i: server(s).i, te: s.sv }); }
    else if (s.ph === 'end' && s.t === 150) emit(s, 'match', { i: s.w });
    const sv = s.ph === 'saque' ? server(s) : null;
    for (const p of s.p) {
      let v = I[p.i] | 0; const jz = v & S ? v & H ? 1 : v & D ? 2 : 0 : 0, nz = jz && !p.pz, bh = jz || v & H; p.pz = jz; if (jz) v &= ~(H | S | D); const pr = v & ~p.pi, w = sg(p.te), d = v & 15; let dv = d >= 1 && d <= 8 ? D8[d - 1] : null, sg0 = null; p.pi = v; if (v >> 8) { p.ax = ((v >> 8 & 15) - 7.5) / 7.5; p.az = (v >> 12 & 15) / 15; p.au = 0; } else p.au = 1;
      if (nz) { p.sm = jz; p.sT = 130; } else if (p.sT > 0 && !(jz && p.sT < 8) && !--p.sT) p.sm = 0; if (s.ph === 'punto' || s.ph === 'end' || sv === p) p.sm = p.sT = 0;
      if (p.hi > 0) p.hi--; if (p.ac) p.at++; const air = p.y > 0 || p.vy > 0, can = s.ph === 'juego' || s.ph === 'saque' || s.ph === 'intro';
      /* saque */
      if (sv === p) {
        const zz = w * (s.L + .75); p.z += cl(zz - p.z, -.16, .16); p.d = p.te ? 4 : 0; const sx = dv ? dv[0] * .07 : 0; p.vx = sx; p.vz = 0; if (p.ch < 0) p.x = cl(p.x + sx, -s.W * .85, s.W * .85); if (s.t < 24 || Math.abs(zz - p.z) > .3) { p.ch = -1; continue; }
        if (p.ch < 0) { if (pr & H || nz || s.t > 480) { p.ch = 0; } } else { p.ch++; const u = p.ch % 110, pw = u < 55 ? u / 55 : (110 - u) / 55; if (p.au) [p.ax, p.az] = hueco(s, p); if (!bh && s.t <= 480 || p.ch > 220 || (s.t > 480 && p.ch > 40)) saca(s, p, pw); } continue;
      }
      /* moverse */
      let sp = s.m === 1 ? .118 : .108; if (p.sm && s.ph === 'juego') { sg0 = juega(s, p, p.ac === 0 || (p.ac === 1 || p.ac === 2) && p.at > 15, air, dv); if (sg0) { const x = sg0[0] - p.x, z = sg0[1] - p.z, q = len(x, z); dv = q > .1 ? [x / q, z / q] : null; sp *= q < .35 ? .6 : 1.08; } } if (p.ac === 1 || p.ac === 2) sp *= .5; if (p.ac === 7) sp = 0; if (s.ph === 'punto' || s.ph === 'end') sp *= .6;
      if (air) { if (dv) { p.vx = cl(p.vx + dv[0] * .004, -.09, .09); p.vz = cl(p.vz + dv[1] * .004, -.09, .09); } }
      else if (p.ac === 6) { p.vx *= .95; p.vz *= .95; } else { const tx = dv ? dv[0] * sp : 0, tz = dv ? dv[1] * sp : 0, k = .2; p.vx += (tx - p.vx) * k; p.vz += (tz - p.vz) * k; if (dv && d && !p.ac) p.d = d - 1; }
      if (sv && dv === null && s.t < 100 && !air) { const [x, z] = base(s, p), dx = x - p.x, dz = z - p.z, q = len(dx, dz); if (q > .15) { p.vx = dx / q * .09; p.vz = dz / q * .09; } }
      p.x = cl(p.x + p.vx, -s.W - 3, s.W + 3); p.z += p.vz; { const a = p.z * w, lo = p.ac === 5 ? .32 : .42, hi = s.L + 3.6; if (a < lo) { p.z = w * lo; p.vz = 0; } else if (a > hi) p.z = w * hi; }
      if (air) { if ((v & J || p.sm) && p.jh > 0) { p.vy += .0036; p.jh--; } else p.jh = 0; p.y += p.vy; p.vy -= GP; if (p.y <= 0) { p.y = 0; p.vy = 0; if (p.ac && p.ac < 6) { p.ac = 0; p.at = 0; } emit(s, 'vpiso', { i: p.i }); } }
      for (const q of s.p) if (q.i > p.i && q.te === p.te) { const dx = q.x - p.x, dz = q.z - p.z, m = len(dx, dz); if (m < .75 && m > 1e-6) { const k = (.75 - m) * .25; p.x -= dx / m * k; p.z -= dz / m * k; q.x += dx / m * k; q.z += dz / m * k; } }
      /* acciones */
      if (p.ac === 1 && p.at > 24 || p.ac === 2 && p.at > 24 || (p.ac === 3 || p.ac === 4) && p.at > 26 || p.ac === 8 && p.at > 34 || p.ac === 7 && p.at > 26) { p.ac = 0; p.at = 0; } if (p.ac === 6 && p.at > 20) { p.ac = 7; p.at = 0; p.vx *= .3; p.vz *= .3; }
      if (can && (p.ac === 0 || ((p.ac === 1 || p.ac === 2) && p.at > 15))) {
        if (!air) {
          const red = p.z * w < 1.7 && b.on && b.z * w < .2 && s.ph === 'juego';
          if (pr & J || (pr & D && red)) { p.vy = .122; p.jh = 9; p.ac = pr & D ? 5 : 0; p.at = 0; p.y = .001; emit(s, 'vsalta', { i: p.i }); }
          else if (pr & H) { p.ac = 1; p.at = 0; } else if (pr & S) { p.ac = 2; p.at = 0; }
          else if (pr & D && s.ph === 'juego') { let dx = dv ? dv[0] : 0, dz = dv ? dv[1] : 0; if (!dv) { const c = cae(b, .5) || [0, b.x, b.z]; dx = c[1] - p.x; dz = c[2] - p.z; const m = len(dx, dz) || 1; dx /= m; dz /= m; } p.ac = 6; p.at = 0; p.vx = dx * .215; p.vz = dz * .215; if (d) p.d = d - 1; emit(s, 'vtira', { i: p.i }); }
        } else if (pr & H) { p.ac = 3; p.at = 0; } else if (pr & S) { p.ac = 4; p.at = 0; } else if (pr & D) { p.ac = 5; p.at = 0; }
      }
      /* contacto */
      if (p.ac && p.ac < 7 && puede(s, p)) {
        const dx = b.x - p.x, dz = b.z - p.z, h = len(dx, dz), by = b.y - p.y;
        if (p.ac === 1 && p.at <= 15 && h < 1.32 && by < 2.3) recibe(s, p, h, 0);
        else if (p.ac === 2 && p.at <= 15 && h < 1.12 && by > 1 && by < 2.95) arma(s, p, h);
        else if (p.ac === 6 && h < 1.3 && by < 1.35) recibe(s, p, h, 1);
        else if ((p.ac === 3 || p.ac === 4) && p.at <= 14) { const q = Math.sqrt(dx * dx + (dz + w * .2) * (dz + w * .2) + (by - 2.05) * (by - 2.05)); if (q < 1.05) remata(s, p, q, p.ac === 4); }
      }
      if (p.ac === 5 && air && s.ph === 'juego' && b.on && b.lt !== p.te && b.vz * w > 0 && Math.abs(b.z) < Math.abs(b.vz) + .3 && Math.abs(b.x - p.x) < .92 && p.z * w < 1.3 && b.y > p.y + 1.1 && b.y < p.y + 2.8 && !p.hi) {
        const c = 1 - Math.abs(b.x - p.x) / .92, ok = rnd(s, 100) < 42 + c * 48; p.hi = 20; b.n = 0; b.lp = p.i; b.lt = p.te; b.o = 0; b.bk = 1; emit(s, 'vbloquea', { i: p.i, x: b.x, y: b.y, z: b.z, ok: ok ? 1 : 0 });
        if (ok) { b.z = -w * .05; b.vz = -w * (.14 + .1 * c); b.vx = b.vx * .4 + (b.x - p.x) * .05; b.vy = -.02; b.hot = 1; } else { b.vz *= .3; b.vx *= .5; b.vy = .15 + rnd(s, 40) / 1000; b.hot = 0; b.bk = 0; b.lp = -1; }
      }
    }
    /* pelota */
    if (sv && s.ph === 'saque') { const p = sv, q = p.ch >= 0; b.x = p.x + .3 * sg(p.te); b.y = q ? 1.25 : 1.1; b.z = p.z - sg(p.te) * .25; b.vx = b.vy = b.vz = 0; b.hot = 0; b.bk = 0; b.fr = 0; b.rd = 0; }
    else if (b.on) {
      const z0 = b.z; b.x += b.vx; b.y += b.vy; b.z += b.vz; b.vy -= GB; if (b.hot) b.fr = 1; else if (b.n === 0 && !b.bk && b.lt >= 0 && s.ra && b.vz === 0) b.fr = 0;
      if (z0 * b.z <= 0 && z0 !== b.z || Math.abs(b.z) < .08 && Math.abs(b.vz) < .02) {
        const u = Math.abs(b.vz) > 1e-6 ? cl(-z0 / b.vz, 0, 1) : 0, y = b.y - b.vy * (1 - u), sd = z0 < 0 || (z0 === 0 && b.vz > 0) ? -1 : 1;
        if (y < NH + R * .55 && Math.abs(b.x) < s.W + .7 && y > 0) {
          if (y > NH - .12) { b.vz *= .35; b.vx *= .6; b.vy = .05 + rnd(s, 40) / 1000; b.y = NH + R * .6; b.z = -sd * .05; b.hot = 0; b.rd = 0; b.n = 0; b.lp = -1; emit(s, 'vred', { x: b.x, y, f: 1 }); }
          else { b.z = sd * (R * .5); b.vz = sd * Math.min(.035, Math.abs(b.vz) * .12); b.vx *= .35; b.vy = Math.min(b.vy, 0) * .3; b.hot = 0; b.rd = 1; b.fr = 0; emit(s, 'vred', { x: b.x, y, f: 0 }); }
        } else if (s.ph === 'juego') { b.n = 0; if (!b.bk) b.lp0 = b.lp; }
      }
      if (b.y <= R && b.vy < 0) pica(s); const lx = s.W + 7, lz = s.L + 8; if (Math.abs(b.x) > lx) { b.x = cl(b.x, -lx, lx); b.vx *= -.4; } if (Math.abs(b.z) > lz) { b.z = cl(b.z, -lz, lz); b.vz *= -.4; }
    }
    return s;
  }

  /* ---------- la compu ----------
     re: cada cuánto mira · er: cuánto le erra · bl: si bloquea · dv: si se tira · rm: si remata · pw: con qué fuerza saca */
  const LV = [{ re: 20, er: .85, bl: .12, dv: .15, rm: .5, pw: [.35, .3], ap: .45 }, { re: 11, er: .42, bl: .45, dv: .5, rm: .85, pw: [.6, .3], ap: .8 }, { re: 5, er: .16, bl: .8, dv: .85, rm: 1, pw: [.72, .17], ap: 1 }];
  const rumbo = (dx, dz) => { let k = 0, m = -9; for (let i = 0; i < 8; i++) { const v = D8[i][0] * dx + D8[i][1] * dz; if (v > m) { m = v; k = i; } } return k + 1; };
  const punt = (ax, az) => (cl(Math.round(ax * 7.5 + 7.5), 0, 15) << 8) | (cl(Math.round(az * 15), 1, 15) << 12);
  function ai(s, i, lv, M) {
    const p = s.p[i], C = LV[lv === undefined ? 1 : lv], b = s.b, w = sg(p.te), r = Math.random, prv = p.pi; let o = 0, gx = p.x, gz = p.z, go = .16; const press = k => { if (!(prv & k)) o |= k; };
    if (!M.ax || M.f !== s.ph + s.ra) { M.f = s.ph + s.ra; const E = s.p.filter(q => q.te !== p.te); /* apunta al hueco más grande */ let bs = -1; for (let k = 0; k < (lv > 1 ? 9 : lv ? 5 : 2); k++) { const x = r() * 1.7 - .85, z = r() * .85 + .1, d = Math.min(...E.map(q => len(q.x - x * s.W, q.z + w * z * s.L))); if (d > bs) { bs = d; M.ax = x; M.az = z; } } M.ex = (r() - .5) * 2 * C.er; M.ez = (r() - .5) * 2 * C.er; M.go = r(); M.bl = r() < C.bl; M.dv = r() < C.dv; M.rm = r() < C.rm; M.w = 0; M.pw = C.pw[0] + r() * C.pw[1]; M.sw = 30 + r() * 50; }
    let ax = M.ax, az = M.az;
    if (s.ph === 'saque') { if (server(s) === p) { if (p.ch < 0) { if (s.t > M.sw) press(H); if (Math.abs(p.x - M.ax * -s.W * .5) > .3 && s.t < 60) o |= rumbo(M.ax * -s.W * .5 - p.x, 0); } else if (p.ch / 55 < M.pw && p.ch < 54) o |= H; return o | punt(ax, az); } [gx, gz] = base(s, p); }
    else if (s.ph !== 'juego') return 0;
    else {
      const T = s.p.filter(q => q.te === p.te), F0 = cae(b, 1.1), mia = F0 && F0[2] * w > -.1, out = F0 && (Math.abs(F0[1]) > s.W + .5 || Math.abs(F0[2]) > s.L + .5) && b.lt !== p.te && b.n === 0;
      if (mia && F0 && b.n < 3) {
        const L = T.filter(q => (s.m === 1 || q.i !== b.lp) && q.ac !== 7), me = !L.some(q => q !== p && q.sm && len(q.x - F0[1], q.z - F0[2]) < F0[0] * .11 + 1.5) && L.length && L.reduce((a, q) => len(q.x - F0[1], q.z - F0[2]) < len(a.x - F0[1], a.z - F0[2]) - .01 ? q : a, L[0]) === p, fr = T.filter(q => q !== p).sort((a, q) => Math.abs(a.z) - Math.abs(q.z))[0];
        if (me && !(out && M.go < C.ap)) {
          const ex = M.ex, ez = M.ez, A = b.n >= 1 && M.rm ? cae(b, 3.15) : null; let done = false;
          if (A && A[0] > 0 && Math.abs(A[2]) < 3.6 && (b.n === 2 || b.hot === 0 && b.n === 1 && s.m === 1 && Math.abs(A[2]) < 2 && M.go < .5 || b.n === 1 && Math.abs(A[2]) < 1.5 && M.go < .22)) { /* remate */
            const tx = A[1] + ex * .35, tz = A[2] + w * .32, ds = len(tx - p.x, tz - p.z); if (p.y > 0 || ds < A[0] * .105 + .5) {
              done = true; gx = tx; gz = tz; go = .1; if (p.y <= 0 && !p.vy && A[0] <= 15 + ez * 3 && ds < .9) press(J); else if (p.y > 0 || p.vy > 0) { o |= J; const dx = b.x - p.x, dz = b.z + w * .2 - p.z, dy = b.y - p.y - 2.05, q = Math.sqrt(dx * dx + dz * dz + dy * dy); if (q < .62 + r() * .3 || (q < 1 && b.y - p.y < 2)) press(M.go > .88 ? S : H); } }
          }
          if (!done) {
            const st = b.n === 1 && !b.hot && Math.abs(b.vy) < .3, G = st ? cae(b, 2.1) || F0 : F0; gx = G[1] + ex * .5; gz = G[2] + ez * .5 + w * .1; const h = len(b.x - p.x, b.z - p.z);
            if (st && b.n === 1 && fr) { ax = cl(fr.x / (s.W * .82), -.85, .85); } else if (b.n === 1 && s.m === 1) ax = 0; else if (b.n === 0) ax = s.m === 1 ? 0 : cl((r() - .5) * .3, -1, 1);
            if (st) { if (h < .95 && b.y < 2.75 && b.y > 1.2 && b.vy < 0) press(S); } else if (h < 1.15 && b.y < 1.9 && (b.vy < 0 || b.y < 1)) press(H);
            if (M.dv && G[0] < 16 && h > 1.1 && len(gx - p.x, gz - p.z) > 1.15 && len(gx - p.x, gz - p.z) < 3 && b.y < 2.2) press(D);
          }
        } else { /* sin la pelota: el de adelante se prepara para rematar y el resto cubre */
          const f = FORM[s.m][p.o % s.m]; gx = (b.n >= 1 ? f[0] * 1.15 : f[0]) * s.W; gz = w * (b.n >= 1 ? Math.min(f[1], .42) : f[1]) * s.L; }
      } else {
        const T2 = T.slice().sort((a, q) => Math.abs(a.z) - Math.abs(q.z) || a.i - q.i), blk = s.m > 1 && T2[0] === p, E = s.p.filter(q => q.te !== p.te), at = E.find(q => q.y > .2 && Math.abs(q.z) < 2.8 && len(q.x - b.x, q.z - b.z) < 1.8), f = FORM[s.m][p.o % s.m];
        gx = f[0] * s.W + cl(b.x * .22, -1, 1); gz = w * f[1] * s.L; if (blk && b.n >= 1 && M.bl) { const A = cae(b, 3.1) || [0, b.x]; gx = cl(A[1], -s.W, s.W); gz = w * .62; if (at && Math.abs(p.x - b.x) < 1.2 && p.z * w < 1.6 && b.y - at.y < 2.9) press(D); } else if (s.m === 1 && at && M.bl && p.z * w < 1.7) press(D);
      }
    }
    if (M.w > 0 && M.gx !== undefined) { M.w--; } else { M.w = C.re * (.5 + r()) | 0; M.gx = gx; M.gz = gz; } if (len(gx - p.x, gz - p.z) < 1.6) { M.gx = gx; M.gz = gz; }
    const dx = M.gx - p.x, dz = M.gz - p.z; if (len(dx, dz) > go) o |= rumbo(dx, dz); return o | punt(ax, az);
  }
  return { make, step, clone, hash, ai, cae, base, server, sg, D8, CN, LI, H, S, J, D, NH, R, GB, DIM, bits: 65535 };
})();
