/* ===== A LOS PELOTAZOS: MOTOR (determinista) =====
   Una cancha con un arco por lado. Las torres de las esquinas tiran pelotas y cada uno cuida su arco con un autito chocador.
   Cada gol resta una vida; el que se queda sin vidas explota y su arco se cierra. Gana el último que queda.
   Medidas: x a la derecha, z para adelante, el centro es (0, 0). Lado j: n apunta para afuera y t corre a lo largo del arco.
   Solo usa + - * / y raíz sobre tablas redondeadas: da lo mismo en todas las PCs. Nada de seno ni azar externo adentro de step().
   Botones de cada cuadro: 4 bits de velocidad (-7 a 7), patear y acelerar. */
const Pelotas = (() => {
  const K = 16, T = 32, AN = 1024, RB = .55, RC = .95, TOP = .46, AP = 9000;
  const CN = ['El Potrero', 'La Costa', 'La Calesita', 'El Boliche'], LI = [5, 10, 15];
  const r6 = v => Math.round(v * 1e6) / 1e6, DIR = Array.from({ length: AN }, (_, a) => [r6(Math.cos(a * Math.PI * 2 / AN)), r6(Math.sin(a * Math.PI * 2 / AN))]);
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, to = (v, t, k) => v < t ? Math.min(t, v + k) : Math.max(t, v - k), len = (x, z) => Math.sqrt(x * x + z * z);
  const emit = (s, k, o) => s.ev.push(Object.assign({ k }, o)), rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; };
  /* cancha de N lados. A: del centro al arco · h: medio lado · tr: radio de las torres · hl: medio arco · e, hw: medio largo del autito, sin y con las puntas */
  const GEO = {}, geo = N => GEO[N] || (GEO[N] = (() => {
    const A = [10, 11.4, 12.6, 13.6, 14.6][N - 4], tr = [2.5, 2.05, 1.8, 1.6, 1.45][N - 4], e = [.85, .8, .75, .65, .6][N - 4], h = r6(A * Math.tan(Math.PI / N)), R = A / Math.cos(Math.PI / N), g = { N, A, tr, e, h, hl: r6(h - tr), hw: e + RC, n: [], t: [], v: [], va: [], th: [], fv: r6(Math.sqrt(A / 10)), rh: r6(A * .36) };
    for (let j = 0; j < N; j++) { const a = j * 2 * Math.PI / N, b = a + Math.PI / N; g.th.push(a); g.n.push([r6(Math.sin(a)), r6(-Math.cos(a))]); g.t.push([r6(Math.cos(a)), r6(Math.sin(a))]); g.v.push([r6(Math.sin(b) * R), r6(-Math.cos(b) * R)]); g.va.push((Math.round(Math.atan2(Math.cos(b), -Math.sin(b)) / (2 * Math.PI) * AN) + AN) % AN); }
    return g;
  })());

  /* op: li vidas · cn cancha · sd semilla · tr práctica (solo, contra las paredes) · dm demo */
  function make(F, te, rot, op) {
    op = op || {}; const n = F.length, N = op.tr ? 4 : n === 3 ? 6 : Math.max(4, n), s = { f: 0, t: 0, ph: 'intro', N, n, cn: op.cn | 0, tr: op.tr ? 1 : 0, dm: op.dm ? 1 : 0, li: op.li || 15, rg: (op.sd | 0) ^ 0x5bd1e995, id: 0, w: -1, vb: 0, ap: 0, nl: 0, lt: -1, rc: 0, mr: 0, tw: new Array(N).fill(0), sd: new Array(N).fill(-1), p: [], b: [], ev: [] };
    const team = te.some((a, i) => te.indexOf(a) !== i); let S = []; if (op.tr) S = [0, 2]; else if (n === 2) S = [0, 2]; else if (team) { const c = [0, 0]; S = te.map(a => 2 * c[a]++ + a); } else { S = te.map((_, i) => n === 3 ? i * 2 : i); /* de a tres: seis lados y uno de por medio cerrado, así nadie queda peor ubicado */ for (let i = S.length - 1; i > 0; i--) { const j = rnd(s, i + 1), q = S[i]; S[i] = S[j]; S[j] = q; } }
    for (let i = 0; i < n; i++) { const no = op.tr && i > 0 ? 1 : 0; s.p.push({ i, te: te[i], sd: S[i], x: 0, v: 0, hp: s.li, k: 0, kc: 0, pi: 0, st: 0, sh: 0, out: no, no, pl: 0, sv: 0, gl: 0 }); if (!no) s.sd[S[i]] = i; }
    return s;
  }
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => Object.assign({}, p)); c.b = s.b.map(b => Object.assign({}, b)); c.tw = s.tw.slice(); c.sd = s.sd.slice(); c.ev = []; return c; };
  const hash = s => { let h = 2166136261; const a = v => { h = Math.imul(h ^ (v | 0), 16777619); }, d = v => a(Math.round(v * 1e4)); a(s.f); a(s.rg); a(s.t); a(s.w); for (const p of s.p) { d(p.x); d(p.v); a(p.hp); a(p.out); a(p.kc); a(p.st); } for (const b of s.b) { a(b.id); d(b.x); d(b.z); d(b.vx); d(b.vz); } for (const t of s.tw) a(t); return h >>> 0; };
  const alive = s => s.p.filter(p => !p.out), live = (s, j) => { const i = s.sd[j]; return i >= 0 && !s.p[i].out && s.ph !== 'end' ? s.p[i] : null; };
  /* cuántas pelotas puede haber: arranca con pocas y van sumándose */
  const cap = (s, a) => s.tr ? Math.min(4, 1 + (s.t / 900 | 0)) : Math.min(a + (s.n === 3 ? 4 : a === 2 || s.n > 4 ? 2 : 1) + (s.ap ? 2 : 0), (s.n === 3 ? 2 : Math.max(1, s.n - 3)) + (s.t / (s.N > 4 ? 360 : 500) | 0));

  const turn = (b, k) => { const [c, q] = DIR[(k % AN + AN) % AN], x = b.vx; b.vx = x * c - b.vz * q; b.vz = x * q + b.vz * c; };
  /* rebote contra algo redondo que quizá se mueve */
  function round(b, x, z, r, vx, vz) { const dx = b.x - x, dz = b.z - z, d = len(dx, dz); if (d >= r + RB) return false; const nx = d > 1e-6 ? dx / d : 1, nz = d > 1e-6 ? dz / d : 0, q = (b.vx - vx) * nx + (b.vz - vz) * nz; b.x = x + nx * (r + RB); b.z = z + nz * (r + RB); if (q >= 0) return false; b.vx -= 2 * q * nx; b.vz -= 2 * q * nz; return true; }
  const speed = (b, v) => { const q = len(b.vx, b.vz); if (q < 1e-6) { b.vx = v; b.vz = 0; } else { b.vx *= v / q; b.vz *= v / q; } };
  /* rebote en un arco cerrado. Si pica y pica entre paredes, la manda para el lado de alguien */
  function wall(s, G, b, j, d, k) {
    const n = G.n[j], q = b.vx * n[0] + b.vz * n[1]; b.x -= n[0] * (d - (G.A - RB)); b.z -= n[1] * (d - (G.A - RB)); if (q <= 0) return; b.vx -= 2 * q * n[0]; b.vz -= 2 * q * n[1]; b.n++; turn(b, rnd(s, 25) - 12);
    if (b.n > 2) { const L = alive(s); if (L.length) { const p = L[rnd(s, L.length)], m = G.n[p.sd], t = G.t[p.sd], u = (rnd(s, 200) / 100 - 1) * (G.hl - 1), v = len(b.vx, b.vz); if (p.sd !== j) { b.vx = m[0] * G.A + t[0] * u - b.x; b.vz = m[1] * G.A + t[1] * u - b.z; speed(b, v); } b.n = 0; } }
    emit(s, k, { j, x: b.x, z: b.z });
  }
  function boom(s, b) { b.k = 1; for (const q of s.b) if (q !== b && !q.k && q.h <= 0) { const dx = q.x - b.x, dz = q.z - b.z, d = len(dx, dz); if (d < 5 && d > 1e-6) { q.vx += dx / d * .22; q.vz += dz / d * .22; } } emit(s, 'bum', { x: b.x, z: b.z }); }
  function goal(s, G, b, p) {
    b.k = 1; const o = { i: p.i, a: b.la, x: b.x, z: b.z, vx: b.vx, vz: b.vz, ty: b.ty }; if (b.ty === 2) { emit(s, 'pasa', o); return; }
    const n = b.ty === 1 ? 3 : 1; if (s.tr) { s.rc = 0; emit(s, 'pgol', Object.assign(o, { n: 1, hp: p.hp })); return; }
    p.hp = Math.max(0, p.hp - n); const a = b.la >= 0 ? s.p[b.la] : null; if (a && a.te !== p.te) a.gl++; emit(s, 'pgol', Object.assign(o, { n, hp: p.hp })); if (p.hp) return;
    p.out = s.f; p.pl = alive(s).length + 1; p.k = p.sh = 0; emit(s, 'pfuera', { i: p.i, a: a && a.te !== p.te ? a.i : -1, q: alive(s).length }); const L = alive(s); if (new Set(L.map(q => q.te)).size < 2) { s.ph = 'end'; s.t = 0; s.w = L.length ? L[0].te : p.te; for (const q of L) q.pl = 1; emit(s, 'over', { w: s.w }); }
  }
  /* el autito: una pastilla acostada sobre la línea. La punta desvía más que el centro, y si venís corriendo le das efecto */
  function kart(s, G, b, p, j, d) {
    const n = G.n[j], t = G.t[j], D = G.A + .15, u = b.x * t[0] + b.z * t[1], c = cl(u, p.x - G.e, p.x + G.e), du = u - c, dd = d - D, m = len(du, dd), R = RC + RB + (p.k > 0 ? .5 : 0); if (m >= R) return;
    if (b.ty === 2) { boom(s, b); p.st = 80; p.v = 0; emit(s, 'patapum', { i: p.i, x: b.x, z: b.z }); return; }
    const nu = m > 1e-6 ? du / m : 0, nd = m > 1e-6 ? dd / m : -1, v = len(b.vx, b.vz); let vu = b.vx * t[0] + b.vz * t[1] - p.v, vd = b.vx * n[0] + b.vz * n[1]; const q = vu * nu + vd * nd, inc = vd > 0; if (q >= 0 && !(p.k > 0)) return;
    if (q < 0) { vu -= 2 * q * nu; vd -= 2 * q * nd; } vu += p.v * 1.4; if (dd < .35) { vu += cl((u - p.x) / G.hw, -1, 1) * v * .6; if (vd > -.4 * v) vd = -.4 * v; }
    const hit = p.k > 0, w = Math.min(TOP, hit ? Math.max(v, s.vb) + .15 : Math.max(s.vb, v * .92 + Math.abs(p.v) * .12)); b.vx = vu * t[0] + vd * n[0]; b.vz = vu * t[1] + vd * n[1]; speed(b, w); const U = c + nu * R, E = D + nd * R; b.x = U * t[0] + E * n[0]; b.z = U * t[1] + E * n[1];
    b.la = p.i; b.n = 0; b.hot = hit ? 45 : 0; if (inc) { p.sv++; if (s.tr) { s.rc++; s.mr = Math.max(s.mr, s.rc); } } emit(s, hit ? 'patea' : 'ataja', { i: p.i, x: b.x, z: b.z, b: b.id });
  }
  function step(s, I) {
    const G = geo(s.N); s.f++; s.t++; s.ev = [];
    if (s.ph === 'intro') { const q = s.dm ? 1 : s.tr ? 40 : 200; if (!s.dm && !s.tr && (s.t === 20 || s.t === 80 || s.t === 140)) emit(s, 'kcnt', { n: 3 - (s.t - 20) / 60 }); if (s.t >= q) { s.ph = 'play'; s.t = 0; if (!s.dm) emit(s, 'kgo'); } }
    /* autitos */
    for (const p of s.p) {
      if (p.no || p.out) continue; const v = I[p.i] | 0; let a = v & 15; if (a > 7) a -= 16; if (p.st > 0) { p.st--; a = 0; } const tb = (v & T) !== 0, m = G.hl - G.hw + .4; p.v = to(p.v, a / 7 * (tb ? .31 : .2), p.st > 0 ? .05 : tb ? .034 : .024); p.x += p.v; if (p.x > m) { p.x = m; p.v = 0; } else if (p.x < -m) { p.x = -m; p.v = 0; }
      if (p.k > 0) p.k--; if (p.kc > 0) p.kc--; if (v & K && !(p.pi & K) && !p.kc && !p.st) { p.k = 13; p.kc = 44; emit(s, 'empuja', { i: p.i }); } p.pi = v;
      if (s.cn === 1 && s.ph === 'play') { const c = (s.t + Math.round(p.sd * 900 / s.N)) % 900; if (c === 0) emit(s, 'reja', { i: p.i }); p.sh = c < 200 && s.t > c ? 200 - c : 0; } else p.sh = 0;
    }
    /* torres */
    if (s.ph === 'play') {
      if (!s.ap && !s.tr && s.t >= AP) { s.ap = 1; emit(s, 'apuren'); } s.vb = (.15 + Math.min(.1, s.t * (s.N > 4 ? .00002 : .000015)) + (s.ap ? .04 : 0)) * G.fv; if (s.tr) s.vb = .15 + Math.min(.07, s.t * .000008);
      let w = 0; for (let j = 0; j < s.N; j++) if (s.tw[j] > 0) { if (--s.tw[j]) { w++; continue; } const [c, q] = DIR[(G.va[j] + rnd(s, 161) - 80 + AN) % AN], [ix, iz] = DIR[G.va[j]], r = s.cn === 3 ? rnd(s, 100) : 99, v = s.vb * 1.1; s.b.push({ id: ++s.id, ty: r < 18 ? 1 : r < 36 ? 2 : 0, x: G.v[j][0] + ix * (G.tr + RB + .05), z: G.v[j][1] + iz * (G.tr + RB + .05), vx: c * v, vz: q * v, h: 16, la: -1, hot: 0, n: 0, lf: 0, k: 0 }); emit(s, 'sale', { j, x: G.v[j][0], z: G.v[j][1] }); }
      if (s.nl > 0) s.nl--; else if (s.b.length + w < cap(s, alive(s).length)) { let j = rnd(s, s.N); if (j === s.lt || s.tw[j] > 0) j = (j + 1) % s.N; if (!(s.tw[j] > 0)) { s.tw[j] = 60; s.lt = j; s.nl = 40; emit(s, 'avisa', { j }); } }
    } else if (s.ph === 'end') { if (s.t === 130) emit(s, 'match', { i: s.w }); }
    /* pelotas */
    for (const b of s.b) {
      if (b.k) continue; b.x += b.vx; b.z += b.vz; b.lf++; if (b.hot > 0) b.hot--; if (b.h > 0) { b.h--; continue; }
      const v = Math.min(.52, len(b.vx, b.vz)); speed(b, v + (s.vb - v) * (v > s.vb ? .012 : .03)); if (b.ty === 2 && b.lf > 840) { boom(s, b); continue; }
      if (s.cn === 2) { if (round(b, 0, 0, 1.35, 0, 0)) emit(s, 'poste', { x: b.x, z: b.z }); for (let q = 0; q < 4; q++) { const [c, e] = DIR[(s.f * 2 + q * 256) % AN], w = .0122718 * G.rh; if (round(b, c * G.rh, e * G.rh, .75, -e * w, c * w)) emit(s, 'poste', { x: b.x, z: b.z }); } }
      for (let j = 0; j < s.N; j++) if (round(b, G.v[j][0], G.v[j][1], G.tr, 0, 0)) { turn(b, rnd(s, 25) - 12); emit(s, 'torre', { j, x: b.x, z: b.z }); }
      for (let j = 0; j < s.N && !b.k; j++) { const d = b.x * G.n[j][0] + b.z * G.n[j][1]; if (d < G.A - 2.2) continue; const p = live(s, j); if (!p) { if (d > G.A - RB) wall(s, G, b, j, d, 'cerco'); } else if (p.sh > 0) { if (d > G.A - RB && d < G.A + .6) wall(s, G, b, j, d, 'escu'); else if (d > G.A + 1.15) goal(s, G, b, p); } else { kart(s, G, b, p, j, d); if (!b.k && b.x * G.n[j][0] + b.z * G.n[j][1] > G.A + 1.15) goal(s, G, b, p); } }
      if (len(b.x, b.z) > G.A * 1.9) b.k = 1;
    }
    for (let i = 0; i < s.b.length; i++) for (let j = i + 1; j < s.b.length; j++) { const a = s.b[i], b = s.b[j]; if (a.k || b.k || a.h > 0 || b.h > 0) continue; const dx = b.x - a.x, dz = b.z - a.z, d = len(dx, dz); if (d >= 2 * RB || d < 1e-6) continue; const nx = dx / d, nz = dz / d, q = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz, o = (2 * RB - d) / 2; a.x -= nx * o; a.z -= nz * o; b.x += nx * o; b.z += nz * o; if (q < 0) { a.vx += q * nx; a.vz += q * nz; b.vx -= q * nx; b.vz -= q * nz; emit(s, 'choca', { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }); } }
    s.b = s.b.filter(b => !b.k); return s;
  }

  /* ---------- la compu: mira qué pelota llega primero a su arco y va ----------
     re: cada cuánto vuelve a mirar · er: cuánto le erra · tb: si acelera · ki: si patea */
  const LV = [{ re: 24, er: 1.5, tb: 0, ki: .12, v: 5 }, { re: 13, er: .95, tb: .5, ki: .4, v: 7 }, { re: 6, er: .5, tb: 1, ki: .8, v: 7 }];
  function ai(s, i, lv, M) {
    const p = s.p[i], C = LV[lv === undefined ? 1 : lv]; if (p.out || p.no || s.ph === 'end') return 0; const G = geo(s.N), n = G.n[p.sd], t = G.t[p.sd], loc = b => [b.x * t[0] + b.z * t[1], b.x * n[0] + b.z * n[1], b.vx * t[0] + b.vz * t[1], b.vx * n[0] + b.vz * n[1]]; let o = 0;
    if (!(M.w > 0)) {
      M.w = C.re * (.6 + Math.random() * .8) | 0; let m = 1e9, h = null, su = 0; for (const b of s.b) { const [u, d, vu, vd] = loc(b); su += u / s.b.length; if (vd < .02 || d > G.A) continue; const q = (G.A - .9 - d) / vd, e = u + vu * q; if (q < 0 || Math.abs(e) > G.hl + .9 || q + (b.ty === 2 ? 400 : 0) > m) continue; m = q; h = [b, e, q]; }
      if (h && h[2] < 130) { if (M.b !== h[0].id) { M.b = h[0].id; M.e = (Math.random() - .5) * 2 * C.er * (Math.random() < .5 ? 1 : 1.7); M.k = Math.random() < C.ki; } M.g = h[0].ty === 2 ? (h[1] > 0 ? -1 : 1) * G.hl : h[1] + M.e; M.q = h[2]; } else { M.b = 0; M.q = 999; M.g = cl(su * .25, -2, 2) + (Math.random() - .5); }
    } else { M.w--; M.q--; }
    const dx = (M.g || 0) - p.x - p.v * 4; if (Math.abs(dx) > .22) { const f = cl(Math.round(Math.abs(dx) * 9), 2, C.v); o |= (dx > 0 ? f : -f) & 15; if (C.tb && Math.abs(dx) > .16 * Math.max(4, M.q || 0) && Math.random() < C.tb) o |= T; }
    if (M.b && M.k && !p.kc && !(p.pi & K)) for (const b of s.b) if (b.id === M.b) { const [u, d, , vd] = loc(b); if (vd > 0 && d + vd * 7 > G.A - 1.7 && Math.abs(u - p.x) < G.hw + .5) o |= K; }
    return o;
  }
  /* dónde están los caballitos de la calesita */
  const horses = s => { const G = geo(s.N); return [0, 1, 2, 3].map(q => { const k = (s.f * 2 + q * 256) % AN; return [DIR[k][0] * G.rh, DIR[k][1] * G.rh, k / AN * Math.PI * 2]; }); };
  return { make, step, clone, hash, ai, geo, alive, live, horses, CN, LI, K, T, RB, RC, AP };
})();
