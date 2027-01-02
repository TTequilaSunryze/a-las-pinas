/* ===== AL TEJO: MOTOR (determinista) =====
   Tejo de cubierta, pero el tejo sos vos: cada uno se desliza montado en un salvavidas. Se apunta, se carga y se suelta.
   Cuando frenan todos, cada salvavidas vale según dónde quedó: 10, 8, 7 o −10. Se puede empujar a los demás.
   x a lo ancho, z a lo largo (se tira desde z = 0). Solo usa + - * / y raíz: da lo mismo en todas las PCs. */
const Tejo = (() => {
  const K = { U: 1, D: 2, L: 4, R: 8, OK: 16, IZ: 32, DE: 64 }, CN = ['El Crucero', 'La Pileta', 'La Costa', 'El Glaciar'], LI = [1, 2, 3];
  /* W medio ancho · ZF el fondo · ZC antes de acá no vale · ZA y ZB el triángulo, y hasta ZM el −10 */
  const W = 3.3, ZF = 27.4, ZC = 11, ZA = 16, ZB = 23.8, ZM = 25.6, PE = .335, R = .5, FR = .0009, MU = [1, 1, 1, .62], RM = [1, 1, 1, .7874], TT = 1800, AN = 100, PX = 28;
  const TY = [{ n: 'Común', t: 'El de siempre' }, { n: 'Yunque', t: 'Pesa el cuádruple: empuja y no lo mueve nadie' }, { n: 'Resorte', t: 'Al que toca, lo manda a volar' }, { n: 'Ancla', t: 'Apretá otra vez mientras se desliza y frena' }];
  const emit = (s, k, o) => s.ev.push(Object.assign({ k }, o)), rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; }, go = (s, ph) => { s.ph = ph; s.pt = 0; }, len = (x, z) => Math.sqrt(x * x + z * z);
  const nd = n => n < 3 ? 4 : n < 5 ? 3 : 2, vel = pw => .09 + pw * .00015, alcance = pw => vel(pw) * vel(pw) / (2 * FR);
  /* cuánto vale un lugar */
  const zona = (x, z) => { const a = x < 0 ? -x : x; if (z < ZA || z > ZM) return 0; if (z > ZB) return a <= (ZB - ZA) * PE ? -10 : 0; return a > (z - ZA) * PE ? 0 : z < 18.8 ? 10 : z < 21.3 ? 8 : 7; };

  /* op: li rondas · cn cancha · sd semilla · tr practicar · dm demo */
  function make(F, te, rot, op) {
    op = op || {}; const n = F.length, nt = Math.max(...te) + 1, c = Array(nt).fill(0), s = { f: 0, ph: 'intro', pt: 0, n, nt, cn: op.cn | 0, nr: op.li || 2, rd: -1, rot: rot | 0, tr: op.tr ? 1 : 0, dm: op.dm ? 1 : 0, rg: (op.sd | 0) ^ 0x2b7e151, q: [], qi: 0, tu: -1, des: 0, ola: 0, d: [], o: [], pts: Array(nt).fill(0), cu: [], w: -1, wi: -1, p: [], ev: [] };
    for (let i = 0; i < n; i++) s.p.push({ i, te: te[i], o: c[te[i]]++, an: 0, px: 0, pw: 0, dir: 1, ca: 0, hl: 0, ty: 0, us: 0, co: 0, pi: 0, mj: 0, sc: 0 }); s.ola = rnd(s, 480); ronda(s); if (s.dm) turno(s); else go(s, 'intro'); return s;
  }
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => Object.assign({}, p)); c.d = s.d.map(d => Object.assign({}, d)); c.o = s.o.map(o => o.slice()); c.q = s.q.slice(); c.pts = s.pts.slice(); c.cu = s.cu.map(o => o.slice()); c.ev = []; return c; };
  const hash = s => { let h = 2166136261; const a = v => { h = Math.imul(h ^ (v | 0), 16777619); }, d = v => a(Math.round(v * 1e5)); a(s.f); a(s.pt); a(s.rg); a(s.rd); a(s.qi); a(s.tu); a(s.w); a(s.des); for (let i = 0; i < s.ph.length; i++) a(s.ph.charCodeAt(i)); for (const v of s.pts) a(v); for (const p of s.p) { a(p.an); a(p.px); a(p.pw); a(p.ca); a(p.ty); a(p.us); a(p.co); a(p.sc); } for (const q of s.d) { d(q.x); d(q.z); d(q.vx); d(q.vz); a(q.on); a(q.ty); } return h >>> 0; };

  /* ---------- rondas y turnos: los equipos se intercalan, y en cada ronda arranca otro ---------- */
  function ronda(s) {
    s.rd++; s.d = []; s.cu = []; s.qi = 0; const L = [], T = s.des ? s.q0 : null, st = (s.rot + s.rd) % s.nt; for (let o = 0; o < s.n; o++) for (let k = 0; k < s.nt; k++) { const te = (k + st) % s.nt, p = s.p.find(q => q.te === te && q.o === o); if (p && (!T || T.includes(te))) L.push(p.i); }
    s.q = []; for (let k = 0; k < (s.des ? 1 : nd(s.n)); k++) s.q.push(...L);
    /* charcos en la pileta y boyas en la costa: cambian en cada ronda */
    s.o = []; if (s.cn === 1) for (let k = 0; k < 3; k++) s.o.push([(rnd(s, 400) - 200) / 100, 5 + k * 3.4 + rnd(s, 160) / 100, .8 + rnd(s, 50) / 100]); if (s.cn === 2) { const g = rnd(s, 2) ? 1 : -1; for (let k = 0; k < 3; k++) s.o.push([(k - 1) * 1.9 * g + (rnd(s, 90) - 45) / 100, 7 + k * 2.6 + rnd(s, 120) / 100, .36]); }
    go(s, 'ronda'); emit(s, 'jronda', { n: s.rd });
  }
  function turno(s) { const p = s.p[s.tu = s.q[s.qi]]; p.an = 0; p.px = 0; p.pw = 0; p.dir = 1; p.ca = 0; p.hl = 0; p.ty = 0; p.co = 0; p.mj = 0; go(s, 'turno'); emit(s, 'jturno', { i: p.i }); }
  function lanza(s, p) {
    const v = vel(p.pw) * RM[s.cn], q = p.an * .004, h = Math.sqrt(1 + q * q); s.d.push({ i: p.i, te: p.te, x: p.px * .1, z: 0, vx: v * q / h, vz: v / h, ty: p.ty, on: 1, fr: 0, nu: 1 }); if (p.ty) p.us |= 1 << p.ty; p.co = 90; p.ca = 0; p.mj = 0; go(s, 'corre'); emit(s, 'jtira', { i: p.i, n: p.pw, y: p.ty });
  }

  /* ---------- la física: un cuadro. Devuelve si algo se sigue moviendo ---------- */
  const masa = d => d.ty === 1 ? 4 : 1;
  function mueve(s, ax, ev) {
    const D = s.d, o = s.cn === 0 ? (() => { const t = (s.f + s.ola) % 480, u = t < 240 ? t / 120 - 1 : 3 - t / 120; return u * (2 - (u < 0 ? -u : u)) * .000042; })() : 0; let mv = 0;
    for (const d of D) {
      if (!d.on) continue; let sp = len(d.vx, d.vz); if (!sp) continue; mv = 1; let mu = MU[s.cn] * (d.fr ? 7 : 1); if (s.cn === 1) for (const [x, z, r] of s.o) if ((d.x - x) * (d.x - x) + (d.z - z) * (d.z - z) < r * r) mu *= .3; const ns = sp - FR * mu; if (ns <= 0) { d.vx = d.vz = 0; continue; }
      d.vx = d.vx * ns / sp; d.vz = d.vz * ns / sp; if (ns > .012) d.vx += o + (d.nu ? ax : 0); d.x += d.vx; d.z += d.vz;
      if (s.cn === 3) { const e = W - R * .6; if (d.x > e && d.vx > 0 || d.x < -e && d.vx < 0) { d.x = d.x > 0 ? e : -e; d.vx *= -.8; if (ev) emit(s, 'jpared', { x: d.x, z: d.z }); } if (d.z > ZF - .3 && d.vz > 0) { d.z = ZF - .3; d.vz *= -.55; if (ev) emit(s, 'jpared', { x: d.x, z: d.z }); } }
      else if (d.x > W || d.x < -W || d.z > ZF) { d.on = 0; if (ev) emit(s, 'jcae', { i: d.i, m: s.tu, x: d.x, z: d.z, a: d.vx, b: d.vz, y: d.ty }); }
      if (s.cn === 2 && d.on) for (const [x, z, r] of s.o) { const dx = d.x - x, dz = d.z - z, l = len(dx, dz), e = r + R; if (l < e && l > 0) { const nx = dx / l, nz = dz / l, v = d.vx * nx + d.vz * nz; d.x = x + nx * e; d.z = z + nz * e; if (v < 0) { d.vx -= 1.95 * v * nx; d.vz -= 1.95 * v * nz; if (ev) emit(s, 'jboya', { x, z }); } } }
    }
    for (let a = 0; a < D.length; a++) for (let b = a + 1; b < D.length; b++) {
      const p = D[a], q = D[b]; if (!p.on || !q.on) continue; const dx = q.x - p.x, dz = q.z - p.z; if (dx > 1 || dx < -1 || dz > 1 || dz < -1) continue; const l = len(dx, dz); if (l >= 2 * R || !l) continue; const nx = dx / l, nz = dz / l, mp = masa(p), mq = masa(q), g = 2 * R - l, M = mp + mq; p.x -= nx * g * mq / M; p.z -= nz * g * mq / M; q.x += nx * g * mp / M; q.z += nz * g * mp / M;
      const v = (p.vx - q.vx) * nx + (p.vz - q.vz) * nz; if (v <= 0) continue; const J = 1.9 * v / (1 / mp + 1 / mq), kq = p.ty === 2 && p.nu ? 1.6 : 1, kp = q.ty === 2 && q.nu ? 1.6 : 1; p.vx -= J * nx / mp * kp; p.vz -= J * nz / mp * kp; q.vx += J * nx / mq * kq; q.vz += J * nz / mq * kq; if (ev) emit(s, 'jchoque', { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2, n: Math.min(100, Math.round(v * 500)), i: p.nu ? q.i : p.i, a: p.nu ? p.i : q.i, y: p.nu ? p.ty : q.ty });
    } return mv;
  }
  /* los que frenaron antes de la línea no quedan en la cancha */
  function limpia(s, ev) { for (const d of s.d) { if (d.on && d.z < ZC) { d.on = 0; if (ev) emit(s, 'jcorto', { i: d.i, x: d.x, z: d.z }); } d.nu = 0; d.fr = 0; } }

  function step(s, I) {
    s.f++; s.pt++; s.ev = []; const E = s.p.map(p => { const v = I[p.i] | 0, e = v & ~p.pi; p.pi = v; return [v, e]; });
    switch (s.ph) {
      case 'intro': if (s.pt >= 100) { go(s, 'ronda'); emit(s, 'jronda', { n: 0 }); } break;
      case 'ronda': if (s.pt >= 100) turno(s); break;
      case 'turno': {
        const p = s.p[s.tu], [v, e] = E[p.i], x = v & K.R ? 1 : v & K.L ? -1 : 0; if (x) { p.hl++; if (p.hl === 1 || p.hl > 10 && (p.hl & 1 || p.hl > 34)) p.an = Math.max(-AN, Math.min(AN, p.an + (p.hl > 55 ? 2 * x : x))); } else p.hl = 0;
        const m = v & K.DE ? 1 : v & K.IZ ? -1 : 0; if (m && s.pt % 2 === 0 && !p.ca) p.px = Math.max(-PX, Math.min(PX, p.px + m));
        if (!p.ca && e & (K.U | K.D)) { const u = e & K.D ? 1 : 3; do p.ty = (p.ty + u) % 4; while (p.ty && p.us >> p.ty & 1); emit(s, 'jelige', { i: p.i, n: p.ty }); }
        if (!p.ca && e & K.OK && s.pt > 12) { p.ca = 1; p.pw = 0; p.dir = 1; emit(s, 'jcarga', { i: p.i }); }
        else if (p.ca) { if (v & K.OK) { p.pw += 7 * p.dir; if (p.pw >= 1000) { p.pw = 1000; p.dir = -1; } else if (p.pw <= 0) { p.pw = 0; p.dir = 1; } } else if (p.pw < 80 && p.dir > 0) p.ca = p.pw = 0; else { lanza(s, p); break; } }
        if (!s.tr) { const q = TT - s.pt; if (q > 0 && q <= 300 && q % 60 === 0) emit(s, 'jtic', { i: p.i, n: q / 60 }); if (q <= 0) { if (!p.ca || p.pw < 80) p.pw = 560; lanza(s, p); } } break;
      }
      case 'corre': {
        const p = s.p[s.tu], [v, e] = E[p.i], d = s.d[s.d.length - 1]; let x = v & K.R ? 1 : v & K.L ? -1 : 0; if (x && p.co > 0 && d.on && d.vz > .02) p.co--; else x = 0; p.mj = x; if (d.ty === 3 && !d.fr && d.on && e & K.OK && s.pt > 20) { d.fr = 1; emit(s, 'jancla', { i: p.i, x: d.x, z: d.z }); }
        if (!mueve(s, x * .00006, 1) || s.pt > 1100) { for (const q of s.d) q.vx = q.vz = 0; limpia(s, 1); emit(s, 'jpara', { i: p.i, n: d.on ? zona(d.x, d.z) : 0, x: d.x, z: d.z }); go(s, 'mira'); } break;
      }
      case 'mira': if (s.pt >= 50) { if (++s.qi < s.q.length) turno(s); else { s.tu = -1; s.cu = []; s.d.forEach((d, i) => { if (d.on && zona(d.x, d.z)) s.cu.push([i, zona(d.x, d.z)]); }); go(s, 'cuenta'); emit(s, 'jcuenta'); } } break;
      case 'cuenta': {
        const k = (s.pt - 50) / 34; if (!s.des) { if (k >= 0 && k < s.cu.length && k === Math.floor(k)) { const [i, n] = s.cu[k], d = s.d[i]; s.pts[d.te] += n; s.p[d.i].sc += n; emit(s, 'jsuma', { i: d.i, n, x: d.x, z: d.z }); } if (s.pt >= 50 + s.cu.length * 34 + 110) sigue(s); }
        else if (s.pt === 60) { let b = null, m = 1e9; for (const d of s.d) if (d.on) { const l = (d.x * d.x) + (d.z - 17.9) * (d.z - 17.9); if (l < m) { m = l; b = d; } } if (b) { s.wi = b.i; emit(s, 'jcerca', { i: b.i, x: b.x, z: b.z }); } } else if (s.pt >= 170) { if (s.wi >= 0) fin(s, s.p[s.wi].te); else if (s.des > 3) fin(s, s.q0[rnd(s, s.q0.length)]); else { s.des++; ronda(s); } } break;
      }
      case 'fin': if (s.pt === 330) emit(s, 'match', { i: s.w }); break;
    } return s;
  }
  function sigue(s) { if (s.tr) { for (const p of s.p) p.us = 0; ronda(s); return; } if (s.rd + 1 < s.nr) { ronda(s); return; } const m = Math.max(...s.pts), T = s.pts.map((v, i) => i).filter(i => s.pts[i] === m); if (T.length < 2) { fin(s, T[0]); return; } s.des = 1; s.q0 = T; emit(s, 'jempate'); ronda(s); }
  function fin(s, te) { s.w = te; s.tu = -1; if (s.wi < 0) s.wi = s.p.filter(p => p.te === te).sort((a, b) => b.sc - a.sc || a.i - b.i)[0].i; go(s, 'fin'); emit(s, 'over', { w: te, i: s.wi }); }

  /* ---------- la compu: imagina varios tiros y elige el que más le conviene ---------- c: cuántos imagina · e: cuánto le pifia */
  const LV = [{ c: 5, e: 75, a: 4 }, { c: 12, e: 46, a: 2.2 }, { c: 46, e: 12, a: .5 }], Rn = Math.random;
  function vale(s, te) { const P = {}; for (const d of s.d) if (d.on) P[d.te] = (P[d.te] || 0) + zona(d.x, d.z); let m = -99; for (let k = 0; k < s.nt; k++) if (k !== te && (P[k] || 0) + s.pts[k] > m) m = (P[k] || 0) + s.pts[k]; return (P[te] || 0) * 1.25 + s.pts[te] - m * (s.nt > 2 ? .5 : 1); }
  function imagina(s, p, an, px, pw, ty) { const v = vel(pw) * RM[s.cn], q = an * .004, h = Math.sqrt(1 + q * q), c = { cn: s.cn, f: s.f + 40, ola: s.ola, o: s.o, nt: s.nt, pts: s.pts, d: s.d.map(d => Object.assign({}, d)) }; c.d.push({ i: p.i, te: p.te, x: px * .1, z: 0, vx: v * q / h, vz: v / h, ty, on: 1, fr: 0, nu: 1 }); let k = 0; while (mueve(c, 0, 0) && k++ < 700) c.f++; limpia(c, 0); const d = c.d[c.d.length - 1]; return vale(c, p.te) - (d.on ? Math.abs(d.z - 18) * .12 : 1.5); }
  function ai(s, i, lv, Q) {
    const p = s.p[i], C = LV[lv === undefined ? 1 : lv]; if (s.tu !== i || s.ph !== 'turno') { Q.r = -1; return 0; } const id = s.rd * 100 + s.qi; if (Q.r !== id) { Q.r = id; Q.n = 0; Q.b = null; Q.m = -1e9; Q.w = 18 + Rn() * 26 | 0; }
    if (Q.n < C.c) { if (s.pt % 2) return 0; Q.n++; let an, px, pw, ty = 0; const L = s.d.filter(d => d.on && d.te !== p.te && zona(d.x, d.z) > 0); px = (Rn() * 2 - 1) * PX * .7 | 0; if (L.length && Rn() < .5) { const d = L[Rn() * L.length | 0]; an = Math.round((d.x - px * .1) / d.z / .004 + (Rn() - .5) * 8); pw = 640 + Rn() * 200 | 0; for (let k = 1; k < 3; k++) if (!(p.us >> k & 1) && Rn() < .25) ty = k; } else { const z = 17.4 + Rn() * 4, x = (Rn() - .5) * (z - ZA) * PE; an = Math.round((x - px * .1) / z / .004); pw = Math.round((Math.sqrt(2 * FR * z) - .09) / .00015); } an = Math.max(-AN, Math.min(AN, an)); const v = imagina(s, p, an, px, pw, ty); if (v > Q.m) { Q.m = v; Q.b = [an, px, pw, ty]; } if (Q.n === C.c) { const g = () => Rn() + Rn() + Rn() - 1.5; Q.b[0] = Math.max(-AN, Math.min(AN, Math.round(Q.b[0] + g() * C.a * 2))); Q.b[2] = Math.max(120, Math.min(985, Q.b[2] + g() * C.e * 1.3)); } return 0; }
    if (--Q.w > 0) return 0; const [an, px, pw, ty] = Q.b; if (p.ca) return p.dir > 0 && p.pw < pw ? K.OK : 0; if (p.ty !== ty) return s.f & 1 ? K.D : 0; if (p.px !== px) return px > p.px ? K.DE : K.IZ; const e = an - p.an; if (e && Q.t !== s.f) { if (Math.abs(e) > 14 || !p.hl) return e > 0 ? K.R : K.L; return 0; } return K.OK;
  }
  return { make, step, clone, hash, ai, K, CN, LI, TY, W, ZF, ZC, ZA, ZB, ZM, PE, R, AN, TT, zona, alcance, nd };
})();
