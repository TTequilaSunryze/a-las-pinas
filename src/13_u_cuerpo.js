/* ===== CUERPOS EN 3D =====
   Los personajes enteros, articulados, para A LA RED y A LOS CAÑOS: la cabeza es la de los pilotos (14_fondo_autos.js) y la ropa
   sale de la misma ficha (look) que usa el dibujo 2D. Miden unos 2 metros, miran hacia +z y su derecha es +x. */
const Cuerpo = (() => {
  const G = G3, HP = Math.PI / 2, geo = f => { const g = new G.Geo(); f(g); return g.mesh(); }, tube = (...a) => Garage.tube(...a), W = { flaco: .88, normal: 1, atleta: 1.08, grandote: 1.24, curvas: .92 }, K = { bajo: .92, medio: 1, alto: 1.08 }, LA = .31, LL = .34, HI = .76;
  const mz = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const ropa = L => { const bare = L.top === 'cuero', lon = /buzo|camisa|campera|camperacap/.test(L.top), sl = !bare && !/musculosa|delantal|vestido/.test(L.top), pan = /jean|pantalon|jogging|calzas/.test(L.bottom), pol = L.bottom === 'pollera'; return { bare, lon, sl, pan, pol, t: bare ? L.skin : L.topC, lf: L.leaf || ['#c98f42', '#7a4f28', '#d9b67a'] }; };

  /* ---------- piezas: cada una apunta hacia +z desde su articulación ---------- */
  const PZ = {
    torso(g, L) {
      const R = ropa(L), c = R.t, HO = [c, R.lf[0], c, R.lf[1], R.lf[2]], col = L.top === 'futbol' ? i => i % 2 ? L.topC2 : c : L.stripes ? i => i % 2 ? L.topC2 : c : L.top === 'estampada' ? i => HO[i * 3 % 5] : L.top === 'delantal' ? i => i < 2 || i > 9 ? c : '#f1efe8' : c, n = L.top === 'futbol' ? 14 : 12, sd = L.top === 'futbol' || L.stripes;
      g.at(0, 0, 0, 0, [1, 1, .72], q => {
        if (R.pol) { q.cyl(0, -.2, 0, .36, .21, .26, i => i % 2 ? L.bottomC : mz(L.bottomC, '#000000', .1), 12); q.cyl(0, -.205, 0, .365, .355, .05, L.topC2, 12); } else { q.cyl(0, -.12, 0, .215, .225, .18, L.bottomC, 10); }
        q.cyl(0, .04, 0, .215, .275, .33, col, n); q.cyl(0, .37, 0, .275, .13, .09, typeof col === 'function' && !sd ? c : col, n); if (R.bare) q.cyl(0, .02, 0, .235, .235, .05, L.topC2, 10);
      });
      g.cyl(0, .4, 0, .105, .095, .14, L.skin, 8);
      if (/campera$|camperacap/.test(L.top)) { g.poly([[-.075, .43, .13], [.075, .43, .13], [.05, .06, .205], [-.05, .06, .205]], L.topC2, [0, .2, -1]); for (const s of [-1, 1]) g.at(s * .075, .3, .17, 0, 1, q => q.box(0, 0, 0, .05, .16, .04, mz(c, '#ffffff', .18)), 0, s * -.3); }
      if (/estampada|remangada|vestido|musculosa/.test(L.top)) g.poly([[-.09, .44, .13], [.09, .44, .13], [0, .26, .2]], L.skin, [0, .3, -1]); if (L.top === 'camisa') for (let i = 0; i < 3; i++) g.ball(0, .12 + i * .1, .2, .014, .014, .014, L.topC2, 0, 4, 3);
      if (L.top === 'buzo' || L.top === 'camperacap') g.cyl(0, .4, -.02, .17, .14, .08, mz(c, '#ffffff', .12), 9); if (L.tie) { g.box(0, .37, .17, .06, .05, .04, L.tie); g.box(0, .12, .195, .07, .25, .03, L.tie, 0, { t: .6 }); }
      if (L.top === 'vestido') for (let i = 0; i < 9; i++) { const a = i * 2.4; g.ball(Math.sin(a) * .245, .08 + (i * 5 % 9) * .03, Math.cos(a) * .18, .026, .026, .026, L.topC2, 0, 4, 3); }
      if (L.top === 'delantal') g.box(0, -.16, .165, .3, .44, .03, c);
      if (L.extra === 'cadena' || L.gold || L.extra === 'perlas' || R.bare) for (let i = 0; i < 9; i++) { const a = -1.3 + i * .325; g.ball(Math.sin(a) * .13, .4 - Math.cos(a) * .1, .06 + Math.cos(a) * .13, .021, .021, .021, L.extra === 'perlas' ? '#ffffff' : L.gold || R.bare ? '#ffc93a' : '#d8dde6', 0, 4, 3); }
      if (L.raya) for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * TAU; if (Math.cos(a) > .84) continue; const u = [Math.sin(a) * .222, .05, Math.cos(a) * .19], v = [Math.sin(a) * .282, .36, Math.cos(a) * .225]; g.poly([[u[0] - Math.cos(a) * .006, u[1], u[2] + Math.sin(a) * .006], [u[0] + Math.cos(a) * .006, u[1], u[2] - Math.sin(a) * .006], [v[0] + Math.cos(a) * .006, v[1], v[2] - Math.sin(a) * .006], [v[0] - Math.cos(a) * .006, v[1], v[2] + Math.sin(a) * .006]], L.raya, [Math.sin(a), 0, Math.cos(a)]); }
      if (L.extra === 'clavel') g.ball(-.13, .27, .2, .045, .045, .03, '#e5352b', 0, 7, 5); if (L.extra === 'silbato') g.ball(0, .2, .22, .035, .03, .04, '#e5352b', 0, 5, 4); if (L.cord) for (const s of [-1, 1]) g.box(s * .03, -.06, .17, .02, .1, .02, L.cord);
      if (L.extra === 'keytar') g.at(0, .2, -.24, 0, .62, q => { q.box(-.1, -.1, 0, .66, .22, .08, '#e5352b'); q.box(-.1, -.14, -.05, .56, .1, .03, '#ffffff'); q.box(.38, -.06, 0, .34, .1, .06, '#2d2c37'); }, 0, .85);
    },
    /* la pechera del equipo: se pinta del color que le toque */
    pechera(g) { g.at(0, 0, 0, 0, [1, 1, .76], q => { q.cyl(0, -.02, 0, .25, .3, .38, '#ffffff', 12, 21); q.cyl(0, .36, 0, .3, .15, .085, '#ffffff', 12, 21); q.cyl(0, -.03, 0, .262, .262, .035, '#23212e', 12); }); },
    brazo(g, L) { const R = ropa(L), c = R.sl ? R.t : L.skin; g.ball(0, 0, 0, .1, .1, .1, c, 0, 8, 6); if (R.sl && !R.lon) { tube(g, [0, 0, 0], [0, 0, LA * .62], .1, .1, L.top === 'futbol' ? c : L.top === 'estampada' ? R.lf[0] : c, 8); tube(g, [0, 0, LA * .5], [0, 0, LA], .072, .066, L.skin, 8); if (L.top === 'futbol') tube(g, [0, 0, LA * .54], [0, 0, LA * .64], .103, .103, L.topC2, 8); } else tube(g, [0, 0, 0], [0, 0, LA], R.lon ? .094 : .078, R.lon ? .084 : .066, c, 8); },
    ante(g, L, ta) {
      const R = ropa(L), c = R.lon ? R.t : L.skin; g.ball(0, 0, 0, R.lon ? .084 : .068, R.lon ? .084 : .068, .07, c, 0, 7, 5); tube(g, [0, 0, 0], [0, 0, LA * .86], R.lon ? .082 : .066, R.lon ? .078 : .056, c, 8); if (R.lon) tube(g, [0, 0, LA * .76], [0, 0, LA * .88], .084, .084, /campera/.test(L.top) ? (L.topC2 || c) : mz(c, '#000000', .14), 8);
      if (ta && L.manga) for (let i = 0; i < 6; i++) tube(g, [0, 0, .02 + i * .038], [0, 0, .058 + i * .038], .073 - i * .002, .072 - i * .002, i % 2 ? '#14121c' : i ? '#e8902e' : '#b8263c', 7);
      if (L.gloves === 'arquero') { g.ball(0, 0, LA + .03, .125, .085, .13, L.glovesC, 0, 8, 6); tube(g, [0, 0, LA * .72], [0, 0, LA * .95], .088, .092, mz(L.glovesC, '#000000', .3), 8); } else { g.ball(0, 0, LA + .015, .1, .078, .1, L.skin, 0, 8, 6); if (L.gloves === 'vendas') tube(g, [0, 0, LA * .7], [0, 0, LA * .98], .07, .074, '#f1efe8', 7); }
    },
    muslo(g, L) { const R = ropa(L), c = R.pol ? L.skin : L.bottomC, sh = !R.pan && !R.pol; g.ball(0, 0, 0, sh ? .13 : .11, sh ? .13 : .11, .11, c, 0, 8, 6); if (sh) { tube(g, [0, 0, 0], [0, 0, LL * .76], .128, .135, c, 8); tube(g, [0, 0, LL * .5], [0, 0, LL], .088, .078, L.skin, 8); } else tube(g, [0, 0, 0], [0, 0, LL], R.pan ? .112 : .09, R.pan ? .096 : .076, c, 8); },
    canilla(g, L) { const R = ropa(L), c = R.pan ? L.bottomC : L.skin; g.ball(0, 0, 0, R.pan ? .095 : .078, R.pan ? .095 : .078, .08, c, 0, 7, 5); tube(g, [0, 0, 0], [0, 0, LL], R.pan ? .094 : .078, R.pan ? .09 : .06, c, 8); if (L.socks) tube(g, [0, 0, LL * .42], [0, 0, LL], .079, .07, L.socks, 8); },
    zapa(g, L) { const c = L.shoesC, d = mz(c, '#000000', .28); g.box(0, -.075, .06, .17, .055, .34, c === '#ffffff' ? '#c9ced6' : '#f4f2ec'); g.ball(0, -.01, .13, .085, .07, .115, c, 0, 8, 5); g.box(0, -.03, -.03, .15, .11, .18, c, 0, { t: .86 }); g.box(0, .02, .09, .06, .05, .12, d); }
  };
  const clave = F => F.id + F.look.topC + F.look.bottomC + F.look.hatC, pz = (k, F, x) => G.once('cu_' + k + clave(F) + (x || ''), () => geo(g => PZ[k](g, F.look, x))), pech = () => G.once('cu_pech', () => geo(g => PZ.pechera(g)));

  /* ---------- armado ---------- */
  const pt = (M, v) => [M[0] * v[0] + M[4] * v[1] + M[8] * v[2] + M[12], M[1] * v[0] + M[5] * v[1] + M[9] * v[2] + M[13], M[2] * v[0] + M[6] * v[1] + M[10] * v[2] + M[14]];
  function ik(a, t, l, pole, max) { // codo o rodilla: dos tramos de largo l hasta t; si no llega, se estira un poco
    let d = G.sub(t, a), D = Math.hypot(...d) || 1e-3, st = 1; if (D > l * 1.996) st = Math.min(max, D / (l * 1.996)); const A = l * st, dd = Math.min(D, A * 1.998), u = d.map(v => v / D), x = dd / 2, h = Math.sqrt(Math.max(0, A * A - x * x)), e = G.dot(pole, u); let r = pole.map((v, i) => v - u[i] * e); const m = Math.hypot(...r) || 1; r = r.map(v => v / m); return [a.map((v, i) => v + u[i] * x + r[i] * h), a.map((v, i) => v + u[i] * dd), st];
  }
  const seg = (a, b, w, st) => { const d = G.sub(b, a), l = Math.hypot(...d) || 1; return G.mat(a[0], a[1], a[2], Math.atan2(d[0], d[2]), Math.asin(clamp(d[1] / l, -1, 1)), 0, [w, w, st]); };
  /* o: {x,y,z,a hacia dónde mira, p y q giro de todo el cuerpo, hy cadera, ln torso hacia adelante, tw torso girado, sd torso de costado,
         h: manos [izq, der], f: pies [izq, der] (en metros, desde el piso y mirando a +z), fa: punta de cada pie, lk y hp cabeza, ti tinte, pec color de pechera, sc} */
  function put(L, F, o) {
    const k = (K[F.look.height] || 1) * (o.sc || 1), w = W[F.look.body] || 1, hy = o.hy === undefined ? HI : o.hy, B = G.mat(o.x, o.y || 0, o.z, o.a || 0, 0, 0, k), P = o.p || o.q ? G.mul(B, G.mul(G.mat(0, o.pv === undefined ? .9 : o.pv, 0, 0, o.p || 0, o.q || 0), G.mat(0, -(o.pv === undefined ? .9 : o.pv), 0))) : B, op = o.ti ? { ti: o.ti } : null, T = G.mat(o.hx || 0, hy, o.hz || 0, o.tw || 0, -(o.ln || 0), o.sd || 0), add = (m, M, e) => L.push([m, G.mul(P, M), e || op]);
    add(pz('torso', F), G.mul(T, G.mat(0, 0, 0, 0, 0, 0, [w, 1, w]))); if (o.pec) add(pech(), G.mul(T, G.mat(0, 0, 0, 0, 0, 0, [w * 1.02, 1, w * 1.02])), { pc: o.pec, ti: o.ti });
    add(Garage.head(F), G.mul(T, G.mat(0, .87, .02, (o.lk || 0) - (o.tw || 0) * .6, (o.ln || 0) * .75 + (o.hp || 0), 0, 1.02))); const H = o.h || [[-.34, .8, .16], [.34, .8, .16]], Q = o.f || [[-.13, .08, 0], [.13, .08, 0]];
    for (const i of [0, 1]) {
      const s = i ? 1 : -1, S = pt(T, [s * .27 * w, .36, 0]), [e, m, st] = ik(S, H[i], LA, [s * .75, -.5, -.62], 1.75), hip = [(o.hx || 0) + s * .12 * w, hy - .06, o.hz || 0], [kn, an, sl] = ik(hip, Q[i], LL, [s * .12, .1, 1], 1.3);
      add(pz('brazo', F), seg(S, e, 1, st)); add(pz('ante', F, s < 0 ? 1 : 0), seg(e, m, 1, st)); add(pz('muslo', F), seg(hip, kn, 1, sl)); add(pz('canilla', F), seg(kn, an, 1, sl)); const fa = o.fa ? o.fa[i] : 0; add(pz('zapa', F), G.mat(an[0], an[1] + .02, an[2], s * .12, fa, 0));
    }
    return { m: P, hand: i => pt(P, H[i]), foot: i => pt(P, Q[i]) };
  }
  /* correr: ph fase del paso, v de 0 a 1. Devuelve la pose para mezclar con otra */
  function corre(ph, v, bk) {
    const f = [], h = [], fa = []; for (const i of [0, 1]) { const a = ph + (i ? Math.PI : 0), z = Math.sin(a) * .36 * v * (bk ? -1 : 1), y = Math.max(0, Math.cos(a)) * .3 * v; f.push([(i ? 1 : -1) * (.14 - .03 * v), .08 + y, z - .02]); fa.push(-y * 1.6 - (z < -.1 ? .3 * v : 0)); h.push([(i ? 1 : -1) * (.36 - .04 * v), .82 + .12 * v + Math.max(0, -Math.sin(a)) * .16 * v, .1 - Math.sin(a) * .32 * v]); }
    return { f, h, fa, hy: HI - .05 - Math.abs(Math.sin(ph)) * .05 * v + (1 - v) * .03, ln: .24 * v, tw: Math.sin(ph) * .16 * v };
  }
  const lp = (a, b, k) => typeof a === 'number' ? a + (b - a) * k : a.map((v, i) => lp(v, b[i], k)), mezcla = (A, B, k) => { const o = {}; for (const q of new Set([...Object.keys(A), ...Object.keys(B)])) { const d = { hy: HI, h: [[-.34, .8, .16], [.34, .8, .16]], f: [[-.13, .08, 0], [.13, .08, 0]], fa: [0, 0] }[q] || 0; o[q] = lp(A[q] === undefined ? d : A[q], B[q] === undefined ? d : B[q], k); } return o; };
  return { put, corre, mezcla, HI, LA, LL, geo, tube, pt };
})();

/* ===== lo que comparten los juegos de cancha en 3D ===== */
const Cancha3 = (() => {
  const G = G3, SKN = ['#f0c4a0', '#d9a077', '#b9794f', '#8a5636', '#f5d3b5'], CLO = ['#e5352b', '#2558c0', '#ffd23a', '#2fa86a', '#ffffff', '#c86aff', '#ff8a2a', '#6cc4ee', '#23212e', '#ff7ab8'], h1 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }, any = (L, a, b) => L[Math.floor(h1(a, b) * L.length)], tube = (...a) => Garage.tube(...a);
  function person(g, x, y, z, k, arms, col) { const s = any(SKN, k, 3), c = col || any(CLO, k, 7); g.box(x, y, z, .5, .62, .34, c, 0, { t: .86 }); g.ball(x, y + .84, z, .21, .23, .21, s, 0, 6, 4); g.box(x, y + .93, z - .05, .4, .17, .36, any(['#2a1c18', '#5a3a22', '#c99a4a', '#23212e', '#e5352b'], k, 11), 0, { t: .8 }); if (arms) for (const q of [-1, 1]) tube(g, [x + q * .24, y + .5, z], [x + q * .34, y + 1.12, z + .06], .07, .06, s, 4); }
  const plano = (g, x0, z0, x1, z1, y, col, mat) => g.poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col, [(x0 + x1) / 2, y - 5, (z0 + z1) / 2], mat), aro = (g, x, z, r, w, y, col, a0, a1, n) => { n = n || 28; a0 = a0 || 0; a1 = a1 === undefined ? TAU : a1; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n, p = (t, q) => [x + Math.sin(t) * q, y, z + Math.cos(t) * q]; g.poly([p(a, r), p(b, r), p(b, r + w), p(a, r + w)], col, [x, y - 5, z]); } };
  const cielo = () => G.once('cielo', () => { const g = new G.Geo(); g.ball(0, 0, 0, 1, 1, 1, '#ffffff', 14, 16, 10); const A = g.a; for (let i = 0; i < A.length; i += 36) for (let j = 0; j < 12; j++) { const t = A[i + 12 + j]; A[i + 12 + j] = A[i + 24 + j]; A[i + 24 + j] = t; } return g.mesh(true); });
  const tint = (h, a) => [...G.rgb(h), a], ease = k => k * k * (3 - 2 * k), wrap = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
  const roll = (R, vx, vy, vz, r) => { const v = Math.hypot(vx, vz) + Math.abs(vy) * .4; if (v < 1e-5) return; const q = Math.hypot(vx, vz) || 1, a = v / r * .55, c = Math.cos(a), s = Math.sin(a), x = vz / q, z = -vx / q; for (let i = 0; i < 9; i += 3) { const p = [R[i], R[i + 1], R[i + 2]], d = (x * p[0] + z * p[2]) * (1 - c); R[i] = p[0] * c + -z * p[1] * s + x * d; R[i + 1] = p[1] * c + (z * p[0] - x * p[2]) * s; R[i + 2] = p[2] * c + x * p[1] * s + z * d; } };
  const mat3 = (R, x, y, z, k) => [R[0] * k, R[1] * k, R[2] * k, 0, R[3] * k, R[4] * k, R[5] * k, 0, R[6] * k, R[7] * k, R[8] * k, 0, x, y, z, 1];
  /* mezcla para las vistas: partículas, carteles que flotan, avisos y textos grandes */
  const mix = {
    tags: [], cols: [], me: -1, t: 0, yaw: 0,
    base(F) { this.F = F; this.t = 0; this.v = null; this.P = []; this.W = []; this.big = null; this.ann = null; this.shk = 0; this.fl = 0; this.cam = null; this.pt = F.map(f => View.port(f)); this.R = [1, 0, 0, 0, 1, 0, 0, 0, 1]; this.trail = []; this.hype = 0; this.wt = 0; this.k0 = 0; },
    puff(x, y, z, n, col, r, sp, o) { o = o || {}; if (this.P.length > 420) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (.3 + Math.random() * .7), l = (o.l || 26) * (.7 + Math.random() * .6); this.P.push({ x: x + (Math.random() - .5) * .3, y: y + Math.random() * .2, z: z + (Math.random() - .5) * .3, vx: Math.sin(a) * v + (o.vx || 0), vy: (o.up === undefined ? .05 : o.up) * (.5 + Math.random()), vz: Math.cos(a) * v + (o.vz || 0), g: o.g === undefined ? .003 : o.g, r: r * (.6 + Math.random() * .7), l, m: l, col: Array.isArray(col) ? col[Math.random() * col.length | 0] : col, gr: o.gr ? 1 : 0, a: o.a || .95 }); } },
    say3(x, y, z, s, col, sz) { this.W.push({ x, y, z, s, col, sz: sz || 40, t: 0 }); }, note(s, col, d) { this.ann = { s, col, t: 0, d: d || 90 }; }, grande(s, col, d, z) { this.big = { s, col, t: 0, d, z }; },
    partes() { for (const q of this.P) { q.l--; q.x += q.vx; q.y += q.vy; q.z += q.vz; q.vy -= q.g; q.vx *= .94; q.vz *= .94; if (q.y < .05 && q.vy < 0) { q.y = .05; q.vy *= -.3; } } this.P = this.P.filter(q => q.l > 0); for (const w of this.W) w.t++; this.W = this.W.filter(w => w.t < 60); this.shk = this.shk > .2 ? this.shk * .87 : 0; if (this.fl) this.fl--; if (this.big && ++this.big.t > this.big.d) this.big = null; if (this.ann && ++this.ann.t > this.ann.d) this.ann = null; this.hype *= .985; },
    blobsP() { return this.P.map(q => [q.x, q.y, q.z, q.r * (q.gr ? 1.5 - q.l / q.m * .6 : Math.max(.25, q.l / q.m)), q.col, q.a * Math.min(1, q.l / q.m * 1.6), 0]); },
    sin3d(c) { if (G.init()) return false; c.fillStyle = '#1b2436'; c.fillRect(0, 0, VW, VH); txt(c, 'Este navegador no puede dibujar en 3D', VW / 2, 300, 40, '#ffd23a'); txt(c, 'Probá con Chrome o Edge actualizados y la aceleración por hardware prendida.', VW / 2, 350, 26, '#fff', { f: TXT, w: 700 }); return true; },
    letras(c, s, y) {
      this.W.forEach((w, i) => { const q = this.w2[i]; if (!q) return; c.save(); c.globalAlpha = Math.min(1, (60 - w.t) / 14); txt(c, w.s, clamp(q[0], 120, VW - 120), clamp(q[1], 60, VH - 60), w.sz, w.col, { st: w.sz * .26, sc: 1 + Math.max(0, 8 - w.t) * .09 }); c.restore(); });
      if (this.ann) { const a = this.ann; c.save(); c.globalAlpha = Math.min(1, a.t / 6, (a.d - a.t) / 14); txt(c, a.s, VW / 2, y || 200, 50, a.col, { st: 13, sc: 1 + Math.max(0, 8 - a.t) * .05, mw: 1100 }); c.restore(); }
      if (this.big) { const b = this.big, k = Math.min(1, b.t / 7); c.save(); c.globalAlpha = Math.min(1, (b.d - b.t) / 10); txt(c, b.s, VW / 2, s.ph === 'end' ? 170 : 290, s.ph === 'end' ? 78 : b.z, b.col, { sc: 1 + (1 - k) * 1.1, st: b.z * .22, mw: 1180 }); c.restore(); }
    },
    name(i) { const t = this.tags[i]; return t === 'VOS' || !t || t === 'COMPU' ? this.F[i].name : /^J\d/.test(t) ? t + ' ' + this.F[i].name : t; }, dev(i) { return /^J\d/.test(this.tags[i] || '') && this.me < 0; },
    /* de qué lado se mira: el equipo de los que juegan en esta PC, o -1 si hay de los dos (o ninguno) */
    lado(s) { if (this.me >= 0 && this.me < s.p.length) return s.p[this.me].te; const D = s.p.filter(p => this.dev(p.i)); return D.length && D.every(p => p.te === D[0].te) ? D[0].te : -1; },
    /* de la pantalla a la cancha: x a la derecha, y para arriba */
    gira(x, y) { const c = Math.cos(this.yaw), q = Math.sin(this.yaw); return [x * c + y * q, -x * q + y * c]; },
    /* dónde toca el piso el punto de la pantalla */
    piso(px, py) { const C = this.cam; if (!C) return null; const F = G.nrm(G.sub(C.t, C.e)), R = G.nrm(G.crs([0, 1, 0], F)), Y = G.crs(F, R), t = Math.tan(C.f * Math.PI / 360), u = (px / VW * 2 - 1) * t * VW / VH, v = (1 - py / VH * 2) * t, d = [0, 1, 2].map(i => F[i] + R[i] * u + Y[i] * v); if (d[1] > -.02) return [C.e[0] + d[0] * 60, C.e[2] + d[2] * 60]; const k = -C.e[1] / d[1]; return [C.e[0] + d[0] * k, C.e[2] + d[2] * k]; },
    render(c, E, K, sky, fl, L, SH, line) { VFondo.fit(c); G.view(0, 0, 1, 1, K, E, this.t / 60); G.draw([[cielo(), G.mat(...K.e, 0, 0, 0, 1300)]], 0); G.draw([[fl]], 0); G.draw(L, line || .024); G.blobs(SH, this.blobsP()); this.pj = p => { const q = G.spot(p, K, VW / VH); return q && [q[0] * VW, q[1] * VH, q[2]]; }; this.w2 = this.W.map(w => this.pj([w.x, w.y + w.t * .02, w.z])); c.drawImage(G.cv, 0, 0, VW, VH); },
    /* marcador de dos equipos */
    tanteador(c, s, A, B, mid, cols, tm) {
      const w = 600, x = VW / 2 - w / 2, y = 12, h = 62; c.fillStyle = INK; c.beginPath(); c.roundRect(x - 4, y - 4, w + 8, h + 8, 18); c.fill(); for (const k of [0, 1]) { c.fillStyle = cols[k]; c.beginPath(); c.roundRect(k ? VW / 2 + 52 : x, y, w / 2 - 52, h, k ? [0, 15, 15, 0] : [15, 0, 0, 15]); c.fill(); c.fillStyle = 'rgba(10,8,30,.28)'; c.fillRect(k ? VW / 2 + 52 : VW / 2 - 118, y, 66, h); txt(c, (k ? B : A) + '', k ? VW / 2 + 85 : VW / 2 - 85, y + h / 2 + 3, ((k ? B : A) + '').length > 1 ? 37 : 44 * (1 + (this.pop && this.pop[k] || 0) / 16 * .5), '#fff', { st: 9 }); }
      const n = [0, 1].map(k => s.p.filter(p => p.te === k && !p.ex)); for (const k of [0, 1]) { const N = n[k], z = 50, gp = Math.min(z + 4, 176 / N.length); N.forEach((p, i) => { const X = k ? VW / 2 + w / 2 - 8 - z - i * gp : x + 8 + i * gp; c.save(); c.fillStyle = INK; c.beginPath(); c.roundRect(X - 2, y + 4, z + 4, z + 4, 11); c.fill(); c.beginPath(); c.roundRect(X, y + 6, z, z, 10); c.clip(); c.drawImage(this.pt[p.i], X, y + 6, z, z); c.restore(); }); }
      c.fillStyle = '#17152a'; c.fillRect(VW / 2 - 52, y, 104, h); txt(c, mid, VW / 2, y + h / 2 + (tm ? -7 : 2), mid.length > 4 ? 25 : 32, '#ffd23a', { st: 6 }); if (tm) txt(c, tm, VW / 2, y + h - 13, 16, '#cfd6e2', { f: TXT, w: 700, st: 4 });
    }
  };
  return { mix, person, plano, aro, cielo, tint, ease, wrap, roll, mat3, h1, any, CLO, SKN, tube };
})();
