/* ===== A TRAICIÓN: MOTOR (determinista) =====
   Un asado en una quinta. Los pibes hacen las tareas; uno o dos son traidores y van durmiendo a los demás de un chancletazo.
   Cuando alguien encuentra a un dormido, o toca la campana de la mesa, se juntan, hablan y votan a quién mandan a lavar los platos.
   Ganan los pibes si terminan las tareas o echan a los traidores. Ganan los traidores si quedan tantos como pibes, o si se quema el asado.
   Solo enteros y azar propio: da lo mismo en todas las PCs. Medidas en octavos de píxel; el mapa es de 48 x 32 casillas de 64 px.
   Las tareas se juegan en la pantalla de cada uno (14_traicion_tareas.js): acá solo llega el aviso de que la terminó. */
const Traicion = (() => {
  const W = 48, H = 32, T = 64, U = 8, TU = T * U, VEL = 26, DIA = 18, HX = 15 * U, HY = 11 * U;
  /* botones jugando: 4 de dirección, usar, dormir, avisar, tarea lista, cerrar y 2 bits de sabotaje. En la reunión: M + acción * 16 + a quién */
  const K = { U: 1, D: 2, L: 4, R: 8, US: 16, KI: 32, RE: 64, OK: 128, X: 256, S: 9, M: 2048 }, VOTO = 1, SOSP = 2, BANCO = 3, DONDE = 4, COART = 5, NADIE = 9;
  const TA = [4, 5, 6], TR = [1, 2];

  /* ---------- la quinta ---------- */
  const ROOMS = [['Quincho', 2, 2, 10, 7], ['Cocina', 16, 2, 9, 6], ['Living', 28, 2, 10, 7], ['Galpón', 41, 2, 6, 7], ['Pileta', 2, 12, 11, 8], ['Patio', 17, 12, 13, 8], ['Pieza', 34, 12, 7, 8], ['Huerta', 2, 23, 9, 7], ['Canchita', 15, 23, 13, 7], ['Cochera', 31, 23, 8, 7], ['Baño', 42, 23, 5, 6]];
  const EN = ['en el quincho', 'en la cocina', 'en el living', 'en el galpón', 'en la pileta', 'en el patio', 'en la pieza', 'en la huerta', 'en la canchita', 'en la cochera', 'en el baño'];
  const PASOS = [[12, 4, 4, 2], [25, 4, 3, 2], [38, 4, 3, 2], [5, 9, 2, 3], [20, 8, 2, 4], [35, 9, 2, 3], [13, 15, 4, 2], [30, 15, 4, 2], [44, 9, 2, 14], [41, 15, 3, 2], [6, 20, 2, 3], [22, 20, 2, 3], [11, 26, 4, 2], [28, 26, 3, 2], [39, 26, 3, 2], [36, 20, 2, 3]];
  /* muebles: [qué es, x, y, ancho, alto] en casillas. No se pasan, pero dejan ver */
  const OBJ = [['parrilla', 5, 2, 3, 1], ['lenia', 10, 2, 2, 1], ['mesaq', 4, 6, 4, 1], ['mesada', 17, 2, 6, 1], ['garrafa', 23, 2, 1, 1], ['heladera', 24, 2, 1, 1], ['mesac', 18, 5, 2, 1], ['equipo', 30, 2, 2, 1], ['tele', 34, 2, 2, 1], ['sillon', 31, 6, 3, 1], ['freezer', 42, 2, 2, 1], ['herram', 45, 2, 2, 1], ['carbon', 41, 7, 1, 2],
    ['agua', 5, 14, 5, 4], ['reposera', 12, 12, 1, 2], ['reposera', 12, 18, 1, 2], ['mesa', 22, 15, 3, 2], ['dulce', 18, 12, 3, 1], ['arbol', 28, 18, 1, 1], ['arbol', 18, 18, 1, 1], ['escritorio', 35, 12, 2, 1], ['cama', 39, 18, 2, 2], ['placard', 39, 12, 2, 1], ['cantero', 3, 24, 2, 1], ['cantero', 3, 27, 3, 1], ['cantero', 8, 24, 2, 1], ['arco', 17, 23, 3, 1], ['banco', 25, 23, 2, 1], ['auto', 33, 25, 2, 3], ['tablero', 37, 23, 1, 1], ['inodoro', 43, 23, 1, 1], ['bacha', 46, 26, 1, 1]];
  const G = new Uint8Array(W * H).fill(1), RO = new Int8Array(W * H).fill(-1);
  const cava = ([x, y, w, h], r) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { G[j * W + i] = 0; if (r !== undefined) RO[j * W + i] = r; } };
  PASOS.forEach(q => cava(q)); ROOMS.forEach((q, i) => cava(q.slice(1), i)); for (const [, x, y, w, h] of OBJ) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) G[j * W + i] = 2;
  const muro = (x, y) => x < 0 || y < 0 || x >= W || y >= H || G[y * W + x] === 1, tapa = (x, y) => x < 0 || y < 0 || x >= W || y >= H || G[y * W + x] !== 0, sala = (x, y) => { const i = Math.floor(x / TU), j = Math.floor(y / TU); return i < 0 || j < 0 || i >= W || j >= H ? -1 : RO[j * W + i]; };

  /* tareas: nombre, qué minijuego usa, sala y casilla donde te parás. La del carbón tiene dos partes: buscarlo y llevarlo */
  const TAREAS = [
    { n: 'Prender el fuego', m: 'fuego', r: 0, x: 5, y: 3 }, { n: 'Cortar el salame', m: 'salame', r: 1, x: 18, y: 3 }, { n: 'Cebar el mate', m: 'mate', r: 1, x: 21, y: 3 }, { n: 'Conectar el parlante', m: 'cables', r: 2, x: 31, y: 3 }, { n: 'Poner la clave del wifi', m: 'wifi', r: 6, x: 35, y: 13 },
    { n: 'Sacar las hojas', m: 'hojas', r: 4, x: 10, y: 15 }, { n: 'Enfriar las birras', m: 'birras', r: 3, x: 43, y: 3 }, { n: 'Poner la mesa', m: 'mesa', r: 5, x: 19, y: 13 }, { n: 'Inflar la pelota', m: 'pelota', r: 8, x: 25, y: 24 }, { n: 'Regar la huerta', m: 'regar', r: 7, x: 4, y: 25 },
    { n: 'Arrancar el auto', m: 'auto', r: 9, x: 33, y: 24 }, { n: 'Destapar el inodoro', m: 'sopapa', r: 10, x: 43, y: 24 }, { n: 'Buscar el carbón', n2: 'Llevar el carbón', m: 'carbon', r: 3, x: 42, y: 7, r2: 0, x2: 7, y2: 3 }
  ];
  /* sabotajes: 1 corta la luz · 2 se quema el asado (dos arreglos, con cuenta atrás) · 3 se cae el wifi */
  const SAB = [null, { n: 'Cortar la luz', q: '¡SE CORTÓ LA LUZ!', d: 'Suban las térmicas en la cochera', a: [{ m: 'termica', r: 9, x: 37, y: 24 }] }, { n: 'Quemar el asado', q: '¡SE QUEMA EL ASADO!', d: 'Den vuelta la carne en el quincho y cierren el gas en la cocina', a: [{ m: 'carne', r: 0, x: 6, y: 3 }, { m: 'gas', r: 1, x: 23, y: 3 }] }, { n: 'Tirar el wifi', q: '¡SE CAYÓ EL WIFI!', d: 'Reinicien el router en la pieza', a: [{ m: 'router', r: 6, x: 36, y: 13 }] }];
  /* tapas del sótano: el traidor se mete en una y sale por otra del mismo túnel */
  const TAPAS = [[3, 8, 0], [3, 19, 0], [9, 29, 0], [17, 7, 1], [28, 8, 1], [16, 29, 1], [46, 8, 2], [46, 28, 2], [31, 29, 2]];
  const MESA = [23.5 * TU, 16 * TU], C = v => v * TU + TU / 2, CORTO = 84 * U, ALC = 96 * U, VERCAD = TU * 3.6 | 0, KK = [[0, 0, 0, 0, 34, 26, 20, 16, 14], [0, 0, 0, 0, 0, 0, 50, 50, 85]], KC0 = 10 * 60, SC = 28 * 60, ASADO = 45 * 60, CAMP = 18 * 60, CHARLA = 90 * 60, SOLO = 60 * 60;

  const emit = (s, k, o) => s.ev.push(Object.assign({ k }, o)), rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; };
  const d2 = (x, y, a, b) => (x - a) * (x - a) + (y - b) * (y - b), cl = (v, a, b) => v < a ? a : v > b ? b : v;
  /* ¿hay paredes en el medio? */
  function ve(x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / (TU / 4)); for (let k = 1; k < n; k++) if (muro(Math.floor((x0 + dx * k / n) / TU), Math.floor((y0 + dy * k / n) / TU))) return false; return true; }

  /* op: nt traidores · ta tareas por persona · sd semilla · hu qué lugares son personas (un bit cada uno) · dm demo · co una partida más corta */
  function make(F, te, rot, op) {
    op = op || {}; const n = F.length, s = { f: 0, pt: 0, ph: 'intro', n, nt: n < 8 ? 1 : op.nt || 1, ta: op.ta || 5, hu: op.hu | 0, dm: op.dm ? 1 : 0, rg: (op.sd | 0) ^ 0x51f3a9d, p: [], bd: [], sb: 0, st: 0, sf: 0, sc: 20 * 60, bc: CAMP, hn: 0, tt: 0, mn: 0, re: -1, rm: -1, ec: -1, w: -1, por: 0, lim: 0, em: 0, cr: -1, ev: [] };
    const L = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = rnd(s, i + 1), q = L[i]; L[i] = L[j]; L[j] = q; } const tr = L.slice(0, s.nt); /* en Practicar se puede elegir de qué te toca */ if (op.rl === 1 && tr.includes(0)) tr[tr.indexOf(0)] = L[s.nt]; if (op.rl === 2 && !tr.includes(0)) tr[0] = 0;
    for (let i = 0; i < n; i++) {
      const D = TAREAS.map((_, k) => k); for (let k = D.length - 1; k > 0; k--) { const j = rnd(s, k + 1), q = D[k]; D[k] = D[j]; D[j] = q; }
      s.p.push({ i, te: tr.includes(i) ? 1 : 0, x: 0, y: 0, d: 1, mv: 0, out: 0, tk: D.slice(0, s.ta), td: 0, ca: 0, op: 0, ot: 0, kc: KC0, va: 0, bt: 1, vo: 0, vf: 0, di: 0, dn: 0, dt: 0, dc: 0, co: 5, ls: 5, kl: 0, pi: 0 }); if (!tr.includes(i)) s.tt += s.ta;
    }
    ronda(s); if (s.dm) { s.ph = 'juego'; } return s;
  }
  /* alrededor de la mesa */
  const RD = [[0, -2], [1, 2], [-2, 0], [3, 0], [-1, -2], [2, 2], [-2, 1], [3, -1]];
  function ronda(s) { s.p.forEach((p, i) => { const [a, b] = RD[i % 8]; p.x = C(23 + a); p.y = C(15 + b); p.d = a > 0 ? -1 : 1; p.mv = 0; p.op = p.va = p.ot = 0; }); }
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => Object.assign({}, p, { tk: p.tk.slice() })); c.bd = s.bd.map(b => Object.assign({}, b)); c.ev = []; return c; };
  const hash = s => { let h = 2166136261; const a = v => { h = Math.imul(h ^ (v | 0), 16777619); }; a(s.f); a(s.rg); a(s.pt); a(s.hn); a(s.sb); a(s.st); a(s.sf); a(s.sc); a(s.mn); a(s.ec); a(s.w); for (let i = 0; i < s.ph.length; i++) a(s.ph.charCodeAt(i)); for (const p of s.p) { a(p.x); a(p.y); a(p.out); a(p.td); a(p.ca); a(p.op); a(p.kc); a(p.va); a(p.vo); a(p.te); a(p.dc); } for (const b of s.bd) { a(b.i); a(b.x); a(b.y); } return h >>> 0; };
  const vivos = (s, te) => s.p.filter(p => !p.out && (te === undefined || p.te === te));

  /* ---------- qué tiene a mano cada uno: 'sab' arreglo · 'tar' tarea · 'cam' campana · 'tapa' ---------- */
  function cerca(s, i) {
    const p = s.p[i], en = q => d2(p.x, p.y, C(q.x), C(q.y)) < CORTO * CORTO; if (s.ph !== 'juego' || p.va || p.op) return null;
    if (s.sb && !p.out) { const A = SAB[s.sb].a; for (let k = 0; k < A.length; k++) if (!(s.sf >> k & 1) && en(A[k])) return { k: 'sab', id: k }; }
    let b = null, m = CORTO * CORTO; p.tk.forEach((t, k) => { if (p.td >> k & 1) return; const q = TAREAS[t], o = p.ca && t === 12, e = d2(p.x, p.y, C(o ? q.x2 : q.x), C(o ? q.y2 : q.y)); if (e < m) { m = e; b = { k: 'tar', id: k }; } });
    if (p.te && !p.out) for (let k = 0; k < TAPAS.length; k++) { const e = d2(p.x, p.y, C(TAPAS[k][0]), C(TAPAS[k][1])); if (e < m) { m = e; b = { k: 'tapa', id: k }; } }
    if (b) return b; if (!p.out && p.bt && !s.bc && s.sb !== 2 && Math.abs(p.x - MESA[0]) < 2.7 * TU && Math.abs(p.y - MESA[1]) < 2.2 * TU) return { k: 'cam', id: 0 }; return null;
  }
  const presa = (s, i) => { const p = s.p[i]; if (!p.te || p.out || p.va || p.op) return -1; let b = -1, m = ALC * ALC; for (const q of s.p) { if (q.te || q.out) continue; const e = d2(p.x, p.y, q.x, q.y); if (e < m && ve(p.x, p.y, q.x, q.y)) { m = e; b = q.i; } } return b; };
  const dormido = (s, i) => { const p = s.p[i]; if (p.out || p.va) return -1; for (let k = 0; k < s.bd.length; k++) { const b = s.bd[k]; if (d2(p.x, p.y, b.x, b.y) < VERCAD * VERCAD && ve(p.x, p.y, b.x, b.y)) return k; } return -1; };
  const libre = (x, y) => { const a = Math.floor((x - HX) / TU), b = Math.floor((x + HX) / TU), c = Math.floor((y - HY) / TU), d = Math.floor((y + HY) / TU); return !tapa(a, c) && !tapa(b, c) && !tapa(a, d) && !tapa(b, d); };
  function mueve(p, v) {
    let dx = v & K.R ? 1 : v & K.L ? -1 : 0, dy = v & K.D ? 1 : v & K.U ? -1 : 0; p.mv = dx || dy ? 1 : 0; if (!p.mv) return; if (dx) p.d = dx; const k = dx && dy ? DIA : VEL; dx *= k; dy *= k;
    if (p.out) { p.x = cl(p.x + dx, TU, (W - 1) * TU); p.y = cl(p.y + dy, TU, (H - 1) * TU); return; }
    if (dx) { if (libre(p.x + dx, p.y)) p.x += dx; else if (!dy) { for (const e of [1, -1]) if (libre(p.x + dx, p.y + e * TU / 2) && libre(p.x, p.y + e * DIA)) { p.y += e * DIA; break; } } } if (dy) { if (libre(p.x, p.y + dy)) p.y += dy; else if (!dx) { for (const e of [1, -1]) if (libre(p.x + e * TU / 2, p.y + dy) && libre(p.x + e * DIA, p.y)) { p.x += e * DIA; break; } } }
  }
  const go = (s, ph) => { s.ph = ph; s.pt = 0; };
  /* todos a la mesa. b: a quién encontraron, o -1 si tocaron la campana */
  function reunion(s, i, b) {
    s.mn++; s.re = i; s.rm = b; s.ec = -1; if (s.sb === 2) { s.sb = 0; s.sf = 0; s.sc = SC; } const cu = b >= 0 ? s.bd.find(q => q.i === b) : null, ro = cu ? sala(cu.x, cu.y) : -1;
    for (const p of s.p) { const r = sala(p.x, p.y); p.ls = r < 0 ? p.ls : r; p.co = p.ls; if (p.te && (p.co === ro || p.va)) { const q = TAREAS[p.tk[rnd(s, p.tk.length)]].r; p.co = q === ro ? (q + 1 + rnd(s, 10)) % 11 : q; } p.vo = p.di = p.dn = p.dt = p.dc = 0; }
    s.lim = vivos(s).filter(p => s.hu >> p.i & 1).length > 1 ? CHARLA : SOLO; s.cr = ro; ronda(s); s.bd = []; go(s, 'llama'); emit(s, 'yllama', { i, b });
  }
  function gana(s, w, por) { s.w = w; s.por = por; go(s, 'fin'); emit(s, 'over', { w, por }); }
  function control(s) { const t = vivos(s, 1).length, q = vivos(s, 0).length; if (!t) { gana(s, 0, 1); return true; } if (t >= q) { gana(s, 1, 1); return true; } if (s.hn >= s.tt) { gana(s, 0, 2); return true; } return false; }

  function juego(s, I) {
    if (s.sc > 0) s.sc--; if (s.bc > 0) s.bc--; if (s.sb === 2 && --s.st <= 0) { gana(s, 1, 2); return; } if (s.sb === 2 && s.st % 60 === 0) emit(s, 'yquema', { n: s.st / 60 });
    for (const p of s.p) {
      const v = I[p.i] | 0, e = v & ~p.pi; if (v & K.M) { p.pi = v; continue; } p.pi = v; if (p.te && p.kc > 0 && !p.va) p.kc--;
      if (p.va) { p.mv = 0; if (e & (K.US | K.X)) { p.va = 0; emit(s, 'ytapa', { i: p.i, n: 0, x: p.x, y: p.y }); } else if (e & (K.L | K.R | K.U | K.D)) { const g = TAPAS[p.va - 1][2], L = TAPAS.map((_, k) => k).filter(k => TAPAS[k][2] === g), k = L[(L.indexOf(p.va - 1) + (e & (K.R | K.D) ? 1 : L.length - 1)) % L.length]; p.va = k + 1; p.x = C(TAPAS[k][0]); p.y = C(TAPAS[k][1]); emit(s, 'ypasa', { i: p.i }); } }
      else if (p.op) {
        p.mv = 0; p.ot++; const sa = p.op > 50; if (sa && (!s.sb || s.sf >> (p.op - 51) & 1)) p.op = 0; else if (e & K.X) p.op = 0;
        else if (e & K.OK && p.ot > 24) {
          if (sa) { s.sf |= 1 << p.op - 51; const A = SAB[s.sb].a; emit(s, 'yarregla', { i: p.i, n: s.sb, q: s.sf === (1 << A.length) - 1 ? 0 : 1 }); if (s.sf === (1 << A.length) - 1) { s.sb = 0; s.sf = 0; s.sc = SC; } }
          else { const k = p.op - 1; if (p.tk[k] === 12 && !p.ca) { p.ca = 1; emit(s, 'ytarea', { i: p.i, n: 0 }); } else { p.td |= 1 << k; if (!p.te) s.hn++; emit(s, 'ytarea', { i: p.i, n: 1 }); } } p.op = 0;
        }
      } else {
        mueve(p, v); const r = sala(p.x, p.y); if (r >= 0) p.ls = r;
        if (e & K.KI && p.te && !p.kc) { const b = presa(s, p.i); if (b >= 0) { const q = s.p[b]; q.out = s.f; q.op = 0; q.mv = 0; s.bd.push({ i: b, x: q.x, y: q.y, k: p.i, f: s.f }); p.x = q.x; p.y = q.y; p.kc = KK[s.nt - 1][s.n] * 60; p.kl++; emit(s, 'yduerme', { i: b, a: p.i, x: q.x, y: q.y }); continue; } }
        if (e & K.RE) { const b = dormido(s, p.i); if (b >= 0) { reunion(s, p.i, s.bd[b].i); return; } }
        const z = v >> K.S & 3; if (z && e >> K.S & 3 && p.te && !s.sb && !s.sc) { s.sb = z; s.sf = 0; s.st = z === 2 ? ASADO : 0; emit(s, 'ysab', { n: z }); }
        if (e & K.US) { const c = cerca(s, p.i); if (c) { if (c.k === 'cam') { p.bt--; reunion(s, p.i, -1); return; } if (c.k === 'tapa') { p.va = c.id + 1; p.x = C(TAPAS[c.id][0]); p.y = C(TAPAS[c.id][1]); emit(s, 'ytapa', { i: p.i, n: 1, x: p.x, y: p.y }); } else { p.op = c.k === 'sab' ? 51 + c.id : 1 + c.id; p.ot = 0; emit(s, 'yabre', { i: p.i }); } } }
      }
    }
    if (s.sb && s.sb !== 2) s.st++; control(s);
  }
  /* la charla: cada uno dice cosas cortas y vota una sola vez */
  function charla(s, I) {
    for (const p of s.p) {
      const v = I[p.i] | 0, nu = v !== p.pi && v & K.M; p.pi = v; if (p.dt > 0) p.dt--; if (!nu || p.out) continue; const a = v >> 4 & 7, t = v & 15;
      if (a === VOTO) { if (!p.vo && s.pt > 90 && (t === NADIE || (t > 0 && t <= s.n && !s.p[t - 1].out))) { p.vo = t; p.vf = s.pt; emit(s, 'yvoto', { i: p.i }); } }
      else if (a && a <= COART && !(a < DONDE && (t < 1 || t > s.n || s.p[t - 1].out || t - 1 === p.i)) && p.dt < 200) { p.di = a; p.dn = a < DONDE ? t : a === COART ? p.co + 1 : 0; p.dt = 260; p.dc++; emit(s, 'ydice', { i: p.i, n: a }); }
    }
    if (s.pt >= s.lim || (s.pt > 150 && vivos(s).every(p => p.vo && s.pt - p.vf > 50))) {
      const c = new Array(11).fill(0); for (const p of vivos(s)) c[p.vo || NADIE]++; let b = NADIE, m = -1, em = 0; for (let k = 1; k <= NADIE; k++) if (c[k] > m) { m = c[k]; b = k; em = 0; } else if (c[k] === m) em = 1; s.ec = em || b === NADIE ? -1 : b - 1; s.em = em && b !== NADIE ? 1 : 0; go(s, 'votos'); emit(s, 'yvotos');
    } else if (s.lim - s.pt <= 600 && (s.lim - s.pt) % 60 === 0) emit(s, 'yapura');
  }
  const TVO = s => 80 + vivos(s).length * 20 + 90;
  function step(s, I) {
    s.f++; s.pt++; s.ev = [];
    switch (s.ph) {
      case 'intro': if (s.pt === 2) emit(s, 'yrol'); for (const p of s.p) p.pi = I[p.i] | 0; if (s.pt >= 250) { go(s, 'juego'); emit(s, 'yarranca'); } break;
      case 'juego': juego(s, I); break;
      case 'llama': for (const p of s.p) p.pi = I[p.i] | 0; if (s.pt >= 150) go(s, 'charla'); break;
      case 'charla': charla(s, I); break;
      case 'votos': for (const p of s.p) p.pi = I[p.i] | 0; if (s.pt >= TVO(s)) { if (s.ec >= 0) { s.p[s.ec].out = s.f; s.p[s.ec].ec = 1; } go(s, 'echan'); emit(s, 'yecha', { i: s.ec }); } break;
      case 'echan': for (const p of s.p) p.pi = I[p.i] | 0; if (s.pt >= (s.ec < 0 ? 170 : 300)) { ronda(s); if (!control(s)) { for (const p of s.p) if (p.te) p.kc = KC0; s.bc = CAMP; s.sc = Math.max(s.sc, 12 * 60); go(s, 'juego'); emit(s, 'ysigue'); } } break;
      case 'fin': if (s.pt === 330) emit(s, 'match', { i: s.w }); break;
    }
    return s;
  }
  return { make, step, clone, hash, W, H, T, U, TU, K, G, RO, ROOMS, EN, PASOS, OBJ, TAREAS, SAB, TAPAS, MESA, C, TA, TR, SC, ASADO, VOTO, SOSP, BANCO, DONDE, COART, NADIE, TVO, muro, tapa, sala, ve, cerca, presa, dormido, vivos, d2, VEL };
})();
