/* ===== A LA RED: DIBUJO =====
   Cancha en 3D con los personajes de cuerpo entero (13_u_cuerpo.js). La cámara va atrás de tu equipo; si en esta PC hay gente
   de los dos lados, o es un partido para mirar, va de costado. El motor está en 14_voley.js. */
const VVoley = (() => {
  const G = G3, K = Voley, HP = Math.PI / 2, { person, plano, aro, tint, ease, wrap, roll, mat3, h1, any, CLO, tube } = Cancha3, sol = f => { const g = new G.Geo(); f(g); return g.mesh(); }, INKG = '#23212e';
  const C = [
    { E: { L: [-.35, .9, -.3], fc: '#c9b8a0', sh: [.7, .67, .78], su: [1.05, 1.02, .97], s0: '#6b5a4a', s1: '#a08a70', s2: '#c9b494', rc: '#b98a5a', fr: [80, 400], ni: .4 }, in: '#e2803c', out: '#2f6fb8', gr: '#c99a5c', ln: '#ffffff', song: 'voley' },
    { E: { L: [.42, .85, -.36], fc: '#cfeaf2', sh: [.66, .68, .82], su: [1.07, 1.04, .96], s0: '#2a86d8', s1: '#8fd2f2', s2: '#eafaf6', rc: '#b98a5a', fr: [90, 520], ni: .6 }, in: '#f7e2ae', out: '#efd293', gr: '#e6cb90', ln: '#2f8fe0', song: 'voley' },
    { E: { L: [-.5, .8, -.4], fc: '#3a2f6a', sh: [.62, .6, .86], su: [1.02, .96, 1.04], s0: '#0c0a26', s1: '#33225e', s2: '#a04a7a', rc: '#b98a5a', fr: [90, 420], ni: .25 }, in: '#c2465a', out: '#2f8a7a', gr: '#6a4a48', ln: '#ffffff', song: 'voley' },
    { E: { L: [.35, .85, -.45], fc: '#d6ecf6', sh: [.7, .74, .88], su: [1.05, 1.04, 1.02], s0: '#4f9ed8', s1: '#a8d8f2', s2: '#eef8fc', rc: '#8fb0c0', fr: [90, 520], ni: .8 }, in: '#7cc4ea', out: '#b8e0f2', gr: '#e6f3f8', ln: '#1f4fa8', song: 'voley' }
  ];
  const TX = ['Piso de parqué, tribuna llena y olor a choripán.', 'Arena, sol y el mar atrás. Se juega en patas.', 'De noche, arriba de todo, con la ciudad de fondo.', 'Contra la pared de hielo. Los pingüinos alientan.'];

  /* ---------- canchas ---------- */
  function flats(g, c, W, L) {
    const D = C[c], q = c === 1 ? 420 : c === 0 ? 40 : 300; if (c === 1) { plano(g, -q, -q, q, q, -.9, '#3fb0cf', 12); plano(g, -W - 16, -L - 46, W + 60, L + 46, -.02, D.gr, 11); } else if (c === 2) plano(g, -W - 11, -L - 12, W + 11, L + 12, -.02, D.gr, 11); else plano(g, -q, -q, q, q, -.02, D.gr, 11);
    plano(g, -W - 2.6, -L - 2.8, W + 2.6, L + 2.8, 0, D.out); for (let i = 0; i < 6; i++) plano(g, -W, -L + i * L / 3, W, -L + (i + 1) * L / 3, .012, i % 2 ? D.in : c === 1 ? '#f2da9e' : G.sh ? D.in : D.in, 11);
    const b = .11, l = (x0, z0, x1, z1) => plano(g, x0, z0, x1, z1, .026, D.ln); for (const s of [-1, 1]) { l(s * W - b / 2, -L, s * W + b / 2, L); l(-W, s * L - b / 2, W, s * L + b / 2); if (c !== 1) l(-W, s * L / 3 - b / 2, W, s * L / 3 + b / 2); } if (c !== 1) l(-W, -b / 2, W, b / 2);
  }
  function red(g, W, c) { // red, varillas y postes
    const x = W + .65, H = K.NH, pc = c === 1 ? '#ffd23a' : c === 3 ? '#1f4fa8' : '#e5352b'; for (const s of [-1, 1]) { g.cyl(s * x, 0, 0, .11, .1, H + .12, pc, 10); g.cyl(s * x, 0, 0, .24, .2, .7, c === 1 ? '#2f8fe0' : '#23212e', 10); g.ball(s * x, H + .16, 0, .12, .12, .12, '#ffffff', 0, 7, 5); for (let i = 0; i < 6; i++) g.cyl(s * W, H - .9 + i * .28, 0, .025, .025, .28, i % 2 ? '#ffffff' : '#e5352b', 5); }
    g.box(0, H - .1, 0, x * 2, .1, .05, '#ffffff'); g.box(0, H - 1.02, 0, x * 2, .06, .04, '#ffffff'); const n = Math.round(x * 2 / .24); for (let i = 0; i <= n; i++) g.box(-x + i * x * 2 / n, H - 1, 0, .016, .94, .016, '#f2efe6'); for (let i = 1; i < 5; i++) g.box(0, H - 1 + i * .19, 0, x * 2, .016, .016, '#f2efe6');
  }
  const tribuna = (g, x, z0, z1, s, n, cc) => { for (let r = 0; r < n; r++) g.box(s * (x + r * 1.2), 0, (z0 + z1) / 2, 1.2, .6 + r * .7, z1 - z0, cc[r % cc.length]); };
  const sign = (g, x, y, z, a, w, h, n) => g.at(x, y, z, a, 1, q => q.sign(0, 0, 0, w, h, n));
  function deco(g, c, W, L) {
    red(g, W, c); const X = W + 4.4; /* silla del juez */ g.at(-W - 1.75, 0, 0, Math.PI, 1, q => { for (const [a, b] of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]]) tube(q, [a, 0, b], [a * .7, 1.7, b * .7], .035, .03, '#ffffff', 5); q.box(0, 1.66, 0, .56, .08, .56, '#e5352b'); q.box(.26, 1.74, 0, .06, .5, .56, '#e5352b'); for (let i = 1; i < 5; i++) q.box(-.27, i * .34, 0, .04, .04, .54, '#ffffff'); person(q, 0, 1.74, 0, 5, 0, '#ffffff'); });
    if (c === 0) {
      const w = W + 12, l = L + 14; for (const s of [-1, 1]) { tribuna(g, X, -L - 4, L + 4, s, 4, ['#2558c0', '#e8e4da']); g.box(s * w, 0, 0, .4, 9, l * 2, '#e9dcc0'); g.box(s * w, 0, 0, .44, 1.4, l * 2, '#2f6fb8'); g.box(0, 0, s * l, w * 2, 9, .4, '#e9dcc0'); g.box(0, 0, s * l, w * 2, 1.4, .44, '#2f6fb8'); for (let i = -3; i < 4; i++) g.box(s * (w - .24), 5.4, i * l / 4, .06, 2, 2.6, '#bfe6ff', 2);
        /* aro de básquet */ g.at(0, 0, s * (l - .3), s > 0 ? Math.PI : 0, 1, q => { q.box(0, 3.2, .5, 2.2, 1.4, .1, '#ffffff'); q.box(0, 3.5, .57, .8, .6, .03, '#e5352b'); q.box(0, 3.55, .58, .66, .46, .03, '#ffffff'); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, b = (i + 1) / 10 * TAU; tube(q, [Math.sin(a) * .34, 3.45, .98 + Math.cos(a) * .34], [Math.sin(b) * .34, 3.45, .98 + Math.cos(b) * .34], .03, .03, '#ff7a2a', 4); } q.box(0, 3.2, .1, .3, .3, .8, '#23212e'); });
        sign(g, -w * .5, 5, s * (l - .26), s > 0 ? 0 : Math.PI, 5.6, 1.3, 'red'); sign(g, w * .5, 5, s * (l - .26), s > 0 ? 0 : Math.PI, 5.6, 1.3, 'piñas'); }
      for (let i = -2; i < 3; i++) { g.box(0, 8.2, i * l / 2.6, w * 2, .3, .3, '#8a6a4a'); for (const s of [-1, 1]) { g.box(s * W * .8, 7.9, i * l / 2.6, 1.6, .16, .6, '#fff8dc', 2); } }
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) sign(g, s * (X - .64), .04, -L * .75 + i * L * .5, s > 0 ? HP : -HP, L * .46, .54, ['empanadas', 'kiosco', 'pizza', 'cafe'][(i + (s > 0 ? 1 : 0)) % 4]);
    } else if (c === 1) {
      for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x = s * (W + 5.5 + h1(i, s) * 4), z = -L - 6 + i * (L * 2 + 12) / 8, k = any(['#e5352b', '#2558c0', '#ffd23a', '#2fa86a', '#ff7ab8'], i, s); g.at(x, 0, z, 0, 1, q => { tube(q, [0, 0, 0], [0, 2.4, 0], .05, .05, '#ffffff', 5); q.cyl(0, 2.1, 0, 1.4, 0, .66, e => e % 2 ? k : '#ffffff', 10); }, 0, (h1(i, 3) - .5) * .3); g.box(x + 1.1, .02, z + .5, .7, .05, 1.6, any(CLO, i, s + 4)); }
      for (const [x, z, h] of [[-W - 4.6, -L - 5, 5], [-W - 5.2, L + 6, 5.6], [W + 5, L + 7, 5.2], [W + 6, -L - 8, 4.8], [-W - 9, 0, 6]]) { const d = h1(x, z) - .4; tube(g, [x, 0, z], [x + d * 1.4, h, z], .28, .18, '#a8763c', 7); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.at(x + d * 1.4, h, z, a, 1, u => u.loft([{ z: 0, p: [[-.12, .1], [0, .24], [.12, .1]] }, { z: 1.5, p: [[-.4, .22], [0, .46], [.4, .22]] }, { z: 2.9, p: [[-.06, -.8], [0, -.7], [.06, -.8]] }], () => ['#3f9a48', 0])); } }
      for (const s of [-1, 1]) { g.box(0, 0, s * (L + 15), W * 2.6, .9, .2, '#ffffff'); sign(g, -W * .62, .1, s * (L + 14.85), s > 0 ? 0 : Math.PI, W * 1.1, .74, 'red'); sign(g, W * .62, .1, s * (L + 14.85), s > 0 ? 0 : Math.PI, W * 1.1, .74, 'balneario'); }
      g.at(W + 9.5, 0, L * .1, -HP, 1, q => { q.box(0, 0, 0, 5, 2.4, 3, '#ffd23a'); q.box(0, 2.4, .3, 5.6, .2, 3.8, '#2558c0'); q.box(0, 1, 1.52, 3.6, 1, .06, '#5a3a22'); q.at(0, 2.7, 1.7, Math.PI, 1, u => u.sign(0, 0, 0, 3.6, .9, 'churros')); });
      g.at(-W - 40, -.9, 8, .6, 1.6, u => { u.loft([{ z: -2.6, p: [[-.3, .4], [-.4, 1], [.4, 1], [.3, .4]] }, { z: -1, p: [[-.7, 0], [-.9, .9], [.9, .9], [.7, 0]] }, { z: 1.4, p: [[-.7, 0], [-.9, .9], [.9, .9], [.7, 0]] }, { z: 2.8, p: [[-.1, .3], [-.1, 1.1], [.1, 1.1], [.1, .3]] }], () => ['#e5352b', 0]); tube(u, [0, .8, 0], [0, 4.6, 0], .08, .05, '#fff', 5); for (const s of [-1, 1]) u.poly([[0, 1.3, .1], [0, 4.4, .1], [0, 1.3, 2.4]], '#ffffff', [s, 2, 1]); });
    } else if (c === 2) {
      const w = W + 10.6, l = L + 11.6; for (const s of [-1, 1]) { g.box(s * w, 0, 0, .3, 1.1, l * 2, '#8a5a50'); g.box(0, 0, s * l, w * 2, 1.1, .3, '#8a5a50'); g.box(s * w, 1.1, 0, .4, .12, l * 2, '#d9c4a8'); g.box(0, 1.1, s * l, w * 2, .12, .4, '#d9c4a8'); tribuna(g, X, -L * .8, L * .8, s, 2, ['#5a3f7a', '#46305f']); }
      for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + h1(i, 1) * .1, r = 34 + h1(i, 2) * 34, H = 6 + h1(i, 3) * 26, wd = 5 + h1(i, 4) * 5; g.box(Math.sin(a) * r, -16, Math.cos(a) * r, wd, 16 + H, wd, any(['#2b2450', '#3a2f66', '#241d44', '#4a3a72'], i, 5), 3, { q: 1.6 }); if (h1(i, 6) > .7) g.box(Math.sin(a) * r, H, Math.cos(a) * r, .3, 3, .3, '#ff3a30', 2); }
      sign(g, 0, 2, L + 11.2, 0, 8, 2, 'red'); sign(g, 0, 2, -L - 11.2, Math.PI, 8, 2, 'piñas'); for (const s of [-1, 1]) for (const e of [-1, 1]) { tube(g, [s * (W + 3.4), 0, e * (L + 3.4)], [s * (W + 3.4), 5.6, e * (L + 3.4)], .09, .07, INKG, 6); }
      const N = 13, P = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let k = 0; k < 4; k++) { const [a, b] = [P[k], P[(k + 1) % 4]]; let o = null; for (let i = 0; i <= N; i++) { const u = i / N, p = [lerp(a[0], b[0], u) * (W + 3.4), 5.5 - Math.sin(u * Math.PI) * .9, lerp(a[1], b[1], u) * (L + 3.4)]; if (o) tube(g, o, p, .015, .015, INKG, 3); if (i && i < N) g.ball(p[0], p[1] - .1, p[2], .11, .13, .11, ['#fff2a8', '#ff9ad5', '#8fe3ff'][i % 3], 2, 6, 4); o = p; } }
      g.at(-W - 7, 0, -L - 5, .4, 1, q => { q.cyl(0, 0, 0, 1.2, 1.2, 2.6, '#a8542f', 12); q.cyl(0, 2.6, 0, 1.3, 1.3, .2, '#7a3a20', 12); for (const [a, b] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) tube(q, [a, -.1, b], [a, .2, b], .1, .1, INKG, 5); }); g.at(W + 7.4, 0, L + 6, -2.4, 1, q => { q.box(0, 0, 0, 3, 1, 1.4, '#7a4a3a'); q.box(0, 1, 0, 2.6, .12, 1.1, '#23212e'); for (let i = 0; i < 4; i++) q.ball(-.8 + i * .5, 1.18, 0, .16, .09, .3, '#a8341f', 0, 6, 4); q.box(1.8, 0, 0, .5, 2.6, .8, '#7a4a3a'); });
    } else {
      for (let i = 0; i < 40; i++) { const a = -1.9 + i * .097, r = 30 + h1(i, 1) * 5, x = -Math.cos(a) * r, z = Math.sin(a) * r * 1.25, H = 9 + h1(i, 2) * 8; g.box(x, -1, z, 4.4, H, 5, any(['#cfeafa', '#a8d8f4', '#e6f6fd', '#8fc8ee'], i, 3), 0, { t: .5 + h1(i, 4) * .35 }); if (i % 3 === 0) g.box(x + 2, -1, z + 1, 2, H * .6, 2, '#7ab8e4', 0, { t: .4 }); }
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = 120 + h1(i, 7) * 40; g.at(Math.sin(a) * r, -4, Math.cos(a) * r, a, 1, q => { q.cyl(0, 0, 0, 42, 0, 34 + h1(i, 8) * 26, '#7a93ab', 6); q.cyl(0, 24, 0, 15, 0, 14 + h1(i, 8) * 24, '#ffffff', 6); }); }
      for (const s of [-1, 1]) { g.box(s * (W + 3.7), 0, 0, .2, .7, L * 2, '#1f4fa8'); for (let i = 0; i < 4; i++) sign(g, s * (W + 3.58), .06, -L * .75 + i * L * .5, s > 0 ? HP : -HP, L * .46, .58, ['glaciar', 'red', 'chocolate', 'piñas'][(i + (s > 0 ? 1 : 0)) % 4]); } for (let i = 0; i < 12; i++) { const a = i * 1.7, r = W + 7 + h1(i, 1) * 6; g.ball(Math.sin(a) * r, 0, Math.cos(a) * (r + 4), 1 + h1(i, 2), .5 + h1(i, 3) * .5, 1 + h1(i, 4), '#ffffff', 0, 8, 5); }
      g.at(W + 9, 0, -L - 6, -.7, 1, q => { q.box(0, 0, 0, 4, 2, 3, '#8a5a34'); q.loft([{ z: -1.8, p: [[-2.4, 2], [0, 3.6], [2.4, 2]] }, { z: 1.8, p: [[-2.4, 2], [0, 3.6], [2.4, 2]] }], () => ['#ffffff', 0]); q.box(0, 0, 1.52, .9, 1.5, .06, '#5a3a22'); q.box(-1.2, .8, 1.52, .7, .7, .06, '#ffe27a', 2); });
    }
  }
  function crowd(g, c, W, L, odd) {
    const X = W + 4.4; if (c === 0 || c === 2) { const R = c ? 2 : 4, l = c ? L * .8 : L + 4, n = Math.floor(l * 2 / .92); for (const s of [-1, 1]) for (let r = 0; r < R; r++) for (let i = 0; i < n; i++) if ((i + r) % 2 === odd && h1(i + r * 31, s) > .14) g.at(s * (X + r * 1.2), .6 + r * .7, -l + .5 + i * .92, s > 0 ? -HP : HP, 1, q => person(q, 0, 0, 0, i + r * 40 + s * 97 + 200, h1(i, r + s) > .5)); }
    else if (c === 1) for (let i = 0; i < 26; i++) { if (i % 2 !== odd) continue; const s = i % 4 < 2 ? -1 : 1; g.at(s * (W + 4 + h1(i, 1) * 2.4), 0, (h1(i, 2) - .5) * (L * 2 + 8), s > 0 ? -HP : HP, 1, q => person(q, 0, 0, 0, i + 31, h1(i, 3) > .4)); }
  }
  const world = (m, c) => { const [W, L] = K.DIM(m); return G.once('vol' + m + '_' + c, () => ({ fl: sol(g => flats(g, c, W, L)), de: sol(g => deco(g, c, W, L)), ga: sol(g => { g.box(0, -9, 0, .1, .1, .1, '#000000'); crowd(g, c, W, L, 0); }), gb: sol(g => { g.box(0, -9, 0, .1, .1, .1, '#000000'); crowd(g, c, W, L, 1); }) })); };
  const M = { vol: g => g.ball(0, 0, 0, 1, 1, 1, (i, j) => { const k = (i >> 1) % 3; return j < 2 || j > 5 ? ['#ffd23a', '#ffffff', '#2f6fd8'][(i >> 2) % 3] : ['#ffffff', '#2f6fd8', '#ffd23a'][(k + (j > 3 ? 1 : 0)) % 3]; }, 0, 12, 8), aro: g => aro(g, 0, 0, .8, .2, 0, '#ffffff', 0, TAU, 22), disco: g => aro(g, 0, 0, 0.001, 1, 0, '#ffffff', 0, TAU, 18), mira: g => { aro(g, 0, 0, .42, .1, 0, '#ffffff', 0, TAU, 18); for (let i = 0; i < 4; i++) g.at(0, 0, 0, i * HP, 1, q => plano(q, -.05, .3, .05, .78, 0, '#ffffff')); } }, m = k => G.once('vol_' + k, () => sol(M[k]));

  const V = Object.assign({}, Cancha3.mix, {
    TX, song: c => ['voley', 'voleyplaya', 'voleynoche', 'voleyhielo'][c],
    reset(F) { this.base(F); this.pk = null; this.orb = false; this.pop = [0, 0]; this.gu = 0; },
    tc(s, te) { const p = s.p.find(q => q.te === te); return p && this.cols[p.i] || ['#ff8a2a', '#3aa0e8'][te]; },
    event(e, s, quiet) {
      const S = quiet ? () => { } : (k, p) => Snd.play(k, p), mine = e.i === this.me && this.me >= 0, col = i => this.tc(s, s.p[i].te), v = this.v && e.i !== undefined && this.v[e.i], R = (k, o) => { if (!quiet && window.Rel) Rel.di(k, o); }, nm = i => this.F[i].name;
      switch (e.k) {
        case 'kcnt': S('beep'); this.grande(e.n + '', '#fff', 56, 190); break;
        case 'kgo': S('silbato'); S('cheer'); this.grande('¡A LA RED!', '#ffd23a', 72, 96); R('voley_go'); break;
        case 'vsaca': S(e.g ? 'vremate' : 'vgolpe'); if (v) v.sq = 12; this.puff(e.x, 2.6, e.z, e.g ? 9 : 4, ['#ffffff', '#ffe27a'], .16, .1, { l: 16 }); if (e.g && !quiet) this.say3(e.x, 3.3, e.z, '¡POTENTE!', '#7df09a', 32); break;
        case 'vrecibe': S('vgolpe', e.q > 60 ? 0 : 1); if (v) v.hit = 1; this.puff(e.x, e.y, e.z, 4, e.q > 60 ? '#ffffff' : '#ffb03a', .13, .07, { l: 14 }); if (mine && !quiet && e.n < 3) this.say3(e.x, e.y + 1.3, e.z, e.q > 80 ? '¡PERFECTA!' : e.q > 50 ? 'Bien' : 'Se fue corta', e.q > 80 ? '#7df09a' : e.q > 50 ? '#fff' : '#ffb03a', 28); break;
        case 'varma': S('varma'); if (v) v.hit = 1; this.puff(e.x, e.y, e.z, 5, ['#8fe3ff', '#ffffff'], .12, .06, { l: 16 }); break;
        case 'vremata': S('vremate', e.q > 60 ? 1 : 0); if (v) v.hit = 1; this.shk = Math.max(this.shk, e.q > 60 ? 7 : 4); this.hype = Math.min(1, this.hype + .3); this.puff(e.x, e.y, e.z, 12, [col(e.i), '#ffffff', '#ffe27a'], .24, .17, { l: 20 }); if (e.q > 70 && !quiet) this.say3(e.x, e.y + .9, e.z, '¡PUM!', '#ffd23a', 40); if (e.q > 80) R('remate', { n: nm(e.i), p: .35 }); break;
        case 'vtoque': S('varma'); if (v) v.hit = 1; break;
        case 'vbloquea': S(e.ok ? 'vremate' : 'vgolpe', 1); this.shk = Math.max(this.shk, 6); this.puff(e.x, e.y, e.z, 14, ['#ffffff', col(e.i)], .22, .16, { l: 20 }); this.hype = 1; if (e.ok && !quiet) { this.say3(e.x, e.y + .9, e.z, '¡BLOQUEO!', '#8fe3ff', 44); R('bloqueo', { n: nm(e.i), p: .8 }); } break;
        case 'vsalta': S('salto'); this.puff(s.p[e.i].x, .1, s.p[e.i].z, 4, ['#ffffff', '#d9dde4'], .14, .07, { l: 14, up: .02 }); break; case 'vpiso': this.puff(s.p[e.i].x, .08, s.p[e.i].z, 3, s.cn === 1 ? '#efd293' : '#ffffff', .12, .06, { l: 12, up: .02 }); break;
        case 'vtira': S('sw', 1); this.puff(s.p[e.i].x, .2, s.p[e.i].z, 8, s.cn === 1 ? ['#efd293', '#d9b878'] : ['#ffffff', '#d9dde4'], .2, .1, { l: 22 }); break;
        case 'vred': S('vred'); this.nt = { x: e.x, t: 16 }; if (!quiet) this.say3(e.x, 3.2, 0, e.f ? '¡LA FAJA!' : 'RED', '#fff', 30); break;
        case 'vpica': S('vpica'); this.puff(e.x, .1, e.z, 10, s.cn === 1 ? ['#efd293', '#d9b878', '#fff'] : ['#ffffff', '#d9dde4'], .2, .12, { l: 24 }); break;
        case 'vsaque': this.sv = e.i; break;
        case 'vpunto': {
          this.pop[e.te] = 16; S('silbato'); S('cheer'); this.hype = 1; const c = this.tc(s, e.te), w = e.i >= 0 ? nm(e.i) : '', me = this.lado(s), T = { ace: '¡ACE!', remate: '¡PUNTAZO!', bloqueo: '¡BLOQUEO!', afuera: '¡AFUERA!', red: '¡A LA RED!', saque: 'SAQUE MALO', pifie: 'NO LLEGÓ NADIE', toque: '¡PUNTO!' }[e.why] || '¡PUNTO!'; if (quiet) break;
          this.note(T + (w && /ace|remate|bloqueo|toque/.test(e.why) ? ' de ' + w : ''), me < 0 ? c : me === e.te ? '#7df09a' : '#ff8a7a', 96); const to = s.to, [a, b] = s.pts, hi = Math.max(a, b); if (!s.tr && s.w < 0 && hi === to - 1 && a !== b) R('matchpoint', { p: 1 }); else if (e.ra > 9) R('largo', { p: 1 }); else R('v_' + e.why, { n: w, p: .8 }); if (s.dm) break; break; }
        case 'over': this.wt = 0; if (quiet) break; { const L = s.p.filter(p => p.te === e.w), mi = this.lado(s); S('silbato'); S('cheer'); this.grande(mi === e.w ? '¡GANARON!' : L.length > 1 ? `¡GANÓ EL EQUIPO DE ${nm(L[0].i)}!` : `¡GANÓ ${nm(L[0].i)}!`, mi === e.w ? '#7df09a' : '#ffd23a', 130, 100); if (L.length === 1 && mi === e.w) this.big.s = '¡GANASTE!'; R('gano', { n: L.map(p => nm(p.i)), p: 1 }); } break;
      }
    },
    tick(s) {
      this.t++; const t = this.t, b = s.b; if (!this.v || this.v.length !== s.p.length) this.v = s.p.map(p => ({ x: p.x, y: p.y, z: p.z, a: p.te ? Math.PI : 0, ph: p.i, sp: 0, hit: 0, sq: 0, lk: 0, bk: 0, po: null })); if (s.ph === 'end') this.wt++;
      s.p.forEach((p, i) => {
        const v = this.v[i], q = (k, f) => { const d = p[k] - v[k]; v[k] = Math.abs(d) > 1.5 ? p[k] : v[k] + d * f; }; q('x', .75); q('y', .9); q('z', .75); const sp = Math.hypot(p.vx, p.vz), w = K.sg(p.te); v.sp += (Math.min(1, sp / .1) - v.sp) * .25; v.hit *= .86; if (v.sq > 0) v.sq--;
        let a = p.te ? Math.PI : 0; if (s.ph === 'juego') { const dx = b.x - p.x, dz = b.z - p.z; a = Math.abs(b.z * w) < 90 && b.z * w > -1 ? Math.atan2(dx, dz) : Math.atan2(clamp(dx, -3, 3), -w * 4); if (p.ac === 3 || p.ac === 4 || p.ac === 5) a = Math.atan2(p.ac === 5 ? 0 : p.ax * 2.4, -w * 4); if (p.ac === 6 || p.ac === 7) a = p.ac === 6 ? Math.atan2(p.vx, p.vz) : v.a; } else if (s.ph === 'end') a = s.w === p.te ? this.yaw + Math.PI : p.te ? Math.PI : 0; else if (sp > .03) a = Math.atan2(p.vx, p.vz);
        v.a += wrap(a - v.a) * (p.ac === 6 ? .6 : .2); const fw = p.vx * Math.sin(v.a) + p.vz * Math.cos(v.a); v.bk = fw < -.02 ? 1 : 0; v.ph += v.sp * .3; v.lk += (clamp(wrap(Math.atan2(b.x - p.x, b.z - p.z) - v.a), -1, 1) - v.lk) * .2; v.hp = s.ph === 'juego' ? clamp(-(b.y - 1.6) / (3 + Math.hypot(b.x - p.x, b.z - p.z)) * .9, -.7, .4) : 0;
        const P = this.pose(s, p, v); v.po = v.po ? Cuerpo.mezcla(v.po, P, p.ac === 3 && p.at < 8 || v.sq > 6 ? .75 : .38) : P;
      });
      const sm = Math.hypot(b.vx, b.vz); roll(this.R, b.vx, b.vy, b.vz, .5); if (b.on && b.hot) { const c = b.lt >= 0 ? this.tc(s, b.lt) : '#ffffff'; this.puff(b.x, b.y, b.z, b.hot, b.hot > 1 ? [c, '#ffffff', c] : ['#ffffff'], b.hot > 1 ? .34 : .2, .01, { l: 16, up: 0, g: 0, a: .8 }); } else if (b.on && sm > .1 && t % 2) this.puff(b.x, b.y, b.z, 1, '#ffffff', .11, 0, { l: 10, up: 0, g: 0, a: .5 });
      if (this.nt && --this.nt.t <= 0) this.nt = null; for (const k of [0, 1]) if (this.pop[k]) this.pop[k]--; this.partes(); this.eye(s);
    },
    pose(s, p, v) {
      const C0 = Cuerpo.corre(v.ph, v.sp, v.bk), rd = { hy: .66, h: [[-.26, .86, .36], [.26, .86, .36]], f: [[-.19, .08, .05], [.19, .08, -.05]], fa: [0, 0], ln: .3, tw: 0, p: 0, dy: 0 }, w = K.sg(p.te), t = this.t, up = p.y > .02 || p.vy > 0, a = p.at, col = [[-.15, .3, -.12], [.15, .22, -.24]]; let o = Cuerpo.mezcla(rd, Object.assign({ p: 0, dy: 0 }, C0), Math.min(1, v.sp * 1.2));
      if (s.ph === 'end') { if (s.w === p.te) { const j = Math.abs(Math.sin(t * .13 + p.i)); return { hy: .74 + j * .04, h: [[-.42, 1.85 + j * .25, .15], [.42, 1.85 + j * .25, .15]], f: [[-.16, .08, 0], [.16, .08, 0]], fa: [0, 0], ln: -.08, tw: Math.sin(t * .1 + p.i) * .2, p: 0, dy: j * .45 }; } return { hy: .68, h: [[-.3, .62, .22], [.3, .62, .22]], f: [[-.14, .08, 0], [.14, .08, 0]], fa: [0, 0], ln: .5, tw: 0, p: 0, dy: 0, hp: .35 }; }
      if (s.ph === 'saque' && K.server(s) === p) { const c = p.ch >= 0 ? Math.min(1, p.ch / 14) : 0; return { hy: .72 - c * .06, h: [[-.3, 1 + c * .25, .3], [.34, .85 + c * 1.1, .15 - c * .55]], f: [[-.14, .08, .16], [.16, .08, -.18]], fa: [0, 0], ln: -.08 * c, tw: .45 * c, p: 0, dy: 0 }; }
      if (v.sq > 0 || p.ac === 8) return { hy: .75, h: [[-.3, .9, .1], [0, v.sq > 7 ? 2.2 : 1.1, .6]], f: [[-.14, .08, .16], [.16, .12, -.3]], fa: [0, -.5], ln: .3, tw: -.4, p: 0, dy: 0 };
      if (p.ac === 1) { const k = Math.min(1, a / 7), y = .66 + k * .22 + v.hit * .42; return Object.assign(o, { hy: .56 + k * .06 + v.hit * .12, h: [[-.06, y, .64], [.06, y, .64]], ln: .34 - v.hit * .2, tw: 0 }); }
      if (p.ac === 2) { const y = 1.96 + v.hit * .5; return Object.assign(o, { hy: .68 + v.hit * .1, h: [[-.17, y, .4], [.17, y, .4]], ln: 0, tw: 0, hp: -.3 }); }
      if (p.ac === 6) return { hy: HY, h: [[-.12, 2.1, .1], [.12, 2.1, .1]], f: [[-.14, .1, -.1], [.14, .06, -.02]], fa: [-.9, -.9], ln: 0, tw: 0, p: -1.35, dy: -.62, hp: -.5 }; if (p.ac === 7) { const k = Math.min(1, a / 22); return { hy: HY - .1 * (1 - k), h: [[-.3, .9 + (1 - k), .3], [.3, .9 + (1 - k), .3]], f: [[-.16, .1, 0], [.16, .08, 0]], fa: [0, 0], ln: .3 * k, tw: 0, p: -1.35 * (1 - k * k), dy: -.62 * (1 - k * k) }; }
      if (up) {
        if (p.ac === 5) return { hy: HY + .04, h: [[-.26, 2.5, .3], [.26, 2.5, .3]], f: col, fa: [-.6, -.6], ln: .04, tw: 0, p: 0, dy: 0 }; if (p.ac === 4) return { hy: HY, h: [[-.35, 1.3, .3], [.12, 2.35, .45]], f: col, fa: [-.6, -.6], ln: .05, tw: -.2, p: 0, dy: 0 };
        if (p.ac === 3) return a < 4 ? { hy: HY, h: [[-.35, 1.2, .3], [.12, 2.35, .4]], f: col, fa: [-.7, -.7], ln: .1, tw: -.15, p: 0, dy: 0 } : { hy: HY, h: [[-.38, .95, -.05], [-.05, 1.05, .55]], f: [[-.15, .24, .12], [.15, .28, -.1]], fa: [-.4, -.4], ln: .55, tw: -.5, p: 0, dy: 0 };
        return { hy: HY, h: [[-.24, 2.1, .48], [.42, 1.8, -.42]], f: [[-.14, .24, -.22], [.15, .34, -.34]], fa: [-.7, -.8], ln: -.2, tw: .5, p: 0, dy: 0 };
      }
      if (s.ph === 'punto' && s.pts[0] + s.pts[1] && s.b.lt >= 0) { const g = s.sv === p.te; if (g && v.sp < .3) { const j = Math.abs(Math.sin(t * .16 + p.i)); return { hy: .74, h: [[-.42, 1.2, .2], [.3, 1.8 + j * .3, .25]], f: [[-.16, .08, 0], [.16, .08, 0]], fa: [0, 0], ln: 0, tw: 0, p: 0, dy: j * .25 }; } if (!g) o.hp = .3; } return o;
    },
    /* cámara: atrás de tu equipo, o de costado */
    eye(s) {
      const te = this.lado(s), b = s.b, on = b.on && s.ph !== 'saque' ? 1 : 0, x = clamp(b.x, -s.W, s.W), z = clamp(b.z, -s.L, s.L); let e, q, f, yw;
      if (this.orb) { const a = this.t * .003 + 1, d = s.L + 9; yw = a + Math.PI; e = [Math.sin(a) * d, 6.2, Math.cos(a) * d * 1.05]; q = [0, 1.4, 0]; f = 46; }
      else if (te >= 0) { const w = K.sg(te), i = this.me >= 0 ? this.me : -1, px = i >= 0 ? this.v[i].x : 0, sa = i >= 0 && s.ph === 'saque' && K.server(s).i === i ? 1 : 0; yw = te ? Math.PI : 0; e = [px * .34 + x * .12 * on, 6.7 + s.m * .25 + sa * .5, w * (s.L + 7.1 + sa * 2.7)]; q = [px * .2 + x * .2 * on, 1 + (on ? clamp(b.y - 3, 0, 4) * .18 : 0), w * (sa * 1.5 - s.L * .16)]; f = 48; }
      else { yw = -HP; e = [s.W + 10.4, 6.6, z * .14 * on]; q = [0, 1.35 + (on ? clamp(b.y - 3, 0, 4) * .12 : 0), z * .14 * on]; f = 32 + s.L * 2.1; }
      if (s.ph === 'intro' && !s.tr && !s.dm && !this.orb) { const u = ease(Math.min(1, s.t / 140)), a = yw + (1 - u) * 1.7, d = Math.hypot(e[0] - q[0], e[2] - q[2]) * (1 + (1 - u) * .25); e = [q[0] - Math.sin(a) * d, e[1] + (1 - u) * 3, q[2] - Math.cos(a) * d]; }
      if (s.ph === 'end' && !this.orb && s.w >= 0) { const L = s.p.filter(p => p.te === s.w), cx = L.reduce((a, p) => a + p.x, 0) / L.length, cz = L.reduce((a, p) => a + p.z, 0) / L.length, u = ease(Math.min(1, Math.max(0, this.wt - 20) / 70)), o = yw + Math.sin(this.wt * .01) * .4, d = 6.5 + L.length * .8, E = [cx - Math.sin(o) * d, 3.2, cz - Math.cos(o) * d], T = [cx, 1.3, cz]; e = e.map((v, i) => v + (E[i] - v) * u); q = q.map((v, i) => v + (T[i] - v) * u); }
      this.yaw = yw; const k = this.cam && Math.hypot(this.cam.b[0] - e[0], this.cam.b[2] - e[2]) < 6 && s.ph !== 'intro' ? .12 : 1, B = k < 1 ? this.cam.b.map((v, i) => v + (e[i] - v) * k) : e, T = k < 1 ? this.cam.u.map((v, i) => v + (q[i] - v) * k) : q, j = () => (Math.random() - .5) * this.shk * .022; this.cam = { b: B, u: T, e: [B[0] + j(), B[1] + j(), B[2] + j()], t: [T[0] + j(), T[1], T[2] + j()], f };
    },
    world(c, s) {
      const b = s.b, t = this.t, W = world(s.m, s.cn), L = [], SH = [], jp = (a, k) => Math.abs(Math.sin(t * (.09 + this.hype * .1) + a)) * (.06 + this.hype * .32) * k; L.push([W.de], [W.ga, G.mat(0, jp(0, 1), 0)], [W.gb, G.mat(0, jp(1.4, 1), 0)]);
      if (s.cn === 3) for (let i = 0; i < 16; i++) { const q = i % 2 ? 1 : -1; L.push([Garage.m('pinguino'), G.mat(q * (s.W + 4.6 + (i % 3) * .5), jp(i, 1), -s.L + 1 + (i >> 1) * s.L * .27, -q * HP, 0, Math.sin(t * .12 + i) * .12, 1.05)]); }
      /* dónde va a caer */
      if (b.on && s.ph === 'juego') { const q = K.cae(b, K.R); if (q && q[0] > 3 && (b.vy < .06 || b.y > 1.5)) { const o = Math.abs(q[1]) > s.W + .2 || Math.abs(q[2]) > s.L + .2, k = Math.min(1.6, .45 + q[0] * .016), cl = o ? '#ff6a5a' : '#ffffff', M0 = (r, y) => G.mat(q[1], y, q[2], 0, 0, 0, [r, 1, r]); L.push([m('aro'), M0(.62, .05), { ti: tint(cl, 1), no: 1 }], [m('aro'), M0(.62 + k, .052), { ti: tint(o ? '#ff6a5a' : '#ffe27a', 1), no: 1 }]); } SH.push([b.x, .06, b.z, .42, .42, 0]); }
      /* tu mira */ const me = this.me; if (me >= 0 && !this.noHud && /juego|saque/.test(s.ph) && this.ai) { const [x, z] = this.ai; L.push([m('mira'), G.mat(x, .055, z, this.yaw + t * .01), { ti: tint('#8fe3ff', 1), no: 1 }]); }
      s.p.forEach((p, i) => { const v = this.v[i], P = v.po, c = this.tc(s, p.te); SH.push([v.x, .05, v.z, .46, .46, 0]); L.push([m('aro'), G.mat(v.x, .035, v.z, 0, 0, 0, [.62, 1, .62]), { ti: tint(i === me ? '#ffffff' : c, 1), no: 1 }]); if (i === me) L.push([m('aro'), G.mat(v.x, .034, v.z, 0, 0, 0, [.78, 1, .78]), { ti: tint(c, 1), no: 1 }]); Cuerpo.put(L, this.F[i], Object.assign({}, P, { x: v.x, y: v.y + (P.dy || 0), z: v.z, a: v.a, lk: p.ac === 6 ? 0 : v.lk * .8, hp: (P.hp || 0) + (v.hp || 0) })); });
      const y = Math.max(b.y, K.R); L.push([m('vol'), mat3(this.R, b.x, y, b.z, K.R)]); this.render(c, C[s.cn].E, this.cam, 0, W.fl, L, SH); this.hd = s.p.map((p, i) => this.pj([this.v[i].x, this.v[i].y + 2.45, this.v[i].z]));
    },
    /* por dónde apunta el mouse, y la puntería que le corresponde */
    apunta(s, i, px, py) { const q = this.piso(px, py), p = s.p[i]; if (!q) return [0, .6]; const x = clamp(q[0], -s.W * .98, s.W * .98), z = clamp(Math.abs(q[1]), s.L * .2, s.L * .97) * (q[1] < 0 ? -1 : 1); this.ai = [x, z]; return [x / s.W, clamp((Math.abs(z) / s.L - .24) / .7, 0, 1)]; },
    draw(c, s) {
      if (this.sin3d(c)) return; this.orb = !!this.noHud; if (!this.v || !this.cam) this.tick(s); this.world(c, s); if (this.noHud) return;
      if (s.ph !== 'end') s.p.forEach((p, i) => { const q = this.hd[i]; if (!q) return; if (this.tags[i] !== 'VOS') txt(c, this.name(i), q[0], q[1], 19, this.tc(s, p.te), { st: 6 }); else { c.save(); c.translate(q[0], q[1] - 4 + Math.sin(this.t * .1) * 3); c.fillStyle = '#ffd23a'; c.strokeStyle = INK; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-12, -10); c.lineTo(12, -10); c.lineTo(0, 9); c.closePath(); c.stroke(); c.fill(); c.restore(); } });
      this.hud(c, s); this.letras(c, s, 150);
      if (s.ph === 'intro' && !s.tr) { const k = clamp(Math.min(s.t / 14, (190 - s.t) / 14), 0, 1); c.save(); c.globalAlpha = k; c.fillStyle = 'rgba(10,14,28,.78)'; c.fillRect(0, VH - 128, VW, 92); txt(c, K.CN[s.cn].toUpperCase(), 54, VH - 98, 42, '#ffd23a', { al: 'left', st: 9 }); txt(c, TX[s.cn], 56, VH - 60, 27, '#fff', { al: 'left', f: TXT, w: 700, st: 6 }); txt(c, 'Tres toques por lado: recibir, armar y rematar', VW - 54, VH - 80, 27, '#8fe3ff', { al: 'right', f: TXT, w: 700, st: 6 }); c.restore(); }
    },
    hud(c, s) {
      if (s.tr) { txt(c, 'Práctica: un saque cada uno, sin apuro', VW / 2, 24, 26, '#fff', { f: TXT, w: 700, st: 7 }); txt(c, s.pts.join(' – '), VW / 2, 72, 46, '#ffd23a', { st: 12 }); } else this.tanteador(c, s, s.pts[0], s.pts[1], 'A ' + s.to, [this.tc(s, 0), this.tc(s, 1)], Math.max(...s.pts) >= s.to - 1 && s.pts[0] !== s.pts[1] && s.ph !== 'end' ? 'PARTIDO' : 'puntos');
      if (s.ph === 'saque') { /* medidor del saque */ const p = K.server(s), q = this.hd[p.i]; if (p.ch >= 0 && q) { const u = p.ch % 110, pw = u < 55 ? u / 55 : (110 - u) / 55, w = 220, x = clamp(q[0] - w / 2, 20, VW - w - 20), y = Math.max(96, q[1] - 46); c.fillStyle = INK; c.beginPath(); c.roundRect(x - 5, y - 5, w + 10, 32, 10); c.fill(); c.fillStyle = '#4a4660'; c.fillRect(x, y, w, 22); c.fillStyle = '#4fd07a'; c.fillRect(x + w * .7, y, w * .2, 22); c.fillStyle = '#ff6a5a'; c.fillRect(x + w * .9, y, w * .1, 22); c.fillStyle = '#ffffff'; c.fillRect(x + w * pw - 4, y - 7, 8, 36); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x + w * pw - 4, y - 7, 8, 36); } }
      const me = this.me >= 0 ? s.p[this.me] : null; if (!me || s.ph === 'end') return; const h = this.ayuda(s, me); if (h) { c.font = `700 25px ${TXT}`; const w = c.measureText(h).width + 44; c.fillStyle = 'rgba(12,14,30,.78)'; c.beginPath(); c.roundRect(VW / 2 - w / 2, VH - 62, w, 42, 14); c.fill(); txt(c, h, VW / 2, VH - 40, 25, '#fff', { f: TXT, w: 700, st: 0 }); }
    },
    /* qué conviene hacer ahora: siempre en la práctica, y en el partido durante los primeros puntos */
    ayuda(s, p) {
      if (!s.tr && s.pts[0] + s.pts[1] > 5) return ''; const g = Dev.last[0] === 'g', T = g ? ['X', 'Y', 'A', 'B'] : ['J o clic', 'K o E', 'Espacio', 'L o clic derecho'], b = s.b, w = K.sg(p.te); if (s.ph === 'saque') return K.server(s) === p ? `TU SAQUE: mantené ${T[0]} y soltá en el verde` : ''; if (s.ph !== 'juego') return ''; const F = K.cae(b, 1.1), my = F && F[2] * w > -.1;
      if (p.y > 0 && b.lt === p.te) return `¡${T[0]} para rematar!`; if (!my || b.n >= 3) return s.m > 1 && b.lt !== p.te && b.n >= 1 && p.z * w < 2.2 ? `Cerca de la red: ${T[3]} bloquea` : ''; if (s.m > 1 && b.lp === p.i) return b.n === 1 ? 'Acercate a la red: te la van a armar' : ''; return b.n === 0 ? `Andá al círculo y tocá ${T[0]} para recibir` : b.n === 1 ? `Armala con ${T[1]}, cerca de la red` : `¡Saltá con ${T[2]} y rematá con ${T[0]}!`;
    },
    pick(c, cn, dark) {
      if (!G.init()) return false; if (!this.pk || this.pk.cn !== cn) { const F = [FAMOSOS[cn * 2], ROSTER[cn], FAMOSOS[cn * 2 + 1], ROSTER[cn + 3]]; this.reset(F); this.cols = ['#ff8a2a', '#ff8a2a', '#3aa0e8', '#3aa0e8']; this.me = -1; this.tags = []; this.pk = { cn, s: K.make(F, [0, 0, 1, 1], 0, { li: 99, cn, sd: Math.random() * 1e9 | 0, dm: 1 }), M: F.map(() => ({})) }; }
      const { s, M } = this.pk; K.step(s, s.p.map((p, i) => K.ai(s, i, 2, M[i]))); this.orb = true; for (const e of s.ev) this.event(e, s, true); this.tick(s); this.world(c, s); c.fillStyle = `rgba(8,12,26,${dark})`; c.fillRect(0, 0, VW, VH); return true;
    }
  }), HY = .76;
  return V;
})();
