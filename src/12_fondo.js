/* ===== A FONDO: MOTOR DE CARRERAS (determinista) =====
   Usa decimales, pero solo con + - * / y raíz, y una tabla para seno y coseno: todas las PCs calculan lo mismo.
   Medidas en metros y cuadros (60 por segundo). x a la derecha, z adelante, y arriba. */
const Fondo = (() => {
  const SN = Array.from({ length: 4098 }, (_, i) => Math.round(Math.sin(i * Math.PI / 2048) * 1e6) / 1e6), TW = 2048 / Math.PI;
  const sin = a => { let t = a * TW; t -= Math.floor(t / 4096) * 4096; const i = Math.min(4096, Math.floor(t)); return SN[i] + (SN[i + 1] - SN[i]) * (t - i); }, cos = a => sin(a + Math.PI / 2);
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, sgn = v => v > 0 ? 1 : v < 0 ? -1 : 0, abs = Math.abs;
  /* botones: A acelera · B frena · D derrapa · I objeto · K para atrás · V mirar atrás · H bocina; los bits 7 a 10 son el volante */
  const K = { A: 1, B: 2, D: 4, I: 8, K: 16, V: 32, H: 64 }, steer = m => (m >> 7 & 7) / 7 * (m & 1024 ? -1 : 1), wheel = v => { const q = Math.min(7, Math.round(abs(v) * 7)); return q ? q << 7 | (v < 0 ? 1024 : 0) : 0; };
  /* top: velocidad · acc: aceleración · w: peso · h: manejo · o: cuánto aguanta afuera del camino */
  const CARS = [
    { id: 'fitito', n: 'Fitito', d: 'Chiquito y ágil. Sale como un tiro.', top: .569, acc: 1.3, w: .72, h: 1.09, o: 0, bar: [2, 5, 5, 1] },
    { id: 'citro', n: '3CV', d: 'Blando y noble. Se banca la tierra.', top: .564, acc: 1.15, w: .85, h: 1.03, o: .13, bar: [2, 4, 4, 4] },
    { id: 'torino', n: 'Torino', d: 'El más rápido en la recta.', top: .586, acc: .88, w: 1.06, h: .95, o: 0, bar: [5, 2, 2, 1] },
    { id: 'falcon', n: 'Falcon TC', d: 'De Turismo Carretera. Pesado y veloz.', top: .582, acc: .9, w: 1.28, h: .94, o: .03, bar: [4, 2, 2, 2] },
    { id: 'rastro', n: 'Rastrojero', d: 'Va por cualquier lado y no lo mueve nadie.', top: .567, acc: .97, w: 1.34, h: .96, o: .19, bar: [3, 3, 2, 5] },
    { id: 'tacho', n: 'Tacho', d: 'Taxi porteño. Parejo en todo.', top: .574, acc: 1.04, w: 1, h: 1, o: .06, bar: [3, 3, 3, 3] }
  ];
  const LAPS = 3, R = .95, PTS = [15, 12, 10, 8, 6, 4, 2, 1];
  const emit = (s, k, o) => s.ev.push(Object.assign({ k }, o)), rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; }, hsh = (a, b) => ((Math.imul(a + 101, 374761393) ^ Math.imul(b + 17, 668265263)) >>> 8) % 1000 / 1000;
  /* objetos, según el puesto: [adelante … atrás] */
  const IT = { mate: [1, 4, 5, 3], termo: [0, 1, 4, 5], pelota: [5, 5, 3, 0], chancla: [0, 5, 5, 2], bache: [6, 3, 1, 0], cobertor: [4, 2, 1, 1], chori: [0, 0, 2, 4], corte: [0, 0, .6, 1.6], bondi: [0, 0, 1, 4], foto: [0, .4, 1.4, 1] }, KEYS = Object.keys(IT);

  function kart(car, cpu, x, y, z, a, seg) { return { car, cpu, x, y, z, a, vx: 0, vy: 0, vz: 0, g: 1, sy: 0, seg, fr: 0, lat: 0, lap: -1, ml: 0, pr: 0, rk: 0, st: 0, pm: 0, dr: 0, dc: 0, bt: 0, bl: 0, sp: 0, sk: '', inv: 0, air: 0, ra: 0, tk: 0, it: '', ic: 0, rl: 0, bo: 0, ch: 0, cor: 0, mul: 0, cob: 0, rs: 0, sl: 0, sb: 0, fin: 0, ww: 0, tl: 0, t0: 0, best: 0, hk: 0, hr: 0, us: 0 }; }
  /* op: { tk: pista, cars: [auto de cada uno], cpu: [1 si maneja la compu], lv: nivel, it: objetos, sd: semilla, tr: contrarreloj, dm: demo } */
  function make(F, te, rot, op) {
    const T = Pistas.get(op.tk), n = op.cars.length, s = { f: 0, c: 0, ph: 'intro', pt: 0, tk: op.tk, lv: op.lv, itm: op.it ? 1 : 0, tr: op.tr ? 1 : 0, dm: op.dm ? 1 : 0, rg: (op.sd | 0) + 11, w: -1, ft: 0, no: 0, p: [], pj: [], bx: T.bx.map(() => 0), ev: [] };
    /* grilla de largada: cada uno en un lugar distinto, sorteado con la semilla */
    const used = {}; for (let i = 0; i < n; i++) { let k = (i * 3 + rot * 2 + (op.sd >>> 3) % n) % n; while (used[k]) k = (k + 1) % n; used[k] = 1; const seg = T.N - 4 - Math.floor(k * 1.7), l = n === 1 ? 0 : k % 2 ? 4 : -4, q = T.at(seg), p = kart(op.cars[i], op.cpu[i] ? 1 : 0, q.x + q.nx * l, q.y, q.z + q.nz * l, ang(q.tx, q.tz), seg); p.lat = l; p.rk = k; p.pr = seg - T.N; s.p.push(p); }
    if (s.tr) { s.p[0].it = 'mate'; s.p[0].ic = 3; } return s;
  }
  /* ángulo de una dirección, buscando en la tabla (sin funciones que varíen entre navegadores) */
  function ang(x, z) { let lo = -Math.PI, hi = Math.PI, b = 0, m = -9; for (let i = 0; i < 64; i++) { const a = lo + (hi - lo) * i / 64, d = sin(a) * x + cos(a) * z; if (d > m) { m = d; b = a; } } let w = .1; for (let k = 0; k < 14; k++) { for (const e of [-w, w]) { const d = sin(b + e) * x + cos(b + e) * z; if (d > m) { m = d; b += e; } } w /= 2; } return b; }
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => Object.assign({}, p)); c.pj = s.pj.map(q => Object.assign({}, q)); c.bx = s.bx.slice(); c.ev = []; return c; };
  const hash = s => { const t = JSON.stringify([s.f, s.c, s.ph, s.pt, s.rg, s.ft, s.no, s.p, s.pj, s.bx]); let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; };

  /* ---------- la calle ---------- */
  function locate(T, p) { // tramo más cercano, buscando solo alrededor de donde estaba
    let b = p.seg, m = 1e12; for (let k = -4; k <= 7; k++) { const q = T.at(p.seg + k), d = (p.x - q.x) * (p.x - q.x) + (p.z - q.z) * (p.z - q.z); if (d < m) { m = d; b = p.seg + k; } }
    let q = T.at(b), al = (p.x - q.x) * q.tx + (p.z - q.z) * q.tz; if (al < 0) { b--; q = T.at(b); al = (p.x - q.x) * q.tx + (p.z - q.z) * q.tz; } return [b, cl(al / T.st, 0, 1)];
  }
  const RH = 1.5, RL = 3; // alto y largo (en tramos) de las rampas
  function floor(T, b, f, lat) { // altura del piso; -999 si no hay
    const q = T.at(b), e = T.at(b + 1); if (q.g || (q.d && (lat > q.wr || lat < -q.wl))) return -999; let y = q.y + (e.y - q.y) * f; const i = (b % T.N + T.N) % T.N;
    for (const r of T.rp) { const k = i - (r.i - RL); if (k >= 0 && k < RL && abs(lat - r.l) <= r.w) y += RH * (k + f) / RL; } return y;
  }
  const slope = (T, b, lat) => { const i = (b % T.N + T.N) % T.N; for (const r of T.rp) if (i >= r.i - RL && i < r.i && abs(lat - r.l) <= r.w) return r.v; return 0; };

  /* ---------- golpes y objetos ---------- */
  function spin(s, i, a, h, len) { // devuelve 1 si le pegó
    const p = s.p[i]; if (p.inv > 0 || p.ch > 0 || p.bo > 0 || p.rs > 0 || p.sp > 0) return 0; if (p.cob > 0) { p.cob = 0; p.inv = 40; emit(s, 'cobre', { i, x: p.x, y: p.y, z: p.z }); return 0; }
    p.sp = len; p.sk = h; p.inv = len + 60; p.dr = p.dc = p.bt = p.tk = 0; if (p.g && h !== 'bache') { p.vy = .2; p.g = 0; } if (p.ic > 1) p.ic--; emit(s, 'golpe', { i, a, h, x: p.x, y: p.y, z: p.z }); return 1;
  }
  function give(s, i) { const n = s.p.length, t = n < 2 ? 0 : s.p[i].rk / (n - 1) * 3, a = Math.floor(t), f = t - a, W = KEYS.map(k => { if ((k === 'foto' || k === 'corte') && (s.no > 0 || s.p[i].lap < 0)) return 0; const v = IT[k]; return Math.round((v[a] * (1 - f) + v[Math.min(3, a + 1)] * f) * 100); }); let r = rnd(s, W.reduce((x, y) => x + y, 0)); for (let j = 0; j < W.length; j++) { r -= W[j]; if (r < 0) return KEYS[j]; } return 'mate'; }
  function use(s, T, i, m) {
    const p = s.p[i], k = p.it, fx = sin(p.a), fz = cos(p.a), back = m & K.K, me = { o: i, seg: p.seg, l: 600, t: -1, w: 0 }; if (--p.ic <= 0) { p.it = ''; p.ic = 0; } p.us = 14; emit(s, 'usa', { i, h: k, x: p.x, y: p.y, z: p.z });
    if (k === 'mate' || k === 'termo') { p.bt = Math.max(p.bt, 75); p.bl = 2; }
    else if (k === 'pelota') { const v = back ? -.75 : .95; s.pj.push(Object.assign(me, { k, x: p.x + fx * 2.6 * sgn(v), y: p.y + .5, z: p.z + fz * 2.6 * sgn(v), vx: fx * v, vz: fz * v, vy: 0, w: 14 })); }
    else if (k === 'chancla') { let t = -1; for (let j = 0; j < s.p.length; j++) if (s.p[j].rk === p.rk - 1) t = j; if (back) t = -1; const v = back ? -.7 : .84; s.pj.push(Object.assign(me, { k, t, x: p.x + fx * 2.6 * sgn(v), y: p.y + .6, z: p.z + fz * 2.6 * sgn(v), vx: fx * v, vz: fz * v, vy: 0, w: 14 })); }
    else if (k === 'bache') { const f = m & K.V ? 0 : 0; s.pj.push(Object.assign(me, { k, x: p.x - fx * 2.7, y: p.y, z: p.z - fz * 2.7, vx: 0, vz: 0, vy: f, l: 5400, w: 20 })); }
    else if (k === 'cobertor') p.cob = 720; else if (k === 'chori') { p.ch = 420; p.sp = 0; p.cor = p.mul = 0; }
    else if (k === 'bondi') { p.bo = 330; p.sp = p.dr = p.dc = p.cor = p.mul = 0; }
    else if (k === 'corte') { s.no = 900; s.p.forEach((q, j) => { if (j === i || q.fin || q.ch > 0 || q.bo > 0) return; if (q.cob > 0) { q.cob = 0; emit(s, 'cobre', { i: j, x: q.x, y: q.y, z: q.z }); return; } q.cor = 170 + Math.floor(130 * (1 - q.rk / Math.max(1, s.p.length - 1))); q.it = ''; q.ic = q.rl = 0; q.dr = q.dc = 0; }); emit(s, 'corte', { i }); }
    else if (k === 'foto') { s.no = 900; let t = -1; for (let j = 0; j < s.p.length; j++) if (j !== i && !s.p[j].fin && (t < 0 || s.p[j].rk < s.p[t].rk)) t = j; if (t >= 0) s.pj.push(Object.assign(me, { k, t, x: p.x, y: p.y + 3, z: p.z, vx: 0, vz: 0, vy: 0, l: 1500 })); }
  }

  /* ---------- un cuadro de cada auto ---------- */
  function upd(s, T, p, i, m) {
    const C = CARS[p.car], ed = m & ~p.pm, st0 = steer(m); p.pm = m; p.st += cl(st0 - p.st, -.15, .15);
    for (const k of ['inv', 'bt', 'ch', 'cor', 'mul', 'cob', 'us']) if (p[k] > 0) p[k]--;
    if (p.rl > 0 && --p.rl === 0) { p.it = give(s, i); p.ic = p.it === 'termo' ? 3 : 1; emit(s, 'item', { i, h: p.it }); }
    const Q0 = T.at(p.seg);
    if (p.rs > 0) { p.rs--; if (p.rs === 70) { let b = p.seg; for (let k = 0; k < 60 && (T.at(b).g || T.at(b).d || slope(T, b, 0) || T.hz.some(h => abs(h.i - (b % T.N + T.N) % T.N) < 3)); k++) b--; const q = T.at(b); if (b < p.seg) { p.seg = b; } p.x = q.x; p.z = q.z; p.a = ang(q.tx, q.tz); p.lat = 0; p.fr = 0; } if (p.rs <= 70) { p.y = T.at(p.seg).y + 5 * p.rs / 70; if (p.rs === 0) { p.g = 1; p.inv = 90; p.sy = 0; p.y = T.at(p.seg).y; emit(s, 'baja', { i, x: p.x, y: p.y, z: p.z }); } } p.vx = p.vy = p.vz = 0; return; }
    if (p.bo > 0) { // convertido en colectivo: va solo por el mejor camino
      p.bo--; const b = p.seg + 5, q = T.at(b), tx = q.x + q.nx * q.ln * .8 - p.x, tz = q.z + q.nz * q.ln * .8 - p.z, d = Math.sqrt(tx * tx + tz * tz) || 1, v = .98; p.vx += (tx / d * v - p.vx) * .2; p.vz += (tz / d * v - p.vz) * .2; p.x += p.vx; p.z += p.vz; const c = sin(p.a) * tz - cos(p.a) * tx; p.a += cl(-c / d * .3, -.12, .12); track(s, T, p, i); const y = T.at(p.seg).y + (T.at(p.seg + 1).y - T.at(p.seg).y) * p.fr; p.y += (y - p.y) * .3; p.vy = 0; p.g = 1; p.sy = 0; p.air = 0;
      if (p.rk === 0) p.bo = Math.max(0, p.bo - 3); if (p.bo === 0) { p.bt = 40; p.inv = 60; emit(s, 'baja', { i, x: p.x, y: p.y, z: p.z }); } return;
    }
    const fx = sin(p.a), fz = cos(p.a); let u = p.vx * fx + p.vz * fz, l = p.vx * fz - p.vz * fx; const off = p.g && abs(p.lat) > Q0.hw + .3, free = p.bt > 0 || p.ch > 0, S = Pistas.PISO[Q0.s];
    let top = C.top * S.v; if (p.cpu) top *= p.hr || 1; if (p.ch > 0) top *= 1.15; if (p.bt > 0) top *= 1.24 + p.bl * .03; if (off && !free) top *= .53 + C.o; if (p.cor > 0) top *= .72; if (p.mul > 0) top *= .4; if (p.hk > 0) { p.hk--; top *= .2; }
    if (p.sp > 0) { p.sp--; u *= .95; }
    else if (p.g) {
      if (m & K.B && !(p.bt > 0)) u = u > .02 ? u - .017 : Math.max(-.2, u - .006); else if (m & K.A || p.bt > 0) { if (u < top) u += Math.min(top - u, (.0021 + (top - u) * .0145) * C.acc * (p.bt > 0 ? 4 : 1)); else u -= (u - top) * (off ? .075 : .045); } else u *= .986;
      /* saltito y derrape */
      if (ed & K.D && u > .12) { p.vy = .125; p.g = 0; p.sy = 0; p.hop = 0; emit(s, 'salta', { i, x: p.x, y: p.y, z: p.z }); }
      else if (m & K.D && !p.dr && abs(st0) > .28 && u > C.top * .52 && !(off && !free)) { p.dr = sgn(st0); p.dc = 0; }
    } else if (ed & K.D && p.ra && !p.tk && p.air < 24) { p.tk = 1; emit(s, 'truco', { i, x: p.x, y: p.y, z: p.z }); }
    if (p.dr) {
      const n = p.dc < 55 ? 0 : p.dc < 125 ? 1 : p.dc < 215 ? 2 : 3;
      if (!(m & K.D)) { if (n) { p.bt = Math.max(p.bt, [0, 34, 62, 100][n]); p.bl = n - 1; emit(s, 'turbo', { i, n, x: p.x, y: p.y, z: p.z }); } p.dr = p.dc = 0; }
      else if (p.sp > 0 || u < C.top * .4 || (off && !free && p.g)) p.dr = p.dc = 0;
      else if (p.g) { p.dc += 1 + Math.max(0, p.st * p.dr) * .55; const k = p.dc < 55 ? 0 : p.dc < 125 ? 1 : p.dc < 215 ? 2 : 3; if (k > n) emit(s, 'chispa', { i, n: k }); }
    }
    if (!p.sp) { const w = p.dr ? p.dr * (.0146 + .0112 * p.st * p.dr) * C.h : p.st * .0238 * C.h * Math.min(1, abs(u) / .2) * (u < 0 ? -1 : 1); p.a += p.g ? w : w * .55; }
    if (p.g) { const g = p.dr ? Math.min(.09, S.g) : p.sp ? .06 : S.g * (off ? .8 : 1); l *= 1 - g; }
    const nx = sin(p.a), nz = cos(p.a); p.vx = nx * u + fz * l; p.vz = nz * u - fx * l;
    /* rebufo: ir pegado atrás de otro */
    let tow = 0; if (p.g && u > C.top * .8) for (let j = 0; j < s.p.length; j++) if (j !== i) { const q = s.p[j], dx = q.x - p.x, dz = q.z - p.z, a = dx * fx + dz * fz, b = abs(dx * fz - dz * fx); if (a > 2 && a < 13 && b < 1.5 && q.rs <= 0) tow = 1; } if (tow) { if (++p.sl === 100) { p.bt = Math.max(p.bt, 50); p.bl = 0; p.sl = 0; emit(s, 'rebufo', { i }); } } else if (p.sl > 0) p.sl = Math.max(0, p.sl - 3);
    move(s, T, p, i, u); if (ed & K.I && p.it && !p.sp && !p.rl) use(s, T, i, m); if (ed & K.H) emit(s, 'bocina', { i });
  }
  /* avanza, encuentra el tramo y cuenta vueltas */
  function track(s, T, p, i) {
    const o = p.seg, [b, f] = locate(T, p); p.seg = b; p.fr = f; const q = T.at(b), e = T.at(b + 1), nx = q.nx + (e.nx - q.nx) * f, nz = q.nz + (e.nz - q.nz) * f; p.lat = (p.x - q.x - (e.x - q.x) * f) * nx + (p.z - q.z - (e.z - q.z) * f) * nz;
    while (p.seg >= T.N) { p.seg -= T.N; p.lap++; } while (p.seg < 0) { p.seg += T.N; p.lap--; } p.pr = p.lap * T.N + p.seg + p.fr;
    if (p.lap > p.ml && s.ph !== 'intro') { const t = s.c - p.t0; p.t0 = s.c; if (!p.best || t < p.best) p.best = t; p.ml = p.lap; if (p.ml >= LAPS && !p.fin) { p.fin = s.c; s.w = s.w < 0 ? i : s.w; emit(s, 'kfin', { i, n: s.p.filter(q => q.fin).length }); } else if (!p.fin) emit(s, 'klap', { i, n: p.ml }); }
    return [q, nx, nz];
  }
  function move(s, T, p, i, u) {
    p.x += p.vx; p.z += p.vz; let [q, nx, nz] = track(s, T, p, i); const sd = p.lat > 0 ? 1 : -1, lim = (sd > 0 ? q.wr : q.wl) - R * .8;
    if (abs(p.lat) > lim && !q.d) { const o = abs(p.lat) - lim, vn = (p.vx * nx + p.vz * nz) * sd; p.x -= nx * o * sd; p.z -= nz * o * sd; p.lat = lim * sd; if (vn > 0) { p.vx -= nx * sd * vn * 1.4; p.vz -= nz * sd * vn * 1.4; const k = vn > .16 ? .86 : .985; p.vx *= k; p.vz *= k; if (vn > .1) { emit(s, 'pared', { i, x: p.x + nx * sd, y: p.y + .6, z: p.z + nz * sd, pw: vn > .22 ? 2 : 1 }); if (vn > .17) { p.dr = p.dc = 0; } } } }
    const gy = floor(T, p.seg, p.fr, p.lat), rv = slope(T, p.seg, p.lat);
    if (p.g) { const d = gy - p.y; if (gy < -900 || d < p.sy - .06) { p.g = 0; p.air = 0; p.tk = 0; p.ra = p.on ? 1 : 0; p.vy = p.on ? p.on * Math.min(1.15, abs(u) / .58) : Math.max(0, p.sy); if (p.on) emit(s, 'vuela', { i, x: p.x, y: p.y, z: p.z }); } else { p.sy = d; p.y = gy; } }
    p.on = p.g ? rv : 0;
    if (!p.g) { p.air++; p.vy -= .0125; p.y += p.vy; if (gy > -900 && p.y <= gy && p.y > gy - 2.5) { p.g = 1; p.y = gy; p.sy = 0; if (p.air > 12) emit(s, 'cae', { i, x: p.x, y: p.y, z: p.z, pw: p.air > 34 ? 2 : 1 }); if (p.tk) { p.bt = Math.max(p.bt, 48); p.bl = 1; emit(s, 'turbo', { i, n: 1, x: p.x, y: p.y, z: p.z }); } p.tk = p.ra = 0; p.vy = 0; } else if (p.y < q.y - 9) { p.rs = 130; p.dr = p.dc = p.bt = p.sp = 0; if (p.ic > 0 && p.it) { p.it = ''; p.ic = 0; } emit(s, 'grua', { i, x: p.x, y: p.y, z: p.z }); return; } }
    if (p.g) for (const b of T.tb) { const k = p.seg - b.i; if (k >= 0 && k < 2 && abs(p.lat - b.l) < b.w) { if (p.bt < 30) emit(s, 'turbo', { i, n: 2, x: p.x, y: p.y, z: p.z }); p.bt = Math.max(p.bt, 52); p.bl = 1; } }
    for (const o of T.ob) { const dx = p.x - o.x, dz = p.z - o.z, d = Math.sqrt(dx * dx + dz * dz), m = o.r + R; if (d < m && d > 0) { const ax = dx / d, az = dz / d, vn = p.vx * ax + p.vz * az; p.x = o.x + ax * m; p.z = o.z + az * m; if (vn < 0) { p.vx -= ax * vn * 1.5; p.vz -= az * vn * 1.5; if (vn < -.1) emit(s, 'pared', { i, x: p.x - ax, y: p.y + .6, z: p.z - az, pw: vn < -.25 ? 2 : 1 }); } } }
    for (const h of T.hz) { const k = Math.min((p.seg - h.i + T.N) % T.N, (h.i - p.seg + T.N) % T.N); if (k < 6) for (let j = 0; j < h.n; j++) { const c = Pistas.cross(T, h, j, s.c), dx = p.x - c[0], dz = p.z - c[1], m = h.r + R; if (dx * dx + dz * dz < m * m && abs(p.y - c[2]) < 2.4) spin(s, i, -1, h.k, 58); } }
    if (s.ph === 'race' && s.itm) for (let j = 0; j < T.bx.length; j++) if (!s.bx[j]) { const b = T.bx[j], dx = p.x - b.x, dz = p.z - b.z; if (dx * dx + dz * dz < 3.6 && abs(p.y - b.y) < 2.4) { s.bx[j] = 170; emit(s, 'caja', { i, x: b.x, y: b.y + 1, z: b.z }); if (!p.it && !p.rl && !p.fin) p.rl = 95; } }
    const t = T.at(p.seg); if (sin(p.a) * t.tx + cos(p.a) * t.tz < -.35 && abs(u) > .08) p.ww++; else p.ww = 0; p.tl = abs(u) < .05 && s.ph === 'race' ? p.tl + 1 : 0; if (p.tl > 150 && (p.cpu || p.fin)) { p.rs = 130; p.tl = 0; }
  }
  function bumps(s) {
    const L = s.p; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], dx = b.x - a.x, dz = b.z - a.z, d2 = dx * dx + dz * dz; if (d2 > 3.4 || d2 === 0 || abs(a.y - b.y) > 1.6 || a.rs > 0 || b.rs > 0) continue; const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, A = a.ch > 0 || a.bo > 0, Bb = b.ch > 0 || b.bo > 0;
      if (A && !Bb) { if (spin(s, j, i, a.bo > 0 ? 'bondi' : 'chori', 66)) continue; } if (Bb && !A) { if (spin(s, i, j, b.bo > 0 ? 'bondi' : 'chori', 66)) continue; }
      const wa = CARS[a.car].w * (A ? 9 : 1), wb = CARS[b.car].w * (Bb ? 9 : 1), o = 1.844 - d, k = wb / (wa + wb); a.x -= nx * o * k; a.z -= nz * o * k; b.x += nx * o * (1 - k); b.z += nz * o * (1 - k); const v = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (v > 0) { const q = v * 1.25; a.vx -= nx * q * k; a.vz -= nz * q * k; b.vx += nx * q * (1 - k); b.vz += nz * q * (1 - k); if (v > .05) emit(s, 'choque', { i, a: j, x: (a.x + b.x) / 2, y: a.y + .6, z: (a.z + b.z) / 2, pw: v > .18 ? 2 : 1 }); }
    }
  }
  function shots(s, T) {
    const L = s.pj; for (const q of L) {
      q.l--; if (q.w > 0) q.w--;
      if (q.k === 'foto') { const v = s.p[q.t], t = T.at(q.seg + 3); let dx = t.x - q.x, dz = t.z - q.z; const g = v.pr - (Math.floor(v.pr / T.N) * T.N), near = (g - q.seg + T.N * 2) % T.N < 7; if (near) { dx = v.x - q.x; dz = v.z - q.z; } const d = Math.sqrt(dx * dx + dz * dz) || 1, k = Math.min(1.35, d); q.x += dx / d * k; q.z += dz / d * k; const [b] = locate(T, q); q.seg = (b % T.N + T.N) % T.N; q.y += ((near ? v.y : t.y) + 3.6 - q.y) * .2; if (near && d < 2.5) { q.l = 0; if (v.cob > 0) { v.cob = 0; emit(s, 'cobre', { i: q.t, x: v.x, y: v.y, z: v.z }); } else if (v.ch <= 0 && v.bo <= 0) { v.mul = 130; v.bt = v.dr = v.dc = 0; emit(s, 'multa', { i: q.t, a: q.o, x: v.x, y: v.y, z: v.z }); } } if (v.fin) q.l = 0; continue; }
      if (q.k !== 'bache') {
        if (q.k === 'chancla' && q.t >= 0) { const v = s.p[q.t]; if (v.fin || v.rs > 0) q.t = -1; else { let g = ((v.seg - q.seg) % T.N + T.N) % T.N, tx, tz; if (g < 7 || g > T.N - 4) { tx = v.x - q.x; tz = v.z - q.z; } else { const e = T.at(q.seg + 4); tx = e.x + e.nx * e.ln * .5 - q.x; tz = e.z + e.nz * e.ln * .5 - q.z; } const d = Math.sqrt(tx * tx + tz * tz) || 1, sp = .84; q.vx += (tx / d * sp - q.vx) * .16; q.vz += (tz / d * sp - q.vz) * .16; } }
        q.x += q.vx; q.z += q.vz; const [b, f] = locate(T, q); q.seg = (b % T.N + T.N) % T.N; const e = T.at(b), lat = (q.x - e.x) * e.nx + (q.z - e.z) * e.nz, sd = lat > 0 ? 1 : -1, lim = (sd > 0 ? e.wr : e.wl) - .5;
        if (abs(lat) > lim && !e.d) { q.x -= e.nx * sd * (abs(lat) - lim); q.z -= e.nz * sd * (abs(lat) - lim); const vn = (q.vx * e.nx + q.vz * e.nz) * sd; if (vn > 0) { q.vx -= e.nx * sd * vn * 2; q.vz -= e.nz * sd * vn * 2; q.n = (q.n || 0) + 1; emit(s, 'rebota', { x: q.x, y: q.y, z: q.z }); if (q.n > (q.k === 'pelota' ? 6 : 1)) q.l = 0; } }
        const gy = floor(T, b, f, lat); if (gy < -900) { if (q.k === 'pelota' || q.t < 0) { q.vy -= .012; q.y += q.vy; if (q.y < e.y - 8) q.l = 0; } } else if (q.y > gy + .55) { q.vy -= .012; q.y = Math.max(gy + .5, q.y + q.vy); } else { q.y = gy + .5; q.vy = 0; } for (const o of T.ob) { const dx = q.x - o.x, dz = q.z - o.z, d = Math.sqrt(dx * dx + dz * dz); if (d < o.r + .4) { const vn = (q.vx * dx + q.vz * dz) / d; if (vn < 0) { q.vx -= dx / d * vn * 2; q.vz -= dz / d * vn * 2; } if (q.k === 'chancla') q.l = 0; } }
      } else if (q.y > -900) { const [b, f] = locate(T, q), gy = floor(T, b, f, 0); if (gy > -900 && q.y > gy) q.y = Math.max(gy, q.y - .12); if (gy < -900) q.l = 0; }
      if (q.l > 0) for (let i = 0; i < s.p.length; i++) { const p = s.p[i]; if (i === q.o && q.w > 0) continue; const dx = p.x - q.x, dz = p.z - q.z, r = q.k === 'bache' ? 1.55 : 1.5; if (dx * dx + dz * dz < r * r && abs(p.y - q.y) < (q.k === 'bache' ? .5 : 1.8) && p.rs <= 0) { spin(s, i, q.o, q.k, q.k === 'bache' ? 52 : 64); q.l = 0; emit(s, 'rompe', { h: q.k, x: q.x, y: q.y, z: q.z }); break; } }
    }
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.l > 0 && b.l > 0 && a.k !== 'foto' && b.k !== 'foto' && !(a.k === 'bache' && b.k === 'bache') && a.w <= 0 && b.w <= 0 && (a.x - b.x) * (a.x - b.x) + (a.z - b.z) * (a.z - b.z) < 1.7 && abs(a.y - b.y) < 1.5) { a.l = b.l = 0; emit(s, 'rompe', { h: a.k, x: a.x, y: a.y, z: a.z }); } }
    s.pj = L.filter(q => q.l > 0); if (s.pj.length > 40) s.pj.splice(0, s.pj.length - 40);
  }

  /* ---------- la compu: no guarda nada, solo mira la carrera y decide ---------- */
  function drive(s, i) {
    const p = s.p[i], T = Pistas.get(s.tk), C = CARS[p.car], u = Math.sqrt(p.vx * p.vx + p.vz * p.vz), lv = s.lv, tm = Math.floor(s.c / 170), H = (hsh(i, tm) - .5) * 2, wob = [.55, .28, .12][lv]; if (p.fin || s.ph === 'end') return go(.8);
    if (s.ph !== 'race') return s.ph === 'count' && s.pt > 180 - 12 - [70, 48, 40][lv] * hsh(i, s.tk + 3) ? K.A : 0; if (p.rs > 0 || p.bo > 0) return 0; return go(1);
    function go(k) {
      const la = p.seg + 3 + Math.floor(u * 12), q = T.at(la), edge = q.d || T.at(p.seg + 2).d || T.at(p.seg + 14).d; let t = edge ? cl(q.ln * .45 + H * 1.2, -q.hw + 4, q.hw - 4) : cl(q.ln * (1 - wob * .6) + H * q.hw * wob * .8 + (hsh(i, 7) - .5) * 3, -q.hw + 2, q.hw - 2);
      /* cajas, si no tiene nada; baches y postes, esquivar */
      if (s.itm && !p.it && !p.rl) for (let j = 0; j < T.bx.length; j++) { const b = T.bx[j], g = ((b.i - p.seg) % T.N + T.N) % T.N; if (g > 1 && g < 14 && !s.bx[j]) { const e = T.at(b.i), bl = (b.x - e.x) * e.nx + (b.z - e.z) * e.nz; if (abs(bl - p.lat) < 5) { t = bl; break; } } }
      const dodge = (x, z, r, sg) => { const g = ((sg - p.seg) % T.N + T.N) % T.N; if (g < 1 || g > 13) return; const e = T.at(sg), bl = (x - e.x) * e.nx + (z - e.z) * e.nz; if (abs(t - bl) < r) t = bl + (t > bl || (t === bl && i % 2) ? r : -r); }; if (hsh(i, tm + 50) > [.45, .2, .05][lv]) for (const j of s.pj) if (j.k === 'bache') dodge(j.x, j.z, 3, j.seg);
      for (const o of T.ob) dodge(o.x, o.z, o.r + 3, o.i); for (const h of T.hz) for (let j = 0; j < h.n; j++) { const c = Pistas.cross(T, h, j, s.c + 25); if (abs(c[4]) < q.hw + 2) dodge(c[0], c[1], h.r + 2.4, h.i); }
      t = cl(t, -q.hw + 1.6, q.hw - 1.6); const dx = q.x + q.nx * t - p.x, dz = q.z + q.nz * t - p.z, d = Math.sqrt(dx * dx + dz * dz) || 1, e = (dx * cos(p.a) - dz * sin(p.a)) / d, f = (dx * sin(p.a) + dz * cos(p.a)) / d; let st = cl(e * 3.4, -1, 1), m = K.A; if (f < 0) st = e > 0 ? 1 : -1;
      let bend = 0; for (let j = 3; j < 14; j++) bend += T.at(p.seg + j).k; const near = T.at(p.seg + 4).k + T.at(p.seg + 7).k, can = [.8, .46, .36][lv], ice = T.at(p.seg + 3).s === 2;
      if (p.dr) { const keep = !edge && (bend * p.dr > .1 || (p.dc > 20 && p.dc < 58 && lv > 0)); if (keep && e * p.dr > -.34) m |= K.D; } else if (p.pm & K.D && !p.g && abs(bend) > .2 && !edge) { m |= K.D; if (sgn(st) !== sgn(bend) || abs(st) < .4) st = sgn(bend) * .5; } else if (abs(bend) > can && abs(near) > .03 && u > C.top * .75 && sgn(st) === sgn(bend) && abs(st) > .3 && !ice && !edge && p.g && abs(p.lat) < T.at(p.seg).hw - 1 && (p.pm & K.D ? 1 : s.c % 9 === i)) m |= K.D;
      if (abs(e) > .75 && u > C.top * .72 && !p.dr) m = m & ~K.A | K.B; if (p.ra && p.air < 8 && hsh(i, tm + 9) < [.2, .6, .95][lv]) m |= s.c % 2 ? K.D : 0;
      if (p.it && !p.sp && s.c % [70, 44, 24][lv] === i * 3 % 20 && k === 1) { const w = p.it, st8 = abs(bend) < .35; let ahead = 0, behind = 0; for (let j = 0; j < s.p.length; j++) if (j !== i) { const g = s.p[j].pr - p.pr; if (g > 1 && g < 16) ahead = 1; if (g < -1 && g > -9) behind = 1; }
        if ((w === 'mate' || w === 'termo') && st8) m |= K.I; else if (w === 'pelota') { if (ahead && st8) m |= K.I; else if (behind) m |= K.I | K.K; } else if (w === 'chancla') { if (p.rk > 0) m |= K.I; else if (behind) m |= K.I | K.K; } else if (w === 'bache') { if (behind || hsh(i, tm) < .12) m |= K.I; } else if (w !== 'mate' && w !== 'termo') m |= K.I; }
      return m | wheel(st);
    }
  }

  function step(s, I) {
    const T = Pistas.get(s.tk); s.ev = []; s.f++; s.pt++;
    if (s.ph === 'intro') { if (s.pt === 1) emit(s, 'kintro', {}); if (s.pt >= (s.tr || s.dm ? 40 : 210)) { s.ph = 'count'; s.pt = 0; } return; }
    if (s.ph === 'count') { if (s.pt % 60 === 1 && s.pt < 180) emit(s, 'kcnt', { n: 3 - Math.floor(s.pt / 60) }); s.p.forEach((p, i) => { const m = p.cpu ? drive(s, i) : I[i] || 0; p.pm = m; p.sb = m & K.A ? p.sb + 1 : 0; if (s.pt >= 180) { if (p.sb >= 8 && p.sb <= 62) { p.bt = p.sb <= 34 ? 70 : 45; p.bl = 1; emit(s, 'turbo', { i, n: 2, x: p.x, y: p.y, z: p.z }); } else if (p.sb > 95) { p.hk = 55; emit(s, 'patina', { i, x: p.x, y: p.y, z: p.z }); } } }); if (s.pt >= 180) { s.ph = 'race'; s.pt = 0; emit(s, 'kgo', {}); } return; }
    s.c++; if (s.no > 0) s.no--; for (let j = 0; j < s.bx.length; j++) if (s.bx[j] > 0) s.bx[j]--;
    /* los de la compu afinan la velocidad según a qué distancia tienen a la persona que va mejor */
    if (s.c % 30 === 1) { let h = -1e9; for (const p of s.p) if (!p.cpu) h = Math.max(h, p.pr); s.p.forEach((p, i) => { if (p.cpu) p.hr = [.9, .955, .995][s.lv] + (h > -1e8 ? cl((h - p.pr) * .0011, [-.07, -.05, -.035][s.lv], .05) : 0) + (hsh(i, 91) - .5) * .02; }); }
    s.p.forEach((p, i) => upd(s, T, p, i, p.cpu || p.fin || s.ph === 'end' ? drive(s, i) : I[i] || 0)); bumps(s); shots(s, T);
    const O = s.p.map((p, i) => i).sort((a, b) => { const x = s.p[a], y = s.p[b]; return x.fin && y.fin ? x.fin - y.fin || a - b : x.fin ? -1 : y.fin ? 1 : y.pr - x.pr || a - b; }); O.forEach((i, k) => { if (!s.p[i].fin || s.p[i].rk > k) s.p[i].rk = k; });
    if (s.ph === 'race') { const hum = s.p.filter(p => !p.cpu), all = hum.length ? hum.every(p => p.fin) : s.p.filter(p => p.fin).length > 2; if (s.w >= 0) s.ft++; if (all) { if (!s.en) s.en = s.c; } if ((s.en && s.c - s.en > 150) || s.ft > 2700) { s.ph = 'end'; s.pt = 0; s.p.forEach((p, i) => p.rk = O.indexOf(i)); s.w = O[0]; emit(s, 'match', { i: s.w }); } }
  }
  const order = s => s.p.map((p, i) => i).sort((a, b) => s.p[a].rk - s.p[b].rk);
  return { make, step, clone, hash, drive, order, CARS, KEYS, K, steer, wheel, LAPS, PTS, sin, cos, floor, RH, RL };
})();
