/* ===== A LOS CAÑOS: MOTOR DE FÚTBOL CALLEJERO (determinista) =====
   Fútbol en una canchita con paredes: la pelota nunca se va. Los que eligieron, de 1 a 4 por lado, más el arquero: si son dos contra dos, son dos contra dos.
   x es el largo (el equipo 0 patea hacia +x), z el ancho, y para arriba.
   Para sacar la pelota hacen falta dos toques (o una barrida), y el que la acaba de recibir está protegido un ratito. El arquero ataja según de qué tan lejos le patean.
   Cada personaje tiene un poder: la barra se llena sola, y más rápido con pases, caños y quites.
   Cada lugar (persona o compu) maneja a un jugador y cambia al que tiene la pelota; a los demás los mueve el motor.
   Solo usa + - * / y raíz: da lo mismo en todas las PCs. Botones: 5 bits de dirección (0 quieto, 1 a 16) y las acciones. */
const Calle = (() => {
  const PA = 32, TI = 64, GL = 128, SP = 256, TR = 512, CA = 1024, PO = 2048, R = .24, GR = .0095, GW = 1.95, GH = 2.15;
  const CN = ['El Potrero', 'La Ribera', 'Bajo la Autopista', 'La Jaula'], LI = [2, 3, 5, 7], DUR = 60 * 180;
  const D16 = [[0, 1], [.382683, .92388], [.707107, .707107], [.92388, .382683], [1, 0], [.92388, -.382683], [.707107, -.707107], [.382683, -.92388], [0, -1], [-.382683, -.92388], [-.707107, -.707107], [-.92388, -.382683], [-1, 0], [-.92388, .382683], [-.707107, .707107], [-.382683, .92388]];
  /* poderes: fuego, turbo, imán, terremoto, muralla, gigante y esfumarse */
  const PWN = ['Tiro de fuego', 'Turbo', 'Imán', 'Terremoto', 'Muralla', 'Gigante', 'Esfumarse'], PWX = ['Un tiro que voltea a todos y casi no se ataja.', 'Corrés como loco y no te la pueden sacar.', 'La pelota viene a tus pies.', 'Los rivales que tenés cerca se caen.', 'Un muro de hielo tapa tu arco.', 'Crecés y te los llevás puestos.', 'Desaparecés y aparecés más adelante.'];
  const PWP = { gasti: 4, gus: 6, lucho: 2, mauro: 3, rodri: 0, axel: 1, facundo: 5, lio: 6, diego: 0, susana: 3, mirtha: 4, guille: 1, ricardo: 5, manu: 2, charly: 3, marcelo: 1, gaby: 5, chiqui: 4 }, poderDe = f => { const k = f && PWP[f.id]; return k === undefined ? 0 : k; }, MX = 1.9, MZ = 2.6;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, len = (x, z) => Math.sqrt(x * x + z * z), dr = te => te ? -1 : 1, emit = (s, k, o) => s.ev.push(Object.assign({ k }, o));
  const rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; }, rf = s => rnd(s, 2001) / 1000 - 1, hz = (a, b) => ((Math.imul(Math.imul(a | 0, 73856093) ^ Math.imul((b | 0) + 7, 19349663), 1103515245) >>> 14) % 1000) / 1000;
  const DIM = m => [[], [10.6, 6.2], [13, 7.4], [15, 8.4], [17, 9.4]][m];
  /* dónde se para cada uno al sacar: fracción del largo y del ancho de su mitad */
  const FORM = { 1: [[-.3, 0]], 2: [[-.2, 0], [-.55, .4]], 3: [[-.2, 0], [-.5, .5], [-.5, -.5]], 4: [[-.2, .15], [-.45, -.55], [-.45, .6], [-.72, 0]] };

  /* op: li goles · cn cancha · sd semilla · lv nivel de los que mueve el motor · tr práctica · dm demo */
  function make(F, te, rot, op) {
    op = op || {}; const n = F.length, c = [te.filter(t => !t).length, te.filter(t => t).length], m = Math.max(1, c[0], c[1]), [A, B] = DIM(m), s = { f: 0, t: 0, ph: 'intro', n, m, A, B, cn: op.cn | 0, to: op.li || 3, lv: op.lv === undefined ? 1 : op.lv, tr: op.tr ? 1 : 0, dm: op.dm ? 1 : 0, rg: (op.sd | 0) ^ 0x51ab3c7, pts: [0, 0], pw: F.map(() => 30), kp: F.map(poderDe), el: F.map(() => 0), mu: [0, 0], kt: rot & 1, ck: 0, gg: 0, w: -1, ow: -1, sh: 0, gi: -1, p: [], c: [], ls: -1, b: { x: 0, y: R, z: 0, vx: 0, vy: 0, vz: 0, lt: -1, lp: -1, hot: 0, to: -1, sf: 0, ti: 0, d0: 0, im: -1, gi: 0, vo: 0 }, ev: [] };
    const add = (t, ex, gk, o) => { s.p.push({ i: s.p.length, te: t, o, ex, gk, x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, fx: dr(t), fz: 0, ac: 0, at: 0, st: 0, nc: 0, tc: 0, ev: 0, tt: 0, ch: 0, tb: 0, qc: 0, pi: 0, gh: 0, sv: 0, dz: 0, go: 0, ol: 0, ro: 0, aj: 0, pz: 0, pt: 0, inm: 0, ag: 0, agt: 0, pc: 0, pd: 0 }); };
    const k = [0, 0]; for (let i = 0; i < n; i++) { add(te[i], 0, 0, k[te[i]]++); s.c.push(i); } for (const t of [0, 1]) while (k[t] < m) add(t, 1, 0, k[t]++); for (const t of [0, 1]) add(t, 1, 1, m); coloca(s); return s;
  }
  function coloca(s) {
    for (const p of s.p) { const d = dr(p.te), f = p.gk ? [-.95, 0] : FORM[s.m][p.o]; p.x = d * (f[0] - (!p.gk && p.te !== s.kt && !p.o ? .16 : 0)) * s.A; p.z = f[1] * s.B; p.y = p.vx = p.vz = p.vy = 0; p.fx = d; p.fz = 0; p.ac = p.at = p.st = p.nc = p.tc = p.ev = p.ch = p.tb = p.gh = p.inm = p.ag = p.agt = p.pc = p.pz = p.pt = 0; }
    const b = s.b; b.im = -1; b.d0 = 0; s.mu[0] = s.mu[1] = 0; b.x = b.z = b.vx = b.vy = b.vz = 0; b.y = R; b.hot = 0; b.to = -1; b.lt = b.lp = -1; b.sf = 0; s.ow = -1; s.ls = -1; const L = s.p.filter(p => p.te === s.kt && !p.gk), q = L[0]; q.x = -dr(s.kt) * .62; q.z = 0; s.ow = q.i; q.inm = 80; pasaMando(s, q); for (let i = 0; i < s.n; i++) if (s.p[s.c[i]].gk) s.c[i] = i;
  }
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => Object.assign({}, p)); c.b = Object.assign({}, s.b); c.pts = s.pts.slice(); c.pw = s.pw.slice(); c.kp = s.kp.slice(); c.el = s.el.slice(); c.mu = s.mu.slice(); c.c = s.c.slice(); c.ev = []; return c; };
  const hash = s => { let h = 2166136261; const a = v => { h = Math.imul(h ^ (v | 0), 16777619); }, d = v => a(Math.round(v * 1e4)); a(s.f); a(s.rg); a(s.t); a(s.w); a(s.ow); a(s.ck); a(s.pts[0]); a(s.pts[1]); for (const v of s.pw) d(v); a(s.mu[0]); a(s.mu[1]); for (const i of s.c) a(i); for (const v of s.el) a(v); for (const p of s.p) { d(p.x); d(p.y); d(p.z); d(p.vx); d(p.vz); a(p.ac); a(p.at); a(p.st); a(p.ch); a(p.pz); a(p.pt); a(p.inm); a(p.ag); } const b = s.b; a(b.im); d(b.x); d(b.y); d(b.z); d(b.vx); d(b.vy); d(b.vz); a(b.to); return h >>> 0; };
  const seat = (s, i) => s.c.indexOf(i), campo = (s, t) => s.p.filter(p => p.te === t && !p.gk);

  /* ---------- quién maneja a quién ---------- */
  /* el poder que está andando se muda con quien lo prendió */
  const muda = (a, b) => { a.ch = 0; a.pc = 0; b.pi = 4095; if (a.pz && !b.pz) { b.pz = a.pz; b.pt = a.pt; a.pz = a.pt = 0; } };
  /* el que agarró la pelota pasa a ser de una persona: del que dio el pase, o del que esté más lejos de la jugada */
  function pasaMando(s, p) {
    if (p.gk || seat(s, p.i) >= 0) return; let b = -1, d = -1; for (let i = 0; i < s.n; i++) { const q = s.p[s.c[i]]; if (s.p[i].te !== p.te) continue; if (i === s.ls) { b = i; break; } const k = len(q.x - p.x, q.z - p.z); if (k > d) { d = k; b = i; } } if (b >= 0) { const u = s.p[s.c[b]]; u.pi = 0; s.c[b] = p.i; muda(u, p); }
  }
  /* al que está más cerca de la pelota y no maneja nadie */
  function cambia(s, i, far) {
    const te = s.p[i].te, u = s.p[s.c[i]], b = s.b, me = len(u.x - b.x, u.z - b.z); let q = null, d = 1e9; for (const p of s.p) if (p.te === te && !p.gk && p.i !== s.c[i] && seat(s, p.i) < 0) { const g = dr(te) * (p.x - b.x), k = len(p.x - b.x, p.z - b.z) + (g > 0 ? g * .6 : 0); if (k < d) { d = k; q = p; } } if (q && (!far || d < me - far)) { u.pi = 0; s.c[i] = q.i; muda(u, q); return true; } return false;
  }
  const suma = (s, i, n) => { if (s.pw[i] >= 100) return; s.pw[i] = Math.min(100, s.pw[i] + n); if (s.pw[i] >= 100) emit(s, 'plisto', { i: s.c[i], k2: s.kp[i] }); };
  /* lo que hace p le llena la barra a quien lo maneja, o la mitad a todo el equipo si lo mueve el motor */
  const estilo = (s, p, n) => { if (s.ph !== 'juego') return; const k = seat(s, p.i); if (k >= 0) suma(s, k, n); else for (let i = 0; i < s.n; i++) if (s.p[i].te === p.te) suma(s, i, n / 2); };
  const firme = p => p.inm > 0 || p.ev > 0 || p.pz === 2 || p.pz === 6, fuego = p => p.pz === 1 && p.pt > 0;
  function toma(s, p) { const b = s.b, was = b.lt, pas = b.to >= 0 && was === p.te && b.lp !== p.i; s.ow = p.i; b.hot = 0; b.to = -1; b.sf = 0; b.lt = p.te; b.lp = p.i; b.vx = b.vz = b.vy = 0; p.ch = 0; p.tb = 0; p.pc = 0; p.ag = 0; p.inm = 48; b.im = -1; pasaMando(s, p); if (pas) { estilo(s, p, 5); emit(s, 'cpase', { i: p.i }); } else if (was >= 0 && was !== p.te) { emit(s, 'ccorta', { i: p.i }); for (let i = 0; i < s.n; i++) if (s.p[i].te !== p.te && s.p.filter((q, j) => j < s.n && q.te === s.p[i].te).length === 1) cambia(s, i, 1.5); } }
  const suelta = (s, p, c) => { s.ow = -1; p.nc = c || 14; p.ch = 0; p.pc = 0; p.inm = 0; s.b.im = -1; s.b.lt = p.te; s.b.lp = p.i; s.b.to = -1; s.b.sf = 0; s.b.hot = 0; };

  /* ---------- pases y tiros ---------- */
  function companero(s, p, dx, dz) { let b = null, m = -1e9; for (const q of s.p) if (q.te === p.te && q.i !== p.i && !q.gk) { const x = q.x + q.vx * 14 - p.x, z = q.z + q.vz * 14 - p.z, l = len(x, z) || 1, c = (x * dx + z * dz) / l, k = c * 9 - Math.abs(l - 7) * .25; if (c > .15 && k > m) { m = k; b = q; } } return b; }
  function pase(s, p, dx, dz, alto) {
    const b = s.b, q = companero(s, p, dx, dz); suelta(s, p, 16); p.ac = 5; p.at = 0; s.ls = seat(s, p.i); b.x = p.x + dx * .6; b.z = p.z + dz * .6; b.y = R; if (!q) { const v = alto ? .2 : s.m < 2 ? .27 : .36; b.vx = dx * v; b.vz = dz * v; b.vy = alto ? .2 : 0; emit(s, 'cpasa', { i: p.i, a: alto ? 1 : 0, j: -1 }); return; }
    const D = len(q.x - b.x, q.z - b.z), T = alto ? 34 + D * 1.9 : D / (.27 + D * .008), tx = cl(q.x + q.vx * T * .8, -s.A + 1, s.A - 1), tz = cl(q.z + q.vz * T * .8, -s.B + .8, s.B - .8); if (alto) { b.vx = (tx - b.x) / T; b.vz = (tz - b.z) / T; b.vy = (1.1 - b.y) / T + GR * (T - 1) / 2; } else { const x = tx - b.x, z = tz - b.z, l = len(x, z) || 1, v = cl(.25 + l * .0145, .27, .5); b.vx = x / l * v; b.vz = z / l * v; b.vy = 0; } b.to = q.i; b.ti = 0; emit(s, 'cpasa', { i: p.i, a: alto ? 1 : 0, j: q.i });
  }
  /* k: fuerza 0 a 1 · ty: 0 tiro, 1 volea, 2 cabezazo, 3 chilena */
  function tiro(s, p, k, dz, ty) {
    const b = s.b, d = dr(p.te), gk = s.p.find(q => q.gk && q.te !== p.te), D = Math.max(1, len(d * s.A - p.x, p.z)), cr = fuego(p), gi = p.pz === 6, sp = len(p.vx, p.vz); suelta(s, p, 20); p.ac = ty ? 8 : 5; p.at = 0; p.tt = ty; b.x = p.x + (ty ? 0 : p.fx * .5); b.z = p.z + (ty ? 0 : p.fz * .5); if (!ty) b.y = R;
    let tz = dz ? dz * GW * .84 : (gk.z > .12 ? -1 : gk.z < -.12 ? 1 : rnd(s, 2) ? 1 : -1) * GW * .55, ty2 = .3 + k * 1.3, V = .36 + .22 * k + (gi ? .1 : 0); let press = 0; for (const q of s.p) if (q.te !== p.te && !q.gk && len(q.x - p.x, q.z - p.z) < 1.5) press = 1; const er = cr ? .06 : (.12 + press * .22 + sp * 1.3) * D * .1 + (ty ? .22 : 0); tz += rf(s) * er * 1.5; ty2 += rf(s) * er * .7; if (ty === 3) V = Math.max(V, .54); if (ty === 1) V = Math.max(V, .5);
    if (cr) { V = .82; ty2 = cl(ty2, .4, 1.6); tz = cl(tz, -GW * .88, GW * .88); p.pz = p.pt = 0; b.hot = 3; } else b.hot = V > .52 ? 2 : 1; ty2 = Math.max(.1, ty2); const x = d * s.A - b.x, z = tz - b.z, l = Math.sqrt(x * x + z * z + (ty2 - b.y) * (ty2 - b.y)) || 1, T = l / V; b.vx = x / T; b.vz = z / T; b.vy = (ty2 - b.y) / T + GR * (T - 1) / 2; b.sf = ++s.sh; b.d0 = D; b.gi = gi ? 1 : 0; b.vo = ty ? 1 : 0; estilo(s, p, ty ? 14 : D < 9 ? 6 : 0); emit(s, 'ctira', { i: p.i, ty, fz: Math.round(k * 100), c: cr ? 1 : 0, x: p.x, y: b.y, z: p.z });
  }
  function ole(s, o, p, ty) { p.st = 46; p.ac = p.ac === 2 ? 3 : 6; p.at = 0; p.ch = 0; o.ol++; o.inm = 40; estilo(s, o, ty === 1 ? 26 : 20); emit(s, 'cole', { i: o.i, a: p.i, ty, x: p.x, z: p.z }); }

  function truco(s, p, dv) {
    const d = dv ? dv[0] * p.fx + dv[1] * p.fz : 0, sd = dv ? dv[0] * p.fz - dv[1] * p.fx : 0; p.at = 0; p.tc = 40; if (!dv) { p.ac = 7; p.tc = 0; emit(s, 'cjuega', { i: p.i }); return; } p.ac = 4; p.ev = 19;
    if (d > .55) { p.tt = 1; p.vx = dv[0] * .15; p.vz = dv[1] * .15; p.fx = dv[0]; p.fz = dv[1]; } else if (d < -.55) { p.tt = 3; p.vx = dv[0] * .13; p.vz = dv[1] * .13; } else { p.tt = 2; p.vx = dv[0] * .155 + p.fx * .05; p.vz = dv[1] * .155 + p.fz * .05; p.dz = sd > 0 ? 1 : -1; } emit(s, 'ctruco', { i: p.i, ty: p.tt });
    let hit = 0; for (const q of s.p) if (q.te !== p.te && !q.gk && !q.st) { const x = q.x - p.x, z = q.z - p.z, l = len(x, z), f = l > .01 ? (x * p.fx + z * p.fz) / l : 1; if (p.tt === 1 ? l < 1.75 && f > .55 : l < 1.45 && (q.ac === 1 || q.ac === 2)) { ole(s, p, q, p.tt); hit = 1; break; } } if (!hit) { let near = 9; for (const q of s.p) if (q.te !== p.te) near = Math.min(near, len(q.x - p.x, q.z - p.z)); if (near < 3.4) estilo(s, p, 3); }
  }

  /* ---------- poderes ---------- */
  const cae = (p, n) => { p.st = n; p.ac = 6; p.at = 0; p.ch = 0; p.pc = 0; };
  function poder(s, p, i, dv) {
    if (s.pw[i] < 100 || p.st) return; const k = s.kp[i], b = s.b, has = s.ow === p.i, o = s.ow >= 0 ? s.p[s.ow] : null, e = { i: p.i, p: k, x: p.x, z: p.z, x1: p.x, z1: p.z };
    if (k === 0) { p.pz = 1; p.pt = 600; if (has) { p.ac = 9; p.at = 0; p.ch = 0; p.pc = 0; } } else if (k === 1) { p.pz = 2; p.pt = 300; }
    else if (k === 2) { if (has || o && (o.te === p.te || o.gk || firme(o)) || len(b.x - p.x, b.z - p.z) > 12) { emit(s, 'pno', { i: p.i, p: k }); return; } if (o) { cae(o, 30); o.nc = 60; suelta(s, o, 60); } b.im = p.i; b.ti = 0; b.to = -1; b.sf = 0; b.hot = 0; b.lt = p.te; b.lp = p.i; p.nc = 0; }
    else if (k === 3) { for (const q of s.p) if (q.te !== p.te && !q.gk && q.pz !== 6 && len(q.x - p.x, q.z - p.z) < 7) { cae(q, 84); if (o === q) { suelta(s, q, 90); const l = len(p.x - q.x, p.z - q.z) || 1; b.vx = (p.x - q.x) / l * .1; b.vz = (p.z - q.z) / l * .1; b.vy = .09; } } }
    else if (k === 4) s.mu[p.te] = 540; else if (k === 5) { p.pz = 6; p.pt = 400; }
    else { const u = dv || [p.fx, p.fz]; p.x = cl(p.x + u[0] * 5.6, -s.A + .6, s.A - .6); p.z = cl(p.z + u[1] * 5.6, -s.B + .6, s.B - .6); p.fx = u[0]; p.fz = u[1]; p.inm = 45; if (has) { b.x = p.x + p.fx * .5; b.z = p.z + p.fz * .5; } e.x1 = p.x; e.z1 = p.z; }
    s.pw[i] = 0; emit(s, 'poder', e);
  }

  /* ---------- arquero ---------- */
  function arquero(s, p) {
    const d = dr(p.te), b = s.b, gx = -d * (s.A - .55), P = s.ph === 'juego'; if (p.nc > 0) p.nc--; if (p.ac) p.at++; if (p.ac === 10) { p.x += p.vx; p.z = cl(p.z + p.vz, -GW - .7, GW + .7); p.vx *= .95; p.vz *= .94; if (p.y > 0 || p.vy > 0) { p.y += p.vy; p.vy -= .0075; if (p.y < 0) p.y = p.vy = 0; } if (p.at > 40) { p.ac = 0; p.at = 0; } } else if (p.ac === 5 && p.at > 14) p.ac = 0;
    if (s.ow === p.i) { p.gh++; p.x += (gx + d * 1.1 - p.x) * .08; p.z += (cl(p.z, -1.4, 1.4) - p.z) * .08; p.vx = p.vz = 0; p.fx = d; p.fz = 0; b.x = p.x + d * .42; b.z = p.z; b.y = 1.05; if (p.gh > 52 && P) { /* sale jugando con el que esté más solo */ let q = null, m = -1; for (const u of campo(s, p.te)) { let k = 9; for (const e of s.p) if (e.te !== p.te) k = Math.min(k, len(e.x - u.x, e.z - u.z)); k += d * (u.x - p.x) * .05; if (k > m) { m = k; q = u; } } const x = q.x - p.x, z = q.z - p.z, l = len(x, z) || 1; p.gh = 0; p.ac = 5; p.at = 0; s.ls = -1; pase(s, p, x / l, z / l, l > 9); p.nc = 40; } return; }
    if (!P) { p.vx = p.vz = 0; return; }
    const w = -d * b.vx, sh = s.ow < 0 && w > .16, T = sh ? Math.abs((gx - b.x) / b.vx) : 0, pz = sh ? b.z + b.vz * T : 0, py = sh ? b.y + b.vy * T - GR * T * (T - 1) / 2 : 0; let tx = gx, tz = cl(b.z * .24, -GW * .72, GW * .72), v = .062;
    if (sh && Math.abs(pz) < GW + .9 && T < 70) { tz = cl(pz, -GW, GW); v = .078; const z = tz - p.z; if (p.ac !== 10 && T < 17 && Math.abs(z) > .62 && b.sf && p.sv !== b.sf + .5) { p.sv = b.sf + .5; p.ac = 10; p.at = 0; p.vz = cl(z / Math.max(6, T) * 1.05, -.165, .165); p.vx = 0; p.vy = py > 1.1 ? .085 : .045; p.dz = z > 0 ? 1 : -1; emit(s, 'cvuela', { i: p.i }); } }
    else { const o = s.ow >= 0 ? s.p[s.ow] : null, D = len(b.x + d * s.A, b.z); if ((o && o.te !== p.te && D < 6.5) || (s.ow < 0 && D < 3.6 && b.y < 1.4)) { const k = s.ow < 0 ? 1 : .42; tx = gx + (b.x - gx) * k; tz = b.z * (s.ow < 0 ? 1 : .55); v = .085; } }
    if (p.ac !== 10) { const x = tx - p.x, z = tz - p.z, l = len(x, z), q = Math.min(v, l * .3); p.vx = l > .02 ? x / l * q : 0; p.vz = l > .02 ? z / l * q : 0; p.x += p.vx; p.z += p.vz; const a = b.x - p.x, e = b.z - p.z, k = len(a, e) || 1; p.fx = a / k; p.fz = e / k; }
    if (p.nc || s.ow === p.i) return; const x = b.x - p.x, z = b.z - p.z, h = b.y - p.y, near = len(x, z), sp = len(b.vx, b.vz);
    if (s.ow >= 0) { const o = s.p[s.ow]; if (o.te !== p.te && near < .95 && !o.ev && o.pz !== 6 && rnd(s, 100) < 10) { o.nc = 30; o.st = 14; p.aj++; toma(s, p); p.gh = 0; emit(s, 'cataja', { i: p.i, h: 1, x: b.x, y: 1, z: b.z }); } return; }
    if (near < 1.02 && h > -.2 && h < 2.35) {
      if (b.sf && p.sv === b.sf) return; if (b.lt === p.te && sp < .3 && b.y < 1.2 && b.to < 0) { toma(s, p); p.gh = 0; return; } if (b.lt === p.te && b.to >= 0) return; const D0 = b.d0, far = D0 < 4 ? .62 : D0 < 8 ? .62 + (D0 - 4) * .07 : D0 < 11 ? .9 + (D0 - 8) * .029 : .988, pr = b.hot === 3 ? (D0 < 14 ? .1 : .5) : b.sf ? (D0 > 11 ? far : cl(far - (sp - .42) * .7 - Math.max(0, near - .55) * .5 - (h > 1.7 ? .08 : 0) - b.vo * .1 - b.gi * .25, .1, .98)) : .97; if (b.sf) p.sv = b.sf;
      if (rnd(s, 1000) < pr * 1000) { p.aj++; if (sp < .44 || rnd(s, 100) < 26) { toma(s, p); p.gh = 0; emit(s, 'cataja', { i: p.i, h: 1, x: b.x, y: b.y, z: b.z }); } else { b.vx = d * (.09 + rnd(s, 100) / 900); b.vz = (z >= 0 ? 1 : -1) * (.1 + rnd(s, 100) / 700); b.vy = .06 + rnd(s, 100) / 1400; b.hot = 0; b.sf = 0; b.lt = p.te; b.lp = p.i; p.nc = 24; emit(s, 'cataja', { i: p.i, h: 0, x: b.x, y: b.y, z: b.z }); } } else if (b.hot === 3) { p.ac = 10; p.at = 0; p.vx = -d * .05; p.vy = .05; }
    }
  }

  /* ---------- jugadores de campo ---------- */
  function jugador(s, p, v) {
    const b = s.b, has = s.ow === p.i, P = s.ph === 'juego'; if (p.nc > 0) p.nc--; if (p.tc > 0) p.tc--; if (p.ev > 0) p.ev--; if (p.tb > 0) p.tb--; if (p.qc > 0) p.qc--; if (p.inm > 0) p.inm--; if (p.agt > 0 && !--p.agt) p.ag = 0; if (p.pt > 0 && !--p.pt) p.pz = 0; if (p.ac) p.at++; if (p.st > 0) { p.st--; v = 0; if (!p.st && (p.ac === 6 || p.ac === 3)) { p.ac = 0; p.at = 0; } } if (!P) v &= 31;
    const pr = v & ~p.pi, d = v & 31, dv = d >= 1 && d <= 16 ? D16[d - 1] : null, sg = dr(p.te); p.pi = v; const fr = !p.st && (p.ac === 0 || (p.ac === 5 && p.at > 9));
    /* moverse */
    let sp = v & SP ? .13 : .106, k = .16; if (has) sp *= .95; if (p.ch) sp *= .72; if (p.pz === 2) sp *= 1.5; if (has && p.ag && p.agt > 254) sp *= .55; if (p.ac === 7) sp = .035; if (s.ph === 'saque' && !has) sp = 0; if (s.ph === 'saque' && has) sp = 0; if (s.ph === 'gol' || s.ph === 'end') sp *= s.w === p.te || s.gt === p.te ? .8 : .3;
    if (p.ac === 4) { p.vx *= .965; p.vz *= .965; if (p.at > 20) { p.ac = 0; p.at = 0; } } else if (p.ac === 2) { p.vx *= .955; p.vz *= .955; if (p.at > 26) { p.ac = 3; p.at = 0; p.st = 26; } } else if (p.ac === 1) { p.vx *= .93; p.vz *= .93; if (p.at > 17) { p.ac = 0; p.at = 0; } } else if (p.st || p.ac === 3 || p.ac === 6) { p.vx *= .86; p.vz *= .86; } else if (p.ac === 8) { p.vx *= .94; p.vz *= .94; if (p.at > 24) { p.ac = 0; p.at = 0; } } else if (p.ac === 9) { p.vx *= .8; p.vz *= .8; const x = sg * s.A - p.x, l = len(x, p.z) || 1; p.fx = x / l; p.fz = -p.z / l; }
    else { const tx = dv ? dv[0] * sp : 0, tz = dv ? dv[1] * sp : 0; p.vx += (tx - p.vx) * k; p.vz += (tz - p.vz) * k; if (dv) { const q = has ? .3 : .38; p.fx += (dv[0] - p.fx) * q; p.fz += (dv[1] - p.fz) * q; const l = len(p.fx, p.fz); if (l > .05) { p.fx /= l; p.fz /= l; } else { p.fx = dv[0]; p.fz = dv[1]; } } if (p.ac === 5 && p.at > 14) { p.ac = 0; p.at = 0; } }
    p.x = cl(p.x + p.vx, -s.A + .35, s.A - .35); p.z = cl(p.z + p.vz, -s.B + .35, s.B - .35); if (p.y > 0 || p.vy > 0) { p.y += p.vy; p.vy -= .0085; if (p.y <= 0) p.y = p.vy = 0; } if (!P) { if (has) lleva(s, p); return; }
    if (s.mu[1 - p.te] > 0 && Math.abs(p.z) < MZ + .2 && p.x * sg > s.A - MX - .45) p.x = sg * (s.A - MX - .45);
    if (pr & PO) { const i = seat(s, p.i); if (i >= 0) poder(s, p, i, dv); }
    if (p.pz === 6) for (const q of s.p) if (q.te !== p.te && !q.gk && !q.st && q.pz !== 6 && len(q.x - p.x, q.z - p.z) < 1.15) { cae(q, 56); q.vx = (q.x - p.x) * .16; q.vz = (q.z - p.z) * .16; if (s.ow === q.i) { suelta(s, q, 60); toma(s, p); } emit(s, 'cchoca', { i: p.i, a: q.i, x: q.x, z: q.z }); }
    /* con la pelota */
    if (has) {
      if (p.ac === 9) { p.inm = 9; if (p.at > 22) { tiro(s, p, .8, dv ? dv[1] : 0, 0); return; } lleva(s, p); return; }
      if (p.ac === 7) { estilo(s, p, .24); if (pr & TI) { p.ac = 0; b.y = 1.2; b.x = p.x; b.z = p.z; p.vy = .075; p.y = .01; tiro(s, p, .62, dv ? dv[1] : 0, 3); return; } if (!(v & TR) || p.at > 150) { p.ac = 0; p.at = 0; } lleva(s, p); return; }
      if (fr) { if (p.ch) { p.ch++; if (!(v & TI) || p.ch > 52) { tiro(s, p, Math.min(1, p.ch / 45), dv ? dv[1] : 0, 0); return; } } else if (p.pc) { const u = dv || (p.pd ? D16[p.pd - 1] : [p.fx, p.fz]); if (!(v & PA)) { pase(s, p, u[0], u[1], 0); return; } if (++p.pc > 14) { pase(s, p, u[0], u[1], 1); return; } } else if (pr & TI) p.ch = 1; else if (pr & PA) { p.pc = 1; p.pd = d; } else if (pr & GL) { const u = dv || [p.fx, p.fz]; pase(s, p, u[0], u[1], 1); return; } else if (pr & TR && !p.tc) truco(s, p, dv); }
      lleva(s, p); return;
    }
    /* sin la pelota */
    const D = len(b.x - p.x, b.z - p.z); p.pc = 0; if (p.ac === 9) { p.ac = 0; p.at = 0; }
    if (fr) { if (pr & TI) { if (s.ow < 0 && D < 5.5 && (b.y > .55 || b.vy > .06)) p.tb = 26; else { const u = dv || [p.fx, p.fz]; p.ac = 2; p.at = 0; p.vx = u[0] * .225; p.vz = u[1] * .225; p.fx = u[0]; p.fz = u[1]; emit(s, 'cbarre', { i: p.i }); } } else if (pr & PA && !p.qc) { p.ac = 1; p.at = 0; p.qc = 38; const x = b.x - p.x, z = b.z - p.z; if (D < 2.6 && D > .01) { p.fx = x / D; p.fz = z / D; } p.vx = p.fx * .15; p.vz = p.fz * .15; } }
    /* quitar */
    if (s.ow >= 0 && (p.ac === 1 && p.at >= 2 && p.at <= 12 || p.ac === 2 && p.at >= 2 && p.at <= 20)) {
      const o = s.p[s.ow]; if (o.te !== p.te && !o.gk) { const x = o.x - p.x, z = o.z - p.z, l = len(x, z), r = p.ac === 2 ? 1 : .9; if ((l < r || D < r * .7) && (l < .35 || x * p.fx + z * p.fz > 0)) {
        /* de atrás no se la sacás: hay que ganarle la posición; y hacen falta dos toques */
        if (o.ev > 0) ole(s, o, p, o.tt); else if (firme(o) || p.ac === 1 && (x * o.fx + z * o.fz) / (l || 1) > .8) ; else if (p.ac === 1 && !o.ag) { o.ag = 1; o.agt = 280; o.inm = 24; o.ch = 0; p.ac = 0; p.at = 0; p.qc = 34; emit(s, 'cforcejeo', { i: p.i, a: o.i, x: o.x, z: o.z }); }
        else if (p.ac === 2) { o.nc = 40; o.st = 40; o.ac = 6; o.at = 0; o.ch = 0; suelta(s, o, 40); b.vx = p.fx * .16 + rf(s) * .05; b.vz = p.fz * .16 + rf(s) * .05; b.vy = .05; b.lt = p.te; b.lp = p.i; p.ro++; estilo(s, p, 8); emit(s, 'croba', { i: p.i, a: o.i, b: 1, x: o.x, z: o.z }); }
        else { o.nc = 44; o.st = 18; o.ch = 0; o.pc = 0; p.ro++; p.ac = 0; p.at = 0; s.b.lt = o.te; toma(s, p); estilo(s, p, 12); emit(s, 'croba', { i: p.i, a: o.i, b: 0, x: o.x, z: o.z }); } } }
    }
    /* pelota suelta */
    if (s.ow < 0 && b.im >= 0) { if (b.im === p.i && D < 1) { p.st = 0; toma(s, p); } return; }
    if (s.ow < 0 && b.hot === 3) { if (b.lt !== p.te && !p.st && p.pz !== 6 && D < .95 && b.y < 2) { cae(p, 60); p.vx = b.vx * .3; p.vz = b.vz * .3; emit(s, 'cquema', { i: p.i, x: p.x, z: p.z }); } return; }
    if (s.ow < 0 && !p.nc && !p.st && p.ac !== 4 && p.ac !== 8) {
      const v2 = len(b.vx, b.vz); if (p.tb > 0 && D < 1.25 && b.y > .5 && b.y < 2.75) { const y = b.y, back = p.fx * sg < -.2; if (y > 1.35) { p.y = .01; p.vy = back ? .095 : .075; } tiro(s, p, .6, dv ? dv[1] : 0, y <= 1.35 ? 1 : back ? 3 : 2); p.tb = 0; return; }
      if (D < (p.ac === 2 ? .95 : .74) && b.y < 1.15) { if (v2 > .34 && b.lt !== p.te && b.lt >= 0) { if (rnd(s, 100) < 55) { b.vx = b.vx * -.22 + rf(s) * .08; b.vz = b.vz * .3 + rf(s) * .14; b.vy = .05 + rnd(s, 60) / 1000; b.hot = 0; b.sf = 0; b.to = -1; p.nc = 14; emit(s, 'cbloq', { i: p.i, x: b.x, y: b.y, z: b.z }); } else p.nc = 10; } else if (p.ac !== 2) toma(s, p); else { b.vx = p.fx * .2; b.vz = p.fz * .2; b.lt = p.te; b.lp = p.i; b.sf = 0; p.nc = 12; } }
    }
  }
  /* la pelota pegada al pie, o haciendo jueguito */
  function lleva(s, p) {
    const b = s.b; if (p.ac === 7) { const q = p.at % 26, u = q / 26; b.x += (p.x + p.fx * .42 - b.x) * .5; b.z += (p.z + p.fz * .42 - b.z) * .5; b.y = .5 + 4 * u * (1 - u) * 1.15; b.vx = b.vz = 0; return; }
    let g = .56, sd = 0; if (p.ac === 4) { const u = p.at / 20, a = 4 * u * (1 - u); if (p.tt === 1) g = .56 + a * 1.05; else if (p.tt === 2) { g = .5; sd = (p.at % 10 < 5 ? 1 : -1) * .22 * a; } else g = .56 - a * .85; } else g += len(p.vx, p.vz) * (1 + ((s.f + p.i * 7) % 16 < 8 ? .9 : 0)); const x = p.x + p.fx * g + p.fz * sd, z = p.z + p.fz * g - p.fx * sd, ox = b.x, oz = b.z; b.x += (x - b.x) * .42; b.z += (z - b.z) * .42; b.y = R; b.vx = b.x - ox; b.vz = b.z - oz; b.vy = 0; b.x = cl(b.x, -s.A + R, s.A - R); b.z = cl(b.z, -s.B + R, s.B - R);
  }

  function gol(s, te) { // la metió el equipo te
    const b = s.b, p = b.lp >= 0 ? s.p[b.lp] : null, own = p && p.te !== te ? 1 : 0, fu = b.hot === 3 ? 1 : 0, n = 1; s.pts[te] += n; s.ph = 'gol'; s.t = 0; s.gt = te; s.gi = p && !own ? p.i : -1; if (p && !own) p.go += n; s.kt = 1 - te; s.ow = -1; for (let i = 0; i < s.n; i++) s.pw[i] = Math.min(100, s.pw[i] + (s.p[i].te === te ? 10 : 30)); emit(s, 'cgol', { te, i: p ? p.i : -1, own, f: fu, x: b.x, y: b.y, z: b.z, ty: p && p.ac === 8 ? p.tt : 0, d: p ? Math.round(len(dr(te) * s.A - p.x, p.z)) : 0 });
    if (!s.tr && (s.pts[te] >= s.to || s.gg)) { s.w = te; }
  }
  function pelota(s) {
    const b = s.b, G = s.ph === 'gol' || s.ph === 'end'; if (b.im >= 0) { const p = s.p[b.im], x = p.x - b.x, z = p.z - b.z, l = len(x, z) || 1, v = Math.min(.46, l * .5); b.vx = x / l * v; b.vz = z / l * v; b.vy = (.5 - b.y) * .2; b.x += b.vx; b.y += b.vy; b.z += b.vz; if (++b.ti > 70) b.im = -1; return; }
    for (const t of [0, 1]) if (s.mu[t] > 0) { const q = -dr(t), X = s.A - MX, x = b.x * q; if (b.vx * q > 0 && x < X && x + b.vx * q >= X - R && Math.abs(b.z) < MZ && b.y < 2.7) { const r = b.hot === 3 ? 1 : 0; if (r) { s.mu[t] = 0; b.hot = 2; b.vx *= .8; } else { b.vx *= -.6; b.sf = 0; b.hot = 0; b.to = -1; } emit(s, 'cmuro', { te: t, r, x: q * X, y: b.y, z: b.z }); } }
    b.x += b.vx; b.y += b.vy; b.z += b.vz; if (b.y > R || b.vy > 0) b.vy -= GR; if (b.y <= R) { b.y = R; if (b.vy < -.03) { if (b.vy < -.07) emit(s, 'cpica', { x: b.x, z: b.z }); b.vy *= -.58; b.vx *= .94; b.vz *= .94; } else b.vy = 0; } if (b.y <= R + .01) { const f = b.to >= 0 ? .9905 : .982; b.vx *= f; b.vz *= f; } if (b.to >= 0 && ++b.ti > 110) b.to = -1;
    const ax = Math.abs(b.x), sx = b.x < 0 ? -1 : 1; if (G && ax > s.A) { if (ax > s.A + 1.25) { b.x = sx * (s.A + 1.25); b.vx *= -.12; b.vz *= .5; } if (Math.abs(b.z) > GW - R) { b.z = cl(b.z, -GW + R, GW - R); b.vz *= -.2; } if (b.y > GH - R) { b.y = GH - R; b.vy = Math.min(0, b.vy); } return; }
    if (ax > s.A - R) { const z = Math.abs(b.z), palo = (z > GW - .13 && z < GW + .24 && b.y < GH + .2) || (z <= GW && b.y > GH - .12 && b.y < GH + .28); if (palo) { b.x = sx * (s.A - R); b.vx *= -.62; b.vz += rf(s) * .06; if (z > GW - .13) b.vz *= -.8; b.sf = 0; if (b.hot) b.hot = 0; emit(s, 'cpalo', { x: b.x, y: b.y, z: b.z }); } else if (z < GW && b.y < GH) { if (ax > s.A + .1 && s.ph === 'juego') gol(s, b.x > 0 ? 0 : 1); } else { b.x = sx * (s.A - R); if (Math.abs(b.vx) > .1) emit(s, 'cpared', { x: b.x, y: b.y, z: b.z }); b.vx *= -.72; b.sf = 0; if (b.hot) b.hot = 0; } }
    if (Math.abs(b.z) > s.B - R) { b.z = (b.z < 0 ? -1 : 1) * (s.B - R); if (Math.abs(b.vz) > .08) emit(s, 'cpared', { x: b.x, y: b.y, z: b.z }); b.vz *= -.76; if (b.hot && b.hot < 3) b.hot = 0; }
  }

  function step(s, I) {
    s.f++; s.t++; s.ev = []; const b = s.b;
    if (s.ph === 'intro') { if (!s.dm && !s.tr && (s.t === 20 || s.t === 80 || s.t === 140)) emit(s, 'kcnt', { n: 3 - (s.t - 20) / 60 }); if (s.t >= (s.dm ? 1 : s.tr ? 30 : 200)) { s.ph = 'juego'; s.t = 0; if (!s.dm) emit(s, 'kgo'); } }
    else if (s.ph === 'saque') { if (s.t >= 46) { s.ph = 'juego'; s.t = 0; emit(s, 'csaca', { te: s.kt }); } }
    else if (s.ph === 'gol') { if (s.w >= 0 ? s.t >= 100 : s.t >= (s.dm ? 90 : 150)) { if (s.w >= 0) { s.ph = 'end'; s.t = 0; emit(s, 'over', { w: s.w }); } else { s.ph = 'saque'; s.t = 0; coloca(s); } } }
    else if (s.ph === 'end') { if (s.t === 150) emit(s, 'match', { i: s.w }); }
    else if (!s.tr && !s.dm) { s.ck++; if (s.ck === DUR - 600) emit(s, 'capura'); if (s.ck >= DUR && !s.gg) { if (s.pts[0] !== s.pts[1]) { s.w = s.pts[0] > s.pts[1] ? 0 : 1; s.ph = 'end'; s.t = 0; s.ow = -1; emit(s, 'over', { w: s.w, r: 1 }); } else { s.gg = 1; emit(s, 'coro'); } } }
    if (s.ph === 'juego') { for (let i = 0; i < s.n; i++) suma(s, i, s.tr ? .28 : .07); for (const t of [0, 1]) if (s.mu[t] > 0) s.mu[t]--;
      /* si la pelota es del otro y tu jugador quedó lejos, pasás solo al que está más cerca (menos si acabás de elegir con la E) */
      if (s.f % 15 === 0 && !(s.ow >= 0 && s.p[s.ow].gk)) for (let i = 0; i < s.n; i++) { const u = s.p[s.c[i]], o = s.ow >= 0 ? s.p[s.ow].te : b.to >= 0 ? s.p[b.to].te : b.im >= 0 ? u.te : -1; if (!s.el[i] && o !== u.te && s.ow !== u.i && !u.ac && len(u.x - b.x, u.z - b.z) > 6) cambia(s, i, 4); } }
    const V = s.p.map(p => { const k = seat(s, p.i); return p.gk ? 0 : k >= 0 ? I[k] | 0 : piensa(s, p, s.lv); }); if (s.ph === 'juego') for (let i = 0; i < s.n; i++) { const u = s.p[s.c[i]]; if (s.el[i] > 0) s.el[i]--; if (V[u.i] & ~u.pi & CA && s.ow !== u.i && cambia(s, i, 0)) s.el[i] = 90; }
    for (const p of s.p) if (p.gk) arquero(s, p); else jugador(s, p, V[p.i]);
    for (const p of s.p) for (const q of s.p) if (q.i > p.i && !p.ev && !q.ev) { const x = q.x - p.x, z = q.z - p.z, m = len(x, z); if (m < .72 && m > 1e-6) { const k = (.72 - m) * .3; p.x -= x / m * k; p.z -= z / m * k; q.x += x / m * k; q.z += z / m * k; } } for (const p of s.p) if (!p.gk) { p.x = cl(p.x, -s.A + .35, s.A - .35); p.z = cl(p.z, -s.B + .35, s.B - .35); }
    if (s.ow < 0) pelota(s);
    /* al que recién recibe el mando no le cuentan los botones que ya venían apretados */
    for (let i = 0; i < s.n; i++) s.p[s.c[i]].pi = I[i] | 0; return s;
  }

  /* ---------- la cabeza de los que no maneja nadie, y de la compu ----------
     qt: cada cuánto se tira a quitar · tr: si gambetea · er: cuánto se equivoca · tm: si patea en buen momento */
  const LV = [{ qt: .1, tr: .08, sl: .002, dv: .6, pn: .25, sp: 0, po: .05 }, { qt: .28, tr: .3, sl: .008, dv: .92, pn: .45, sp: 1, po: .2 }, { qt: .5, tr: .7, sl: .02, dv: 1, pn: .65, sp: 1, po: .5 }];
  const rumbo = (x, z) => { let k = 0, m = -9; for (let i = 0; i < 16; i++) { const v = D16[i][0] * x + D16[i][1] * z; if (v > m) { m = v; k = i; } } return k + 1; };
  function piensa(s, p, lv) {
    if (p.st || s.ph !== 'juego') return s.ph === 'gol' && s.gt === p.te && s.gi >= 0 && s.gi !== p.i ? rumbo(s.p[s.gi].x - p.x, s.p[s.gi].z - p.z) : 0; const C = LV[lv === undefined ? 1 : lv], b = s.b, d = dr(p.te), A = s.A, B = s.B, prv = p.pi, has = s.ow === p.i, ow = s.ow >= 0 ? s.p[s.ow] : null, T = s.f >> 3, ho = (k, n) => hz((s.f / n | 0) * 31 + k, p.i), E = s.p.filter(q => q.te !== p.te && !q.gk); let o = 0; const go = (x, z, st, sp) => { const l = len(x, z); if (l > (st || .3)) { o |= rumbo(x, z); if (sp && l > sp && C.sp) o |= SP; } }, press = k => { if (!(prv & k)) o |= k; };
    if (has) {
      const gx = d * A - p.x, gz = -p.z * .6, D = len(gx, p.z); let ne = null, nd = 9; for (const e of E) { const l = len(e.x - p.x, e.z - p.z); if (l < nd && !e.st) { nd = l; ne = e; } }
      if (p.ch) { const z = s.p.find(q => q.gk && q.te !== p.te).z, up = ho(1, 60) > .5 ? 1 : -1, k = z > .25 ? 9 : z < -.25 ? 1 : up > 0 ? 1 : 9, w = D < 6 ? 14 : D < 10 ? 22 : 30; return (p.ch < w + (1 - C.dv) * 40 * ho(5, 60) ? TI : 0) | (ho(2, 60) < C.dv ? k : 0); }
      let bl = 0; for (const e of E) { const x = e.x - p.x, z = e.z - p.z, t = (x * gx + z * -p.z) / (D * D || 1); if (t > .05 && t < .8) { const q = Math.abs(x * -p.z - z * gx) / (D || 1); if (q < .8) bl = 1; } } if (p.ac === 9) return o; const fu = fuego(p); if (D < 8.4 && (!bl || D < 5) && ho(3, 12) < (D < 6 ? .75 : .2) || fu && D < 12) { press(TI); return o | rumbo(gx, gz); }
      if (ne && nd < 1.9) { const x = ne.x - p.x, z = ne.z - p.z, f = (x * d) / (nd || 1); if (!p.tc && ho(4, 14) < C.tr && nd < 1.6) { press(TR); const lat = p.z > B * .5 ? 9 : p.z < -B * .5 ? 1 : z > 0 ? 9 : 1; return o | (f > .5 && ho(6, 20) > .5 ? rumbo(x, z) : lat); }
        let q = null, m = -9; for (const u of s.p) if (u.te === p.te && u.i !== p.i && !u.gk) { let k = 9; for (const e of E) k = Math.min(k, len(e.x - u.x, e.z - u.z)); const l = len(u.x - p.x, u.z - p.z); k = Math.min(k, 4) + d * (u.x - p.x) * .16 - Math.abs(l - 6) * .1; if (l > 2 && k > m) { m = k; q = u; } } if (q && m > 1.4 && ho(7, 16) < C.pn) { press(len(q.x - p.x, q.z - p.z) > 9 ? GL : PA); return o | rumbo(q.x - p.x, q.z - p.z); } }
      let x = gx / D, z = gz / D; for (const e of E) { const a = e.x - p.x, c = e.z - p.z, l = len(a, c); if (l < 3.6 && a * d > -.6) { const k = (3.6 - l) / 3.6 * 1.15; z -= (c >= 0 ? 1 : -1) * k; x -= a / (l || 1) * k * .3; } } if (p.z > B - 1.6) z -= .9; if (p.z < -B + 1.6) z += .9; o |= rumbo(x, z); if (C.sp && nd > 2.6 && D > 6) o |= SP; return o;
    }
    const MT = s.p.filter(q => q.te === p.te && !q.gk), my = len(b.x - p.x, b.z - p.z);
    if (!ow) { /* suelta: va el que llega antes; los demás se ubican */
      const t = Math.min(26, my / .13), tx = cl(b.x + b.vx * t * .8, -A + .5, A - .5), tz = cl(b.z + b.vz * t * .8, -B + .5, B - .5), me = len(tx - p.x, tz - p.z); let k = 0; for (const q of MT) if (q !== p && !q.st && len(tx - q.x, tz - q.z) < me - .01) k++; if (b.to === p.i || (!k && b.to < 0) || (!k && b.to >= 0 && s.p[b.to].te !== p.te)) { const D = len(d * A - p.x, p.z); if (b.y > .6 && my < 2.2 && D < 9 && ho(8, 20) < C.tr) press(TI); go(tx - p.x, tz - p.z, .1, .8); return o; } return ubica(s, p, o, C, b.to >= 0 && s.p[b.to].te === p.te || b.lt === p.te);
    }
    if (ow.te === p.te) return ubica(s, p, o, C, 1);
    /* defender */
    let k = 0; for (const q of MT) if (q !== p && !q.st && len(b.x - q.x, b.z - q.z) < my - .01) k++; const gx = -d * A; if (!k) { if (ow.gk) { go(b.x + d * -4 - p.x, b.z - p.z, 1, 0); return o; } if (my < 1.15 && ho(9, 9) < C.qt) press(PA); else if (my > 1.3 && my < 2 && ho(10, 9) < C.sl) press(TI); const l = len(gx - ow.x, ow.z) || 1, x = ow.x + ow.vx * 7 + (gx - ow.x) / l * .7, z = ow.z + ow.vz * 7 - ow.z / l * .7; go(x - p.x, z - p.z, .15, 1.6); return o; }
    if (k === 1) { const l = len(gx - b.x, b.z) || 1, q = Math.min(4, l * .5); go(b.x + (gx - b.x) / l * q - p.x, b.z - b.z / l * q - p.z, .4, 2.5); return o; }
    let m = null, u = 1e9; const L = E.filter(e => e !== ow); for (const e of L) { const w = len(e.x - p.x, e.z - p.z) + Math.abs(e.x - gx) * .1; if (w < u) { u = w; m = e; } } if (m) { const l = len(gx - m.x, m.z) || 1; go(m.x + (gx - m.x) / l * 1.6 - p.x, m.z - m.z / l * 1.6 - p.z, .5, 2.5); } return o;
  }
  /* sin la pelota: at 1, el equipo ataca y él se muestra; 0, vuelve a su lugar */
  function ubica(s, p, o, C, at) {
    const b = s.b, d = dr(p.te), L = s.p.filter(q => q.te === p.te && !q.gk && q.i !== s.ow && q.i !== s.b.to), k = Math.max(0, L.indexOf(p)), z0 = b.z > 0 ? -1 : 1; let x, z; if (at) { const Q = [[5.2, z0 * .55], [.6, -z0 * .62 * (Math.abs(b.z) > 2 ? -1 : 1)], [-5, z0 * .1]][Math.min(k, 2)]; x = b.x + d * Q[0]; z = Q[1] * s.B; x = cl(x, -s.A + 3, s.A - 2.6); z += (hz(s.f / 70 | 0, p.i) - .5) * 2.4; } else { const f = FORM[s.m][p.o]; x = d * f[0] * s.A + b.x * .4; z = f[1] * s.B * .8 + b.z * .2; }
    const a = x - p.x, c = z - p.z, l = len(a, c); if (l > .7) { o |= rumbo(a, c); if (l > 3.4 && C.sp) o |= SP; } return o;
  }
  /* cuándo le conviene a la compu usar el poder */
  function conviene(s, p, k) {
    const b = s.b, d = dr(p.te), has = s.ow === p.i, o = s.ow >= 0 ? s.p[s.ow] : null, riv = o && o.te !== p.te && !o.gk, D = len(d * s.A - p.x, p.z), my = len(b.x - p.x, b.z - p.z); let nr = 0, nd = 9; for (const q of s.p) if (q.te !== p.te && !q.gk && !q.st) { const l = len(q.x - p.x, q.z - p.z); if (l < 6) nr++; if (l < nd) nd = l; }
    return k === 0 ? has && D < 12 : k === 1 ? has && D > 7 : k === 2 ? (riv && !firme(o) || !o) && my < 9 && my > 1.5 : k === 3 ? riv && my < 6 || has && nr > 1 : k === 4 ? riv && b.x * d < -s.A * .35 : k === 5 ? has || riv && my < 4 : has && nd < 1.8 && D > 6 || riv && my > 4 && my < 6.5;
  }
  const ai = (s, i, lv) => { const p = s.p[s.c[i]]; let o = piensa(s, p, lv); if (s.pw[i] >= 100 && s.ph === 'juego' && !(p.pi & PO) && !p.st && hz((s.f / 12 | 0) * 31 + 11, i) < LV[lv === undefined ? 1 : lv].po && conviene(s, p, s.kp[i])) o |= PO; return o; };
  /* a quién le va el pase si aprieta ahora, para mostrarlo */
  const destino = (s, p, dx, dz) => { const q = companero(s, p, dx, dz); return q ? q.i : -1; };
  return { PO, PWN, PWX, PWP, poderDe, destino, firme, fuego, MX, MZ, make, step, clone, hash, ai, piensa, D16, CN, LI, DUR, PA, TI, GL, SP, TR, CA, R, GW, GH, DIM, dr };
})();
