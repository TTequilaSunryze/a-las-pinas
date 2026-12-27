/* ===== A PURO VERSO: MOTOR (determinista) =====
   Póker de dos cartas en la mano y cinco en la mesa. No se apuestan fichas: se apuestan piñas.
   Todos arrancan la mano con una piña puesta y se puede subir hasta seis. El que gana la mano zafa; los demás (también los que se fueron)
   abren una de las seis puertas de la caja, que tiene tantas piñas como habían puesto. Si te toca una, perdés una vida. Gana el último sentado.
   Trampas: en cada mano a cada uno le toca una, en secreto. La puede hacer de verdad o amagar, y los demás ven lo mismo: que anda en algo raro.
   Durante cuatro segundos cualquiera lo puede denunciar. Si era cierto, queda afuera de la mano con dos piñas más y el que lo vio se saca una; si amagaba, el que denunció se come una.
   Cada tres manos toca una mano especial: una carta a la vista, más piñas, doble trampa o gana la peor.
   Solo números enteros y azar propio: da lo mismo en todas las PCs.
   Cartas: 0 a 51. Número = (c >> 2) + 2 (11 J, 12 Q, 13 K, 14 A) · palo = c & 3 (0 pica, 1 corazón, 2 trébol, 3 diamante).
   Botones: 4 bits de elección directa (mouse o dedo; con denunciar, a quién), izquierda, derecha, aceptar, mirar, 2 bits de cara, hacer trampa, amagar y denunciar. */
const Verso = (() => {
  const L = 16, R = 32, OK = 64, M = 128, CARA = 8, TRA = 1024, FIN = 2048, DEN = 4096, TOPE = 6, LI = [1, 2, 3], TT = 1500, TP = 600, SN = 240;
  /* n: nombre · t: qué hace · y: qué quedó después de hacerla ({n} es el de al lado) */
  const TR = [null,
    { n: 'Carta en la manga', t: 'Cambiás tu peor carta por una de las mejores', y: 'Listo: mirá la carta nueva' },
    { n: 'Espejito', t: 'Le ves una carta a cada rival', y: 'Mirá las cartas de los demás' },
    { n: 'Relojear el mazo', t: 'Ves las cartas que faltan salir', y: 'Ya viste lo que va a salir' },
    { n: 'Cambiazo', t: 'Cambiás tu peor carta por una de {n}', y: 'Le cambiaste una carta a {n}' },
    { n: 'Mano en la caja', t: 'Sacás dos piñas de tus puertas', y: 'Sacaste dos piñas de tus puertas' },
    { n: 'Pasamanos', t: 'Le pasás dos piñas tuyas a {n}', y: 'Le pasaste dos piñas a {n}' }];
  const ESP = [null, { n: 'CARTAS AL FRENTE', t: 'Todos juegan con una carta a la vista' }, { n: 'MANO PICANTE', t: 'Se arranca con una piña más' }, { n: 'VALE TODO', t: 'Dos trampas para cada uno' }, { n: 'AL REVÉS', t: 'Gana la peor mano de la mesa' }];
  /* elección de cada turno: 1 me voy · 2 paso o igualo · 3 a 7 subo a 2, 3, 4, 5 o 6 */
  const FR = [[], ['Tengo un juegazo.', 'Con esta los mato.', 'Paguen para ver.', 'Vengan, vengan.', 'Ya está, gané.'], ['Uy, qué cartas feas…', 'No tengo nada.', 'Otra mano horrible.', 'Me quiero ir a casa.', '¿Quién repartió esto?'], ['Eso es puro verso.', 'Te tiembla la mano.', '¿Jugás o te dormiste?', 'Dale, animate.', 'Mentiroso.']];
  const emit = (s, k, o) => s.ev.push(Object.assign({ k }, o)), rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; };

  /* ---------- cuánto vale una mano (de 2 a 7 cartas): más alto gana ---------- */
  const esc = m => { for (let h = 14; h > 5; h--) if (((m >> (h - 4)) & 31) === 31) return h; return (m & 0x403c) === 0x403c ? 5 : 0; };
  const pack = (k, a) => { let v = k; for (let i = 0; i < 5; i++) v = v * 16 + (a[i] || 0); return v; };
  function vale(C) {
    const n = new Array(15).fill(0), q = [0, 0, 0, 0], ms = [0, 0, 0, 0]; let m = 0; for (const c of C) { const r = (c >> 2) + 2, p = c & 3; n[r]++; q[p]++; ms[p] |= 1 << r; m |= 1 << r; }
    const f = q.findIndex(k => k > 4), top = (mm, no, k) => { const a = []; for (let r = 14; r > 1 && a.length < k; r--) if (mm >> r & 1 && !no.includes(r)) a.push(r); return a; };
    if (f >= 0) { const e = esc(ms[f]); if (e) return pack(8, [e]); } let p4 = 0, t = [], d = []; for (let r = 14; r > 1; r--) if (n[r] === 4) p4 = p4 || r; else if (n[r] === 3) t.push(r); else if (n[r] === 2) d.push(r);
    if (p4) return pack(7, [p4, ...top(m, [p4], 1)]); if (t.length && (t.length > 1 || d.length)) return pack(6, [t[0], Math.max(t[1] || 0, d[0] || 0)]); if (f >= 0) return pack(5, top(ms[f], [], 5)); const e = esc(m); if (e) return pack(4, [e]);
    if (t.length) return pack(3, [t[0], ...top(m, [t[0]], 2)]); if (d.length > 1) return pack(2, [d[0], d[1], ...top(m, [d[0], d[1]], 1)]); if (d.length) return pack(1, [d[0], ...top(m, [d[0]], 3)]); return pack(0, top(m, [], 5));
  }
  const tipo = v => Math.floor(v / 1048576), UNO = ['', '', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'jota', 'reina', 'rey', 'as'], VAR = ['', '', 'doses', 'treses', 'cuatros', 'cincos', 'seises', 'sietes', 'ochos', 'nueves', 'dieces', 'jotas', 'reinas', 'reyes', 'ases'];
  const MANOS = ['Carta alta', 'Par', 'Doble par', 'Pierna', 'Escalera', 'Color', 'Full', 'Póker', 'Escalera de color'];
  const nombre = v => { const k = tipo(v), a = (v >> 16) & 15, b = (v >> 12) & 15, al = a === 12 || a === 11 ? 'a la ' : 'al '; return [`Carta alta: ${UNO[a]}`, `Par de ${VAR[a]}`, `Doble par: ${VAR[a]} y ${VAR[b]}`, `Pierna de ${VAR[a]}`, `Escalera ${al}${UNO[a]}`, 'Color', `Full de ${VAR[a]} y ${VAR[b]}`, `Póker de ${VAR[a]}`, a === 14 ? 'Escalera real' : 'Escalera de color'][k]; };
  /* las cinco cartas que forman la mejor mano */
  function mejores(C) { if (C.length < 6) return C.slice(); const v = vale(C), n = C.length; for (let a = 0; a < n; a++) for (let b = n > 6 ? a + 1 : a; b < n; b++) { const q = C.filter((_, i) => i !== a && i !== b); if (q.length === 5 && vale(q) === v) return q; } return C.slice(0, 5); }

  /* op: li vidas · sd semilla · tr práctica (no se pierden vidas) · hu qué lugares son personas (un bit cada uno) · dm demo */
  function make(F, te, rot, op) {
    op = op || {}; const n = F.length, hu = op.hu | 0, s = { f: 0, pt: 0, ph: 'intro', n, tr: op.tr ? 1 : 0, dm: op.dm ? 1 : 0, li: op.li || 3, hu, nt: op.tr || !(hu & (hu - 1)) ? 1 : 0, rg: (op.sd | 0) ^ 0x2f6e2b1, hn: 0, mo: 0, ba: 1, dl: (rot | 0) % n, tu: -1, tt: 0, cur: 1, st: 0, nb: 0, bd: [], ff: [], gn: [], q: [], qi: 0, fa: 0, w: -1, p: [], ev: [] };
    for (let i = 0; i < n; i++) s.p.push({ i, te: te[i], hp: s.li, c: [], pu: 0, ido: 0, ac: 0, sel: 2, pi: 0, mi: 0, sh: 0, out: 0, pl: 0, la: 0, lt: 0, ca: 0, ct: 0, cf: 0, bx: 0, pk: 0, res: 0, mj: 0, rb: 0, tk: 0, us: 0, sn: 0, sr: 0, sk: 0, sj: -1, su: 0, h: [], ag: 0, fa: 0, de: 0, mu: 0, oc: 0, ov: 0, es: 0, vj: 0 });
    return s;
  }
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => Object.assign({}, p, { c: p.c.slice(), h: p.h.slice() })); c.bd = s.bd.slice(); c.ff = s.ff.slice(); c.gn = s.gn.slice(); c.q = s.q.slice(); c.ev = []; return c; };
  const hash = s => { let h = 2166136261; const a = v => { h = Math.imul(h ^ (v | 0), 16777619); }; a(s.f); a(s.rg); a(s.pt); a(s.hn); a(s.tu); a(s.cur); a(s.st); a(s.nb); a(s.qi); a(s.tt); for (let i = 0; i < s.ph.length; i++) a(s.ph.charCodeAt(i)); for (const p of s.p) { a(p.hp); a(p.pu); a(p.ido); a(p.ac); a(p.sel); a(p.out); a(p.pk); a(p.bx); a(p.tk); a(p.us); a(p.sn); a(p.sr); a(p.ag); a(p.de); a(p.mu); a(p.oc); a(p.ov); for (const c of p.c) a(c); } for (const c of s.bd) a(c); return h >>> 0; };
  const vivos = s => s.p.filter(p => !p.out), juegan = s => s.p.filter(p => !p.out && !p.ido), sig = (s, i, f) => { for (let k = 1; k <= s.n; k++) { const p = s.p[(i + k) % s.n]; if (f(p)) return p.i; } return -1; };
  const go = (s, ph) => { s.ph = ph; s.pt = 0; };
  /* qué puede hacer el que tiene el turno */
  const total = p => Math.max(0, Math.min(TOPE, p.pu + p.mu + p.oc + p.ov)); // cuántas puertas malas le tocan: las que puso, las multas y las trampas
  const lado = (s, i) => sig(s, i, q => q.i !== i && !q.out && !q.ido), gana1 = (s, a, b) => s.mo === 4 ? a < b : a > b;
  const puede = (s, i, k) => k === 1 ? s.p[i].pu < s.cur : k === 2 ? true : k > 2 && k < 8 && k - 1 > s.cur;

  function reparte(s) {
    s.hn++; const b0 = Math.min(3, 1 + ((s.hn - 1) / 4 | 0)); if (b0 > s.ba) emit(s, 'vsube', { n: b0 }); s.ba = b0; s.mo = s.hn % 3 ? 0 : 1 + rnd(s, 4); if (s.mo) emit(s, 'vmano', { n: s.mo }); const ba = b0 + (s.mo === 2 ? 1 : 0); s.cur = ba; s.st = 0; s.nb = 0; s.ff = []; s.gn = []; s.q = []; s.qi = 0; s.tu = -1;
    s.dl = sig(s, s.dl, p => !p.out); const D = Array.from({ length: 52 }, (_, i) => i); for (let i = 51; i > 0; i--) { const j = rnd(s, i + 1), q = D[i]; D[i] = D[j]; D[j] = q; }
    for (const p of s.p) { Object.assign(p, { c: [], pu: 0, ido: 0, ac: 0, sh: 0, la: 0, ca: 0, bx: 0, pk: 0, res: 0, mj: 0, rb: 0, tk: 0, us: 0, sn: 0, sr: 0, sk: 0, sj: -1, su: 0, h: [], ag: 0, de: 0, mu: 0, oc: 0, ov: 0, es: 0, vj: 0 }); if (!p.out) { p.c = [D.pop(), D.pop()]; p.pu = ba; p.tk = 1 + rnd(s, 6); } } s.bd = D.slice(0, 5); go(s, 'reparte'); emit(s, 'vreparte', { n: s.hn });
  }
  const turno = (s, i) => { s.tu = i; s.tt = TT; s.p[i].sel = 2; emit(s, 'vturno', { i }); };
  function ronda(s) { for (const p of s.p) p.ac = 0; if (s.cur >= TOPE) { mesa(s); return; } go(s, 'apuesta'); turno(s, sig(s, s.dl, p => !p.out && !p.ido)); }
  function mesa(s) { s.tu = -1; if (s.st > 2) { muestra(s); return; } s.st++; s.nb = s.st + 2; go(s, 'mesa'); emit(s, 'vmesa', { n: s.nb }); }
  function muestra(s) { const J = juegan(s); let b = -1; for (const p of J) { p.sh = 1; p.mj = vale(p.c.concat(s.bd)); if (b < 0 || gana1(s, p.mj, b)) b = p.mj; } s.gn = J.filter(p => p.mj === b).map(p => p.i); go(s, 'muestra'); emit(s, 'vmuestra'); }
  function acta(s, i, k) {
    const p = s.p[i]; if (!puede(s, i, k)) return false; p.ac = 1; p.lt = s.f;
    if (k === 1) { p.ido = 1; p.la = 1; emit(s, 'vido', { i }); const J = juegan(s); if (J.length < 2) { s.tu = -1; s.gn = [J[0].i]; go(s, 'roba'); emit(s, 'vroba', { i: J[0].i }); return true; } }
    else if (k === 2) { p.la = p.pu < s.cur ? 3 : 2; emit(s, 'vpasa', { i, n: p.pu < s.cur ? s.cur : 0 }); p.pu = s.cur; }
    else { s.cur = p.pu = k - 1; p.la = s.cur >= TOPE ? 5 : 4; for (const q of s.p) if (q !== p) q.ac = 0; emit(s, 'vsubo', { i, n: s.cur }); }
    const j = sig(s, i, q => !q.out && !q.ido && (!q.ac || q.pu < s.cur)); if (j < 0 || (j === i && p.ac)) { s.tu = -1; go(s, 'junta'); } else turno(s, j); return true;
  }
  /* ---------- trampas ---------- */
  const peor = (s, c) => (c[0] >> 2 < c[1] >> 2) === (s.mo !== 4) ? 0 : 1;
  /* re: de verdad (1) o amague (0) */
  function trampa(s, i, re) {
    const p = s.p[i]; if (p.out || p.ido || p.sn > 0 || p.us >= (s.mo === 3 ? 2 : 1) || s.ph !== 'apuesta') return false; p.us++; p.sn = SN; p.sr = re; p.sk = re ? p.tk : 0; p.sj = lado(s, i); p.h.push(p.sk);
    if (re) {
      const k = p.tk, a = peor(s, p.c), q = s.p[p.sj]; p.su = p.c[a] * 4 + a;
      if (k === 1) { const D = []; for (const lim of [3, 13]) if (!D.length) for (let c = 0; c < 52; c++) { const r = c >> 2; if ((s.mo === 4 ? r < lim : r > 12 - lim) && !s.bd.includes(c) && !s.ff.includes(c) && !s.p.some(o => o.c.includes(c))) D.push(c); } if (D.length) { s.ff.push(p.c[a]); p.c[a] = D[rnd(s, D.length)]; } }
      else if (k === 2) p.es = 1; else if (k === 3) p.vj = 1;
      else if (k === 4) { const b = rnd(s, 2), c = q.c[b]; q.c[b] = p.c[a]; p.c[a] = c; p.su = p.su * 2 + b; }
      else if (k === 5) p.oc -= 2; else { p.oc -= 2; q.ov += 2; }
    }
    emit(s, 'vtrampa', { i }); if (s.mo === 3 && p.us < 2) p.tk = 1 + rnd(s, 6); return true;
  }
  /* al que agarran le deshacen la trampa */
  function deshace(s, p) { const q = s.p[p.sj]; if (p.sk === 1) p.c[p.su & 1] = p.su >> 2; else if (p.sk === 4) { const b = p.su & 1, a = p.su >> 1 & 1, c = p.c[a]; p.c[a] = q.c[b]; q.c[b] = c; } else if (p.sk === 5) p.oc += 2; else if (p.sk === 6) { p.oc += 2; q.ov -= 2; } p.es = p.sk === 2 ? 0 : p.es; p.vj = p.sk === 3 ? 0 : p.vj; }
  /* a denuncia a j; sin decir a quién, al que se le está por pasar el momento */
  function denuncia(s, a, j) {
    const p = s.p[a]; if (p.out || p.de || !['apuesta', 'junta'].includes(s.ph)) return false; if (j < 0) for (const q of s.p) if (q.sn > 0 && q.i !== a && (j < 0 || q.sn < s.p[j].sn)) j = q.i; const q = s.p[j]; if (!q || j === a || q.sn <= 0) return false; p.de = 1; q.sn = 0;
    if (!q.sr) { p.mu++; emit(s, 'vfalso', { i: j, a }); return true; }
    deshace(s, q); q.ag = 1; q.fa++; q.mu += 2; p.mu--; q.ido = 1; q.la = 6; q.lt = s.f; emit(s, 'vagarra', { i: j, a, n: q.sk }); const J = juegan(s);
    if (J.length < 2) { s.tu = -1; s.gn = [J[0].i]; go(s, 'roba'); emit(s, 'vroba', { i: J[0].i }); return true; }
    if (s.ph === 'apuesta' && s.tu === j) { const n = sig(s, j, u => !u.out && !u.ido && (!u.ac || u.pu < s.cur)); if (n < 0) { s.tu = -1; go(s, 'junta'); } else turno(s, n); } return true;
  }
  /* los que perdieron van a la caja, empezando por el que está al lado del ganador */
  function caja(s) {
    const g = s.gn[0]; s.q = []; for (let k = 1; k <= s.n; k++) { const p = s.p[(g + k) % s.n]; if (!p.out && !s.gn.includes(p.i)) s.q.push(p.i); }
    for (const i of s.q) { const p = s.p[i], D = [0, 1, 2, 3, 4, 5]; for (let a = 5; a > 0; a--) { const b = rnd(s, a + 1), t = D[a]; D[a] = D[b]; D[b] = t; } p.bx = 0; for (let k = 0, n = total(p); k < n; k++) p.bx |= 1 << D[k]; p.pk = 0; p.sel = 1 + rnd(s, 6); } s.qi = 0;
    if (!s.q.length) { go(s, 'sigue'); return; } go(s, 'elige'); emit(s, 'velige');
  }
  const TB = s => s.q.length > 4 ? 104 : 132, TA = 50; // cuánto dura cada puerta y cuándo se abre
  function step(s, I) {
    s.f++; s.ev = []; const V = vivos(s); s.fa = s.hu && !s.dm && !V.some(p => s.hu >> p.i & 1) ? 1 : 0; const v0 = s.pt; s.pt += s.fa ? 3 : 1; const pasa = t => v0 < t && s.pt >= t;
    const E = s.p.map(p => { const v = I[p.i] | 0, e = v & ~p.pi, n = v & 15, o = { l: e & L, r: e & R, ok: e & OK, n: n && !(v & DEN) && n !== (p.pi & DEN ? 0 : p.pi & 15) ? n : 0, t: e & TRA ? 1 : e & FIN ? 2 : 0, d: e & DEN ? n || 9 : 0 }, g = v >> CARA & 3; p.mi = v & M ? 1 : 0; if (g && !p.out && !p.ct && s.hn) { p.ca = g; p.cf = rnd(s, FR[g].length); p.ct = 150; emit(s, 'vcara', { i: p.i, g }); } if (p.ct > 0) p.ct--; if (!p.ct && s.ph !== 'reparte') p.ca = 0; p.pi = v; return o; });
    if (s.ph === 'apuesta' || s.ph === 'junta') { for (const p of s.p) if (p.sn > 0) p.sn = Math.max(0, p.sn - (s.fa ? 6 : 1)); for (const p of V) { const e = E[p.i]; if (e.d) denuncia(s, p.i, e.d > 8 ? -1 : e.d - 1); if (e.t) trampa(s, p.i, e.t === 1 ? 1 : 0); } } else for (const p of s.p) p.sn = 0;
    switch (s.ph) {
      case 'intro': if (s.pt >= (s.dm ? 2 : 90)) reparte(s); break;
      case 'reparte': if (s.pt >= 64) ronda(s); break;
      case 'apuesta': {
        const i = s.tu, p = s.p[i], e = E[i]; if (!p) break; if (e.l || e.r) { let k = p.sel; do k += e.r ? 1 : -1; while (k > 0 && k < 8 && !puede(s, i, k)); if (k > 0 && k < 8) { p.sel = k; emit(s, 'vsel', { i }); } }
        if (e.n && acta(s, i, e.n)) break; if (e.ok) { acta(s, i, p.sel); break; } if (!s.nt && --s.tt <= 0) { acta(s, i, puede(s, i, 1) ? 1 : 2); break; } if (!s.nt && s.tt <= 300 && s.tt % 60 === 0) emit(s, 'vapura', { i }); break;
      }
      case 'junta': if (s.pt >= 34 && !s.p.some(p => p.sn > 0)) mesa(s); break; // si alguien anda en algo raro, se espera
      case 'mesa': if (s.pt >= (s.cur >= TOPE ? (s.nb > 4 ? 110 : 84) : 52)) { if (s.cur >= TOPE) { if (s.st > 2) muestra(s); else mesa(s); } else ronda(s); } break;
      case 'muestra': if (pasa(70)) emit(s, 'vgana', { i: s.gn[0], n: s.gn.length, v: s.p[s.gn[0]].mj }); if (s.pt >= 250) caja(s); break;
      case 'roba': { const p = s.p[s.gn[0]], e = E[p.i]; if (!p.sh && s.pt > 12 && (e.ok || e.n === 2)) { p.sh = 1; p.mj = vale(p.c.concat(s.bd.slice(0, s.nb))); s.pt = Math.min(s.pt, 60); emit(s, 'vabre', { i: p.i, v: p.mj }); } if (s.pt >= 170) caja(s); break; }
      case 'elige': {
        let f = 0; for (const i of s.q) { const p = s.p[i], e = E[i]; if (p.pk) continue; if (e.l || e.r) { p.sel = (p.sel - 1 + (e.r ? 1 : 5)) % 6 + 1; emit(s, 'vsel', { i }); } const k = e.n > 0 && e.n < 7 ? e.n : e.ok && s.pt > 12 ? p.sel : !s.nt && s.pt >= TP ? p.sel : 0; if (k) { p.pk = p.sel = k; emit(s, 'vpuerta', { i }); } else f++; }
        if (!f) go(s, 'lista'); break;
      }
      case 'lista': if (s.pt >= 40) { go(s, 'caja'); emit(s, 'vcaja', { i: s.q[0] }); } break;
      case 'caja': {
        const p = s.p[s.q[s.qi]]; if (pasa(TA)) { if (p.bx >> (p.pk - 1) & 1) { p.res = 2; p.rb++; if (!s.tr) p.hp--; emit(s, 'vpina', { i: p.i, hp: p.hp }); if (p.hp <= 0) { p.pl = vivos(s).length; p.out = s.f; emit(s, 'vfuera', { i: p.i, q: vivos(s).length }); } } else { p.res = 1; emit(s, 'vzafa', { i: p.i }); } }
        if (s.pt >= TB(s)) { s.qi++; s.pt = 0; if (s.qi >= s.q.length) go(s, 'sigue'); else emit(s, 'vcaja', { i: s.q[s.qi] }); } break;
      }
      case 'sigue': if (s.pt >= 26) { const A = vivos(s); if (A.length < 2) { s.w = A[0].te; A[0].pl = 1; go(s, 'fin'); emit(s, 'over', { w: s.w, i: A[0].i }); } else reparte(s); } break;
      case 'fin': if (pasa(150)) emit(s, 'match', { i: s.w }); break;
    }
    return s;
  }

  /* ---------- la compu ----------
     Juega muchas manos imaginarias para saber cuánto le conviene, y a veces miente.
     ru: cuánto se equivoca · mi: cuánto confía en asustar a los demás · ve: cuántas manos imagina · g: cuánto valora ganar · cr: cuánto le cree al que subió */
  /* tr: cuánto hace trampa · am: cuánto amaga · de: cuánto denuncia (no sabe si es cierto: se la juega, como cualquiera) */
  const LV = [{ ru: .3, mi: 0, ve: 40, g: .3, cr: 0, tr: .3, am: .15, de: .25 }, { ru: .1, mi: .7, ve: 100, g: .8, cr: .02, tr: .4, am: .22, de: .4 }, { ru: .03, mi: 1.4, ve: 260, g: 1, cr: .03, tr: .48, am: .26, de: .5 }];
  function manias(s, i, C, Q) {
    const p = s.p[i]; if (s.ph !== 'apuesta' && s.ph !== 'junta') return 0; if (Q.mh !== s.hn) { Q.mh = s.hn; Q.mu = -1; Q.dk = ''; Q.dw = 0; }
    if (Q.mu !== p.us) { Q.mu = p.us; const r = Math.random(); Q.mt = r < C.tr ? TRA : r < C.tr + C.am ? FIN : 0; Q.mw = 40 + Math.random() * 420 | 0; }
    if (!p.ido && Q.mt && s.ph === 'apuesta' && p.us < (s.mo === 3 ? 2 : 1) && --Q.mw < 0) { const m = Q.mt; Q.mt = 0; return m; }
    if (p.de) return 0; const j = s.p.find(q => q.sn > 0 && q.i !== i); if (!j) return 0; const k = j.i + '-' + j.us; if (Q.dk !== k) { Q.dk = k; const n = vivos(s).length - 1; Q.dw = Math.random() < (C.de + j.fa * .06) / Math.pow(n, .75) ? 45 + Math.random() * 130 | 0 : 0; } if (Q.dw > 0 && --Q.dw === 0) return DEN | j.i + 1; return 0;
  }
  /* C: tus cartas · bd: las de la mesa · k: cuántos rivales · N: cuántas veces · kn: cartas que ya se les ven · rev: gana la peor */
  function chance(C, bd, k, N, kn, rev) {
    kn = kn || []; const D = []; for (let c = 0; c < 52; c++) if (!C.includes(c) && !bd.includes(c) && !kn.includes(c)) D.push(c); let g = 0; const m = 5 - bd.length, need = m + k * 2;
    for (let t = 0; t < N; t++) { for (let i = 0; i < need; i++) { const j = i + Math.random() * (D.length - i) | 0, q = D[i]; D[i] = D[j]; D[j] = q; } const B2 = bd.concat(D.slice(0, m)), a = vale(C.concat(B2)); let e = 1, ok = 1; for (let o = 0; o < k; o++) { const b = vale([o < kn.length ? kn[o] : D[m + o * 2], D[m + o * 2 + 1]].concat(B2)); if (rev ? b < a : b > a) { ok = 0; break; } if (b === a) e++; } if (ok) g += 1 / e; } return g / N;
  }
  /* lo que i sabe de más: cartas a la vista y las que espió */
  const sabe = (s, i) => { const p = s.p[i]; return { bd: s.bd.slice(0, p.vj ? 5 : s.nb), kn: s.mo === 1 || p.es ? juegan(s).filter(q => q.i !== i).map(q => q.c[0]) : [] }; };
  const suerte = (s, i, N) => { const q = sabe(s, i); return chance(s.p[i].c, q.bd, juegan(s).filter(o => o.i !== i).length, N, q.kn, s.mo === 4); };
  /* cuánto rinde cada opción, en vidas: perder p piñas cuesta p / 6; ganar hace que las paguen los demás */
  function piensa(s, i, C, ya) {
    const p = s.p[i], k = juegan(s).length - 1, eq = Math.max(0, suerte(s, i, C.ve) - (s.cur - p.pu) * C.cr), g = C.g, val = (q, n) => (-(1 - q) * n + q * g * n) / TOPE; let b = 2, bv = -9; const O = [];
    for (let o = 1; o < 8; o++) if (puede(s, i, o)) { let v; if (o === 1) v = -p.pu / TOPE; else if (o === 2) v = val(eq, s.cur) - (s.cur > p.pu ? .012 * (3 - s.st) : 0); else { const n = o - 1, up = n - s.cur, f = Math.pow(Math.min(.55, .13 + up * .075 + s.st * .035) * C.mi * Math.pow(.55, ya), k), e2 = Math.max(0, eq - .07 - up * .02); v = f * g * s.cur / TOPE + (1 - f) * val(e2, n); } v += (Math.random() - .5) * 2 * C.ru; O.push([o, v]); if (v > bv) { bv = v; b = o; } }
    return { o: b, eq, O };
  }
  function ai(s, i, lv, Q) {
    const p = s.p[i], C = LV[lv === undefined ? 1 : lv]; if (p.out) return 0; const mn = manias(s, i, C, Q); if (mn) return mn; const key = s.hn + s.ph + s.st + '-' + s.cur + '-' + s.tu; let r = 0;
    if (Q.k !== key) { Q.k = key; Q.d = null; Q.w = 0; }
    if (s.ph === 'apuesta' && s.tu === i) {
      if (!Q.d) { if (Q.h !== s.hn) { Q.h = s.hn; Q.n = 0; } Q.d = piensa(s, i, C, Q.n); Q.eq = Q.d.eq; if (Q.d.o > 2) Q.n++; const du = Math.abs(Q.d.eq - .5) < .2 && s.cur > p.pu; Q.w = s.fa ? 4 : 34 + Math.random() * (du ? 110 : 50) + (Q.d.o > 2 ? 24 : 0) | 0; Q.g = 0; if (!s.fa && Math.random() < .3) { const bu = Q.d.eq > 1 / juegan(s).length + .12, mt = Math.random() < (lv === 0 ? .15 : .6); Q.g = Math.random() < .22 ? 3 : bu !== mt ? 1 : 2; } }
      if (Q.g && Q.w === 20) { r |= Q.g << CARA; Q.g = 0; } if (--Q.w < 0) r |= Q.d.o; return r;
    }
    if (s.ph === 'elige' && s.q.includes(i) && !p.pk) { if (!Q.w) Q.w = s.fa ? 3 : 40 + Math.random() * 90 | 0; if (--Q.w <= 1) { Q.w = 1; return 1 + Math.random() * 6 | 0; } return 0; }
    if (s.ph === 'roba' && s.gn[0] === i && !p.sh) { if (!Q.w) Q.w = (Q.eq || .5) < .42 && Math.random() < .55 ? 50 : 9999; if (--Q.w === 1) return OK; }
    return 0;
  }
  return { make, step, clone, hash, ai, vale, tipo, nombre, mejores, chance, suerte, sabe, total, lado, puede, vivos, juegan, FR, MANOS, TR, ESP, SN, LI, L, R, OK, M, CARA, TRA, FIN, DEN, TOPE, TT, TP, TA, TB };
})();
