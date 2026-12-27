/* ===== A RAQUETAZOS: MOTOR DE TENIS (determinista) =====
   Tenis de 1 contra 1 hasta 4 contra 4. Se corre a donde pica la pelota y se aprieta el golpe ANTES de que llegue: desde ahí el
   jugador se acomoda solo, carga el golpe (más temprano, más fuerte) y la dirección elige a dónde va. Si no llega, se tira.
   Medidas como en el vóley: x a lo ancho, z a lo largo, y para arriba, la red en z = 0. El equipo 0 juega en z < 0.
   Solo usa + - * / y raíz: da lo mismo en todas las PCs. Botones: 4 bits de dirección (0 quieto, 1 a 8), liftado, cortado y globo. */
const Tenis = (() => {
  const A = 16, B = 32, C = 64, NH = 1.05, R = .16, GB = .0075, AL = .7, VEL = .102, ASI = .076;
  const CN = ['Polvo de Ladrillo', 'El Jardín', 'El Puerto', 'La Azotea'], LI = [1, 2, 3, 4], PTS = ['0', '15', '30', '40'];
  /* cómo pica cada piso [para arriba, para adelante] y cada golpe */
  const SU = [[1.08, .92], [.84, 1.07], [1, 1], [1.02, .98]], EF = [[.8, .87], [.5, .76], [.74, .6], [.92, .9], [.76, .86]];
  const D8 = [[0, 1], [.707107, .707107], [1, 0], [.707107, -.707107], [0, -1], [-.707107, -.707107], [-1, 0], [-.707107, .707107]];
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, len = (x, z) => Math.sqrt(x * x + z * z), sg = te => te ? 1 : -1, sgn = v => v < 0 ? -1 : 1;
  const emit = (s, k, o) => s.ev.push(Object.assign({ k }, o)), rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; }, rf = s => rnd(s, 2001) / 1000 - 1, hz = (a, b) => ((Math.imul(Math.imul(a | 0, 73856093) ^ Math.imul((b | 0) + 7, 19349663), 1103515245) >>> 14) % 1000) / 1000;
  const DIM = m => m < 2 ? [4.5, 9.4] : m < 3 ? [5.6, 9.6] : m < 4 ? [6.8, 10.2] : [7.8, 10.8], CS = .54;
  /* dónde se paran los que no sacan ni reciben, según cuántos son */
  const NET = [[], [], [[0, .32]], [[0, .3], [0, .72]], [[-.45, .3], [.45, .3], [0, .72]]];
  /* y dónde esperan durante el punto */
  const FORM = [[], [[0, 1.02]], [[-.45, .95], [.45, .95]], [[0, .35], [-.5, .98], [.5, .98]], [[-.45, .35], [.45, .35], [-.5, 1], [.5, 1]]];

  /* op: li a cuántos games · cn piso · sd semilla · tr práctica · dm demo */
  function make(F, te, rot, op) {
    op = op || {}; const n = F.length, m = Math.max(1, n >> 1), [W, L] = DIM(m), s = { f: 0, t: 0, ph: 'intro', n, m, W, L, cn: op.cn | 0, to: op.li || 2, tr: op.tr ? 1 : 0, dm: op.dm ? 1 : 0, rg: (op.sd | 0) ^ 0x3c91b7d, pts: [0, 0], gm: [0, 0], sv: op.tr ? 0 : rot & 1, ro: [0, 0], fa: 0, ra: 0, hf: 0, w: -1, wj: -1, p: [], b: { x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, cu: 0, on: 0, n: 0, lt: -1, lp: -1, ef: 0, sa: 0, hot: 0, rd: 0 }, ev: [] };
    const c = [0, 0]; for (let i = 0; i < n; i++) s.p.push({ i, te: te[i], o: c[te[i]]++, x: 0, z: 0, vx: 0, vz: 0, ac: 0, at: 0, sh: 0, ch: -1, hi: 0, sd: 1, gt: 0, st: 0, pi: 0, pt: 0, ace: 0, wn: 0, tz: 0 });
    for (const p of s.p) { const [x, z] = lugar(s, p); p.x = x; p.z = z; } return s;
  }
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => Object.assign({}, p)); c.b = Object.assign({}, s.b); c.pts = s.pts.slice(); c.gm = s.gm.slice(); c.ro = s.ro.slice(); c.ev = []; return c; };
  const hash = s => { let h = 2166136261; const a = v => { h = Math.imul(h ^ (v | 0), 16777619); }, d = v => a(Math.round(v * 1e4)); a(s.f); a(s.rg); a(s.t); a(s.w); a(s.sv); a(s.fa); for (const k of [0, 1]) { a(s.pts[k]); a(s.gm[k]); a(s.ro[k]); } for (const p of s.p) { d(p.x); d(p.z); d(p.vx); d(p.vz); a(p.ac); a(p.at); a(p.sh); a(p.ch); a(p.st); a(p.pt); } const b = s.b; d(b.x); d(b.y); d(b.z); d(b.vx); d(b.vy); d(b.vz); d(b.cu); a(b.n); a(b.lt); a(b.on); return h >>> 0; };

  /* ---------- lugares ---------- */
  const server = s => s.p.find(p => p.te === s.sv && p.o === s.ro[s.sv] % s.m), lado = s => ((s.pts[0] + s.pts[1]) % 2 ? -1 : 1) * (s.sv ? -1 : 1);
  const recibe = s => s.p.find(p => p.te !== s.sv && p.o === (s.pts[0] + s.pts[1]) % s.m);
  function lugar(s, p) { // para el saque
    const w = sg(p.te), k = lado(s), S = server(s), r = recibe(s); if (p === S) return [k * s.W * .3, w * (s.L + .35)]; if (p === r) return [-k * s.W * .62, w * (s.L + .9)];
    const q = p.te === s.sv ? S : r, L = s.p.filter(u => u.te === p.te && u !== q), f = NET[s.m][L.indexOf(p)], x0 = p.te === s.sv ? -k : k; return [f[0] ? w * f[0] * s.W : x0 * s.W * .5, w * f[1] * s.L];
  }
  const vel = s => s.m > 2 ? .078 : s.m > 1 ? .088 : VEL;
  const base = (s, p) => { const f = FORM[s.m][p.o]; return [sg(p.te) * f[0] * s.W, sg(p.te) * f[1] * s.L]; };

  /* ---------- la pelota ---------- */
  function avanza(b, cn) { // un cuadro; devuelve 1 si picó
    b.x += b.vx; b.y += b.vy; b.z += b.vz; b.vx += b.cu; b.vy -= GB; if (b.y > R || b.vy >= 0) return 0; const e = EF[b.ef], S = SU[cn]; b.y = R; b.vy = -b.vy * e[0] * S[0]; b.vx *= e[1] * S[1]; b.vz *= e[1] * S[1]; b.cu = 0; b.n++; return 1;
  }
  const lanza = (b, x, y, z, T) => { b.cu = 0; b.vx = (x - b.x) / T; b.vz = (z - b.z) / T; b.vy = (y - b.y) / T + GB * (T - 1) / 2; b.T = T; };
  const paso = b => { if (b.z * b.vz >= 0) return 99; const t = Math.abs(b.z / b.vz); return b.y + b.vy * t - GB * t * (t - 1) / 2; };
  /* al otro lado, a velocidad V: si no pasa la red, más bombeada */
  function pasa(b, x, z, V, al) { const dx = x - b.x, dz = z - b.z; let T = Math.sqrt(dx * dx + dz * dz) / V; for (let k = 0; k < 22; k++) { lanza(b, x, R, z, T); if (paso(b) > NH + R + (al || .16)) return; T *= 1.06; } }
  /* por dónde va a pasar, hasta el segundo pique. Es una cuenta pura: se guarda la última para no repetirla */
  let cb = null, cP = [];
  function camino(s) {
    const b = s.b; if (cb && cb.x === b.x && cb.y === b.y && cb.z === b.z && cb.vx === b.vx && cb.vy === b.vy && cb.vz === b.vz && cb.n === b.n && cb.cu === b.cu && cb.ef === b.ef && cb.cn === s.cn) return cP; cb = Object.assign({ cn: s.cn }, b); const q = Object.assign({}, b), P = []; for (let t = 1; t < 190; t++) { if (avanza(q, s.cn) && q.n > 1) break; P.push([q.x, q.y, q.z, q.n]); } return cP = P;
  }
  /* dónde le conviene pegarle a p: [cuadros, x, y, z, picó, cuánto le sobra] */
  function busca(s, p) {
    const w = sg(p.te), P = camino(s); let m = null; for (let t = 0; t < P.length; t++) { const [x, y, z, n] = P[t], zz = z * w; if (zz < .35 || y > 2.35 || y < .2) continue; if (!n && (s.b.sa || !(p.z * w < s.L * .62 && zz < s.L * .62) && y < 1.75)) continue; const sb = t - Math.max(0, len(x - p.x, z - p.z) - AL) / vel(s), up = t && P[t - 1][1] < y; if (sb >= 0 && (!n || y > .5 || !up)) return [t, x, y, z, n, sb]; if (!m || sb > m[5]) m = [t, x, y, z, n, sb]; } return m;
  }

  /* ---------- golpes ---------- */
  /* ty: 0 liftado, 1 cortado, 2 globo · dv: hacia dónde aprieta · tira: si se tiró */
  function golpea(s, p, dv, tira) {
    const b = s.b, w = sg(p.te), ty = p.sh - 1, cf = tira ? 0 : Math.min(1, p.ch / 28), ax = dv && Math.abs(dv[0]) > .3 ? sgn(dv[0]) : 0, ad = dv ? (-dv[1] * w > .3 ? 1 : -dv[1] * w < -.3 ? -1 : 0) : 0, vol = b.n === 0, sm = !tira && ty !== 2 && b.y > 1.72, W = s.W, L = s.L; let er = tira ? 1.1 : .12 + (1 - cf) * .5, x = ax ? ax * W * .84 : cl(p.x * -.12 + rf(s) * W * .16, -W, W), V, z, k = 0;
    /* cuanto más largo el peloteo, más rápido y menos justo sale todo: así ningún punto es eterno */
    const lr = Math.max(0, s.ra - (s.m > 1 ? 3 : 9)), ap = 1 + Math.min(.5, lr * (s.m > 1 ? .05 : .024)); er += Math.min(s.m > 1 ? 2.6 : 1.6, lr * (s.m > 1 ? .1 : .05)); b.cu = 0; b.y = Math.max(b.y, .35); b.z = w * Math.max(.2, b.z * w);
    if (sm) { V = .56 + .12 * cf; z = ad < 0 ? .5 : .74; k = 3; er *= .7; } else if (tira) { V = .24; z = .6; k = ty === 2 ? 2 : 1; } else if (ty === 0) { V = .29 + .15 * cf + (vol ? .02 : 0); z = ad > 0 ? .87 : ad < 0 ? .5 : .74; } else if (ty === 1) { V = .25 + .07 * cf; z = ad > 0 ? .85 : ad < 0 ? .2 : .68; k = 1; if (ad < 0) V = .17; } else { k = 2; z = ad < 0 ? .66 : .86; V = 0; }
    x += rf(s) * er; z = z * L + rf(s) * er * 1.1; if (V) pasa(b, x, -w * z, V * ap, sm ? .1 : ty === 1 ? .1 : .2); else lanza(b, x, R, -w * z, 96 - 8 * cf); if (k === 1 && !tira && ad >= 0) { const c = (ax || (p.sd > 0 ? 1 : -1)) * .0011; b.cu = c; b.vx -= c * (b.T - 1) / 2; }
    b.ef = k; b.lt = p.te; b.lp = p.i; b.n = 0; b.sa = 0; b.rd = 0; b.hot = sm ? 3 : cf >= 1 && ty === 0 ? 2 : 0; s.ra++; s.hf = 0; const q = Math.round(cf * 100); p.sh = 0; p.hi = 16; p.ac = tira ? 3 : 2; p.at = 0; p.gt = sm ? 2 : ty === 2 ? 3 : vol ? 4 : ty; if (tira) p.st = 44; for (const u of s.p) if (u.te === p.te && u !== p) u.sh = 0;
    emit(s, 'tpega', { i: p.i, ty: k, q, ti: tira ? 1 : 0, sm: sm ? 1 : 0, vo: vol ? 1 : 0, dj: k === 1 && ad < 0 && !tira ? 1 : 0, x: b.x, y: b.y, z: b.z });
  }
  /* saque: pw 0 a 1. De .75 a .92 sale un misil; más, se puede ir larga */
  function saca(s, p, pw, dv) {
    const b = s.b, w = sg(p.te), k = lado(s), good = pw >= .75 && pw <= .92, ax = dv && Math.abs(dv[0]) > .3 ? sgn(dv[0]) : 0, W = s.W, L = s.L; b.x = p.x + .25; b.y = 2.75; b.z = p.z - w * .3; b.on = 1; b.n = 0; b.lt = p.te; b.lp = p.i; b.sa = 1; b.rd = 0; b.hot = good ? 2 : 0; b.ef = 4; let x = cl(-k * (.5 + -k * ax * .4), -.95, .95) * W + rf(s) * (good ? .1 : .3), z = CS * L * .84 + rf(s) * .3; x = -k * cl(-k * x, .25, W * .95); if (pw > .92 && rnd(s, 100) < 55 + (pw - .92) * 500) z = CS * L * 1.22;
    pasa(b, x, -w * z, .28 + .22 * pw + (good ? .03 : 0), .1); s.ph = 'juego'; s.t = 0; s.ra = 0; s.hf = 0; p.ch = -1; p.hi = 24; p.ac = 4; p.at = 0; emit(s, 'tsaca', { i: p.i, g: good ? 1 : 0, pw: Math.round(pw * 100), x: b.x, z: b.z });
  }

  /* ---------- puntos ---------- */
  function punto(s, te, why, i) {
    if (s.ph !== 'juego') return; s.ph = 'punto'; s.t = 0; s.fa = 0; s.wj = -1; s.pts[te]++; const b = s.b; for (const p of s.p) p.sh = 0; const q = i >= 0 ? s.p[i] : null; if (q && q.te === te) { q.pt++; if (why === 'ace') q.ace++; else q.wn++; } let g = 0;
    if (s.pts[te] >= 4) { g = 1; s.gm[te]++; s.wj = te; if (!s.tr && s.gm[te] >= s.to) s.w = te; } emit(s, 'tpunto', { te, i: q ? i : -1, why, x: b.x, z: b.z, ra: s.ra, g, a: s.pts[0], b: s.pts[1] });
  }
  function falta(s) { const S = server(s); if (s.fa) { punto(s, 1 - s.sv, 'doble', S.i); return; } s.fa = 1; s.ph = 'falta'; s.t = 0; emit(s, 'tfalta', { i: S.i }); }
  function pica(s, n0) { // acaba de picar
    const b = s.b, sd = b.z < 0 ? 0 : 1, m = R * .8, ok = Math.abs(b.x) <= s.W + m && Math.abs(b.z) <= s.L + m, vivo = s.ph === 'juego'; emit(s, 'tpica', { x: b.x, z: b.z, in: ok ? 1 : 0, v: vivo ? 1 : 0 }); if (!vivo) return;
    if (n0 === 0) { if (b.sa) { const k = lado(s); if (sd === b.lt || Math.abs(b.z) > CS * s.L + m || b.x * -k < -m || !ok) falta(s); } else if (sd === b.lt) punto(s, 1 - b.lt, 'red', b.lp); else if (!ok) punto(s, 1 - b.lt, 'afuera', b.lp); }
    else punto(s, b.lt, b.sa ? 'ace' : b.ef === 3 ? 'smash' : 'ganador', b.lp);
  }

  function step(s, I) {
    s.f++; s.t++; s.hf++; s.ev = []; const b = s.b, nuevo = () => { s.ph = 'saque'; s.t = 0; b.on = 0; b.hot = 0; for (const p of s.p) { p.ch = -1; p.sh = 0; p.tz = 1; } emit(s, 'tsaque', { i: server(s).i, te: s.sv, f: s.fa }); };
    if (s.ph === 'intro') { if (!s.dm && !s.tr && (s.t === 20 || s.t === 80 || s.t === 140)) emit(s, 'kcnt', { n: 3 - (s.t - 20) / 60 }); if (s.t >= (s.dm ? 1 : s.tr ? 30 : 200)) { if (!s.dm) emit(s, 'kgo'); nuevo(); } }
    else if (s.ph === 'falta') { if (s.t >= 60) nuevo(); }
    else if (s.ph === 'punto') { if (s.w >= 0) { if (s.t >= 90) { s.ph = 'end'; s.t = 0; emit(s, 'over', { w: s.w }); } } else if (s.t >= (s.dm ? 70 : s.wj >= 0 ? 170 : 105)) { if (s.wj >= 0) { s.pts[0] = s.pts[1] = 0; s.ro[s.sv]++; s.sv = 1 - s.sv; s.wj = -1; emit(s, 'tcambia', { te: s.sv }); } nuevo(); } }
    else if (s.ph === 'end' && s.t === 150) emit(s, 'match', { i: s.w });
    const S = s.ph === 'saque' ? server(s) : null, vivo = s.ph === 'juego' && b.on;
    for (const p of s.p) {
      const v = I[p.i] | 0, pr = v & ~p.pi, w = sg(p.te), d = v & 15, dv = d >= 1 && d <= 8 ? D8[d - 1] : null, bt = pr & A ? 1 : pr & B ? 2 : pr & C ? 3 : 0; p.pi = v; if (p.hi > 0) p.hi--; if (p.ac) p.at++; if (p.st > 0 && !--p.st) { p.ac = 0; p.at = 0; } if ((p.ac === 2 || p.ac === 4) && p.at > 22) { p.ac = 0; p.at = 0; }
      if (s.ph === 'saque') { // cada uno a su lugar
        const [x, z] = lugar(s, p); if (p.tz) { const a = x - p.x, c = z - p.z, l = len(a, c), k = Math.min(l, .2); p.vx = l > .01 ? a / l * k : 0; p.vz = l > .01 ? c / l * k : 0; p.x += p.vx; p.z += p.vz; p.st = 0; if (p.ac !== 1) p.ac = 0; if (l < .02 || s.t > 90) p.tz = 0; if (p === S) continue; if (l > .02) continue; }
        if (p === S) {
          const k = lado(s); p.vz = 0; p.vx = p.ch < 0 && dv ? dv[0] * .06 : 0; p.x = k * cl(k * (p.x + p.vx), .25, s.W * .92);
          if (p.ch < 0) { if ((v & (A | B | C)) && s.t > 20 && (bt || s.t > 34) || s.t > 420) { p.ch = 0; p.ac = 1; p.at = 0; } } else { p.ch++; const u = p.ch % 96, pw = u < 48 ? u / 48 : (96 - u) / 48; if (!(v & (A | B | C)) && s.t <= 420 || p.ch > 190 || s.t > 420 && p.ch > 36) { saca(s, p, pw, dv); } } continue;
        }
      }
      const llega = vivo && b.lt !== p.te; if (!llega) p.sh = 0; else if (bt && !p.st && !p.hi && !p.sh) { p.sh = bt; p.ch = 0; p.ac = 1; p.at = 0; }
      if (p.st) { p.vx *= .88; p.vz *= .88; } else if (p.sh) {
        /* cargando: se acomoda solo, más despacio, y la dirección es para apuntar */
        p.ch++; const E = busca(s, p); let tx = 0, tz = 0; if (E) { const e = E[1] - p.x; if (Math.abs(e) > .25) p.sd = sgn(e); const gx = E[1] - p.sd * AL * .8 - p.x, gz = E[3] + w * .2 - p.z, l = len(gx, gz), q = Math.min(ASI, l * .3); if (l > .03) { tx = gx / l * q; tz = gz / l * q; } } p.vx += (tx - p.vx) * .35; p.vz += (tz - p.vz) * .35;
      } else { if (p.ac === 1) p.ac = 0; const sp = vel(s) * (p.hi > 6 ? .45 : 1) * (s.ph === 'punto' || s.ph === 'end' || s.ph === 'falta' ? .6 : 1), tx = dv ? dv[0] * sp : 0, tz = dv ? dv[1] * sp : 0; p.vx += (tx - p.vx) * .26; p.vz += (tz - p.vz) * .26; }
      p.x = cl(p.x + p.vx, -s.W - 4, s.W + 4); p.z = w * cl((p.z + p.vz) * w, .7, s.L + 4.6);
      /* contacto: cuando la pelota pasa más cerca */
      if (p.sh && llega && !(b.sa && !b.n)) {
        const x = b.x - p.x, z = b.z - p.z, D = len(x, z), N = len(x + b.vx, z + b.vz); if (b.z * w > .15 && N >= D - .004 && b.y < 2.6) { if (D <= 1.32) { if (Math.abs(x) > .12) p.sd = sgn(x); golpea(s, p, dv, 0); } else if (D <= 2.6 && b.y < 1.9) { const k = (D - .7) / D; p.x += x * k * .75; p.z += z * k * .75; p.vx = x / D * .1; p.vz = z / D * .1; p.sd = sgn(x); golpea(s, p, dv, 1); } else { p.sh = 0; p.hi = 24; emit(s, 'tfalla', { i: p.i }); } }
        else if (D < .5 && b.y < 2.6 && b.z * w > .15) { golpea(s, p, dv, 0); }
      }
    }
    for (const p of s.p) for (const q of s.p) if (q.i > p.i && q.te === p.te) { const x = q.x - p.x, z = q.z - p.z, m = len(x, z); if (m < .8 && m > 1e-6) { const k = (.8 - m) * .25; p.x -= x / m * k; p.z -= z / m * k; q.x += x / m * k; q.z += z / m * k; } }
    /* pelota */
    if (s.ph === 'saque') { const w = sg(S.te), q = S.ch >= 0; b.x = S.x + .3; b.z = S.z - w * .35; b.y = q ? 1.3 + Math.min(1, S.ch / 20) * 1.35 : 1.05; b.vx = b.vy = b.vz = 0; }
    else if (b.on) {
      const z0 = b.z, n0 = b.n, pc = avanza(b, s.cn); if (z0 * b.z <= 0 && z0 !== b.z && b.y < NH && Math.abs(b.x) < s.W + .6) { const d = sgn(z0 || -b.vz); b.z = d * R; b.vz *= -.12; b.vx *= .3; b.vy *= .3; b.cu = 0; b.hot = 0; b.rd = 1; emit(s, 'tred', { x: b.x, y: b.y }); }
      if (pc) pica(s, n0); const lx = s.W + 6, lz = s.L + 6.4; if (Math.abs(b.x) > lx) { b.x = cl(b.x, -lx, lx); b.vx *= -.3; } if (Math.abs(b.z) > lz) { b.z = cl(b.z, -lz, lz); b.vz *= -.3; }
    } return s;
  }

  /* ---------- la compu ----------
     re: cuánto tarda en reaccionar · an: cuánto antes arranca el golpe · bu: si busca el hueco · sa: puntería del saque */
  const LV = [{ re: 24, an: 9, bu: .25, sa: 14, ve: .55 }, { re: 13, an: 19, bu: .6, sa: 7, ve: .85 }, { re: 5, an: 32, bu: .9, sa: 3, ve: 1 }], rumbo = (x, z) => { let k = 0, m = -9; for (let i = 0; i < 8; i++) { const v = D8[i][0] * x + D8[i][1] * z; if (v > m) { m = v; k = i; } } return k + 1; };
  function ai(s, i, lv) {
    const p = s.p[i], C1 = LV[lv === undefined ? 1 : lv], b = s.b, w = sg(p.te), h = k => hz(s.ra * 31 + s.f - s.hf + k, i), go = (x, z, st) => { const a = x - p.x, c = z - p.z; return len(a, c) > st ? rumbo(a, c) : 0; };
    if (s.ph === 'saque') { if (server(s) !== p) return 0; const g = hz((s.gm[0] + s.gm[1]) * 97 + (s.pts[0] + s.pts[1]) * 13 + s.fa, i + 3), r = hz((s.pts[0] * 5 + s.pts[1]) * 7 + s.gm[0] * 3, i), T = (s.fa ? 34 : 40) + (g * 2 - 1) * C1.sa, dir = r < .4 ? 3 : r < .8 ? 7 : 0; return s.t < 46 + g * 26 ? 0 : p.ch >= T ? dir : A | dir; }
    if (s.ph !== 'juego') return 0;
    if (b.lt === p.te || !b.on) { const [x, z] = base(s, p); return s.hf < 8 ? 0 : go(x, z, .3); }
    if (p.sh) { // apunta
      const E = s.p.filter(q => q.te !== p.te), mx = E.reduce((a, q) => a + q.x, 0) / E.length, r = h(5), x = h(1) < C1.bu ? (Math.abs(mx) < .8 ? (h(2) < .5 ? -1 : 1) : -sgn(mx)) : r < .33 ? -1 : r < .66 ? 0 : 1, dj = E.every(q => Math.abs(q.z) > s.L * .9), z = p.sh === 2 && dj && h(3) < .35 * C1.bu ? w : h(4) < .5 ? -w : 0; return x || z ? rumbo(x, z) : 0;
    }
    const E = busca(s, p); if (!E) return 0; if (s.hf < C1.re) return 0;
    if (s.m > 1) for (const q of s.p) if (q.te === p.te && q !== p) { const e = busca(s, q); if (e && (e[5] > E[5] + .01 || e[5] === E[5] && q.i < p.i) && !q.st) { const [x, z] = base(s, p); return go(x, z, .3); } }
    const sd = Math.abs(E[1] - p.x) > .25 ? sgn(E[1] - p.x) : p.sd, tx = E[1] - sd * AL * .8, tz = E[3] + w * .2, D = len(tx - p.x, tz - p.z), net = s.p.some(q => q.te !== p.te && Math.abs(q.z) < s.L * .45), r = h(6); if ((D < .5 || D < E[0] * ASI * .8) && E[0] <= C1.an + 3 || E[0] < 7) { if (p.pi & (A | B | C)) return 0; return net && r < .4 || E[5] < -8 && r < .5 ? C : r > .8 ? B : A; }
    if (C1.ve < 1 && hz(s.f >> 2, i + 9) > C1.ve) return 0; return go(tx, tz, .18);
  }
  return { make, step, clone, hash, ai, server, recibe, lado, lugar, camino, busca, CN, LI, PTS, DIM, D8, A, B, C, NH, R, CS, sg };
})();
