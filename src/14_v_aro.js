/* ===== AL ARO: MOTOR =====
   Básquet callejero de 1 a 4 por lado, a lo arcade: cada uno maneja siempre al suyo, la jaula devuelve la pelota y no hay faltas.
   Botones: tirar (o saltar a tapar), pase (o robar), gambeta y turbo. Sólo usa sumas, productos y raíces: da igual en todas las PCs. */
const Aro = (() => {
  const CN = ['El Playón', 'La Terraza', 'El Club de Barrio', 'El Estadio'], LI = [11, 15, 21, 30], DUR = 60 * 240, RELOJ = 60 * 14;
  const TI = 32, PA = 64, GA = 128, TU = 256, K = { TI, PA, GA, TU };
  const RY = 3.05, R = .24, GR = .0105, GP = .0085, dr = te => te ? -1 : 1, len = (x, z) => Math.sqrt(x * x + z * z), cl = (v, a, b) => v < a ? a : v > b ? b : v, D16 = Calle.D16;
  const DIM = m => [[], [8.8, 5.4], [10.6, 6.4], [12.2, 7.2], [13.6, 7.8]][m], HX = s => s.A - 1.15, R3 = s => s.m < 2 ? 5 : 5.7;
  const emit = (s, k, o) => s.ev.push(Object.assign({ k }, o)), rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; }, rf = s => rnd(s, 2001) / 1000 - 1, hz = (a, b) => { let h = Math.imul(a ^ 0x5bd1e995, 374761393) + Math.imul(b + 11, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const FORM = { 1: [[-.2, 0]], 2: [[-.16, 0], [-.5, .45]], 3: [[-.16, 0], [-.45, .55], [-.45, -.55]], 4: [[-.16, .1], [-.4, .62], [-.4, -.62], [-.72, 0]] };

  function make(F, te, rot, op) {
    op = op || {}; const c = [te.filter(t => !t).length, te.filter(t => t).length], m = Math.max(1, c[0], c[1]), [A, B] = DIM(m), s = { f: 0, t: 0, ph: 'intro', n: F.length, m, A, B, cn: op.cn | 0, to: op.li || 21, tr: op.tr ? 1 : 0, dm: op.dm ? 1 : 0, rg: (op.sd | 0) ^ 0x2c9e137, pts: [0, 0], kt: rot & 1, ck: 0, sc: 0, gg: 0, w: -1, ow: -1, sq: -1, qt: 0, p: [], b: { x: 0, y: R, z: 0, vx: 0, vy: 0, vz: 0, t: 0, T: 0, by: -1, in: 0, v: 0, ty: 0, to: -1, lt: -1, lp: -1, im: -1, tk: 0, bl: 0 }, ev: [] };
    const k = [0, 0]; for (let i = 0; i < F.length; i++) s.p.push({ i, te: te[i], o: k[te[i]]++, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, fx: dr(te[i]), fz: 0, ac: 0, at: 0, st: 0, nc: 0, qc: 0, gc: 0, ch: 0, tb: 100, tu: 0, ev: 0, inm: 0, pi: 0, vt: 0, gd: 0, rc: 0, fg: 0, go: 0, re: 0, ta: 0, ro: 0, as: 0, vo: 0 });
    for (const p of s.p) { const d = dr(p.te), f = FORM[m][p.o]; p.x = d * f[0] * A - (p.te !== s.kt && !p.o ? d * .8 : 0); p.z = f[1] * B; } const q = s.p.find(p => p.te === s.kt) || s.p[0]; s.kt = q.te; q.x = -dr(q.te) * .6; q.z = 0; s.ow = q.i; q.inm = 60; s.b.lt = q.te; s.b.lp = q.i; lleva(s, q); return s;
  }
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => Object.assign({}, p)); c.b = Object.assign({}, s.b); c.pts = s.pts.slice(); c.ev = []; return c; };
  const hash = s => { let h = 2166136261; const a = v => { h = Math.imul(h ^ (v | 0), 16777619); }, d = v => a(Math.round(v * 1e4)); a(s.f); a(s.rg); a(s.t); a(s.w); a(s.ow); a(s.ck); a(s.sc); a(s.sq); a(s.pts[0]); a(s.pts[1]); for (const p of s.p) { d(p.x); d(p.y); d(p.z); d(p.vx); d(p.vz); a(p.ac); a(p.at); a(p.st); a(p.ch); d(p.tb); a(p.rc); a(p.fg); } const b = s.b; d(b.x); d(b.y); d(b.z); d(b.vx); d(b.vy); d(b.vz); a(b.t); a(b.by); a(b.im); return h >>> 0; };

  const D2 = (s, p) => len(dr(p.te) * HX(s) - p.x, p.z), cerca = (s, p, r) => { let q = null, m = r || 99; for (const e of s.p) if (e.te !== p.te && e.ac !== 6) { const l = len(e.x - p.x, e.z - p.z); if (l < m) { m = l; q = e; } } return [q, m]; };
  function lleva(s, p) { const b = s.b, al = p.ac === 1 || p.ac === 7 || p.ac === 8; b.x = p.x + p.fx * (al ? .22 : .5); b.z = p.z + p.fz * (al ? .22 : .5); b.y = p.y + (al ? p.ac === 1 && p.ch < 10 ? 1.3 : 2.3 : .85); b.vx = p.vx; b.vz = p.vz; b.vy = 0; }
  function toma(s, p) {
    const b = s.b, was = b.lt, re = b.vo && b.y > 1.5; s.ow = p.i; if (b.to >= 0 && was === p.te) emit(s, 'arecibe', { i: p.i }); else if (was >= 0 && was !== p.te && b.to >= 0) { p.ro++; emit(s, 'acorta', { i: p.i, x: p.x, z: p.z }); } else if (b.rb) { p.re++; emit(s, 'arebote', { i: p.i, x: p.x, y: b.y, z: p.z, al: re ? 1 : 0 }); } if (was !== p.te || b.rb) s.sc = 0; b.rb = 0; b.pa = was === p.te && b.to >= 0 ? b.lp : -1; b.to = -1; b.im = -1; b.by = -1; b.t = 0; b.lt = p.te; b.lp = p.i; p.ch = 0; p.inm = Math.max(p.inm, 16); if (p.ac === 5 || p.ac === 10) p.ac = 0;
  }
  const suelta = (s, p, n) => { const b = s.b; s.ow = -1; p.nc = n || 16; p.ch = 0; b.lt = p.te; b.lp = p.i; b.to = -1; b.by = -1; b.t = 0; b.im = -1; b.rb = 0; b.bl = 0; };
  const cae = (s, p, n, vx, vz) => { p.st = n; p.ac = 6; p.at = 0; p.ch = 0; p.vx = vx; p.vz = vz; };

  /* ---------- tirar ---------- */
  const PF = 26; // el cuadro justo para soltarla: arriba de todo
  function chance(s, p, q) { const D = D2(s, p), r3 = R3(s); let k = D < 3 ? .9 : D < r3 ? .8 - (D - 3) * .06 : .6 - (D - r3) * .075; k += q === 0 ? .18 : q === 1 ? .02 : q === 2 ? -.16 : -.36; for (const e of s.p) if (e.te !== p.te && e.ac !== 6) { const l = len(e.x - p.x, e.z - p.z); if (l < 2) k -= (l < 1.1 ? .16 : l < 1.5 ? .1 : .05) + (e.y > .3 && l < 1.4 ? .2 : 0); } if (p.fg) k += .25; return cl(k, .03, q === 0 ? .98 : .94); }
  function tira(s, p, q, ty) {
    const b = s.b, d = dr(p.te), D = D2(s, p), p3 = D > R3(s) ? 1 : 0, k = ty === 1 ? cl(chance(s, p, 1) + .06, .1, .95) : chance(s, p, q), T = ty === 1 ? 20 : Math.round(38 + D * 2.3), pa = b.pa; suelta(s, p, 26); b.pa = pa; b.x = p.x + p.fx * .22; b.z = p.z + p.fz * .22; b.y = p.y + 2.35; b.by = p.i; b.T = T; b.t = 0; b.ty = ty; b.v = p3 ? 3 : 2; b.in = rnd(s, 1000) < k * 1000 ? 1 : 0; b.fg = p.fg; let ox = 0, oz = 0; if (!b.in) { const w = D16[rnd(s, 16)]; ox = w[0] * .3; oz = w[1] * .3; } const hx = d * HX(s) + ox; b.vx = (hx - b.x) / T; b.vz = (oz - b.z) / T; b.vy = (RY + (b.in ? 0 : .12) - b.y) / T + GR * (T - 1) / 2; b.qt = q; emit(s, 'atira', { i: p.i, q, ty, p3, d: Math.round(D * 10), f: p.fg, x: b.x, y: b.y, z: b.z });
  }
  function encesta(s, i, v, ty) { // la metió i: v puntos
    const p = s.p[i], b = s.b, te = p.te; s.pts[te] += v; p.go += v; for (const q of s.p) if (q.te !== te) { q.rc = 0; if (q.fg) { q.fg = 0; emit(s, 'aapaga', { i: q.i }); } } if (++p.rc >= 3 && !p.fg) { p.fg = 1; emit(s, 'afuego', { i }); } const a = b.pa; if (a >= 0 && a !== i && s.p[a] && s.p[a].te === te) s.p[a].as++; else b.pa = -1;
    emit(s, 'agol', { i, te, v, ty, vt: p.vt, f: b.fg || p.fg, a: b.pa, q: b.qt, x: dr(te) * HX(s), y: RY, z: 0 }); s.ow = -1; b.by = -1; b.to = -1; b.im = -1; b.x = dr(te) * HX(s); b.z = 0; b.y = RY - .1; b.vx = b.vz = 0; b.vy = -.07; b.lt = te; b.rb = 0; s.sq = 1 - te; s.qt = 0; s.sc = 0; if (!s.tr && (s.pts[te] >= s.to || s.gg)) { s.w = te; s.ph = 'end'; s.t = 0; emit(s, 'over', { w: te }); }
  }
  /* ---------- pase ---------- */
  function companero(s, p, dx, dz) { let b = null, m = -1e9; for (const q of s.p) if (q.te === p.te && q.i !== p.i && q.ac !== 6) { const x = q.x + q.vx * 12 - p.x, z = q.z + q.vz * 12 - p.z, l = len(x, z) || 1, c = (x * dx + z * dz) / l, [, o] = cerca(s, q), k = c * 7 - Math.abs(l - 5) * .15 + Math.min(o, 3) * .4; if (k > m) { m = k; b = q; } } return b; }
  function pase(s, p, dx, dz) {
    const b = s.b, q = companero(s, p, dx, dz); if (!q) return false; suelta(s, p, 18); p.ac = 9; p.at = 0; b.x = p.x + dx * .4; b.z = p.z + dz * .4; b.y = 1.35 + p.y; const D = len(q.x - b.x, q.z - b.z), T = Math.max(6, Math.round(D / .36)), tx = cl(q.x + q.vx * T * .8, -s.A + .6, s.A - .6), tz = cl(q.z + q.vz * T * .8, -s.B + .5, s.B - .5); b.vx = (tx - b.x) / T; b.vz = (tz - b.z) / T; b.vy = (1.35 - b.y) / T + GR * (T - 1) / 2; b.to = q.i; b.T = T; const l = len(q.x - p.x, q.z - p.z) || 1; p.fx = (q.x - p.x) / l; p.fz = (q.z - p.z) / l; emit(s, 'apase', { i: p.i, j: q.i }); return true;
  }

  /* ---------- cada jugador ---------- */
  function jugador(s, p, v) {
    const b = s.b, P = s.ph === 'juego', d = dr(p.te), hx = d * HX(s), has = s.ow === p.i; if (p.nc > 0) p.nc--; if (p.qc > 0) p.qc--; if (p.gc > 0) p.gc--; if (p.ev > 0) p.ev--; if (p.inm > 0) p.inm--; if (p.ac) p.at++; if (p.st > 0) { p.st--; if (!p.st && p.ac === 6) { p.ac = 0; p.at = 0; p.inm = 30; } } if (!P) v = s.ph === 'end' ? 0 : v & 31;
    const pr = v & ~p.pi, k = v & 31, dv = k >= 1 && k <= 16 ? D16[k - 1] : null; p.pi = v; let mv = s.ph !== 'intro' && !p.st && (p.ac === 0 || p.ac === 5 && p.at > 10 || p.ac === 9 && p.at > 5 || p.ac === 2 && p.y <= 0);
    p.tu = v & TU && dv && mv && (p.tb > 0 || p.fg) ? 1 : 0; if (p.tu) { if (!p.fg) p.tb = Math.max(0, p.tb - .62); } else p.tb = Math.min(100, p.tb + .34);
    /* moverse */
    const sp = (p.tu ? .148 : .104) * (has ? .92 : 1); if (mv) { const tx = dv ? dv[0] * sp : 0, tz = dv ? dv[1] * sp : 0; p.vx += (tx - p.vx) * .2; p.vz += (tz - p.vz) * .2; if (dv) { p.fx += (dv[0] - p.fx) * .34; p.fz += (dv[1] - p.fz) * .34; const l = len(p.fx, p.fz); if (l > .05) { p.fx /= l; p.fz /= l; } else { p.fx = dv[0]; p.fz = dv[1]; } } } else if (p.y <= 0 && p.ac !== 7 && p.ac !== 8 && p.ac !== 4) { p.vx *= .84; p.vz *= .84; }
    if (p.ac !== 11) { p.x = cl(p.x + p.vx, -s.A + .3, s.A - .3); p.z = cl(p.z + p.vz, -s.B + .3, s.B - .3); if (p.y > 0 || p.vy > 0) { p.y += p.vy; p.vy -= GP; if (p.y <= 0) { p.y = p.vy = 0; if (p.ac === 3 || p.ac === 2) { p.ac = 0; p.at = 0; } } } }
    if (!P) { if (has) lleva(s, p); return; }
    const face = (x, z) => { const l = len(x, z) || 1; p.fx = x / l; p.fz = z / l; };
    /* volcada: vuela hasta el aro y la mete, si nadie se la tapa */
    if (p.ac === 7) { face(hx - p.x, -p.z); if (has) for (const e of s.p) if (e.te !== p.te && e.y > .3 && e.ac === 3 && !(p.gd & 1 << e.i) && len(e.x - p.x, e.z - p.z) < 1.15) { p.gd |= 1 << e.i; if (rnd(s, 100) < (p.fg ? 25 : 48)) { e.ta++; suelta(s, p, 50); cae(s, p, 46, -d * .05, 0); b.x = e.x; b.z = e.z; b.y = e.y + 2.4; b.vx = -d * (.08 + rnd(s, 60) / 1000); b.vz = rf(s) * .12; b.vy = .07; b.lt = e.te; b.lp = e.i; b.rb = 1; b.bl = 1; emit(s, 'atapon', { i: e.i, a: p.i, x: b.x, y: b.y, z: b.z, v: 1 }); return; } } if (has && p.at >= p.gc0) { p.ac = 11; p.at = 0; p.vx = p.vz = p.vy = 0; b.fg = p.fg; b.qt = 1; encesta(s, p.i, 2, 2); p.nc = 40; return; } if (has) lleva(s, p); return; }
    if (p.ac === 11) { if (p.at > 26) { p.ac = 3; p.at = 0; p.vy = -.01; p.vx = -d * .02; } return; }
    if (p.ac === 8) { if (has && p.at === 13) { tira(s, p, 1, 1); return; } if (has) lleva(s, p); if (p.y <= 0 && p.at > 13) { p.ac = 0; p.at = 0; } return; }
    if (p.ac === 4) { p.vx *= .97; p.vz *= .97; if (p.at > 17) { p.ac = 0; p.at = 0; } if (has) lleva(s, p); return; }
    if (p.ac === 10) { p.vx *= .93; p.vz *= .93; if (p.at > 2 && p.at < 12) for (const e of s.p) if (e.te !== p.te && !e.st && e.ac !== 6 && e.y < .5 && e.inm < 8 && len(e.x - p.x, e.z - p.z) < 1.05) { const l = len(e.x - p.x, e.z - p.z) || 1, h = s.ow === e.i; if (h) { suelta(s, e, 60); b.vx = p.fx * .1 + rf(s) * .05; b.vz = p.fz * .1 + rf(s) * .05; b.vy = .09; b.y = 1; p.ro++; } cae(s, e, 52, (e.x - p.x) / l * .13, (e.z - p.z) / l * .13); emit(s, 'aempuja', { i: p.i, a: e.i, h: h ? 1 : 0, x: e.x, z: e.z }); p.at = 12; break; } if (p.at > 22) { p.ac = 0; p.at = 0; } return; }
    if (p.ac === 5 && p.at > 15 || p.ac === 9 && p.at > 11) { p.ac = 0; p.at = 0; }
    /* tiro en suspensión: se agacha, salta, y sale cuando se suelta el botón */
    if (p.ac === 1) { if (!has) { p.ac = p.y > 0 ? 2 : 0; p.at = 0; return; } face(hx - p.x, -p.z); p.ch++; if (p.ch === 11) { p.vy = .125; p.y = .01; } const q = Math.abs(p.ch - PF); if (p.ch > 11 && (!(v & TI) || p.ch >= 41)) { p.ac = 2; p.at = 0; tira(s, p, q <= 2 ? 0 : q <= 6 ? 1 : q <= 11 ? 2 : 3, 0); return; } lleva(s, p); return; }
    if (p.st || p.y > 0 && p.ac !== 3) { if (has) lleva(s, p); return; }
    if (has) {
      const D = D2(s, p), u = dv || [p.fx, p.fz], go = (u[0] * (hx - p.x) + u[1] * -p.z) / (D || 1);
      if (pr & TI) { if (D < (p.tu || p.fg ? 4 : 2.1) && (go > .2 || D < 1.6)) { const T = Math.round(18 + D * 3); p.ac = 7; p.at = 0; p.gc0 = T; p.gd = 0; p.vt = rnd(s, 3); p.vx = (hx - d * .5 - p.x) / T; p.vz = -p.z / T; p.y = .01; p.vy = 1.05 / T + GP * (T - 1) / 2; face(hx - p.x, -p.z); emit(s, 'avuela', { i: p.i, vt: p.vt }); } else if (D < 3.2 && go > .2) { p.ac = 8; p.at = 0; p.vy = .12; p.y = .01; p.vx = (hx - d * .7 - p.x) / 30; p.vz = -p.z / 30; face(hx - p.x, -p.z); } else { p.ac = 1; p.at = 0; p.ch = 1; p.vx *= .4; p.vz *= .4; emit(s, 'asalta', { i: p.i, t: 1 }); } lleva(s, p); return; }
      if (pr & PA) { if (pase(s, p, u[0], u[1])) return; }
      if (pr & (GA | (s.m < 2 || !s.p.some(q => q.te === p.te && q !== p) ? PA : 0)) && !p.gc) { let w = dv; if (!w) { const [e] = cerca(s, p, 4), z = e ? (e.z > p.z ? -1 : 1) : p.z > 0 ? -1 : 1; w = [d * .5, z * .86]; } p.ac = 4; p.at = 0; p.ev = 17; p.gc = 44; p.vx = w[0] * .19; p.vz = w[1] * .19; p.gd = p.fx * w[1] - p.fz * w[0] > 0 ? 1 : -1; emit(s, 'agamb', { i: p.i, x: p.x, z: p.z }); let n = 0; for (const e of s.p) if (e.te !== p.te && !e.st && e.y <= 0 && len(e.x - p.x, e.z - p.z) < 1.5 && (e.ac === 5 || rnd(s, 100) < 30)) { cae(s, e, e.ac === 5 ? 52 : 34, e.vx * .5, e.vz * .5); n = 1; emit(s, 'aole', { i: p.i, a: e.i, x: e.x, z: e.z }); break; } }
      lleva(s, p); return;
    }
    /* sin la pelota */
    if (p.ac === 0 || p.ac === 5 && p.at > 10) {
      if (pr & TI) { p.ac = 3; p.at = 0; p.y = .01; p.vy = .135; emit(s, 'asalta', { i: p.i, t: 0 }); }
      else if (pr & PA && !p.qc) { const [e, l] = cerca(s, p, 2.4); if (e && l > .05) face(e.x - p.x, e.z - p.z); if (v & TU && p.tb > 30) { p.ac = 10; p.at = 0; p.qc = 70; p.tb -= 30; p.vx = p.fx * .2; p.vz = p.fz * .2; emit(s, 'acarga', { i: p.i }); } else { p.ac = 5; p.at = 0; p.qc = 34; p.vx += p.fx * .05; p.vz += p.fz * .05; emit(s, 'amano', { i: p.i }); } }
    }
    if (p.ac === 5 && p.at === 4 && s.ow >= 0) { const o = s.p[s.ow]; if (o.te !== p.te && len(o.x - p.x, o.z - p.z) < 1.3 && o.y < .4 && !o.ev && !o.inm) { const fr = (p.x - o.x) * o.fx + (p.z - o.z) * o.fz; if (rnd(s, 100) < (o.ac === 1 ? 20 : fr > 0 ? 46 : 26)) { suelta(s, o, 40); o.st = 12; p.ro++; s.b.lt = o.te; toma(s, p); s.sc = 0; emit(s, 'aroba', { i: p.i, a: o.i, x: p.x, z: p.z }); return; } } }
    /* agarrarla */
    if (s.ow < 0 && b.im < 0 && !p.nc && p.ac !== 6 && (s.sq < 0)) {
      const D = len(b.x - p.x, b.z - p.z), h = b.y - p.y; if (b.by >= 0) { /* taparla recién salida */ if (s.p[b.by].te !== p.te && b.t < 18 && p.y > .25 && !(b.bl & 1 << p.i + 1) && D < .95 && h < 3 && h > 1.2) { b.bl |= 1 << p.i + 1; if (rnd(s, 100) < (b.fg ? 45 : 78)) { const o = b.by; p.ta++; b.by = -1; b.vx = p.fx * (.1 + rnd(s, 50) / 1000); b.vz = p.fz * .12 + rf(s) * .08; b.vy = .05; b.lt = p.te; b.lp = p.i; b.rb = 1; emit(s, 'atapon', { i: p.i, a: o, x: b.x, y: b.y, z: b.z, v: 0 }); } } return; }
      if (b.to >= 0 ? b.to === p.i ? D < 1 && h < 2.7 : p.te !== b.lt && D < .62 && h < 2.3 && h > .2 && rnd(s, 100) < 24 : D < .82 && h < 2.5 && h > -.3) toma(s, p);
    }
  }

  function pelota(s) {
    const b = s.b; if (s.sq >= 0) { /* después de un doble: cae de la red y le llega al que saca */
      s.qt++; if (s.qt < 34) { b.y += b.vy; b.vy -= GR * .6; if (b.y < R) { b.y = R; b.vy = -b.vy * .5; } return; } if (b.im < 0) { let q = null, m = 1e9; for (const p of s.p) if (p.te === s.sq && p.ac !== 6) { const l = len(p.x - b.x, p.z - b.z); if (l < m) { m = l; q = p; } } if (!q) return; b.im = q.i; b.tk = 0; } const p = s.p[b.im], x = p.x - b.x, z = p.z - b.z, y = p.y + 1.2 - b.y, l = Math.sqrt(x * x + y * y + z * z), v = Math.min(l, .34 + b.tk++ * .01); if (l < .7) { b.lt = p.te; s.sq = -1; toma(s, p); p.inm = 50; s.sc = 0; emit(s, 'asaca', { i: p.i }); return; } b.vx = x / l * v; b.vy = y / l * v; b.vz = z / l * v; b.x += b.vx; b.y += b.vy; b.z += b.vz; return; }
    b.x += b.vx; b.y += b.vy; b.z += b.vz; b.vy -= GR; b.t++;
    if (b.by >= 0 && b.t >= b.T) { const i = b.by, p = s.p[i]; if (b.in) { encesta(s, i, b.v, b.ty); return; } b.by = -1; b.rb = 1; b.vo = 1; p.rc = p.fg ? p.rc : 0; const d = dr(p.te); b.vx = -d * (.03 + rnd(s, 70) / 1000); b.vz = rf(s) * .085; b.vy = .1 + rnd(s, 60) / 1000; emit(s, 'afalla', { i, x: b.x, y: b.y, z: b.z }); return; }
    if (b.to >= 0 && b.t > b.T + 24) { b.to = -1; }
    if (b.y < R) { b.y = R; if (b.vy < -.05) emit(s, 'apica', { x: b.x, z: b.z, v: Math.round(-b.vy * 100) }); b.vy = b.vy < -.03 ? -b.vy * .72 : 0; b.vx *= .93; b.vz *= .93; b.to = -1; } if (b.by < 0) { const X = s.A - R, Z = s.B - R; if (Math.abs(b.x) > X) { b.x = b.x > 0 ? X : -X; b.vx *= -.7; emit(s, 'apared', { x: b.x, y: b.y, z: b.z }); b.to = -1; } if (Math.abs(b.z) > Z) { b.z = b.z > 0 ? Z : -Z; b.vz *= -.7; emit(s, 'apared', { x: b.x, y: b.y, z: b.z }); b.to = -1; } }
  }

  function step(s, I) {
    s.f++; s.t++; s.ev = [];
    if (s.ph === 'intro') { if (!s.dm && !s.tr && (s.t === 20 || s.t === 80 || s.t === 140)) emit(s, 'kcnt', { n: 3 - (s.t - 20) / 60 }); if (s.t >= (s.dm ? 1 : s.tr ? 30 : 200)) { s.ph = 'juego'; s.t = 0; if (!s.dm) emit(s, 'kgo'); } }
    else if (s.ph === 'end') { if (s.t === 170) emit(s, 'match', { i: s.w }); }
    else if (!s.tr && !s.dm) { s.ck++; if (s.ck === DUR - 600) emit(s, 'aapura'); if (s.ck >= DUR && !s.gg && s.b.by < 0) { if (s.pts[0] !== s.pts[1]) { s.w = s.pts[0] > s.pts[1] ? 0 : 1; s.ph = 'end'; s.t = 0; emit(s, 'over', { w: s.w, r: 1 }); } else { s.gg = 1; emit(s, 'aoro'); } } }
    /* el que la tiene mucho tiempo sin tirar, la pierde */
    if (s.ph === 'juego' && !s.tr && s.sq < 0 && s.b.by < 0) { if (++s.sc >= RELOJ) { const t = s.ow >= 0 ? s.p[s.ow].te : s.b.lt; if (s.ow >= 0) { const o = s.p[s.ow]; if (o.ac === 1) { o.ac = 0; o.at = 0; } if (o.ac !== 7 && o.ac !== 8) { suelta(s, o, 60); s.sq = 1 - t; s.qt = 20; s.b.vy = 0; s.sc = 0; emit(s, 'areloj', { te: t }); } } else s.sc = RELOJ - 60; } }
    for (const p of s.p) jugador(s, p, I[p.i] | 0);
    for (const p of s.p) for (const q of s.p) if (q.i > p.i && !p.ev && !q.ev && p.y < .6 && q.y < .6) { const x = q.x - p.x, z = q.z - p.z, m = len(x, z); if (m < .74 && m > 1e-6) { const k = (.74 - m) * .34; p.x -= x / m * k; p.z -= z / m * k; q.x += x / m * k; q.z += z / m * k; } } for (const p of s.p) { p.x = cl(p.x, -s.A + .3, s.A - .3); p.z = cl(p.z, -s.B + .3, s.B - .3); }
    if (s.ow < 0) pelota(s); return s;
  }

  /* ---------- la compu ----------
     er: cuánto le pifia al soltarla · ro: cada cuánto manotea · sa: si salta a tapar · ga: si gambetea · pa: si la pasa · tu: si usa el turbo */
  const LV = [{ er: 11, ro: .1, sa: .12, ga: .08, pa: .3, tu: .15, em: 0, dt: .55 }, { er: 6, ro: .22, sa: .4, ga: .28, pa: .5, tu: .5, em: .05, dt: .8 }, { er: 3, ro: .4, sa: .75, ga: .6, pa: .65, tu: .9, em: .14, dt: 1 }];
  const rumbo = (x, z) => { let k = 0, m = -9; for (let i = 0; i < 16; i++) { const v = D16[i][0] * x + D16[i][1] * z; if (v > m) { m = v; k = i; } } return k + 1; };
  function ai(s, i, lv) {
    const p = s.p[i], C = LV[lv === undefined ? 1 : lv], b = s.b, d = dr(p.te), hx = d * HX(s), prv = p.pi, has = s.ow === i, ho = (k, n) => hz((s.f / n | 0) * 31 + k, i); let o = 0; if (p.st || s.ph !== 'juego') return 0; const go = (x, z, st, sp) => { const l = len(x, z); if (l > (st || .3)) { o |= rumbo(x, z); if (sp && l > sp && p.tb > 25 && ho(21, 90) < C.tu) o |= TU; } }, press = k => { if (!(prv & k)) o |= k; };
    if (has) {
      if (p.ac === 1) { const T = PF + Math.round((ho(1, 200) * 2 - 1) * C.er); return p.ch < T ? TI : 0; } if (p.ac) return 0; const D = D2(s, p), [e, l] = cerca(s, p), r3 = R3(s), gx = hx - p.x, gz = -p.z, ur = s.sc > RELOJ - 200;
      if (D < 3.9 && p.tb > 12 && l > .8 && ho(2, 20) < C.tu + .15) { o |= TU | rumbo(gx, gz); if (prv & TU) press(TI); return o; } if (D < 2.6) { press(TI); return o | rumbo(gx, gz); }
      const open = l > 1.9, md = D < r3 + 1.1; if (md && (open && ho(3, 24) < .34 || ur || p.fg && ho(3, 24) < .5) && s.sc > 40) { press(TI); return o; }
      let q = null, m = -9; for (const u of s.p) if (u.te === p.te && u !== p && u.ac !== 6) { const [, w] = cerca(s, u), k = Math.min(w, 4) - D2(s, u) * .28; if (k > m) { m = k; q = u; } } if (q && (l < 1.5 || m > Math.min(l, 4) - D * .28 + .6) && ho(5, 22) < C.pa * .6) { press(PA); return o | rumbo(q.x - p.x, q.z - p.z); }
      if (e && l < 1.5 && (e.x - p.x) * gx + (e.z - p.z) * gz > 0 && !p.gc && ho(4, 16) < C.ga) { press(GA); const z = (e.z - p.z) * d; return o | rumbo(gx * .5, (p.z > s.B * .6 ? -1 : p.z < -s.B * .6 ? 1 : e.z > p.z ? -1 : 1) * D); }
      let x = gx / D, z = gz / D; for (const w of s.p) if (w.te !== p.te) { const a = w.x - p.x, c = w.z - p.z, k = len(a, c); if (k < 2.8 && a * d > -.5) { const u = (2.8 - k) / 2.8 * 1.1; z -= (c >= 0 ? 1 : -1) * u; } } if (p.z > s.B - 1.2) z -= .8; if (p.z < -s.B + 1.2) z += .8; go(x * 9, z * 9, .1, l < 2.4 ? 1 : 0); return o;
    }
    const my = len(b.x - p.x, b.z - p.z), MT = s.p.filter(q => q.te === p.te);
    if (s.ow < 0) {
      if (s.sq >= 0 || b.by >= 0) { /* doble o tiro en el aire: al rebote, o a volver */ if (s.sq === 1 - p.te || s.sq < 0) { const T = b.by >= 0 ? dr(s.p[b.by].te) * HX(s) : -d * HX(s); if (b.by >= 0 && s.p[b.by].te !== p.te && b.t < 10 && my < 1.4 && ho(8, 30) < C.sa) press(TI); const at = b.by >= 0 ? 1.7 + p.o * .8 : 4 + p.o; go(T - (T > 0 ? 1 : -1) * at - p.x, (p.o % 2 ? 1 : -1) * (.6 + p.o * .5) - p.z, .4, 3); return o; } if (b.im === i) return 0; go(-d * s.A * .1 + d * p.o * 2 - p.x, (p.o % 2 ? 1 : -1) * s.B * .5 - p.z, .6, 5); return o; }
      if (b.to === i) { go(b.x + b.vx * 8 - p.x, b.z + b.vz * 8 - p.z, .2, 0); return o; } let k = 0; for (const q of MT) if (q !== p && !q.st && len(b.x - q.x, b.z - q.z) < my - .01) k++; if (!k || k === 1 && b.rb) { const T = Math.min(24, my / .13); go(b.x + b.vx * T * .7 - p.x, b.z + b.vz * T * .7 - p.z, .12, 1); if (my < 1.1 && b.y > 2.3 && b.y < 3.5 && b.vy < 0 && ho(9, 14) < C.sa) press(TI); return o; }
      return abre(s, p, o);
    }
    const ow = s.p[s.ow]; if (ow.te === p.te) return abre(s, p, o);
    /* marca: cada uno al suyo, y el más cercano a la pelota la aprieta */
    let u = null, w = 1e9; const E = s.p.filter(q => q.te !== p.te), oh = -d * HX(s); let k = 0; for (const q of MT) if (q !== p && !q.st && len(ow.x - q.x, ow.z - q.z) < my - .01) k++; if (!k) u = ow; else { const R = E.filter(q => q !== ow); for (const e of R) { const l = len(e.x - p.x, e.z - p.z) + (e.o === p.o ? -1.5 : 0); if (l < w) { w = l; u = e; } } u = u || ow; }
    const gx = oh - u.x, gz = -u.z, D = len(gx, gz) || 1, g = u === ow ? .85 : 1.5, l = len(u.x - p.x, u.z - p.z);
    if (u === ow) { if (u.ac === 1 && u.ch > 12 && u.ch < 26 && l < 1.7 && ho(10, 40) < C.sa) press(TI); else if ((u.ac === 7 || u.ac === 8) && l < 1.8 && u.at > 4 && ho(11, 40) < C.sa) press(TI); else if (l < 1.25 && !p.qc && !u.ev && ho(12, 12) < C.ro) press(PA); else if (l < 1.4 && !p.qc && p.tb > 60 && ho(13, 30) < C.em) { o |= TU; press(PA); } }
    const lag = 1 - C.dt, X = u.x + u.vx * 9 * C.dt + gx / D * g + (ho(14, 40) - .5) * lag * 3, Z = u.z + u.vz * 9 * C.dt + gz / D * g + (ho(15, 40) - .5) * lag * 3; go(X - p.x, Z - p.z, .22, 1.8); return o;
  }
  /* sin la pelota y atacando: se abre, corta al aro y vuelve */
  function abre(s, p, o) { const d = dr(p.te), hx = d * HX(s), ow = s.ow >= 0 ? s.p[s.ow] : null, L = s.p.filter(q => q.te === p.te && q !== ow), k = Math.max(0, L.indexOf(p)), c = hz(s.f / 150 | 0, p.i), S = c < .3 ? [1.6, (k % 2 ? 1 : -1) * 1.4] : [[4.4, -.62], [5.4, .66], [6.8, .05]][k % 3]; const z = c < .3 ? S[1] : S[1] * s.B, sd = ow && c >= .3 && ow.z * z > 0 && Math.abs(ow.z) > 2 && k < 2 ? -1 : 1; return o | o2(s, p, hx - d * S[0] - p.x + (hz(s.f / 90 | 0, p.i + 5) - .5) * 1.6, z * sd - p.z); }
  const o2 = (s, p, x, z) => len(x, z) > .6 ? rumbo(x, z) | (len(x, z) > 3.4 && p.tb > 40 ? TU : 0) : 0;
  const destino = (s, p) => { const q = companero(s, p, p.fx, p.fz); return q ? q.i : -1; };
  return { K, TI, PA, GA, TU, PF, make, step, clone, hash, ai, CN, LI, DUR, RELOJ, RY, R, DIM, HX, R3, dr, D2, destino, cerca, chance };
})();
