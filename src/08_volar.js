/* ===== A VOLAR: MOTOR DE PLATAFORMAS (determinista) =====
   Como el otro motor: todo entero y sin azar externo, así las PCs calculan lo mismo.
   Medidas en px*100, y hacia arriba. No hay barra de vida: el daño se acumula en % y,
   cuanto más tenés, más lejos salís volando. Pierde la vida el que sale de la pantalla. */
const Volar = (() => {
  const PH = 128, PW = 27, DEC = 40, DIR = Array.from({ length: 360 }, (_, a) => [Math.round(Math.cos(a * Math.PI / 180) * 1000), Math.round(Math.sin(a * Math.PI / 180) * 1000)]);
  const dv = (a, b) => Math.trunc(a / b), to = (v, t, k) => v < t ? Math.min(t, v + k) : Math.max(t, v - k), cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const POW = B.SP | B.HK, JMP = B.U | B.LK, BUT = B.LP | B.HP | POW | JMP | B.SU | B.TH | B.TA | B.BL;

  /* so: pisos firmes [x0, x1, arriba, alto] · sf: plataformas que se atraviesan desde abajo (a, T: van y vienen · v: el tren)
     bl: hasta dónde se puede volar [costado, arriba, abajo] · sp: dónde arranca cada uno · e: agrandado, en décimos
     Las tres últimas son las mismas canchas, más grandes: se usan cuando juegan más de 4. */
  const ARENAS = [
    { id: 'canchita', so: [[-620, 620, 0, 120]], sf: [{ x: -385, y: 165, w: 220, k: 'arco' }, { x: 385, y: 165, w: 220, k: 'arco' }, { x: 0, y: 330, w: 230, k: 'dron', a: 180, T: 900 }], bl: [1230, 900, -540], sp: [-385, 385, -140, 140], e: 10 },
    { id: 'terraza', so: [[-690, -120, 0, 900], [110, 650, 45, 900]], sf: [{ x: -430, y: 175, w: 210, k: 'tanque' }, { x: 420, y: 220, w: 220, k: 'toldo' }, { x: 0, y: 190, w: 170, k: 'andamio', a: 150, T: 780 }], bl: [1260, 920, -520], sp: [-480, 480, -230, 230], e: 10 },
    { id: 'subte', so: [[-720, 720, 0, 130]], sf: [{ x: -450, y: 180, w: 210, k: 'cartel' }, { x: 450, y: 180, w: 210, k: 'cartel' }, { x: 0, y: 330, w: 1500, k: 'tren', v: 13, T: 1500, d: 900 }], bl: [1300, 920, -540], sp: [-450, 450, -160, 160], e: 10 },
    { id: 'canchita', so: [[-868, 868, 0, 168]], sf: [{ x: -570, y: 165, w: 240, k: 'arco' }, { x: 570, y: 165, w: 240, k: 'arco' }, { x: -290, y: 335, w: 230, k: 'dron', a: 130, T: 900 }, { x: 290, y: 335, w: 230, k: 'dron', a: -130, T: 900 }, { x: 0, y: 505, w: 230, k: 'dron' }], bl: [1500, 1010, -600], sp: [-540, 540, -190, 190, -365, 365, -720, 720], e: 14 },
    { id: 'terraza', so: [[-966, -168, 0, 1260], [154, 910, 63, 1260]], sf: [{ x: -640, y: 180, w: 230, k: 'tanque' }, { x: 610, y: 243, w: 240, k: 'toldo' }, { x: 0, y: 205, w: 190, k: 'andamio', a: 170, T: 900 }, { x: -330, y: 360, w: 200, k: 'andamio' }, { x: 350, y: 415, w: 200, k: 'andamio' }], bl: [1560, 1010, -580], sp: [-680, 680, -260, 260, -470, 470, -860, 830], e: 14 },
    { id: 'subte', so: [[-1008, 1008, 0, 182]], sf: [{ x: -650, y: 180, w: 230, k: 'cartel' }, { x: 650, y: 180, w: 230, k: 'cartel' }, { x: 0, y: 500, w: 250, k: 'cartel' }, { x: 0, y: 330, w: 1500, k: 'tren', v: 13, T: 1500, d: 900, r: 2450 }], bl: [1600, 1010, -600], sp: [-630, 630, -220, 220, -425, 425, -840, 840], e: 14 }
  ];
  const LIM = { vidas: 5 * 3600, bajas: 150 * 60, empanadas: 180 * 60 }, meta = s => s.te2 ? 6 + s.p.length : 8;

  /* run/air: velocidad en piso y aire · g: gravedad · fall/ff: caída y caída rápida · j/dj: saltos · w: peso · dm: daño % · tm: duración % */
  const PK = [
    { run: 920, air: 680, g: 62, fall: 1130, ff: 1740, j: 1740, dj: 1660, w: 112, dm: 116, tm: 95 },
    { run: 740, air: 560, g: 70, fall: 1260, ff: 1820, j: 1780, dj: 1600, w: 112, dm: 114, tm: 112 },
    { run: 1100, air: 770, g: 65, fall: 1190, ff: 1880, j: 1780, dj: 1740, w: 97, dm: 104, tm: 88 },
    { run: 820, air: 620, g: 60, fall: 1090, ff: 1680, j: 1700, dj: 1620, w: 92, dm: 94, tm: 100 },
    { run: 920, air: 670, g: 62, fall: 1130, ff: 1740, j: 1740, dj: 1640, w: 98, dm: 100, tm: 98 }
  ];
  /* golpe: cuadros f a t, daño, caja [x0,x1,y0,y1] en px, ángulo de salida (0 = adelante, 90 = arriba), base y crecimiento del vuelo */
  const Q = (f, t, d, box, a, b, s, o) => Object.assign({ f, t, d, box, a, b, s, n: 0 }, o);
  const normals = k => ({
    j1: { len: 15, an: 'jab', nx: 'j2', cf: 7, h: [Q(3, 5, 3, [6, 86, 62, 108], 78, 16, 8)] },
    j2: { len: 16, an: 'cross', nx: 'j3', cf: 7, h: [Q(3, 5, 3, [6, 90, 62, 108], 78, 18, 8)] },
    j3: { len: 29, an: 'round', h: [Q(5, 8, 5, [6, 98, 40, 112], 42, 45, 72)] },
    ft: { len: 27, an: 'shin', h: [Q(7, 10, 9, [6, 92, 14, 74], 38, 22, 92)] },
    ut: { len: 27, an: 'upper', h: [Q(6, 10, 8, [-30, 52, 66, 184], 95, 28, 90)] },
    dt: { len: 21, an: 'cshin', c: 1, h: [Q(5, 7, 6, [6, 88, 0, 36], 82, 26, 56)] },
    da: { len: 37, an: 'slide', dash: 1, h: [Q(6, 16, 9, [-6, 82, 0, 76], 58, 52, 62)] },
    fs: { len: 45, an: ['cross', 'hammer', 'tele', 'cross', 'kickball'][k], ch: 6, sm: 1, h: [Q(15, 18, 15, [4, k === 1 ? 108 : 102, 36, 122], 40, 28, 98)] },
    us: { len: 42, an: 'rise', ch: 5, sm: 1, h: [Q(11, 16, 14, [-42, 54, 62, 202], 88, 30, 94)] },
    ds: { len: 44, an: 'split', ch: 4, sm: 1, h: [Q(9, 12, 12, [2, 98, 0, 52], 32, 30, 86), Q(16, 19, 12, [-98, -2, 0, 52], 148, 30, 86)] },
    na: { len: 38, an: 'nair', air: 1, lag: 7, h: [Q(4, 8, 8, [-56, 66, 6, 116], 48, 22, 72), Q(9, 20, 5, [-52, 60, 6, 112], 48, 16, 60)] },
    fa: { len: 36, an: 'jhp', air: 1, lag: 13, h: [Q(9, 13, 11, [0, 92, 14, 116], 42, 22, 88)] },
    ba: { len: 32, an: 'bair', air: 1, lag: 11, h: [Q(7, 11, 12, [-92, 0, 34, 98], 140, 20, 94)] },
    ua: { len: 30, an: 'flip', air: 1, lag: 9, h: [Q(5, 11, 9, [-46, 58, 80, 176], 82, 16, 86)] },
    dn: { len: 40, an: 'stomp', air: 1, lag: 19, h: [Q(12, 18, 12, [-34, 40, -34, 46], 272, 22, 74)] },
    gr: { len: 32, an: 'grab', gb: [6, 9, [2, 84, 36, 112]] },
    tf: { len: 26, an: 'throw', th: 9, h: [Q(99, 99, 8, 0, 42, 60, 56)] }, tb: { len: 28, an: 'throw', th: 11, h: [Q(99, 99, 9, 0, 138, 60, 60)] },
    tu: { len: 26, an: 'upper', th: 9, h: [Q(99, 99, 7, 0, 88, 66, 54)] }, td: { len: 26, an: 'pound', th: 10, h: [Q(99, 99, 6, 0, 76, 58, 34)] },
    lga: { len: 34, an: 'shin', inv: [0, 14], h: [Q(13, 17, 8, [0, 94, 0, 90], 45, 50, 50)] }
  });
  const all = [-74, 74, 6, 122];
  /* Poderes: sN solo · sF con → · sU con ↑ (sirve para volver) · sD con ↓ · su súper */
  const powers = [
    { // MAURO
      sN: { len: 34, an: 'throw', pr: { f: 12, k: 'item', vx: 1150, y: 74, l: 72, d: 6, a: 45, b: 20, s: 42, r: 24 } },
      sF: { len: 40, an: 'charge', mx: [8, 22, 1450], once: 1, h: [Q(8, 22, 11, [0, 80, 8, 116], 44, 42, 72)] },
      sU: { len: 46, an: 'rise', ri: [6, 2120, 330], help: 1, h: [Q(6, 9, 4, [-20, 66, 20, 170], 86, 74, 0, { hl: 3 }), Q(14, 27, 6, [-26, 62, 50, 194], 78, 42, 70, { n: 1 })] },
      sD: { len: 46, an: 'stance', cnt: [4, 27] },
      ct: { len: 32, an: 'cross', inv: [0, 16], h: [Q(4, 9, 0, [-96, 100, 0, 134], 42, 42, 78, { cd: 1 })] },
      su: { len: 60, an: 'rain', inv: [0, 20], fn: (s, p, i, f) => { if (f === 12) { const L = foes(s, i).map(v => v.x); for (let k = 0; k < 7; k++) shot(s, p, i, { k: 'caja', x: k < L.length ? L[k] : (rnd(s, 1240) - 620) * 10 * ARENAS[s.ar].e, y: 860 * U, w: 6 + k * 9, l: 170, d: 13, a: 72, b: 40, s: 58, r: 50 }); } } }
    },
    { // GASTI
      sN: { len: 48, an: 'pound', fn: (s, p, i, f) => { if (!p.g && f === 0) { p.mv = 'sNa'; return; } if (f === 20) quake(s, p, i); }, h: [Q(20, 23, 13, [-50, 84, 0, 90], 74, 46, 70)] },
      sNa: { len: 99, an: 'flop', fn: (s, p, i, f) => { if (f < 13) { p.vy = 260; p.vx = dv(p.vx * 8, 10); } else if (!p.g) { p.vy = -2050; p.vx = dv(p.vx * 9, 10); p.sf = Math.min(p.sf, 20); } if (p.g && f > 2) { start(p, 'sNl'); quake(s, p, i); } }, h: [Q(13, 40, 11, [-46, 46, -24, 70], 280, 36, 60)] },
      sNl: { len: 30, an: 'pound2', h: [Q(0, 3, 12, [-74, 74, 0, 80], 74, 46, 70)] },
      sF: { len: 52, an: 'charge', mx: [15, 35, 1230], arm: [9, 35], once: 1, h: [Q(15, 35, 14, [0, 84, 0, 124], 40, 40, 80)] },
      sU: { len: 52, an: 'rise', ri: [9, 2200, 360], help: 1, arm: [5, 12], h: [Q(9, 24, 11, [-40, 64, 34, 190], 80, 42, 70)] },
      sD: { len: 34, an: 'plant', once2: 1, fn: (s, p, i, f) => { if (f < 10 && !p.g) p.vy = Math.max(p.vy, -120); if (f !== 10) return; s.pl = s.pl.filter(q => q.o !== i); if (p.g) { s.pl.push({ x: p.x + p.face * 105 * U, y: p.y + 118 * U, w: 176, l: 330, o: i }); shot(s, p, i, { k: 'golpe', x: p.x + p.face * 105 * U, y: p.y + 70 * U, l: 6, d: 9, a: 86, b: 46, s: 60, r: 74 }); } else { s.pl.push({ x: p.x, y: p.y - 6 * U, w: 176, l: 300, o: i }); p.vy = 0; } emit(s, 'losa', { i, x: s.pl[s.pl.length - 1].x, y: s.pl[s.pl.length - 1].y }); } },
      su: { len: 66, an: 'pound', inv: [0, 24], fn: (s, p, i, f) => { if (f === 20) emit(s, 'quake', { x: p.x, y: p.y }); if (f === 14) for (const v of foes(s, i)) tower(s, p, i, v.x, v.y, 0); if (f === 36) { const L = foes(s, i), v = L[rnd(s, Math.max(1, L.length))]; if (v) tower(s, p, i, v.x, v.y, 0); } } }
    },
    { // LUCHO
      sN: { len: 31, an: 'cast', pr: { f: 10, k: 'clon', vx: 1150, y: 0, l: 46, d: 8, a: 56, b: 34, s: 54, r: 40 } },
      sF: { len: 33, an: 'charge', mx: [6, 16, 2250], once: 1, inv: [6, 12], h: [Q(6, 17, 8, [-44, 58, 6, 120], 64, 42, 56)] },
      sU: { len: 32, an: 'tele2', help: 1, inv: [5, 15], fn: (s, p, i, f, I, dx) => { if (f < 9) { p.vx = 0; p.vy = Math.max(p.vy, -100); } if (f !== 9) return; const up = I & 1 ? 1 : I & 2 ? -1 : 0; let vx = dx * (up ? 235 : 330), vy = up * (dx ? 250 : 345); if (!vx && !vy) vy = 345; emit(s, 'tele', { i, x: p.x, y: p.y }); p.x += vx * U; p.y += vy * U; if (p.g && vy > 0) p.g = 0; if (vy < 0) p.g = 0; p.vx = dx * 300; p.vy = 420; unstick(s, p); emit(s, 'tele', { i, a: 1, x: p.x, y: p.y }); }, h: [Q(10, 13, 6, all, 72, 34, 46)] },
      sD: { len: 46, an: 'spin2', dr: 1, fl: 1, h: [6, 11, 16, 21].map((f, n) => Q(f, f + 2, 2, all, 90, 0, 0, { n, lk: 1, hl: 3 })).concat([Q(27, 30, 5, [-84, 84, 6, 126], 58, 52, 66, { n: 5 })]) },
      su: { len: 82, an: 'castbig', inv: [0, 20], fn: (s, p, i, f) => { if (f >= 12 && f <= 68 && (f - 12) % 7 === 0) { const k = (f - 12) / 7 | 0, d = k % 2 ? -p.face : p.face; shot(s, p, i, { k: 'clon', x: p.x + d * 40 * U, y: p.y + (k % 3 === 2 ? 170 * U : 0), vx: d * (1050 + k * 60), l: 64, d: 9, a: 44, b: 50, s: 92, r: 46 }); } } }
    },
    { // GUS
      sN: { len: 27, an: 'throw', pr: { f: 9, k: 'bug', vx: 780, vy: 380, y: 66, l: 130, d: 7, a: 54, b: 30, s: 48, r: 24, max: 3 } },
      sF: { len: 42, an: 'cast', hook: 1, h: [Q(11, 19, 9, [20, 340, 36, 108], 160, 0, 0, { pull: 1, hl: 6 })] },
      sU: { len: 34, an: 'tele2', inv: [6, 17], once3: 1, fn: (s, p, i, f) => { if (f < 11) { p.vx = 0; p.vy = 0; } if (f !== 11) return; emit(s, 'tele', { i, x: p.x, y: p.y }); const k = (p.hn + 1) % 10; p.x = p.hx[k]; p.y = p.hy[k]; p.g = 0; p.vy = 1480; p.vx = 0; unstick(s, p); emit(s, 'tele', { i, a: 1, x: p.x, y: p.y }); }, h: [Q(12, 15, 7, all, 75, 40, 50)] },
      sD: { len: 32, an: 'plant', pr: { f: 12, k: 'trampa', vx: 0, y: 20, l: 720, d: 4, a: 90, b: 0, s: 0, r: 34, fz: 58, w: 32, max: 2 } },
      su: { len: 58, an: 'castbig', inv: [0, 20], fn: (s, p, i, f) => { if (f === 16) shot(s, p, i, { k: 'mega', x: p.x + p.face * 70 * U, y: p.y + 80 * U, vx: p.face * 520, l: 120, d: 3, a: 60, b: 0, s: 0, r: 88 }); } }
    },
    { // RODRI
      sN: { len: 34, an: 'throw', pr: { f: 11, k: 'boom', vx: 1520, y: 74, l: 130, d: 6, a: 56, b: 28, s: 40, r: 28, max: 1 } },
      sF: { len: 44, an: 'chilena', ri: [8, 1050, 0], mx: [8, 27, 950], keep: 1, once: 1, h: [Q(13, 25, 13, [-20, 88, 24, 144], 42, 34, 86)] },
      sU: { len: 48, an: 'head', ri: [6, 2130, 340], help: 1, h: [Q(6, 21, 9, [-40, 48, 72, 172], 84, 44, 68)] },
      sD: { len: 34, an: 'kickball', pr: { f: 12, k: 'pelota', vx: 880, vy: 1150, y: 40, l: 300, d: 9, a: 48, b: 34, s: 62, r: 26, max: 1 } },
      su: { len: 64, an: 'kicks', inv: [0, 20], fn: (s, p, i, f) => { if (f >= 10 && f <= 42 && (f - 10) % 8 === 0) { const k = (f - 10) / 8; shot(s, p, i, { k: 'tiki', x: p.x + p.face * 50 * U, y: p.y + 60 * U, vx: p.face * (1500 - k * 90), vy: 200 + k * 330, l: 140, d: 7, a: 46, b: 44, s: 80, r: 30, n: 2 }); } } }
    }
  ];
  const PM = PK.map((K, k) => {
    const M = Object.assign(normals(k), powers[k]), T = n => Math.max(1, Math.round(n * K.tm / 100));
    for (const n in M) { const m = M[n]; if (n[0] === 's' || n === 'ct') continue; m.len = T(m.len); if (m.lag) m.lag = T(m.lag); m.h && m.h.forEach(h => { if (h.f < 99) { h.f = T(h.f); h.t = Math.max(h.f + 1, T(h.t)); } h.d = Math.max(1, Math.round(h.d * K.dm / 100)); }); if (m.gb) { m.gb[0] = T(m.gb[0]); m.gb[1] = T(m.gb[1]); } }
    return M;
  });
  const mo = p => PM[p.kit][p.mv];
  const emit = (s, k, o) => s.ev.push(Object.assign({ k }, o));
  const rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; };
  const foes = (s, i) => s.p.filter(v => v.te !== s.p[i].te && !v.out);
  const start = (p, k) => { p.st = 'atk'; p.mv = k; p.sf = 0; p.hm = 0; p.hg = 0; p.chg = 0; };
  const set = (p, st) => { p.st = st; p.sf = 0; };

  /* ---------- estado ---------- */
  function fighter(kit, te, x, y) {
    return { kit, te, x: x * U, y: y * U, vx: 0, vy: 0, ks: 0, ka: 0, face: x < 0 ? 1 : -1, st: 'id', sf: 0, mv: '', g: 1, dj: 1, jr: 0, jv: 0, jk: 0, ct: 0, dt: 0, ld: 0, dr: 0, dc: 0, us: 0, ss: 0, sd: 0, ad: 0, pc: 0, li: 0, sc: 0, ko: 0, me: 0, shd: 5000, sn: 0, inv: 0, hl: 0, stn: 0, hm: 0, hg: 0, chg: 0, cd: 0, pi: 0, bb: 0, bt: 0, tw: 0, lc: 0, le: 0, gp: -1, lh: -1, lt: 0, out: 0, rt: 0, pw: 0, ho: 0, em: 0, fs: 0, hn: 0, hx: new Array(10).fill(x * U), hy: new Array(10).fill(y * U) };
  }
  /* op: { st: escenario, ru: vidas | bajas | empanadas, li: vidas, it: objetos, sd: semilla, tr: práctica } */
  function make(F, te, rot, op) {
    const n = F.length, ar = op.st + (n > 4 ? 3 : 0), A = ARENAS[ar], s = { f: 0, c: 0, ph: 'intro', pt: 0, tm: LIM[op.ru], ar, ru: op.ru, itm: op.it ? 1 : 0, tr: op.tr ? 1 : 0, te2: n > 2 && te[0] === te[1] ? 1 : 0, rg: (op.sd | 0) + 7, frz: 0, fi: 0, md: 0, bz: 0, ni: 500, hc: 0, ht: -1, w: -2, p: [], pj: [], it: [], pl: [], ev: [] };
    F.forEach((f, i) => { const k = te[0] === te[1] && n > 2 ? (i * 2 < n ? i * 2 : 2 * n - 1 - i * 2) : (i + rot) % n, /* por equipos, cada uno de su lado */ x = A.sp[k], q = top(A, x); const p = fighter(f.kit, te[i], x, q); p.li = op.li || 3; p.of = p.vl = 0; if (op.tr) p.me = 1000; s.p.push(p); });
    return s;
  }
  const top = (A, x) => { const q = A.so.find(q => x >= q[0] && x <= q[1]); return q ? q[2] : 0; };
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => { const q = Object.assign({}, p); q.hx = p.hx.slice(); q.hy = p.hy.slice(); return q; }); c.pj = s.pj.map(q => Object.assign({}, q)); c.it = s.it.map(q => Object.assign({}, q)); c.pl = s.pl.map(q => Object.assign({}, q)); c.ev = []; return c; };
  const hash = s => { const t = JSON.stringify([s.f, s.c, s.ph, s.pt, s.tm, s.rg, s.bz, s.hc, s.p, s.pj, s.it, s.pl]); let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; };
  /* dónde está cada plataforma móvil en el momento c */
  function softX(q, c) {
    if (q.a) { const k = c % q.T, t = k * 2 < q.T ? k : q.T - k; return q.x * U + dv((t * 4 - q.T) * q.a * U, q.T); }
    if (q.v) { const k = (c + q.d) % q.T, r = q.r || 2100, x = k * q.v - r; return x > r ? 1e8 : x * U; }
    return q.x * U;
  }
  function surf(s) {
    const A = ARENAS[s.ar], L = A.so.map(q => ({ a: q[0] * U, b: q[1] * U, y: q[2] * U, so: 1, dx: 0 }));
    for (const q of A.sf) { const x = softX(q, s.c), o = softX(q, Math.max(0, s.c - 1)), w = q.w * 50; L.push({ a: x - w, b: x + w, y: q.y * U, so: 0, dx: Math.abs(x - o) < 5000 ? x - o : 0 }); }
    for (const q of s.pl) L.push({ a: q.x - q.w * 50, b: q.x + q.w * 50, y: q.y, so: 0, dx: 0 });
    return L;
  }
  const under = (S, x, y, soft) => S.find(q => q.y === y && x >= q.a - 1000 && x <= q.b + 1000 && (q.so || soft !== 0));
  const blast = s => { const b = ARENAS[s.ar].bl, z = s.bz; return [(b[0] - z) * U, (b[1] - dv(z * 6, 10)) * U, (b[2] + dv(z * 5, 10)) * U]; };
  /* si quedó adentro de un piso, lo sube */
  function unstick(s, p) { for (const q of ARENAS[s.ar].so) if (p.x > (q[0] - PW) * U && p.x < (q[1] + PW) * U && p.y < q[2] * U && p.y + PH * U > (q[2] - q[3]) * U) { p.y = q[2] * U; p.x = cl(p.x, q[0] * U, q[1] * U); } }

  /* ---------- proyectiles y objetos ---------- */
  function shot(s, p, i, o) { const q = Object.assign({ k: '', o: i, te: p.te, x: p.x, y: p.y, vx: 0, vy: 0, l: 60, d: 5, a: 45, b: 20, s: 40, r: 24, h: 0, w: 0, fz: 0, n: 0, di: p.face, gr: 0 }, o); s.pj.push(q); return q; }
  function quake(s, p, i) { emit(s, 'quake', { x: p.x, y: p.y }); for (const d of [1, -1]) shot(s, p, i, { k: 'onda', x: p.x + d * 50 * U, y: p.y, vx: d * 900, l: 24, d: 8, a: 68, b: 38, s: 56, r: 34, di: d }); }
  function tower(s, p, i, x, y, w) { const S = surf(s).filter(q => q.so && x >= q.a && x <= q.b && q.y <= y + 1000); let q = S[0]; if (!q) { q = surf(s).filter(z => z.so).sort((a, b) => Math.min(Math.abs(a.a - x), Math.abs(a.b - x)) - Math.min(Math.abs(b.a - x), Math.abs(b.b - x)))[0]; x = cl(x, q.a + 9000, q.b - 9000); } if (s.pj.some(z => z.k === 'torre' && Math.abs(z.x - x) < 15000)) return; shot(s, p, i, { k: 'torre', x: dv(x, U) * U, y: q.y, l: 72, w: 30 + w, d: 18, a: 84, b: 52, s: 74, r: 84 }); }
  const drop = (s, k, x, y, vx, vy) => { s.it.push({ k, x, y, vx, vy, l: k === 'empanada' ? 1500 : 720, g: 0 }); };

  /* ---------- pegar ---------- */
  const invul = p => p.inv > 0 || p.st === 'rsp' || (p.st === 'atk' && mo(p).inv && p.sf >= mo(p).inv[0] && p.sf <= mo(p).inv[1]) || (p.st === 'ro' && p.sf > 3 && p.sf < 18) || (p.st === 'sp' && p.sf > 2 && p.sf < 18) || (p.st === 'ad' && p.sf > 2 && p.sf < 24) || (p.st === 'cl' && p.sf < 22) || (p.st === 'gu' && p.sf < 14) || p.st === 'te';
  function free(s, i) { const p = s.p[i]; if (p.gp >= 0) { const o = s.p[p.gp]; if (o.gp === i) { o.gp = -1; if (o.st === 'gd') set(o, o.g ? 'id' : 'air'); else if (o.st === 'ho' || (o.st === 'atk' && mo(o).th)) set(o, 'id'); } p.gp = -1; } }
  /* devuelve 0 = nada, 1 = pegó, 2 = lo cubrió */
  function hurt(s, oi, vi, h, dir, far) {
    const v = s.p[vi], o = oi >= 0 ? s.p[oi] : null; if (v.out || invul(v)) return 0;
    let d = h.cd ? o.cd : h.d; if (o && o.pw > 0) d = dv(d * 13, 10); if (o && !far && o.chg) d += dv(d * o.chg * 45, 6000);
    const m = v.st === 'atk' ? mo(v) : null, x = o && !far ? dv(v.x + o.x + o.face * 5000, 2) : v.x, y = v.y + 72 * U, lag = h.hl || Math.min(14, 4 + dv(d, 2));
    if (m && m.cnt && v.sf >= m.cnt[0] && v.sf <= m.cnt[1]) { v.cd = cl(dv(d * 13, 10), 9, 38); v.face = dir > 0 ? -1 : 1; start(v, 'ct'); v.hl = 10; if (o && !far) o.hl = 16; emit(s, 'parry', { i: vi, x: v.x, y }); return 2; }
    if (v.st === 'sh') {
      v.shd -= d * 100 + 100; v.vx = dir * (180 + d * 28); v.sn = 3 + dv(d, 2); v.hl = Math.min(7, lag); if (o && !far) o.hl = Math.min(7, lag);
      if (v.shd <= 0) { v.shd = 2500; set(v, 'dz'); v.stn = 170; v.g = 0; v.y += 100; v.vy = 1000; emit(s, 'brk', { i: vi, x: v.x, y }); } else emit(s, 'block', { i: vi, x: v.x + (dir > 0 ? -4000 : 4000), y }); return 2;
    }
    v.pc = Math.min(999, v.pc + d); if (o) { o.me = Math.min(1000, o.me + d * 8); v.lh = oi; v.lt = 360; } v.me = Math.min(1000, v.me + d * 3);
    if (m && m.arm && v.sf >= m.arm[0] && v.sf <= m.arm[1] && d < 20) { v.hl = 5; if (o && !far) o.hl = 7; emit(s, 'armor', { i: vi, x: v.x, y: v.y + 130 * U }); return 1; }
    let a = h.a, K = dv(dv((2 * v.pc + v.pc * d) * 1400, PK[v.kit].w + 100) + 1800, 1); K = dv(K * h.s, 100) + h.b * 100;
    if (a > 180 && v.g) { a = 80; K = dv(K * 8, 10); }
    const ang = dir > 0 ? a : (540 - a) % 360, up = DIR[ang][1]; free(s, vi); v.ho = 0;
    v.hl = lag; if (o && !far) { o.hl = lag; }
    v.ka = ang; v.ks = dv(K * 20, 100); v.stn = Math.max(8, dv(K * 4, 1000)); v.vx = 0; v.vy = 0;
    if (h.lk) { v.ka = 90; v.ks = 60; v.vx = o.vx; v.vy = o.vy; v.stn = 11; if (v.g && !o.g) { v.g = 0; v.y += 100; } }
    if (h.pull) { const D = Math.max(0, Math.abs(v.x - o.x) - 7000); v.ka = dir > 0 ? 168 : 12; v.ks = Math.floor(Math.sqrt(80 * D)); v.stn = 32; if (v.g) { v.g = 0; v.y += 100; } }
    set(v, 'hit'); if (h.fz) { set(v, 'fr'); v.stn = h.fz; v.ks = 0; }
    if (v.g && up > 200 && !h.lk && !h.fz) { v.g = 0; v.y += 100; } v.face = dir > 0 ? -1 : 1; v.us = v.ss = v.sd = v.ad = v.fs = 0;
    emit(s, 'hit', { i: vi, a: oi, x, y, d, pw: K > 11500 ? 2 : K > 6000 ? 1 : 0, g: ang, m: far ? h.k : h.cd ? 'ct' : o ? o.mv : '' }); return 1;
  }
  const body = p => { const h = p.st === 'cr' || p.st === 'dn' || p.st === 'ro' ? 74 : PH; return [p.x - PW * U, p.x + PW * U, p.y, p.y + h * U]; };
  const hits = (p, b, v) => { const q = body(v), x0 = p.face > 0 ? p.x + b[0] * U : p.x - b[1] * U, x1 = p.face > 0 ? p.x + b[1] * U : p.x - b[0] * U; return x0 < q[1] && x1 > q[0] && p.y + b[2] * U < q[3] && p.y + b[3] * U > q[2]; };

  /* ---------- lo que el jugador quiere hacer ---------- */
  function act(s, p, i, I, dx) {
    const b = p.bb, up = I & 1, dn = I & 2, air = !p.g, K = PK[p.kit], use = k => { p.bb &= ~k; };
    if (b & B.SU && p.me >= 1000) { use(B.SU); if (!s.tr) p.me = 0; if (dx) p.face = dx; p.vx = 0; p.vy = 0; start(p, 'su'); s.frz = 38; s.fi = i; emit(s, 'super', { i, d: 38 }); return; }
    if (b & POW) {
      const k = up ? 'sU' : dn ? 'sD' : dx ? 'sF' : 'sN', m = PM[p.kit][k];
      if (!((k === 'sU' && p.us) || (air && m.once && p.ss) || (air && m.once2 && p.sd))) {
        use(POW | (up ? JMP : 0)); if (up && p.jr) { p.dj = 1; p.jr = 0; } if (dx) p.face = dx; if (air) { if (m.once) p.ss = 1; if (m.once2) p.sd = 1; } if (k === 'sU') p.us = 1;
        if (p.g && !m.mx) p.vx = dv(p.vx, 2); start(p, k); emit(s, 'sp', { i }); return;
      } use(POW);
    }
    if (p.ho && b & (B.LP | B.HP)) { use(B.LP | B.HP); p.ho = 0; if (dx) p.face = dx; start(p, 'ft'); p.sf = 8; p.hm = 15; shot(s, p, i, { k: 'chancla', x: p.x + p.face * 40 * U, y: p.y + 80 * U, vx: p.face * 1750, l: 70, d: 13, a: 40, b: 40, s: 78, r: 26 }); emit(s, 'shoot', { i, x: p.x, y: p.y + 80 * U }); return; }
    if (b & B.TH) { use(B.TH); if (!air) { if (dx) p.face = dx; start(p, 'gr'); return; } p.bb |= B.LP; }
    if (p.bb & (B.HP | B.LP)) {
      const big = p.bb & B.HP; use(B.HP | B.LP | (up ? JMP : 0));
      if (air) { if (up && p.jr) { p.dj = 1; p.jr = 0; p.vy = p.jv; } start(p, up ? 'ua' : dn ? 'dn' : !dx ? 'na' : dx === p.face ? 'fa' : 'ba'); }
      else { if (dx) p.face = dx; const run = p.st === 'run' && p.sf > 8 && Math.abs(p.vx) * 10 > K.run * 6; start(p, big ? (up ? 'us' : dn ? 'ds' : 'fs') : up ? 'ut' : dn ? 'dt' : run ? 'da' : dx ? 'ft' : 'j1'); if (p.mv === 'da') p.vx = p.face * dv(K.run * 12, 10); }
      emit(s, 'sw', { i, pw: big ? 2 : 0 }); return;
    }
    if (b & JMP) {
      if (!air) { p.jk = b & B.U ? 1 : 0; use(JMP); set(p, 'js'); return; }
      if (p.ct > 0) { use(JMP); p.ct = 0; p.vy = K.j; emit(s, 'jump', { i, x: p.x, y: p.y }); return; }
      if (p.dj > 0) { p.jr = b & B.U ? 6 : 0; p.jv = p.vy; use(JMP); p.dj = 0; p.vy = K.dj; p.fs = 0; p.dt = 20; if (dx) p.vx = dx * dv(K.air * 9, 10); emit(s, 'dj', { i, x: p.x, y: p.y }); return; }
    }
    if (air) { if (b & B.BL && !p.ad) { use(B.BL); p.ad = 1; set(p, 'ad'); p.vx = dx * 820; p.vy = up ? 760 : dn ? -760 : dx ? 120 : 0; emit(s, 'dash', { i, x: p.x, y: p.y }); } return; }
    if (I & B.BL && p.shd > 300) { use(B.BL); set(p, 'sh'); return; }
    if (b & B.TA) { use(B.TA); set(p, 'ta'); p.vx = 0; emit(s, 'taunt', { i }); }
  }

  /* ---------- un cuadro de cada luchador ---------- */
  function upd(s, p, i, I, S) {
    const K = PK[p.kit], nw = I & ~p.pi, dx = (I & 8 ? 1 : 0) - (I & 4 ? 1 : 0); p.pi = I;
    if (nw & BUT) { p.bb |= nw & BUT; p.bt = 9; } else if (p.bt > 0 && !(p.hl > 0 && p.st === 'atk') && --p.bt === 0) p.bb = 0;
    if (nw & B.BL) p.tw = 14; else if (p.tw > 0) p.tw--;
    if (p.out) { if (p.out === 1 && --p.rt <= 0) { const A = ARENAS[s.ar]; p.out = 0; set(p, 'rsp'); p.x = [-260, 260, -90, 90, -430, 430, -600, 600][i] * U; p.y = 420 * U; p.vx = p.vy = p.ks = 0; p.face = p.x < 0 ? 1 : -1; p.g = 0; p.pc = 0; p.shd = 5000; p.dj = 1; p.us = p.ss = p.sd = p.ad = p.pw = p.ho = p.lt = p.hl = 0; p.lh = -1; p.hx.fill(p.x); p.hy.fill(p.y); emit(s, 'spawn', { i, x: p.x, y: p.y }); } return; }
    if (p.hl > 0) { if (--p.hl === 0 && p.st === 'hit' && p.ks > 300 && (dx || I & 3)) { const a = [135, 90, 45, 180, 0, 0, 225, 270, 315][(I & 1 ? 0 : I & 2 ? 6 : 3) + dx + 1], t = DIR[(a - p.ka + 720) % 360][1]; p.ka = (p.ka + dv(t * 15, 1000) + 360) % 360; } return; }
    for (const k of ['inv', 'jr', 'ct', 'dt', 'dr', 'lc', 'pw']) if (p[k] > 0) p[k]--;
    if (p.lt > 0 && --p.lt === 0) p.lh = -1; if (p.st !== 'sh' && p.shd < 5000) p.shd += 9; const od = p.dc; p.dc = I & 2 ? p.dc + 1 : 0;
    if (s.c % 6 === 0 && p.st !== 'hit') { p.hn = (p.hn + 1) % 10; p.hx[p.hn] = p.x; p.hy[p.hn] = p.y; }
    if (p.st === 'rsp') { if (p.sf > 140 || (p.sf > 16 && nw)) { set(p, 'air'); p.inv = 100; } else { p.sf++; return; } }
    if (p.g) { const q = under(S, p.x, p.y); if (q) p.x += q.dx; }
    if (s.ph === 'intro') { p.sf++; return; } if (p.st === 'win' || p.st === 'lose') { if (p.g) { p.vx = 0; p.sf++; return; } }
    const free0 = p.st === 'id' || p.st === 'run' || p.st === 'cr' || p.st === 'air';
    if (free0) act(s, p, i, I, dx);
    let grav = 1, m = null; const drift = (k) => { if (dx) { if (Math.abs(p.vx) < K.air || p.vx * dx < 0) p.vx = to(p.vx, dx * K.air, k); else p.vx = to(p.vx, dx * K.air, 14); } else p.vx = to(p.vx, 0, 13); };
    switch (p.st) {
      case 'id': case 'run': case 'cr': {
        const st = dx ? 'run' : I & 2 ? 'cr' : 'id'; if (st !== p.st) { if (st === 'run' && p.st !== 'run') p.vx = dx * Math.max(dv(K.run * 6, 10), p.vx * dx); set(p, st); }
        if (dx) { if (p.face !== dx) { p.face = dx; p.sf = 0; } p.vx = to(p.vx, dx * K.run, 120); } else p.vx = to(p.vx, 0, 95);
        if (p.dc === 6 || (od > 0 && od < 6 && !p.dc && !p.bb)) { const q = under(S, p.x, p.y); if (q && !q.so) { p.y -= 100; p.g = 0; p.dr = 12; p.vy = -300; set(p, 'air'); } } break;
      }
      case 'js':
        if (I & 1 && p.bb & POW && !p.us) { set(p, 'id'); act(s, p, i, I, dx); break; } if (I & 1 && p.bb & (p.jk ? B.HP | B.LP : B.HP)) { set(p, 'id'); act(s, p, i, I, dx); break; }
        if (p.sf >= 3) { p.g = 0; p.y += 100; p.vy = I & JMP ? K.j : dv(K.j * 66, 100); p.vx = dx ? dx * Math.min(Math.abs(p.vx), K.air + 120) : dv(p.vx, 2); if (dx && Math.abs(p.vx) < 400) p.vx = dx * 400; set(p, 'air'); emit(s, 'jump', { i, x: p.x, y: p.y }); act(s, p, i, I, dx); } break;
      case 'air': drift(48); if (nw & 2 && p.vy < 300) { p.fs = 1; p.vy = Math.min(p.vy, -K.ff); emit(s, 'ff', { i, x: p.x, y: p.y + 60 * U }); } break;
      case 'hp': drift(34); break;
      case 'land': p.vx = to(p.vx, 0, 80); if (p.sf >= p.ld) { set(p, 'id'); act(s, p, i, I, dx); } break;
      case 'ta': if (p.sf > 44 || (p.sf > 8 && (dx || p.bb))) set(p, 'id'); break;
      case 'sh':
        p.vx = to(p.vx, 0, 45); if (p.sn > 0) { p.sn--; break; } p.shd -= 14; if (p.shd <= 0) { p.shd = 2500; set(p, 'dz'); p.stn = 170; p.g = 0; p.y += 100; p.vy = 1000; emit(s, 'brk', { i, x: p.x, y: p.y + 70 * U }); break; }
        if (p.bb & (B.LP | B.TH)) { p.bb &= ~(B.LP | B.TH); start(p, 'gr'); } else if (p.bb & JMP) { p.jk = 0; p.bb &= ~JMP; set(p, 'js'); }
        else if (nw & 12 && dx) { p.face = -dx; set(p, 'ro'); p.vx = dx * 1050; emit(s, 'dash', { i, x: p.x, y: p.y }); } else if (nw & 2) set(p, 'sp'); else if (!(I & B.BL) && p.sf > 5) set(p, 'id'); break;
      case 'ro': p.vx = to(p.vx, 0, p.sf > 16 ? 130 : 12); if (p.g && !under(S, p.x + p.vx, p.y)) p.vx = 0; if (p.sf >= 27) { p.vx = 0; set(p, 'id'); } break;
      case 'sp': p.vx = 0; if (p.sf >= 25) set(p, 'id'); break;
      case 'ad': if (p.sf < 16) grav = 0; else drift(30); if (p.sf === 16) { p.vx = dv(p.vx, 2); p.vy = dv(p.vy, 3); } if (p.sf >= 31) set(p, 'air'); break;
      case 'dz': case 'fr': p.vx = to(p.vx, 0, 60); if (p.st === 'dz' && nw) p.stn -= 5; if (p.sf >= p.stn) set(p, p.g ? 'id' : 'air'); break;
      case 'dn': p.vx = to(p.vx, 0, 70); if ((p.sf > 16 && (nw || dx)) || p.sf > 48) { p.vx = dx * 700; set(p, 'gu'); } break;
      case 'gu': case 'te': p.vx = to(p.vx, 0, 32); if (p.g && !under(S, p.x + p.vx, p.y)) p.vx = 0; if (p.sf >= 19) set(p, 'id'); break;
      case 'lg':
        p.vx = p.vy = 0; grav = 0; if (p.sf < 7) break;
        if (p.bb & JMP) { p.bb = 0; p.vy = K.j; p.inv = 8; p.lc = 24; set(p, 'air'); emit(s, 'jump', { i, x: p.x, y: p.y }); }
        else if (p.bb & (B.LP | B.HP | POW)) { p.bb = 0; mount(s, p); start(p, 'lga'); emit(s, 'sw', { i, pw: 0 }); }
        else if (I & B.BL || (dx === p.face && (nw & 12 || p.sf > 14))) set(p, 'cl'); else if (nw & 2 || (dx === -p.face && (nw & 12 || p.sf > 14)) || p.sf > 260) { p.lc = 26; p.vx = -p.face * 200; set(p, 'air'); } break;
      case 'cl': grav = 0; p.vx = p.vy = 0; if (p.sf === 14) mount(s, p); if (p.sf >= 25) set(p, 'id'); break;
      case 'hit':
        if (p.g) p.ks = Math.max(0, p.ks - 45); if (p.sf >= p.stn) { if (p.g) { p.ks = 0; set(p, 'id'); } else { const c = DIR[p.ka]; p.vx = cl(dv(p.ks * c[0], 1000), -K.air, K.air); p.vy = p.vy + dv(p.ks * c[1], 1000); p.ks = 0; set(p, 'air'); } } break;
      case 'ho': {
        p.vx = 0; const v = s.p[p.gp]; if (!v || v.st !== 'gd') { p.gp = -1; set(p, 'id'); break; } v.x = p.x + p.face * 46 * U; v.y = p.y; v.face = -p.face; unstickX(s, v);
        if (p.sf > 7) { const k = I & 1 ? 'tu' : I & 2 ? 'td' : dx === -p.face ? 'tb' : dx || p.sf > 42 || p.bb & (B.LP | B.HP | B.TH) ? 'tf' : ''; if (k) { p.bb = 0; start(p, k); } } break;
      }
      case 'gd': grav = 0; p.vx = p.vy = 0; if (p.gp < 0 || s.p[p.gp].gp !== i) { p.gp = -1; set(p, 'air'); } break;
      case 'atk': {
        m = mo(p); const f = p.sf;
        if (m.ch && f === m.ch && I & B.HP && p.chg < 60) { p.chg++; p.sf--; p.vx = to(p.vx, 0, 90); if (p.chg === 12) emit(s, 'chg', { i }); break; }
        if (m.th) {
          const v = s.p[p.gp]; p.vx = 0; if (p.gp >= 0 && v) { v.x = p.x + p.face * (m === PM[p.kit].tb ? 46 - dv(92 * f, m.th) : 46) * U; v.y = p.y + (m === PM[p.kit].tu ? dv(60 * f, m.th) * U : 0); if (f === m.th) { const vi = p.gp; p.gp = v.gp = -1; v.inv = 0; set(v, 'air'); v.g = 0; v.y += 100; unstickX(s, v); hurt(s, i, vi, m.h[0], p.face, 0); p.hl = 4; } } else if (f < m.th) { set(p, 'id'); break; }
        }
        if (m.fn) { m.fn(s, p, i, f, I, dx); if (p.st !== 'atk' || mo(p) !== m) break; }
        if (m.pr && f === m.pr.f) { const q = Object.assign({}, m.pr); if (q.max) { const L = s.pj.filter(z => z.o === i && z.k === q.k); if (L.length >= q.max) s.pj.splice(s.pj.indexOf(L[0]), 1); } delete q.f; delete q.max; q.x = p.x + p.face * 36 * U; q.y = p.y + q.y * U; q.vx = p.face * q.vx; shot(s, p, i, q); emit(s, 'shoot', { i, x: q.x, y: q.y + (q.k === 'clon' ? 60 * U : 0) }); }
        if (m.ri && f === m.ri[0]) { if (p.g) { p.g = 0; p.y += 100; } p.vy = m.ri[1]; if (m.ri[2]) p.vx = dx * m.ri[2] * 2; emit(s, 'rise', { i, x: p.x, y: p.y }); }
        if (m.mx) { if (f >= m.mx[0] && f <= m.mx[1]) { p.vx = p.face * m.mx[2]; if (!m.keep) { p.vy = 0; grav = 0; } } else if (f < m.mx[0]) { p.vx = dv(p.vx * 8, 10); if (!p.g) p.vy = Math.max(p.vy, -200); } else p.vx = to(p.vx, 0, 110); }
        else if (p.g) p.vx = to(p.vx, 0, m.dash ? (f < 18 ? 14 : 70) : m.dr ? 0 : 85); else if (m.air) drift(44); else if (m.ri && f > m.ri[0]) { if (dx) p.vx = to(p.vx, dx * dv(K.air * 11, 10), 40); } else drift(20);
        if (m.dr) { if (dx) p.vx = to(p.vx, dx * dv(K.run * 7, 10), 70); else p.vx = to(p.vx, 0, 50); if (!p.g && f < 30) p.vy = Math.max(p.vy, f < 6 && !p.fs ? 200 : -260); }
        if (m.nx && f >= m.cf && p.bb & B.LP) { p.bb &= ~B.LP; if (dx) p.face = dx; start(p, m.nx); p.vx = p.face * 260; emit(s, 'sw', { i, pw: 0 }); break; }
        if (f >= m.len) { if (p.g) { set(p, 'id'); act(s, p, i, I, dx); } else set(p, m.help ? 'hp' : 'air'); } break;
      }
    }
    if (p.st === 'win' || p.st === 'lose') p.vx = 0;
    move(s, p, i, I, S, grav, K); p.sf++;
  }
  const unstickX = (s, v) => { for (const q of ARENAS[s.ar].so) if (v.y < q[2] * U && v.y + PH * U > (q[2] - q[3]) * U && v.x > (q[0] - PW) * U && v.x < (q[1] + PW) * U) v.y = q[2] * U; };
  function mount(s, p) { p.x += p.face * (PW + 26) * U; const q = ARENAS[s.ar].so.find(q => p.x >= q[0] * U && p.x <= q[1] * U); p.y = q ? q[2] * U : p.y + 118 * U; p.g = 1; p.le = 0; p.dj = 1; p.vx = p.vy = 0; p.us = p.ss = p.sd = p.ad = 0; }
  function move(s, p, i, I, S, grav, K) {
    if (p.st === 'lg' || p.st === 'cl' || p.st === 'gd') return; const px = p.x, py = p.y, c = DIR[p.ka], hs = p.ks > 0;
    if (!p.g && grav) { const fall = p.st === 'atk' && mo(p).fl ? 500 : p.fs ? K.ff : K.fall; if (p.vy > -fall) p.vy = Math.max(-fall, p.vy - (p.st === 'hit' && hs ? dv(K.g * 35, 100) : K.g)); if (!p.fs && p.vy < -fall && p.st !== 'atk') p.vy = -fall; }
    p.x += p.vx + (hs ? dv(p.ks * c[0], 1000) : 0); if (!p.g) p.y += p.vy + (hs ? dv(p.ks * c[1], 1000) : 0); if (hs) p.ks = Math.max(0, p.ks - DEC);
    if (p.g) {
      if (!under(S, p.x, p.y)) { p.g = 0; p.ct = p.st === 'run' || p.st === 'id' ? 6 : 0; p.vy = 0; if (p.st === 'id' || p.st === 'run' || p.st === 'cr' || p.st === 'sh' || p.st === 'land' || p.st === 'ta') set(p, 'air'); else if (p.st === 'atk' && !mo(p).mx && p.mv[0] !== 's') { p.x = px; p.g = 1; p.vx = 0; } }
    } else if (p.y < py || p.vy <= 0) {
      let q = null; for (const z of S) if (py >= z.y && p.y <= z.y && p.x >= z.a - 1000 && p.x <= z.b + 1000 && (z.so || (p.dr <= 0 && !(I & 2 && p.fs && p.dc > 8 && p.st === 'air')))) if (!q || z.y > q.y) q = z;
      if (q) landOn(s, p, i, q);
    }
    if (!p.g) {
      for (const q of ARENAS[s.ar].so) {
        const a = (q[0] - PW) * U, b = (q[1] + PW) * U, t = q[2] * U, bt = (q[2] - q[3]) * U; if (!(p.x > a && p.x < b && p.y < t && p.y + PH * U > bt)) continue;
        if (py + PH * U <= bt) { p.y = bt - PH * U; p.vy = Math.min(0, p.vy); if (hs) p.ka = (360 - p.ka) % 360; }
        else if (t - p.y < 2600 && p.vy > -500 && p.st !== 'hit') { p.y = t; p.vy = 0; p.x = cl(p.x, (q[0] - 8) * U, (q[1] + 8) * U); landOn(s, p, i, { y: t }); }
        else { const l = px <= a || Math.abs(p.x - a) < Math.abs(p.x - b); p.x = l ? a : b; if (hs && p.st === 'hit') { p.ka = (540 - p.ka) % 360; p.ks = dv(p.ks * 7, 10); } else p.vx = 0; }
      }
      const st = p.st, m = st === 'atk' ? mo(p) : null, can = p.lc <= 0 && !(I & 2) && p.y < py + 100 && (st === 'air' || st === 'hp' || (m && ((m.help && p.sf > 14) || (m.mx && p.sf > m.mx[1])))) || (p.lc <= 0 && m && m.help && p.sf > 18 && !(I & 2));
      if (can && !p.g) ledge(s, p, i);
    }
  }
  function ledge(s, p, i) {
    for (const q of ARENAS[s.ar].so) for (const d of [-1, 1]) {
      const ex = (d < 0 ? q[0] : q[1]) * U, dx = (p.x - ex) * d, dy = p.y + PH * U - q[2] * U; if (dx < 0 || dx > 6600 || dy < -3000 || dy > 5200) continue; const lx = ex + d * PW * U;
      if (s.p.some((v, k) => k !== i && (v.st === 'lg' || v.st === 'cl') && Math.abs(v.x - lx) < 6000)) continue;
      p.x = lx; p.y = (q[2] - 118) * U; p.vx = p.vy = p.ks = 0; p.face = -d; set(p, 'lg'); p.fs = 0; p.dj = 1; p.us = p.ss = p.sd = p.ad = 0; if (!p.le) p.inv = 36; p.le = 1; p.bb = 0; emit(s, 'ledge', { i, x: ex, y: q[2] * U }); return;
    }
  }
  function landOn(s, p, i, q) {
    p.y = q.y; p.g = 1; p.dj = 1; p.us = p.ss = p.sd = p.ad = p.le = 0; const v = p.vy; p.vy = 0; p.fs = 0;
    if (p.st === 'hit') {
      const c = DIR[p.ka], f = -(v + dv(p.ks * c[1], 1000)); if (p.sf < p.stn && f > 700) { if (p.tw > 0) { p.ks = 0; const d = (p.pi & 8 ? 1 : 0) - (p.pi & 4 ? 1 : 0); p.vx = d * 900; set(p, 'te'); emit(s, 'tech', { i, x: p.x, y: p.y }); return; } if (p.ks > 900 && c[1] < 0) { p.g = 0; p.y += 100; p.ka = (360 - p.ka) % 360; p.ks = dv(p.ks * 7, 10); emit(s, 'fall', { i, x: p.x, y: p.y }); return; } p.vx = dv(p.ks * c[0], 2000); p.ks = 0; set(p, 'dn'); emit(s, 'fall', { i, x: p.x, y: p.y }); return; }
      if (c[1] > 0) p.ks = dv(p.ks * Math.abs(c[0]), 1000); p.ka = c[0] >= 0 ? 0 : 180; return;
    }
    if (p.st === 'atk') { const m = mo(p); if (m.air) { p.ld = p.sf >= m.h[0].f - 2 ? m.lag : 4; set(p, 'land'); } else if (m.help && p.sf > 10) { p.ld = 14; set(p, 'land'); } emit(s, 'land', { i, x: p.x, y: p.y }); return; }
    if (p.st === 'air' || p.st === 'ad' || p.st === 'hp') { p.ld = p.st === 'hp' ? 17 : p.st === 'ad' ? 9 : v < -1500 ? 5 : 2; set(p, 'land'); emit(s, 'land', { i, x: p.x, y: p.y }); }
  }

  /* ---------- golpes cuerpo a cuerpo ---------- */
  function strikes(s) {
    const L = [], G = [];
    s.p.forEach((p, i) => {
      if (p.st !== 'atk' || p.out || p.hl > 0) return; const m = mo(p), f = p.sf - 1;
      if (m.gb && f >= m.gb[0] && f <= m.gb[1]) { const v = s.p.findIndex((v, k) => k !== i && v.te !== p.te && !v.out && !invul(v) && v.st !== 'gd' && v.st !== 'ho' && v.st !== 'lg' && !(v.st === 'atk' && mo(v).cnt) && hits(p, m.gb[2], v)); if (v >= 0) G.push([i, v]); return; }
      if (!m.h || m.th) return;
      for (const h of m.h) {
        if (f < h.f || f > h.t) continue; if (p.hg !== h.n) { p.hg = h.n; p.hm = 0; }
        s.p.forEach((v, k) => { if (k === i || v.te === p.te || v.out || p.hm >> k & 1 || !hits(p, h.box, v)) return; L.push([i, k, h]); });
        for (const q of s.pj) { // cualquier piña patea la pelota o rompe bichos y trampas
          if ((q.k === 'pelota' || q.k === 'bug' || q.k === 'trampa') && (q.o !== i || q.k === 'pelota') && !(q.h & 256)) {
            const x0 = p.face > 0 ? p.x + h.box[0] * U : p.x - h.box[1] * U, x1 = p.face > 0 ? p.x + h.box[1] * U : p.x - h.box[0] * U, r = q.r * U; if (!(x0 < q.x + r && x1 > q.x - r && p.y + h.box[2] * U < q.y + r && p.y + h.box[3] * U > q.y - r)) continue;
            if (q.k !== 'pelota') { if (q.te !== p.te) { q.l = 0; emit(s, 'fizz', { x: q.x, y: q.y }); } continue; }
            const a = p.face > 0 ? h.a : (540 - h.a) % 360, v = 1500 + h.d * 70; q.o = i; q.te = p.te; q.vx = dv(v * DIR[a][0], 1000); q.vy = dv(v * DIR[a][1], 1000) + 250; q.h = 256; q.w = 12; q.d = 8 + dv(h.d, 2); q.l = Math.max(q.l, 200); p.hl = 5; emit(s, 'kick', { i, x: q.x, y: q.y });
          }
        }
        break;
      }
    });
    for (const [i, k, h] of L) { const p = s.p[i], v = s.p[k]; if (p.hm >> k & 1) continue; const back = p.x === v.x ? p.face : p.x < v.x ? 1 : -1, dir = h.a > 90 && h.a < 270 || h.cd || h.box === all ? (h.a > 90 && h.a < 270 ? p.face : back) : p.face; if (hurt(s, i, k, h, dir, 0)) { p.hm |= 1 << k; } }
    for (const [i, k] of G) { const p = s.p[i], v = s.p[k]; if (p.st !== 'atk' || v.gp >= 0 || v.st === 'hit') continue; free(s, k); p.gp = k; v.gp = i; set(p, 'ho'); set(v, 'gd'); v.g = p.g; v.ks = 0; emit(s, 'grab', { i, x: v.x, y: v.y + 80 * U }); }
  }
  /* ---------- proyectiles ---------- */
  function flying(s, S) {
    const A = ARENAS[s.ar], b = blast(s), on = (q, x, y0, y1) => S.filter(z => x >= z.a && x <= z.b && y0 >= z.y && y1 <= z.y).sort((a, c) => c.y - a.y)[0], wall = q => A.so.some(z => q.x > z[0] * U && q.x < z[1] * U && q.y < z[2] * U - 200 && q.y > (z[2] - z[3]) * U);
    for (const q of s.pj) {
      const y0 = q.y; let hot = 1; q.l--; if (q.k === 'pelota' && q.w > 0 && --q.w === 0) q.h = 0;
      switch (q.k) {
        case 'item': case 'chancla': q.x += q.vx; if (q.k === 'chancla') { q.vy -= 14; q.y += q.vy; } if (wall(q)) q.l = 0; break;
        case 'clon': { q.vy -= 62; q.x += q.vx; q.y += q.vy; const z = on(q, q.x, y0, q.y); if (z) { q.y = z.y; q.vy = 0; } if (wall(q)) q.l = 0; break; }
        case 'bug': { q.vy -= 55; q.x += q.vx; q.y += q.vy; const r = 16 * U, z = on(q, q.x, y0 - r, q.y - r); if (z) { q.y = z.y + r; q.vy = 0; q.gr = 1; q.vx = to(q.vx, q.di * 520, 30); } else q.gr = 0; if (wall(q)) q.l = 0; break; }
        case 'boom': {
          q.vx -= q.di * 46; if (q.n === 0 && q.vx * q.di < 0) { q.n = 1; q.h = 0; } const o = s.p[q.o]; if (q.n) { q.vy = cl(dv(o.y + 7000 - q.y, 10), -900, 900); if (o.out) q.l = Math.min(q.l, 20); }
          q.x += q.vx; q.y += q.vy; if (q.n && !o.out && Math.abs(q.x - o.x) < 5000 && Math.abs(q.y - o.y - 7000) < 9000) { q.l = 0; emit(s, 'catch', { i: q.o, x: q.x, y: q.y }); } break;
        }
        case 'pelota': case 'tiki': {
          const r = q.r * U; if (q.k === 'pelota') { q.vy -= 48; q.vx = to(q.vx, 0, 3); } else { const L = foes(s, q.o); let t = null; for (const v of L) if (!(q.h >> s.p.indexOf(v) & 1) && (!t || Math.abs(v.x - q.x) < Math.abs(t.x - q.x))) t = v; if (t) { q.vx = cl(q.vx + (t.x > q.x ? 55 : -55), -1700, 1700); q.vy = cl(q.vy + (t.y + 6500 > q.y ? 60 : -60), -1500, 1500); } }
          q.x += q.vx; q.y += q.vy; const z = q.vy < 0 ? on(q, q.x, y0 - r, q.y - r) : null; if (z) { q.y = z.y + r; if (q.vy < -400) emit(s, 'bounce', { x: q.x, y: q.y }); q.vy = q.k === 'tiki' ? -q.vy : q.vy < -300 ? dv(-q.vy * 76, 100) : 0; }
          if (wall(q)) { q.x -= q.vx * 2; q.vx = -dv(q.vx * 8, 10); } if (q.k === 'tiki') { const L = b[0] - 25000; if (Math.abs(q.x) > L) { q.x = cl(q.x, -L, L); q.vx = -q.vx; q.h = 0; } if (q.y > b[1] - 15000) q.vy = -Math.abs(q.vy); }
          hot = q.o >= 0 && (q.k === 'tiki' || Math.abs(q.vx) + Math.abs(q.vy) > 500); break;
        }
        case 'trampa': { if (!q.gr) { q.vy -= 60; q.y += q.vy; const z = on(q, q.x, y0 - 1000, q.y - 1000); if (z) { q.y = z.y + 1000; q.gr = 1; } } else if (!under(S, q.x, q.y - 1000)) q.gr = 0; else if (q.w > 0) q.w--; hot = q.gr && q.w <= 0; break; }
        case 'mega': q.x += q.vx; q.n++; if (q.n % 9 === 0) q.h = 0; if (q.l === 1) { q.d = 20; q.a = 46; q.b = 58; q.s = 94; q.r = 170; q.h = 0; emit(s, 'boom', { x: q.x, y: q.y, r: 170 }); } break;
        case 'onda': q.x += q.vx; if (!under(S, q.x, q.y)) q.l = 0; break;
        case 'caja': { if (q.w > 0) { q.w--; q.l++; hot = 0; break; } q.vy -= 90; q.y += q.vy; const z = on({}, q.x, y0 - 4200, q.y - 4200), t = z && z.so ? z : null; if (t) { q.y = t.y + 4200; q.l = 0; emit(s, 'crash', { x: q.x, y: t.y }); } hot = 1; break; }
        case 'torre': if (q.w > 0) { q.w--; q.l++; hot = 0; if (q.w === 0) emit(s, 'crash', { x: q.x, y: q.y }); } else { q.n++; hot = q.n < 14; } break;
      }
      if (q.l > 0 && hot) for (let k = 0; k < s.p.length; k++) {
        const v = s.p[k]; if (v.te === q.te || v.out || q.h >> k & 1) continue; const z = body(v), r = q.r * U; let y1 = q.y - r, y2 = q.y + r; if (q.k === 'torre') { y1 = q.y; y2 = q.y + Math.min(420, 40 + q.n * 45) * U; } else if (q.k === 'clon' || q.k === 'onda') { y1 = q.y; y2 = q.y + (q.k === 'onda' ? 60 : 120) * U; }
        if (!(q.x - r < z[1] && q.x + r > z[0] && y1 < z[3] && y2 > z[2])) continue; let dir = q.vx ? Math.sign(q.vx) : v.x >= q.x ? 1 : -1; if (q.k === 'mega' && q.l > 1) dir = v.x > q.x ? -1 : 1;
        const w = hurt(s, q.o, k, q, dir, 1); if (!w) continue; q.h |= 1 << k;
        if (q.k === 'mega') { if (q.l > 1 && v.st === 'hit') { v.ka = q.vx > 0 ? 8 : 172; v.ks = Math.abs(q.vx) + 40; v.stn = 12; v.hl = 2; } }
        else if (q.k === 'pelota') { q.vx = -dv(q.vx, 2); q.vy = 900; q.w = 16; } else if (q.k === 'tiki') { if (--q.n <= 0) q.l = 0; else { q.vy = 1000; q.vx = -q.vx; } }
        else if (q.k !== 'boom' && q.k !== 'torre' && q.k !== 'caja' && q.k !== 'golpe' && q.k !== 'onda') { q.l = 0; }
        if (q.k === 'trampa') emit(s, 'trap', { i: k, x: v.x, y: v.y });
      }
      if (Math.abs(q.x) > b[0] + 20000 || q.y < b[2] - 10000) q.l = 0;
    }
    s.pj = s.pj.filter(q => q.l > 0); for (const q of s.pl) q.l--; s.pl = s.pl.filter(q => q.l > 0);
  }
  /* ---------- objetos y empanadas ---------- */
  const LOOT = ['mate', 'pizza', 'joystick', 'chancla', 'birra', 'pelota', 'mate', 'chancla'];
  function things(s, S) {
    const n8 = s.p.length > 4, e = ARENAS[s.ar].e; // con más gente caen más cosas
    if (s.itm && s.ph === 'fight' && !s.md && --s.ni <= 0) { s.ni = n8 ? 230 + rnd(s, 170) : 380 + rnd(s, 280); const k = LOOT[rnd(s, LOOT.length)], x = (rnd(s, 1000) - 500) * 10 * e; if (k === 'pelota') s.pj.push({ k: 'pelota', o: -1, te: -1, x, y: 760 * U, vx: 0, vy: 0, l: 900, d: 9, a: 48, b: 34, s: 62, r: 26, h: 0, w: 0, fz: 0, n: 0, di: 1, gr: 0 }); else if (s.it.length < (n8 ? 9 : 5)) drop(s, k, x, 760 * U, 0, 0); }
    if (s.ru === 'empanadas' && s.ph === 'fight' && !s.md && s.c % (n8 ? 95 : 170) === 60) { let n = 0; for (const p of s.p) n += p.em; for (const q of s.it) if (q.k === 'empanada') n++; if (n < (n8 ? 10 + s.p.length * 2 : 16)) { drop(s, 'empanada', (rnd(s, 120) - 60) * U, 520 * U, (rnd(s, 700) - 350), 700); emit(s, 'bake', { x: 0, y: 520 * U }); } }
    const b = blast(s);
    for (const q of s.it) {
      q.l--; const y0 = q.y; q.vy = Math.max(-900, q.vy - 45); q.x += q.vx; q.y += q.vy; const r = 16 * U, z = q.vy <= 0 ? S.filter(z => q.x >= z.a && q.x <= z.b && y0 - r >= z.y && q.y - r <= z.y).sort((a, c) => c.y - a.y)[0] : null; if (z) { q.y = z.y + r; q.vx = to(q.vx, 0, 60) + z.dx; if (z.dx) q.x += 0; q.vy = q.vy < -500 ? dv(-q.vy, 3) : 0; if (z.dx) q.vx = z.dx; }
      if (q.y < b[2]) { if (q.k === 'empanada') { q.x = (rnd(s, 200) - 100) * U; q.y = 520 * U; q.vx = 0; q.vy = 0; } else q.l = 0; }
      for (let k = 0; k < s.p.length && q.l > 0; k++) {
        const p = s.p[k]; if (p.out || p.st === 'rsp' || p.st === 'hit' || p.st === 'dn' || p.st === 'gd' || Math.abs(p.x - q.x) > (PW + 22) * U || q.y < p.y - 2000 || q.y > p.y + (PH + 10) * U || (q.k === 'chancla' && p.ho) || (q.k === 'empanada' && q.l > 1470)) continue; q.l = 0; emit(s, 'pick', { i: k, a: q.k, x: q.x, y: q.y });
        if (q.k === 'mate') p.pc = Math.max(0, p.pc - 30); else if (q.k === 'pizza') p.pc = Math.max(0, p.pc - 15); else if (q.k === 'joystick') p.me = Math.min(1000, p.me + 450); else if (q.k === 'birra') p.pw = 480; else if (q.k === 'chancla') p.ho = 1; else p.em++;
      }
    }
    s.it = s.it.filter(q => q.l > 0);
  }
  /* ---------- quién sale volando y quién gana ---------- */
  function outs(s) {
    const b = blast(s);
    s.p.forEach((p, i) => {
      if (p.out || !(Math.abs(p.x) > b[0] || p.y < b[2] || (p.y > b[1] && p.st === 'hit' && p.ks > 0))) return; free(s, i);
      const a = p.lt > 0 ? p.lh : -1, dead = s.ph === 'fight' && !s.tr; emit(s, 'out', { i, a, x: cl(p.x, -b[0], b[0]), y: cl(p.y, b[2], b[1]), d: p.y > b[1] ? 1 : p.y < b[2] ? 3 : p.x > 0 ? 0 : 2 });
      if (dead) { if (s.ru === 'vidas' || s.md) p.li--; p.ko++; if (a >= 0) s.p[a].sc++; else if (s.ru === 'bajas' && !s.md) p.sc--; }
      for (let k = 0; k < p.em; k++) drop(s, 'empanada', cl(p.x, -42000, 42000), 430 * U, (k * 2 - p.em + 1) * 130, 600 + (k % 3) * 150); p.em = 0; p.out = dead && p.li <= 0 ? 2 : 1; if (p.out === 2) p.of = s.f; p.rt = 62; p.ks = p.vx = p.vy = 0; p.x = 0; p.y = 2000 * U; p.st = 'air'; p.pc = p.out === 2 ? p.pc : 0;
    });
  }
  const sum = (s, k) => { const t = {}; for (const p of s.p) t[p.te] = (t[p.te] || 0) + p[k]; return t; };
  const best = t => { const L = Object.entries(t).sort((a, b) => b[1] - a[1]); return L.length < 2 || L[0][1] > L[1][1] ? [+L[0][0]] : L.filter(x => x[1] === L[0][1]).map(x => +x[0]); };
  function finish(s, w) { s.ph = 'end'; s.pt = 0; s.w = w; emit(s, 'over', { i: w }); }
  function rules(s) {
    if (s.tr) { s.tm = LIM.vidas; for (const p of s.p) p.me = 1000; return; } const live = [...new Set(s.p.filter(p => p.out !== 2).map(p => p.te))];
    if (live.length < 2 && (s.ru === 'vidas' || s.md)) return finish(s, live.length ? live[0] : -1);
    if (s.ru === 'empanadas' && !s.md) {
      const L = best(sum(s, 'em')), n = sum(s, 'em')[L[0]]; if (L.length === 1 && n >= meta(s)) { if (s.ht !== L[0]) { s.ht = L[0]; s.hc = 600; emit(s, 'hold', { i: L[0] }); } else if (--s.hc <= 0) return finish(s, L[0]); else if (s.hc % 60 === 0 && s.hc <= 300) emit(s, 'beep', { n: s.hc / 60 }); } else if (s.ht >= 0) { s.ht = -1; s.hc = 0; }
    }
    if (s.md) { if (s.pt++ > 420 && s.bz < 1000) s.bz++; return; }
    if (--s.tm > 0) { if (s.tm <= 300 && s.tm % 60 === 0) emit(s, 'beep', { n: s.tm / 60 }); return; }
    let L; if (s.ru === 'vidas') { const t = {}; for (const p of s.p) t[p.te] = (t[p.te] || 0) + p.li * 1000 - (p.out ? 0 : p.pc); L = best(t); } else L = best(sum(s, s.ru === 'bajas' ? 'sc' : 'em'));
    if (L.length === 1) return finish(s, L[0]);
    s.md = 1; s.pt = 0; s.pj = []; s.it = []; emit(s, 'sudden', {}); const A = ARENAS[s.ar]; // empate: muerte súbita
    s.p.forEach((p, i) => { free(s, i); const x = A.sp[i]; if (!L.includes(p.te)) { if (p.out !== 2) { p.of = s.f; p.vl = p.li * 1000 - (p.out ? 0 : p.pc); } p.out = 2; p.li = 0; p.y = 2000 * U; return; } Object.assign(p, { out: 0, li: 1, pc: 120, x: x * U, y: top(A, x) * U, vx: 0, vy: 0, ks: 0, g: 1, st: 'id', sf: 0, hl: 0, inv: 60, em: 0, dj: 1, lt: 0, lh: -1, gp: -1 }); });
  }
  function step(s, I) {
    s.ev = []; s.f++;
    if (s.frz > 0) { s.frz--; s.p.forEach((p, i) => { const nw = I[i] & ~p.pi; p.pi = I[i]; if (nw & BUT && i !== s.fi) { p.bb |= nw & BUT; p.bt = 8; } }); return; }
    s.c++; const S = surf(s);
    if (s.ph === 'intro') { s.pt++; if (s.pt === 1) emit(s, 'round', { n: 0 }); if (s.pt >= 100) { s.ph = 'fight'; s.pt = 0; emit(s, 'fight', {}); s.p.forEach((p, i) => { p.pi = I[i]; p.sf = 0; }); } }
    if (s.ph === 'end') { s.pt++; if (s.pt === 40) { emit(s, 'winpose', { i: s.p.findIndex(p => p.te === s.w && !p.out) }); s.p.forEach(p => { if (p.out !== 0) return; free(s, s.p.indexOf(p)); p.hl = 0; p.ks = 0; if (p.st === 'lg' || p.st === 'cl') { mount(s, p); } set(p, p.te === s.w ? 'win' : 'lose'); }); } if (s.pt === 170) emit(s, 'match', { i: s.w }); }
    s.p.forEach((p, i) => upd(s, p, i, s.ph === 'fight' ? I[i] : 0, S));
    if (s.ph !== 'intro') { strikes(s); flying(s, S); things(s, S); outs(s); } if (s.ph === 'fight') rules(s);
  }
  return { make, step, clone, hash, ARENAS, PK, PM, mo, surf, softX, blast, meta, foes, LIM, PH, PW, under };
})();
