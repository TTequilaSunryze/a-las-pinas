/* ===== A LA TIMBA: MOTOR (determinista) =====
   Un casino de cuatro pisos, uno por noche. Se camina, uno se arrima a una mesa y apuesta. Fichas de mentira.
   Vaquita: la plata es de todos y cada noche hay que juntar lo que pide el usurero. Perdona una vez, y nunca la última noche.
   Cada uno la suya: gana el que termina con más plata, descontando lo que le fiaron.
   Entre noche y noche hay un kiosco donde se gastan los tickets. Si en una mesa apuestan varios juntos, paga más.
   Solo números enteros y azar propio: da lo mismo en todas las PCs. */
const Timba = (() => {
  const K = { U: 1, D: 2, L: 4, R: 8, OK: 16, VO: 32, FI: 64, CH: 128 }, LI = [2, 3, 4], TI = [60, 75, 90], JU = ['Vaquita', 'Cada uno la suya'];
  const FI = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000], TODO = FI.length, MIN = [10, 20, 50, 100], INI = 200, TOPE = 99999999;
  /* cuánto pide el usurero cada noche, en veces lo que tenían al empezar (por cien) */
  const CUO = { 2: [150, 320], 3: [150, 300, 600], 4: [150, 280, 520, 1000] };
  const PISO = ['La Planta Baja', 'El Entrepiso', 'El Salón Rojo', 'La Terraza VIP'];
  const TB = [[215, 195], [640, 195], [1065, 195], [215, 480], [640, 480], [1065, 480]], TW = 300, TH = 150, SX = [-102, -34, 34, 102], PAS = [32, 427, 853, 1248];
  /* cap: cuántos entran · op: qué se elige · pg: cuánto paga cada opción, por cien · du: cuánto dura */
  const J = [
    { n: 'Tragamonedas', cap: 4, op: [], du: 84, t: 'Dos iguales pagan algo. Tres iguales, mucho.' },
    { n: 'Ruleta', cap: 4, op: ['ROJO', 'NEGRO', 'VERDE'], pg: [240, 240, 1600], du: 165, t: 'Rojo y negro pagan más del doble. El verde, dieciséis veces.' },
    { n: 'Dados', cap: 4, op: ['MENOS', 'SIETE', 'MÁS'], pg: [270, 660, 270], du: 74, t: 'Se tiran dos dados: ¿menos de siete, siete o más?' },
    { n: 'El Cohete', cap: 4, op: [], du: 9999, t: 'Sube y sube. Saltá antes de que explote.' },
    { n: 'Carpinchos', cap: 4, op: ['1', '2', '3', '4', '5'], du: 290, t: 'Elegí uno. El que menos corre es el que más paga.' },
    { n: 'Mayor o Menor', cap: 4, op: ['MAYOR', 'MENOR'], du: 46, t: '¿La carta que viene es más alta o más baja?' },
    { n: 'Veintiuno', cap: 1, op: ['PEDIR', 'PLANTARSE'], du: 540, t: 'Acercate a 21 sin pasarte, y ganale a la banca.' },
    { n: 'El Martillo', cap: 1, op: [], du: 480, t: 'Pegá cuando la aguja pasa por el centro.' }];
  const CP = [30, 24, 20, 16, 10], CPG = [370, 460, 560, 700, 1120], SIM = [0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 5], TRI = [500, 800, 1400, 1400, 3500, 15000], PAR = 150, PG = 66, ESP = 170;
  const IT = [
    { n: 'Trébol', p: 3, t: 'Una de cada cinco que perdés, te la devuelven' },
    { n: 'Estampita', p: 3, t: 'La primera que perdés en cada noche, te la devuelven' },
    { n: 'Anteojos', p: 4, t: 'Ves la carta tapada, y el cohete te avisa antes de explotar' },
    { n: 'Cábala', p: 4, t: 'Todo lo que ganás paga un 10 % más' },
    { n: 'Ficha de oro', p: 2, t: 'Un uso: la próxima que ganes paga el doble' },
    { n: 'Fernet', p: 2, t: 'La próxima noche dura 10 segundos más, para todos' },
    { n: 'Coima', p: 3, t: 'La próxima cuota baja un 10 %' },
    { n: 'Zapatillas', p: -4, t: 'Las empeñás: te dan 4 tickets, pero caminás más lento' }], CHAN = { n: 'Chancleta', p: 2, t: 'Un uso: al que tenés al lado lo atontás y le sacás el 10 %' };
  const item = (s, k) => k === 6 && s.ju ? CHAN : IT[k];
  const DES = ['Ganá tres seguidas', 'Ganá en tres mesas distintas', 'Cobrá una que pague cinco veces o más', 'Jugate TODO y ganá'];
  const emit = (s, k, o) => s.ev.push(Object.assign({ k }, o)), rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; }, go = (s, ph) => { s.ph = ph; s.pt = 0; };

  /* op: ju 0 vaquita, 1 cada uno · nn noches · ti segundos · sd semilla · hu quiénes son personas · tr practicar · dm demo */
  function make(F, te, rot, op) {
    op = op || {}; const n = F.length, s = { f: 0, pt: 0, ph: 'intro', n, ju: op.ju ? 1 : 0, nn: op.nn || 3, no: -1, ti: (op.ti || 75) * 60, tt: 0, tr: op.tr ? 1 : 0, dm: op.dm ? 1 : 0, hu: op.hu | 0, rg: (op.sd | 0) ^ 0x3b9ac9f, m: op.ju ? 0 : INI * n, q: 0, qx: 0, fa: 0, ok: 1, co: 0, fe: 0, de: 0, M: [], p: [], us: 0, w: -1, ev: [] };
    for (let i = 0; i < n; i++) s.p.push({ i, te: te[i], x: 640 + (i * 2 - n + 1) * 62, y: 412, d: i * 2 < n ? 1 : -1, mv: 0, pi: 0, m: op.ju ? INI : 0, db: 0, me: -1, se: 0, ap: 1, op: 0, bt: 0, bo: 0, td: 0, ca: 0, ga: 0, gt: 0, st: 0, tk: 0, it: 0, fo: 0, or: 0, ch: 0, za: 0, es: 0, ra: 0, ju: 0, li: 0, cu: 0, mw: 0, tot: 0, hi: 0, pb: 0 });
    if (s.dm) { noche(s); go(s, 'noche'); } return s;
  }
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => Object.assign({}, p)); c.M = s.M.map(m => Object.assign({}, m, { v: m.v.slice(), h: m.h.slice(), b: m.b.slice(), o: m.o.slice() })); c.ev = []; return c; };
  const hash = s => { let h = 2166136261; const a = v => { h = Math.imul(h ^ (v | 0), 16777619); }; a(s.f); a(s.pt); a(s.rg); a(s.m); a(s.q); a(s.no); a(s.tt); a(s.w); for (let i = 0; i < s.ph.length; i++) a(s.ph.charCodeAt(i)); for (const p of s.p) { a(p.x); a(p.y); a(p.m); a(p.db); a(p.me); a(p.bt); a(p.bo); a(p.ap); a(p.op); a(p.tk); a(p.it); a(p.fo); a(p.ch); a(p.st); a(p.ra); a(p.cu); a(p.li); } for (const m of s.M) { a(m.g); a(m.ph); a(m.t); a(m.x); for (const v of m.v) a(v); for (const v of m.h) a(v); for (const v of m.b) a(v); } return h >>> 0; };

  /* ---------- plata ---------- */
  const plata = (s, p) => s.ju ? p.m : s.m, neto = p => p.m - p.db, minimo = s => MIN[Math.min(3, Math.max(0, s.no))];
  const suma = (s, p, v) => { if (s.ju) p.m = Math.min(TOPE, Math.max(0, p.m + v)); else s.m = Math.min(TOPE, Math.max(0, s.m + v)); };
  /* cuánto vale lo que tiene elegido: TODO es todo lo que hay */
  const monto = (s, p) => { const m = plata(s, p); return p.ap >= TODO ? m : Math.min(m, FI[p.ap]); };
  function sube(s, p, d) { const m = plata(s, p), mi = minimo(s); let k = p.ap; if (d > 0) { if (k >= TODO) return; k++; if (k < TODO && FI[k] >= m) k = TODO; } else { if (k >= TODO) { k = TODO - 1; while (k > 0 && FI[k] >= m) k--; } else k--; if (k < 0 || FI[k] < mi) return; } p.ap = k; emit(s, 'mficha', { i: p.i }); }
  function acomoda(s, p) { const m = plata(s, p), mi = minimo(s); if (p.ap >= TODO) return; while (p.ap < TODO - 1 && FI[p.ap] < mi) p.ap++; while (p.ap > 0 && FI[p.ap] > m && FI[p.ap - 1] >= mi) p.ap--; }
  const paga = (m, k) => m.g === 4 ? CPG[m.o[k]] : m.g === 5 ? (h => h > 0 ? Math.floor(1450 / h) : 0)(k ? m.v[0] - 2 : 14 - m.v[0]) : J[m.g].pg ? J[m.g].pg[k] : 0;

  /* ---------- noches ---------- */
  function noche(s) {
    s.no++; const n = s.n, pi = Math.min(3, s.no); s.tt = s.ti + s.fe * 600; s.fe = 0; s.de = rnd(s, DES.length); s.ok = 1; s.qx = s.co; if (!s.ju) { const C = CUO[s.nn] || CUO[3], b = C[Math.min(s.no, C.length - 1)]; let q = Math.floor(INI * n * b / 100 * (10 - Math.min(4, s.co)) / 10); s.q = Math.ceil(q / 10) * 10; } s.co = 0;
    /* seis mesas distintas; en la planta baja siempre están el tragamonedas y la ruleta */
    const L = [0, 1, 2, 3, 4, 5, 6, 7]; for (let i = 7; i > 0; i--) { const j = rnd(s, i + 1), q = L[i]; L[i] = L[j]; L[j] = q; } let S = L.slice(0, 6); if (n > 4) { S = S.filter(g => J[g].cap > 1); S = S.concat(L.filter(g => !S.includes(g) && J[g].cap > 1), L.filter(g => J[g].cap < 2)).slice(0, 6); } if (!pi) for (const g of [0, 1]) if (!S.includes(g)) { const k = S.findIndex(x => x > 1); S[k] = g; }
    s.M = S.map(g => { const o = [0, 1, 2, 3, 4]; for (let i = 4; i > 0; i--) { const j = rnd(s, i + 1), q = o[i]; o[i] = o[j]; o[j] = q; } const m = { g, ph: 0, t: 0, x: 1000, q: 0, c: 0, v: [], h: [], b: [], o }; if (g === 5) m.v = [2 + rnd(s, 13)]; if (g === 7) m.v = [100, 50, -1]; return m; });
    s.p.forEach((p, i) => { Object.assign(p, { x: 640 + (i * 2 - n + 1) * 62, y: 412, d: i * 2 < n ? 1 : -1, me: -1, bt: 0, ca: 0, op: 0, st: 0, es: 0, ra: 0, ju: 0, li: 0, mw: 0, hi: 0, pb: 0, or: 0, td: 0, gt: 0 }); acomoda(s, p); });
  }
  const sentados = (s, k) => s.p.filter(p => p.me === k), lugar = (s, k) => { const c = J[s.M[k].g].cap, u = sentados(s, k); if (u.length >= c) return -1; if (c === 1) return 0; for (const x of [1, 2, 0, 3]) if (!u.some(q => q.se === x)) return x; return -1; };
  const sx = (m, k, se) => TB[k][0] + (J[m.g].cap === 1 ? 0 : SX[se]);
  /* qué mesa tiene al lado */
  const cerca = p => TB.findIndex(([x, y]) => Math.abs(p.x - x) < TW / 2 + 6 && (p.y < y + 8 && p.y > y - 74 || p.y > y + TH && p.y < y + TH + 34));
  const libre = (x, y) => x >= 30 && x <= 1250 && y >= 150 && y <= 474 && !TB.some(([a, b]) => Math.abs(x - a) < TW / 2 + 12 && y > b - 5 && y < b + TH + 4);

  /* cobra o pierde. mu: cuánto paga, por cien (0: perdió, 100: se la devuelven) */
  function resuelve(s, p, mu, k) {
    const m = s.M[k], b = p.bt; let v = Math.floor(b * mu / 100), dev = 0; if (!b) return; p.gt = 110; p.bt = 0;
    if (mu > 100) { let g = v - b; const ju = Math.min(3, Math.max(0, m.c - 1)); g += Math.floor(g * ju / 10); if (p.it & 8) g += Math.floor(g / 10); if (p.or) g *= 2; v = b + g; p.ga = g; p.tot += g; p.pb = Math.max(p.pb, g); suma(s, p, v); p.ra++; p.ju |= 1 << m.g; emit(s, 'mgana', { i: p.i, n: g, x: mu, m: k, o: p.or, t: p.td }); if (!p.hi && (s.de === 0 ? p.ra >= 3 : s.de === 1 ? [0, 1, 2, 3, 4, 5, 6, 7].filter(q => p.ju >> q & 1).length >= 3 : s.de === 2 ? mu >= 500 : p.td)) { p.hi = 1; p.tk += 2; emit(s, 'mdesa', { i: p.i }); } }
    else if (mu === 100) { suma(s, p, b); p.ga = 0; emit(s, 'mempata', { i: p.i, m: k }); }
    else { if (p.it & 2 && !p.es) { p.es = 1; dev = 2; } else if (p.it & 1 && rnd(s, 5) === 0) dev = 1; if (dev) { suma(s, p, b); p.ga = 0; emit(s, 'mzafa', { i: p.i, n: dev }); } else { p.ga = -b; p.tot -= b; emit(s, 'mpierde', { i: p.i, n: b, m: k, t: p.td }); } p.ra = 0; }
    p.or = 0; p.td = 0; p.ca = 0;
  }
  const val = L => { let t = 0, a = 0; for (const k of L) { const r = (k >> 2) + 2; if (r === 14) { a++; t += 11; } else t += Math.min(10, r); } while (t > 21 && a) { t -= 10; a--; } return t; };
  const aguja = m => { const q = m.v[0], f = m.t % q, u = f * 2 < q ? f : q - f; return Math.floor(u * 200 / q); };

  /* arranca la mano: acá se sortea todo, y lo que sigue es mostrarlo */
  function arranca(s, k) {
    const m = s.M[k]; m.ph = 1; m.t = 0; m.q = 0; m.c = sentados(s, k).filter(p => p.bt).length; const p = sentados(s, k).find(q => q.bt);
    if (m.g === 0) m.v = [SIM[rnd(s, 18)], SIM[rnd(s, 18)], SIM[rnd(s, 18)]]; else if (m.g === 1) m.v = [rnd(s, 15)]; else if (m.g === 2) m.v = [1 + rnd(s, 6), 1 + rnd(s, 6)];
    else if (m.g === 3) { const u = 1 + rnd(s, 1000); m.v = [u > 940 ? 100 : Math.min(5000, Math.floor(112000 / u))]; m.x = 1000; }
    else if (m.g === 4) { let u = rnd(s, 100), w = 0; while (u >= CP[w]) u -= CP[w++]; m.v = [m.o.indexOf(w), rnd(s, 9999)]; }
    else if (m.g === 5) m.v = [m.v[0], 2 + rnd(s, 13), rnd(s, 4)];
    else if (m.g === 6) { const c = () => rnd(s, 52); m.h = [c(), c()]; m.b = [c(), c()]; p.op = 0; if (val(m.h) === 21) m.q = 2; }
    else if (m.g === 7) m.v = [Math.max(44, 104 - p.mw * 12), 25 + rnd(s, 51), -1];
    emit(s, 'mgira', { m: k, g: m.g, n: m.c });
  }
  function cierra(s, k) { const m = s.M[k]; m.ph = 2; m.t = 0; emit(s, 'mfin', { m: k, g: m.g }); }
  function mesa(s, k) {
    const m = s.M[k], U = sentados(s, k), A = U.filter(p => p.bt), D = J[m.g].du; m.t++;
    if (m.ph === 0) { if (!A.length) { m.t = 0; return; } if (m.t >= (A.length === U.length || s.ph === 'cierre' ? 34 : ESP)) arranca(s, k); return; }
    if (m.ph === 2) { if (m.t >= PG) { m.ph = 0; m.t = 0; m.h = []; m.b = []; if (m.g === 5) m.v = [m.v[1]]; m.x = 1000; } return; }
    if (m.g === 3) {
      const x = m.x + (m.x * 6 >> 10); m.x = x; if (x >= m.v[0] * 10) { m.x = m.v[0] * 10; for (const p of A) resuelve(s, p, 0, k); emit(s, 'mexplota', { m: k }); cierra(s, k); } else if (!A.length) cierra(s, k); return;
    }
    if (m.g === 6) {
      const p = A[0]; if (!p) { cierra(s, k); return; } if (m.q === 2) { if (m.t >= 40) { resuelve(s, p, val(m.b) === 21 ? 100 : 260, k); m.q = 3; cierra(s, k); } return; }
      if (!m.q) { if (val(m.h) > 21) { resuelve(s, p, 0, k); m.q = 3; cierra(s, k); } else if (m.t >= D || val(m.h) === 21) { m.q = 1; m.t = 0; } return; }
      if (m.t % 30 === 0) { const a = val(m.h), b = val(m.b); if (b < 17) { m.b.push(rnd(s, 52)); emit(s, 'mcarta', { m: k }); } else { resuelve(s, p, b > 21 || a > b ? 220 : a === b ? 100 : 0, k); m.q = 3; cierra(s, k); } } return;
    }
    if (m.g === 7) { const p = A[0]; if (!p) { cierra(s, k); return; } if (m.v[2] >= 0 || m.t >= D) { const d = m.v[2] < 0 ? 99 : Math.abs(m.v[2] - m.v[1]), mu = d <= 4 ? 250 : d <= 11 ? 150 : d <= 20 ? 100 : 0; if (mu > 100) p.mw++; m.q = mu; resuelve(s, p, mu, k); cierra(s, k); } return; }
    if (m.t < D) return;
    const v = m.v; for (const p of A) { let mu = 0; const o = p.bo; if (m.g === 0) mu = v[0] === v[1] && v[1] === v[2] ? TRI[v[0]] : v[0] === v[1] || v[1] === v[2] || v[0] === v[2] ? PAR : 0; else if (m.g === 1) mu = (v[0] ? v[0] & 1 ? 0 : 1 : 2) === o ? paga(m, o) : 0; else if (m.g === 2) { const t = v[0] + v[1]; mu = (t < 7 ? 0 : t === 7 ? 1 : 2) === o ? paga(m, o) : 0; } else if (m.g === 4) mu = v[0] === o ? paga(m, o) : 0; else if (m.g === 5) mu = (o ? v[1] < v[0] : v[1] > v[0]) ? paga(m, o) : 0; resuelve(s, p, mu, k); } cierra(s, k);
  }

  /* ---------- cada uno ---------- */
  function levanta(s, p) { const y = TB[p.me][1]; p.y = y - 14; p.me = -1; }
  function juega(s, p, v, e) {
    if (p.gt > 0) p.gt--; if (p.st > 0) { p.st--; p.mv = 0; return; } const abierto = s.ph === 'noche';
    if (e & K.FI && p.fo > 0 && !p.or) { p.fo--; p.or = 1; emit(s, 'moro', { i: p.i }); }
    if (p.me >= 0) {
      const k = p.me, m = s.M[k], g = J[m.g], no = g.op.length; p.mv = 0;
      if (p.bt) {
        if (m.ph !== 1) { if (e & K.VO && !m.ph && s.ph === 'noche') { suma(s, p, p.bt); p.bt = 0; p.td = 0; emit(s, 'mficha', { i: p.i }); } return; }
        if (m.g === 3 && e & K.OK && m.t > 6) { const x = Math.floor(m.x / 10); p.ca = x; emit(s, 'msalta', { i: p.i, x }); resuelve(s, p, Math.max(101, x), k); }
        else if (m.g === 6 && !m.q) { if (e & (K.L | K.R)) { p.op ^= 1; emit(s, 'mficha', { i: p.i }); } if (e & K.OK && m.t > 14) { if (p.op) { m.q = 1; m.t = 0; } else { m.h.push(rnd(s, 52)); m.t = 15; emit(s, 'mcarta', { m: k }); } } }
        else if (m.g === 7 && e & K.OK && m.v[2] < 0 && m.t > 8) { m.v[2] = aguja(m); emit(s, 'mpega', { i: p.i, m: k }); } return;
      }
      if (e & K.VO || !abierto) { levanta(s, p); emit(s, 'mpara', { i: p.i }); return; }
      if (e & K.U) sube(s, p, 1); else if (e & K.D) sube(s, p, -1);
      if (no && m.g !== 6 && e & (K.L | K.R)) { p.op = (p.op + (e & K.R ? 1 : no - 1)) % no; emit(s, 'mficha', { i: p.i }); }
      if (e & K.OK && !m.ph) { acomoda(s, p); const a = monto(s, p); if (a < 1 || (m.g === 5 && !paga(m, p.op))) { emit(s, 'mno', { i: p.i }); return; } p.td = a >= plata(s, p) ? 1 : 0; suma(s, p, -a); p.bt = a; p.bo = m.g === 6 ? 0 : p.op; p.ca = 0; p.gt = 0; if (sentados(s, k).filter(q => q.bt).length === 1) m.t = 0; emit(s, 'mapuesta', { i: p.i, n: a, m: k, t: p.td }); }
      return;
    }
    if (e & K.CH && p.ch > 0 && s.ju) { let b = null, d = 116 * 116; for (const q of s.p) { const w = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y); if (q !== p && !q.st && w < d) { d = w; b = q; } } if (b) { p.ch--; const n = Math.floor(b.m / 10); b.m -= n; p.m = Math.min(TOPE, p.m + n); b.st = 130; if (b.me >= 0 && !b.bt) levanta(s, b); p.d = b.x >= p.x ? 1 : -1; emit(s, 'mchan', { i: b.i, a: p.i, n }); } else emit(s, 'mno', { i: p.i }); }
    if (e & K.OK && abierto) { const k = cerca(p), l = k < 0 ? -1 : lugar(s, k); if (l >= 0) { p.me = k; p.se = l; p.op = 0; p.x = sx(s.M[k], k, l); p.y = TB[k][1] - 4; p.mv = 0; acomoda(s, p); emit(s, 'msienta', { i: p.i, m: k }); return; } if (k >= 0) emit(s, 'mno', { i: p.i }); }
    let dx = v & K.R ? 1 : v & K.L ? -1 : 0, dy = v & K.D ? 1 : v & K.U ? -1 : 0; p.mv = dx || dy ? 1 : 0; if (!p.mv) return; if (dx) p.d = dx; const V = p.za ? dx && dy ? 3 : 4 : dx && dy ? 4 : 6; dx *= V; dy *= V;
    if (dx && libre(p.x + dx, p.y)) p.x += dx; if (dy && libre(p.x, p.y + dy)) p.y += dy;
  }
  /* el que se quedó sin nada: el usurero fía, y se cobra */
  function fia(s) {
    const mi = minimo(s); if (s.ju) { for (const p of s.p) if (p.m < mi && !p.bt && !p.gt) { p.m += mi * 8; p.db += mi * 12; emit(s, 'mfiado', { i: p.i, n: mi * 8 }); } }
    else if (s.m < mi && !s.p.some(p => p.bt || p.gt)) { const v = mi * 5 * s.n; s.m += v; s.q += v; emit(s, 'mfiado', { i: -1, n: v }); }
  }
  const orden = s => s.p.slice().sort((a, b) => (s.ju ? neto(b) - neto(a) : b.tot - a.tot) || b.tot - a.tot || a.i - b.i);
  function kiosco(s, p, e) {
    if (p.li) { if (e & K.VO) { p.li = 0; emit(s, 'mficha', { i: p.i }); } return; } let c = p.cu; if (e & K.L) c = c === 8 ? 8 : (c & 4) | (c + 3 & 3); if (e & K.R) c = c === 8 ? 8 : (c & 4) | (c + 1 & 3); if (e & K.D) c = c < 4 ? c + 4 : 8; if (e & K.U) c = c === 8 ? 5 : c > 3 ? c - 4 : c; if (c !== p.cu) { p.cu = c; emit(s, 'mficha', { i: p.i }); }
    if (!(e & K.OK)) return; if (c === 8) { p.li = 1; emit(s, 'mlisto', { i: p.i }); return; } if (!puede(s, p, c)) { emit(s, 'mno', { i: p.i }); return; }
    p.tk -= item(s, c).p; if (c < 4) p.it |= 1 << c; else if (c === 4) p.fo++; else if (c === 5) s.fe++; else if (c === 6) { if (s.ju) p.ch++; else s.co++; } else p.za = 1; emit(s, 'mcompra', { i: p.i, n: c });
  }
  const tiene = (s, p, c) => c < 4 ? p.it >> c & 1 : c === 4 ? p.fo : c === 5 ? s.fe : c === 6 ? s.ju ? p.ch : s.co : p.za, puede = (s, p, c) => p.tk >= item(s, c).p && tiene(s, p, c) < (c < 4 || c === 7 ? 1 : 3);

  function step(s, I) {
    s.f++; s.pt++; s.ev = []; const H = s.hu ? s.p.filter(p => s.hu >> p.i & 1) : s.p;
    const E = s.p.map(p => { const v = I[p.i] | 0, e = v & ~p.pi; p.pi = v; return [v, e]; });
    switch (s.ph) {
      case 'intro': if (s.pt >= 90) { noche(s); go(s, 'piso'); emit(s, 'mnoche', { n: s.no }); } break;
      case 'piso': if (s.pt >= 260 || s.pt > 70 && H.length && H.every(p => p.li)) { for (const p of s.p) p.li = 0; go(s, 'noche'); emit(s, 'mabre'); } else for (const p of s.p) if (E[p.i][1] & K.OK && s.pt > 30) p.li = 1; break;
      case 'noche': case 'cierre': {
        for (const p of s.p) juega(s, p, E[p.i][0], E[p.i][1]); s.M.forEach((_, k) => mesa(s, k));
        if (s.ph === 'noche') { fia(s); const q = s.tt - s.pt; if (q > 0 && q <= 600 && q % 60 === 0) emit(s, 'mtic', { n: q / 60 }); if (q === 1200) emit(s, 'mapura'); if (q <= 0) { go(s, 'cierre'); emit(s, 'mcierra'); } }
        else if (!s.p.some(p => p.bt) && s.pt > 50 && !s.M.some(m => m.ph === 1)) cuenta(s); break;
      }
      case 'cuenta': if (s.pt >= 330) { if (!s.ok || (s.no >= s.nn - 1 && !s.tr)) fin(s); else { for (const p of s.p) { p.li = 0; p.cu = 0; } go(s, 'tienda'); emit(s, 'mtienda'); } } break;
      case 'tienda': for (const p of s.p) kiosco(s, p, E[p.i][1]); if (s.pt >= 1500 || s.pt > 60 && H.every(p => p.li)) { noche(s); go(s, 'piso'); emit(s, 'mnoche', { n: s.no }); } break;
      case 'fin': if (s.pt === 330) emit(s, 'match', { i: s.w }); break;
    }
    return s;
  }
  function cuenta(s) {
    for (const p of s.p) if (p.me >= 0) levanta(s, p); const u = s.no >= s.nn - 1; let bien = 1; if (!s.ju) { bien = s.m >= s.q ? 1 : 0; if (!bien && !s.tr) { if (s.fa || u) s.ok = 0; s.fa++; } }
    const O = orden(s), r = O[O.length - 1]; for (const p of s.p) p.tk += (bien ? 3 : 1) + (s.ju && p === r ? 2 : 0); go(s, 'cuenta'); emit(s, 'mcuenta', { n: bien, u: u ? 1 : 0 });
  }
  /* w: en la vaquita, 0 si le ganaron al usurero y -1 si no; si no, el que tiene más */
  function fin(s) { s.w = s.ju ? orden(s)[0].te : s.ok ? 0 : -1; go(s, 'fin'); emit(s, 'over', { w: s.w, i: s.ju ? orden(s)[0].i : -1 }); }

  /* ---------- la compu ---------- er: cuánto le pifia al martillo · va: qué tan zarpada apuesta · la: cuánto espera entre una cosa y otra */
  const LV = [{ er: 13, va: 14, la: 44, tn: 15 }, { er: 8, va: 20, la: 24, tn: 16 }, { er: 4, va: 26, la: 13, tn: 17 }], R = Math.random;
  const hacia = (p, x, y) => {
    const a = p.y <= 194 ? 0 : p.y >= 350 ? 1 : -1, b = y <= 200 ? 0 : 1, go = (dx, dy) => (Math.abs(dx) < 7 ? 0 : dx > 0 ? K.R : K.L) | (Math.abs(dy) < 7 ? 0 : dy > 0 ? K.D : K.U); if (a === b) return go(x - p.x, Math.abs(x - p.x) < 60 ? y - p.y : 0);
    let c = PAS[0], m = 1e9; for (const q of PAS) { const d = Math.abs(q - p.x) + Math.abs(q - x); if (d < m) { m = d; c = q; } } if (a < 0) for (const q of PAS) if (Math.abs(q - p.x) < 60) c = q; return Math.abs(c - p.x) > 8 ? go(c - p.x, 0) : go(0, y - p.y);
  };
  function ai(s, i, lv, Q) {
    const p = s.p[i], C = LV[lv === undefined ? 1 : lv]; if (Q.no !== s.no || Q.ph !== s.ph) { Q.no = s.no; Q.ph = s.ph; Q.w = 10 + R() * 50 | 0; Q.k = -1; Q.n = 0; Q.pl = null; Q.at = 0; }
    if (s.ph === 'tienda') { if (p.li || --Q.w > 0) return 0; if (Q.w & 1) return 0; if (!Q.pl) { const L = [0, 1, 2, 3, 4, 5, 6].filter(c => puede(s, p, c)); if (!p.za && p.tk < 3 && R() < .25) L.push(7); Q.pl = [L.length && R() < .85 ? L[R() * L.length | 0] : 8]; Q.w = 24; return 0; } const c = Q.pl[0]; if (p.cu === c) { Q.pl = null; Q.w = 20 + R() * 30 | 0; return K.OK; } Q.w = 8; return c === 8 ? K.D : p.cu === 8 ? K.U : (c & 4) !== (p.cu & 4) ? c & 4 ? K.D : K.U : K.R; }
    if (s.ph !== 'noche' && s.ph !== 'cierre' || p.st) return 0; if (p.fo > 0 && !p.or && p.bt && R() < .02) return K.FI;
    if (p.me >= 0) {
      const m = s.M[p.me]; if (p.bt) {
        if (m.ph !== 1) return 0; if (m.g === 3) { if (Q.rt !== p.bt + s.f - m.t) { Q.rt = p.bt + s.f - m.t; Q.x = 1150 + Math.floor(R() * R() * 3600); } return m.x >= Q.x || (p.it & 4 && m.v[0] * 10 < m.x * 1.16) ? (s.f & 1 ? K.OK : 0) : 0; }
        if (m.g === 6 && !m.q) { if (m.t < 16 + C.la || s.f % 8) return 0; const a = val(m.h), b = Math.min(10, (m.b[0] >> 2) + 2), pl = a >= C.tn || (a >= 13 && b < 7 && lv) ? 1 : 0; return p.op === pl ? K.OK : K.R; }
        if (m.g === 7 && m.v[2] < 0) { if (Q.mt !== m.v[1] + p.bt) { Q.mt = m.v[1] + p.bt; Q.er = (R() - .5) * 2 * C.er; Q.es = 30 + R() * 90; } return m.t > Q.es && Math.abs(aguja(m) - m.v[1] - Q.er) < 4 ? K.OK : 0; } return 0;
      }
      if (s.ph !== 'noche' || --Q.w > 0) return 0; if (m.ph) return 0; if (!Q.pl) {
        if (--Q.n < 0) { Q.w = 12; Q.k = -1; return K.VO; } const T = plata(s, p), q = s.tt - s.pt, falta = !s.ju && T < s.q; let a = T * (.03 + R() * C.va / 100) * (s.ju ? 1.5 : 1.7 / Math.sqrt(s.n)); if (falta && q < 900) a = R() < .3 ? T : Math.max(a, (s.q - T) * .6); else if (!s.ju && !falta) a *= .35; if (s.ju && q < 700 && orden(s)[0] !== p && R() < .4) a = T;
        let b = TODO; if (a < T * .95) { b = 0; while (b < TODO - 1 && FI[b + 1] <= a) b++; while (FI[b] < minimo(s)) b++; } const no = J[m.g].op.length; let o = no ? R() * no | 0 : 0; if (m.g === 1 && o === 2 && R() < .6) o = 0; if (m.g === 5) o = m.v[0] > 8 ? 1 : 0; Q.pl = [b, o]; Q.w = C.la * (.4 + R()); return 0;
      }
      if (s.f % 5) return 0; const [b, o] = Q.pl; if (m.g !== 6 && p.op !== o) return K.R; if (p.ap !== b && Q.at++ < 16) { const u = p.ap; return u < b ? K.U : K.D; } Q.at = 0; Q.pl = null; Q.w = C.la * (.6 + R()); return K.OK;
    }
    if (p.ch > 0 && s.ju && R() < .02 && s.p.some(q => q !== p && !q.st && Math.hypot(q.x - p.x, q.y - p.y) < 105)) return K.CH; if (s.ph !== 'noche' || --Q.w > 0) return 0;
    if (Q.k < 0) { const L = s.M.map((m, k) => k).filter(k => lugar(s, k) >= 0); if (!L.length) { Q.w = 40; return 0; } const ac = L.filter(k => sentados(s, k).length); Q.k = ac.length && R() < .5 ? ac[R() * ac.length | 0] : L[R() * L.length | 0]; Q.n = 2 + R() * 4 | 0; Q.x = TB[Q.k][0] + (R() - .5) * 200 | 0; Q.at = 0; }
    if (lugar(s, Q.k) < 0 || ++Q.at > 700) { Q.k = -1; Q.w = 10; return 0; } if (cerca(p) === Q.k) { Q.w = 14; Q.at = 0; return K.OK; } return hacia(p, Q.x, TB[Q.k][1] - 14);
  }
  return { make, step, clone, hash, ai, K, LI, TI, JU, FI, TODO, J, IT, DES, PISO, TB, TW, TH, SX, SN: ESP, PG, CPG, TRI, PAR, INI, item, tiene, puede, plata, neto, monto, minimo, paga, cerca, lugar, sentados, sx, val, aguja, orden };
})();
