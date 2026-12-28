/* ===== DIBUJO DE LUCHADORES: esqueleto con cinemática inversa ===== */
const INK = '#14121c', TAU = Math.PI * 2, DEG = Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const eo = t => 1 - (1 - t) * (1 - t) * (1 - t), eio = t => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
function shade(hex, k) { // k<0 oscurece, k>0 aclara
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  if (k < 0) { r *= 1 + k; g *= 1 + k * .95; b *= 1 + k * .75; } else { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
  return "#" + ((1 << 24) + ((r | 0) << 16) + ((g | 0) << 8) + (b | 0)).toString(16).slice(1);
}

/* Pose: h=cadera, ln=inclinación torso, hd=cabeza, n/f=mano cercana/lejana, a/b=pie cercano/lejano */
function P(h, ln, hd, n, f, a, b, o) {
  return Object.assign({ hx: h[0], hy: h[1], ln, hd, nx: n[0], ny: n[1], fx: f[0], fy: f[1], ax: a[0], ay: a[1], bx: b[0], by: b[1], rot: 0, sx: 1, sy: 1, ta: 0, tb: 0, py: 130, al: 1 }, o || {});
}
function mix(p, q, t) { const r = {}; for (const k in q) r[k] = lerp(p[k], q[k], t); return r; }
const PO = {
  idle: P([-4, 118], 5, 0, [32, 194], [66, 208], [-46, 0], [40, 0]),
  crouch: P([-10, 66], 16, -8, [36, 138], [66, 152], [-52, 0], [42, 0], { ta: 14 }),
  guard: P([-14, 114], -5, 4, [36, 226], [50, 206], [-52, 0], [34, 0]),
  cguard: P([-16, 64], 8, 0, [38, 166], [54, 148], [-54, 0], [38, 0]),
  blk: P([-24, 112], -13, 8, [28, 230], [42, 208], [-62, 0], [30, 0]),
  cblk: P([-24, 62], 0, 6, [32, 170], [46, 152], [-62, 0], [34, 0]),
  squat: P([-4, 84], 16, 0, [-20, 130], [20, 120], [-42, 0], [38, 0]),
  jumpU: P([0, 128], 4, -4, [30, 196], [58, 214], [-24, 44], [28, 66], { ta: 30, tb: 10 }),
  jumpD: P([0, 128], 8, 6, [-24, 226], [66, 226], [-34, 14], [26, 30], { ta: 30, tb: 20 }),
  dashF: P([14, 104], 26, -10, [20, 176], [64, 176], [-70, 12], [48, 0], { ta: 30 }),
  dashB: P([-20, 112], -14, 6, [10, 200], [44, 214], [-60, 0], [40, 14], { tb: -16 }),
  hitH: P([-22, 116], -24, -26, [-10, 160], [30, 170], [-56, 0], [28, 0]),
  hitL: P([-22, 108], 30, 18, [34, 132], [26, 146], [-58, 0], [26, 0]),
  hitC: P([-24, 62], -8, -18, [6, 110], [40, 120], [-60, 0], [32, 0]),
  lau1: P([0, 70], -30, -20, [-60, 150], [10, 170], [54, 60], [74, 90], { rot: -38, py: 70 }),
  lau2: P([0, 60], -14, -14, [-50, 160], [40, 170], [40, 0], [60, 20], { rot: -82, py: 60 }),
  down: P([0, 92], 0, 0, [8, 134], [58, 132], [-4, -44], [18, -46], { rot: -88, py: 22 }),
  up: P([-16, 62], 34, 10, [44, 20], [60, 60], [-54, 0], [30, 0], { ta: 30 }),
  dizzy: P([-4, 112], 8, 10, [18, 96], [44, 98], [-40, 0], [36, 0]),
  win: P([0, 124], -5, -8, [-46, 306], [46, 312], [-34, 0], [34, 0]),
  winB: P([0, 118], -3, -4, [-60, 280], [62, 292], [-34, 0], [34, 0]),
  arms: P([0, 126], -4, -4, [42, 178], [-6, 172], [-32, 0], [34, 0]),
  thrown: P([0, 110], -20, -20, [-30, 220], [40, 230], [-20, 10], [30, 24])
};
const N = o => P([0, 118], 0, 0, [30, 190], [60, 200], [-40, 0], [40, 0], o);
/* Animaciones de ataque: w = preparación, s = impacto */
const AN = {
  jab: { w: P([-8, 118], 0, 0, [30, 198], [30, 206], [-46, 0], [40, 0]), s: P([12, 116], 13, -8, [22, 200], [168, 214], [-46, 0], [50, 0], { ta: 14 }) },
  cross: { w: P([-20, 114], -10, 4, [-46, 200], [56, 210], [-52, 0], [36, 0]), s: P([24, 110], 24, -16, [178, 214], [14, 186], [-44, 0], [58, 0], { ta: 34 }) },
  shin: { w: P([-6, 124], -4, 0, [26, 196], [50, 206], [-28, 0], [34, 60], { tb: -20 }), s: P([-2, 124], -12, 4, [18, 200], [40, 214], [-24, 0], [122, 76], { tb: -30 }) },
  round: { w: P([-8, 124], -6, 0, [10, 200], [54, 206], [24, 80], [14, 0], { ta: 30 }), s: P([4, 130], -32, 20, [-30, 170], [10, 226], [138, 196], [4, 0], { ta: -50 }) },
  cjab: { w: P([-12, 66], 10, -4, [30, 140], [34, 148], [-52, 0], [42, 0]), s: P([-4, 64], 20, -14, [22, 140], [160, 152], [-54, 0], [46, 0], { ta: 14 }) },
  upper: { w: P([-10, 58], 34, -14, [6, 54], [52, 130], [-52, 0], [42, 0], { ta: 18 }), s: P([16, 136], -14, -22, [48, 322], [2, 176], [-30, 0], [44, 0], { ta: 34 }) },
  cshin: { w: P([-18, 62], 2, 0, [26, 142], [44, 150], [-46, 0], [30, 20]), s: P([-22, 60], -8, 4, [18, 144], [34, 154], [-48, 0], [114, 14], { tb: -20 }) },
  sweep: { w: P([-10, 60], 24, -8, [20, 110], [50, 100], [-40, 10], [32, 0]), s: P([-22, 54], -28, 20, [-10, 120], [-70, 22], [122, 12], [10, 0], { ta: -20 }) },
  hammer: { w: P([-10, 128], -18, -10, [-12, 306], [8, 304], [-44, 0], [36, 0]), s: P([24, 98], 42, -26, [170, 104], [168, 122], [-46, 0], [60, 0], { ta: 30 }) },
  jlp: { w: P([0, 128], 10, 0, [10, 210], [40, 220], [-24, 46], [26, 60], { ta: 30 }), s: P([0, 128], 26, -10, [150, 130], [30, 200], [-34, 50], [20, 66], { ta: 30 }) },
  jhp: { w: P([0, 130], -12, 0, [-30, 280], [50, 220], [-24, 46], [26, 60], { ta: 30 }), s: P([4, 124], 40, -16, [160, 80], [20, 190], [-50, 60], [14, 56], { ta: 40 }) },
  jlk: { w: P([0, 128], 0, 0, [20, 200], [50, 210], [-24, 50], [30, 70], { ta: 30 }), s: P([0, 124], -4, 0, [6, 200], [36, 216], [-34, 60], [86, 56], { ta: 40, tb: 20 }) },
  jhk: { w: P([0, 128], 4, 0, [20, 200], [50, 210], [10, 90], [30, 60], { ta: 20 }), s: P([0, 126], -22, 12, [-30, 180], [20, 220], [130, 74], [-6, 60], { ta: -20, tb: 30 }) },
  grab: { w: P([-6, 114], 6, 0, [16, 180], [40, 190], [-46, 0], [40, 0]), s: P([20, 108], 22, -14, [160, 204], [166, 168], [-46, 0], [58, 0], { ta: 20 }) },
  cast: { w: P([-18, 96], 4, 6, [-42, 140], [-28, 152], [-58, 0], [38, 0]), s: P([22, 98], 20, -12, [170, 184], [174, 166], [-60, 0], [58, 0], { ta: 26 }) },
  charge: { w: P([-20, 96], 14, 0, [-30, 150], [30, 170], [-56, 0], [30, 0]), s: P([26, 94], 46, -34, [16, 150], [66, 176], [-72, 14], [56, 0], { ta: 40 }) },
  rise: { w: P([-12, 60], 36, -14, [0, 50], [52, 130], [-52, 0], [42, 0], { ta: 18 }), s: P([4, 130], -12, -22, [38, 326], [-6, 160], [-22, 24], [32, 74], { ta: 46, tb: 20 }) },
  pound: { w: P([-4, 130], -16, -14, [-24, 306], [24, 310], [-44, 0], [38, 0]), s: P([10, 62], 52, -30, [78, 18], [96, 22], [-54, 0], [40, 0], { ta: 30 }) },
  throw: { w: P([-20, 114], -16, 6, [-50, 270], [60, 216], [-54, 0], [36, 0]), s: P([24, 106], 32, -20, [172, 176], [0, 170], [-50, 0], [60, 0], { ta: 34 }) },
  lob: { w: P([-14, 96], 18, 0, [-40, 90], [56, 180], [-52, 0], [36, 0]), s: P([10, 128], -14, -18, [66, 300], [20, 180], [-40, 0], [44, 0], { ta: 20 }) },
  plant: { w: P([-6, 100], 14, 0, [10, 170], [50, 180], [-46, 0], [40, 0]), s: P([4, 58], 46, -30, [78, 16], [30, 120], [-54, 0], [44, 0], { ta: 30 }) },
  backshot: { w: P([-18, 108], -16, 6, [-34, 220], [50, 216], [-60, 12], [38, 14]), s: P([10, 104], 20, -12, [168, 156], [10, 180], [-54, 0], [50, 0], { ta: 20 }) },
  slide: { w: P([-8, 84], 10, 0, [10, 160], [44, 160], [-46, 0], [36, 0]), s: P([-26, 34], -48, 34, [-70, 60], [-20, 140], [60, 22], [112, 10], { tb: -24, ta: -10 }) },
  flop: { w: P([-4, 84], 20, 0, [-30, 130], [20, 130], [-46, 0], [36, 0]), s: P([0, 80], 4, -20, [-70, 170], [70, 176], [-26, -40], [24, -44], { rot: 78, py: 70, ta: 60, tb: 60 }) },
  tele: { w: P([-4, 104], 10, 10, [30, 190], [44, 196], [-34, 0], [30, 0]), s: P([22, 110], 26, -16, [178, 204], [14, 186], [-44, 0], [58, 0], { ta: 34 }) },
  rain: { w: P([-8, 104], 14, 8, [20, 130], [40, 136], [-46, 0], [40, 0]), s: P([0, 128], -14, -22, [-34, 318], [40, 326], [-40, 0], [40, 0]) },
  taunt: null, castbig: null, grabrun: null, spin: null, flip: null, flurry: null, rush: null
};
AN.kickball = { w: P([-10, 122], 10, 0, [-20, 190], [60, 214], [-86, 36], [16, 0], { ta: 50 }), s: P([4, 128], -20, 8, [-40, 200], [50, 224], [138, 92], [2, 0], { ta: -40 }) };
AN.head = { w: P([-12, 62], 30, 10, [-20, 100], [30, 120], [-52, 0], [42, 0], { ta: 18 }), s: P([0, 126], 34, 14, [-54, 170], [-20, 150], [-50, 34], [-10, 60], { ta: 50, tb: 40 }) };
AN.castbig = { w: P([-28, 84], 10, 8, [-60, 130], [-46, 144], [-68, 0], [40, 0]), s: P([28, 92], 26, -16, [186, 184], [190, 164], [-72, 0], [66, 0], { ta: 30 }) };
AN.grabrun = { w: AN.charge.w, s: P([26, 100], 32, -20, [170, 220], [176, 168], [-72, 14], [56, 0], { ta: 40 }) };
const kickOut = P([0, 128], -8, 4, [-34, 210], [40, 220], [132, 134], [-6, 30], { ta: -40, tb: 40 });
const strikeLimb = { jab: 'f', cross: 'n', shin: 'b', round: 'a', cjab: 'f', upper: 'n', cshin: 'b', sweep: 'a', hammer: 'n', jlp: 'n', jhp: 'n', jlk: 'b', jhk: 'a', rise: 'n', spin: 'a', flip: 'a', slide: 'b', tele: 'n', flurry: 'n', rush: 'n', chilena: 'a', throw: 'n', lob: 'n' };

function atkPose(p, base) {
  const m = mvd(p), f = p.sf; let q;
  if (m.an === 'taunt') { const k = Math.sin(f * .35); return P([-2, 122], -6, 4 * k, [20, 170], [84 + 10 * k, 196 + 14 * k], [-38, 0], [40, 0]); }
  if (m.an === 'spin') {
    if (f < 8) return mix(base, PO.squat, eo(f / 8));
    q = Object.assign({}, kickOut); q.sx = Math.cos((f - 8) * .7) >= 0 ? 1 : -1; return q;
  }
  if (m.an === 'flip') {
    if (f < 5) return mix(base, PO.squat, f / 5);
    q = Object.assign({}, kickOut, { hy: 124, ln: -24, ax: 104, ay: 210 }); q.rot = -clamp((f - 5) / 20, 0, 1) * 360; return q;
  }
  if (m.an === 'chilena') {
    if (f < 8) return mix(base, PO.squat, f / 8); const k = clamp((f - 8) / 22, 0, 1);
    q = Object.assign({}, P([0, 124], -20, 10, [-60, 200], [-20, 230], [90, 214], [30, 70], { ta: -40, tb: 30 })); q.rot = -k * 360; return q;
  }
  if (m.an === 'kicks') { if (f < 10) return mix(base, AN.kickball.w, f / 10); if (f > 66) return mix(AN.kickball.s, PO.idle, clamp((f - 68) / 18, 0, 1)); return (f - 10) % 8 < 4 ? AN.kickball.w : AN.kickball.s; }
  if (m.an === 'flurry' || m.an === 'rush') {
    if (f < 6) return mix(base, AN.cross.w, f / 6);
    const last = m.h[m.h.length - 1];
    if (f >= last.f - 3) { const A = m.an === 'rush' ? AN.upper : AN.cross; if (f < last.f) return A.w; if (f <= last.t + 2) return A.s; return mix(A.s, PO.idle, eio(clamp((f - last.t - 2) / (m.len - last.t - 2), 0, 1))); }
    if (m.an === 'rush' && f < 9) return AN.charge.s;
    const k = ((f - 8) / 2.5 | 0) % 4;
    return [AN.jab.s, AN.cross.s, AN.jab.s, m.an === 'rush' ? AN.shin.s : AN.cross.s][k];
  }
  const A = AN[m.an] || AN.jab;
  const s0 = m.h ? m.h[0].f : m.pr ? m.pr[0].f : m.th ? m.th.f : 10;
  const e = m.h ? m.h[m.h.length - 1].t : m.pr ? m.pr[m.pr.length - 1].f + 8 : m.th ? m.th.t : 20;
  if (m.air) return f < s0 - 1 ? A.w : f <= e + 3 ? A.s : mix(A.s, PO.jumpD, clamp((f - e - 3) / 8, 0, 1));
  if (f < s0 - 1) q = mix(base, A.w, eo(clamp(f / Math.max(2, s0 - 3), 0, 1)));
  else if (f <= e + 1 || (m.ju && p.y > 0)) q = Object.assign({}, A.s);
  else q = mix(A.s, m.c ? PO.crouch : PO.idle, eio(clamp((f - e - 1) / Math.max(1, m.len - e - 1), 0, 1)));
  if (m.tp) { const d = f - m.tp; if (d > -9 && d < 5) { q.sx = clamp(Math.abs(d) / 8, .05, 1); q.al = q.sx; } }
  if (m.an === 'charge' && f >= s0 - 2 && f <= e) { const k = Math.sin(f * .9); q.ax = -40 + 50 * k; q.bx = 30 - 50 * k; q.ay = 10 + 10 * k; q.by = 10 - 10 * k; }
  if (m.an === 'grabrun' && f <= e) { const k = Math.sin(f * .9); q.ax = -30 + 60 * k; q.bx = 20 - 60 * k; q.ay = 14 + 14 * k; q.by = 14 - 14 * k; }
  return q;
}
function poseFor(s, i, t) {
  const p = s.p[i], f = p.sf, br = Math.sin(t * .09 + i * 2);
  const idle = Object.assign({}, PO.idle, { hy: 117 + br * 3, ny: 194 + br * 4, fy: 208 + br * 5 });
  switch (p.st) {
    case 'wf': case 'wb': {
      const k = f * (p.st === 'wf' ? .21 : -.18) * (KITS[p.kit].wf / 430), a = Math.sin(k), c = Math.cos(k);
      return Object.assign(idle, { ax: -8 + 40 * a, ay: Math.max(0, 20 * c), bx: 2 - 40 * a, by: Math.max(0, -20 * c), hx: 0, hy: 119 + Math.abs(c) * 4, ln: p.st === 'wf' ? 9 : 1, ta: c > 0 ? 18 : 0, tb: c < 0 ? 18 : 0 });
    }
    case 'cr': return Object.assign({}, PO.crouch, { ny: 138 + br * 2, fy: 152 + br * 3 });
    case 'gd': return p.c ? PO.cguard : PO.guard;
    case 'blk': return p.c ? PO.cblk : PO.blk;
    case 'js': return PO.squat;
    case 'land': return mix(PO.squat, PO.idle, clamp(f / Math.max(4, p.ld) - .2, 0, 1));
    case 'air': return p.vy > 300 ? PO.jumpU : PO.jumpD;
    case 'df': return PO.dashF;
    case 'db': return PO.dashB;
    case 'hit': { const h = p.c ? PO.hitC : p.hl ? PO.hitH : PO.hitL; return mix(h, p.c ? PO.crouch : idle, eio(clamp((f - p.stun * .45) / (p.stun * .55), 0, 1))); }
    case 'lau': return p.vy > 200 ? PO.lau1 : PO.lau2;
    case 'down': case 'lose': return PO.down;
    case 'up': return mix(PO.up, idle, eio(clamp((f - 5) / 13, 0, 1)));
    case 'dz': return Object.assign({}, PO.dizzy, { hx: -4 + Math.sin(t * .07) * 12, ln: 8 + Math.sin(t * .07) * 9, hd: Math.sin(t * .07 + 1) * 16, nx: 18 + Math.sin(t * .07) * 16, fx: 44 + Math.sin(t * .07) * 16 });
    case 'win': { const k = Math.sin(t * .16); return p.kit === 3 ? PO.arms : mix(PO.win, PO.winB, .5 + .5 * k); }
    case 'flat': { const sq = f < 100 ? 1 : clamp((f - 100) / 14, 0, 1), w = f >= 100 ? 1 + Math.sin(f * .5) * .12 * Math.max(0, 1 - (f - 114) / 30) : 1; return Object.assign({}, PO.dizzy, f < 100 ? { sx: 1.9, sy: .1 } : { sx: lerp(1.9, 1, sq) / w, sy: lerp(.1, 1, sq) * w }); }
    case 'intro': return f < 60 ? mix(PO.arms, idle, eio(clamp((f - 42) / 18, 0, 1))) : idle;
    case 'thr': {
      if (s.ph === 'fatal') return Object.assign({}, PO.lau1, { rot: -t * 22 % 360 });
      const o = s.p[p.gr], th = KITS[o.kit].m[o.tk] && KITS[o.kit].m[o.tk].th;
      if (th && th.su && f > 9) return Object.assign({}, PO.thrown, { rot: -84, py: 90 });
      if (th && th.cmd) return f < 12 ? PO.thrown : Object.assign({}, PO.thrown, { rot: -clamp((f - 12) / 16, 0, 1) * 180, py: 130 });
      return f < 10 ? PO.thrown : Object.assign({}, PO.thrown, { rot: -60 * clamp((f - 10) / 14, 0, 1), py: 90 });
    }
    case 'tw': {
      if (p.tk === 'fatal') return fatalPose(s, p, idle, t);
      const m = KITS[p.kit].m[p.tk], th = m && m.th;
      if (th && th.su && f > 9) { const q = P([0, 108], -8, 0, [70, 176], [84, 166], [-46, 0], [40, 0]); q.sx = Math.cos((f % 24) / 24 * TAU) >= 0 ? 1 : -1; return q; }
      if (th && th.cmd) return f < 14 ? AN.grab.s : f < 30 ? P([0, 124], -12, -12, [16, 290], [40, 296], [-42, 0], [40, 0]) : mix(P([0, 124], -12, -12, [16, 290], [40, 296], [-42, 0], [40, 0]), AN.pound.s, eo(clamp((f - 30) / 12, 0, 1)));
      return f < 10 ? AN.grab.s : mix(AN.grab.s, P([-4, 120], -16, -10, [50, 270], [84, 260], [-46, 0], [40, 0]), eo(clamp((f - 10) / 12, 0, 1)));
    }
    case 'atk': return atkPose(p, m0(p, idle));
  }
  return idle;
}
const m0 = (p, idle) => mvd(p).c ? PO.crouch : idle;
function fatalPose(s, p, idle, t) {
  const f = s.pt;
  if (f < 24) { const k = Math.sin(f * .5); return Object.assign({}, idle, { ax: 40 * k, bx: -40 * k, ay: 8, by: 0 }); }
  if (s.fin === 0) return f < 54 ? mix(idle, AN.upper.w, eo(clamp((f - 24) / 22, 0, 1))) : f < 110 ? AN.upper.s : f < 205 ? P([0, 122], -10, -26, [54, 246], [60, 170], [-34, 0], [34, 0]) : idle;
  return f < 60 ? mix(idle, P([0, 122], -4, 0, [30, 232], [20, 150], [-34, 0], [34, 0]), clamp((f - 24) / 10, 0, 1)) : f < 104 ? P([0, 124], -8, -20, [30, 170], [96, 306], [-34, 0], [34, 0]) : PO.arms;
}

/* ---- piezas ---- */
function cap(c, x0, y0, r0, x1, y1, r1) {
  const a = Math.atan2(y1 - y0, x1 - x0), q = Math.PI / 2;
  c.moveTo(x0 + Math.cos(a + q) * r0, y0 + Math.sin(a + q) * r0);
  c.arc(x0, y0, r0, a + q, a + 3 * q); c.arc(x1, y1, r1, a - q, a + q); c.closePath();
}
function ik(ax, ay, bx, by, l1, l2, bend) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || .01; const mx = l1 + l2 - .5;
  if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; } if (d < Math.abs(l1 - l2) + 6) { const k = (Math.abs(l1 - l2) + 6) / d; dx *= k; dy *= k; d *= k; }
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), b = Math.atan2(dy, dx) + a * bend;
  return [ax + Math.cos(b) * l1, ay + Math.sin(b) * l1, ax + dx, ay + dy];
}
const O = 4; // grosor de tinta
function limb(c, x0, y0, x1, y1, x2, y2, r, c1, c2, lx) {
  c.fillStyle = INK; c.beginPath(); cap(c, x0, y0, r[0] + O, x1, y1, r[1] + O); cap(c, x1, y1, r[1] + O, x2, y2, r[2] + O); c.fill();
  c.fillStyle = shade(c1, -.3); c.beginPath(); cap(c, x0, y0, r[0], x1, y1, r[1]); c.fill();
  c.fillStyle = shade(c2, -.3); c.beginPath(); cap(c, x1, y1, r[1], x2, y2, r[2]); c.fill();
  const k = .7, ox = lx * .2, oy = -.2;
  c.fillStyle = c1; c.beginPath(); cap(c, x0 + ox * r[0], y0 + oy * r[0], r[0] * k, x1 + ox * r[1], y1 + oy * r[1], r[1] * k); c.fill();
  c.fillStyle = c2; c.beginPath(); cap(c, x1 + ox * r[1], y1 + oy * r[1], r[1] * k, x2 + ox * r[2], y2 + oy * r[2], r[2] * k); c.fill();
}
const BODY = {
  flaco: { sh: 32, wa: 21, hi: 23, be: 0, ch: 2, ar: .82, le: .84 },
  normal: { sh: 38, wa: 26, hi: 27, be: 2, ch: 5, ar: 1, le: 1 },
  atleta: { sh: 44, wa: 28, hi: 28, be: 0, ch: 3, ar: 1.24, le: 1.1 },
  grandote: { sh: 48, wa: 43, hi: 40, be: 20, ch: 9, ar: 1.32, le: 1.28 },
  curvas: { sh: 33, wa: 21, hi: 33, be: 0, ch: 6, ar: .84, le: 1.04 }
};
const HEI = { bajo: .91, medio: .985, alto: 1.06 };

function shoe(c, x, y, ang, col, lx) {
  c.save(); c.translate(x, -y); c.rotate(ang * DEG);
  c.beginPath(); c.moveTo(-15, 2); c.quadraticCurveTo(-18, -20, -4, -20); c.quadraticCurveTo(10, -19, 16, -12); c.quadraticCurveTo(33, -9, 33, 2); c.closePath();
  c.lineWidth = O * 2; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.fillStyle = col; c.fill();
  c.fillStyle = shade(col, -.35); c.beginPath(); c.moveTo(-15, 2); c.lineTo(-15.5, -4); c.lineTo(33, -4); c.lineTo(33, 2); c.fill();
  c.strokeStyle = shade(col, -.5); c.lineWidth = 2; c.beginPath(); c.moveTo(4, -17); c.lineTo(9, -10); c.moveTo(10, -14); c.lineTo(14, -8); c.stroke(); c.restore();
}
function hand(c, x, y, ex, ey, L, r, open) {
  const a = Math.atan2(y - ey, x - ex);
  c.save(); c.translate(x, y); c.rotate(a); c.lineJoin = 'round'; c.lineWidth = O * 2; c.strokeStyle = INK;
  if (L.gloves === 'boxeo') {
    c.beginPath(); c.ellipse(6, 0, 22, 19, 0, 0, TAU); c.moveTo(-8, -13); c.rect(-18, -12, 14, 24); c.stroke(); c.fillStyle = L.glovesC; c.fill();
    c.fillStyle = shade(L.glovesC, .3); c.beginPath(); c.ellipse(8, -8, 10, 5, -.2, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.fillRect(-17, -11, 6, 22);
  } else {
    const col = L.gloves === 'vendas' ? '#f1efe8' : L.skin;
    c.beginPath(); if (open) { c.ellipse(8, 0, 15, 12, 0, 0, TAU); } else c.roundRect(-7, -13, 25, 26, 10); c.stroke(); c.fillStyle = col; c.fill();
    c.strokeStyle = shade(L.gloves === 'vendas' ? '#d8d2c4' : L.skin, -.45); c.lineWidth = 2.2; c.beginPath();
    if (open) { c.moveTo(12, -8); c.lineTo(20, -8); c.moveTo(12, 0); c.lineTo(22, 0); c.moveTo(12, 7); c.lineTo(20, 7); } else { c.moveTo(9, -6); c.lineTo(17, -6); c.moveTo(9, 0); c.lineTo(18, 0); c.moveTo(9, 6); c.lineTo(17, 6); }
    c.stroke();
  }
  c.restore();
}

/* Teclado colgante: el centro en 0,0 y el mango hacia la derecha */
function keytar(c, t) {
  c.lineJoin = 'round'; c.lineCap = 'round'; const w = f => { c.beginPath(); f(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); };
  w(() => c.roundRect(52, -15, 66, 19, 7)); c.fillStyle = '#2d2c37'; c.fill(); c.fillStyle = '#ffd23a'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(70 + i * 12, -6, 3.2, 0, TAU); c.fill(); }
  w(() => { c.moveTo(-88, -20); c.lineTo(40, -20); c.lineTo(66, -10); c.lineTo(58, 8); c.lineTo(46, 20); c.lineTo(-72, 24); c.quadraticCurveTo(-98, 22, -96, 2); c.closePath(); }); c.fillStyle = '#e5352b'; c.fill(); c.fillStyle = '#ff7a5c'; c.fillRect(-84, -17, 120, 5);
  c.fillStyle = '#fff'; c.fillRect(-78, -4, 118, 22); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-78, -4, 118, 22); c.beginPath(); for (let i = 1; i < 11; i++) { c.moveTo(-78 + i * 10.7, -4); c.lineTo(-78 + i * 10.7, 18); } c.stroke(); c.fillStyle = INK; for (let i = 0; i < 10; i++) if (i % 7 !== 2 && i % 7 !== 6) c.fillRect(-70.6 + i * 10.7, -4, 6, 12);
  if (t !== undefined) { c.fillStyle = 'rgba(255,210,58,.85)'; const k = (t / 6 | 0) * 7 % 11; c.fillRect(-77 + k * 10.7, 8, 9, 9); }
}
/* Estampado de hojas para la camisa abierta */
function hojas(c, L, y0) { const K = L.leaf || ['#c98f42', '#7a4f28', '#d9b67a']; c.lineCap = 'round'; for (const [x, y, a, k] of [[-30, 10, .5, 0], [-8, 34, -.7, 1], [28, 16, .9, 2], [-34, 52, -.3, 2], [10, 66, .6, 0], [38, 54, -.6, 1], [-18, 84, .3, 1], [24, 96, -.4, 0], [-40, 108, .8, 0], [4, 114, -.9, 2], [44, 112, .5, 1]]) { c.save(); c.translate(x, y0 + y); c.rotate(a); c.strokeStyle = K[k]; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-15, 0); c.lineTo(15, 0); for (let i = -10; i < 14; i += 6) { c.moveTo(i, 0); c.lineTo(i + 7, -9 + Math.abs(i) * .3); c.moveTo(i, 0); c.lineTo(i + 7, 9 - Math.abs(i) * .3); } c.stroke(); c.restore(); } }
/* Manga japonesa: olas y nubes de fondo, una peonía arriba del codo y un tigre en el antebrazo. S: hombro, E: codo y mano */
function irezumi(c, S, E, A, far) {
  const N = '#27365f', W = '#dfe6ee', t = (x0, y0, x1, y1, a, b, f) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1; c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); c.beginPath(); cap(c, l * a, 0, 13.4 * A, l * b, 0, (a ? 13 : 10.8) * A); c.clip(); f(l); if (far) { c.fillStyle = 'rgba(18,8,46,.2)'; c.fillRect(-30, -30, l + 60, 60); } c.restore(); };
  const olas = (x0, x1) => { c.fillStyle = N; c.fillRect(x0 - 20, -20, x1 - x0 + 40, 40); c.strokeStyle = 'rgba(170,196,226,.75)'; c.lineWidth = 1.7; for (let y = -14; y < 18; y += 7) for (let x = x0 - 8 + (y & 1 ? 5 : 0); x < x1 + 12; x += 10) for (const r of [5, 2.6]) { c.beginPath(); c.arc(x, y + 4, r, Math.PI, TAU); c.stroke(); } };
  t(S[0], S[1], E[0], E[1], .5, 1, l => { olas(l * .4, l); const x = l * .74; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; c.fillStyle = i % 2 ? '#d8344a' : '#b8263c'; c.beginPath(); c.arc(x + Math.cos(a) * 5.4, Math.sin(a) * 5.4, 5, 0, TAU); c.fill(); } c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(x, 0, 3.4, 0, TAU); c.fill(); });
  t(E[0], E[1], E[2], E[3], 0, .86, l => {
    olas(0, l); const k = Math.max(.7, l / 52); c.scale(k, 1);
    c.fillStyle = '#e8902e'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(20, -8); c.bezierCurveTo(30, -11, 40, -9, 48, -3); c.quadraticCurveTo(52, 2, 47, 6); c.bezierCurveTo(38, 10, 28, 9, 20, 8); c.fill(); c.stroke();
    c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); for (const [x, y, q] of [[28, -9, 0], [34, -9, 1], [40, -7, 1], [31, 9, 5], [37, 8, 4], [43, 6, 2]]) { c.moveTo(x, y); c.quadraticCurveTo(x - 2, y > 0 ? 3 : -4, x + 2, y > 0 ? 1.5 : -1.5); } c.stroke();
    c.fillStyle = '#e8902e'; c.lineWidth = 2; for (const y of [-7.5, 7.5]) { c.beginPath(); c.arc(17.5, y, 3.6, 0, TAU); c.fill(); c.stroke(); } c.beginPath(); c.ellipse(12, 0, 10, 9.4, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = W; c.beginPath(); c.ellipse(6, 0, 5, 6, 0, 0, TAU); c.fill();
    c.fillStyle = INK; c.beginPath(); c.ellipse(3, 0, 1.8, 2.4, 0, 0, TAU); c.fill(); c.fillStyle = '#ffe27a'; for (const y of [-4, 4]) { c.beginPath(); c.arc(11, y, 2.2, 0, TAU); c.fill(); } c.fillStyle = INK; for (const y of [-4, 4]) { c.beginPath(); c.arc(10.4, y, 1.1, 0, TAU); c.fill(); } c.lineWidth = 1.9; c.beginPath(); for (const y of [-2.4, 0, 2.4]) { c.moveTo(15, y); c.lineTo(20, y * 1.3); } c.stroke();
  });
}
/* F = ficha, q = pose, face = ±1. El origen es el piso debajo del luchador. Devuelve puntos útiles en px. */
function drawFighter(c, F, q, face, o) {
  o = o || {}; const L = F.look, D = BODY[L.body], hs = HEI[L.height], out = {}, tec = L.extra === 'keytar', toca = tec && o.exp === 'w' && !q.rot, bare = L.top === 'cuero', est = L.top === 'estampada';
  if (toca) { const t = o.t || 0, k = Math.sin(t * .22); q = Object.assign({}, q, P([-2 + k * 4, 118 + Math.abs(k) * 5], -5 + k * 3, 7 * k, [14 + 16 * Math.sin(t * .37), 138 + 5 * Math.sin(t * .74)], [92, 176 + 3 * k], [-40, 0], [40, 0]), { sx: q.sx, sy: q.sy, al: q.al }); }
  c.save(); c.scale(face, 1); c.scale(hs, hs); c.globalAlpha *= q.al;
  c.scale(q.sx, q.sy);
  if (q.rot) { c.translate(0, -q.py); c.rotate(q.rot * DEG); c.translate(0, q.py); if (Math.abs(q.rot) > 80 && q.py < 40) c.translate(0, 0); }
  const lx = (face * q.sx >= 0 ? -1 : 1);
  const ln = q.ln * DEG, TL = 92, sin = Math.sin(ln), cos = Math.cos(ln);
  const hx = q.hx, hy = -q.hy, cx = hx + sin * TL, cy = hy - cos * TL; // base del cuello
  const at = (x, y) => [hx + x * cos - y * sin, hy + x * sin + y * cos]; // coord. locales del torso (y negativa = arriba)
  const sN = at(-D.sh * .52, -TL + 17), sF = at(D.sh * .5, -TL + 17), lN = at(-9, 4), lF = at(9, 4);
  const A = D.ar, G = D.le;
  const aN = ik(sN[0], sN[1], q.nx, -q.ny, 54, 52, 1), aF = ik(sF[0], sF[1], q.fx, -q.fy, 54, 52, 1);
  const kN = ik(lN[0], lN[1], q.ax, -q.ay - 15, 62, 60, -1), kF = ik(lF[0], lF[1], q.bx, -q.by - 15, 62, 60, -1);
  const jk = L.top === 'campera' || L.top === 'camperacap', lon = L.top === 'buzo' || L.top === 'camisa' || jk, sl = L.top !== 'musculosa' && L.top !== 'delantal' && L.top !== 'vestido' && !bare;
  const a1 = sl ? L.topC : L.skin, a2 = lon ? L.topC : L.skin;
  const longP = L.bottom === 'jean' || L.bottom === 'pantalon' || L.bottom === 'jogging' || L.bottom === 'calzas', l1 = L.bottom === 'pollera' ? L.skin : L.bottomC, l2 = longP ? L.bottomC : L.skin;
  const lr = L.bottom === 'jogging' ? 1.12 : L.bottom === 'calzas' ? .92 : 1;
  const dk = x => shade(hexOf(x), -.22);
  const arm = (S, E, far) => {
    const f = far ? dk : x => x;
    limb(c, S[0], S[1], E[0], E[1], E[2], E[3], [17 * A, 14 * A, 11 * A], f(a1), f(a2), lx);
    if (sl && !lon) { c.fillStyle = f(L.skin); c.beginPath(); const cort = L.manga ? .44 : .62, mx = lerp(S[0], E[0], cort), my = lerp(S[1], E[1], cort); cap(c, mx, my, 13.6 * A, E[0], E[1], 13 * A); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; const an = Math.atan2(E[1] - S[1], E[0] - S[0]) + Math.PI / 2; c.beginPath(); c.moveTo(mx - Math.cos(an) * 17 * A, my - Math.sin(an) * 17 * A); c.lineTo(mx + Math.cos(an) * 17 * A, my + Math.sin(an) * 17 * A); c.stroke(); }
    if (est) { c.strokeStyle = f((L.leaf || ['#c98f42'])[0]); c.lineCap = 'round'; const an = Math.atan2(E[1] - S[1], E[0] - S[0]); c.lineWidth = 3.4; c.beginPath(); for (const [k, z] of [[.02, -6], [.2, 6], [.36, -5], [.5, 5]]) { const px = lerp(S[0], E[0], k) - Math.sin(an) * z, py = lerp(S[1], E[1], k) + Math.cos(an) * z; for (const d of [-.7, 0, .7]) { c.moveTo(px, py); c.lineTo(px + Math.cos(an + d) * 9, py + Math.sin(an + d) * 9); } } c.stroke(); }
    if (L.stripes) { c.strokeStyle = f(L.topC2); c.lineWidth = 3.4; const an = Math.atan2(E[1] - S[1], E[0] - S[0]), w = 14 * A; for (const k of [-.5, 0, .5]) { c.beginPath(); c.moveTo(S[0] - Math.sin(an) * w * k * 1.3, S[1] + Math.cos(an) * w * k * 1.3); c.lineTo(lerp(S[0], E[0], L.manga ? .4 : .6) - Math.sin(an) * w * k * 1.3, lerp(S[1], E[1], L.manga ? .4 : .6) + Math.cos(an) * w * k * 1.3); c.stroke(); } }
    if (L.manga && far === lx < 0) irezumi(c, S, E, A, far); // siempre en el brazo izquierdo: mirando a la derecha es el de atrás
    if (L.tat && !far) { const an = Math.atan2(E[3] - E[1], E[2] - E[0]); c.save(); c.translate(lerp(E[0], E[2], .45), lerp(E[1], E[3], .45)); c.rotate(an); c.strokeStyle = 'rgba(32,44,70,.72)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-18, -5); c.quadraticCurveTo(-10, 7, -2, -4); c.quadraticCurveTo(6, -10, 14, 4); c.moveTo(-14, 6); c.lineTo(-4, 7); c.moveTo(4, 6); c.arc(4, 3, 3.4, 0, TAU); c.moveTo(16, -6); c.lineTo(20, 5); c.stroke(); c.restore(); }
    if (lon && L.top !== 'camisa') { const an = Math.atan2(E[3] - E[1], E[2] - E[0]); c.strokeStyle = f(L.topC2); c.lineWidth = 7; c.beginPath(); const px = lerp(E[0], E[2], .82), py = lerp(E[1], E[3], .82), w = 10 * A; c.moveTo(px + Math.sin(an) * w, py - Math.cos(an) * w); c.lineTo(px - Math.sin(an) * w, py + Math.cos(an) * w); c.stroke(); }
    if (F.look.gloves === 'vendas') { const an = Math.atan2(E[3] - E[1], E[2] - E[0]), w = 11 * A; c.strokeStyle = '#f1efe8'; c.lineWidth = 5; for (const k of [.68, .8, .92]) { const px = lerp(E[0], E[2], k), py = lerp(E[1], E[3], k); c.beginPath(); c.moveTo(px + Math.sin(an) * w, py - Math.cos(an) * w); c.lineTo(px - Math.sin(an) * w, py + Math.cos(an) * w); c.stroke(); } }
    if (L.extra === 'reloj' && !far) { const an = Math.atan2(E[3] - E[1], E[2] - E[0]), w = 11 * A, px = lerp(E[0], E[2], .8), py = lerp(E[1], E[3], .8); c.lineCap = 'butt'; for (const [lw, cl] of [[11, INK], [6, '#cfd5de']]) { c.strokeStyle = cl; c.lineWidth = lw; c.beginPath(); c.moveTo(px + Math.sin(an) * w, py - Math.cos(an) * w); c.lineTo(px - Math.sin(an) * w, py + Math.cos(an) * w); c.stroke(); } c.beginPath(); c.arc(px, py, 6.5, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
    hand(c, E[2], E[3], E[0], E[1], L, 14, o.open);
  };
  const leg = (S, K, y, x, ang, far) => {
    const f = far ? dk : z => z, sh = L.bottom === 'short';
    limb(c, S[0], S[1], K[0], K[1], K[2], K[3], [21 * G * lr, 17 * G * lr, 11.5 * G * lr], f(l1), f(l2), lx);
    if (sh) { c.fillStyle = f(L.bottomC); c.strokeStyle = INK; c.lineWidth = O; const an = Math.atan2(K[1] - S[1], K[0] - S[0]), w = 22 * G, ex = lerp(S[0], K[0], .86), ey = lerp(S[1], K[1], .86); c.beginPath(); c.moveTo(ex + Math.sin(an) * w, ey - Math.cos(an) * w); c.lineTo(ex - Math.sin(an) * w, ey + Math.cos(an) * w); c.stroke(); }
    if (L.bottom === 'jean') { c.strokeStyle = shade(hexOf(f(l2)), .35); c.lineWidth = 6; const an = Math.atan2(K[3] - K[1], K[2] - K[0]), w = 11 * G, ex = lerp(K[0], K[2], .9), ey = lerp(K[1], K[3], .9); c.beginPath(); c.moveTo(ex + Math.sin(an) * w, ey - Math.cos(an) * w); c.lineTo(ex - Math.sin(an) * w, ey + Math.cos(an) * w); c.stroke(); }
    if (L.rip && !far) { c.fillStyle = shade(L.bottomC, .55); c.strokeStyle = shade(L.bottomC, -.5); c.lineWidth = 2; for (const [k, z] of [[.8, 7], [.3, 5]]) { const X = k > .5 ? lerp(S[0], K[0], k) : lerp(K[0], K[2], k), Y = k > .5 ? lerp(S[1], K[1], k) : lerp(K[1], K[3], k); c.beginPath(); c.ellipse(X + 3, Y, z + 3, z * .6, .3, 0, TAU); c.fill(); c.stroke(); } }
    if (L.bottom === 'jogging') { c.strokeStyle = f(L.topC2); c.lineWidth = 4; c.beginPath(); c.moveTo(S[0], S[1]); c.lineTo(K[0], K[1]); c.lineTo(K[2], K[3]); c.stroke(); }
    if (L.socks) { const an = Math.atan2(K[3] - K[1], K[2] - K[0]), w = 12 * G; c.lineCap = 'butt'; for (const [lw, cl, z] of [[17, INK, w + 3], [11, f(L.socks), w]]) { c.strokeStyle = cl; c.lineWidth = lw; const ex = lerp(K[0], K[2], .9), ey = lerp(K[1], K[3], .9); c.beginPath(); c.moveTo(ex + Math.sin(an) * z, ey - Math.cos(an) * z); c.lineTo(ex - Math.sin(an) * z, ey + Math.cos(an) * z); c.stroke(); } }
    shoe(c, K[2] - 2, -K[3] - 15, ang, f(L.shoesC), lx);
  };
  // cabeza: posición
  const ha = (q.ln * .45 + q.hd) * DEG, hX = cx + Math.sin(ha) * 50 + 4, hY = cy - Math.cos(ha) * 50 + 2;
  c.save(); c.translate(hX, hY); c.rotate(ha); hairBack(c, L, o.t || 0, q); c.restore();
  if (tec && !toca) { c.save(); c.translate(hx, hy); c.rotate(ln); c.translate(-20, -62); c.rotate(-2.1); c.scale(.86, -.86); keytar(c); c.restore(); }
  arm(sF, aF, true); leg(lF, kF, q.by, q.bx, q.tb, true); leg(lN, kN, q.ay, q.ax, q.ta, false);
  // cadera
  c.save(); c.translate(hx, hy); c.rotate(ln);
  c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = O * 2;
  c.beginPath();
  if (L.bottom === 'pollera') { c.moveTo(-D.hi, -16); c.lineTo(D.hi + 2, -16); c.quadraticCurveTo(D.hi + 20, 14, D.hi + 20, 42); c.quadraticCurveTo(0, 54, -D.hi - 18, 42); c.quadraticCurveTo(-D.hi - 16, 10, -D.hi, -16); }
  else c.roundRect(-D.hi, -14, D.hi * 2, 34, 15);
  c.stroke(); c.fillStyle = L.bottomC; c.fill();
  if (L.bottom === 'pollera') { c.save(); c.clip(); c.fillStyle = L.topC2; c.fillRect(-90, 32, 180, 8); c.fillStyle = 'rgba(15,8,40,.25)'; c.fillRect(lx < 0 ? 12 : -80, -20, 70, 90); c.restore(); }
  // torso
  const sw = D.sh, w = D.wa, T = -TL;
  c.beginPath(); c.moveTo(-12, T + 2); c.quadraticCurveTo(-sw + 4, T + 2, -sw, T + 20);
  c.bezierCurveTo(-sw + 2, T + 48, -w, -50, -w, -30); c.quadraticCurveTo(-w, -8, -D.hi + 1, 3);
  c.quadraticCurveTo(0, 12, D.hi - 1, 3); c.quadraticCurveTo(w + D.be + 2, -10, w + D.be, -32);
  c.bezierCurveTo(w + D.be * .7, -54, sw + D.ch, T + 52, sw - 2 + D.ch * .4, T + 22); c.quadraticCurveTo(sw - 6, T + 3, 12, T + 2); c.closePath();
  c.stroke(); const tc = L.top === 'delantal' ? '#f1efe8' : L.topC; c.fillStyle = tc; c.fill();
  c.save(); c.clip();
  if (bare) { const m = shade(L.skin, -.3); c.strokeStyle = m; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(9, T + 28); c.lineTo(10, T + 46); c.moveTo(-30, T + 40); c.quadraticCurveTo(-12, T + 56, 9, T + 47); c.quadraticCurveTo(28, T + 56, 40, T + 40); c.moveTo(10, T + 54); c.lineTo(11, -10); c.stroke(); c.lineWidth = 2.6; c.beginPath(); for (const y of [T + 62, T + 75]) { c.moveTo(-8, y); c.quadraticCurveTo(0, y + 4, 8, y + 1); c.moveTo(14, y + 1); c.quadraticCurveTo(22, y + 4, 28, y); } c.moveTo(-24, -14); c.lineTo(-10, 4); c.moveTo(34, -14); c.lineTo(24, 4); c.stroke(); c.fillStyle = shade(L.skin, -.42); c.beginPath(); c.arc(-14, T + 41, 3.4, 0, TAU); c.arc(29, T + 41, 3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(11, -14, 2, 3.4, 0, 0, TAU); c.fill(); }
  if (est) { hojas(c, L, T); c.fillStyle = L.skin; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-14, T - 2); c.quadraticCurveTo(-2, T + 26, 14, T + 56); c.quadraticCurveTo(26, T + 26, 32, T - 2); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(14, T + 56); c.lineTo(15, 16); c.stroke(); c.strokeStyle = shade(L.skin, -.3); c.lineWidth = 2.6; c.beginPath(); c.moveTo(12, T + 26); c.lineTo(13, T + 44); c.stroke(); c.fillStyle = L.topC2; for (const y of [T + 68, T + 86]) { c.beginPath(); c.arc(19, y, 2.8, 0, TAU); c.fill(); } }
  if (L.top === 'futbol') { c.fillStyle = L.topC2; for (let k = -3; k < 4; k++) c.fillRect(k * 22 - 5, T - 6, 11, 120); }
  if (L.top === 'delantal') { c.fillStyle = L.topC; c.beginPath(); c.moveTo(-14, T + 24); c.lineTo(26, T + 24); c.lineTo(w + D.be + 12, -40); c.lineTo(w + D.be + 12, 20); c.lineTo(-w + 6, 20); c.lineTo(-w + 6, -40); c.fill(); c.strokeStyle = L.topC2; c.lineWidth = 4; c.stroke(); c.fillStyle = L.topC2; c.fillRect(-4, -36, 34, 5); }
  if (L.top === 'musculosa') { c.fillStyle = L.skin; c.beginPath(); c.ellipse(-sw - 2, T + 10, 17, 28, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(sw + 6, T + 10, 17, 28, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(8, T, 17, 22, 0, 0, TAU); c.fill(); c.strokeStyle = L.topC2; c.lineWidth = 4; c.beginPath(); c.ellipse(8, T, 17, 22, 0, 0, Math.PI); c.stroke(); }
  if (L.top === 'vestido') { c.fillStyle = L.topC2; for (let k = 0; k < 14; k++) { c.beginPath(); c.arc(-40 + (k * 37) % 88, T + 26 + (k * 23) % 72, 4, 0, TAU); c.fill(); } c.fillStyle = L.skin; c.beginPath(); c.ellipse(8, T, 16, 17, 0, 0, TAU); c.fill(); }
  if (L.stripes) { c.fillStyle = L.topC2; for (let k = -5; k < 6; k++) c.fillRect(k * 12 - 2.5, T - 6, 5, 120); }
  if (L.top === 'camperacap') { c.fillStyle = L.topC2; c.beginPath(); c.moveTo(-6, T - 2); c.lineTo(32, T - 2); c.lineTo(24, -44); c.lineTo(20, 14); c.lineTo(12, 14); c.lineTo(10, -44); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-6, T); c.lineTo(10, -44); c.lineTo(12, 14); c.moveTo(32, T); c.lineTo(24, -44); c.lineTo(20, 14); c.stroke(); c.strokeStyle = '#c9ced6'; c.lineWidth = 2; c.beginPath(); c.moveTo(9, -46); c.lineTo(11, 14); c.stroke(); }
  if (L.raya) { c.strokeStyle = L.raya; c.lineWidth = 1.8; c.beginPath(); for (let k = -7; k < 8; k++) { c.moveTo(k * 10 + 4, T - 4); c.lineTo(k * 10 + 4, 24); } c.stroke(); }
  if (L.top === 'campera') { c.fillStyle = L.topC2; c.beginPath(); c.moveTo(2, T); c.lineTo(28, T); c.lineTo(22, 14); c.lineTo(8, 14); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(2, T); c.lineTo(8, 14); c.moveTo(28, T); c.lineTo(22, 14); c.stroke(); }
  if (L.tie) { c.fillStyle = L.tie; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(11, T + 6); c.lineTo(20, T + 6); c.lineTo(18, T + 16); c.lineTo(23, -28); c.lineTo(16, -14); c.lineTo(9, -28); c.lineTo(13, T + 16); c.closePath(); c.fill(); c.stroke(); }
  if (L.denim) { c.strokeStyle = '#e8c27a'; c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(-34, T + 30); c.lineTo(2, T + 30); c.moveTo(-22, T + 32); c.lineTo(-18, 10); c.stroke(); c.setLineDash([]); c.fillStyle = shade(L.topC, -.16); c.strokeStyle = shade(L.topC, -.5); c.fillRect(-24, T + 34, 22, 20); c.strokeRect(-24, T + 34, 22, 20); }
  if (L.top === 'camisa' || L.top === 'remangada') { c.strokeStyle = shade(L.topC, -.45); c.lineWidth = 2.5; c.beginPath(); c.moveTo(14, T); c.lineTo(15, 14); c.stroke(); c.fillStyle = L.topC2; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(18, T + 26 + k * 20, 2.6, 0, TAU); c.fill(); } }
  if (L.top === 'buzo') { c.fillStyle = L.topC2; c.beginPath(); c.moveTo(-10, -34); c.lineTo(30, -34); c.lineTo(38, -8); c.lineTo(-18, -8); c.fill(); }
  c.fillStyle = 'rgba(18,8,46,.27)'; c.beginPath(); if (lx < 0) { c.moveTo(sw + 20, T - 10); c.lineTo(sw * .42, T - 10); c.quadraticCurveTo(w * .1, -40, w * .3, 30); c.lineTo(sw + 40, 30); } else { c.moveTo(-sw - 20, T - 10); c.lineTo(-sw * .42, T - 10); c.quadraticCurveTo(-w * .1, -40, -w * .3, 30); c.lineTo(-sw - 40, 30); } c.fill();
  if (F.mark && L.top !== 'delantal' && L.top !== 'campera') { c.translate(8, T + 50); c.scale(face * q.sx >= 0 ? 1 : -1, 1); c.font = '700 32px "Bowlby One",Impact,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 5; c.strokeStyle = INK; c.strokeText(F.mark, 0, 0); c.fillStyle = '#fff'; c.fillText(F.mark, 0, 0); }
  c.restore();
  // ruedo suelto de la camisa abierta y elástico del short
  if (est) { const p = () => { c.beginPath(); c.moveTo(-w - 3, -14); c.quadraticCurveTo(-D.hi - 4, 2, -D.hi - 7, 21); c.quadraticCurveTo(0, 32, D.hi + 9, 21); c.quadraticCurveTo(w + D.be + 6, 0, w + D.be + 3, -14); }; c.save(); p(); c.strokeStyle = INK; c.lineWidth = O * 2; c.stroke(); c.fillStyle = L.topC; c.fill(); c.clip(); hojas(c, L, T); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(15, -16); c.lineTo(16, 30); c.stroke(); c.fillStyle = 'rgba(18,8,46,.27)'; c.fillRect(lx < 0 ? 12 : -60, -20, 48, 60); c.restore(); }
  if (bare) { c.lineCap = 'butt'; for (const [y, lw, cl] of [[5, 21, INK], [0, 7, L.topC2], [8, 9, L.bottomC]]) { c.strokeStyle = cl; c.lineWidth = lw; const z = D.hi + (cl === INK ? 3 : 0); c.beginPath(); c.moveTo(-z, y - 2); c.quadraticCurveTo(0, y + 7, z, y - 2); c.stroke(); } }
  // cuello de la prenda
  if (est) { c.fillStyle = shade(L.topC, .25); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-18, T + 1); c.lineTo(-24, T + 22); c.lineTo(-1, T + 26); c.lineTo(-10, T + 2); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(29, T + 1); c.lineTo(40, T + 18); c.lineTo(23, T + 27); c.lineTo(25, T + 2); c.closePath(); c.fill(); c.stroke(); }
  if (L.top === 'buzo' || L.top === 'camperacap') { c.fillStyle = shade(L.topC, .16); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(0, T + 8, 27, 13, -.1, 0, TAU); c.fill(); c.stroke(); }
  else if (L.top === 'camisa' || L.top === 'remangada' || L.top === 'campera') { c.fillStyle = shade(L.topC, .2); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-16, T + 2); c.lineTo(6, T + 20); c.lineTo(14, T + 4); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(26, T + 3); c.lineTo(18, T + 20); c.lineTo(12, T + 4); c.closePath(); c.fill(); c.stroke(); }
  if (L.extra === 'clavel') { c.save(); c.translate(-13, T + 32); c.fillStyle = '#3f9a4c'; c.beginPath(); c.ellipse(3, 8, 3, 7, -.3, 0, TAU); c.fill(); blob(c, '#e5352b', c => { for (let k = 0; k < 5; k++) { const a = k * TAU / 5; c.moveTo(Math.cos(a) * 5 + 5, Math.sin(a) * 5); c.arc(Math.cos(a) * 5, Math.sin(a) * 5, 5, 0, TAU); } }, 4); c.fillStyle = '#a81f1a'; c.beginPath(); c.arc(0, 0, 3, 0, TAU); c.fill(); c.restore(); }
  if (L.cord) { c.strokeStyle = L.cord; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(10, 6); c.quadraticCurveTo(4, 14, 5, 24); c.moveTo(12, 6); c.quadraticCurveTo(18, 14, 16, 26); c.stroke(); }
  c.restore();
  const neckOrn = () => { if (L.extra === 'perlas') { c.save(); c.translate(hx, hy); c.rotate(ln); c.lineWidth = 2; c.strokeStyle = INK; c.fillStyle = '#ffffff'; for (let k = 0; k < 7; k++) { const u = k / 6, x = -10 + 35 * u, y = T + 5 + Math.sin(u * Math.PI) * 19; c.beginPath(); c.arc(x, y, 4.6, 0, TAU); c.fill(); c.stroke(); } c.restore(); return; } if (L.extra !== 'cadena' && L.extra !== 'silbato' && !L.gold) return; c.save(); c.translate(hx, hy); c.rotate(ln); const ch = L.extra === 'cadena' || L.gold; c.strokeStyle = L.gold ? '#ffc93a' : ch ? '#d8dde6' : '#e5352b'; c.lineWidth = ch ? 3.4 : 4; c.beginPath(); c.moveTo(-10, T + 4); c.quadraticCurveTo(10, T + (ch ? 46 : 60), 25, T + 5); c.stroke(); c.fillStyle = L.gold ? '#ffc93a' : ch ? '#eef1f6' : '#c9ced6'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); if (ch) c.roundRect(5, T + 23, 10, 13, 2); else { c.roundRect(4, T + 30, 20, 8, 2); c.moveTo(17, T + 40); c.arc(9, T + 40, 8, 0, TAU); } c.stroke(); c.fill(); c.restore(); };
  // cuello y cabeza
  limbSimple(c, cx, cy + 6, hX - 4, hY + 22, 13, L.skin); neckOrn();
  c.save(); c.translate(hX, hY); c.rotate(ha); drawHead(c, F, o.exp || 'n', o.t || 0, lx); c.restore();
  if (tec) { c.save(); c.translate(hx, hy); c.rotate(ln); c.lineCap = 'round'; for (const [lw, cl] of [[11, INK], [5.5, '#ffd23a']]) { c.strokeStyle = cl; c.lineWidth = lw; c.beginPath(); c.moveTo(-26, T + 7); c.quadraticCurveTo(4, T + 40, w + 1, -20); c.stroke(); } if (toca) { c.translate(18, -20); c.rotate(-.3); keytar(c, o.t || 0); } c.restore(); }
  arm(sN, aN, false);
  if (o.flash) { }
  c.restore();
  // puntos en mundo (relativos al origen) para estelas
  const wp = (x, y) => { let X = x, Y = y; if (q.rot) { const r = q.rot * DEG, ry = Y + q.py; const X2 = X * Math.cos(r) - ry * Math.sin(r), Y2 = X * Math.sin(r) + ry * Math.cos(r); X = X2; Y = Y2 - q.py; } return [X * q.sx * hs * face, Y * q.sy * hs]; };
  out.n = wp(aN[2], aN[3]); out.f = wp(aF[2], aF[3]); out.a = wp(kN[2], kN[3]); out.b = wp(kF[2], kF[3]); out.head = wp(hX, hY);
  return out;
}
function hexOf(c) { if (c[0] === '#') return c; const m = c.match(/\d+/g); return '#' + ((1 << 24) + (+m[0] << 16) + (+m[1] << 8) + +m[2]).toString(16).slice(1); }
function limbSimple(c, x0, y0, x1, y1, r, col) { c.fillStyle = INK; c.beginPath(); cap(c, x0, y0, r + O, x1, y1, r + O - 1); c.fill(); c.fillStyle = shade(col, -.32); c.beginPath(); cap(c, x0, y0, r, x1, y1, r - 1); c.fill(); }

/* ---- cabeza (3/4 mirando a la derecha, radio ~44) ---- */
function facePath(c, L) {
  const s = { ovalada: [34, 40, 19, 44], redonda: [40, 36, 26, 41], cuadrada: [38, 42, 33, 43], larga: [32, 43, 17, 52] }[L.face], [w, , ch, b] = s;
  c.beginPath(); c.moveTo(-4, -44); c.bezierCurveTo(-34, -44, -w - 6, -22, -w - 3, 0);
  c.bezierCurveTo(-w - 1, 18, -w + 8, b - 10, -ch + 8, b - 3); c.quadraticCurveTo(6, b + 5, ch + 2, b - 3);
  c.bezierCurveTo(w - 2, b - 12, w + 4, 14, w + 2, 0); c.bezierCurveTo(w + 6, -24, 24, -44, -4, -44); c.closePath();
}
function ink(c, w) { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
function blob(c, col, f, w) { c.beginPath(); f(c); c.closePath(); ink(c, w || O * 2); c.fillStyle = col; c.fill(); }
function hairBack(c, L, t, q) {
  const h = L.hairC, sw = Math.sin(t * .1) * 5 - (q ? q.ln * .2 : 0);
  if (L.hair === 'largo') blob(c, shade(h, -.25), c => { c.moveTo(-10, -46); c.bezierCurveTo(-62, -40, -52, 20, -58 + sw, 74); c.quadraticCurveTo(-34, 88, -10, 70); c.lineTo(10, 20); c.lineTo(10, -40); });
  if (L.hair === 'carre' || L.hair === 'flequillo') blob(c, shade(h, -.25), c => { c.moveTo(-6, -46); c.bezierCurveTo(-60, -44, -50, 10, -52 + sw * .4, 38); c.quadraticCurveTo(-30, 50, -8, 38); c.lineTo(10, 10); });
  if (L.hair === 'colita') blob(c, h, c => { c.moveTo(-32, -30); c.bezierCurveTo(-70, -44, -86 + sw, -6, -78 + sw * 2, 44); c.quadraticCurveTo(-60 + sw, 30, -54, 8); c.quadraticCurveTo(-46, -8, -30, -14); });
  if (L.hair === 'rodete') blob(c, h, c => { c.arc(-26, -52, 21, 0, TAU); });
  if (L.hair === 'melena') blob(c, shade(h, -.2), c => { c.moveTo(-4, -56); c.bezierCurveTo(-76, -58, -72, 0, -74 + sw, 40); c.quadraticCurveTo(-66 + sw, 66, -36, 62); c.quadraticCurveTo(-14, 66, -4, 48); c.lineTo(12, 10); c.lineTo(12, -44); });
  if (L.hair === 'batido') blob(c, shade(h, -.16), c => { c.moveTo(0, -62); c.bezierCurveTo(-74, -72, -74, 0, -56, 26); c.quadraticCurveTo(-40, 40, -18, 28); c.lineTo(8, 6); });
  if (L.hair === 'afro') blob(c, h, c => { for (let k = 0; k < 13; k++) { const a = k / 13 * TAU; const x = -6 + Math.cos(a) * 52, y = -18 + Math.sin(a) * 48; c.moveTo(x + 20, y); c.arc(x, y, 20, 0, TAU); } c.moveTo(48, -18); c.arc(-6, -18, 54, 0, TAU); });
  if (L.hair === 'rulos') blob(c, shade(h, -.2), c => { for (const [x, y, r] of [[-40, -14, 16], [-44, 8, 14], [-40, 28, 12], [-30, -36, 18]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } });
}
function drawHead(c, F, exp, t, lx) {
  const L = F.look, sk = L.skin, sd = shade(sk, -.24), h = L.hairC, hd = shade(h, -.35), hl = shade(h, .22);
  const b = { ovalada: 44, redonda: 41, cuadrada: 43, larga: 52 }[L.face];
  facePath(c, L); ink(c, O * 2); c.fillStyle = sk; c.fill();
  c.save(); facePath(c, L); c.clip();
  c.fillStyle = sd; c.beginPath(); if (lx < 0) { c.moveTo(44, -50); c.lineTo(30, -50); c.quadraticCurveTo(40, 0, 20, 24); c.quadraticCurveTo(8, 40, -20, b + 8); c.lineTo(50, b + 10); } else { c.moveTo(-50, -50); c.lineTo(-22, -50); c.quadraticCurveTo(-34, 0, -14, 26); c.quadraticCurveTo(0, 38, 20, b + 8); c.lineTo(-50, b + 10); } c.fill();
  c.fillStyle = 'rgba(230,60,50,.16)'; c.beginPath(); c.ellipse(4, 15, 10, 6, 0, 0, TAU); c.fill();
  // barba dentro de la cara
  const BD = L.beard, bc = L.hair === 'pelado' ? L.hairC : h;
  if (BD === 'sombra') { c.fillStyle = bc; c.globalAlpha = .26; c.beginPath(); c.moveTo(-40, 2); c.quadraticCurveTo(-16, 16, -2, 19); c.quadraticCurveTo(18, 12, 40, 18); c.lineTo(40, 70); c.lineTo(-40, 70); c.fill(); c.globalAlpha = 1; }
  if (BD === 'barba' || BD === 'barbalarga') { c.fillStyle = bc; c.beginPath(); c.moveTo(-42, -8); c.lineTo(-24, -6); c.quadraticCurveTo(-20, 16, 0, 18); c.quadraticCurveTo(20, 10, 34, 17); c.lineTo(44, 14); c.lineTo(44, 70); c.lineTo(-44, 70); c.fill(); }
  if (BD === 'barbacorta') { c.fillStyle = bc; c.globalAlpha = .82; c.beginPath(); c.moveTo(-42, -6); c.lineTo(-27, -4); c.quadraticCurveTo(-24, 22, -4, 25); c.quadraticCurveTo(4, 17, 20, 17); c.quadraticCurveTo(32, 16, 36, 22); c.lineTo(44, 20); c.lineTo(44, 70); c.lineTo(-44, 70); c.fill(); c.globalAlpha = 1; }
  if (BD === 'chivita') { c.fillStyle = bc; c.beginPath(); c.moveTo(12, 33); c.quadraticCurveTo(20, 31, 27, 33); c.quadraticCurveTo(28, 48, 17, 50); c.quadraticCurveTo(7, 47, 12, 33); c.fill(); c.globalAlpha = .28; c.beginPath(); c.moveTo(-40, 8); c.quadraticCurveTo(-18, 30, 8, 34); c.lineTo(34, 34); c.lineTo(34, 70); c.lineTo(-40, 70); c.fill(); c.globalAlpha = 1; }
  if (BD === 'candado') { c.fillStyle = bc; c.beginPath(); c.moveTo(8, 18); c.quadraticCurveTo(22, 12, 34, 18); c.lineTo(34, 44); c.quadraticCurveTo(20, 60, 6, 46); c.fill(); }
  c.restore();
  if (BD === 'barbalarga') blob(c, bc, c => { c.moveTo(-26, b - 16); c.quadraticCurveTo(-22, b + 20, 12, b + 34); c.quadraticCurveTo(36, b + 14, 32, b - 18); c.quadraticCurveTo(8, b + 2, -26, b - 16); }, 6);
  // oreja
  c.beginPath(); c.ellipse(-19, 3, 8, 12, -.15, 0, TAU); ink(c, 6); c.fillStyle = sk; c.fill(); c.strokeStyle = sd; c.lineWidth = 3; c.beginPath(); c.arc(-18, 3, 4, -1.6, 1.8); c.stroke();
  // ojos
  const eN = [8, -3], eF = [28, -4], shut = exp === 'h', X = exp === 'k';
  if (X || shut) {
    c.strokeStyle = INK; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath();
    for (const [x, y, r] of [[8, -3, 6.5], [28, -4, 5]]) if (X) { c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); } else { c.moveTo(x - r, y - r + 1); c.lineTo(x + r - 1, y); c.lineTo(x - r, y + r); }
    c.stroke();
  } else if (exp === 'd') {
    c.strokeStyle = INK; c.lineWidth = 2.6; for (const [x, y] of [eN, eF]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); c.stroke(); c.beginPath(); for (let a = 0; a < 11; a += .4) { const r = a * .75; c.lineTo(x + Math.cos(a + t * .2) * r, y + Math.sin(a + t * .2) * r); } c.stroke(); }
  } else {
    const bl = exp === 'n' && t % 190 < 7, hh = bl ? 1 : exp === 'w' ? 6 : 8.5;
    for (const [x, y, w] of [[8, -3, 8.5], [28, -4, 6.5]]) {
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, w, hh, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke();
      if (!bl) { c.fillStyle = INK; c.beginPath(); c.ellipse(x + 2.4, y + .6, w * .48, Math.min(5, hh * .75), 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + .8, y - 2, 1.6, 0, TAU); c.fill(); }
      c.strokeStyle = INK; c.lineWidth = 3.6; c.beginPath(); c.moveTo(x - w - .5, y - (exp === 'a' ? 7 : 4)); c.quadraticCurveTo(x, y - hh - 3, x + w + .5, y - (exp === 'a' ? 1 : 3)); c.stroke();
    }
  }
  // cejas
  const bw = { finas: 3.4, normales: 5.6, gruesas: 9 }[L.brow], an = exp === 'a' || exp === 'b' ? 5 : exp === 'h' || exp === 'd' ? -5 : exp === 'n' ? 3 : -1, by = exp === 'w' ? -20 : -16;
  c.strokeStyle = L.hair === 'pelado' ? shade(L.hairC, -.2) : hd; c.lineWidth = bw; c.lineCap = 'round'; c.beginPath(); c.moveTo(-3, by - an * .7); c.quadraticCurveTo(8, by - 3 - an * .2, 17, by + an); c.moveTo(24, by + an); c.lineTo(35, by - an * .6 - 1); c.stroke();
  // nariz
  const ns = { chica: .75, normal: 1, grande: 1.5 }[L.nose];
  c.fillStyle = sd; c.beginPath(); c.moveTo(20, 1); c.quadraticCurveTo(20 + 14 * ns, 6 * ns, 20 + 13 * ns, 6 + 6 * ns); c.quadraticCurveTo(22, 11 + 5 * ns, 16, 8 + 3 * ns); c.fill();
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(21, 2); c.quadraticCurveTo(20 + 15 * ns, 6 * ns, 20 + 13 * ns, 6 + 6 * ns); c.quadraticCurveTo(24, 11 + 4 * ns, 18, 9 + 3 * ns); c.stroke();
  // boca
  const my = 27 + (L.face === 'larga' ? 4 : 0) + (ns > 1 ? 2 : 0); c.lineWidth = 3.6; c.strokeStyle = INK;
  if (exp === 'a' || exp === 'h' || exp === 'k') { c.fillStyle = '#5c1420'; c.beginPath(); c.ellipse(19, my, 11, exp === 'a' ? 8 : 6.5, -.05, 0, TAU); c.fill(); c.stroke(); if (exp === 'a') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(10, my - 4); c.quadraticCurveTo(19, my - 8, 28, my - 4); c.lineTo(27, my - 1); c.lineTo(11, my - 1); c.fill(); } else if (exp === 'k') { c.fillStyle = '#ef6a7a'; c.beginPath(); c.ellipse(26, my + 6, 6, 9, -.3, 0, TAU); c.fill(); c.stroke(); } }
  else if (exp === 'b') { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(9, my - 5, 20, 9, 3); c.fill(); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(16, my - 5); c.lineTo(16, my + 4); c.moveTo(23, my - 5); c.lineTo(23, my + 4); c.stroke(); }
  else if (exp === 'w') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(6, my - 5); c.quadraticCurveTo(19, my - 1, 31, my - 6); c.quadraticCurveTo(22, my + 12, 6, my - 5); c.fill(); c.stroke(); }
  else if (exp === 'd') { c.beginPath(); c.moveTo(8, my); c.quadraticCurveTo(13, my - 6, 18, my); c.quadraticCurveTo(23, my + 6, 28, my); c.stroke(); }
  else { if (BD === 'barba') { c.strokeStyle = '#c98472'; c.lineWidth = 4.4; } c.beginPath(); c.moveTo(10, my + 1); c.quadraticCurveTo(20, my + (BD === 'barba' ? 4 : 1), 28, my - 3); c.stroke(); }
  if (BD === 'chivita') { c.strokeStyle = bc; c.lineWidth = 4.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(7, 22); c.quadraticCurveTo(14, 17, 21, 19); c.quadraticCurveTo(29, 17, 34, 21); c.stroke(); }
  if (BD === 'barbacorta' || BD === 'bigote' || BD === 'bicolor' || BD === 'candado' || BD === 'barba' || BD === 'barbalarga') { c.fillStyle = bc; c.beginPath(); c.moveTo(20, 15 + ns * 2); c.quadraticCurveTo(4, 15, 0, 26); c.quadraticCurveTo(12, 26, 21, 21 + ns); c.quadraticCurveTo(30, 25, 38, 23); c.quadraticCurveTo(34, 14, 20, 15 + ns * 2); c.fill(); c.strokeStyle = shade(bc, -.5); c.lineWidth = 2; c.stroke(); if (BD === 'bicolor') { c.fillStyle = '#f2f0ea'; c.beginPath(); c.moveTo(20, 15 + ns * 2); c.quadraticCurveTo(34, 14, 38, 23); c.quadraticCurveTo(30, 25, 21, 21 + ns); c.fill(); c.stroke(); } }
  if (L.fem) { c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (const [x, y, d] of [[-1, -8, -1], [2, -11, -1], [36, -9, 1]]) { c.moveTo(x, y); c.lineTo(x + d * 6, y - 5); } c.stroke(); if (exp === 'n' || exp === 'w') { c.strokeStyle = '#e0304a'; c.lineWidth = exp === 'w' ? 4 : 5.5; c.beginPath(); if (exp === 'w') { c.moveTo(6, my - 5); c.quadraticCurveTo(22, my + 13, 31, my - 6); } else { c.moveTo(11, my + 1); c.quadraticCurveTo(20, my + 3, 27, my - 2); } c.stroke(); } }
  if (L.extra === 'aros') { c.fillStyle = '#ffd23a'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(-19, 24, 7, 0, TAU); c.stroke(); c.fill(); }
  // lentes
  if (L.glasses === 'aviador') {
    c.fillStyle = '#2a2024'; c.strokeStyle = '#d8b25a'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-5, -13); c.lineTo(17, -13); c.quadraticCurveTo(21, 0, 12, 7); c.quadraticCurveTo(-3, 9, -5, -13); c.moveTo(22, -13); c.lineTo(40, -14); c.quadraticCurveTo(42, 6, 31, 7); c.quadraticCurveTo(22, 4, 22, -13); c.fill(); c.stroke(); c.beginPath(); c.moveTo(16, -12); c.lineTo(23, -12); c.moveTo(-5, -10); c.lineTo(-20, -4); c.stroke();
    c.strokeStyle = 'rgba(255,214,170,.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(1, -7); c.lineTo(8, -10); c.moveTo(27, -8); c.lineTo(32, -10); c.stroke();
  } else if (L.glasses === 'chorros') {
    const f = () => { c.beginPath(); c.moveTo(-8, -13); c.quadraticCurveTo(16, -20, 43, -14); c.quadraticCurveTo(46, 0, 35, 6); c.quadraticCurveTo(26, 7, 21, -2); c.quadraticCurveTo(14, 9, 0, 6); c.quadraticCurveTo(-9, 1, -8, -13); c.closePath(); }; c.strokeStyle = INK; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(-7, -8); c.lineTo(-23, -4); c.stroke(); f(); c.lineWidth = 7; c.stroke(); c.strokeStyle = '#e5352b'; c.lineWidth = 5; c.beginPath(); c.moveTo(-7, -8); c.lineTo(-23, -4); c.stroke();
    const g = c.createLinearGradient(-8, -16, 40, 8); g.addColorStop(0, '#6a3df0'); g.addColorStop(.45, '#2f7fd8'); g.addColorStop(1, '#ff9a3a'); c.fillStyle = g; f(); c.fill(); c.strokeStyle = '#e5352b'; c.lineWidth = 4.4; c.beginPath(); c.moveTo(-7, -12); c.quadraticCurveTo(16, -19, 42, -13); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -6); c.lineTo(8, -10); c.moveTo(28, -9); c.lineTo(34, -9); c.stroke();
  } else if (L.glasses === 'redondossol') {
    for (const [lw, cl] of [[7, INK], [3, '#c9963e']]) { c.strokeStyle = cl; c.lineWidth = lw; c.beginPath(); c.arc(8, -3, 12.5, 0, TAU); c.moveTo(39.5, -4); c.arc(29.5, -4, 10, 0, TAU); if (lw === 7) { c.fillStyle = '#1d1613'; c.fill(); } c.moveTo(-5, -5); c.lineTo(-22, -3); c.stroke(); } c.strokeStyle = 'rgba(255,220,180,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(2, -8); c.lineTo(9, -11); c.moveTo(26, -9); c.lineTo(31, -11); c.stroke();
  } else if (L.glasses !== 'nada') {
    const sq = L.glasses !== 'redondos', sun = L.glasses === 'sol'; c.lineWidth = 4; c.strokeStyle = INK; c.beginPath();
    if (sq) { c.roundRect(-4, -14, 22, 19, 5); c.roundRect(22, -14, 17, 19, 5); } else { c.arc(8, -4, 12, 0, TAU); c.moveTo(39, -4); c.arc(29, -4, 10, 0, TAU); }
    c.fillStyle = sun ? '#17171f' : 'rgba(170,225,255,.32)'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-4, -6); c.lineTo(-22, -3); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(3, -9); c.lineTo(9, -11); c.stroke();
  }
  hairFront(c, L, h, hd, hl, t); hatOn(c, L, t);
  if (L.extra === 'lapiz') { c.save(); c.translate(-27, -13); c.rotate(-.42); c.fillStyle = INK; c.fillRect(-23, -6, 50, 12); c.fillStyle = '#f6b81a'; c.fillRect(-16, -3, 32, 6); c.fillStyle = '#f07ab0'; c.fillRect(-21, -3, 6, 6); c.fillStyle = '#ffe3c0'; c.beginPath(); c.moveTo(16, -3); c.lineTo(25, 0); c.lineTo(16, 3); c.fill(); c.restore(); }
}
function hairFront(c, L, h, hd, hl, t) {
  const line = f => { c.strokeStyle = hl; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); f(); c.stroke(); };
  const capH = c => { c.moveTo(-40, 6); c.bezierCurveTo(-54, -34, -30, -58, 2, -56); c.bezierCurveTo(28, -56, 42, -38, 38, -18); c.quadraticCurveTo(28, -28, 14, -28); c.quadraticCurveTo(-8, -26, -16, -12); c.lineTo(-20, -2); c.quadraticCurveTo(-28, -10, -30, 8); };
  if (L.hat === 'gorrito' || L.hat === 'piluso' || L.hat === 'funyi') { blob(c, h, c => { c.moveTo(-40, 8); c.lineTo(-42, -16); c.lineTo(-18, -22); c.lineTo(-20, -2); c.quadraticCurveTo(-28, -10, -30, 10); }, 6); return; }
  const cover = L.hat === 'gorra' || L.hat === 'gorro' || L.hat === 'gorrito' || L.hat === 'gorraatras' || L.hat === 'boina';
  switch (L.hair) {
    case 'pelado': c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-10, -32, 11, 5, -.4, 0, TAU); c.fill(); return;
    case 'rapado': c.save(); facePath(c, L); c.clip(); c.globalAlpha = .62; c.fillStyle = h; c.beginPath(); capH(c); c.fill(); c.restore(); return;
    case 'entradas': blob(c, h, c => { c.moveTo(-40, 8); c.bezierCurveTo(-54, -26, -38, -52, -10, -50); c.quadraticCurveTo(-4, -46, -8, -40); c.quadraticCurveTo(-22, -34, -18, -10); c.lineTo(-20, -2); c.quadraticCurveTo(-28, -10, -30, 8); }, 6); return;
    case 'jopo': blob(c, h, c => { c.moveTo(-40, 4); c.bezierCurveTo(-52, -32, -34, -52, -10, -56); c.bezierCurveTo(4, -80, 46, -78, 48, -52); c.quadraticCurveTo(46, -34, 30, -26); c.quadraticCurveTo(6, -30, -14, -14); c.lineTo(-20, -2); c.quadraticCurveTo(-28, -10, -30, 6); }, 7); line(() => { c.moveTo(-2, -52); c.quadraticCurveTo(16, -70, 38, -58); c.moveTo(-14, -42); c.quadraticCurveTo(6, -56, 32, -46); }); return;
    case 'afro': case 'rulos': { if (cover) return; const big = L.hair === 'afro'; blob(c, h, c => { for (const [x, y, r] of [[-34, -30, 17], [-18, -46, 19], [4, -52, 19], [24, -44, 17], [36, -28, 12], [-38, -10, 12], [10, -34, 14], [-10, -32, 16], [26, -30, 10]]) { const R = big ? r * 1.15 : r; c.moveTo(x + R, y); c.arc(x, y, R, 0, TAU); } }, 7); c.strokeStyle = hl; c.lineWidth = 3; for (const [x, y] of [[-22, -48], [2, -54], [22, -44], [-34, -28], [4, -36]]) { c.beginPath(); c.arc(x, y, 7, 2.6, 5.2); c.stroke(); } return; }
    case 'cresta': if (cover) return; c.save(); facePath(c, L); c.clip(); c.globalAlpha = .4; c.fillStyle = h; c.beginPath(); capH(c); c.fill(); c.restore(); blob(c, h, c => { c.moveTo(-40, -14); c.lineTo(-62, -36); c.lineTo(-38, -42); c.lineTo(-44, -70); c.lineTo(-18, -58); c.lineTo(-10, -88); c.lineTo(8, -60); c.lineTo(28, -80); c.lineTo(28, -40); c.quadraticCurveTo(0, -50, -28, -26); }, 7); return;
    case 'copete': blob(c, h, c => { c.moveTo(-40, 6); c.bezierCurveTo(-52, -32, -34, -54, -10, -55); c.lineTo(2, -64); c.lineTo(10, -58); c.lineTo(24, -66); c.lineTo(28, -56); c.lineTo(40, -56); c.quadraticCurveTo(43, -38, 36, -24); c.quadraticCurveTo(12, -34, -14, -18); c.lineTo(-20, -2); c.quadraticCurveTo(-28, -10, -30, 8); }, 7); line(() => { c.moveTo(-24, -38); c.quadraticCurveTo(-4, -54, 26, -48); }); return;
    case 'crop': blob(c, shade(h, .1), c => { c.moveTo(-40, 6); c.bezierCurveTo(-48, -20, -40, -36, -30, -40); c.lineTo(-14, -22); c.lineTo(-20, -2); c.quadraticCurveTo(-28, -10, -30, 8); }, 7); blob(c, h, c => { c.moveTo(-38, -26); c.bezierCurveTo(-44, -54, -12, -66, 8, -62); c.bezierCurveTo(36, -60, 48, -40, 39, -20); c.lineTo(32, -28); c.lineTo(26, -19); c.lineTo(17, -28); c.lineTo(9, -20); c.lineTo(0, -28); c.lineTo(-10, -20); c.lineTo(-18, -26); }, 7); line(() => { c.moveTo(-24, -42); c.quadraticCurveTo(-6, -56, 18, -50); c.moveTo(-10, -34); c.quadraticCurveTo(6, -44, 26, -38); }); return;
    case 'tenido': { // corto y texturado, con mechas teñidas
      blob(c, shade(h, .1), c => { c.moveTo(-40, 6); c.bezierCurveTo(-49, -20, -42, -38, -30, -42); c.lineTo(-14, -22); c.lineTo(-20, -2); c.quadraticCurveTo(-28, -10, -30, 8); }, 7);
      const top = c => { c.moveTo(-39, -20); c.bezierCurveTo(-47, -40, -40, -54, -32, -58); c.lineTo(-33, -65); c.lineTo(-20, -64); c.lineTo(-14, -74); c.lineTo(-4, -67); c.lineTo(6, -77); c.lineTo(13, -67); c.lineTo(26, -74); c.lineTo(28, -63); c.lineTo(43, -65); c.lineTo(40, -53); c.lineTo(50, -48); c.quadraticCurveTo(47, -32, 42, -18); c.lineTo(35, -29); c.lineTo(28, -15); c.lineTo(20, -28); c.lineTo(9, -16); c.lineTo(2, -28); c.lineTo(-10, -17); c.lineTo(-19, -28); }; blob(c, h, top, 7); c.save(); c.beginPath(); top(c); c.closePath(); c.clip(); const [d1, d2] = L.dye || ['#e2c27c', '#b9b6b4'];
      /* cada mechón: raíz, por dónde dobla, punta y ancho en el medio */
      for (const [cl, x, y, u, v, p, q, w] of [[d1, -6, -44, 4, -58, 6, -77, 4.4], [d2, -22, -46, -20, -58, -14, -73, 3], [d1, 14, -48, 24, -58, 27, -74, 4], [d2, 26, -46, 34, -54, 43, -65, 3.4], [d1, 30, -42, 42, -44, 50, -48, 3.4], [d1, 6, -44, 12, -30, 9, -16, 4.6], [d2, -8, -42, -4, -30, -10, -17, 3.4], [d1, 22, -44, 31, -32, 28, -15, 4.2], [d2, 33, -40, 41, -32, 42, -19, 2.8], [d2, 12, -46, 20, -40, 20, -29, 2.2], [d1, -28, -42, -36, -36, -38, -22, 3]]) { const l = Math.hypot(p - x, q - y), nx = -(q - y) / l * w, ny = (p - x) / l * w; c.fillStyle = cl; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(u + nx, v + ny, p, q); c.quadraticCurveTo(u - nx, v - ny, x, y); c.fill(); }
      c.strokeStyle = shade(h, .25); c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-30, -36); c.quadraticCurveTo(-26, -50, -16, -56); c.moveTo(0, -46); c.quadraticCurveTo(10, -52, 16, -60); c.stroke(); c.restore(); return; }

    case 'mechas': blob(c, h, c => { c.moveTo(-40, 30); c.lineTo(-50, 14); c.bezierCurveTo(-62, -34, -34, -66, 0, -64); c.bezierCurveTo(40, -66, 54, -34, 44, 8); c.lineTo(38, -4); c.lineTo(35, -18); c.quadraticCurveTo(30, -6, 20, -4); c.lineTo(20, -14); c.quadraticCurveTo(8, 0, -6, 0); c.lineTo(-4, -10); c.quadraticCurveTo(-14, 4, -14, 18); c.lineTo(-22, 8); c.lineTo(-24, 28); c.lineTo(-32, 18); }, 7); line(() => { c.moveTo(-34, -28); c.quadraticCurveTo(-10, -58, 20, -46); c.moveTo(-22, -16); c.quadraticCurveTo(-2, -38, 28, -30); c.moveTo(-38, -4); c.quadraticCurveTo(-34, -18, -26, -26); }); return;
    case 'flequillo': blob(c, h, c => { c.moveTo(-42, 10); c.bezierCurveTo(-56, -36, -30, -60, 2, -58); c.bezierCurveTo(34, -58, 46, -32, 40, -10); c.lineTo(32, -20); c.lineTo(24, -11); c.lineTo(14, -19); c.lineTo(4, -10); c.lineTo(-8, -17); c.lineTo(-16, 0); c.quadraticCurveTo(-26, -6, -28, 14); }, 7); line(() => { c.moveTo(-28, -36); c.quadraticCurveTo(-6, -52, 20, -46); }); return;
    case 'carre': case 'largo': blob(c, h, c => { c.moveTo(-44, 20); c.bezierCurveTo(-58, -36, -30, -60, 4, -57); c.bezierCurveTo(34, -56, 46, -30, 39, -2); c.quadraticCurveTo(36, -30, 12, -34); c.quadraticCurveTo(-8, -26, -14, -6); c.quadraticCurveTo(-20, 10, -20, 24); }, 7); line(() => { c.moveTo(6, -46); c.quadraticCurveTo(-26, -42, -34, -8); }); return;
    case 'melena': blob(c, h, c => { c.moveTo(-50, 30); c.bezierCurveTo(-72, -40, -34, -76, 6, -70); c.bezierCurveTo(48, -70, 58, -34, 48, 12); c.quadraticCurveTo(44, 22, 40, 8); c.quadraticCurveTo(42, -26, 16, -38); c.quadraticCurveTo(-6, -30, -14, -8); c.quadraticCurveTo(-18, 18, -24, 36); c.quadraticCurveTo(-38, 44, -50, 30); }, 7); line(() => { c.moveTo(12, -56); c.quadraticCurveTo(-28, -52, -38, -4); c.moveTo(22, -52); c.quadraticCurveTo(40, -44, 43, -18); c.moveTo(-44, 8); c.quadraticCurveTo(-44, 20, -36, 28); }); return;
    case 'batido': blob(c, h, c => { c.moveTo(-42, 12); c.bezierCurveTo(-66, -30, -44, -80, 4, -80); c.bezierCurveTo(46, -80, 58, -44, 40, -14); c.quadraticCurveTo(34, -34, 14, -34); c.quadraticCurveTo(-8, -30, -16, -8); c.lineTo(-20, 0); c.quadraticCurveTo(-30, -6, -32, 14); }, 7); line(() => { c.moveTo(-30, -34); c.quadraticCurveTo(-14, -66, 18, -66); c.moveTo(-14, -30); c.quadraticCurveTo(4, -52, 32, -46); }); return;
    case 'rodete': case 'colita': blob(c, h, c => { c.moveTo(-40, 2); c.bezierCurveTo(-52, -34, -28, -56, 4, -54); c.bezierCurveTo(30, -53, 42, -36, 38, -20); c.quadraticCurveTo(18, -36, -4, -28); c.quadraticCurveTo(-18, -18, -20, -4); }, 7); line(() => { c.moveTo(18, -42); c.quadraticCurveTo(-14, -46, -32, -20); }); return;
    default: blob(c, h, capH, 7); line(() => { c.moveTo(-26, -38); c.quadraticCurveTo(-8, -52, 16, -44); });
  }
}
function hatOn(c, L, t) {
  const k = L.hatC, d = shade(k, -.3);
  if (L.hat === 'gorra' || L.hat === 'gorraatras') {
    const back = L.hat === 'gorraatras';
    blob(c, d, c => { if (back) { c.moveTo(-34, -26); c.quadraticCurveTo(-64, -22, -74, -8); c.quadraticCurveTo(-50, -10, -34, -12); } else { c.moveTo(20, -30); c.quadraticCurveTo(52, -32, 72, -18); c.quadraticCurveTo(48, -14, 18, -18); } }, 7);
    blob(c, k, c => { c.moveTo(-42, -14); c.bezierCurveTo(-48, -56, -18, -68, 4, -66); c.bezierCurveTo(34, -64, 44, -42, 40, -22); c.quadraticCurveTo(0, -34, -42, -14); }, 7);
    c.strokeStyle = d; c.lineWidth = 3; c.beginPath(); c.moveTo(2, -64); c.quadraticCurveTo(-16, -46, -14, -24); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(back ? -4 : 20, -44, 7, 0, TAU); c.fill();
  } else if (L.hat === 'gorro') {
    blob(c, '#fff', c => { c.arc(-4, -76, 11, 0, TAU); }, 6); blob(c, k, c => { c.moveTo(-42, -18); c.bezierCurveTo(-48, -62, -16, -74, 2, -72); c.bezierCurveTo(32, -70, 46, -46, 40, -24); }, 7);
    blob(c, d, c => { c.roundRect(-46, -32, 90, 17, 8); }, 6); c.strokeStyle = shade(k, .3); c.lineWidth = 3; c.beginPath(); for (let i = -36; i < 40; i += 11) { c.moveTo(i, -29); c.lineTo(i, -18); } c.stroke();
  } else if (L.hat === 'gorrito') {
    if (L.tuft) blob(c, L.tuft, c => { c.moveTo(-4, -30); c.lineTo(41, -36); c.lineTo(40, -13); c.lineTo(32, -20); c.lineTo(25, -10); c.lineTo(17, -19); c.lineTo(8, -11); c.lineTo(2, -20); }, 5);
    blob(c, k, c => { c.moveTo(-43, -8); c.bezierCurveTo(-58, -58, -24, -76, 0, -73); c.bezierCurveTo(30, -72, 46, -50, 40, -30); }, 7); blob(c, d, c => { c.moveTo(-47, -18); c.quadraticCurveTo(-6, -46, 41, -44); c.lineTo(43, -27); c.quadraticCurveTo(0, -28, -43, 1); }, 6);
    c.strokeStyle = shade(k, .25); c.lineWidth = 2.6; c.beginPath(); for (let i = 0; i < 8; i++) { const u = i / 7.5; c.moveTo(lerp(-41, 38, u), lerp(-15, -41, Math.sqrt(u))); c.lineTo(lerp(-38, 39, u), lerp(-6, -31, Math.sqrt(u))); } c.moveTo(-26, -52); c.quadraticCurveTo(-10, -66, 8, -66); c.stroke();
  } else if (L.hat === 'piluso') {
    blob(c, k, c => { c.moveTo(-41, -18); c.bezierCurveTo(-46, -58, -34, -73, -4, -74); c.bezierCurveTo(28, -75, 42, -62, 39, -24); c.quadraticCurveTo(0, -34, -41, -18); }, 7); c.fillStyle = 'rgba(18,8,46,.2)'; c.beginPath(); c.moveTo(-41, -30); c.quadraticCurveTo(0, -46, 40, -38); c.lineTo(39, -24); c.quadraticCurveTo(0, -34, -41, -18); c.fill(); c.strokeStyle = shade(k, .3); c.lineWidth = 2.4; c.beginPath(); c.moveTo(-30, -62); c.quadraticCurveTo(-2, -72, 30, -62); c.stroke();
    blob(c, k, c => { c.moveTo(-42, -32); c.quadraticCurveTo(0, -47, 40, -37); c.quadraticCurveTo(54, -26, 62, -11); c.quadraticCurveTo(52, -7, 44, -12); c.quadraticCurveTo(0, -30, -42, -3); c.quadraticCurveTo(-54, 1, -63, -4); c.quadraticCurveTo(-58, -20, -42, -32); }, 7); c.strokeStyle = shade(k, k[1] > 'a' ? -.22 : .28); c.lineWidth = 2; c.beginPath(); for (const j of [0, 7]) { c.moveTo(-54 + j * .6, -10 - j); c.quadraticCurveTo(0, -38 - j * .6, 55 - j * .7, -15 - j); } c.stroke();
  } else if (L.hat === 'funyi') { // sombrero de película de gánsters
    blob(c, k, c => { c.moveTo(-39, -24); c.bezierCurveTo(-46, -58, -36, -84, -14, -82); c.quadraticCurveTo(0, -72, 14, -82); c.bezierCurveTo(34, -84, 42, -58, 39, -32); c.quadraticCurveTo(0, -40, -39, -24); }, 7);
    c.strokeStyle = shade(k, .3); c.lineWidth = 3; c.beginPath(); c.moveTo(-22, -74); c.quadraticCurveTo(0, -62, 22, -75); c.stroke(); c.fillStyle = '#6cb8ea'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-41, -38); c.quadraticCurveTo(0, -56, 40, -46); c.lineTo(39, -32); c.quadraticCurveTo(0, -42, -40, -24); c.closePath(); c.fill(); c.stroke();
    blob(c, k, c => { c.moveTo(-42, -30); c.quadraticCurveTo(0, -46, 42, -38); c.quadraticCurveTo(66, -34, 76, -18); c.quadraticCurveTo(58, -14, 44, -20); c.quadraticCurveTo(0, -32, -42, -12); c.quadraticCurveTo(-60, -6, -74, -18); c.quadraticCurveTo(-62, -28, -42, -30); }, 7);
  } else if (L.hat === 'vincha') {
    blob(c, k, c => { c.moveTo(-42, -16); c.quadraticCurveTo(0, -38, 40, -28); c.lineTo(41, -17); c.quadraticCurveTo(0, -25, -41, -4); }, 5);
    const w = Math.sin(t * .2) * 8; c.strokeStyle = INK; c.lineCap = 'round'; for (const [lw, cl] of [[13, INK], [7, k]]) { c.lineWidth = lw; c.strokeStyle = cl; c.beginPath(); c.moveTo(-41, -9); c.quadraticCurveTo(-60, -4 + w, -78, -12 + w); c.moveTo(-41, -7); c.quadraticCurveTo(-56, 8 + w, -70, 12 - w); c.stroke(); }
  } else if (L.hat === 'auriculares') {
    c.lineCap = 'round'; for (const [lw, cl] of [[15, INK], [8, k]]) { c.lineWidth = lw; c.strokeStyle = cl; c.beginPath(); c.arc(-4, -10, 52, 3.5, 5.5); c.moveTo(-53, -28); c.quadraticCurveTo(-48, -10, -24, -2); c.stroke(); }
    blob(c, k, c => { c.ellipse(-20, 3, 14, 19, -.1, 0, TAU); }, 7); c.fillStyle = d; c.beginPath(); c.ellipse(-20, 3, 7, 11, -.1, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.beginPath(); c.moveTo(-16, 20); c.quadraticCurveTo(-8, 38, 12, 36); c.stroke();
  } else if (L.hat === 'boina') { blob(c, k, c => { c.moveTo(-46, -20); c.bezierCurveTo(-66, -52, -14, -74, 14, -62); c.bezierCurveTo(46, -56, 56, -34, 40, -26); c.quadraticCurveTo(0, -38, -46, -20); }, 7); blob(c, d, c => { c.arc(-2, -66, 5, 0, TAU); }, 4); }
}

/* ---- objetos ---- */
function drawItem(c, k, r, a, col) {
  c.save(); c.rotate(a || 0); const s = r / 26; c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; const st = (w) => { c.strokeStyle = INK; c.lineWidth = w || 4; c.stroke(); };
  switch (k) {
    case 'pelota': c.beginPath(); c.arc(0, 0, 25, 0, TAU); c.fillStyle = '#fff'; c.fill(); st(5); c.save(); c.clip(); c.fillStyle = INK; for (let i = 0; i < 6; i++) { const x = i ? Math.cos(i * TAU / 5) * 24 : 0, y = i ? Math.sin(i * TAU / 5) * 24 : 0; c.beginPath(); for (let j = 0; j < 5; j++) c.lineTo(x + Math.cos(j * TAU / 5 + .3) * 9, y + Math.sin(j * TAU / 5 + .3) * 9); c.fill(); if (i) { c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(x, y); c.stroke(); } } c.restore(); break;
    case 'plano': c.beginPath(); c.roundRect(-36, -11, 72, 22, 9); c.fillStyle = '#2f7fd0'; c.fill(); st(5); c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-22, -4); c.lineTo(10, -4); c.moveTo(-22, 3); c.lineTo(0, 3); c.moveTo(14, -6); c.lineTo(14, 6); c.stroke(); c.beginPath(); c.ellipse(35, 0, 5, 10, 0, 0, TAU); c.fillStyle = '#bfe0ff'; c.fill(); st(3); break;
    case 'bug': c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); for (const y of [-10, 2, 14]) { c.moveTo(-16, y); c.lineTo(-32, y - 7); c.moveTo(16, y); c.lineTo(32, y - 7); } c.moveTo(-6, -24); c.lineTo(-13, -36); c.moveTo(6, -24); c.lineTo(13, -36); c.stroke(); c.beginPath(); c.arc(0, -19, 11, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.ellipse(0, 5, 20, 23, 0, 0, TAU); c.fillStyle = '#5ad07a'; c.fill(); st(5); c.lineWidth = 4; c.beginPath(); c.moveTo(0, -17); c.lineTo(0, 27); c.stroke(); c.fillStyle = INK; for (const [x, y] of [[-10, -2], [10, -2], [-9, 12], [9, 12]]) { c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(-5, -21, 3.4, 0, TAU); c.arc(5, -21, 3.4, 0, TAU); c.fill(); break;
    case 'teclado': c.beginPath(); c.roundRect(-40, -15, 80, 30, 5); c.fillStyle = '#3a3d4d'; c.fill(); st(5); for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { c.fillStyle = (i * 3 + j * 5) % 7 === 0 ? '#ef8a22' : '#e9ecf2'; c.fillRect(-35 + i * 8, -10 + j * 7.4, 6, 5.4); } break;
    case 'billete': c.beginPath(); c.moveTo(-36, -14); c.quadraticCurveTo(-12, -24, 0, -16); c.quadraticCurveTo(16, -8, 36, -17); c.lineTo(36, 13); c.quadraticCurveTo(14, 22, 0, 14); c.quadraticCurveTo(-14, 6, -36, 16); c.closePath(); c.fillStyle = '#7fd38f'; c.fill(); st(5); c.fillStyle = '#d9f5dd'; c.beginPath(); c.arc(0, -1, 12, 0, TAU); c.fill(); c.fillStyle = '#17693a'; c.font = '700 21px Impact,Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 0, 0); break;
    case 'pizzaentera': c.beginPath(); c.arc(0, 0, 28, 0, TAU); c.fillStyle = '#c77a32'; c.fill(); st(5); c.beginPath(); c.arc(0, 0, 21, 0, TAU); c.fillStyle = '#ffd45c'; c.fill(); c.strokeStyle = 'rgba(170,80,20,.6)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 4; i++) { const g = i * Math.PI / 4; c.moveTo(Math.cos(g) * 21, Math.sin(g) * 21); c.lineTo(-Math.cos(g) * 21, -Math.sin(g) * 21); } c.stroke(); c.fillStyle = '#d6352b'; for (const [x, y] of [[-11, -7], [8, -12], [12, 5], [-3, 11], [-13, 7]]) { c.beginPath(); c.arc(x, y, 4.4, 0, TAU); c.fill(); } c.fillStyle = '#2f8a3e'; for (const [x, y] of [[0, -3], [4, 13], [-5, -15]]) { c.beginPath(); c.ellipse(x, y, 5, 2.6, x, 0, TAU); c.fill(); } break;
    case 'chancla': c.beginPath(); c.moveTo(-32, 0); c.bezierCurveTo(-34, -16, -12, -14, 2, -13); c.bezierCurveTo(22, -20, 36, -12, 34, 0); c.bezierCurveTo(36, 14, 20, 18, 2, 12); c.bezierCurveTo(-12, 14, -34, 16, -32, 0); c.fillStyle = '#ff7ab8'; c.fill(); st(5); c.strokeStyle = '#ffe04a'; c.lineWidth = 6; c.beginPath(); c.moveTo(-6, -12); c.quadraticCurveTo(12, -8, 22, 0); c.quadraticCurveTo(12, 8, -6, 12); c.stroke(); break;
    case 'mate': c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(4, -14); c.lineTo(20, -36); c.stroke(); c.strokeStyle = '#d9dde2'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(-16, -16); c.bezierCurveTo(-30, 4, -22, 26, 0, 26); c.bezierCurveTo(22, 26, 30, 4, 16, -16); c.closePath(); c.fillStyle = '#8b4a22'; c.fill(); st(5); c.beginPath(); c.ellipse(0, -16, 17, 6, 0, 0, TAU); c.fillStyle = '#5f9a34'; c.fill(); c.strokeStyle = '#d9dde2'; c.lineWidth = 4; c.stroke(); break;
    case 'joystick': c.beginPath(); c.moveTo(-20, -14); c.lineTo(20, -14); c.bezierCurveTo(36, -14, 40, 22, 28, 22); c.quadraticCurveTo(20, 22, 12, 8); c.lineTo(-12, 8); c.quadraticCurveTo(-20, 22, -28, 22); c.bezierCurveTo(-40, 22, -36, -14, -20, -14); c.fillStyle = '#3a3d4d'; c.fill(); st(5); c.fillStyle = '#fff'; c.fillRect(-24, -4, 14, 4); c.fillRect(-19, -9, 4, 14); for (const [x, y, q] of [[14, -6, '#f6b81a'], [22, 0, '#e5352b'], [14, 5, '#5ad07a']]) { c.fillStyle = q; c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill(); } break;
    case 'birra': c.beginPath(); c.moveTo(-8, -34); c.lineTo(8, -34); c.lineTo(8, -16); c.quadraticCurveTo(16, -10, 16, 0); c.lineTo(16, 30); c.lineTo(-16, 30); c.lineTo(-16, 0); c.quadraticCurveTo(-16, -10, -8, -16); c.closePath(); c.fillStyle = '#8a4b16'; c.fill(); st(5); c.fillStyle = '#ffd24a'; c.fillRect(-14, 2, 28, 16); c.fillStyle = '#e8e8e8'; c.fillRect(-8, -36, 16, 7); break;
    case 'pizza': c.beginPath(); c.moveTo(-28, -18); c.quadraticCurveTo(0, -34, 28, -18); c.lineTo(0, 32); c.closePath(); c.fillStyle = '#ffd45c'; c.fill(); st(5); c.strokeStyle = '#c77a32'; c.lineWidth = 8; c.beginPath(); c.moveTo(-26, -18); c.quadraticCurveTo(0, -33, 26, -18); c.stroke(); c.fillStyle = '#d6352b'; for (const [x, y] of [[-10, -8], [10, -6], [0, 9]]) { c.beginPath(); c.arc(x, y, 5.5, 0, TAU); c.fill(); } break;
    case 'empanada': c.beginPath(); c.moveTo(-32, 12); c.bezierCurveTo(-30, -30, 30, -30, 32, 12); c.quadraticCurveTo(0, 24, -32, 12); c.fillStyle = '#e8ab54'; c.fill(); st(5); c.strokeStyle = '#a8662a'; c.lineWidth = 3; c.beginPath(); for (let i = -24; i <= 24; i += 8) { c.moveTo(i, 14); c.lineTo(i + 3, 5); } c.stroke(); break;
    case 'celu': c.beginPath(); c.roundRect(-15, -28, 30, 56, 6); c.fillStyle = '#22242e'; c.fill(); st(5); c.fillStyle = '#6cd3ff'; c.fillRect(-11, -21, 22, 40); c.fillStyle = '#fff'; c.fillRect(-7, -15, 14, 7); c.fillRect(-7, -4, 10, 7); break;
    case 'libro': c.beginPath(); c.roundRect(-24, -28, 48, 56, 4); c.fillStyle = '#c23a2f'; c.fill(); st(5); c.fillStyle = '#f5f0e0'; c.fillRect(-19, 18, 41, 7); c.fillStyle = '#f6b81a'; c.fillRect(-12, -16, 24, 5); c.fillRect(-12, -7, 16, 4); break;
    case 'nota': { const p = () => { c.beginPath(); c.moveTo(-6, 16); c.lineTo(-6, -22); c.lineTo(26, -30); c.lineTo(26, 8); }; c.strokeStyle = INK; c.lineWidth = 14; p(); c.stroke(); for (const [x, y] of [[-15, 17], [17, 9]]) { c.beginPath(); c.ellipse(x, y, 13, 10, -.35, 0, TAU); c.fillStyle = INK; c.lineWidth = 9; c.stroke(); } c.strokeStyle = '#ffd23a'; c.fillStyle = '#ffd23a'; c.lineWidth = 6; p(); c.stroke(); c.beginPath(); c.moveTo(-6, -24); c.lineTo(26, -32); c.lineTo(26, -20); c.lineTo(-6, -12); c.fill(); for (const [x, y] of [[-15, 17], [17, 9]]) { c.beginPath(); c.ellipse(x, y, 13, 10, -.35, 0, TAU); c.fill(); } c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-19, 13, 4, 2.6, -.35, 0, TAU); c.ellipse(13, 5, 4, 2.6, -.35, 0, TAU); c.fill(); break; }
    case 'telefono': c.beginPath(); c.moveTo(-26, 26); c.lineTo(-18, -4); c.lineTo(18, -4); c.lineTo(26, 26); c.closePath(); c.fillStyle = '#e83a9a'; c.fill(); st(5); c.beginPath(); c.arc(0, 11, 9, 0, TAU); c.fillStyle = '#ffd23a'; c.fill(); st(3); c.beginPath(); c.arc(0, 11, 3, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.moveTo(-34, -6); c.quadraticCurveTo(-34, -26, 0, -26); c.quadraticCurveTo(34, -26, 34, -6); c.lineTo(20, -6); c.quadraticCurveTo(20, -14, 0, -14); c.quadraticCurveTo(-20, -14, -20, -6); c.closePath(); c.fillStyle = '#ff7ac0'; c.fill(); st(5); break;
    case 'plato': c.beginPath(); c.ellipse(0, 4, 34, 24, 0, 0, TAU); c.fillStyle = '#ffffff'; c.fill(); st(5); c.beginPath(); c.ellipse(0, 4, 23, 15, 0, 0, TAU); c.fillStyle = '#f3e3ea'; c.fill(); st(2.5); c.beginPath(); c.ellipse(-4, 1, 12, 7, -.2, 0, TAU); c.fillStyle = '#b5652c'; c.fill(); st(2.5); c.fillStyle = '#5ab04a'; for (const [x, y] of [[9, 4], [13, -1], [8, -4]]) { c.beginPath(); c.arc(x, y, 3.6, 0, TAU); c.fill(); } break;
    case 'basquet': c.beginPath(); c.arc(0, 0, 27, 0, TAU); c.fillStyle = '#f08a2c'; c.fill(); st(5); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-27, 0); c.lineTo(27, 0); c.moveTo(0, -27); c.lineTo(0, 27); c.moveTo(-19, -19); c.quadraticCurveTo(-4, 0, -19, 19); c.moveTo(19, -19); c.quadraticCurveTo(4, 0, 19, 19); c.stroke(); break;
    case 'tarjeta': c.save(); c.rotate(.18); c.beginPath(); c.roundRect(-18, -27, 36, 54, 5); c.fillStyle = '#e5352b'; c.fill(); st(5); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-10, 14); c.lineTo(-10, -18); c.lineTo(4, -18); c.stroke(); c.restore(); break;
    case 'tenis': c.beginPath(); c.arc(0, 0, 25, 0, TAU); c.fillStyle = '#d6f04a'; c.fill(); st(5); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.beginPath(); c.arc(-26, 0, 21, -.95, .95); c.stroke(); c.beginPath(); c.arc(26, 0, 21, Math.PI - .95, Math.PI + .95); c.stroke(); break;
    case 'copa': c.fillStyle = '#1f7a43'; c.beginPath(); c.roundRect(-13, 20, 26, 12, 3); c.fill(); st(4); c.fillStyle = '#ffd23a'; c.beginPath(); c.moveTo(-12, 20); c.quadraticCurveTo(-4, 2, -16, -8); c.lineTo(16, -8); c.quadraticCurveTo(4, 2, 12, 20); c.closePath(); c.fill(); st(5); c.beginPath(); c.arc(0, -16, 16, 0, TAU); c.fill(); st(5); c.strokeStyle = '#a8741a'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-14, -18); c.quadraticCurveTo(0, -10, 14, -18); c.moveTo(-3, -31); c.quadraticCurveTo(-9, -16, -2, -1); c.stroke(); break;
    case 'claqueta': c.beginPath(); c.roundRect(-30, -10, 60, 38, 4); c.fillStyle = '#23242c'; c.fill(); st(5); c.fillStyle = '#ffffff'; for (const y of [2, 12, 21]) c.fillRect(-24, y, y === 2 ? 48 : 30, 2.6); c.save(); c.translate(-30, -12); c.rotate(-.26); c.beginPath(); c.rect(0, -13, 60, 12); c.fillStyle = '#23242c'; c.fill(); st(5); c.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(4 + i * 15, -1); c.lineTo(11 + i * 15, -1); c.lineTo(15 + i * 15, -13); c.lineTo(8 + i * 15, -13); c.fill(); } c.restore(); break;
    case 'microfono': c.save(); c.rotate(.6); c.beginPath(); c.roundRect(-6, -4, 12, 36, 5); c.fillStyle = '#23242c'; c.fill(); st(5); c.beginPath(); c.arc(0, -14, 15, 0, TAU); c.fillStyle = '#c9ced6'; c.fill(); st(5); c.strokeStyle = '#7b8290'; c.lineWidth = 2; c.beginPath(); for (const k of [-6, 0, 6]) { c.moveTo(-13, -14 + k); c.lineTo(13, -14 + k); c.moveTo(k, -27); c.lineTo(k, -2); } c.stroke(); c.restore(); break;
    case 'playera': c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.fillStyle = '#fff'; c.fill(); st(5); c.save(); c.clip(); ['#e5352b', '#2f9fe0', '#ffd23a'].forEach((q, i) => { const g = i * TAU / 3; c.fillStyle = q; c.beginPath(); c.moveTo(-6, -6); c.quadraticCurveTo(Math.cos(g - .25) * 16 - 4, Math.sin(g - .25) * 16 - 4, Math.cos(g) * 34, Math.sin(g) * 34); c.lineTo(Math.cos(g + .55) * 40, Math.sin(g + .55) * 40); c.lineTo(Math.cos(g + 1.05) * 34, Math.sin(g + 1.05) * 34); c.quadraticCurveTo(Math.cos(g + .8) * 16 - 4, Math.sin(g + .8) * 16 - 4, -6, -6); c.fill(); }); c.restore(); c.beginPath(); c.arc(-6, -6, 5, 0, TAU); c.fillStyle = '#fff'; c.fill(); st(2.4); break;
    default: { const g = c.createRadialGradient(0, 0, 2, 0, 0, 34); g.addColorStop(0, '#fff'); g.addColorStop(.4, col || '#6cc4ee'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 17, 0, 4); c.stroke(); }
  }
  c.restore();
}
function drawHeavy(c, k) { // ~250 px de ancho, apoyado en y=0
  c.lineJoin = 'round'; const st = w => { c.strokeStyle = INK; c.lineWidth = w || 7; c.stroke(); };
  if (k === 'edificio') { c.beginPath(); c.rect(-105, -380, 210, 380); c.fillStyle = '#e8dcc6'; c.fill(); st(); c.fillStyle = '#c4b498'; c.fillRect(62, -376, 40, 372); for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) { c.fillStyle = (x + y) % 3 ? '#5fb4e6' : '#ffe27a'; c.fillRect(-84 + x * 60, -354 + y * 62, 38, 34); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-84 + x * 60, -354 + y * 62, 38, 34); } c.fillStyle = '#7a4a2b'; c.fillRect(-22, -46, 44, 46); c.strokeRect(-22, -46, 44, 46); c.fillStyle = '#f6b81a'; c.fillRect(-118, -396, 236, 20); c.strokeRect(-118, -396, 236, 20); }
  else if (k === 'servidor') { c.beginPath(); c.roundRect(-88, -310, 176, 306, 8); c.fillStyle = '#23252f'; c.fill(); st(); for (let y = 0; y < 7; y++) { c.fillStyle = '#3b3f50'; c.fillRect(-74, -296 + y * 40, 148, 32); c.fillStyle = '#14121c'; for (let x = 0; x < 6; x++) c.fillRect(-66 + x * 13, -288 + y * 40, 8, 16); for (let x = 0; x < 3; x++) { c.fillStyle = ['#e5352b', '#5ad07a', '#f6b81a'][(x + y) % 3]; c.beginPath(); c.arc(28 + x * 16, -280 + y * 40, 5, 0, TAU); c.fill(); } } }
  else if (k === 'pizzagigante') { c.save(); c.translate(0, -62); c.scale(1, .42); drawItem(c, 'pizzaentera', 150, .4); c.restore(); }
  else if (k === 'cajafuerte') { c.beginPath(); c.roundRect(-110, -220, 220, 206, 12); c.fillStyle = '#5d6b7a'; c.fill(); st(); c.strokeRect(-88, -198, 176, 162); c.beginPath(); c.arc(0, -118, 44, 0, TAU); c.fillStyle = '#c9ced6'; c.fill(); st(); c.beginPath(); for (let i = 0; i < 3; i++) { const a = i * TAU / 3; c.moveTo(0, -118); c.lineTo(Math.cos(a) * 44, -118 + Math.sin(a) * 44); } st(8); c.fillStyle = INK; c.fillRect(-94, -14, 34, 14); c.fillRect(60, -14, 34, 14); }
  else if (k === 'parlante') { c.beginPath(); c.roundRect(-98, -330, 196, 330, 10); c.fillStyle = '#2b2a35'; c.fill(); st(); c.fillStyle = '#1c1b24'; c.fillRect(-84, -314, 168, 298); for (const [y, r] of [[-232, 56], [-92, 74]]) { c.beginPath(); c.arc(0, y, r, 0, TAU); c.fillStyle = '#8d93a1'; c.fill(); st(6); c.beginPath(); c.arc(0, y, r * .8, 0, TAU); c.fillStyle = '#3d3c4a'; c.fill(); st(4); c.beginPath(); c.arc(0, y, r * .36, 0, TAU); c.fillStyle = '#ffd23a'; c.fill(); st(4); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 4; c.beginPath(); c.arc(0, y, r * .6, 3.4, 4.8); c.stroke(); } c.fillStyle = '#e5352b'; for (const [x, y] of [[-98, -330], [74, -330], [-98, -24], [74, -24]]) { c.fillRect(x, y, 24, 24); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(x, y, 24, 24); } }
  else if (k === 'lancha') { c.beginPath(); c.roundRect(-140, -104, 34, 62, 8); c.fillStyle = '#2d2c37'; c.fill(); st(); c.beginPath(); c.moveTo(-14, -96); c.lineTo(8, -142); c.lineTo(52, -142); c.lineTo(66, -96); c.closePath(); c.fillStyle = '#9fdcf5'; c.fill(); st(6); c.beginPath(); c.moveTo(-116, -98); c.lineTo(150, -108); c.quadraticCurveTo(122, -34, 78, -6); c.lineTo(-96, -6); c.quadraticCurveTo(-116, -40, -116, -98); c.closePath(); c.fillStyle = '#fbfaf5'; c.fill(); st(); c.save(); c.clip(); c.fillStyle = '#18b0ac'; c.fillRect(-140, -66, 300, 20); c.fillStyle = '#e5352b'; c.fillRect(-140, -42, 300, 8); c.fillStyle = 'rgba(18,8,46,.18)'; c.fillRect(-140, -30, 300, 40); c.restore(); c.fillStyle = '#e5352b'; c.beginPath(); c.arc(-58, -84, 15, 0, TAU); c.fill(); st(4); c.fillStyle = '#fff'; c.beginPath(); c.arc(-58, -84, 6, 0, TAU); c.fill(); st(3); }
  else if (k[0] === '@') { c.translate(0, -118); drawItem(c, k.slice(1), 118, .12); }
  else { c.translate(0, -118); drawItem(c, 'pelota', 118, .3); }
}
/* Retrato para menús y barra de vida */
function drawPortrait(cv, F, exp, bg) {
  const c = cv.getContext('2d'), w = cv.width, h = cv.height; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
  if (bg !== false) { c.fillStyle = F.color; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,.16)'; for (let i = -1; i < 12; i++) { c.beginPath(); c.moveTo(i * w / 5, 0); c.lineTo(i * w / 5 + w / 11, 0); c.lineTo(i * w / 5 - w / 5 + w / 11, h); c.lineTo(i * w / 5 - w / 5, h); c.fill(); } }
  const pil = F.look.hat === 'piluso' || F.look.hat === 'funyi', z = h / 330 * (pil ? 1.62 : 1.8); c.translate(w * .44, h * (pil ? 1.1 : 1.08)); c.scale(z, z); c.translate(0, 142 * (HEI[F.look.height] || 1));
  drawFighter(c, F, P([0, 118], 2, 0, [10, 130], [40, 130], [-40, 0], [40, 0]), 1, { exp: exp || 'n', t: 60 });
}
