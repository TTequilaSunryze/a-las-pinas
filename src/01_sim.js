/* ===== MOTOR DE PELEA (determinista) =====
   Todo es entero (centésimas de píxel) y sin azar externo: las dos PCs
   calculan exactamente la misma pelea a partir de los mismos botones. */
const U = 100, HALF = 900 * U, MAXSEP = 980 * U, GR = 90;
const B = { U: 1, D: 2, L: 4, R: 8, LP: 16, HP: 32, LK: 64, HK: 128, BL: 256, SP: 512, SU: 1024, TH: 2048, TA: 4096, TG: 8192 };
const ROUND_TIME = 80 * 60, MAXJUG = 7;

/* H: ventana de golpe. box = [x0,x1,y0,y1] en px, x hacia adelante, y hacia arriba. */
function H(f, t, dmg, box, o) {
  return Object.assign({ f, t, dmg, box, g: 'm', st: 16, bs: 12, kb: 500, hs: 8, pw: 0 }, o || {});
}
const heavy = { st: 21, bs: 15, kb: 850, hs: 11, pw: 1 };
const hv = o => Object.assign({}, heavy, o || {});

function normals() {
  return {
    LP: { len: 16, cls: 1, an: 'jab', h: [H(6, 8, 28, [20, 132, 175, 235], { hs: 6, kb: 420 })] },
    HP: { len: 28, cls: 2, an: 'cross', mv: [[5, 9, 350]], h: [H(9, 12, 68, [20, 150, 165, 238], hv())] },
    LK: { len: 20, cls: 1, an: 'shin', h: [H(7, 9, 34, [10, 134, 35, 115], { hs: 7, kb: 460 })] },
    HK: { len: 33, cls: 2, an: 'round', h: [H(12, 15, 84, [10, 162, 130, 235], hv({ kb: 1050 }))] },
    cLP: { len: 16, cls: 1, c: 1, an: 'cjab', h: [H(6, 8, 24, [20, 128, 110, 180], { hs: 6, kb: 420 })] },
    cHP: { len: 37, cls: 2, c: 1, an: 'upper', h: [H(9, 13, 78, [0, 92, 110, 330], hv({ lv: 1720, lvx: 260 }))] },
    cLK: { len: 17, cls: 1, c: 1, an: 'cshin', h: [H(6, 8, 26, [20, 138, 0, 55], { g: 'l', hs: 6, kb: 420 })] },
    cHK: { len: 35, cls: 2, c: 1, an: 'sweep', h: [H(10, 12, 74, [20, 160, 0, 55], hv({ g: 'l', kd: 1 }))] },
    bHP: { len: 43, cls: 2, an: 'hammer', mv: [[14, 21, 420]], h: [H(21, 24, 76, [10, 146, 80, 270], hv({ g: 'h', st: 24 }))] },
    jLP: { len: 99, cls: 1, an: 'jlp', air: 1, h: [H(5, 18, 40, [10, 110, 90, 200], { g: 'h', st: 18 })] },
    jHP: { len: 99, cls: 2, an: 'jhp', air: 1, h: [H(8, 14, 74, [0, 124, 60, 210], hv({ g: 'h', st: 24, kb: 600 }))] },
    jLK: { len: 99, cls: 1, an: 'jlk', air: 1, h: [H(5, 20, 42, [-10, 96, 20, 110], { g: 'h', st: 18 })] },
    jHK: { len: 99, cls: 2, an: 'jhk', air: 1, h: [H(9, 15, 78, [0, 138, 30, 120], hv({ g: 'h', st: 24, kb: 650 }))] },
    th: { len: 34, cls: 2, an: 'grab', th: { f: 6, t: 8, r: 112, dmg: 120, T: 28 } },
    ta: { len: 70, cls: 0, an: 'taunt', taunt: 1 }
  };
}

const KITS = [
  { // 0 — EQUILIBRADO
    key: 'equilibrado', hp: 1000, pow: 100, wf: 430, wb: 330, dash: 1500,
    m: Object.assign(normals(), {
      sN: { len: 44, cls: 3, an: 'cast', pr: [{ f: 14, k: 'item', x: 95, y: 175, vx: 880, life: 130, w: 30, h: 30, hits: 1, max: 1, hit: H(0, 0, 70, null, { st: 20, bs: 15, kb: 750, hs: 8, pw: 1 }) }] },
      sF: { len: 45, cls: 3, an: 'charge', mv: [[8, 22, 1250]], h: [H(10, 22, 92, [0, 104, 80, 250], hv({ kd: 1, kb: 1100, bs: 18 }))] },
      sD: { len: 40, cls: 3, an: 'rise', inv: [1, 8], ju: { f: 6, vy: 1950, vx: 260 }, lr: 20, h: [H(5, 9, 58, [0, 90, 100, 320], hv({ lv: 1500, lvx: 200 })), H(12, 20, 52, [0, 90, 120, 340], hv({ lv: 1300, lvx: 400 }))] },
      sB: { len: 46, cls: 3, an: 'spin', ju: { f: 8, vy: 620, vx: 640, g: 34 }, lr: 9, h: [H(10, 13, 36, [-20, 146, 90, 190], { hs: 7, st: 22, bs: 16, kb: 300, pw: 1 }), H(19, 22, 36, [-20, 146, 90, 190], { hs: 7, st: 22, bs: 16, kb: 300, pw: 1 }), H(28, 31, 44, [-20, 146, 80, 190], hv({ kd: 1 }))] },
      su: { len: 74, cls: 4, an: 'castbig', inv: [1, 10], pr: [{ f: 16, k: 'mega', x: 130, y: 165, vx: 1050, life: 120, w: 75, h: 75, hits: 7, max: 9, hit: H(0, 0, 52, null, { st: 26, bs: 16, kb: 520, hs: 5, pw: 2, su: 1, last: { lv: 1500, lvx: 700 } }) }] }
    })
  },
  { // 1 — TANQUE
    key: 'tanque', hp: 1030, pow: 100, wf: 340, wb: 270, dash: 1300,
    m: Object.assign(normals(), {
      sN: { len: 50, cls: 3, an: 'pound', h: [H(17, 20, 55, [0, 120, 0, 90], hv({ g: 'l', lv: 1200, lvx: 200 }))], pr: [{ f: 17, k: 'onda', x: 110, y: 0, vx: 950, life: 46, w: 34, h: 60, hits: 1, max: 1, hit: H(0, 0, 48, null, hv({ g: 'l', kd: 1 })) }] },
      sF: { len: 56, cls: 3, an: 'charge', arm: [6, 22], mv: [[13, 28, 1100]], h: [H(15, 28, 84, [0, 108, 60, 250], hv({ kd: 1, kb: 1300, bs: 18 }))] },
      sD: { len: 50, cls: 3, an: 'grab', th: { f: 8, t: 11, r: 128, dmg: 160, T: 46, cmd: 1 } },
      sB: { len: 60, cls: 3, an: 'flop', ju: { f: 7, vy: 1700, vx: 720 }, lr: 18, h: [H(17, 60, 86, [-50, 80, -10, 110], hv({ g: 'h', kd: 1 }))] },
      su: { len: 62, cls: 4, an: 'grabrun', arm: [1, 24], armN: 1, mv: [[7, 22, 1300]], th: { f: 9, t: 23, r: 108, dmg: 250, T: 96, cmd: 1, su: 1 } }
    })
  },
  { // 2 — VELOZ
    key: 'veloz', hp: 945, pow: 96, wf: 540, wb: 420, dash: 1850,
    m: Object.assign(normals(), {
      sN: { len: 50, cls: 3, an: 'flurry', mv: [[6, 30, 260]], h: [0, 1, 2, 3, 4].map(k => H(8 + k * 5, 10 + k * 5, 20, [10, 138, 120, 240], { hs: 4, st: 19, bs: 14, kb: 170, pw: 0 })).concat([H(33, 35, 46, [10, 146, 120, 240], hv({ kd: 1 }))]) },
      sF: { len: 44, cls: 3, an: 'slide', mv: [[6, 22, 1350]], h: [H(7, 22, 80, [0, 116, 0, 60], hv({ g: 'l', kd: 1 }))] },
      sD: { len: 40, cls: 3, an: 'flip', inv: [1, 7], ju: { f: 5, vy: 1550, vx: -80 }, lr: 16, h: [H(6, 15, 96, [-10, 100, 90, 340], hv({ lv: 1350, lvx: 380 }))] },
      sB: { len: 46, cls: 3, an: 'tele', tp: 15, inv: [5, 20], h: [H(23, 27, 80, [10, 132, 120, 240], hv({ st: 26, kb: 500 }))] },
      su: { len: 84, cls: 4, an: 'rush', inv: [1, 12], mv: [[3, 14, 1900], [15, 58, 330]], h: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => H(9 + k * 5, 12 + k * 5, 30, [-10, 150, 60, 260], { hs: 3, st: 24, bs: 15, kb: 200, pw: 1, su: 1 })).concat([H(57, 61, 110, [-10, 150, 60, 330], hv({ lv: 1900, lvx: 500, pw: 2, su: 1 }))]) }
    })
  },
  { // 3 — TIRADOR
    key: 'tirador', hp: 990, pow: 104, wf: 400, wb: 380, dash: 1550,
    m: Object.assign(normals(), {
      sN: { len: 38, cls: 3, an: 'throw', pr: [{ f: 12, k: 'item', x: 90, y: 190, vx: 1200, life: 110, w: 26, h: 26, hits: 1, max: 1, hit: H(0, 0, 56, null, { st: 18, bs: 13, kb: 650, hs: 7, pw: 1 }) }] },
      sF: { len: 44, cls: 3, an: 'lob', pr: [{ f: 16, k: 'item', x: 60, y: 250, vx: 760, vy: 1500, g: 75, life: 140, w: 30, h: 30, hits: 1, max: 1, hit: H(0, 0, 82, null, hv({ g: 'h', kd: 1 })) }] },
      sD: { len: 40, cls: 3, an: 'plant', pr: [{ f: 16, k: 'trampa', x: 80, y: 0, vx: 0, life: 480, w: 34, h: 40, hits: 1, max: 1, arm: 24, hit: H(0, 0, 72, null, hv({ lv: 1650, lvx: 120 })) }] },
      sB: { len: 40, cls: 3, an: 'backshot', inv: [1, 8], mv: [[2, 14, -1150]], pr: [{ f: 18, k: 'item', x: 90, y: 150, vx: 1050, life: 110, w: 26, h: 26, hits: 1, max: 2, hit: H(0, 0, 48, null, { st: 18, bs: 13, kb: 650, hs: 7, pw: 1 }) }] },
      su: { len: 92, cls: 4, an: 'rain', inv: [1, 14], pr: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => ({ f: 18 + k * 6, k: 'item', rain: [0, -60, 50, -20, 80, -90, 20, 0, 40][k], x: 0, y: 720, vx: 0, vy: -900, g: 60, life: 90, w: 36, h: 40, hits: 1, max: 12, big: 1, hit: H(0, 0, 46, null, { g: 'm', st: 24, bs: 16, kb: 120, hs: 5, pw: 1, su: 1, last: k === 8 ? { lv: 1500, lvx: 200 } : null }) })) }
    })
  },
  { // 4 — TÉCNICO
    key: "tecnico", hp: 1000, pow: 103, wf: 450, wb: 350, dash: 1600,
    m: Object.assign(normals(), {
      sN: { len: 42, cls: 3, an: "throw", pr: [{ f: 13, k: "item", x: 92, y: 165, vx: 1350, ax: 18, life: 170, w: 36, h: 24, hits: 2, max: 1, hit: H(0, 0, 44, null, { st: 20, bs: 14, kb: 480, hs: 7, pw: 1 }) }] },
      sF: { len: 52, cls: 3, an: "chilena", ju: { f: 8, vy: 1300, vx: 560 }, lr: 15, h: [H(15, 25, 98, [-20, 124, 70, 300], hv({ g: "h", kd: 1 }))] },
      sD: { len: 40, cls: 3, an: "head", inv: [1, 7], ju: { f: 6, vy: 1780, vx: 430 }, lr: 19, h: [H(6, 17, 92, [0, 88, 130, 320], hv({ lv: 1450, lvx: 350 }))] },
      sB: { len: 44, cls: 3, an: "kickball", pr: [{ f: 14, k: "item2", x: 80, y: 50, vx: 1020, vy: 1700, g: 80, life: 140, w: 28, h: 28, hits: 1, max: 1, hit: H(0, 0, 78, null, hv({ kd: 1 })) }] },
      su: { len: 88, cls: 4, an: "kicks", inv: [1, 12], pr: [0, 1, 2, 3, 4, 5, 6].map(k => ({ f: 14 + k * 8, k: "item2", x: 85, y: [60, 190, 110, 60, 200, 120, 160][k], vx: 1700, life: 90, w: 30, h: 34, hits: 1, max: 14, hit: H(0, 0, 58, null, { st: 26, bs: 16, kb: 260, hs: 5, pw: 1, su: 1, last: k === 6 ? { lv: 1700, lvx: 800, pw: 2 } : null }) })) }
    })
  }
];
for (const K of KITS) for (const id in K.m) K.m[id].id = id;

/* Modos: duel = 1 vs 1 · team = 2 vs 2 · ffa = todos contra todos (3 o 4).
   te = equipo de cada peleador. Nadie puede pegarle a uno de su equipo. */
const teamsOf = (gm, n) => Array.from({ length: n }, (_, i) => gm === 'team' ? (i * 2 < n ? 0 : 1) : i);
const MAXSEPN = 1300 * U, TIMEN = 99 * 60;
/* Ajuste por estilo cuando pelean 3 o 4 (tirar de lejos rinde más y pegar de cerca, menos): % de vida y % de daño, en el orden de KITS */
const MANY = { hp: [100, 107, 108, 95, 102], pow: [102, 104, 108, 95, 102] };
const power = (s, p) => s.p.length > 2 ? (KITS[p.kit].pow * MANY.pow[p.kit] / 100) | 0 : KITS[p.kit].pow;

function newFighter(kit, x, face, fin, te) {
  const K = KITS[kit];
  return {
    kit, fin: fin || 0, x: x * U, y: 0, vx: 0, vy: 0, g: GR, face, hp: K.hp, hpm: K.hp, me: 0,
    st: 'intro', sf: 0, mv: '', hc: 0, con: 0, stun: 0, c: 0, jug: 0, cmb: 0, cdm: 0, ch: 0, bb: 0, bt: 0, ip: 0, pr: 0, d: 5,
    hs: 0, inv: 0, tf: 0, tb: 0, arm: 0, hl: 0, tk: '', ld: 0, hi: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
    te, tg: 0, tl: 0, vi: 0, gr: 0, by: -1, out: 0 // equipo, rival en la mira, mira fija, a quién agarra, quién lo agarra, quién lo volteó, eliminado
  };
}
/* Lugares de largada. En equipos rota quién va adelante; en todos contra todos rota el del medio. */
function lineup(L, te, rd, rot) {
  const n = L.length, X = n === 2 ? [-190, 190] : n === 3 ? [-330, 0, 330] : [-430, -150, 150, 430];
  const pos = i => n === 2 ? X[i] : te[0] === te[1] ? (te[i] ? 1 : -1) * ((i + rd) % 2 ? 190 : 370) : X[(i + rd - 1 + rot) % n];
  const p = L.map((f, i) => newFighter(f.kit, pos(i), 1, f.fin, te[i]));
  if (n > 2) for (const q of p) q.hp = q.hpm = (q.hpm * MANY.hp[q.kit] / 100) | 0;
  p.forEach((a, i) => { let b = -1; for (let k = 0; k < n; k++) { const j = (k + rd + rot) % n, o = p[j]; if (o.te !== a.te && (b < 0 || Math.abs(o.x - a.x) < Math.abs(p[b].x - a.x))) b = j; } a.tg = b; a.face = p[b].x > a.x ? 1 : -1; });
  return p;
}
function newMatch(L, te, rot) {
  te = te || teamsOf("duel", 2); rot = rot | 0; // rot: sorteo de quién larga en el medio
  return { f: 0, ph: 'intro', pt: 0, rd: 1, tm: L.length > 2 ? TIMEN : ROUND_TIME, win: te.map(() => 0), sc: te.map(() => 0), w: -1, wi: -1, li: -1, slow: 0, frz: 0, frw: 0, fin: -1, pid: 1, rot, p: lineup(L, te, 1, rot), pj: [], ev: [] };
}
function cloneS(s) {
  const n = Object.assign({}, s);
  n.win = s.win.slice(); n.sc = s.sc.slice(); n.p = s.p.map(q => { const c = Object.assign({}, q); c.hi = q.hi.slice(); return c; }); n.pj = s.pj.map(o => Object.assign({}, o)); n.ev = [];
  return n;
}
function hashS(s) {
  let h = 2166136261;
  const a = v => { h ^= v | 0; h = Math.imul(h, 16777619); };
  const t = x => { for (let i = 0; i < x.length; i++) a(x.charCodeAt(i)); };
  a(s.f); t(s.ph); a(s.pt); a(s.rd); a(s.tm); for (const w of s.win) a(w); for (const w of s.sc) a(w); a(s.slow); a(s.frz); a(s.w); a(s.wi); a(s.li);
  for (const p of s.p) { for (const k in p) { const v = p[k]; if (typeof v === 'number') a(v); else if (typeof v === 'string') t(v); else for (const e of v) a(e); } }
  for (const q of s.pj) { a(q.x); a(q.y); a(q.vx); a(q.vy); a(q.life); a(q.hits); a(q.o); a(q.lt); }
  return h >>> 0;
}

const neutral = p => p.st === 'idle' || p.st === 'wf' || p.st === 'wb' || p.st === 'cr' || p.st === 'gd';
const mvd = p => KITS[p.kit].m[p.mv];
const emit = (s, k, o) => s.ev.push(Object.assign({ k }, o || {}));
function go(p, st) { p.st = st; p.sf = 0; if (st !== 'atk') p.mv = ''; }

function readInput(p, inp) {
  p.pr = inp & ~p.ip; p.ip = inp;
  const fwd = p.face > 0 ? B.R : B.L, bck = p.face > 0 ? B.L : B.R;
  const x = (inp & fwd ? 1 : 0) - (inp & bck ? 1 : 0), y = (inp & B.U ? 1 : 0) - (inp & B.D ? 1 : 0);
  const pd = p.d; p.d = 5 + x + y * 3;
  p.hi.shift(); p.hi.push(p.d);
  if (p.tf > 0) p.tf--; if (p.tb > 0) p.tb--;
  p.tap = 0;
  if (p.d === 6 && pd !== 6) { if (p.tf > 0) p.tap = 1; p.tf = 13; }
  if (p.d === 4 && pd !== 4) { if (p.tb > 0) p.tap = -1; p.tb = 13; }
  const btn = p.pr & ~(B.U | B.D | B.L | B.R | B.BL | B.TG);
  if (btn) { p.bb = btn | (p.bt > 4 ? p.bb : 0); p.bt = 8; }
  else if (p.bt > 0 && --p.bt === 0) p.bb = 0;
}
/* Movimientos clásicos: 236 (cuarto adelante), 214 (cuarto atrás), 623 (dragón) */
function motion(hi) {
  const n = hi.length, last = hi[n - 1];
  let i;
  if (last === 3 || last === 2) {
    i = n - 1; while (i >= 0 && hi[i] === 3) i--;
    if (i >= 0 && hi[i] === 2) { while (i >= 0 && (hi[i] === 2 || hi[i] === 3)) i--; while (i >= 0 && hi[i] === 5) i--; if (i >= 0 && hi[i] === 6) return 623; }
  }
  for (i = n - 1; i >= n - 7; i--) if (hi[i] === 6 || hi[i] === 4) {
    const e = hi[i], dg = e === 6 ? 3 : 1; let j = i;
    while (j >= 0 && hi[j] === e) j--;
    let saw = 0; while (j >= 0 && hi[j] === dg) { j--; saw = 1; }
    if (j >= 0 && hi[j] === 2) return e === 6 ? 236 : 214;
    if (!saw) break; break;
  }
  return 0;
}
function pick(p) {
  const b = p.bb, d = p.d; if (!b) return '';
  if (p.y > 0) return b & B.HK ? 'jHK' : b & B.HP ? 'jHP' : b & B.LK ? 'jLK' : b & B.LP ? 'jLP' : '';
  if (((b & B.SU) || ((b & B.SP) && (b & B.HP))) && p.me >= 1000) return 'su';
  if ((b & B.TH) || ((b & B.LP) && (b & B.LK))) return 'th';
  if (b & B.SP) return d <= 3 ? 'sD' : (d === 6 || d === 9) ? 'sF' : (d === 4 || d === 7) ? 'sB' : 'sN';
  const P = b & (B.LP | B.HP), K = b & (B.LK | B.HK);
  if (P || K) { const m = motion(p.hi); if (m === 623 && P) return 'sD'; if (m === 236) return P ? 'sN' : 'sF'; if (m === 214) return 'sB'; }
  if (b & B.HK) return d <= 3 ? 'cHK' : 'HK';
  if (b & B.HP) return d <= 3 ? 'cHP' : d === 4 ? 'bHP' : 'HP';
  if (b & B.LK) return d <= 3 ? 'cLK' : 'LK';
  if (b & B.LP) return d <= 3 ? 'cLP' : 'LP';
  if (b & B.TA) return 'ta';
  return '';
}
function facing(p, o) { if (p.x !== o.x) { const f = o.x > p.x ? 1 : -1; if (f !== p.face) { p.face = f; } } }
/* Con más de dos peleadores: mira al rival más cercano, sin cambiar a cada rato.
   El botón "cambiar de rival" (TG) pasa al siguiente y lo deja fijo un rato. */
const gap = (a, b) => Math.abs(a.x - b.x) + (Math.abs(a.y - b.y) >> 1);
function aim(s, i) {
  const p = s.p[i], P = s.p, n = P.length; if (n === 2) return;
  const ok = j => P[j].te !== p.te && !P[j].out;
  if (p.tl > 0) p.tl--;
  if (p.pr & B.TG) for (let k = 1; k < n; k++) { const j = (p.tg + k) % n; if (ok(j)) { p.tg = j; p.tl = 150; emit(s, 'aim', { i }); return; } }
  let b = -1; for (let j = 0; j < n; j++) if (ok(j) && (b < 0 || gap(p, P[j]) < gap(p, P[b]))) b = j;
  if (b < 0 || b === p.tg) return;
  if (!ok(p.tg)) { p.tg = b; p.tl = 0; } else if (p.tl === 0 && neutral(p) && gap(p, P[b]) * 10 < gap(p, P[p.tg]) * 7) p.tg = b;
}
function startMove(s, i, id) {
  const p = s.p[i], o = s.p[p.tg], m = KITS[p.kit].m[id];
  if (p.y <= 0) facing(p, o);
  if (m.cls === 1 && p.st === 'atk') p.ch++; else if (p.st !== 'atk') p.ch = 0;
  go(p, 'atk'); p.mv = id; p.hc = 0; p.con = 0; p.c = m.c ? 1 : 0; p.bb = 0; p.bt = 0;
  p.arm = m.arm ? (m.armN || 1) : 0;
  if (id === 'su') { p.me -= 1000; s.frz = s.p.length > 2 ? 34 : 46; s.frw = i; emit(s, 'super', { i, x: p.x, y: p.y + 170 * U, d: s.frz }); }
  else if (m.cls === 3) { p.me = Math.min(1000, p.me + 12); emit(s, 'sp', { i }); }
  else if (m.taunt) emit(s, 'taunt', { i });
  else emit(s, 'sw', { i, pw: m.cls });
}

function hurtBox(p) {
  const x = p.x, y = p.y;
  if (p.st === 'lau') return [x - 60 * U, x + 60 * U, y - 5 * U, y + 170 * U];
  if (y > 0) return [x - 44 * U, x + 44 * U, y + 25 * U, y + 265 * U];
  const crouch = p.c || p.st === 'cr';
  const h = crouch ? 185 : 285;
  return [x - 46 * U, x + 46 * U, 0, h * U];
}
function hitBox(p, b) {
  const x0 = p.x + p.face * b[0] * U, x1 = p.x + p.face * b[1] * U;
  return [Math.min(x0, x1), Math.max(x0, x1), p.y + b[2] * U, p.y + b[3] * U];
}
const over = (a, b) => a[0] < b[1] && a[1] > b[0] && a[2] < b[3] && a[3] > b[2];
function vulnerable(p) {
  if (p.inv > 0 || p.out) return false;
  switch (p.st) { case 'down': case 'up': case 'thr': case 'tw': case 'win': case 'lose': case 'intro': return false; }
  if (p.st === 'lau' && p.jug >= MAXJUG) return false;
  if (p.st === 'atk') { const m = mvd(p); if (m.inv && p.sf >= m.inv[0] && p.sf <= m.inv[1]) return false; }
  return true;
}
const SCALE = [100, 100, 86, 76, 66, 56, 48, 41, 35, 30, 26], GANG = 12;

function applyHit(s, ai, oi, h, hx, hy, dir, proj) {
  const p = s.p[ai], o = s.p[oi], many = s.p.length > 2;
  const cls = proj ? 3 : mvd(p).cls;
  const low = o.d <= 3, back = many ? !!(o.ip & (dir > 0 ? B.R : B.L)) : o.d === 4 || o.d === 1 || o.d === 7;
  const canBlock = o.y <= 0 && (neutral(o) || o.st === 'blk') && (back || (o.ip & B.BL)) && !(h.g === 'l' && !low) && !(h.g === 'h' && low);
  const atWall = Math.abs(o.x) >= HALF - 42 * U;
  p.con = 1;
  if (!proj) p.hs = h.hs;
  o.hs = h.hs;
  if (many && o.tl === 0) o.tg = ai; // el que te pega pasa a ser tu rival
  let dmg = (h.dmg * power(s, p) / 100) | 0;
  if (p.hp * 5 < p.hpm) dmg = (dmg * 115 / 100) | 0;
  if (canBlock) {
    go(o, 'blk'); o.c = low ? 1 : 0; o.stun = h.bs; o.vx = (dir * h.kb * 9 / 10) | 0;
    if (cls >= 3) o.hp = Math.max(1, o.hp - ((dmg / 8) | 0));
    if (atWall && !proj) p.vx = -dir * h.kb;
    p.me = Math.min(1000, p.me + 8 + (dmg / 5 | 0)); o.me = Math.min(1000, o.me + 6 + (dmg / 5 | 0));
    emit(s, 'block', { i: oi, x: hx, y: hy, pw: h.pw });
    return;
  }
  if (o.st === 'atk' && o.arm > 0) {
    const m = mvd(o);
    if (m.arm && o.sf >= m.arm[0] && o.sf <= m.arm[1]) {
      o.arm--; o.hp = Math.max(1, o.hp - ((dmg * 6 / 10) | 0)); emit(s, 'armor', { i: oi, x: hx, y: hy }); return;
    }
  }
  const inCombo = o.st === 'hit' || o.st === 'lau';
  if (inCombo) o.cmb++; else { o.cmb = 1; o.cdm = 0; o.jug = 0; }
  const counter = !inCombo && o.st === 'atk' && mvd(o).cls > 0 && (!mvd(o).h || o.sf < mvd(o).h[0].f);
  let sc = SCALE[o.cmb - 1] || 22; if (h.su) sc = Math.max(sc, 48);
  dmg = Math.max(1, (dmg * sc / 100) | 0);
  if (counter) dmg = (dmg * 12 / 10) | 0;
  const wasDizzy = o.st === 'dz', gang = many && o.cmb >= GANG; // entre dos no te pueden tener encerrado para siempre
  o.hp = Math.max(0, o.hp - dmg); o.cdm += dmg; o.by = ai;
  if (cls < 4 && !h.su) p.me = Math.min(1000, p.me + 8 + (dmg * 8 / 10 | 0));
  o.me = Math.min(1000, o.me + (dmg * 6 / 10 | 0));
  const crouched = o.c || o.st === 'cr';
  o.hl = hy - o.y > 165 * U ? 1 : 0;
  if (o.y > 0 || h.lv || h.kd || wasDizzy || gang) {
    const air = o.y > 0;
    go(o, 'lau'); o.jug++; o.c = 0;
    o.vy = h.lv ? h.lv - (o.jug > 1 ? o.jug * 90 : 0) : air ? Math.max(420, 980 - o.jug * 90) : 820;
    o.vx = dir * (h.lvx || (h.kb * 7 / 10) | 0); o.g = 70 + o.jug * 5; o.y = Math.max(o.y, 1);
    if (gang) o.jug = MAXJUG;
  } else {
    go(o, 'hit'); o.stun = h.st + (counter ? 4 : 0); o.vx = dir * h.kb; o.c = crouched ? 1 : 0;
  }
  if (atWall && !proj && p.y <= 0) p.vx = -dir * h.kb;
  emit(s, 'hit', { i: oi, a: ai, x: hx, y: hy, pw: h.pw, dmg, dir, lv: h.lv ? 1 : 0, n: o.cmb });
  if (counter) emit(s, 'counter', { i: ai });
}

function spawn(s, i, m, idx) {
  const p = s.p[i], o = s.p[p.tg], d = m.pr[idx];
  let n = 0; for (const q of s.pj) if (q.o === i && q.k === d.k) n++;
  if (n >= d.max) { emit(s, 'fizz', { i, x: p.x + p.face * d.x * U, y: p.y + d.y * U }); return; }
  const x = d.rain !== undefined ? Math.max(-HALF, Math.min(HALF, o.x + d.rain * U)) : p.x + p.face * d.x * U;
  s.pj.push({ id: s.pid++, o: i, k: d.k, x, y: p.y + d.y * U, vx: d.vx * p.face, vy: d.vy || 0, g: d.g || 0, life: d.life, hits: d.hits, cd: 0, sf: 0, w: d.w, h: d.h, arm: d.arm || 0, ax: d.ax || 0, big: d.big || 0, dir: p.face, lt: s.p.length === 2 ? 1 - i : -1, m: d.hit });
  emit(s, 'shoot', { i, x, y: p.y + d.y * U, kd: d.k });
}
function tryThrow(s, i, t) {
  const p = s.p[i]; let v = -1;
  for (let j = 0; j < s.p.length; j++) {
    const o = s.p[j]; if (o.te === p.te) continue;
    if (o.y > 0 || !vulnerable(o) || o.st === 'hit' || o.st === 'blk' || o.st === 'js') continue;
    if ((o.x - p.x) * p.face < -30 * U || Math.abs(o.x - p.x) > t.r * U) continue;
    if (v < 0 || Math.abs(o.x - p.x) < Math.abs(s.p[v].x - p.x)) v = j;
  }
  if (v < 0) return;
  const o = s.p[v];
  if (o.st === 'atk' && o.mv === 'th' && !t.cmd && o.sf <= 9) { techThrow(s, i, v); return; }
  const id = p.mv, back = p.d === 4 || p.d === 1 || p.d === 7;
  if (back && !t.su) p.face = -p.face;
  go(p, 'tw'); p.tk = id; p.vi = v; p.vx = 0; go(o, 'thr'); o.gr = i; o.vx = 0; o.vy = 0; o.face = -p.face; o.cmb = 0; o.cdm = 0; o.jug = 0; o.c = 0;
  emit(s, 'grab', { i });
}
function techThrow(s, i, v) {
  const p = s.p[i], o = s.p[v];
  o.y = 0;
  for (const q of [p, o]) { go(q, 'land'); q.ld = 14; q.vx = -q.face * 900; q.bb = 0; }
  emit(s, 'tech', { x: (p.x + o.x) >> 1, y: 190 * U });
}
function throwDamage(s, i, d, end) {
  const p = s.p[i], o = s.p[p.vi];
  const dmg = (d * power(s, p) / 100) | 0;
  o.hp = Math.max(0, o.hp - dmg); o.cmb++; o.cdm += dmg; o.by = i;
  p.me = Math.min(1000, p.me + (p.tk === 'su' ? 0 : (dmg / 2) | 0)); o.me = Math.min(1000, o.me + (dmg / 2 | 0));
  emit(s, 'hit', { i: p.vi, a: i, x: o.x, y: o.y + 60 * U, pw: end ? 2 : 1, dmg, dir: p.face, n: o.cmb, lv: 0 });
}
function updThrow(s, i) {
  const p = s.p[i], o = s.p[p.vi], t = KITS[p.kit].m[p.tk].th, f = p.sf;
  if (!t.cmd && f <= 8 && ((o.bb & B.TH) || ((o.ip & B.LP) && (o.ip & B.LK)))) { techThrow(s, i, p.vi); return; }
  let ox, oy;
  if (t.su) { // revoleo gigante: gira 3 veces y lanza
    const a = f % 24; ox = [120, 90, 0, -90, -120, -90, 0, 90][(a / 3) | 0]; oy = 60;
    if (f < 10) { ox = 60; oy = f * 5; }
    if (f === 34 || f === 58 || f === 80) { throwDamage(s, i, (t.dmg / 5) | 0, false); p.hs = o.hs = 4; }
  } else if (t.cmd) { ox = f < 12 ? 70 : 20; oy = f < 12 ? 0 : f < 30 ? (f - 12) * 11 : Math.max(0, 198 - (f - 30) * 13); }
  else { ox = f < 10 ? 66 : 66 + (f - 10) * 2; oy = f < 10 ? 0 : (f - 10) * 6; }
  o.x = Math.max(-HALF + 40 * U, Math.min(HALF - 40 * U, p.x + p.face * ox * U)); o.y = oy * U;
  if (f >= t.T) {
    throwDamage(s, i, t.su ? t.dmg - 3 * ((t.dmg / 5) | 0) : t.dmg, true);
    go(o, 'lau'); o.jug = MAXJUG; o.g = 80; o.y = Math.max(o.y, 1);
    o.vy = t.su ? 1300 : t.cmd ? 700 : 900; o.vx = p.face * (t.su ? 1500 : t.cmd ? 500 : 950);
    go(p, 'land'); p.ld = 16; p.hs = 8; o.hs = 8;
    if (t.cmd) emit(s, 'quake', { x: o.x });
  }
}

function updFighter(s, i) {
  const p = s.p[i], K = KITS[p.kit]; aim(s, i); const o = s.p[p.tg];
  if (p.hs > 0) { p.hs--; return; }
  p.sf++; if (p.inv > 0) p.inv--;
  let fr = 1; // fricción
  if (neutral(p)) {
    if (s.ph === 'finish' && s.li === i) { go(p, 'dz'); return; }
    if (p.hp <= 0) { go(p, 'lau'); p.y = 1; p.vy = 600; p.vx = -p.face * 300; return; }
    facing(p, o);
    const m = pick(p);
    if (m) { startMove(s, i, m); return; }
    p.c = 0;
    if (p.tap === 1) { go(p, 'df'); p.vx = p.face * K.dash; emit(s, 'dash', { i, x: p.x }); return; }
    if (p.tap === -1) { go(p, 'db'); p.vx = -p.face * K.dash; p.inv = 7; emit(s, 'dash', { i, x: p.x }); return; }
    if (p.d >= 7) { go(p, 'js'); p.jx = p.d - 8; p.vx = 0; return; }
    let st = 'idle'; p.vx = (p.vx * 6 / 10) | 0; fr = 0;
    if (p.ip & B.BL) { st = 'gd'; p.c = p.d <= 3 ? 1 : 0; }
    else if (p.d <= 3) { st = 'cr'; p.c = 1; }
    else if (p.d === 6) { st = 'wf'; p.vx = p.face * K.wf; }
    else if (p.d === 4) { st = 'wb'; p.vx = -p.face * K.wb; }
    if (p.st !== st) go(p, st);
  } else switch (p.st) {
    case 'js': if (p.sf >= 4) { go(p, 'air'); p.y = 1; p.vy = 2000; p.g = GR; p.vx = p.jx * p.face * (p.jx > 0 ? 620 : 540); emit(s, 'jump', { i, x: p.x }); } break;
    case 'air': { fr = 0; const m = pick(p); if (m) startMove(s, i, m); break; }
    case 'df': case 'db': {
      const n = p.st === 'df' ? 15 : 19;
      if (p.sf > 5 && p.st === 'df') { const m = pick(p); if (m) { startMove(s, i, m); return; } }
      if (p.sf >= n) go(p, 'idle'); break;
    }
    case 'land': if (p.sf >= p.ld) go(p, 'idle'); break;
    case 'hit': case 'blk': if (p.sf >= p.stun) { go(p, 'idle'); p.c = 0; } break;
    case 'lau': fr = 0; break;
    case 'down': p.vx = 0; if (p.hp <= 0 && !(s.ph === 'finish' && s.li === i)) { go(p, 'lose'); break; } if (p.sf >= 26) go(p, 'up'); break;
    case 'up': if (p.sf >= 18) { go(p, 'idle'); p.inv = s.p.length > 2 ? 24 : 5; p.cmb = 0; } break;
    case 'tw': updThrow(s, i); fr = 0; break;
    case 'thr': case 'win': case 'lose': case 'dz': case 'intro': p.vx = 0; break;
    case 'atk': {
      const m = mvd(p), f = p.sf;
      if (f <= 3 && p.pr && p.y <= 0) {
        if (m.cls === 1 && (p.ip & B.LP) && (p.ip & B.LK)) { startMove(s, i, 'th'); return; }
        if ((p.ip & B.SP) && (p.ip & B.HP) && p.me >= 1000 && p.mv !== 'su') { startMove(s, i, 'su'); return; }
      }
      if (m.mv) for (const g of m.mv) if (f >= g[0] && f <= g[1]) { p.vx = g[2] * p.face; fr = 0; }
      if (m.ju && f === m.ju.f) { p.vy = m.ju.vy; p.vx = m.ju.vx * p.face; p.g = m.ju.g || GR; p.y = 1; }
      if (p.y > 0) fr = 0;
      if (m.tp) {
        if (f === m.tp - 8) emit(s, 'tele', { i, x: p.x, y: p.y });
        if (f === m.tp) { const side = o.x > p.x ? 1 : -1; let nx = o.x + side * 95 * U; if (Math.abs(nx) > HALF - 40 * U) nx = o.x - side * 95 * U; p.x = nx; facing(p, o); emit(s, 'tele', { i, x: p.x, y: p.y }); }
      }
      if (m.pr) for (let k = 0; k < m.pr.length; k++) if (f === m.pr[k].f) spawn(s, i, m, k);
      if (m.id === 'sN' && p.kit === 1 && f === 17) emit(s, 'quake', { x: p.x + p.face * 80 * U });
      if (m.th && f >= m.th.f && f <= m.th.t) { tryThrow(s, i, m.th); if (p.st !== 'atk') return; }
      if (p.con && m.h && p.y <= 0 && !m.air && f <= m.h[m.h.length - 1].t + 9) {
        let id = pick(p);
        if (id) {
          if (m.cls === 1 && p.ch >= 2 && KITS[p.kit].m[id].cls === 1) id = id === 'LP' ? 'HP' : id === 'LK' ? 'HK' : id === 'cLP' ? 'cHP' : 'cHK';
          const c = KITS[p.kit].m[id].cls;
          if (id !== 'th' && c > 0 && (c > m.cls || (c === 1 && m.cls === 1))) { startMove(s, i, id); return; }
        }
      }
      if (f >= m.len && p.y <= 0) { go(p, 'idle'); p.c = m.c && p.d <= 3 ? 1 : 0; }
      break;
    }
  }
  // física
  if (p.st === 'thr') return;
  p.x += p.vx;
  if (p.y > 0) {
    p.y += p.vy; p.vy -= p.g;
    if (p.y <= 0) {
      p.y = 0; p.vy = 0;
      if (p.st === 'lau') { p.vx = 0; go(p, 'down'); p.c = 0; emit(s, 'fall', { i, x: p.x }); }
      else if (p.st === 'atk') { const m = mvd(p); go(p, 'land'); p.ld = m.lr || (m.cls === 2 ? 5 : 3); p.vx = 0; emit(s, 'land', { i, x: p.x }); }
      else { go(p, 'land'); p.ld = 3; p.vx = 0; emit(s, 'land', { i, x: p.x }); }
    }
  } else if (fr) p.vx = (p.vx * 88 / 100) | 0;
}
const clampX = p => { const L = HALF - 40 * U; if (p.x > L) p.x = L; if (p.x < -L) p.x = -L; };

function pushApart(a, b) {
  const mate = a.te === b.te; if (mate && !(neutral(a) && neutral(b))) return; // los compañeros se atraviesan; quietos, se separan de a poco
  const no = p => p.out || p.st === 'thr' || p.st === 'down' || p.st === 'lose' || p.st === 'tw' || (p.st === 'atk' && mvd(p).tp && p.sf < mvd(p).tp + 1) || (p.st === 'lau' && p.y > 90 * U);
  if (no(a) || no(b) || Math.abs(a.y - b.y) > 150 * U) return;
  for (let k = 0; k < 2; k++) {
    const d = Math.abs(a.x - b.x), min = 80 * U; if (d >= min) return;
    const dir = a.x < b.x || (a.x === b.x && a.face > 0) ? -1 : 1, q = mate ? Math.min(150, (min - d + 1) >> 1) : (min - d + 1) >> 1;
    a.x += dir * q; b.x -= dir * q; clampX(a); clampX(b);
  }
}

function updProj(s) {
  for (const q of s.pj) {
    const te = s.p[q.o].te, lt = q.lt >= 0 ? s.p[q.lt] : null;
    q.sf++; q.life--; if (q.cd > 0) q.cd--; if (q.arm > 0) q.arm--;
    if (lt && lt.hs > 0 && q.hits > 1) { q.x += q.vx >> 3; continue; }
    q.x += q.vx; q.y += q.vy; if (q.g) q.vy -= q.g;
    if (q.ax) { q.vx -= q.ax * q.dir; const w = s.p[q.o]; if (q.vx * q.dir < 0 && (q.x - w.x) * q.dir < 60 * U) { q.life = 0; emit(s, "atrapa", { i: q.o, x: q.x, y: q.y }); } }
    if (q.y < 0) { q.y = 0; if (q.g) { q.life = 0; emit(s, 'poof', { x: q.x, y: 10 * U }); } }
    if (Math.abs(q.x) > HALF + 120 * U) q.life = 0;
    if (q.life <= 0 || q.cd > 0 || q.arm > 0) continue;
    const bx = [q.x - q.w * U, q.x + q.w * U, q.k === 'onda' || q.k === 'trampa' ? 0 : q.y - q.h * U, q.y + q.h * U];
    let hit = null;
    for (let j = 0; j < s.p.length; j++) {
      const o = s.p[j]; if (o.te === te || !vulnerable(o) || !over(bx, hurtBox(o))) continue;
      if (!hit) { q.hits--; q.cd = 7; hit = q.hits <= 0 && q.m.last ? Object.assign({}, q.m, q.m.last) : q.m; }
      q.lt = j; applyHit(s, q.o, j, hit, (q.x + o.x) >> 1, Math.max(q.y, 40 * U), q.vx && !q.ax ? Math.sign(q.vx) : q.dir, true);
      if (q.hits <= 0) { q.life = 0; break; }
    }
  }
  for (const a of s.pj) if (a.life > 0) for (const b of s.pj) if (s.p[a.o].te < s.p[b.o].te && b.life > 0 && a.vx && b.vx) {
    if (Math.abs(a.x - b.x) < (a.w + b.w) * U && Math.abs(a.y - b.y) < (a.h + b.h) * U) {
      a.hits--; b.hits--; if (a.hits <= 0) a.life = 0; if (b.hits <= 0) b.life = 0;
      emit(s, 'clash', { x: (a.x + b.x) >> 1, y: (a.y + b.y) >> 1 });
    }
  }
  s.pj = s.pj.filter(q => q.life > 0);
}

function resetRound(s) {
  const old = s.p; s.p = lineup(old, old.map(p => p.te), s.rd, s.rot);
  s.p.forEach((p, i) => { p.me = old[i].me; p.ip = old[i].ip; });
  s.pj = []; s.tm = s.p.length > 2 ? TIMEN : ROUND_TIME; s.ph = 'intro'; s.pt = 0; s.w = s.wi = s.li = -1; s.slow = 0; s.frz = 0;
}
/* w = equipo ganador (en 1 vs 1 y todos contra todos coincide con el peleador). wi = quien remata; li = a quién rematan. */
function endRound(s, w, why) {
  const P = s.p; s.w = w; s.pt = 0; if (P.length > 2) P.forEach((p, i) => { if (!p.out) s.sc[i] += P.length; }); // sc: cuánto aguantó cada uno, para desempatar los puestos
  if (P.length === 2) { s.wi = w; s.li = w < 0 ? -1 : 1 - w; }
  else if (w >= 0) {
    const k = s.li >= 0 ? P[s.li].by : -1; s.wi = k >= 0 && P[k].te === w && !P[k].out ? k : -1;
    if (s.wi < 0) P.forEach((p, i) => { if (p.te === w && !p.out && (s.wi < 0 || p.hp > P[s.wi].hp)) s.wi = i; });
  }
  if (why === 'ko' && w >= 0 && s.win[w] === 1) { s.ph = 'finish'; s.slow = 24; P[s.li].me = 0; P[s.li].out = 0; emit(s, 'finish', { i: s.wi }); return; }
  s.ph = 'ko'; if (why === 'ko') s.slow = 66;
  if (w >= 0) s.win[w]++;
  emit(s, why === 'ko' ? 'ko' : 'time', { i: w });
}
/* Eliminados y final de ronda con 3 o 4 peleadores */
function checkOut(s) {
  const P = s.p, D = [];
  P.forEach((p, i) => {
    if (p.hp > 0 || p.out) return;
    p.out = 1; s.sc[i] += P.filter(o => o.out).length; D.push(i); emit(s, 'out', { i, a: p.by, x: p.x, y: p.y + 120 * U });
    if (p.st !== 'lau' && p.st !== 'thr') { go(p, 'lau'); p.c = 0; p.g = 80; p.y = Math.max(p.y, 1); p.vy = 760; if (!p.vx) p.vx = -p.face * 300; }
  });
  const left = P.filter(p => !p.out), w = left.length ? left[0].te : -1;
  if (D.length) s.li = D.filter(i => P[i].te !== w).pop() ?? D[0];
  if (left.every(p => p.te === w)) return endRound(s, w, "ko");
  if (D.length) s.slow = Math.max(s.slow, 24);
  if (s.tm <= 0 && P.every(p => p.st !== 'thr')) {
    const sum = s.win.map((_, t) => P.reduce((a, p) => a + (p.te === t && !p.out ? (p.hp * 10000 / p.hpm) | 0 : 0), 0)), best = Math.max(...sum);
    endRound(s, sum.filter(v => v === best).length > 1 ? -1 : sum.indexOf(best), 'time');
  }
}

/* I = botones de cada peleador en este cuadro */
function step(s, I) {
  s.f++; s.ev = [];
  const P = s.p, n = P.length;
  if (s.slow > 0) { s.slow--; if (s.slow % 3) return s; }
  const off = s.ph === 'ko' || s.ph === 'end' || s.ph === 'fatal' || s.ph === 'intro';
  for (let i = 0; i < n; i++) readInput(P[i], off || (s.ph === 'finish' && s.wi !== i) ? 0 : I[i] | 0);
  if (s.frz > 0) { s.frz--; return s; }
  s.pt++;
  if (s.ph === 'intro') {
    for (const p of P) p.sf++;
    if (s.pt === 30) emit(s, 'round', { n: s.rd });
    if (s.pt === 105) { emit(s, 'fight'); s.ph = 'fight'; s.pt = 0; for (const p of P) go(p, 'idle'); }
    return s;
  }
  if (s.ph === 'fatal') { fatal(s); return s; }
  if (s.ph === 'end') { for (const p of P) p.sf++; return s; }
  const px = P.map(p => p.x);
  for (let i = 0; i < n; i++) updFighter(s, i);
  for (const p of P) clampX(p);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pushApart(P[i], P[j]);
  if (n === 2) {
    const [a, b] = P, [ax, bx] = px;
    if (Math.abs(a.x - b.x) > MAXSEP) {
      if (Math.abs(a.x - bx) > Math.abs(ax - bx)) a.x = ax;
      if (Math.abs(ax - b.x) > Math.abs(ax - bx)) b.x = bx;
    }
  } else { // que entren todos en la pantalla
    const L = P.map((p, i) => i).filter(i => !P[i].out), xs = L.map(i => P[i].x), lo = Math.min(...L.map(i => px[i])), hi = Math.max(...L.map(i => px[i]));
    if (Math.max(...xs) - Math.min(...xs) > MAXSEPN) for (const i of L) P[i].x = Math.max(lo, Math.min(hi, P[i].x));
  }
  // golpes cuerpo a cuerpo (se calculan todos antes de aplicar: hay intercambios)
  const res = [];
  for (let i = 0; i < n; i++) {
    const p = P[i]; if (p.st !== 'atk' || p.hs > 0) continue;
    const m = mvd(p); if (!m.h) continue;
    for (let k = p.hc; k < m.h.length; k++) {
      const h = m.h[k]; if (p.sf < h.f || p.sf > h.t) continue;
      const hb = hitBox(p, h.box);
      for (let j = 0; j < n; j++) {
        const o = P[j]; if (o.te === p.te || !vulnerable(o)) continue;
        const ub = hurtBox(o); if (over(hb, ub)) res.push([i, j, k, h, (Math.max(hb[0], ub[0]) + Math.min(hb[1], ub[1])) >> 1, (Math.max(hb[2], ub[2]) + Math.min(hb[3], ub[3])) >> 1, p.face]);
      }
      break;
    }
  }
  const mvs = P.map(mvd);
  for (const [i, j, k, h, x, y, dir] of res) {
    const p = P[i]; p.hc = k + 1;
    if (p.st !== 'atk') { const st = p.st, mv = p.mv; p.st = 'atk'; p.mv = mvs[i].id; applyHit(s, i, j, h, x, y, dir, false); p.st = st; p.mv = mv; }
    else applyHit(s, i, j, h, x, y, dir, false);
  }
  updProj(s);
  for (const p of P) if (p.st !== 'hit' && p.st !== 'lau' && p.st !== 'thr' && p.st !== 'down') p.cmb = 0;

  if (s.ph === 'fight') {
    if (s.tm > 0) s.tm--;
    if (n > 2) { checkOut(s); return s; }
    const [a, b] = P, d0 = a.hp <= 0, d1 = b.hp <= 0;
    if (d0 || d1) endRound(s, d0 && d1 ? -1 : d0 ? 1 : 0, 'ko');
    else if (s.tm <= 0 && a.st !== 'thr' && b.st !== 'thr') { const r = a.hp * b.hpm - b.hp * a.hpm; endRound(s, r > 0 ? 0 : r < 0 ? 1 : -1, 'time'); }
  } else if (s.ph === 'finish') {
    const w = P[s.wi], l = P[s.li];
    if (l.st === 'dz' && neutral(w) && (w.ip & (B.SU | B.SP))) { s.ph = 'fatal'; s.pt = 0; s.fin = w.fin; s.pj = []; s.win[s.w]++; facing(w, l); facing(l, w); go(w, 'tw'); w.tk = 'fatal'; emit(s, 'fatal', { i: s.wi }); }
    else if (l.st === 'lau' && l.hp <= 0 && s.pt > 12 && l.cmb === 1 && l.sf <= 1 || s.pt > 460) {
      s.ph = 'ko'; s.pt = 0; s.win[s.w]++; if (n > 2) l.out = 1; if (l.st === 'dz') { go(l, 'lau'); l.y = 1; l.vy = 300; } emit(s, 'ko', { i: s.w });
    }
  } else if (s.ph === 'ko') {
    const w = s.w;
    if (w >= 0 && s.pt >= 70) P.forEach((p, i) => { if (p.te === w && !p.out && neutral(p)) { go(p, 'win'); if (i === s.wi) emit(s, 'winpose', { i }); } });
    if (s.pt >= 200) {
      if (w >= 0 && s.win[w] >= 2) { s.ph = 'end'; s.pt = 0; emit(s, 'match', { i: w }); }
      else if (s.rd >= 5) { const top = Math.max(...s.win), ld = s.win.length > 2 && s.win.filter(v => v === top).length === 1 ? s.win.indexOf(top) : -1; s.w = ld; s.ph = 'end'; s.pt = 0; emit(s, 'match', { i: ld }); }
      else { s.rd++; resetRound(s); }
    }
  }
  return s;
}
/* Remate: 0 = "A la luna", 1 = "Se te cayó algo encima" */
function fatal(s) {
  const w = s.p[s.wi], l = s.p[s.li], t = s.pt; for (const p of s.p) p.sf++;
  const goal = l.x - w.face * (s.fin === 0 ? 86 : 230) * U;
  if (t <= 24) { w.x += ((goal - w.x) / (25 - t)) | 0; clampX(w); }
  if (s.fin === 0) {
    if (t === 56) { go(l, 'thr'); l.gr = s.wi; emit(s, 'fatalhit', { i: s.li, x: l.x, y: 200 * U }); }
    if (t > 56 && t < 110) l.y += 3400;
    if (t === 150) emit(s, 'moon', {});
    if (t === 205) l.y = 200000;
    if (t > 205 && l.y > 0) { l.y = Math.max(0, l.y - 7000); if (l.y === 0) { go(l, 'lose'); emit(s, 'fatalhit', { i: s.li, x: l.x, y: 20 * U }); emit(s, 'quake', { x: l.x }); } }
  } else {
    if (t === 60) emit(s, 'whistle', {});
    if (t === 104) { go(l, 'flat'); emit(s, 'fatalhit', { i: s.li, x: l.x, y: 60 * U }); emit(s, 'quake', { x: l.x }); }
  }
  if (t === 250) { for (const p of s.p) if (p.te === s.w && !p.out) go(p, 'win'); emit(s, 'winpose', { i: s.wi }); emit(s, 'remate', { i: s.wi }); }
  if (t >= 400) { s.ph = 'end'; s.pt = 0; emit(s, 'match', { i: s.w }); }
}
