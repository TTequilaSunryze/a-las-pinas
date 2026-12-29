/* ===== AL METEGOL: MOTOR (determinista) =====
   Ocho barras: cada equipo tiene arquero, dos defensores, cinco volantes y tres delanteros. Todas las barras de una persona suben y bajan juntas.
   Se patea (manteniendo, sale más fuerte) y se puede pisar la pelota para acomodarse. x a lo largo (el equipo 0 ataca a la derecha), z a lo ancho. */
const Metegol = (() => {
  const { len, rnd, emit, huella, redondo } = Bola, K = { U: 1, D: 2, OK: 16, PI: 32, ABS: 32768, AOK: 4096, API: 8192 }, CN = ['El Bar', 'La Heladería', 'La Kermés', 'El Club'], LI = [3, 5, 7, 10], X = 60, Z = 34, GO = 11, R = 1.5, BX = .9, BZ = 1.55, TM = 60 * 240;
  /* x de la barra, equipo, puesto (0 arquero · 1 defensa · 2 medio · 3 delantera), muñecos, separación y recorrido */
  const BA = [[-52.5, 0, 0, 1, 0, 10], [-37.5, 0, 1, 2, 22, 20], [-22.5, 1, 3, 3, 19, 12.5], [-7.5, 0, 2, 5, 12.5, 6.6], [7.5, 1, 2, 5, 12.5, 6.6], [22.5, 0, 3, 3, 19, 12.5], [37.5, 1, 1, 2, 22, 20], [52.5, 1, 0, 1, 0, 10]].map(([x, te, pu, n, sp, rc]) => ({ x, te, pu, rc, d: te ? -1 : 1, z: Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * sp) })), GOMA = [[0, -17, 2.6], [0, 17, 2.6], [0, 0, 2.2]];
  const FR = [.991, .9985, .991, .991], REB = [.82, .99, .82, .82];

  /* op: li goles · cn mesa · sd semilla · tr practicar · dm demo */
  function make(F, te, rot, op) {
    op = op || {}; const n = F.length, s = { f: 0, t: 0, ph: 'intro', n, nt: 2, to: op.li || 5, cn: op.cn | 0, tr: op.tr ? 1 : 0, dm: op.dm ? 1 : 0, rg: (op.sd | 0) ^ 0x2f6e2b1, pts: [0, 0], gi: 0, re: 0, oro: 0, w: -1, ul: -1, id: 0, b: [], es: 0, sq: -1, p: [], ev: [] }, c = [0, 0];
    for (let i = 0; i < n; i++) s.p.push({ i, te: te[i], o: c[te[i]]++, y: 0, vy: 0, ca: 0, k: 0, pw: 0, pi: 0, ok: 0, ps: 0, go: 0 }); s.m = c; if (s.dm) { s.ph = 'juego'; saque(s); } return s;
  }
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => Object.assign({}, p)); c.b = s.b.map(b => Object.assign({}, b)); c.pts = s.pts.slice(); c.ev = []; return c; };
  const hash = s => { const h = huella(); for (const v of [s.f, s.t, s.rg, s.gi, s.re, s.es, s.w, s.pts[0], s.pts[1], s.b.length]) h.a(v); h.s(s.ph); for (const p of s.p) { h.d(p.y); h.a(p.ca); h.a(p.k); } for (const b of s.b) { h.d(b.x); h.d(b.z); h.d(b.vx); h.d(b.vz); h.a(b.ag); } return h.fin(); };
  /* quién maneja cada puesto: entre dos, uno ataja y defiende y el otro va adelante. En cada gol cambian de lugar */
  const RP = [[], [0, 0, 0, 0], [0, 0, 1, 1], [0, 0, 1, 2], [0, 1, 2, 3]];
  const duenio = (s, te, pu) => { const m = s.m[te]; if (!m) return null; const o = (RP[m][pu] + s.gi) % m; for (const p of s.p) if (p.te === te && p.o === o) return p; return null; };
  const puestos = (s, p) => [0, 1, 2, 3].filter(k => (RP[s.m[p.te]][k] + s.gi) % s.m[p.te] === p.o);
  function saque(s) { const z = rnd(s, 2) ? 1 : -1, q = s.sq < 0 ? (rnd(s, 2) ? 1 : -1) : s.sq ? 1 : -1; s.b.push({ id: ++s.id, x: 0, z: z * (Z - R - .2), vx: q * (.1 + rnd(s, 16) / 100), vz: -z * (.62 + rnd(s, 40) / 100), ag: -1, at: 0, cd: 0, qt: 0, ul: -1 }); emit(s, 'mgsaca', { x: 0, z: z * Z }); }

  function step(s, I) {
    s.f++; s.t++; s.ev = [];
    for (const p of s.p) {
      const v = I[p.i] | 0, ab = v & K.ABS, ok = v & (ab ? K.AOK : K.OK) ? 1 : 0; p.ps = v & (ab ? K.API : K.PI) ? 1 : 0; let d; if (ab) { d = ((v & 255) - 127) / 127 - p.y; d = d > .085 ? .085 : d < -.085 ? -.085 : d; } else { const u = v & K.D ? 1 : v & K.U ? -1 : 0; p.vv = u ? Math.min(.062, (p.vv || .018) + .007) : 0; d = u * p.vv; } const y0 = p.y; p.y = Math.max(-1, Math.min(1, p.y + d)); p.vy = p.y - y0; p.dz = v & (ab ? 0 : K.D) ? 1 : v & (ab ? 0 : K.U) ? -1 : p.vy > .02 ? 1 : p.vy < -.02 ? -1 : 0;
      if (p.k > 0) p.k--; if (s.ph === 'juego') { if (ok && !p.k) p.ca = Math.min(28, p.ca + 1); else if (!ok && p.ca) { p.pw = p.ca / 28; p.ca = 0; p.k = 9; emit(s, 'mgpega', { i: p.i, n: Math.round(p.pw * 100) }); } } else p.ca = 0;
    }
    switch (s.ph) {
      case 'intro': if (s.t >= 110) { s.ph = 'juego'; s.t = 0; saque(s); if (s.cn === 2) s.es = 90; } break;
      case 'juego': {
        s.re++; if (s.cn === 2 && !s.es && s.b.length < 2) s.es = 60; if (s.es > 0 && --s.es === 0) saque(s); for (let i = s.b.length - 1; i >= 0; i--) { const g = bola(s, s.b[i]); if (g >= 0) gol(s, i, g); if (s.ph !== 'juego') break; }
        if (!s.tr && !s.dm && s.ph === 'juego') { const q = TM - s.re; if (q === 1800) emit(s, 'mgapura'); if (q <= 0 && !s.oro) { if (s.pts[0] !== s.pts[1]) fin(s, s.pts[0] > s.pts[1] ? 0 : 1); else { s.oro = 1; emit(s, 'mgoro'); } } } break;
      }
      case 'gol': if (s.t >= 120) { s.gi++; s.ph = 'juego'; s.t = 0; s.b = []; saque(s); if (s.n > 2) emit(s, 'mgcambia'); } break;
      case 'end': if (s.t === 210) emit(s, 'match', { i: s.w }); break;
    } return s;
  }
  function fin(s, te) { s.w = te; s.ph = 'end'; s.t = 0; emit(s, 'over', { w: te }); }
  function gol(s, i, te) {
    const b = s.b[i], a = b.ul; s.pts[te]++; s.sq = 1 - te; const pr = a >= 0 && s.p[a].te !== te ? 1 : 0; if (a >= 0 && !pr) s.p[a].go++; emit(s, 'mggol', { i: a, a: te, x: b.x, z: b.z, n: s.pts[te], c: pr });
    if (!s.tr && (s.pts[te] >= s.to || s.oro)) { s.b = []; fin(s, te); return; } if (s.cn === 2) { s.b.splice(i, 1); } else { s.b = []; s.ph = 'gol'; s.t = 0; }
  }
  /* un cuadro de pelota. Devuelve qué equipo hizo el gol, o −1 */
  function bola(s, b) {
    if (b.cd > 0) b.cd--;
    if (b.ag >= 0) { /* pisada */
      const B = BA[b.ag], p = duenio(s, B.te, B.pu), z = B.z[b.mu] + p.y * B.rc; b.x = B.x + B.d * 1.9; b.z = z; b.vx = b.vz = 0; b.at++; if (p.k === 8) { const v = 1.7 + 1.7 * p.pw, u = p.dz * .5; b.ag = -1; b.cd = 14; b.ul = p.i; const h = Math.sqrt(1 + u * u); b.vx = B.d * v / h; b.vz = u * v / h; emit(s, 'mgtira', { i: p.i, x: b.x, z: b.z, n: Math.round(p.pw * 100) }); } else if (!p.ps || b.at > 170) { b.ag = -1; b.cd = 10; b.vx = B.d * .25; b.vz = p.vy * B.rc * .5; } return -1;
    }
    const fr = FR[s.cn]; b.vx *= fr; b.vz *= fr; let v = len(b.vx, b.vz); if (v > 3.6) { b.vx *= 3.6 / v; b.vz *= 3.6 / v; v = 3.6; }
    /* la mesa está apenas combada: la que se frena va sola para alguna barra */
    if (v < .4) { let m = 99, q = 0; for (const B of BA) { const d = B.x + B.d * 1.2 - b.x; if ((d < 0 ? -d : d) < m) { m = d < 0 ? -d : d; q = d; } } if (m > .5) b.vx += q > 0 ? .009 : -.009; } if (v < .12) { if (++b.qt > 150) { b.qt = 0; b.vx = (rnd(s, 2) ? 1 : -1) * .55; b.vz = (rnd(s, 200) - 100) / 140; emit(s, 'mgsopla', { x: b.x, z: b.z }); } } else b.qt = 0;
    const ns = Math.ceil(v / .7) || 1; for (let k = 0; k < ns; k++) {
      b.x += b.vx / ns; b.z += b.vz / ns;
      if (b.z > Z - R && b.vz > 0) { b.z = Z - R; b.vz *= -REB[s.cn]; if (v > .5) emit(s, 'mgpared', { x: b.x, z: b.z }); } else if (b.z < R - Z && b.vz < 0) { b.z = R - Z; b.vz *= -REB[s.cn]; if (v > .5) emit(s, 'mgpared', { x: b.x, z: b.z }); }
      const ax = b.x < 0 ? -b.x : b.x, az = b.z < 0 ? -b.z : b.z; if (ax > X - R) { if (az < GO - .6 || ax > X + .3) { if (az > GO - R) { b.z = b.z > 0 ? GO - R : R - GO; b.vz *= -.5; } if (ax > X + 1.6) return b.x > 0 ? 0 : 1; } else if (b.x > 0 ? b.vx > 0 : b.vx < 0) { b.x = b.x > 0 ? X - R : R - X; b.vx *= -REB[s.cn]; if (az < GO + 1.4) emit(s, 'mgpalo', { x: b.x, z: b.z }); else if (v > .5) emit(s, 'mgpared', { x: b.x, z: b.z }); } }
      if (s.cn === 3) for (const [x, z, r] of GOMA) if (redondo(b, R, x, z, r, .9, .35) > 0) emit(s, 'mggoma', { x, z });
      for (let j = 0; j < 8; j++) {
        const B = BA[j], dx = b.x - B.x; if (dx > 6 || dx < -6) continue; const p = duenio(s, B.te, B.pu); if (!p) continue; const f = dx * B.d;
        for (let q = 0; q < B.z.length; q++) {
          const z = B.z[q] + p.y * B.rc, dz = b.z - z; if (dz > 4 || dz < -4) continue;
          if (p.k > 2 && p.k < 9 && !b.cd && f > -2.8 && f < 4.7 && dz < 2.8 && dz > -2.8) { const w = 1.25 + 2.1 * p.pw, u = dz * .34 + p.dz * .16 + p.vy * B.rc * .2 + (rnd(s, 200) - 100) / 900, h = Math.sqrt(1 + u * u); b.vx = B.d * w / h; b.vz = u * w / h; b.cd = 12; b.ul = p.i; emit(s, 'mgtira', { i: p.i, x: b.x, z: b.z, n: Math.round(p.pw * 100) }); return -1; }
          if (p.ps && !b.cd && !p.k && f > -2.6 && f < 3.6 && dz < 2.8 && dz > -2.8 && v < 2.4) { b.ag = j; b.mu = q; b.at = 0; b.ul = p.i; emit(s, 'mgpisa', { i: p.i, x: b.x, z: b.z }); return -1; }
          /* las que van para adelante pasan por abajo de los propios */
          if (b.vx * B.d > .3 || p.ca > 5 && b.vx * B.d > 0) continue; const qx = dx < -BX ? -BX : dx > BX ? BX : dx, qz = dz < -BZ ? -BZ : dz > BZ ? BZ : dz, ex = dx - qx, ez = dz - qz, d = ex * ex + ez * ez; if (d >= R * R) continue;
          let nx, nz, l = Math.sqrt(d); if (l < .001) { nx = B.d; nz = 0; l = 0; b.x = B.x + B.d * (BX + R); } else { nx = ex / l; nz = ez / l; b.x += nx * (R - l); b.z += nz * (R - l); } if (b.z > Z - R) b.z = Z - R; else if (b.z < R - Z) b.z = R - Z; const wz = p.vy * B.rc, vn = b.vx * nx + (b.vz - wz) * nz; if (vn < 0) { b.vx -= 1.55 * vn * nx; b.vz -= 1.55 * vn * nz; b.vz += wz * .25; b.ul = p.i; if (vn < -.35) emit(s, 'mgtoca', { i: p.i, x: b.x, z: b.z, n: Math.round(-vn * 30), c: B.pu }); }
        }
      }
    } return -1;
  }

  /* ---------- la compu ---------- sp: cuánto tarda en moverse · e: cuánto le erra · pg: cuánto se anima a patear */
  const LV = [{ sp: .02, e: 3.4, pg: .1, pi: 0, rt: 17 }, { sp: .034, e: 2.4, pg: .22, pi: .01, rt: 12 }, { sp: .05, e: 1.5, pg: .45, pi: .03, rt: 8 }], Rn = Math.random;
  function ai(s, i, lv, Q) {
    const p = s.p[i], C = LV[lv === undefined ? 1 : lv]; if (Q.y === undefined) { Q.y = 0; Q.e = 0; Q.c = 0; Q.o = 0; } if (s.f % 40 === i * 5 % 40) { Q.e = (Rn() + Rn() - 1) * C.e; Q.o = (Rn() - .5) * 2.4; } let r = 0, me = null, mj = null, mm = 1e9; const PU = puestos(s, p);
    for (const b of s.b) for (let j = 0; j < 8; j++) { const B = BA[j]; if (B.te !== p.te || !PU.includes(B.pu)) continue; const f = (b.x - B.x) * B.d, viene = b.vx * B.d < -.05; let d = f < 0 ? -f : f; if (f < -3) d += viene ? 60 : 18; else if (viene) d *= .55; if (B.pu === 0 && f > 0 && f < 45) d *= .8; if (d < mm) { mm = d; me = b; mj = B; } }
    if (me) {
      const b = me, B = mj, f = (b.x - B.x) * B.d; let z = b.z; if (b.ag < 0 && b.vx * B.d < -.1) { const t = Math.min(60, (f - 2) / -(b.vx * B.d)); if (t > 0) { z += b.vz * t; for (let k = 0; k < 3; k++) { if (z > Z - R) z = 2 * (Z - R) - z; if (z < R - Z) z = 2 * (R - Z) - z; } } }
      z += Q.e * (1 + 1.6 * len(b.vx, b.vz)); let y = 0, m = 1e9; for (const q of B.z) { const u = (z - q) / B.rc, v = u < -1 ? -1 : u > 1 ? 1 : u, g = Math.abs(u - v) * 40 + Math.abs(v - p.y); if (g < m) { m = g; y = v; } } if (B.pu > 1 && f > -2 && f < 6) y += Q.o / B.rc; if (b.ag >= 0 && s.p[b.ul].i === i) { y = Math.sin(s.f * .05 + i) * .8; if (b.at > 25 + 40 * Rn()) Q.c = 1 + Rn() * 24 | 0; }
      const cerca = b.ag < 0 && f > -2.4 && f < 4.2 && B.z.some(q => Math.abs(b.z - q - p.y * B.rc) < 2.5); if (cerca && !Q.c && !p.k && Rn() < C.pg) { Q.c = 1 + (B.pu > 1 ? Rn() * 6 : Rn() * 3) | 0; Q.h = 0; } if (cerca && !Q.c && Rn() < C.pi) Q.h = 40; if (Q.ty === undefined || (s.f + i * 3) % C.rt === 0) Q.ty = y; Q.y += Math.max(-C.sp, Math.min(C.sp, Q.ty - Q.y));
    } else Q.y *= .96;
    if (Q.c > 0) { Q.c--; if (Q.c > 0 || !p.ca) r |= K.AOK; } if (Q.h > 0) { Q.h--; r |= K.API; } else if (s.b.some(b => b.ag >= 0 && b.ul === i)) r |= K.API; return K.ABS | r | Math.max(0, Math.min(254, Math.round(Math.max(-1, Math.min(1, Q.y)) * 127 + 127)));
  }
  return { make, step, clone, hash, ai, K, CN, LI, X, Z, GO, R, BA, GOMA, TM, duenio, puestos };
})();
