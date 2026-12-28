/* ===== AL TRUCO: MOTOR (determinista) =====
   Truco argentino sin flor: 1 contra 1, 2 contra 2, 3 contra 3 o 4 contra 4, a 9, 15 o 30.
   Cartas: 0 a 39. Palo = c / 10 (0 espada, 1 basto, 2 oro, 3 copa) · número = NU[c % 10] (1 a 7, 10, 11, 12).
   Botones: 4 bits con la jugada directa (ver AC), izquierda, derecha, aceptar y mirar. Solo enteros y azar propio. */
const Truco = (() => {
  const L = 16, R = 32, OK = 64, M = 128, LI = [9, 15, 30], NU = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12], TT = 60 * 25, TC = 60 * 20, PAL = ['espada', 'basto', 'oro', 'copa'];
  /* jugadas: 1 a 3 cartas · 4 envido · 5 real envido · 6 falta envido · 7 truco, retruco o vale cuatro · 8 quiero · 9 no quiero · 10 al mazo · 11 seña */
  const AC = { ENV: 4, REAL: 5, FALTA: 6, TRU: 7, SI: 8, NO: 9, MAZO: 10, SENA: 11 }, NT = ['', '', 'TRUCO', 'RETRUCO', 'VALE CUATRO'], NE = ['', 'ENVIDO', 'REAL ENVIDO', 'FALTA ENVIDO'];
  const num = c => NU[c % 10], palo = c => c / 10 | 0, FZ = { 3: 10, 2: 9, 12: 7, 11: 6, 10: 5, 6: 3, 5: 2, 4: 1 };
  /* cuánto mata cada carta: 14 el ancho de espada, 1 los cuatros */
  const vale = c => { const n = num(c), p = palo(c); return n === 1 ? p === 0 ? 14 : p === 1 ? 13 : 8 : n === 7 ? p === 0 ? 12 : p === 2 ? 11 : 4 : FZ[n]; }, nombre = c => (num(c) === 1 && palo(c) < 2 ? 'el ancho' : 'el ' + num(c)) + ' de ' + PAL[palo(c)];
  const SE = { 14: ['Levanta las cejas', 'tiene el ancho de espada'], 13: ['Guiña un ojo', 'tiene el ancho de basto'], 12: ['Mueca para la derecha', 'tiene el 7 de espada'], 11: ['Mueca para la izquierda', 'tiene el 7 de oro'], 10: ['Se muerde el labio', 'tiene un 3'], 9: ['Tira un besito', 'tiene un 2'], 8: ['Abre la boca', 'tiene un ancho falso'], 0: ['Cierra los ojos', 'no tiene nada'] };
  const emit = (s, k, o) => s.ev.push(Object.assign({ k }, o)), rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; }, hz = (a, b) => { let h = Math.imul(a ^ 0x5bd1e995, 374761393) + Math.imul(b + 11, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const tantos = C => { let m = 0; for (let i = 0; i < C.length; i++) { const a = num(C[i]) > 9 ? 0 : num(C[i]); m = Math.max(m, a); for (let j = i + 1; j < C.length; j++) if (palo(C[i]) === palo(C[j])) m = Math.max(m, 20 + a + (num(C[j]) > 9 ? 0 : num(C[j]))); } return m; };

  function make(F, te, rot, op) {
    op = op || {}; const n = F.length, A = [[], []], s = { f: 0, t: 0, ph: 'intro', n, to: op.li || 15, tr: op.tr ? 1 : 0, dm: op.dm ? 1 : 0, hu: op.hu | 0, rg: (op.sd | 0) ^ 0x3c6ef35, p: [], or: [], pts: [0, 0], hn: 0, mo: rot | 0, tu: -1, q: 0, bz: 0, ms: [], gb: [], tv: 1, tq: -1, el: [], ec: 0, ca: null, tn: [], gn: -1, gp: 0, gt: 0, w: -1, vu: 0, ev: [] };
    for (let i = 0; i < n; i++) { s.p.push({ i, te: te[i], c: [], o: [], k: 0, pi: 0, la: 0, lt: -999, lv: 0, se: -1, mi: 0, en: 0 }); A[te[i]].push(i); } for (let j = 0; j < Math.max(A[0].length, A[1].length); j++) for (const a of A) if (a[j] !== undefined) s.or.push(a[j]); s.mo = (rot | 0) % n; return s;
  }
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => Object.assign({}, p, { c: p.c.slice(), o: p.o.slice() })); c.or = s.or; c.pts = s.pts.slice(); c.ms = s.ms.map(b => b.map(m => m.slice())); c.gb = s.gb.slice(); c.el = s.el.slice(); c.ca = s.ca ? Object.assign({}, s.ca, { ant: s.ca.ant ? Object.assign({}, s.ca.ant) : null }) : null; c.tn = s.tn.map(a => a.slice()); c.ev = []; return c; };
  const hash = s => { let h = 2166136261; const a = v => { h = Math.imul(h ^ (v | 0), 16777619); }; for (const v of [s.f, s.t, s.rg, s.hn, s.mo, s.tu, s.q, s.bz, s.tv, s.tq, s.ec, s.gn, s.gp, s.w, s.ph.length, s.ph.charCodeAt(0)]) a(v); for (const v of s.pts) a(v); for (const v of s.gb) a(v + 2); for (const v of s.el) a(v); for (const b of s.ms) for (const m of b) { a(m[0]); a(m[1]); } if (s.ca) { a(s.ca.by); a(s.ca.v); a(s.ca.rs); a(s.ca.ty); a(s.ca.ant ? 1 : 0); } for (const p of s.p) { for (const c of p.c) a(c); a(p.k); a(p.pi); a(p.se); a(p.la); } return h >>> 0; };

  const pos = (s, i) => s.or.indexOf(i), sig = (s, i) => s.or[(pos(s, i) + 1) % s.n], turnos = (s, a) => s.or.map((_, k) => s.or[(pos(s, a) + k) % s.n]), jugo = (s, i, b) => s.ms[b] && s.ms[b].some(m => m[0] === i);
  /* puede cantar envido: en la primera, antes de jugar su carta, y si nadie quiso el truco todavía */
  const puedeE = (s, i) => !s.ec && s.bz === 0 && s.tv === 1 && !jugo(s, i, 0);
  /* quién contesta: los que están en alguna PC del otro equipo; si son todos de la compu, el que sigue */
  const contesta = (s, i) => { const c = s.ca; if (!c || s.p[i].te === s.p[c.by].te) return false; const hay = s.p.some(p => p.te === s.p[i].te && s.hu >> p.i & 1); return hay ? !!(s.hu >> i & 1) : i === c.rs; };
  const valeE = (s, L) => { let v = 0; for (const e of L) v += e === 1 ? 2 : e === 2 ? 3 : 0; return L.includes(3) ? s.to - Math.max(s.pts[0], s.pts[1]) : v; }, noE = L => { const a = L.slice(0, -1); let v = 0; for (const e of a) v += e === 1 ? 2 : 3; return v || 1; };
  function ops(s, i) {
    const p = s.p[i], O = []; if (s.ph === 'canto' && contesta(s, i)) { const c = s.ca; O.push(8, 9); if (c.ty === 1) { if (c.v < 4) O.push(7); if (c.v === 2 && puedeE(s, i)) O.push(4, 5, 6); } else { const u = s.el[s.el.length - 1]; if (u === 1 && s.el.filter(e => e === 1).length < 2) O.push(4); if (u < 2) O.push(5); if (u < 3) O.push(6); } }
    else if (s.ph === 'juega' && s.tu === i) { p.c.forEach((c, k) => { if (c >= 0) O.push(k + 1); }); if (puedeE(s, i)) O.push(4, 5, 6); if (s.tv < 4 && (s.tq < 0 || s.tq === p.te)) O.push(7); O.push(10); }
    if (s.n > 2 && p.se < 0 && s.bz < 2 && (s.ph === 'juega' || s.ph === 'canto')) O.push(11); return O;
  }

  function reparte(s) {
    s.hn++; if (s.hn > 1) s.mo = (s.mo + 1) % s.n; const D = []; for (let c = 0; c < 40; c++) D.push(c); for (let k = 39; k > 0; k--) { const j = rnd(s, k + 1), t = D[k]; D[k] = D[j]; D[j] = t; } let d = 0; for (const i of turnos(s, s.or[s.mo])) { const p = s.p[i]; p.c = [D[d], D[d + 1], D[d + 2]]; d += 3; p.o = p.c.slice(); p.en = tantos(p.c); p.se = -1; p.k = 0; p.la = 0; p.lt = -999; }
    Object.assign(s, { ph: 'reparte', t: 0, tu: -1, bz: 0, ms: [[]], gb: [], tv: 1, tq: -1, el: [], ec: 0, ca: null, tn: [], gn: -1, gp: 0 }); emit(s, 'ureparte', { n: s.hn });
  }
  const turno = (s, i) => { s.ph = 'juega'; s.tu = i; s.q = TT; s.t = 0; const p = s.p[i]; p.k = 0; emit(s, 'qturno', { i }); }, dice = (s, i, a, v) => { const p = s.p[i]; p.la = a; p.lv = v | 0; p.lt = s.f; };
  function suma(s, te, n) { s.pts[te] = Math.min(s.to, s.pts[te] + n); if (s.pts[te] >= s.to && !s.tr) { s.w = te; return true; } if (s.pts[te] >= s.to) s.pts = [0, 0]; return false; }
  function fin(s, te, n, why) { s.gn = te; s.gp = n; s.gt = why; s.tu = -1; s.ca = null; s.ph = 'mano'; s.t = 0; suma(s, te, n); emit(s, 'qmano', { te, n, w: why }); }
  /* quién ganó la mano con las bazas jugadas (-1 parda); null si sigue */
  const mano = (g, m) => g.length < 2 ? null : g.length === 2 ? g[0] >= 0 && (g[1] === g[0] || g[1] < 0) ? g[0] : g[0] < 0 && g[1] >= 0 ? g[1] : null : g[2] >= 0 ? g[2] : g[0] >= 0 ? g[0] : m;
  const cierra = B => { let m = 0; for (const b of B) m = Math.max(m, vale(b[1])); return B.filter(b => vale(b[1]) === m); };

  function canta(s, i, ty, v) { const ant = ty === 2 && s.ca && s.ca.ty === 1 ? Object.assign({}, s.ca, { ant: null }) : ty === 2 && s.ca ? s.ca.ant : null; let rs = sig(s, i); while (s.p[rs].te === s.p[i].te) rs = sig(s, rs); s.ca = { ty, v, by: i, rs, ant }; s.ph = 'canto'; s.t = 0; s.q = TC; s.vu++; for (const p of s.p) p.k = 0; dice(s, i, ty === 1 ? 7 : 3 + v, v); emit(s, 'qcanta', { i, n: ty, v }); }
  function envido(s) { // se dicen los tantos empezando por la mano
    const T = turnos(s, s.or[s.mo]); let b = -1, w = -1; s.tn = []; for (const i of T) { const p = s.p[i]; if (w >= 0 && s.p[w].te === p.te) { if (p.en > b) { b = p.en; w = i; s.tn.push([i, p.en]); } continue; } if (p.en > b) { b = p.en; w = i; s.tn.push([i, p.en]); } else s.tn.push([i, -1]); } const v = valeE(s, s.el), te = s.p[w].te; s.ec = 1; s.gt = v; s.gn = w; s.ph = 'tantos'; s.t = 0; emit(s, 'qtantos', { i: w, n: v, v: b }); return suma(s, te, v);
  }
  function sigue(s) { const a = s.ca && s.ca.ant; s.gn = -1; if (a) { s.ca = a; s.ph = 'canto'; s.t = 0; s.q = TC; emit(s, 'qvuelve', { i: a.by }); } else { s.ca = null; turno(s, s.tu); } }

  function haz(s, i, a) {
    const p = s.p[i]; if (!ops(s, i).includes(a)) return; if (a === 11) { let m = 0; for (const c of p.o) m = Math.max(m, vale(c)); p.se = m > 7 ? m : 0; emit(s, 'qsena', { i }); return; }
    if (a < 4) { const c = p.c[a - 1]; p.c[a - 1] = -1; s.ms[s.bz].push([i, c]); emit(s, 'qtira', { i, c, v: vale(c) }); if (s.ms[s.bz].length < s.n) return turno(s, sig(s, i)); const W = cierra(s.ms[s.bz]), par = W.some(w => s.p[w[0]].te !== s.p[W[0][0]].te); s.gb.push(par ? -1 : s.p[W[0][0]].te); s.ph = 'baza'; s.t = 0; s.tu = -1; let g = W[0][0]; for (const j of turnos(s, s.or[s.mo])) if (W.some(w => w[0] === j)) { g = j; break; } s.gn = g; emit(s, 'qbaza', { i: g, n: s.bz, w: par ? -1 : s.p[g].te }); return; }
    if (a === 10) { dice(s, i, 10); emit(s, 'qmazo', { i }); return fin(s, 1 - p.te, s.tv + (s.bz === 0 && !s.ec && s.tv === 1 ? 1 : 0), 3); }
    if (a === 7) { const c = s.ca; if (c) { s.tv = c.v; s.tq = p.te; } const v = s.tv + 1; return canta(s, i, 1, v); }
    if (a > 3 && a < 7) { s.el.push(a - 3); return canta(s, i, 2, a - 3); }
    const c = s.ca, by = s.p[c.by].te; dice(s, i, a); if (a === 8) { emit(s, 'qquiero', { i, n: c.ty, v: c.v }); if (c.ty === 1) { s.tv = c.v; s.tq = p.te; s.ec = 1; s.ca = null; return turno(s, s.tu); } if (envido(s)) return; return; }
    emit(s, 'qno', { i, n: c.ty, v: c.v }); if (c.ty === 1) return fin(s, by, c.v - 1, 2); s.ec = 1; if (suma(s, by, noE(s.el))) { s.gn = c.by; s.gp = noE(s.el); s.gt = 4; s.ph = 'mano'; s.t = 0; s.tu = -1; return; } emit(s, 'qpunto', { te: by, n: noE(s.el) }); sigue(s);
  }

  function step(s, I) {
    s.f++; s.t++; s.ev = []; if (s.ph === 'intro') { if (s.t >= (s.dm ? 2 : 90)) reparte(s); }
    else if (s.ph === 'reparte') { if (s.t >= 62) turno(s, s.or[s.mo]); }
    else if (s.ph === 'tantos') { if (s.t >= 110 + s.tn.length * 38) { if (s.w >= 0) { s.ph = 'end'; s.t = 0; emit(s, 'over', { w: s.w }); } else sigue(s); } }
    else if (s.ph === 'baza') { if (s.t >= 72) { const g = s.gn, w = mano(s.gb, s.p[s.or[s.mo]].te); if (w !== null) fin(s, w, s.tv, 1); else { s.bz++; s.ms.push([]); s.gn = -1; turno(s, g); } } }
    else if (s.ph === 'mano') { if (s.t >= 170) { if (s.w >= 0) { s.ph = 'end'; s.t = 0; emit(s, 'over', { w: s.w }); } else reparte(s); } }
    else if (s.ph === 'end') { if (s.t === 150) emit(s, 'match', { i: s.w }); }
    for (const p of s.p) {
      const v = I[p.i] | 0, e = v & ~p.pi, d = v & 15, nd = d && d !== (p.pi & 15); p.pi = v; p.mi = v & M ? 1 : 0; if (s.ph !== 'juega' && s.ph !== 'canto') continue; const O = ops(s, p.i); if (!O.length) continue; if (p.k >= O.length) p.k = O.length - 1; if (e & L) { p.k = (p.k + O.length - 1) % O.length; emit(s, 'qsel', { i: p.i }); } if (e & R) { p.k = (p.k + 1) % O.length; emit(s, 'qsel', { i: p.i }); }
      if (nd) haz(s, p.i, d); else if (e & OK && s.t > 8) haz(s, p.i, O[p.k]);
    }
    if ((s.ph === 'juega' || s.ph === 'canto') && !s.tr) { s.q--; if (s.q === 300) emit(s, 'qapura', { i: s.ph === 'juega' ? s.tu : s.ca.rs }); if (s.q <= 0) { if (s.ph === 'juega') { const p = s.p[s.tu]; let b = -1; p.c.forEach((c, k) => { if (c >= 0 && (b < 0 || vale(c) < vale(p.c[b]))) b = k; }); haz(s, p.i, b + 1); } else { const r = s.p.find(p => contesta(s, p.i)); haz(s, r.i, 9); } } } return s;
  }

  /* ---------- la compu: reparte al azar lo que no ve y juega la mano muchas veces ---------- */
  function suerte(s, i, N, sd, carta) {
    const p = s.p[i], vis = new Set(p.o); for (const b of s.ms) for (const m of b) vis.add(m[1]); const D = []; for (let c = 0; c < 40; c++) if (!vis.has(c)) D.push(c); let r = (sd | 0) ^ 0x51ab37, W = 0; const rn = n => { r = (Math.imul(r, 1664525) + 1013904223) | 0; return (r >>> 9) % n; }, mt = s.p[s.or[s.mo]].te;
    for (let k = 0; k < N; k++) {
      const U = D.slice(); for (let a = U.length - 1; a > 0; a--) { const j = rn(a + 1), t = U[a]; U[a] = U[j]; U[j] = t; } const H = s.p.map(q => q.i === i ? q.c.filter(c => c >= 0) : null); for (const q of s.p) if (!H[q.i]) { const n = q.c.filter(c => c >= 0).length, h = []; if (q.te === p.te && q.se > 7 && n && !s.ms.some(b => b.some(m => m[0] === q.i && vale(m[1]) === q.se))) { const j = U.findIndex(c => vale(c) === q.se); if (j >= 0) h.push(U.splice(j, 1)[0]); } while (h.length < n) h.push(U.pop()); H[q.i] = h; }
      const g = s.gb.slice(); let B = s.ph === 'baza' ? [] : s.ms[s.bz].map(m => m.slice()), tu = s.tu, fz = carta, w = mano(g, mt); if (tu < 0) tu = i;
      while (w === null) { while (B.length < s.n) { const h = H[tu], te = s.p[tu].te; if (!h.length) { B.push([tu, 7]); tu = sig(s, tu); continue; } let c; if (fz !== undefined && tu === i) { c = fz; fz = undefined; } else { h.sort((a, b) => vale(a) - vale(b)); let m = 0, mte = -1; for (const b of B) { const v = vale(b[1]); if (v > m) { m = v; mte = s.p[b[0]].te; } else if (v === m && mte !== s.p[b[0]].te) mte = -1; } c = !B.length ? h[g.length ? h.length - 1 : h.length > 2 ? 1 : h.length - 1] : mte === te ? h[0] : h.find(x => vale(x) > m) || (g[0] === te || g[0] === -1 ? h.find(x => vale(x) >= m) : 0) || h[0]; } h.splice(h.indexOf(c), 1); B.push([tu, c]); tu = sig(s, tu); } const Z = cierra(B), par = Z.some(z => s.p[z[0]].te !== s.p[Z[0][0]].te); g.push(par ? -1 : s.p[Z[0][0]].te); tu = Z[0][0]; B = []; w = mano(g, mt); }
      if (w === p.te) W++;
    } return W / N;
  }
  const FE = e => e > 32 ? 1 : e > 29 ? .93 + (e - 30) * .022 : e > 26 ? .8 + (e - 27) * .043 : e > 19 ? .5 + (e - 20) * .043 : .2 + e * .03;
  const LV = [{ n: 24, fa: .02, er: .22, sc: .16 }, { n: 60, fa: .07, er: .07, sc: .12 }, { n: 130, fa: .12, er: 0, sc: .1 }];
  function ai(s, i, lv, Me) {
    const p = s.p[i], C = LV[lv === undefined ? 1 : lv]; if (p.pi || s.ph !== 'juega' && s.ph !== 'canto') return 0; const O = ops(s, i); if (!O.length) return 0; const key = s.hn * 1000 + s.bz * 100 + s.vu * 7 + s.ms[s.bz].length, H = k => hz(key * 13 + k, i + 5);
    if (O.includes(11) && s.f % 7 === 0 && s.t > 30 + H(1) * 60 && hz(s.hn, i) < .8) return 11; const mio = s.ph === 'canto' ? contesta(s, i) : s.tu === i; if (!mio) return 0; const pr = s.ph === 'juega' && s.bz === 2 ? .6 : 1; if (s.t < (s.dm ? 26 : 44 + H(2) * 70) * pr) return 0;
    const riv = s.p.filter(q => q.te !== p.te).length, pe = Math.pow(FE(p.en), Math.sqrt(riv)) + (H(3) - .5) * C.sc, falta = s.to - s.pts[1 - p.te], sd = key * 31 + i, pt = () => clamp(suerte(s, i, C.n, sd) + (H(4) - .5) * C.sc, 0, 1), sube = (a, b) => O.includes(a) ? a : b;
    if (s.ph === 'canto') {
      const c = s.ca; if (c.ty === 2) { const v = valeE(s, s.el), n = noE(s.el), u = pe - .05 - Math.min(.2, v * .022); if (pe > .93 && O.includes(5) && H(5) < .5) return 5; if (pe > .97 && O.includes(6) && H(5) < .8) return 6; if (s.el.length < 2 && pe > .8 && O.includes(4) && H(6) < .45) return 4; return u > .46 + (n > 2 ? -.06 : 0) || H(7) < C.er ? 8 : 9; }
      if (O.includes(4) && pe > .56 && H(8) < .85) return pe > .9 ? sube(5, 4) : 4; const q = pt() - .1; if (O.includes(7) && (q > .7 && H(9) < .7 || H(10) < C.fa * .5)) return 7; if (s.pts[1 - p.te] + c.v - 1 >= s.to) return 8; return q > [0, 0, .24, .22, .2][c.v] + .06 || H(11) < C.er ? 8 : 9;
    }
    if (O.includes(4) && (pe > .6 && H(12) < .82 || H(13) < C.fa)) return pe > .93 && H(14) < .35 ? 6 : pe > .84 && H(15) < .5 ? 5 : 4;
    let best = 0, bv = -1; const J = O.filter(o => o < 4); if (H(16) < C.er) best = J[H(17) * J.length | 0]; else for (const o of J) { const w = suerte(s, i, C.n, sd, p.c[o - 1]) - vale(p.c[o - 1]) * .0016; if (w > bv) { bv = w; best = o; } }
    if (O.includes(7)) { const q = bv < 0 ? pt() : bv + (H(18) - .5) * C.sc; if (q > (s.bz ? .62 : .72) && H(19) < (s.bz ? .75 : .4) || q < .4 && s.bz && H(20) < C.fa) return 7; } return best;
  }
  return { L, R, OK, M, AC, LI, NU, NT, NE, SE, TT, TC, PAL, num, palo, vale, nombre, tantos, make, step, clone, hash, ai, ops, contesta, turnos, valeE, noE, mano, suerte, cierra };
})();
