/* ===== AL PULSADOR: MOTOR (determinista) =====
   Preguntas con cuatro opciones, de tres maneras: contestan todos y vale la rapidez; el primero que pulsa contesta solo; o se vota cuál de los
   pibes es el más capaz de tal cosa. La lista de preguntas viaja armada en op.L, así todas las PCs juegan las mismas. */
const Pulsador = (() => {
  const P = Preguntas, NQ = [8, 12, 18], TI = [10, 15, 20], CA = ['Argentina', 'Mezcla', 'Del grupo'], TODOS = 0, PULSA = 1, PIBE = 2, K = { U: 1, D: 2, L: 4, R: 8, A: 16 }, POS = [1, 4, 8, 2], TZ = 420; // POS: arriba, izquierda, derecha, abajo
  const emit = (s, k, o) => s.ev.push(Object.assign({ k }, o)), rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; }, hz = (a, b) => { let h = Math.imul(a ^ 0x5bd1e995, 374761393) + Math.imul(b + 11, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  /* cada ítem de L: [tipo, número de pregunta] · [tipo, {q, o, a}] del grupo, a quién la escribió · [2, número de pibes, [lugares]] */
  const ok = (L, n) => Array.isArray(L) && L.length > 0 && L.length <= 24 && L.every(x => Array.isArray(x) && (x[0] === PIBE ? Number.isInteger(x[1]) && !!P.PIBES[x[1]] && Array.isArray(x[2]) && x[2].length > 1 && x[2].length < 5 && new Set(x[2]).size === x[2].length && x[2].every(i => Number.isInteger(i) && i >= 0 && i < n) : (x[0] === TODOS || x[0] === PULSA) && (Number.isInteger(x[1]) ? !!P.L[x[1]] : !!P.limpia(x[1]))));
  const pule = L => L.map(x => x[0] !== PIBE && !Number.isInteger(x[1]) ? [x[0], Object.assign(P.limpia(x[1]), { a: Number.isInteger(x[1].a) ? x[1].a : -1 })] : x);
  /* arma la lista. pr: preguntas del grupo · us: números ya usados, para no repetir · pi: si hay gente como para votar entre los pibes */
  function lista(nq, ca, n, pr, us, pi) {
    const mez = L => { for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; }, G = mez(pr.slice()).slice(0, ca ? Math.ceil(nq * (ca > 1 ? .8 : .4)) : 0); let A = mez(P.L.map((_, i) => i).filter(i => !us.includes(i))); if (A.length < nq) { us.length = 0; A = mez(P.L.map((_, i) => i)); }
    const T = [0, 0, 1, 0, 2, 0, 1, 0, 1, 2, 0, 1], out = [], PB = mez(P.PIBES.map((_, i) => i)); let last = ''; for (let i = 0; i < nq; i++) { let t = i === nq - 1 ? 0 : T[i % T.length]; if (t === 2 && !pi) t = i % 2; if (t === 2) { out.push([2, PB.pop(), mez(Array.from({ length: n }, (_, k) => k)).slice(0, 4)]); continue; } const rest = nq - i; if (G.length && Math.random() < G.length / Math.max(1, rest - 1)) { out.push([t, G.pop()]); continue; } let j = A.findIndex(k => P.L[k].c !== last); if (j < 0) j = 0; const k = A.splice(j, 1)[0]; last = P.L[k].c; us.push(k); out.push([t, k]); }
    return out;
  }
  function make(F, te, rot, op) {
    op = op || {}; const n = F.length, s = { f: 0, t: 0, ph: 'intro', n, L: op.L || [[0, 0]], q: -1, ti: (op.ti || 15) * 60, dm: op.dm ? 1 : 0, sd: op.sd | 0, rg: (op.sd | 0) ^ 0x3d1f6b9, or: [0, 1, 2, 3], co: 0, tx: 0, bz: -1, w: -1, p: [], ev: [] }; for (let i = 0; i < n; i++) s.p.push({ i, te: te[i], sc: 0, g: 0, r: -1, tr: 0, li: 0, ok: 0, tt: 0, pi: 0 }); return s;
  }
  const clone = s => { const c = Object.assign({}, s); c.or = s.or.slice(); c.p = s.p.map(p => Object.assign({}, p)); c.ev = []; return c; };
  const hash = s => { let h = 2166136261; const a = v => { h = Math.imul(h ^ (v | 0), 16777619); }; for (const v of [s.f, s.t, s.q, s.co, s.tx, s.bz, s.rg, s.w]) a(v); for (let i = 0; i < s.ph.length; i++) a(s.ph.charCodeAt(i)); for (const p of s.p) { a(p.sc); a(p.r); a(p.tr); a(p.li); a(p.ok); } return h >>> 0; };
  /* la pregunta en curso: t tipo, q texto, o opciones ya mezcladas, a quién la escribió, c tema */
  function act(s) { const x = s.L[s.q]; if (!x) return null; if (x[0] === PIBE) return { t: PIBE, q: '¿Quién ' + P.PIBES[x[1]] + '?', o: x[2], a: -1, c: 'LOS PIBES' }; const g = !Number.isInteger(x[1]), d = g ? x[1] : P.L[x[1]]; return { t: x[0], q: d.q, o: s.or.map(k => d.o[k]), a: g && d.a >= 0 && d.a < s.n ? d.a : -1, c: g ? 'DEL GRUPO' : P.CAT[d.c], g }; }
  const doble = s => s.q === s.L.length - 1 && s.L.length > 3, puede = (s, i) => { const A = act(s); return A && A.a !== i && !s.p[i].li; }, lee = q => 60 + Math.min(150, q.length * 1.6) | 0;
  function sigue(s) { if (++s.q >= s.L.length) { const O = orden(s); s.q--; s.w = O[0].te; s.ph = 'end'; s.t = 0; emit(s, 'over', { w: s.w }); return; } s.ph = 'anuncia'; s.t = 0; s.bz = -1; s.tx = 0; s.or = [0, 1, 2, 3]; if (s.L[s.q][0] !== PIBE) { for (let i = 3; i > 0; i--) { const j = rnd(s, i + 1), v = s.or[i]; s.or[i] = s.or[j]; s.or[j] = v; } s.co = s.or.indexOf(0); } else s.co = -1; for (const p of s.p) { p.r = -1; p.tr = 0; p.li = 0; p.g = 0; } emit(s, 'nanuncia', { n: s.q, a: s.L[s.q][0] }); }
  const orden = s => s.p.slice().sort((a, b) => b.sc - a.sc || b.ok - a.ok || a.tt - b.tt || a.i - b.i);
  const suma = (s, p, v) => { p.g += v; p.sc = Math.max(0, p.sc + v); };
  function cierra(s) {
    const A = act(s), m = doble(s) ? 2 : 1, V = s.p.filter(p => p.i !== A.a); s.ph = 'resul'; s.t = 0;
    if (A.t === TODOS) { let b = 0; for (const p of V) if (p.r === s.co) { b++; p.ok++; suma(s, p, m * (100 + Math.round(100 * (1 - p.tr / s.ti)))); } if (A.a >= 0 && b && b < V.length) suma(s, s.p[A.a], 100 * m); }
    else if (A.t === PIBE) { const C = A.o.map((_, k) => V.filter(p => p.r === k).length), x = Math.max(...C); s.co = x ? C.indexOf(x) : -1; if (x > 1) for (const p of V) if (p.r >= 0 && C[p.r] === x) { suma(s, p, 100); p.ok++; } }
    else if (A.a >= 0 && s.bz >= 0 && V.some(p => p.li)) suma(s, s.p[A.a], 100 * m);
    emit(s, 'nresul', { a: A.t, n: s.p.filter(p => p.g > 0).length, i: A.t === PULSA ? s.bz : -1 });
  }
  function step(s, I) {
    s.f++; s.t++; s.ev = []; const N = s.p.map(p => { const v = I[p.i] | 0, d = v & ~p.pi; p.pi = v; return d; });
    if (s.ph === 'intro') { if (s.t >= (s.dm ? 1 : 150)) sigue(s); return s; } if (s.ph === 'end') { if (s.t === 150) emit(s, 'match', { i: s.w }); return s; } const A = act(s), el = d => { const k = POS.findIndex(b => d & b); return k < A.o.length ? k : -1; };
    if (s.ph === 'anuncia') { if (s.t >= (s.dm ? 40 : 110)) { s.ph = A.t === PULSA ? 'juega' : 'lee'; s.t = 0; emit(s, 'npregunta'); } }
    else if (s.ph === 'lee') { if (s.t >= lee(A.q)) { s.ph = 'juega'; s.t = 0; emit(s, 'nya'); } }
    else if (s.ph === 'juega' && A.t !== PULSA) {
      const T = A.t === PIBE ? Math.max(s.ti, 900) : s.ti; for (const p of s.p) if (p.r < 0 && p.i !== A.a && s.t > 6 && N[p.i] & 15) { const k = el(N[p.i]); if (k >= 0) { p.r = k; p.tr = Math.min(s.t, s.ti); p.tt += p.tr; emit(s, 'nresp', { i: p.i }); } } const q = T - s.t; if (q > 0 && q <= 300 && q % 60 === 0) emit(s, 'ntic', { n: q / 60 }); if (s.t >= T || s.p.every(p => p.r >= 0 || p.i === A.a)) { if (s.t >= T || ++s.tx > 30) cierra(s); }
    } else if (s.ph === 'juega') {
      const len = A.q.length * 3; s.tx = Math.min(len, s.tx + 1); const L = s.p.filter(p => N[p.i] & K.A && puede(s, p.i)); if (L.length && s.t > 20) { const p = L.reduce((a, b) => (b.i + s.q + s.f) % s.n < (a.i + s.q + s.f) % s.n ? b : a); s.bz = p.i; s.ph = 'zumba'; s.t = 0; emit(s, 'npulsa', { i: p.i }); } else if (s.tx < len) s.t = Math.min(s.t, 30); else if (s.t >= TZ + 30) { s.bz = -1; cierra(s); } else { const q = TZ + 30 - s.t; if (q <= 180 && q % 60 === 0 && q) emit(s, 'ntic', { n: q / 60 }); }
    } else if (s.ph === 'zumba') {
      const p = s.p[s.bz], k = s.t > 25 && N[p.i] & 15 ? el(N[p.i]) : -1; if (k >= 0 || s.t >= 420) { p.r = k; const m = doble(s) ? 2 : 1; if (k === s.co) { p.ok++; p.tt += s.t; suma(s, p, 200 * m); cierra(s); } else { p.li = 1; suma(s, p, -100 * m); emit(s, 'nmal', { i: p.i, a: k }); s.ph = 'pifia'; s.t = 0; } } else if (s.t > 100 && (420 - s.t) % 60 === 0) emit(s, 'ntic', { n: (420 - s.t) / 60 });
    } else if (s.ph === 'pifia') { if (s.t >= 90) { if (s.p.some(p => puede(s, p.i))) { s.ph = 'juega'; s.t = 0; } else cierra(s); } }
    else if (s.ph === 'resul') { if (s.t >= (s.dm ? 150 : A.t === PIBE ? 290 : 240)) sigue(s); } return s;
  }
  /* ---------- la compu ---------- */
  const LV = [{ sa: .4, v: 1.5, au: .1 }, { sa: .58, v: 1.1, au: .25 }, { sa: .78, v: .75, au: .5 }];
  function ai(s, i, lv) {
    const C = LV[lv === undefined ? 1 : lv], A = act(s), h = k => hz(s.sd + s.q * 97 + k, i * 13 + 5); if (!A || A.a === i || s.p[i].pi) return 0; const sabe = h(1) < C.sa, mal = A.o.map((_, k) => k).filter(k => k !== s.co), res = () => POS[sabe ? s.co : mal[h(2) * mal.length | 0]];
    if (s.ph === 'juega' && A.t !== PULSA) { if (s.p[i].r >= 0 || s.t < (90 + h(3) * 420) * C.v) return 0; if (A.t === PIBE) return POS[(h(4) < .55 ? hz(s.sd + s.q, 3) : h(5)) * A.o.length | 0]; return res(); }
    if (s.ph === 'juega') { if (!puede(s, i)) return 0; const len = A.q.length * 3, u = s.tx < len ? s.tx / len : 1 + s.t / 260; return (sabe ? u > .72 + h(6) * .6 * C.v : h(7) < C.au && u > 1.25 + h(6) * .5) ? K.A : 0; }
    if (s.ph === 'zumba' && s.bz === i && s.t > 60 + h(8) * 110 * C.v) return res(); return 0;
  }
  return { K, NQ, TI, CA, POS, TODOS, PULSA, PIBE, TZ, ok, pule, lista, make, step, clone, hash, ai, act, doble, puede, orden, lee };
})();
