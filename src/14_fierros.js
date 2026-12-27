/* ===== A LOS FIERROS: MOTOR (determinista) =====
   Autos armados sueltos en una arena: metralleta, armas que se juntan, el especial de cada auto y los choques. Gana el último que queda.
   Igual que A FONDO: solo + - * / y raíz, y la tabla de seno y coseno. Metros y cuadros (60 por segundo). x a la derecha, z adelante, y arriba. */
const Fierros = (() => {
  const sin = Fondo.sin, cos = Fondo.cos, steer = Fondo.steer, CARS = Fondo.CARS, abs = Math.abs, sq = Math.sqrt, cl = (v, a, b) => v < a ? a : v > b ? b : v, sgn = v => v > 0 ? 1 : v < 0 ? -1 : 0;
  /* A acelera · B frena y marcha atrás · D freno de mano · F metralleta · W arma · E especial · N cambiar de arma · bits 7 a 10 volante · V mirar y tirar para atrás · T turbo · H bocina */
  const K = { A: 1, B: 2, D: 4, F: 8, W: 16, E: 32, N: 64, V: 2048, T: 4096, H: 8192 }, LI = [1, 2, 3, 5], G = .0125, R = 1.15, TOPE = .72, AP = s => 3900 + 2250 * s.li, REV = 120;
  /* aguante de cada auto, y su especial */
  const HP = { fitito: 112, citro: 106, torino: 112, falcon: 108, rastro: 118, tacho: 106 };
  const ESP = { fitito: { n: 'FITITITOS', t: 'Suelta tres fititos a control remoto que persiguen a los demás.' }, citro: { n: 'EL REBOTE', t: 'Salta alto y al caer sacude todo alrededor.' }, torino: { n: 'ESCAPE LIBRE', t: 'Turbo gratis, topetazo doble y un camino de fuego atrás.' }, falcon: { n: 'CUBIERTAS PRENDIDAS', t: 'Cinco cubiertas en llamas que rebotan en las paredes.' }, rastro: { n: 'ZAPALLAZOS', t: 'Una lluvia de zapallos arriba del que tengas en la mira.' }, tacho: { n: 'BAJADA DE BANDERA', t: 'Le prende el taxímetro al más cercano: paga con vida, y una parte es para vos.' } };
  /* armas: am cuántas trae la caja · pe qué tan seguido sale · v velocidad · gi cuánto persigue · l cuánto dura · r radio de la explosión · d daño */
  const ARM = [
    { k: 'cania', n: 'CAÑITAS', d: 'Cohetes rápidos y derechos.', am: 3, pe: 26, v: .98, gi: .02, l: 90, r: 2.8, dm: 16 },
    { k: 'paloma', n: 'PALOMAS', d: 'Lentas, pero persiguen.', am: 2, pe: 20, v: .62, gi: .075, l: 260, r: 2.4, dm: 18 },
    { k: 'sifon', n: 'SIFÓN', d: 'Uno solo, y revienta todo.', am: 1, pe: 12, v: .8, gi: .008, l: 110, r: 5.4, dm: 38 },
    { k: 'helado', n: 'HELADO', d: 'Congela al que le pega.', am: 2, pe: 12, v: .86, gi: .035, l: 110, r: 2, dm: 8 },
    { k: 'migue', n: 'MIGUELITOS', d: 'Quedan en el piso y pinchan las gomas.', am: 3, pe: 13, l: 2100, r: 2, dm: 13 },
    { k: 'brasa', n: 'BRASAS', d: 'Caen lejos y dejan el piso prendido.', am: 2, pe: 13, l: 200, r: 3, dm: 10 },
    { k: 'cable', n: 'CABLE PELADO', d: 'Descarga al que tengas cerca, para cualquier lado.', am: 2, pe: 12, r: 17, dm: 15 }
  ], PJ = { mini: { v: .68, gi: .09, l: 330, r: 2.6, dm: 18 }, cubi: { v: .8, gi: 0, l: 150, r: 2.4, dm: 15 }, zapa: { l: 200, r: 4.4, dm: 16 } }; for (const a of ARM) PJ[a.k] = a;
  const emit = (s, k, o) => s.ev.push(Object.assign({ k }, o)), rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; }, mapa = s => Arenas.get(s.cn, s.mz);

  function coche(i, te, car, li, P) { return { i, te, car, x: P[0], y: P[3] || 0, z: P[1], a: P[2], vx: 0, vy: 0, vz: 0, g: 1, sy: 0, st: 0, pm: 0, hp: HP[CARS[car].id], li, out: 0, pl: 0, rs: 0, tw: 0, inv: 0, tb: 100, to: 0, wp: [2, 0, 0, 0, 0, 0, 0], ws: 0, wc: 0, fc: 0, ht: 0, hl: 0, en: 30, sj: 0, fu: 0, tx: 0, tq: -1, fz: 0, sp: 0, sl: 0, bu: 0, bq: -1, cc: 0, la: -1, lt: 0, kl: 0, dm: 0, mu: 0, rf: 0, hk: 0, air: 0 }; }
  /* op: { li: vidas, cn: arena, cars: [auto de cada uno], sd: semilla, tr: práctica, dm: demo } */
  function make(F, te, rot, op) {
    const n = op.cars.length, mz = Arenas.tam(op.tr ? 5 : n), M = Arenas.get(op.cn, mz), s = { f: 0, c: 0, ph: 'intro', t: 0, cn: op.cn, mz, li: op.li, tr: op.tr ? 1 : 0, dm: op.dm ? 1 : 0, rg: (op.sd | 0) + 29, w: -1, ap: 0, id: 1, p: [], pj: [], fg: [], ob: M.O.map(o => Arenas.OB[o.k].v), ic: [], iw: [], hz: { t: 420, x: 0, z: 0, q: 0 }, ev: [] };
    for (let i = 0; i < n; i++) s.p.push(coche(i, te[i], op.cars[i], op.li, M.P[(Math.floor(i * 8 / n) + (rot | 0)) % 8])); for (const q of M.I) { s.ic.push(q.t ? -q.t : premio(s)); s.iw.push(0); }
    if (s.dm || s.tr) s.ph = 'play'; if (s.tr) for (const p of s.p) { p.wp = [9, 9, 9, 9, 9, 9, 9]; p.en = 100; } return s;
  }
  const premio = s => { let r = rnd(s, 108); for (let k = 0; k < ARM.length; k++) { r -= ARM[k].pe; if (r < 0) return k; } return 0; };
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => { const q = Object.assign({}, p); q.wp = p.wp.slice(); return q; }); c.pj = s.pj.map(q => Object.assign({}, q)); c.fg = s.fg.map(q => Object.assign({}, q)); c.ob = s.ob.slice(); c.ic = s.ic.slice(); c.iw = s.iw.slice(); c.hz = Object.assign({}, s.hz); c.ev = []; return c; };
  const hash = s => { const t = JSON.stringify([s.f, s.c, s.ph, s.t, s.rg, s.w, s.ap, s.p, s.pj, s.fg, s.ob, s.ic, s.iw, s.hz]); let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; };
  const vivo = p => !p.out && p.rs <= 0, equipos = s => { const L = []; for (const p of s.p) if (!p.out && !L.includes(p.te)) L.push(p.te); return L; };

  /* ---------- daño, explosiones y muerte ---------- */
  function pega(s, p, n, by, h) { // devuelve cuánto sacó
    if (s.ph !== 'play' || p.out || p.rs > 0 || p.inv > 0) return 0; const q = by >= 0 && by !== p.i ? s.p[by] : null; if (q && q.te === p.te) return 0; if (s.ap && h !== 'apuro') n *= 1.35;
    p.hp -= n; if (q) { p.la = by; p.lt = 260; q.dm += n; q.en = Math.min(100, q.en + n * .4); } if (n >= 2) emit(s, 'fdano', { i: p.i, a: by, n: Math.round(n), h, x: p.x, y: p.y, z: p.z }); if (p.hp <= 0) muere(s, p, h); return n;
  }
  function muere(s, p, h) {
    const L = equipos(s), by = p.lt > 0 ? p.la : -1, q = by >= 0 ? s.p[by] : null; if (h === 'apuro' && L.length < 2) { p.hp = 1; return; } p.hp = 0; if (!s.tr) p.li--; if (q) { q.kl++; q.en = Math.min(100, q.en + 20); }
    p.rs = REV; p.tw = 0; p.vy = .24; p.g = 0; p.sp = p.fz = p.sj = p.fu = p.tx = p.bu = p.sl = p.mu = p.to = p.ht = p.hl = 0; p.wp = p.wp.map((v, k) => k ? 0 : 2); p.ws = 0; emit(s, 'fxplota', { i: p.i, a: by, h, x: p.x, y: p.y, z: p.z }); boom(s, p.x, p.y + .6, p.z, 5, 12, by, 'resto', p.i);
    let last = 0; if (p.li <= 0) { p.out = s.f; p.pl = s.p.filter(e => !e.out).length + 1; last = 1; } emit(s, 'fbaja', { i: p.i, a: by, h, li: p.li, u: last }); fin(s);
  }
  function fin(s) { if (s.ph !== 'play' || s.tr) return; const L = equipos(s); if (L.length > 1) return; s.ph = 'end'; s.t = 0; s.w = L.length ? L[0] : s.p.reduce((a, b) => b.out > a.out ? b : a).te; for (const p of s.p) if (p.te === s.w) p.pl = 1; emit(s, 'over', { w: s.w }); }
  function boom(s, x, y, z, r, d, by, h, no) {
    emit(s, 'fboom', { i: by, a: s.id++ % 97, x, y, z, r, h });
    for (const p of s.p) { if (p.i === no || !vivo(p)) continue; const dx = p.x - x, dy = p.y + .6 - y, dz = p.z - z, D = sq(dx * dx + dy * dy + dz * dz), e = D - 1.2; if (e > r) continue; const k = cl(1 - e / (r * 1.25), .25, 1), w = CARS[p.car].w; if (by >= 0 && by !== p.i && s.p[by].te === p.te) continue; const n = pega(s, p, d * k * (p.i === by ? .45 : 1), by, h); if (n > 0 && D > .1) { p.vx += dx / D * .13 * k / w; p.vz += dz / D * .13 * k / w; if (d > 9) { p.vy = Math.max(p.vy, .1 * k / w * (d > 25 ? 1.7 : 1)); p.g = 0; } } }
    const M = mapa(s); M.O.forEach((o, i) => { if (s.ob[i] <= 0) return; const dx = o.x - x, dz = o.z - z; if (dx * dx + dz * dz < (r + o.r) * (r + o.r) * .8 && abs(o.y - y) < r + 1) rompe(s, M, i, d * 1.6, by, dx, dz); });
  }
  /* algo que se rompe recibe un golpe */
  function rompe(s, M, i, d, by, dx, dz) { const o = M.O[i]; if (s.ob[i] <= 0) return; s.ob[i] -= d; if (s.ob[i] > 0) return; s.ob[i] = -1500 - i * 7 % 300; emit(s, 'frompe', { i, h: o.k, x: o.x, y: o.y, z: o.z, dx, dz }); if (o.k === 'barril') s.fg.push({ x: o.x, y: o.y, z: o.z, r: 0, l: 5, o: by, d: 0, b: 1 }); }
  const fuego = (s, x, y, z, r, l, o, d) => { if (s.fg.length > 46) s.fg.shift(); s.fg.push({ x, y, z, r, l, o, d, b: 0 }); };

  /* el rival al que se le apunta: el más de frente dentro de un cono. c: coseno del ángulo, L: hasta dónde */
  function mira(s, i, c, L, bk) {
    const p = s.p[i], M = mapa(s), f = bk ? -1 : 1, fx = sin(p.a) * f, fz = cos(p.a) * f; let b = -1, m = 1e9; for (const q of s.p) { if (q.te === p.te || !vivo(q) || q.inv > 60) continue; const dx = q.x - p.x, dz = q.z - p.z, D = sq(dx * dx + dz * dz); if (D > L || D < .5) continue; const k = (dx * fx + dz * fz) / D; if (k < c && !(D < 9 && k > c - .25)) continue; const v = D * (1 + (1 - k) * 5); if (v < m && Arenas.ve(M, p, q)) { m = v; b = q.i; } } return b;
  }

  /* ---------- armas ---------- */
  const sale = (s, k, p, f, o) => { const q = Object.assign({ k, id: s.id++, o: p.i, t: -1, x: p.x + sin(p.a) * 2.3 * f, y: p.y + .95, z: p.z + cos(p.a) * 2.3 * f, vx: 0, vy: 0, vz: 0, l: PJ[k].l, n: 0 }, o); s.pj.push(q); return q; };
  function dispara(s, M, p, m) {
    const w = p.ws, A = ARM[w], bk = m & K.V ? -1 : 1, fx = sin(p.a) * bk, fz = cos(p.a) * bk; if (p.wp[w] <= 0) { emit(s, 'fvacio', { i: p.i }); cambia(p); return; } p.wp[w]--; p.wc = 15; p.rf = 10; if (s.tr) p.wp[w] = 9;
    if (w < 4) { const t = mira(s, p.i, w === 1 ? .5 : .86, 62, bk < 0), v = A.v; sale(s, A.k, p, bk, { t, vx: fx * v, vz: fz * v }); }
    else if (w === 4) { const n = s.pj.filter(q => q.k === 'migue' && q.o === p.i); if (n.length > 5) n[0].l = 1; sale(s, 'migue', p, m & K.V ? 1 : -1, { y: p.y + .3, n: 24 }); }
    else if (w === 5) { const t = mira(s, p.i, .7, 34, bk < 0), q = t >= 0 ? s.p[t] : null, tx = q ? q.x + q.vx * 24 : p.x + fx * 19, tz = q ? q.z + q.vz * 24 : p.z + fz * 19; lanza(s, 'brasa', p, bk, tx, tz, 46, q ? q.y : p.y); }
    else cable(s, M, p); emit(s, 'ftira', { i: p.i, h: A.k, x: p.x, y: p.y, z: p.z }); if (p.wp[w] <= 0) cambia(p);
  }
  /* tiro por arriba: cae en (tx, tz) después de T cuadros */
  function lanza(s, k, p, f, tx, tz, T, ty) { const x = p.x + sin(p.a) * f, z = p.z + cos(p.a) * f, y = p.y + 1.6; sale(s, k, p, f, { x, y, z, vx: (tx - x) / T, vz: (tz - z) / T, vy: (ty + .2 - y) / T + G * T / 2 }); }
  function cable(s, M, p) { let from = p, D = 17, d = 15; const ya = [p.i]; for (let k = 0; k < 3; k++) { let b = null, m = D; for (const q of s.p) { if (q.te === p.te || !vivo(q) || ya.includes(q.i) || q.inv > 0) continue; const e = sq((q.x - from.x) * (q.x - from.x) + (q.z - from.z) * (q.z - from.z)); if (e < m && Arenas.ve(M, from, q)) { m = e; b = q; } } if (!b) break; ya.push(b.i); emit(s, 'frayo', { i: from.i, a: b.i }); pega(s, b, d, p.i, 'cable'); if (vivo(b)) b.sp = Math.max(b.sp, 26); from = b; D = 11; d *= .6; } if (ya.length < 2) emit(s, 'frayo', { i: p.i, a: -1 }); }
  function cambia(p) { for (let k = 1; k <= ARM.length; k++) { const w = (p.ws + k) % ARM.length; if (p.wp[w] > 0) { p.ws = w; return; } } }
  function metra(s, M, p, m) { // ametralladora: pega al que está de frente, o en lo primero que encuentra
    const bk = m & K.V ? -1 : 1, fx = sin(p.a) * bk, fz = cos(p.a) * bk; p.fc = 5; p.ht += 2.6; if (p.ht >= 100) { p.ht = 100; p.hl = 100; emit(s, 'fcalor', { i: p.i }); } let b = null, m1 = 44; for (const q of s.p) { if (q === p || !vivo(q) || q.te === p.te) continue; const dx = q.x - p.x, dz = q.z - p.z, a = dx * fx + dz * fz, l = abs(dx * fz - dz * fx); if (a > .5 && a < m1 && l < 1.25 + a * .085 && Arenas.ve(M, p, q)) { m1 = a; b = q; } }
    let o = -1, y = p.y + 1; M.O.forEach((e, i) => { if (s.ob[i] <= 0 || abs(e.y - p.y) > 1.5) return; const dx = e.x - p.x, dz = e.z - p.z, a = dx * fx + dz * fz; if (a > .5 && a < m1 && abs(dx * fz - dz * fx) < e.r + .25) { m1 = a; o = i; b = null; } });
    const L = b ? m1 : Arenas.recta(M, p.x, y, p.z, fx, 0, fz, m1); if (!b && L < m1 - 1) o = -1; const tx = b ? b.x : p.x + fx * L, tz = b ? b.z : p.z + fz * L, ty = b ? b.y + .8 : y; emit(s, 'fbala', { i: p.i, a: b ? b.i : -1, x: tx, y: ty, z: tz }); if (b) pega(s, b, 1.5 * (m1 > 26 ? .7 : 1), p.i, 'bala'); else if (o >= 0) rompe(s, M, o, 3, p.i, fx, fz);
  }
  function especial(s, M, p) {
    const id = CARS[p.car].id, fx = sin(p.a), fz = cos(p.a); p.en = s.tr ? 60 : 0; p.rf = 14; emit(s, 'fespecial', { i: p.i, h: id, x: p.x, y: p.y, z: p.z });
    if (id === 'fitito') { const L = s.p.filter(q => q.te !== p.te && vivo(q)).sort((a, b) => (a.x - p.x) * (a.x - p.x) + (a.z - p.z) * (a.z - p.z) - (b.x - p.x) * (b.x - p.x) - (b.z - p.z) * (b.z - p.z) || a.i - b.i); [-.5, 0, .5].forEach((d, k) => { const a = p.a + d; sale(s, 'mini', p, 1, { x: p.x + sin(a) * 2.4, z: p.z + cos(a) * 2.4, y: p.y + .4, vx: sin(a) * .5, vz: cos(a) * .5, t: L.length ? L[k % L.length].i : -1 }); }); }
    else if (id === 'citro') { p.vy = .36; p.g = 0; p.sj = 1; p.inv = Math.max(p.inv, 20); }
    else if (id === 'torino') p.fu = 170;
    else if (id === 'falcon') for (const d of [-.36, -.18, 0, .18, .36]) { const a = p.a + d; sale(s, 'cubi', p, 1, { x: p.x + sin(a) * 2.3, z: p.z + cos(a) * 2.3, y: p.y + .5, vx: sin(a) * .8, vz: cos(a) * .8, n: 3 }); }
    else if (id === 'rastro') { const t = mira(s, p.i, .3, 52), q = t >= 0 ? s.p[t] : null, cx = q ? q.x + q.vx * 34 : p.x + fx * 20, cz = q ? q.z + q.vz * 34 : p.z + fz * 20; for (let k = 0; k < 6; k++) { const a = k * 2.4, r = k ? 1.6 + k * .75 : 0; lanza(s, 'zapa', p, -.4, cx + sin(a) * r, cz + cos(a) * r, 54 + k * 7, q ? q.y : p.y); } }
    else { let b = null, m = 36; for (const q of s.p) { if (q.te === p.te || !vivo(q) || q.inv > 60) continue; const e = sq((q.x - p.x) * (q.x - p.x) + (q.z - p.z) * (q.z - p.z)); if (e < m) { m = e; b = q; } } if (b) { b.tx = 360; b.tq = p.i; emit(s, 'freloj', { i: b.i, a: p.i }); } else p.en = 70; }
  }

  /* ---------- un cuadro de cada auto ---------- */
  function upd(s, M, p, m) {
    if (p.out && p.rs <= 0) return; const C = CARS[p.car];
    if (p.rs > 0) { // hecho pedazos, o esperando la grúa
      p.rs--; if (!p.tw) { p.x += p.vx; p.z += p.vz; p.vx *= .95; p.vz *= .95; const N = []; Arenas.empuja(M, p, R, N); const h = Math.max(Arenas.piso(M, p.x, p.z, p.y), -5); if (p.y > h || p.vy > 0) { p.vy -= G; p.y += p.vy; if (p.y < h) { p.y = h; p.vy = 0; } } }
      if (p.rs === 0 && !p.out) vuelve(s, M, p); return;
    }
    if (p.lt > 0) p.lt--; if (p.inv > 0) p.inv--; if (p.wc > 0) p.wc--; if (p.fc > 0) p.fc--; if (p.cc > 0) p.cc--; if (p.sl > 0) p.sl--; if (p.rf > 0) p.rf--; if (p.hk > 0) p.hk--; if (s.ph === 'play' && !s.ap) p.en = Math.min(100, p.en + (s.tr ? .5 : .085)); else if (s.ap) p.en = Math.min(100, p.en + .16);
    if (p.hl > 0) { p.hl--; p.ht = p.hl; } else if (!(m & K.F)) p.ht = Math.max(0, p.ht - 1.5);
    if (p.tx > 0) { p.tx--; const q = s.p[p.tq], n = pega(s, p, .056, p.tq, 'reloj'); if (n && vivo(q)) q.hp = Math.min(HP[CARS[q.car].id], q.hp + .014); if (p.tx % 60 === 0 && p.rs <= 0) emit(s, 'ffichas', { i: p.i, a: p.tq }); if (p.rs > 0) return; }
    if (p.bu > 0) { p.bu--; pega(s, p, .07, p.bq, 'fuego'); if (p.rs > 0) return; }
    if (p.fz > 0) { p.fz--; m = 0; } if (p.sp > 0) { p.sp--; m &= ~(K.A | K.T | K.F | K.W | K.E); }
    /* a quién y con qué tira */
    const ap = m & ~p.pm; if (s.ph === 'play') { if (ap & K.N) { const w = p.ws; cambia(p); if (p.ws !== w) emit(s, 'fcambia', { i: p.i }); } if (m & K.F && p.fc <= 0 && p.hl <= 0) metra(s, M, p, m); if (ap & K.W && p.wc <= 0) dispara(s, M, p, m); if (ap & K.E && p.en >= 100) especial(s, M, p); if (ap & K.H && p.hk <= 0) { p.hk = 40; emit(s, 'fbocina', { i: p.i }); } } p.pm = m;
    /* manejo: u adelante, l al costado */
    const fx = sin(p.a), fz = cos(p.a), v = steer(m); let u = p.vx * fx + p.vz * fz, l = p.vx * fz - p.vz * fx; p.st += (v - p.st) * .3; let ba = 0; for (const b of M.B) if (p.g && p.y < .3 && (p.x - b[0]) * (p.x - b[0]) + (p.z - b[1]) * (p.z - b[1]) < b[2] * b[2]) ba = 1; p.mu = ba;
    const tur = p.fu > 0 || (m & K.T && p.tb > 0 && u > -.05); if (tur && p.fu <= 0) p.tb = Math.max(0, p.tb - .8); else if (p.fu <= 0) p.tb = Math.min(100, p.tb + .05); p.to = tur ? 1 : 0; if (p.fu > 0) { p.fu--; if (p.fu % 5 === 0 && p.g) fuego(s, p.x - fx * 1.9, p.y, p.z - fz * 1.9, 1.5, 110, p.i, .34); }
    const top = C.top * TOPE * (tur ? 1.52 : 1) * (p.sl > 0 ? .55 : 1) * (ba ? .55 + C.o : 1);
    if (p.g) {
      if (m & K.A || tur) { if (u < top) u += Math.min(top - u, (.0052 + (top - Math.max(0, u)) * .026) * C.acc * (tur ? 1.9 : 1)); else u += (top - u) * .05; } else if (m & K.B) { if (u > .02) u = Math.max(0, u - .017); else u = Math.max(-.25, u - .0075); } else u *= .982; if (m & K.D) u *= .975;
      const g = p.fz > 0 || p.sp > 0 ? .02 : m & K.D ? .035 : ba ? .1 : .17; l *= 1 - g; if (p.fz > 0) u *= .985;
      if (p.sp > 0) p.a += .24; else p.a += p.st * .034 * C.h * Math.min(1, abs(u) / .1) * (m & K.D ? 1.7 : 1) * (u < -.01 ? -1 : 1) * (tur ? .8 : 1);
    } else if (p.sp <= 0) p.a += p.st * .014;
    p.vx = fx * u + fz * l; p.vz = fz * u - fx * l; p.x += p.vx; p.z += p.vz;
    /* paredes */
    const N = []; Arenas.empuja(M, p, R, N); for (const [nx, nz] of N) { const vn = p.vx * nx + p.vz * nz; if (vn < 0) { p.vx -= nx * vn * 1.3; p.vz -= nz * vn * 1.3; if (vn < -.14) { emit(s, 'fpared', { i: p.i, x: p.x - nx * R, y: p.y + .5, z: p.z - nz * R, pw: Math.min(3, Math.floor(-vn * 6)) }); const t = nx * cos(p.a) - nz * sin(p.a); p.a += cl(t, -1, 1) * .12; } } }
    /* cosas que se rompen */
    M.O.forEach((o, i) => { if (s.ob[i] <= 0 || abs(o.y - p.y) > 1.3) return; const dx = o.x - p.x, dz = o.z - p.z, r = o.r + R - .15; if (dx * dx + dz * dz > r * r) return; const w = CARS[p.car].w, k = 1 - Arenas.OB[o.k].fr / w; p.vx *= k; p.vz *= k; rompe(s, M, i, 99, p.i, p.vx, p.vz); });
    /* piso, rampas y saltos */
    const h = Arenas.piso(M, p.x, p.z, p.y); if (p.g) { if (h < p.y - .16) { p.g = 0; p.vy = cl(p.sy, -.05, .2); p.air = 0; } else { p.sy = p.sy * .3 + (h - p.y) * .7; p.y = h; } }
    if (!p.g) { p.air++; p.vy -= p.sj && p.vy < .1 ? G * 1.7 : G; p.y += p.vy; if (p.y <= h && p.vy <= 0) { const f = -p.vy; p.y = h; p.vy = 0; p.sy = 0; p.g = 1; if (p.sj) { p.sj = 0; emit(s, 'fonda', { i: p.i, x: p.x, y: p.y, z: p.z }); for (const q of s.p) { if (q === p || !vivo(q) || q.te === p.te) continue; const dx = q.x - p.x, dz = q.z - p.z, D = sq(dx * dx + dz * dz) || 1; if (D < 13 && abs(q.y - p.y) < 3) { const k = cl(1.15 - D / 13, .2, 1); pega(s, q, 38 * k, p.i, 'rebote'); if (vivo(q)) { q.vx += dx / D * .2 * k; q.vz += dz / D * .2 * k; q.vy = .17 * k + .05; q.g = 0; } } } M.O.forEach((o, i) => { if (s.ob[i] > 0 && (o.x - p.x) * (o.x - p.x) + (o.z - p.z) * (o.z - p.z) < 100) rompe(s, M, i, 30, p.i, o.x - p.x, o.z - p.z); }); } else if (p.air > 14) emit(s, 'fcae', { i: p.i, x: p.x, y: p.y, z: p.z, pw: f > .22 ? 2 : 1 }); } }
    if (p.y < -1.5) { emit(s, 'fagua', { i: p.i, x: p.x, z: p.z }); pega(s, p, 20, -1, 'agua'); if (p.rs <= 0) { p.rs = 70; p.tw = 1; p.vx = p.vz = p.vy = 0; } }
  }
  /* vuelve a la arena: en el lugar más lejos de los rivales */
  function vuelve(s, M, p) {
    let L = M.P.map((q, k) => { let m = 1e9; for (const e of s.p) if (e !== p && vivo(e) && e.te !== p.te) m = Math.min(m, (e.x - q[0]) * (e.x - q[0]) + (e.z - q[1]) * (e.z - q[1])); return [m, k]; }).sort((a, b) => b[0] - a[0] || a[1] - b[1]); const q = M.P[L[rnd(s, 3)][1]]; p.x = q[0]; p.z = q[1]; p.a = q[2]; p.y = 8; p.vy = -.02; p.g = 0; p.air = 0; p.vx = p.vz = p.st = p.sy = 0; p.inv = 170; if (!p.tw) { p.hp = HP[CARS[p.car].id] * (s.ap ? .5 : 1); p.tb = 100; p.la = -1; p.lt = 0; } p.tw = 0; emit(s, 'fvuelve', { i: p.i });
  }
  /* autos contra autos: el que viene de frente y más pesado sale mejor parado */
  function choques(s) {
    const P = s.p; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const a = P[i], b = P[j]; if (!vivo(a) || !vivo(b) || abs(a.y - b.y) > 1.35) continue; const dx = b.x - a.x, dz = b.z - a.z, D2 = dx * dx + dz * dz; if (D2 > 5.3 || D2 < 1e-6) continue; const D = sq(D2), nx = dx / D, nz = dz / D, wa = CARS[a.car].w, wb = CARS[b.car].w, e = 2.3 - D, ka = wb / (wa + wb); a.x -= nx * e * ka; a.z -= nz * e * ka; b.x += nx * e * (1 - ka); b.z += nz * e * (1 - ka);
      const va = a.vx * nx + a.vz * nz, vb = b.vx * nx + b.vz * nz, rel = va - vb; if (rel <= 0) continue; const J = rel * 1.45; a.vx -= nx * J * ka; a.vz -= nz * J * ka; b.vx += nx * J * (1 - ka); b.vz += nz * J * (1 - ka); if (rel < .13) continue;
      const pw = Math.min(3, Math.floor(rel * 5)); emit(s, 'fchoque', { i, a: j, x: (a.x + b.x) / 2, y: a.y + .7, z: (a.z + b.z) / 2, pw }); if (a.te === b.te || a.cc > 0 || b.cc > 0) continue;
      const fa = Math.max(0, (sin(a.a) * nx + cos(a.a) * nz) * sgn(va)), fb = Math.max(0, -(sin(b.a) * nx + cos(b.a) * nz) * sgn(-vb || 1)), base = (rel - .11) * 54, pa = 1 + wa, pb = 1 + wb, ta = a.fu > 0 ? 2 : a.to ? 1.3 : 1, tb = b.fu > 0 ? 2 : b.to ? 1.3 : 1, da = base * pb / pa * (.16 + .74 * fb * (vb < 0 ? 1 : .3)) * tb, db = base * pa / pb * (.16 + .74 * fa * (va > 0 ? 1 : .3)) * ta; a.cc = b.cc = 16; pega(s, b, db, i, 'topetazo'); pega(s, a, da, j, 'topetazo'); if (vivo(b) && db > 13) b.sp = Math.max(b.sp, 16); if (vivo(a) && da > 13) a.sp = Math.max(a.sp, 16);
    }
  }
  /* ---------- lo que vuela, lo que arde y lo que se junta ---------- */
  function proyectiles(s, M) {
    for (const q of s.pj) {
      const A = PJ[q.k]; if (--q.l <= 0) { if (q.k !== 'migue') boom(s, q.x, q.y, q.z, A.r, A.dm, q.o, q.k); continue; } if (q.n > 0 && q.k === 'migue') q.n--; let arc = q.k === 'brasa' || q.k === 'zapa', suelo = q.k === 'mini' || q.k === 'cubi';
      if (q.k === 'migue') { const h = Arenas.piso(M, q.x, q.z, q.y); if (q.y > h) q.y = Math.max(h, q.y - .1); if (h < -1) { q.l = 0; continue; } }
      else if (arc) { q.vy -= G; q.x += q.vx; q.y += q.vy; q.z += q.vz; const h = Arenas.piso(M, q.x, q.z, q.y + .4); if ((q.vy < 0 && q.y <= h + .15) || (Arenas.duro(M, q.x, q.y, q.z) && q.vy < .1)) { q.l = 0; const y = Math.max(q.y, h); if (h < -1) { emit(s, 'fagua', { i: 50 + q.id % 40, x: q.x, z: q.z, c: 1 }); continue; } boom(s, q.x, y + .3, q.z, A.r, A.dm, q.o, q.k); if (q.k === 'brasa') fuego(s, q.x, y, q.z, 3.3, 330, q.o, .24); continue; } }
      else {
        const t = q.t >= 0 ? s.p[q.t] : null, V = q.k === 'mini' ? Math.min(A.v, sq(q.vx * q.vx + q.vz * q.vz) + .012) : A.v; if (t && vivo(t) && A.gi) { const dx = t.x - q.x, dz = t.z - q.z, D = sq(dx * dx + dz * dz) || 1, c = sq(q.vx * q.vx + q.vz * q.vz) || 1; let ux = q.vx / c + dx / D * A.gi, uz = q.vz / c + dz / D * A.gi; const e = sq(ux * ux + uz * uz) || 1; q.vx = ux / e * V; q.vz = uz / e * V; if (!suelo) q.vy += (cl((t.y + .8 - q.y) / Math.max(4, D / V), -.2, .2) - q.vy) * .16; } else if (!suelo) q.vy *= .94;
        const ox = q.x, oz = q.z; q.x += q.vx; q.y += q.vy; q.z += q.vz; const h = Arenas.piso(M, q.x, q.z, q.y); if (suelo) { if (h < -1 && q.y < .8) { q.l = 0; emit(s, 'fagua', { i: 50 + q.id % 40, x: q.x, z: q.z, c: 1 }); continue; } q.y += cl(h + .45 - q.y, -.22, .5); } else if (h > -1 && q.y < h + .7) q.y = h + .7;
        if (Arenas.duro(M, q.x, q.y + .1, q.z)) { if (q.k === 'cubi' && q.n > 0) { q.n--; const a = Arenas.duro(M, q.x, q.y + .1, oz), b = Arenas.duro(M, ox, q.y + .1, q.z); if (a || !b) q.vx = -q.vx; if (b || !a) q.vz = -q.vz; q.x = ox; q.z = oz; emit(s, 'frebota', { i: q.id % 97, x: q.x, y: q.y, z: q.z }); } else { q.l = 0; boom(s, ox, q.y, oz, A.r, A.dm, q.o, q.k); continue; } }
        let c = 0; M.O.forEach((o, i) => { if (c || s.ob[i] <= 0 || q.y > o.y + o.h || q.y < o.y - .2) return; const dx = o.x - q.x, dz = o.z - q.z; if (dx * dx + dz * dz < (o.r + .3) * (o.r + .3)) { rompe(s, M, i, A.dm * 2, q.o, q.vx, q.vz); if (o.k !== 'valla' && o.k !== 'tacho' && !suelo) c = 1; } }); if (c) { q.l = 0; boom(s, q.x, q.y, q.z, A.r, A.dm, q.o, q.k); continue; }
      }
      for (const p of s.p) { // a quién le pega
        if (!vivo(p) || (p.i === q.o && (q.k !== 'migue' || q.n > 0)) || (p.i !== q.o && p.te === s.p[q.o].te) || p.inv > 60) continue; const dx = p.x - q.x, dy = p.y + .7 - q.y, dz = p.z - q.z, r = q.k === 'migue' ? 1.75 : 1.5; if (dx * dx + dz * dz > r * r || abs(dy) > 1.5) continue; q.l = 0;
        if (q.k === 'migue') { pega(s, p, p.i === q.o ? 5 : A.dm, q.o, 'migue'); if (vivo(p)) { p.sl = 170; p.sp = Math.max(p.sp, 24); } emit(s, 'fpincha', { i: p.i, x: q.x, y: q.y, z: q.z }); break; }
        if (q.k === 'helado') { if (pega(s, p, A.dm, q.o, 'helado') && vivo(p)) { p.fz = 100; p.fu = 0; } emit(s, 'fhiela', { i: p.i, x: p.x, y: p.y, z: p.z }); break; }
        boom(s, q.x, q.y, q.z, A.r, A.dm, q.o, q.k); if (q.k === 'brasa') fuego(s, p.x, p.y, p.z, 3.3, 330, q.o, .24); break;
      }
    }
    s.pj = s.pj.filter(q => q.l > 0);
    for (let k = 0; k < s.fg.length; k++) { const q = s.fg[k]; q.l--; if (q.b) { if (q.l <= 0) boom(s, q.x, q.y + .7, q.z, 5.2, 18, q.o, 'barril'); continue; } for (const p of s.p) { if (!vivo(p) || (p.i === q.o && p.fu > 0) || p.y > q.y + 1.3 || p.y < q.y - 1) continue; const dx = p.x - q.x, dz = p.z - q.z; if (dx * dx + dz * dz < (q.r + .7) * (q.r + .7) && (p.i === q.o || s.p[Math.max(0, q.o)].te !== p.te)) { pega(s, p, q.d * (p.i === q.o ? .5 : 1), q.o, 'fuego'); if (p.i !== q.o) { p.bu = 50; p.bq = q.o; } } } } s.fg = s.fg.filter(q => q.l > 0);
  }
  function premios(s, M) {
    M.I.forEach((q, i) => {
      if (s.iw[i] > 0) { if (--s.iw[i] === 0 && !q.t) s.ic[i] = premio(s); return; } if (s.ap && q.t === 1) return;
      for (const p of s.p) { if (!vivo(p) || abs(p.y - q.y) > 1.8) continue; const dx = p.x - q.x, dz = p.z - q.z; if (dx * dx + dz * dz > 5.3) continue; const X = HP[CARS[p.car].id]; if (q.t === 1) { if (p.hp >= X) continue; p.hp = Math.min(X, p.hp + 40); p.bu = 0; s.iw[i] = 1300; emit(s, 'fjunta', { i: p.i, h: 'chori' }); } else if (q.t === 2) { if (p.tb >= 99) continue; p.tb = 100; s.iw[i] = 700; emit(s, 'fjunta', { i: p.i, h: 'nafta' }); } else { const k = s.ic[i]; if (p.wp[k] >= 9) continue; if (p.wp[p.ws] <= 0) p.ws = k; p.wp[k] = Math.min(9, p.wp[k] + ARM[k].am); s.iw[i] = 540; emit(s, 'fjunta', { i: p.i, h: ARM[k].k }); } break; }
    });
    for (let i = 0; i < s.ob.length; i++) if (s.ob[i] <= 0) { if (++s.ob[i] >= 0) { const o = M.O[i]; let c = 0; for (const p of s.p) if (!p.out && (p.x - o.x) * (p.x - o.x) + (p.z - o.z) * (p.z - o.z) < 30) c = 1; if (c) s.ob[i] = -60; else s.ob[i] = Arenas.OB[o.k].v; } }
  }
  /* ---------- lo propio de cada arena: el 60, la bola, los rayos y la grúa ---------- */
  const bola = s => { const a = s.c * .0095; return [sin(a) * 15.5, 1.7 + sin(a * 3) * .5, cos(a) * 15.5, a]; };
  /* el 60: q es la calle por la que viene. [x, z, para dónde va] */
  const bondi = (s, M) => { const h = s.hz; if (h.t > 0) return null; const d = -M.S - 9 - h.t * .52, k = M.S - 5; return h.q === 0 ? [k, d, 0] : h.q === 1 ? [d, -k, Math.PI / 2] : h.q === 2 ? [-k, -d, Math.PI] : [-d, k, -Math.PI / 2]; };
  function peligros(s, M) {
    const h = s.hz;
    if (s.cn === 0) { h.t--; if (h.t === 0) emit(s, 'fviene', { q: h.q }); const b = bondi(s, M); if (!b) return; if (-h.t * .52 > 2 * M.S + 20) { h.t = 700 + rnd(s, 500); h.q = rnd(s, 4); return; } const fx = sin(b[2]), fz = cos(b[2]); for (const p of s.p) { if (!vivo(p) || p.y > 2.6 || p.cc > 10) continue; const dx = p.x - b[0], dz = p.z - b[1], a = dx * fx + dz * fz, l = dx * fz - dz * fx; if (abs(a) < 4.4 && abs(l) < 2.4) { p.cc = 26; pega(s, p, 30, -1, 'bondi'); p.vx = fx * .62 + fz * sgn(l) * .2; p.vz = fz * .62 - fx * sgn(l) * .2; p.vy = .15; p.g = 0; if (vivo(p)) p.sp = 34; emit(s, 'fpisa', { i: p.i, x: p.x, y: p.y, z: p.z }); } } M.O.forEach((o, i) => { if (s.ob[i] > 0 && abs((o.x - b[0]) * fz - (o.z - b[1]) * fx) < 2 && abs((o.x - b[0]) * fx + (o.z - b[1]) * fz) < 4) rompe(s, M, i, 99, -1, fx, fz); }); return; }
    if (s.cn === 1) { const b = bola(s); for (const p of s.p) { if (!vivo(p) || p.y > 3 || p.cc > 10) continue; const dx = p.x - b[0], dz = p.z - b[2], D = sq(dx * dx + dz * dz) || 1; if (D < 2.9) { p.cc = 30; pega(s, p, 26, -1, 'bola'); const tx = cos(b[3]), tz = -sin(b[3]); p.vx = dx / D * .28 + tx * .3; p.vz = dz / D * .28 + tz * .3; p.vy = .16; p.g = 0; if (vivo(p)) p.sp = 26; emit(s, 'fbola', { i: p.i, x: p.x, y: p.y, z: p.z }); } } return; }
    /* un rayo o un contenedor: avisa en el piso y a los 80 cuadros cae */
    h.t--; if (h.t === 80) { const L = s.p.filter(vivo), p = L.length && rnd(s, 5) ? L[rnd(s, L.length)] : null, k = M.S - 6; h.x = cl((p ? p.x + p.vx * 50 : 0) + rnd(s, p ? 13 : 80) - (p ? 6 : 40), -k, k); h.z = cl((p ? p.z + p.vz * 50 : 0) + rnd(s, p ? 13 : 80) - (p ? 6 : 40), -k, k); emit(s, 'favisa', { q: s.cn, x: h.x, z: h.z }); }
    if (h.t <= 0) { h.t = 260 + rnd(s, 320); const y = Math.max(0, Arenas.piso(M, h.x, h.z, 30)); emit(s, 'fcaeya', { q: s.cn, x: h.x, y, z: h.z }); boom(s, h.x, y + .4, h.z, 4.6, 27, -1, s.cn === 2 ? 'rayo' : 'fardazo'); }
  }

  function step(s, I) {
    s.f++; s.ev = []; const M = mapa(s);
    if (s.ph === 'intro') { s.t++; const k = [[40, 3], [88, 2], [136, 1]].find(q => q[0] === s.t); if (k) emit(s, 'kcnt', { n: k[1] }); if (s.t < 184) { for (const p of s.p) { p.pm = I[p.i] || 0; p.st += (steer(p.pm) - p.st) * .3; } return; } emit(s, 'kgo'); s.ph = 'play'; s.t = 0; }
    if (s.ph === 'end') { s.t++; if (s.t === 150) emit(s, 'match', { i: s.w }); } else s.c++;
    for (const p of s.p) upd(s, M, p, s.ph === 'end' && p.te !== s.w ? 0 : I[p.i] || 0); choques(s); proyectiles(s, M); if (s.ph === 'play') { premios(s, M); peligros(s, M); }
    /* si se hace largo: sin choripanes, todo pega más y los autos se van fundiendo */
    if (s.ph === 'play' && !s.tr && !s.dm) { if (s.c === AP(s)) { s.ap = 1; emit(s, 'apuren'); } if (s.ap && s.c % 30 === 0) { const n = .7 + (s.c - AP(s)) / 1300; for (const p of s.p) if (vivo(p) && s.ph === 'play') pega(s, p, n, -1, 'apuro'); } }
  }
  return { make, step, clone, hash, mira, vivo, bola, bondi, K, LI, HP, ESP, ARM, PJ, R, AP, REV, equipos, ai: (...a) => FierrosIA(...a), get CN() { return Arenas.CN; } };
})();
