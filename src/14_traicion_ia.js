/* ===== A TRAICIÓN: LA COMPU =====
   Camina con un mapa de distancias. Solo usa lo que vería una persona: si no lo vio, no lo sabe.
   Q es su memoria: a quién vio, dónde, cuánto sospecha de cada uno y qué va a decir en la reunión. */
Traicion.ai = (() => {
  const { W, H, T, U, TU, K, G, TAREAS, SAB, TAPAS, C, ROOMS, sala, ve, cerca, presa, dormido, vivos, d2, VOTO, SOSP, BANCO, DONDE, COART, NADIE } = Traicion, R0 = Math.random, CA = new Map(), VI = 330 * U;
  /* a cuántos pasos queda cada casilla de la de destino */
  function campo(x, y) { const k = y * W + x; let D = CA.get(k); if (D) return D; D = new Int16Array(W * H).fill(-1); D[k] = 0; const q = [k]; for (let a = 0; a < q.length; a++) { const c = q[a]; for (const e of [1, -1, W, -W]) { const b = c + e; if (b >= 0 && b < W * H && D[b] < 0 && !G[b]) { D[b] = D[c] + 1; q.push(b); } } } CA.set(k, D); return D; }
  function camina(p, x, y) {
    const i = Math.floor(p.x / TU), j = Math.floor(p.y / TU); let tx = C(x), ty = C(y);
    if (p.out) return dir(tx - p.x, ty - p.y); const D = campo(x, y), c = j * W + i; let b = c, m = D[c] < 0 ? 1e9 : D[c]; if (m > 0) { for (const [a, e] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const k = (j + e) * W + i + a; if (D[k] < 0 || (a && e && (G[j * W + i + a] || G[(j + e) * W + i]))) continue; const v = D[k] + (a && e ? .4 : 0); if (v < m) { m = v; b = k; } } if (b !== c) { tx = C(b % W); ty = C(Math.floor(b / W)); } } return dir(tx - p.x, ty - p.y);
  }
  const dir = (x, y) => (Math.abs(x) < 26 ? 0 : x > 0 ? K.R : K.L) | (Math.abs(y) < 26 ? 0 : y > 0 ? K.D : K.U);
  const cual = (L, f) => { let b = null, m = -1e9; for (const q of L) { const v = f(q); if (v > m) { m = v; b = q; } } return b; }, uno = L => L[R0() * L.length | 0];
  /* un lugar cualquiera de una sala */
  const azar = r => { const [, x, y, w, h] = ROOMS[r]; for (let k = 0; k < 40; k++) { const a = x + (R0() * w | 0), b = y + (R0() * h | 0); if (!G[b * W + a]) return [a, b]; } return [23, 13]; };
  const LV = [{ ojo: .55, ru: 26, um: 34, mata: 300, sab: .012 }, { ojo: .85, ru: 13, um: 28, mata: 90, sab: .02 }, { ojo: 1, ru: 6, um: 25, mata: 25, sab: .03 }];

  function ai(s, i, lv, Q) {
    const p = s.p[i], L = LV[lv === undefined ? 1 : lv]; if (!Q.su) { Q.su = s.p.map(() => R0() * 6); Q.vi = s.p.map(() => -1e4); Q.do = s.p.map(() => -1); Q.ju = s.p.map(() => 0); Q.dc = s.p.map(() => 0); Q.mn = 0; Q.w = 20 + R0() * 60 | 0; Q.ma = 0; }
    if (s.ph === 'llama') { if (Q.mn !== s.mn) { Q.mn = s.mn; piensa(s, i, L, Q); } return 0; } if (s.ph === 'charla') return p.out ? 0 : habla(s, i, L, Q); if (s.ph !== 'juego') { Q.g = null; return 0; }
    if (!p.out && (s.f + i) % 6 === 0) mira(s, i, L, Q); if (Q.w > 0) { Q.w--; return 0; }
    if (p.va) { if (!Q.tu) { Q.tu = 1; Q.w = 24; return K.R; } Q.tu = 0; Q.w = 14; const lej = s.p.some(q => !q.out && q !== p && d2(q.x, q.y, p.x, p.y) < VI * VI && ve(q.x, q.y, p.x, p.y)); return lej && R0() < .8 ? K.R : K.US; }
    if (p.op) { if (!Q.op) Q.op = p.op > 50 ? 110 + R0() * 80 | 0 : [620, 560, 480][lv === undefined ? 1 : lv] + R0() * 480 | 0; if (--Q.op <= 1) { Q.op = 0; Q.g = null; Q.w = 60 + R0() * 260 | 0; return K.OK; } return 0; } Q.op = 0;
    /* encontró a un dormido */
    if (!p.out && s.bd.length) { const c = s.bd.find(b => d2(b.x, b.y, p.x, p.y) < VI * VI && ve(p.x, p.y, b.x, b.y)); if (c && (!p.te || (c.k !== i && R0() < .004) || Q.fin)) { if (!Q.cu) Q.cu = 12 + R0() * 40 | 0; if (--Q.cu <= 1) { if (dormido(s, i) >= 0) { Q.cu = 0; Q.w = 6; return K.RE; } Q.cu = 2; return camina(p, Math.floor(c.x / TU), Math.floor(c.y / TU)); } } }
    if (p.te && !p.out) { const r = malo(s, i, L, Q); if (r >= 0) return r; }
    /* sabotajes: van algunos, los que están más cerca */
    if (s.sb && !p.te && !p.out && s.st % 20 === i % 20 && (!Q.g || Q.g.k !== 'sab')) { const A = SAB[s.sb].a, ab = A.map((_, k) => k).filter(k => !(s.sf >> k & 1)), k = ab[i % ab.length], q = A[k], pl = vivos(s, 0).map(o => [o.i, campo(q.x, q.y)[Math.floor(o.y / TU) * W + Math.floor(o.x / TU)]]).sort((a, b) => a[1] - b[1]).slice(0, s.sb === 2 ? 4 : 2); if (pl.some(o => o[0] === i)) Q.g = { k: 'sab', x: q.x, y: q.y }; }
    if (Q.g && Q.g.k === 'sab' && !s.sb) Q.g = null;
    if (!Q.g) Q.g = destino(s, p);
    const g = Q.g, rr = (p.out ? 60 : 30) * U, ll = d2(p.x, p.y, C(g.x), C(g.y)) < rr * rr; Q.ti = (Q.ti || 0) + 1; if (Q.ti > 1500) { Q.ti = 0; Q.g = null; return 0; }
    if (ll) { Q.ti = 0; const c = cerca(s, i); if (c && c.k !== 'cam' && c.k !== 'tapa' && g.k !== 'va') { Q.w = 3; return K.US; } Q.g = null; Q.w = 30 + R0() * 90 | 0; return 0; }
    return camina(p, g.x, g.y);
  }
  function destino(s, p) {
    const L = p.tk.map((t, k) => ({ t, k })).filter(q => !(p.td >> q.k & 1)).map(q => { const a = TAREAS[q.t], o = p.ca && q.t === 12; return { k: 'tar', x: o ? a.x2 : a.x, y: o ? a.y2 : a.y }; });
    if (L.length && R0() < .88) return cual(L, q => -Math.sqrt(d2(p.x, p.y, C(q.x), C(q.y))) / TU - R0() * 14); const [x, y] = azar(R0() * ROOMS.length | 0); return { k: 'va', x, y };
  }
  /* qué ve alrededor */
  function mira(s, i, L, Q) {
    const p = s.p[i], al = (s.sb === 1 && !p.te ? .4 : 1) * VI; for (const q of s.p) { if (q === p || q.out || q.va) continue; if (d2(p.x, p.y, q.x, q.y) < al * al && ve(p.x, p.y, q.x, q.y)) { Q.vi[q.i] = s.f; Q.do[q.i] = sala(q.x, q.y); Q.ju[q.i] = Math.min(900, Q.ju[q.i] + 6); if (!p.te && Q.va && Q.va[q.i] && R0() < L.ojo) Q.su[q.i] = 95; } else Q.ju[q.i] = Math.max(0, Q.ju[q.i] - 2); }
    /* con quién vio a cada uno por última vez */
    const VE = s.p.filter(q => q !== p && !q.out && !q.va && s.f - Q.vi[q.i] < 2); if (!Q.con) Q.con = s.p.map(() => [-1, -1e4]); for (const a of VE) { const c = VE.filter(q => q !== a && d2(a.x, a.y, q.x, q.y) < 230 * U * 230 * U); if (c.length) Q.con[a.i] = [c.length > 1 ? -1 : c[0].i, s.f]; else Q.con[a.i] = [-1, s.f]; }
    Q.va = s.p.map(q => q.va && s.f - Q.vi[q.i] < 12 ? 1 : 0); if (p.te) return;
    for (const b of s.bd) if (s.f - b.f < 7 && d2(p.x, p.y, b.x, b.y) < al * al && ve(p.x, p.y, b.x, b.y) && R0() < L.ojo) { Q.su[b.k] = 100; Q.vio = b.k; }
  }
  /* el traidor: espera estar a solas con uno, y después se raja */
  function malo(s, i, L, Q) {
    const p = s.p[i], cer = (q, r) => d2(p.x, p.y, q.x, q.y) < r * r && ve(p.x, p.y, q.x, q.y);
    if (Q.hu > 0) { Q.hu--; const c = cerca(s, i); if (c && c.k === 'tapa' && Q.hu > 30) { Q.hu = 0; Q.w = 2; return K.US; } }
    if (!s.sb && !s.sc && R0() < L.sab / 4) { Q.w = 4; return (R0() < .4 ? 1 : R0() < .75 ? 2 : 3) << K.S; }
    if (p.kc > 0) { Q.ma = 0; return -1; } const V = s.p.filter(q => !q.out && !q.te && !q.va && cer(q, VI)); if (!V.length) return -1;
    const ap = s.p.length > 3 && vivos(s, 0).length <= vivos(s, 1).length + 1, b = cual(V, q => -d2(p.x, p.y, q.x, q.y)), t = V.filter(q => q !== b).length; if (t > (ap ? 1 : 0) || (s.f - (Q.uk || -1e4) < 300)) { Q.ma = 0; return -1; }
    if (++Q.ma < (s.nt > 1 ? L.mata * 2 + 90 : L.mata) / (s.sb === 1 ? 3 : 1)) return -1; if (presa(s, i) === b.i) { Q.ma = 0; Q.uk = s.f; Q.hu = 240; Q.w = 5; const T0 = cual(TAPAS.map((q, k) => ({ x: q[0], y: q[1], k })), q => -campo(q.x, q.y)[Math.floor(p.y / TU) * W + Math.floor(p.x / TU)]); if (campo(T0.x, T0.y)[Math.floor(p.y / TU) * W + Math.floor(p.x / TU)] < 12) Q.g = { k: 'va', x: T0.x, y: T0.y }; else { const [x, y] = azar(R0() * ROOMS.length | 0); Q.g = { k: 'va', x, y }; } return K.KI; }
    return camina(p, Math.floor(b.x / TU), Math.floor(b.y / TU));
  }
  /* empieza la reunión: junta lo que sabe */
  function piensa(s, i, L, Q) {
    const p = s.p[i]; Q.g = null; Q.cu = Q.op = Q.ma = Q.hu = Q.tu = 0; Q.w = 20 + R0() * 40 | 0; Q.pl = []; Q.vt = 0; Q.dc = s.p.map(() => 0); Q.di = 0; Q.co = s.p.map(() => -1);
    if (!p.te) for (const q of s.p) { if (q === p || q.out) continue; Q.su[q.i] = Q.su[q.i] > 90 ? Q.su[q.i] : Q.su[q.i] * .7 + (R0() - .4) * L.ru; if (Q.su[q.i] > 90) continue; const ha = s.f - Q.vi[q.i]; if (s.rm >= 0 && ha < 900 && Q.do[q.i] === s.cr && s.cr >= 0) Q.su[q.i] += ha < 400 ? 36 : 20; if (s.rm >= 0 && ha < 60 && Q.ju[q.i] > 260) Q.su[q.i] -= 26;
      if (q.i === s.re && s.rm >= 0 && R0() < .25) Q.su[q.i] += 10; if (s.rm >= 0 && Q.con && Q.con[s.rm][0] === q.i && s.f - Q.con[s.rm][1] < 1500 && R0() < L.ojo) Q.su[q.i] += 42; }
    else { for (const q of s.p) Q.su[q.i] = q.te || q.out ? -99 : R0() * 26 + (q.i === s.re && R0() < .3 ? 22 : 0); }
    Q.t1 = 130 + R0() * 320 | 0; Q.tv = 700 + R0() * 1100 | 0; Q.nd = Q.et = Q.def = Q.t2 = 0; Q.ac = -1;
  }
  function habla(s, i, L, Q) {
    const p = s.p[i], di = (a, t) => K.M | a << 4 | t; if (!Q.co) piensa(s, i, L, Q);
    /* escucha */
    for (const q of s.p) if (q !== p && q.dc !== Q.dc[q.i]) { Q.dc[q.i] = q.dc; const h = s.hu >> q.i & 1 ? 1.5 : 1, t = q.dn - 1; if (q.di === SOSP) { if (t === i) { Q.def = 1; if (!p.te) Q.su[q.i] += 14; else Q.su[q.i] += 25; } else if (!p.te) { if (Q.su[q.i] < 60) Q.su[t] += (s.nt > 1 ? 6 : 11) * h; } else if (!s.p[t].te) Q.su[t] += 24; } else if (q.di === BANCO && !p.te && Q.su[q.i] < 40 && Q.su[t] < 90) Q.su[t] -= 7 * h; else if (q.di === COART) { Q.co[q.i] = t; if (!p.te && s.mn && Q.do[q.i] >= 0 && s.f - Q.vi[q.i] - s.pt < 420 && Q.do[q.i] !== t && R0() < L.ojo) Q.su[q.i] += 34; else if (!p.te && p.co === t && s.rm >= 0 && s.f - Q.vi[q.i] - s.pt > 700 && R0() < L.ojo) Q.su[q.i] += 30; } else if (q.di === DONDE && !Q.nd) Q.t2 = s.pt + 50 + R0() * 160 | 0; }
    const S = s.p.filter(q => q !== p && !q.out), b = cual(S, q => Q.su[q.i]); if (!b) return 0;
    if (!Q.et && s.pt >= Q.t1) { Q.et = 1; const a = Q.su[b.i]; if (a > 27 || (p.te && a > 20 && R0() < (s.nt > 1 ? .25 : .5))) { Q.ac = b.i; return di(SOSP, b.i + 1); } if (R0() < .3) return di(DONDE, 0); Q.nd = 1; return di(COART, 0); }
    if (Q.def && s.pt > Q.t1 + 60) { Q.def = 0; if (!Q.nd) { Q.nd = 1; return di(COART, 0); } } if (Q.t2 && s.pt >= Q.t2) { Q.t2 = 0; if (!Q.nd) { Q.nd = 1; return di(COART, 0); } }
    if (Q.et === 1 && s.pt >= Q.t1 + 330) { Q.et = 2; const m = cual(S, q => Q.ju[q.i] - Q.su[q.i] * 6); if (Q.su[b.i] > 40 && Q.ac !== b.i) { Q.ac = b.i; return di(SOSP, b.i + 1); } if (!p.te && m && Q.ju[m.i] > 320 && Q.su[m.i] < 14) return di(BANCO, m.i + 1); }
    if (!p.vo && s.pt >= Q.tv) { let um = L.um + (s.nt > 1 ? 9 : 0); const N = new Array(s.n).fill(0); for (const q of S) if (q.di === SOSP) N[q.dn - 1]++; if (p.te) { const a = cual(S.filter(q => !q.te), q => N[q.i] * 30 + Q.su[q.i]); return di(VOTO, a && (N[a.i] || Q.su[a.i] > 24) ? a.i + 1 : NADIE); } if (S.length < 4) um -= 10; return di(VOTO, Q.su[b.i] >= um ? b.i + 1 : NADIE); }
    return 0;
  }
  return ai;
})();
