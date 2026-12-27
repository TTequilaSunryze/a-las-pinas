/* ===== A ESCONDERSE: MOTOR (determinista) =====
   En la quinta, unos se disfrazan de cosas y otros los buscan con pistolas de agua. En cada ronda buscan otros, hasta que buscaron todos.
   El que se esconde suma por cada 10 segundos, por silbar y por llegar al final. El que busca suma por cada uno que encuentra.
   Al que encuentran se pone a buscar también. Mojar algo que no era gasta el tanque.
   Solo enteros y azar propio. Usa el mapa de A TRAICIÓN; si son pocos, se cierra la mitad derecha. */
const Esconder = (() => {
  const Q = Traicion, { W, H, U, TU, G: G0, ROOMS, C, d2 } = Q, HX = 15 * U, HY = 11 * U;
  /* botones: 4 de dirección, tirar o copiar, señuelo, silbar; los 8 de arriba son el ángulo */
  const K = { U: 1, D: 2, L: 4, R: 8, FI: 16, SE: 32, SI: 64, A: 8 }, LI = [60, 90, 120], ESC = 15 * 60, TURNO = 170, RONDA = 330, VB = 27, VE0 = 23, VT = 37, TIRO = 100, TANQ = 6 * TIRO, SILB = 12 * 60, FORZ = 25 * 60, APU = 20 * 60, COPIA = 92 * U, RP = 30 * U, ALT = 15 * U;
  const COS = Array.from({ length: 256 }, (_, i) => Math.round(Math.cos(i * Math.PI / 128) * 1024)), SEN = Array.from({ length: 256 }, (_, i) => Math.round(Math.sin(i * Math.PI / 128) * 1024));
  /* de qué se puede disfrazar uno: cómo se dice, y qué cosas hay en cada sala */
  const COSAS = ['una maceta', 'una garrafa', 'una pelota', 'un banquito', 'un balde', 'un enano de jardín', 'una conservadora', 'un cajón de birra', 'un parlante', 'una lámpara', 'un almohadón', 'un tacho', 'una regadera', 'un sifón', 'un tronco', 'una bolsa de carbón', 'una silla', 'una rueda', 'un flotador', 'un cactus'];
  const HAY = [[14, 15, 3, 13, 7, 6], [1, 13, 11, 3, 4, 0], [10, 9, 8, 0, 16, 19], [4, 14, 15, 17, 12, 1, 7], [18, 16, 6, 2, 0], [0, 5, 16, 12, 6], [10, 9, 8, 2, 19], [0, 12, 4, 5, 19], [2, 6, 7, 16, 8], [17, 4, 11, 1, 15], [4, 11, 10, 0, 13]];
  const VALLA = [[25, 4, 3, 2], [30, 15, 4, 2], [28, 26, 3, 2]], SALAS = [[0, 1, 4, 5, 7, 8], ROOMS.map((_, i) => i)], GS = [new Uint8Array(G0), G0]; for (const [x, y, w, h] of VALLA) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) GS[0][j * W + i] = 1;
  const muro = (z, x, y) => x < 0 || y < 0 || x >= W || y >= H || GS[z][y * W + x] === 1, tapa = (z, x, y) => x < 0 || y < 0 || x >= W || y >= H || GS[z][y * W + x] !== 0;
  const emit = (s, k, o) => s.ev.push(Object.assign({ k }, o)), rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; }, go = (s, ph) => { s.ph = ph; s.pt = 0; };
  const RD = [[0, -2], [1, 2], [-2, 0], [3, 0], [-1, -2], [2, 2], [-2, 1], [3, -1]];

  /* op: ti segundos para buscar · sd semilla · rl practicar: 1 siempre se esconde el primero, 2 siempre busca · dm demo */
  function make(F, te, rot, op) {
    op = op || {}; const n = F.length, nb = n < 5 ? 1 : 2, s = { f: 0, pt: 0, ph: 'turno', n, nb, z: n < 5 ? 0 : 1, ti: (op.ti || 90) * 60, rl: op.rl | 0, dm: op.dm ? 1 : 0, rg: (op.sd | 0) ^ 0x2c9277b, or: [], rd: 0, rs: 0, p: [], ob: [], sh: [], w: -1, tod: 0, ev: [] };
    let L = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = rnd(s, i + 1), q = L[i]; L[i] = L[j]; L[j] = q; } if (s.rl) L = L.filter(i => i); s.or = L; s.rs = s.rl ? 3 : Math.ceil(n / nb);
    for (let i = 0; i < n; i++) s.p.push({ i, te: te[i] === undefined ? i : te[i], x: 0, y: 0, d: 1, mv: 0, bu: 0, k: 0, hp: 2, in: 0, tu: 0, wt: 0, fs: 0, ws: 0, se: 1, ag: TANQ, cd: 0, an: 0, sc: 0, gr: 0, ha: 0, fo: 0, st: 0, vi: 0, pi: 0 });
    ronda(s); if (s.dm) go(s, 'escon'); return s;
  }
  const buscan = s => s.rl === 2 ? [0].concat(s.nb > 1 ? [s.or[s.rd % s.or.length]] : []) : Array.from({ length: s.nb }, (_, k) => s.rd * s.nb + k).filter(k => s.rl || k < s.n).map(k => s.or[k % s.or.length]);
  function ronda(s) {
    const B = buscan(s); s.sh = []; s.tod = 0; s.ob = siembra(s);
    s.p.forEach((p, i) => { const [a, b] = RD[i % 8]; p.x = C(23 + a); p.y = C(15 + b); p.d = a > 0 ? -1 : 1; p.mv = 0; p.bu = B.includes(i) ? 1 : 0; p.k = rnd(s, COSAS.length); p.hp = 2; p.in = p.tu = p.wt = p.st = p.cd = p.fo = p.ws = 0; p.fs = FORZ - rnd(s, 400); p.se = 1; p.ag = TANQ; p.an = p.d > 0 ? 0 : 128; p.gr = 0; p.vi = 0; });
  }
  /* las cosas sueltas de cada sala: pocas clases y repetidas, para que una más no llame la atención */
  function siembra(s) {
    const L = []; for (const r of SALAS[s.z]) { const [, x, y, w, h] = ROOMS[r], H0 = HAY[r].slice(); while (H0.length > 4) H0.splice(rnd(s, H0.length), 1); const m = 3 + (w * h / 11 | 0); let c = 0; for (let t = 0; t < 160 && c < m; t++) { const a = x + rnd(s, w), b = y + rnd(s, h); if (tapa(s.z, a, b)) continue; const px = a * TU + TU / 4 + rnd(s, TU / 2), py = b * TU + TU / 3 + rnd(s, TU / 2); if (L.some(q => d2(q.x, q.y, px, py) < 74 * U * 74 * U) || (r === 5 && Math.abs(px - Q.MESA[0]) < 3 * TU && Math.abs(py - Q.MESA[1]) < 2.5 * TU)) continue; L.push({ k: H0[rnd(s, H0.length)], x: px, y: py, r, e: 0 }); c++; } } return L;
  }
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => Object.assign({}, p)); c.sh = s.sh.map(b => Object.assign({}, b)); c.ev = []; return c; };
  const hash = s => { let h = 2166136261; const a = v => { h = Math.imul(h ^ (v | 0), 16777619); }; a(s.f); a(s.rg); a(s.pt); a(s.rd); a(s.w); a(s.ob.length); for (let i = 0; i < s.ph.length; i++) a(s.ph.charCodeAt(i)); for (const p of s.p) { a(p.x); a(p.y); a(p.bu); a(p.k); a(p.hp); a(p.sc); a(p.ag); a(p.wt); a(p.se); a(p.st); } for (const b of s.sh) { a(b.x); a(b.y); } return h >>> 0; };
  const ocultos = s => s.p.filter(p => !p.bu);
  function ve(z, x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / (TU / 4)); for (let k = 1; k < n; k++) if (muro(z, Math.floor((x0 + dx * k / n) / TU), Math.floor((y0 + dy * k / n) / TU))) return false; return true; }
  /* qué cosa tiene a mano para copiar */
  const cerca = (s, i) => { const p = s.p[i]; let b = -1, m = COPIA * COPIA; s.ob.forEach((q, k) => { const e = d2(p.x, p.y, q.x, q.y); if (e < m) { m = e; b = k; } }); return b; };
  const libre = (z, x, y) => { const a = Math.floor((x - HX) / TU), b = Math.floor((x + HX) / TU), c = Math.floor((y - HY) / TU), d = Math.floor((y + HY) / TU); return !tapa(z, a, c) && !tapa(z, b, c) && !tapa(z, a, d) && !tapa(z, b, d); };
  function mueve(s, p, v, V) {
    let dx = v & K.R ? 1 : v & K.L ? -1 : 0, dy = v & K.D ? 1 : v & K.U ? -1 : 0; if (dx && v & K.L && v & K.R) dx = 0; p.mv = dx || dy ? 1 : 0; if (!p.mv) return; if (dx && !p.bu) p.d = dx; const D = V * 181 >> 8, k = dx && dy ? D : V, z = s.z; dx *= k; dy *= k;
    if (dx) { if (libre(z, p.x + dx, p.y)) p.x += dx; else if (!dy) { for (const e of [1, -1]) if (libre(z, p.x + dx, p.y + e * TU / 2) && libre(z, p.x, p.y + e * D)) { p.y += e * D; break; } } } if (dy) { if (libre(z, p.x, p.y + dy)) p.y += dy; else if (!dx) { for (const e of [1, -1]) if (libre(z, p.x + e * TU / 2, p.y + dy) && libre(z, p.x + e * D, p.y)) { p.x += e * D; break; } } }
  }
  function esconde(s, p, v, e) {
    if (p.in > 0) p.in--; if (p.wt > 0) p.wt--; mueve(s, p, v, p.tu > 0 ? VT : VE0); if (p.tu > 0) p.tu--;
    if (e & K.FI) { const b = cerca(s, p.i); if (b >= 0 && s.ob[b].k !== p.k) { p.k = s.ob[b].k; emit(s, 'ecopia', { i: p.i, x: p.x, y: p.y }); } }
    if (e & K.SE && p.se) { p.se = 0; s.ob = s.ob.concat({ k: p.k, x: p.x, y: p.y, r: -1, e: p.i + 1 }); emit(s, 'esenu', { i: p.i, x: p.x, y: p.y }); }
    if (s.ph !== 'busca') return; const que = s.ti - s.pt; if (e & K.SI && !p.wt) { p.sc++; p.gr++; silba(s, p, 1); } else if (--p.fs <= 0) silba(s, p, 0); else if (que < APU && p.fs > 8 * 60) p.fs = 8 * 60 - p.i * 25;
    if (++p.vi % 600 === 0) { p.sc++; p.gr++; emit(s, 'epunto', { i: p.i, x: p.x, y: p.y }); }
  }
  function silba(s, p, q) { p.wt = SILB; p.fs = FORZ; p.ws = s.f; emit(s, 'esilba', { i: p.i, x: p.x, y: p.y, q }); }
  function busca(s, p, v) {
    p.an = v >> K.A & 255; p.d = p.an > 64 && p.an < 192 ? -1 : 1; if (p.cd > 0) p.cd--; if (p.ag < TANQ) p.ag++; if (p.st > 0) { p.st--; p.mv = 0; return; } mueve(s, p, v, VB);
    if (v & K.FI && !p.cd) { if (p.ag >= TIRO) { p.ag -= TIRO; p.cd = 13; s.sh.push({ i: p.i, x: p.x + COS[p.an] * 18 * U / 1024 | 0, y: p.y - ALT + (SEN[p.an] * 18 * U / 1024 | 0), a: p.an, l: 28 }); emit(s, 'etira', { i: p.i, x: p.x, y: p.y }); } else if (!(p.pi & K.FI)) { p.cd = 10; emit(s, 'eseco', { i: p.i }); } }
  }
  function chorros(s) {
    s.sh = s.sh.filter(b => {
      b.x += COS[b.a] * 15 * U / 1024 | 0; b.y += SEN[b.a] * 15 * U / 1024 | 0; const T = s.p[b.i];
      for (const q of s.p) if (!q.bu && !q.in && d2(b.x, b.y, q.x, q.y - ALT) < RP * RP) {
        if (--q.hp > 0) { q.in = 45; q.tu = 110; emit(s, 'epega', { i: q.i, a: b.i, x: q.x, y: q.y }); }
        else { const g = T.bu === 1 ? 5 : 2; T.sc += g; T.gr += g; T.ha++; q.bu = 2; q.fo = s.f; q.st = 110; q.ag = TANQ; q.pi = 0; q.mv = 0; emit(s, 'ehalla', { i: q.i, a: b.i, x: q.x, y: q.y, n: g, q: q.k }); } return false;
      }
      for (let k = 0; k < s.ob.length; k++) { const q = s.ob[k]; if (d2(b.x, b.y, q.x, q.y - ALT) < (RP - 4 * U) * (RP - 4 * U)) { T.ag = Math.max(0, T.ag - 130); emit(s, 'epifia', { i: b.i, o: k, x: q.x, y: q.y }); return false; } }
      if (muro(s.z, Math.floor(b.x / TU), Math.floor(b.y / TU)) || --b.l <= 0) { emit(s, 'echas', { x: b.x, y: b.y }); return false; } return true;
    });
  }
  function step(s, I) {
    s.f++; s.pt++; s.ev = [];
    switch (s.ph) {
      case 'turno': if (s.pt === 2) emit(s, 'erol'); for (const p of s.p) p.pi = I[p.i] | 0; if (s.pt >= TURNO) { go(s, 'escon'); emit(s, 'ecuenta'); } break;
      case 'escon': for (const p of s.p) { const v = I[p.i] | 0, e = v & ~p.pi; p.pi = v; if (!p.bu) esconde(s, p, v, e); } if (s.pt > ESC - 330 && (ESC - s.pt) % 60 === 0 && s.pt < ESC) emit(s, 'ecinco', { n: (ESC - s.pt) / 60 }); if (s.pt >= ESC) { go(s, 'busca'); emit(s, 'ebusca'); } break;
      case 'busca': for (const p of s.p) { const v = I[p.i] | 0, e = v & ~p.pi; if (p.bu) busca(s, p, v); else esconde(s, p, v, e); p.pi = v; } chorros(s); if (s.ti - s.pt === APU) emit(s, 'eapura');
        if (!ocultos(s).length || s.pt >= s.ti) { s.tod = ocultos(s).length ? 0 : 1; for (const p of ocultos(s)) { p.sc += 5; p.gr += 5; } s.sh = []; go(s, 'ronda'); emit(s, 'eronda', { n: ocultos(s).length }); } break;
      case 'ronda': for (const p of s.p) { p.pi = I[p.i] | 0; p.mv = 0; } if (s.pt >= RONDA) { if (++s.rd < s.rs) { ronda(s); go(s, 'turno'); } else { let b = s.p[0]; for (const p of s.p) if (p.sc > b.sc || (p.sc === b.sc && p.ha > b.ha)) b = p; s.w = b.i; go(s, 'fin'); emit(s, 'over', { i: b.i, w: b.te }); } } break;
      case 'fin': if (s.pt === 330) emit(s, 'match', { i: s.p[s.w].te }); break;
    }
    return s;
  }
  return { make, step, clone, hash, W, H, U, TU, K, LI, ESC, COSAS, HAY, VALLA, SALAS, GS, TANQ, TIRO, SILB, APU, ALT, RP, muro, tapa, ve, cerca, ocultos, buscan, C, d2 };
})();

/* ===== A ESCONDERSE: LA COMPU =====
   Se esconde al lado de cosas y copia la que tiene más cerca. Buscando recorre las salas, va hacia los silbidos y duda de lo que se mueve. */
Esconder.ai = (() => {
  const E = Esconder, { W, H, U, TU, K, C, d2, GS, SALAS, ve } = E, ROOMS = Traicion.ROOMS, R0 = Math.random, uno = L => L[R0() * L.length | 0], CA = [new Map(), new Map()];
  const LV = [{ oj: .006, fa: .02, ap: 13, oi: 700, hu: .25 }, { oj: .016, fa: .011, ap: 7, oi: 1200, hu: .5 }, { oj: .034, fa: .006, ap: 3, oi: 1900, hu: .8 }];
  function campo(z, x, y) { const M = CA[z], k = y * W + x; let D = M.get(k); if (D) return D; if (M.size > 260) M.clear(); D = new Int16Array(W * H).fill(-1); D[k] = 0; const q = [k], G = GS[z]; for (let a = 0; a < q.length; a++) { const c = q[a]; for (const e of [1, -1, W, -W]) { const n = c + e; if (n >= 0 && n < W * H && D[n] < 0 && !G[n]) { D[n] = D[c] + 1; q.push(n); } } } M.set(k, D); return D; }
  const dir = (x, y) => (Math.abs(x) < 26 ? 0 : x > 0 ? K.R : K.L) | (Math.abs(y) < 26 ? 0 : y > 0 ? K.D : K.U), cas = v => Math.floor(v / TU);
  /* un paso hacia la casilla */
  function camina(s, p, x, y) { const G = GS[s.z], i = cas(p.x), j = cas(p.y), D = campo(s.z, x, y), c = j * W + i; let b = c, m = D[c] < 0 ? 1e9 : D[c]; if (m > 0) for (const [a, e] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = c + a + e * W; if (G[n] || D[n] < 0 || D[n] >= m) continue; if (a && e && (G[c + a] || G[c + e * W])) continue; m = D[n]; b = n; } return dir(C(b % W) - p.x, C(b / W | 0) - p.y); }
  const azar = (s, r) => { const [, x, y, w, h] = ROOMS[r]; for (let k = 0; k < 60; k++) { const a = x + (R0() * w | 0), b = y + (R0() * h | 0); if (!GS[s.z][b * W + a]) return [a, b]; } return [20, 13]; };
  /* un escondite: un lugar cerca de alguna cosa, lejos de los que buscan */
  function guarida(s, p) { let b = null, m = -1e9; const B = s.p.filter(q => q.bu), L = s.ob.filter(q => q.r >= 0); for (let k = 0; k < 12; k++) { const o = uno(L), a = cas(o.x) + (R0() * 3 | 0) - 1, e = cas(o.y) + (R0() * 3 | 0) - 1; if (GS[s.z][e * W + a]) continue; const D = campo(s.z, a, e)[cas(p.y) * W + cas(p.x)]; if (D < 0 || (s.ph === 'escon' && D * TU / 23 > E.ESC - s.pt - 40)) continue; const v = Math.min(...B.map(q => Math.sqrt(d2(q.x, q.y, C(a), C(e))) / TU), 30) + R0() * 14 - (s.ph === 'busca' ? D * .5 : 0); if (v > m) { m = v; b = [a, e]; } } return b || [cas(p.x), cas(p.y)]; }
  const ang = (x, y) => Math.round(Math.atan2(y, x) * 128 / Math.PI) & 255;

  return function (s, i, lv, Q) {
    const p = s.p[i], L = LV[lv === undefined ? 1 : lv]; if (Q.rd !== s.rd || Q.bu !== p.bu) { Q.rd = s.rd; Q.bu = p.bu; Q.g = Q.t = null; Q.w = 10 + R0() * 40 | 0; Q.mo = {}; Q.oi = 0; Q.sa = null; Q.co = 0; Q.sp = 500 + R0() * 1500; Q.an = p.an; }
    if (s.ph !== 'escon' && s.ph !== 'busca') return Q.an << K.A; if (!p.bu) return oculto(s, p, L, Q); if (s.ph !== 'busca' || p.st) return Q.an << K.A; return sabueso(s, p, L, Q);
  };
  function oculto(s, p, L, Q) {
    if (Q.w > 0) { Q.w--; return 0; } const B = s.p.filter(q => q.bu); let c = 1e9; for (const q of B) c = Math.min(c, Math.sqrt(d2(p.x, p.y, q.x, q.y)) / U);
    if (p.tu > 100 && !Q.hu) { Q.hu = 1; Q.g = guarida(s, p); Q.co = 0; } if (!p.tu) Q.hu = 0; if (!Q.g) { Q.g = guarida(s, p); Q.co = 0; }
    const [x, y] = Q.g; if (d2(p.x, p.y, C(x), C(y)) > (30 * U) * (30 * U)) { Q.ti = (Q.ti || 0) + 1; if (Q.ti > 900) { Q.ti = 0; Q.g = null; } return camina(s, p, x, y); } Q.ti = 0;
    if (!Q.co) { Q.co = 1; Q.w = 6; return K.FI; } if (s.ph !== 'busca') return 0;
    if (c < 150 && R0() < .004 * L.hu && B.some(q => ve(s.z, q.x, q.y, p.x, p.y))) { Q.g = guarida(s, p); Q.co = 0; if (p.se && R0() < .6) return K.SE; return 0; }
    if (!p.wt && c > 620 && s.pt > Q.sp) { Q.sp = s.pt + 700 + R0() * 1600; Q.w = 3; return K.SI; } return 0;
  }
  function sabueso(s, p, L, Q) {
    const T = (s.f + p.i * 3) % 8 === 0, nb = s.p.filter(q => q.bu).length;
    /* oye los silbidos, más o menos de dónde vienen */
    for (const q of s.p) if (!q.bu && q.ws === s.f && s.f !== Q.oi && Math.sqrt(d2(p.x, p.y, q.x, q.y)) / U < L.oi) { Q.oi = s.f; const a = cas(q.x) + (R0() * 5 | 0) - 2, b = cas(q.y) + (R0() * 5 | 0) - 2; Q.g = a > 0 && b > 0 && a < W && b < H && !GS[s.z][b * W + a] ? [a, b] : [cas(q.x), cas(q.y)]; Q.ol = 500; } if (Q.ol > 0) Q.ol--;
    if (Q.t && Q.t.o === undefined) { const q = s.p[Q.t.i], v = !q.bu && d2(p.x, p.y, q.x, q.y) < (430 * U) ** 2 && ve(s.z, p.x, p.y, q.x, q.y); if (v) { Q.t.x = q.x; Q.t.y = q.y; Q.t.v = 0; } else if (q.bu || ++Q.t.v > 40) { if (!q.bu) Q.g = [cas(Q.t.x), cas(Q.t.y)]; Q.t = null; } }
    if (T && !Q.t) {
      for (const q of s.p) { if (q.bu) continue; const e = Math.sqrt(d2(p.x, p.y, q.x, q.y)) / U; if (e > 400 || !ve(s.z, p.x, p.y, q.x, q.y)) continue; const pr = q.mv ? .35 : L.oj * 2.6 / (1.2 + nb) * (e < 150 ? 2.4 : e < 260 ? 1.2 : .5) * (Q.ol > 0 ? 2.2 : 1); if (R0() < pr) { Q.t = { i: q.i, x: q.x, y: q.y, v: 0 }; Q.w = 8 + R0() * 14 | 0; break; } }
      if (!Q.t && p.ag > 380) s.ob.forEach((q, k) => { if (Q.t || Q.mo[k]) return; const e = Math.sqrt(d2(p.x, p.y, q.x, q.y)) / U; if (e < 280 && R0() < L.fa * (q.e ? 3 : 1) && ve(s.z, p.x, p.y, q.x, q.y)) { Q.t = { o: k, x: q.x, y: q.y }; Q.w = 8 + R0() * 14 | 0; } });
    }
    let r = 0; if (Q.t) { const x = Q.t.x - p.x, y = Q.t.y - p.y, e = Math.sqrt(x * x + y * y) / U; Q.an = ang(x, y) + ((R0() - .5) * L.ap | 0) & 255; if (Q.w > 0) Q.w--; else if (e < 380 && p.ag >= E.TIRO && !p.cd) { r |= K.FI; if (Q.t.o !== undefined) { Q.mo[Q.t.o] = 1; Q.t = null; } } if (e > 170 && Q.t) r |= camina(s, p, cas(Q.t.x), cas(Q.t.y)); return r | Q.an << K.A; }
    if (Q.w > 0) { Q.w--; return Q.an << K.A; }
    if (!Q.g) { if (!Q.sa || !Q.sa.length) Q.sa = SALAS[s.z].slice().sort(() => R0() - .5); Q.g = azar(s, Q.sa.pop()); Q.ti = 0; } if (campo(s.z, Q.g[0], Q.g[1])[cas(p.y) * W + cas(p.x)] < 0 || ++Q.ti > 1300) { Q.g = null; return Q.an << K.A; }
    if (d2(p.x, p.y, C(Q.g[0]), C(Q.g[1])) < (40 * U) ** 2) { Q.g = null; Q.w = 25 + R0() * 50 | 0; return Q.an << K.A; } const m = camina(s, p, Q.g[0], Q.g[1]); if (m) Q.an = ang(m & K.R ? 1 : m & K.L ? -1 : 0, m & K.D ? 1 : m & K.U ? -1 : 0); return m | Q.an << K.A;
  }
})();
