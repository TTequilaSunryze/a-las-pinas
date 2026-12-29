/* ===== AGUANTAR LA QUINTA: MOTOR (determinista) =====
   Todos juntos contra los vecinos, que se volvieron zombis con el olor del asado. Hay que llegar a la última noche sin que caigan todos y sin que se coman el asado.
   Medidas en píxeles de la pantalla: x de 30 a 1250, y de 84 a 690. Ángulos de Bola (0 a 4095). */
const Aguante = (() => {
  const { cx, cz, len, rnd, emit, huella, A } = Bola, K = { U: 1, D: 2, L: 4, R: 8, F: 16, X: 32, ABS: 64 }, CN = ['El Quincho', 'La Pileta', 'La Huerta', 'El Galpón'], NN = [3, 5, 8, 0], DF = ['Tranquis', 'Con hambre', 'Desatados'], X0 = 30, X1 = 1250, Y0 = 96, Y1 = 690, RP = 17, AM = 420, lim = (v, a, b) => v < a ? a : v > b ? b : v, Rn = Math.random;
  /* P: la parrilla · R: cosas rectangulares [x, y, ancho, alto, qué] · C: redondas [x, y, radio, qué] · S: zonas que frenan · F: los puestos de la feria */
  const MA = [
    { P: [640, 392], R: [[330, 250, 130, 54, 'mesa'], [820, 250, 130, 54, 'mesa'], [330, 500, 130, 54, 'mesa'], [820, 500, 130, 54, 'mesa']], C: [[170, 200, 34, 'arbol'], [1110, 200, 34, 'arbol'], [170, 590, 34, 'arbol'], [1110, 590, 34, 'arbol'], [640, 180, 28, 'maceta'], [640, 610, 28, 'maceta']], S: [], F: [[520, 300], [760, 300], [520, 484], [760, 484]] },
    { P: [640, 560], R: [[196, 380, 54, 120, 'reposera'], [1030, 380, 54, 120, 'reposera'], [340, 610, 110, 46, 'mesa'], [830, 610, 110, 46, 'mesa']], C: [[330, 180, 30, 'sombrilla'], [950, 180, 30, 'sombrilla'], [130, 240, 34, 'arbol'], [1150, 240, 34, 'arbol']], S: [[420, 240, 440, 190, 'agua']], F: [[470, 512], [810, 512], [500, 612], [780, 612]] },
    { P: [330, 392], R: [[560, 170, 84, 54, 'fardo'], [560, 560, 84, 54, 'fardo'], [980, 340, 60, 110, 'fardo'], [120, 210, 90, 60, 'fardo'], [120, 530, 90, 60, 'fardo']], C: [[800, 392, 30, 'espanta'], [1130, 190, 36, 'arbol'], [1130, 600, 36, 'arbol']], S: [[690, 150, 230, 90, 'barro'], [690, 545, 230, 90, 'barro']], F: [[250, 300], [420, 300], [250, 484], [420, 484]] },
    { P: [640, 392], R: [[300, 180, 34, 150, 'pared'], [300, 460, 34, 150, 'pared'], [946, 180, 34, 150, 'pared'], [946, 460, 34, 150, 'pared'], [540, 200, 200, 34, 'pared'], [540, 560, 200, 34, 'pared']], C: [[180, 392, 28, 'tambor'], [1100, 392, 28, 'tambor'], [440, 392, 24, 'tambor'], [840, 392, 24, 'tambor']], S: [], F: [[530, 300], [750, 300], [530, 484], [750, 484]] }
  ];
  /* las armas: n nombre · cd cuadros entre tiros · d daño · v velocidad · l cuánto dura · m balas (0: no se acaba) · p a cuántos atraviesa · r radio si revienta · k tiros a la vez · e dispersión */
  const AR = [{ n: 'Sifón', cd: 14, d: 13, v: 12, l: 40, m: 0, p: 0, k: 1, e: 40 }, { n: 'Manguera', cd: 5, d: 8, v: 13, l: 36, m: 150, p: 0, k: 1, e: 130 }, { n: 'Bombuchas', cd: 30, d: 42, v: 9, l: 30, m: 28, p: 0, r: 84, k: 1, e: 30 }, { n: 'Chancleta', cd: 22, d: 34, v: 11, l: 56, m: 45, p: 5, k: 1, e: 10 }, { n: 'Corchos', cd: 30, d: 13, v: 13, l: 21, m: 34, p: 1, k: 6, e: 330 }, { n: 'Cañita voladora', cd: 40, d: 110, v: 10, l: 52, m: 11, p: 0, r: 108, k: 1, e: 20 }];
  /* los vecinos: h vida · v velocidad · r radio · d mordida · p puntos */
  const ZO = [{ n: 'Vecino', h: 36, v: 1.05, r: 16, d: 9, p: 10 }, { n: 'Apurado', h: 24, v: 2.1, r: 14, d: 7, p: 15 }, { n: 'Grandote', h: 190, v: .74, r: 27, d: 22, p: 40 }, { n: 'Escupidor', h: 42, v: .98, r: 16, d: 8, p: 20 }, { n: 'Inflado', h: 52, v: 1.3, r: 20, d: 24, p: 20 }, { n: 'El del fondo', h: 1000, v: .86, r: 44, d: 28, p: 250 }];
  const UP = [['Zapatillas', 'Corrés más rápido'], ['Fernet', '+25 de vida'], ['Más soda', '+20 % de daño'], ['Dedo rápido', 'Tirás más seguido'], ['Delantal', 'Te lastiman menos'], ['Mate cocido', 'Te curás de a poco'], ['Bolsillos', '+40 % de balas'], ['Buen empujón', 'Empujás más y más seguido'], ['Imán', 'Agarrás de más lejos'], ['Chimichurri', 'Lo que tocás se quema'], ['Botiquín', 'Levantás al doble de rápido']], IT = { CHORI: 6, MATE: 7, PETARDO: 8 }, HA = 400;

  /* op: cn lugar · nn noches (0: hasta que caigan) · df cuánta hambre tienen · sd semilla · tr practicar · dm demo */
  function make(F, te, rot, op) {
    op = op || {}; const n = F.length, cn = op.cn | 0, M = MA[cn], s = { f: 0, t: 0, ph: 'intro', n, nt: n, cn, nn: op.nn === undefined ? 5 : op.nn | 0, df: op.df === undefined ? 1 : op.df | 0, tr: op.tr ? 1 : 0, dm: op.dm ? 1 : 0, rg: (op.sd | 0) ^ 0x6a09e66, k: 0, qd: 0, sp: 0, je: 0, as: HA, aq: 0, ok: 0, w: -1, tu: -1, id: 1, p: [], z: [], b: [], it: [], fe: [], ev: [] };
    for (let i = 0; i < n; i++) { const a = (i * A / n | 0) + 512, x = M.P[0] + cx(a & 4095) * 84, y = M.P[1] + cz(a & 4095) * 84; s.p.push({ i, te: te[i], x, y, an: a & 4095, hp: 100, hm: 100, ca: 0, sa: 0, re: 0, ar: 0, mu: 0, cd: 0, dc: 0, dt: 0, dx: 0, dy: 0, iv: 0, lo: 0, pu: 0, kl: 0, rv: 0, cy: 0, up: UP.map(() => 0), el: 0, et: 0, q: 0, mv: 0 }); } if (s.dm) { noche(s, 3); s.t = 0; } return s;
  }
  const cop = q => Object.assign({}, q), clone = s => { const c = cop(s); c.p = s.p.map(p => { const q = cop(p); q.up = p.up.slice(); return q; }); c.z = s.z.map(cop); c.b = s.b.map(cop); c.it = s.it.map(cop); c.fe = s.fe.slice(); c.ev = []; return c; };
  const hash = s => { const h = huella(); for (const v of [s.f, s.t, s.k, s.qd, s.sp, s.as, s.rg, s.w, s.id, s.z.length, s.b.length, s.it.length]) h.a(v); h.s(s.ph); for (const p of s.p) { h.d(p.x); h.d(p.y); h.d(p.hp); for (const v of [p.an, p.ca, p.sa, p.re, p.ar, p.mu, p.cd, p.pu, p.kl]) h.a(v); } for (const z of s.z) { h.d(z.x); h.d(z.y); h.d(z.h); } for (const b of s.b) { h.d(b.x); h.d(b.y); } return h.fin(); };

  function noche(s, k) { s.k = k; s.ph = 'noche'; s.t = 0; s.sp = 50; s.je = s.tr ? 0 : s.nn ? k === s.nn ? 1 : 0 : k % 5 === 0 ? 1 : 0; s.qd = s.tr ? 9999 : Math.round((9 + 8 * k) * (.45 + .36 * s.n) * [.7, 1.1, 1.45][s.df]); s.fe = []; for (const p of s.p) p.el = 0; emit(s, 'aqnoche', { n: k, a: s.je }); }
  /* empujar algo afuera de paredes y cosas. Devuelve 1 si tocó */
  function saca(s, o, r) {
    const M = MA[s.cn]; let t = 0; for (const [x, y, w, h] of M.R) { const a = lim(o.x, x, x + w), b = lim(o.y, y, y + h), dx = o.x - a, dy = o.y - b, d = dx * dx + dy * dy; if (d >= r * r) continue; t = 1; if (d > 0) { const l = Math.sqrt(d); o.x = a + dx / l * r; o.y = b + dy / l * r; } else { const e = [o.x - x, x + w - o.x, o.y - y, y + h - o.y], m = Math.min(e[0], e[1], e[2], e[3]); if (m === e[0]) o.x = x - r; else if (m === e[1]) o.x = x + w + r; else if (m === e[2]) o.y = y - r; else o.y = y + h + r; } }
    for (const [x, y, R] of M.C) { const dx = o.x - x, dy = o.y - y, d = dx * dx + dy * dy, q = r + R; if (d < q * q && d > 0) { const l = Math.sqrt(d); o.x = x + dx / l * q; o.y = y + dy / l * q; t = 1; } } { const dx = o.x - M.P[0], dy = o.y - M.P[1], d = dx * dx + dy * dy, q = r + 34; if (d < q * q && d > 0) { const l = Math.sqrt(d); o.x = M.P[0] + dx / l * q; o.y = M.P[1] + dy / l * q; t = 1; } } return t;
  }
  const lento = (s, x, y) => { for (const [a, b, w, h] of MA[s.cn].S) if (x > a && x < a + w && y > b && y < b + h) return .58; return 1; }, tapa = (s, x, y) => { const M = MA[s.cn]; for (const [a, b, w, h, k] of M.R) if (k !== 'mesa' && k !== 'reposera' && x > a && x < a + w && y > b && y < b + h) return 1; for (const [a, b, r, k] of M.C) if (k !== 'maceta' && k !== 'sombrilla' && (x - a) * (x - a) + (y - b) * (y - b) < r * r) return 1; return 0; };
  /* de una dirección al ángulo más parecido, sin trigonometría de la máquina */
  function rumbo(dx, dy) { const l = len(dx, dy); if (!l) return 0; dx /= l; dy /= l; let b = 0, m = -2; for (let a = 0; a < A; a += 256) { const v = cx(a) * dx + cz(a) * dy; if (v > m) { m = v; b = a; } } for (let e = 128; e >= 4; e >>= 1) for (const a of [b - e & 4095, b + e & 4095]) { const v = cx(a) * dx + cz(a) * dy; if (v > m) { m = v; b = a; } } return b; }
  function cerca(s, x, y, m) { let b = null, d = (m || 1e4) * (m || 1e4); for (const z of s.z) { const e = (z.x - x) * (z.x - x) + (z.y - y) * (z.y - y); if (e < d) { d = e; b = z; } } return b; }

  function step(s, I) {
    s.f++; s.t++; s.ev = [];
    switch (s.ph) {
      case 'intro': gente(s, I, 0); if (s.t >= 120) noche(s, 1); break;
      case 'noche': gente(s, I, 1); llegan(s); vecinos(s); balas(s); cosas(s); cuenta(s); break;
      case 'feria': gente(s, I, 0); balas(s); cosas(s); feria(s); break;
      case 'fin': if (s.t < 80) vecinos(s); if (s.t === 40) emit(s, 'over', { w: s.w }); if (s.t === 260) emit(s, 'match', { i: s.w }); break;
    } return s;
  }
  function gente(s, I, tira) {
    for (const p of s.p) {
      const v = I[p.i] | 0, e = v & ~p.q; p.q = v; if (p.cd > 0) p.cd--; if (p.dc > 0) p.dc--; if (p.iv > 0) p.iv--; if (p.lo > 0) p.lo--; if (p.ca === 2) continue;
      if (p.ca === 1) { let q = null; for (const o of s.p) if (!o.ca && (o.x - p.x) * (o.x - p.x) + (o.y - p.y) * (o.y - p.y) < 2800) { q = o; break; } if (q) { p.re += 1 + q.up[10]; if (p.re >= 110) { p.ca = 0; p.re = 0; p.hp = 45 + 15 * q.up[10]; p.iv = 80; q.rv++; q.pu += 30; emit(s, 'aqlevanta', { i: p.i, a: q.i, x: p.x, y: p.y }); } } else { if (p.re > 0) p.re--; if (--p.sa <= 0) { p.ca = 2; emit(s, 'aqsale', { i: p.i, x: p.x, y: p.y }); } } continue; }
      if (p.up[5] && s.f % 30 === 0) p.hp = Math.min(p.hm, p.hp + p.up[5] * 1.1); let mx = (v & K.R ? 1 : 0) - (v & K.L ? 1 : 0), my = (v & K.D ? 1 : 0) - (v & K.U ? 1 : 0); if (mx && my) { mx *= .7071; my *= .7071; } p.mv = mx || my ? 1 : 0; let sp = 3 * (1 + .12 * p.up[0]) * (p.lo ? 1.25 : 1) * lento(s, p.x, p.y);
      if (e & K.X && !p.dc) { p.dt = 9; p.dc = Math.max(28, 74 - 15 * p.up[7]); p.iv = Math.max(p.iv, 12); p.dx = mx || my ? mx : cx(p.an); p.dy = mx || my ? my : cz(p.an); emit(s, 'aqempuja', { i: p.i, x: p.x, y: p.y }); }
      if (p.dt > 0) { p.dt--; p.x += p.dx * 9.5; p.y += p.dy * 9.5; const R = 44 + 10 * p.up[7]; for (const z of s.z) { const dx = z.x - p.x, dy = z.y - p.y, d = len(dx, dy); if (d < R + ZO[z.k].r && d > 0 && z.em < 1) { const f = z.k === 5 ? 3 : z.k === 2 ? 7 : 15 + 4 * p.up[7]; z.ex = dx / d * f; z.ey = dy / d * f; z.em = 12; pega(s, z, 6 + 8 * p.up[7], p.i); } } } else { p.x += mx * sp; p.y += my * sp; }
      saca(s, p, RP); p.x = lim(p.x, X0 + RP, X1 - RP); p.y = lim(p.y, Y0 + RP, Y1 - RP);
      /* la puntería: la que manda el mouse o la palanca, o sola al más cercano */
      if (v & K.ABS) p.an = (v >> 7 & 255) * 16; else { const z = cerca(s, p.x, p.y, AM); if (z) p.an = rumbo(z.x - p.x, z.y - p.y); else if (mx || my) p.an = rumbo(mx, my); }
      if (tira && v & K.F && !p.cd) dispara(s, p);
    }
    for (let i = 0; i < s.n; i++) for (let j = i + 1; j < s.n; j++) { const a = s.p[i], b = s.p[j]; if (a.ca || b.ca) continue; const dx = b.x - a.x, dy = b.y - a.y, d = len(dx, dy); if (d < 30 && d > 0) { const g = (30 - d) / 4; a.x -= dx / d * g; a.y -= dy / d * g; b.x += dx / d * g; b.y += dy / d * g; } }
  }
  function dispara(s, p) {
    const a = AR[p.ar]; p.cd = Math.max(3, Math.round(a.cd * Math.max(.35, 1 - .15 * p.up[3]) * (p.lo ? .6 : 1))); for (let k = 0; k < a.k; k++) { const g = (p.an + rnd(s, a.e * 2 + 1) - a.e + A) & 4095, v = a.v * (a.k > 1 ? .85 + rnd(s, 30) / 100 : 1); s.b.push({ x: p.x + cx(p.an) * 24, y: p.y + cz(p.an) * 24, vx: cx(g) * v, vy: cz(g) * v, l: a.l, a: p.ar, i: p.i, p: a.p, u: 0, h: s.id++ }); }
    emit(s, 'aqtiro', { i: p.i, a: p.ar, x: p.x, y: p.y }); if (a.m && --p.mu <= 0) { p.ar = 0; p.mu = 0; emit(s, 'aqvacia', { i: p.i, x: p.x, y: p.y }); }
  }
  /* por dónde entran */
  function llegan(s) {
    if (s.qd <= 0 || --s.sp > 0 || s.z.length >= Math.min(54, 18 + 7 * s.n)) return; const k = s.k + s.df; s.sp = Math.max(6, (80 - 7 * k) / (.45 + .36 * s.n) * [1.25, 1, .85][s.df] | 0) + rnd(s, 10); s.qd--; const e = rnd(s, 4); let t = 0; const q = rnd(s, 100); if (k > 1 && q < 9 + 3 * k) t = 1; else if (k > 2 && q < 18 + 5 * k) t = 3; else if (k > 2 && q < 25 + 6 * k) t = 4; else if (k > 3 && q < 28 + 7 * k) t = 2; if (s.tr) t = rnd(s, 5);
    if (s.je === 1 && s.qd < 6 + s.n * 2) { t = 5; s.je = 2; emit(s, 'aqjefe'); } nace(s, t, e < 2 ? (e ? X1 + 24 : X0 - 24) : X0 + 60 + rnd(s, X1 - X0 - 120), e < 2 ? Y0 + 40 + rnd(s, Y1 - Y0 - 80) : e === 2 ? Y0 - 30 : Y1 + 26);
  }
  function nace(s, k, x, y) { const h = ZO[k].h * (1 + .14 * (s.k - 1)) * [.8, 1.1, 1.35][s.df] * (k === 5 ? .55 + .32 * s.n : 1); s.z.push({ id: s.id++, k, x, y, h, hm: h, ob: k === 2 || k !== 1 && rnd(s, 100) < 30 ? 1 : 0, cd: 0, ex: 0, ey: 0, em: 0, la: rnd(s, 2) ? 1 : -1, tr: 0, qm: 0, qi: 0, a: 0, vv: 88 + rnd(s, 25), g: rnd(s, 4), pg: 0 }); }
  function pega(s, z, d, i, mudo) { if (z.h <= 0) return; z.h -= d; z.pg = 6; if (z.h > 0) { if (!mudo) emit(s, 'aqpega', { x: z.x, y: z.y, a: z.k, n: d }); return; } const p = s.p[i]; if (p) { p.kl++; p.pu += ZO[z.k].p; } emit(s, 'aqmuere', { x: z.x, y: z.y, a: z.k, i, n: ZO[z.k].p }); if (z.k === 4) bum(s, z.x, z.y, 74, 60, i, 20); const R = rnd(s, 1000); if (z.k === 5) { for (let k = 0; k < 3; k++) cae(s, z.x + 40 * (k - 1), z.y, k ? IT.CHORI : 5); } else if (R < 85 + 35 * s.p.reduce((m, q) => Math.max(m, q.up[8]), 0)) cae(s, z.x, z.y, [1, 2, 3, 4, 1, 3, 4, 2, 5, 6, 6, 6, 7, 7, 8][rnd(s, 15)]); }
  function cae(s, x, y, k) { const o = { x: lim(x, X0 + 30, X1 - 30), y: lim(y, Y0 + 30, Y1 - 30), k, l: 780 }; saca(s, o, 20); s.it.push(o); emit(s, 'aqcosa', { x: o.x, y: o.y, a: k }); }
  /* una explosión: d a los vecinos, dp a la gente */
  function bum(s, x, y, r, d, i, dp) { emit(s, 'aqbum', { x, y, n: r, a: dp ? 1 : 0 }); for (const z of s.z) { if (z.h <= 0) continue; const e = len(z.x - x, z.y - y); if (e < r + ZO[z.k].r) { const q = e > 1 ? 9 / e : 0; if (z.k !== 5) { z.ex = (z.x - x) * q; z.ey = (z.y - y) * q; z.em = 10; } pega(s, z, d * (1 - .4 * e / (r + 50)), i, 1); } } if (dp) for (const p of s.p) if (!p.ca && len(p.x - x, p.y - y) < r) lastima(s, p, dp); }
  function lastima(s, p, d) { if (p.iv > 0 || p.ca) return; if (s.tr) d *= .25; p.hp -= d * Math.max(.4, 1 - .15 * p.up[4]); p.iv = 16; emit(s, 'aqauch', { i: p.i, x: p.x, y: p.y, n: d }); if (p.hp <= 0) { if (s.tr) { p.hp = p.hm; return; } p.hp = 0; p.ca = 1; p.sa = 60 * 24; p.re = 0; p.cy++; p.dt = 0; p.ar = 0; p.mu = 0; emit(s, 'aqcae', { i: p.i, x: p.x, y: p.y }); } }
  function vecinos(s) {
    const M = MA[s.cn], Z = s.z; for (const z of Z) {
      const T = ZO[z.k]; if (z.cd > 0) z.cd--; if (z.pg > 0) z.pg--; if (z.qm > 0) { z.qm--; if (z.qm % 15 === 0) pega(s, z, 3 + z.qi, z.qo, 1); if (z.h <= 0) continue; }
      let g = null, d = 1e9; for (const p of s.p) if (!p.ca) { const e = len(p.x - z.x, p.y - z.y); if (e < d) { d = e; g = p; } } const da = len(M.P[0] - z.x, M.P[1] - z.y), aa = z.ob && d > 115 || !g; let tx = aa ? M.P[0] : g.x, ty = aa ? M.P[1] : g.y, l = aa ? da : d; if (!l) l = 1; let v = T.v * z.vv / 100 * (1 + .055 * s.k) * [.9, 1.08, 1.2][s.df] * lento(s, z.x, z.y), dx = (tx - z.x) / l, dy = (ty - z.y) / l;
      const ad = z.x > X0 + 20 && z.x < X1 - 20 && z.y > Y0 + 20 && z.y < Y1 - 20, ap = s.t > 60 * 70; if (z.k === 3 && g && !aa) { if (ad && !ap) { if (d < 210) { dx = -dx; dy = -dy; v *= .7; } else if (d < 320) { const a = dx; dx = -dy * z.la; dy = a * z.la; v *= .6; if (z.a++ % 170 === 169) z.la = -z.la; } } if (d < 380 && !z.cd && z.x > X0 && z.x < X1 && z.y > Y0 && z.y < Y1) { z.cd = 130; const e = len(g.x - z.x, g.y - z.y) || 1; s.b.push({ x: z.x, y: z.y - 6, vx: (g.x - z.x) / e * 4.6, vy: (g.y - z.y) / e * 4.6, l: 100, a: -1, i: -1, p: 0, u: 0, h: s.id++ }); emit(s, 'aqescupe', { x: z.x, y: z.y }); } }
      if (z.k === 5) { z.a++; if (z.a % 330 > 290 && z.a % 330 < 326) { if (z.a % 330 === 291) { z.cx = dx; z.cy = dy; emit(s, 'aqcarga', { x: z.x, y: z.y }); } if (z.a % 330 > 303) { dx = z.cx; dy = z.cy; v = 6.4; } else v = 0; } if (z.a % 540 === 420) for (let k = 0; k < 3; k++) nace(s, 1, z.x + (k - 1) * 46, z.y + 40); }
      if (z.em > 0) { z.em--; z.x += z.ex; z.y += z.ey; z.ex *= .86; z.ey *= .86; } else {
        if (z.tr > 0) { z.tr--; const a = dx; dx = dx * .3 - dy * z.la; dy = dy * .3 + a * z.la; } const x = z.x, y = z.y; z.x += dx * v; z.y += dy * v; if (saca(s, z, T.r) && v && !z.tr && (z.x - x) * dx + (z.y - y) * dy < v * .45) { z.tr = 34; if (rnd(s, 4) === 0) z.la = -z.la; }
      } if (z.em > 0) saca(s, z, T.r);
      if (z.k === 4 && g && d < T.r + RP + 6) { z.h = 0; emit(s, 'aqmuere', { x: z.x, y: z.y, a: 4, i: -1, n: 0 }); bum(s, z.x, z.y, 80, 60, -1, T.d); continue; } if (z.cd > 0 || z.em > 0) continue; if (g && d < T.r + RP + 5) { z.cd = z.k === 5 ? 46 : 38; lastima(s, g, T.d * [.85, 1.2, 1.45][s.df]); } else if (da < T.r + 34 + 7 && s.ph === 'noche') { z.cd = 46; s.as = Math.max(s.tr ? 60 : 0, s.as - T.d * .55 * [.8, 1, 1.15][s.df]); s.aq = 20; emit(s, 'aqasado', { x: M.P[0], y: M.P[1], n: s.as }); }
    }
    for (let i = 0; i < Z.length; i++) for (let j = i + 1; j < Z.length; j++) { const a = Z[i], b = Z[j], dx = b.x - a.x, q = ZO[a.k].r + ZO[b.k].r - 4; if (dx > q || dx < -q) continue; const dy = b.y - a.y; if (dy > q || dy < -q) continue; const d = len(dx, dy); if (d < q && d > 0) { const g = (q - d) / 2 * .6, wa = a.k === 5 ? 0 : a.k === 2 ? .5 : 1, wb = b.k === 5 ? 0 : b.k === 2 ? .5 : 1; a.x -= dx / d * g * wa; a.y -= dy / d * g * wa; b.x += dx / d * g * wb; b.y += dy / d * g * wb; } }
    s.z = Z.filter(z => z.h > 0); if (s.aq > 0) s.aq--;
  }
  function balas(s) {
    for (const b of s.b) {
      b.l--; if (b.a === 3 && b.l < 30) { const p = s.p[b.i], dx = p.x - b.x, dy = p.y - b.y, d = len(dx, dy) || 1; b.vx = dx / d * 12; b.vy = dy / d * 12; if (b.l === 29) b.u = 0; if (d < 20) { b.l = 0; continue; } } const T = AR[b.a];
      b.x += b.vx; b.y += b.vy; if (b.x < X0 - 40 || b.x > X1 + 40 || b.y < Y0 - 50 || b.y > Y1 + 40) { b.l = 0; continue; }
      if (b.a < 0) { for (const p of s.p) if (!p.ca && (p.x - b.x) * (p.x - b.x) + (p.y - b.y) * (p.y - b.y) < 24 * 24) { b.l = 0; lastima(s, p, 9); emit(s, 'aqmoja', { x: b.x, y: b.y, a: -1 }); break; } if (b.l > 0 && tapa(s, b.x, b.y)) b.l = 0; continue; }
      const p = s.p[b.i], D = T.d * (1 + .2 * p.up[2]); let z = null; if (b.a !== 2) for (const q of s.z) { if (q.h <= 0 || q.id === b.u) continue; const r = ZO[q.k].r + 7, dx = q.x - b.x, dy = q.y - b.y; if (dx * dx + dy * dy < r * r) { z = q; break; } } if (z) { if (T.r) { bum(s, b.x, b.y, T.r, D, b.i, 0); b.l = 0; } else { pega(s, z, D, b.i); if (z.k !== 5 && !z.em) { const f = z.k === 2 ? .5 : 1.6, v = len(b.vx, b.vy) || 1; z.x += b.vx / v * f; z.y += b.vy / v * f; } if (p.up[9]) { z.qm = 60; z.qi = 2 * p.up[9]; z.qo = b.i; } b.u = z.id; if (b.p-- <= 0) b.l = 0; } } else if (b.a !== 2 && b.a !== 3 && tapa(s, b.x, b.y)) { if (T.r) bum(s, b.x, b.y, T.r, D, b.i, 0); b.l = 0; emit(s, 'aqmoja', { x: b.x, y: b.y, a: b.a }); } else if (b.l <= 0 && T.r) bum(s, b.x, b.y, T.r, D, b.i, 0);
    } s.b = s.b.filter(b => b.l > 0); s.z = s.z.filter(z => z.h > 0);
  }
  function cosas(s) {
    for (const o of s.it) { o.l--; for (const p of s.p) if (!p.ca && o.l > 0) { const dx = p.x - o.x, dy = p.y - o.y, d = len(dx, dy), r = 34 + 46 * p.up[8]; if (d < 34) { o.l = 0; toma(s, p, o.k); break; } if (d < r) { o.x += dx / d * 5; o.y += dy / d * 5; } } } s.it = s.it.filter(o => o.l > 0);
  }
  function toma(s, p, k) { emit(s, 'aqagarra', { i: p.i, a: k, x: p.x, y: p.y }); if (k < 6) { p.mu = (p.ar === k ? p.mu : 0) + Math.round(AR[k].m * (1 + .4 * p.up[6])); p.ar = k; p.cd = Math.min(p.cd, 6); } else if (k === IT.CHORI) p.hp = Math.min(p.hm, p.hp + 45); else if (k === IT.MATE) p.lo = 60 * 9; else for (const z of s.z.slice()) if (z.x > X0 - 10 && z.x < X1 + 10 && z.y > Y0 - 10 && z.y < Y1 + 10) pega(s, z, z.k === 5 ? 160 : 130, p.i, 1); }
  function cuenta(s) {
    if (s.as <= 0) { fin(s, 0, 1); return; } if (s.p.every(p => p.ca)) { fin(s, 0, 0); return; } if (s.qd > 0 || s.z.length) return;
    for (const p of s.p) if (p.ca !== 2) p.pu += 20; if (s.nn && s.k >= s.nn) { fin(s, 1, 0); return; } s.ph = 'feria'; s.t = 0; s.as = Math.min(HA, s.as + 110); for (const p of s.p) { p.el = 0; p.et = 0; p.dt = 0; if (p.ca) { p.ca = 0; p.re = 0; p.hp = 60; p.iv = 60; } else p.hp = Math.min(p.hm, p.hp + 35); } const L = UP.map((_, i) => i); for (let i = L.length - 1; i > 0; i--) { const j = rnd(s, i + 1); [L[i], L[j]] = [L[j], L[i]]; } s.fe = L.slice(0, 4); emit(s, 'aqferia', { n: s.k });
  }
  function feria(s) {
    const M = MA[s.cn]; for (const p of s.p) { if (p.el || s.t < 50) continue; let on = -1; for (let j = 0; j < 4; j++) if (len(p.x - M.F[j][0], p.y - M.F[j][1]) < 40) on = j; if (on < 0) { p.et = 0; continue; } if (p.eb !== on) { p.eb = on; p.et = 0; } if (++p.et >= 40) { const u = s.fe[on]; p.el = on + 1; p.up[u]++; if (u === 1) { p.hm += 25; p.hp = Math.min(p.hm, p.hp + 45); } emit(s, 'aqelige', { i: p.i, a: u, x: p.x, y: p.y }); if (s.t < 60 * 13 && s.p.every(q => q.el)) s.t = 60 * 13; } } if (s.t >= 60 * 14) noche(s, s.k + 1);
  }
  function fin(s, ok, a) { s.ok = ok; s.w = ok ? 0 : -1; s.ph = 'fin'; s.t = 0; s.pq = a; s.b = []; emit(s, ok ? 'aqsalvo' : 'aqperdio', { n: s.k, a }); }

  /* ---------- la compu ---------- */
  const LV = [{ e: 260, r: .72, l: 170 }, { e: 120, r: .9, l: 210 }, { e: 40, r: 1, l: 250 }];
  function ai(s, i, lv, Q) {
    const p = s.p[i], C = LV[lv === undefined ? 1 : lv], M = MA[s.cn]; if (p.ca || s.ph === 'fin') return 0; let mx = 0, my = 0, r = 0; const ir = (x, y, f) => { const dx = x - p.x, dy = y - p.y, l = len(dx, dy) || 1; mx += dx / l * f; my += dy / l * f; return l; };
    if (s.ph === 'feria') { if (Q.k !== s.k) { Q.k = s.k; Q.j = Rn() * 4 | 0; Q.w = 60 + Rn() * 90; } if (p.el) { const a = i * 1.7 + s.k; ir(M.P[0] + Math.cos(a) * 110, M.P[1] + Math.sin(a) * 110, 1); if (len(M.P[0] + Math.cos(a) * 110 - p.x, M.P[1] + Math.sin(a) * 110 - p.y) < 24) mx = my = 0; } else if (s.t > Q.w && ir(M.F[Q.j][0], M.F[Q.j][1], 1) < 16) mx = my = 0; }
    else {
      const z = cerca(s, p.x, p.y, 520); let pe = 0; for (const q of s.z) { const R = ZO[q.k].r, dx = p.x - q.x, dy = p.y - q.y, d = len(dx, dy) || 1, k = q.k === 5 ? 210 : q.k === 4 ? 150 : 118; if (d < k + R) { const f = (k + R - d) / k * 2.6; mx += dx / d * f; my += dy / d * f; if (d < R + 40) pe++; } } for (const b of s.b) if (b.a < 0) { const d = len(b.x - p.x, b.y - p.y); if (d < 90) { mx += -b.vy * .2 * (i & 1 ? 1 : -1); my += b.vx * .2 * (i & 1 ? 1 : -1); } }
      const cai = s.p.find(q => q.ca === 1 && q.i !== i && !s.p.some(o => o.i !== i && !o.ca && len(o.x - q.x, o.y - q.y) < len(p.x - q.x, p.y - q.y))); if (cai) { if (ir(cai.x, cai.y, 1.5) < 36) { mx *= .15; my *= .15; } } else { let o = null, m = p.hp < 55 ? 420 : 240; for (const q of s.it) if (q.k > 5 ? q.k !== 6 || p.hp < p.hm - 15 : !p.ar || p.ar === q.k) { const d = len(q.x - p.x, q.y - p.y); if (d < m) { m = d; o = q; } } if (o) ir(o.x, o.y, 1.2); const a = i * 6.283 / s.n + .6, X = M.P[0] + Math.cos(a) * 120, Y = M.P[1] + Math.sin(a) * 105, d = len(X - p.x, Y - p.y); if (d > 60) ir(X, Y, Math.min(1.1, d / C.l)); }
      if (z) { if (s.f % 7 === i % 7 || Q.e === undefined) Q.e = (Rn() + Rn() - 1) * C.e; const v = 11, t = len(z.x - p.x, z.y - p.y) / v, a = (Math.round(Math.atan2(z.y - p.y, z.x - p.x) * A / 6.283185307179586 + Q.e) + A * 2 & 4095) >> 4; r |= K.ABS | a << 7; if (t < 40 && (Q.d = Q.d === undefined || s.f % 23 === 0 ? Rn() < C.r : Q.d)) r |= K.F; } if (pe > 1 && !p.dc && lv > 0 || pe && p.hp < 40 && !p.dc) r |= K.X;
    }
    if (Math.abs(mx) > .28) r |= mx > 0 ? K.R : K.L; if (Math.abs(my) > .28) r |= my > 0 ? K.D : K.U; if (Q.tr > 0) { Q.tr--; r = r & ~15 | Q.di; } else if (r & 15 && Q.x !== undefined && len(p.x - Q.x, p.y - Q.y) < .4 && !p.el) { Q.n = (Q.n || 0) + 1; if (Q.n > 14) { Q.n = 0; Q.tr = 16; Q.di = [1, 2, 4, 8][Rn() * 4 | 0]; } } else Q.n = 0; Q.x = p.x; Q.y = p.y; return r;
  }
  return { make, step, clone, hash, ai, K, CN, NN, DF, MA, AR, ZO, UP, IT, HA, X0, X1, Y0, Y1 };
})();
