/* ===== CÁMARA, EFECTOS Y MARCADOR ===== */
const DISP = '"Bowlby One",Impact,"Arial Black",sans-serif', TXT = '"Barlow Condensed","Arial Narrow",Arial,sans-serif';
const WORDS = ['¡PUM!', '¡PAF!', '¡ZAS!', '¡TOMÁ!', '¡CRACK!', '¡BIFE!'];
function txt(c, s, x, y, sz, fill, o) {
  o = o || {}; c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.sk) c.transform(1, 0, o.sk, 1, 0, 0); if (o.sc) c.scale(o.sc, o.sc);
  c.font = `${o.w || 400} ${sz}px ${o.f || DISP}`; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (o.st !== 0) { c.strokeStyle = o.stc || INK; c.lineWidth = o.st || sz * .2; c.strokeText(s, 0, 0, o.mw); } c.fillStyle = fill; c.fillText(s, 0, 0, o.mw); c.restore();
}
const View = {
  reset(F, stage, keep) { this.F = F; this.stage = stage; this.cam = { x: 0, y: 0, z: 1.1 }; this.parts = []; this.words = []; this.ann = null; this.pose = F.map(() => null); this.trail = F.map(() => []); this.lag = F.map(() => 1); this.feed = []; this.shk = 0; this.fl = 0; this.hype = 0; this.t = keep ? this.t : 0; this.bub = null; this.combo = F.map(() => null); this.cut = null; this.note = null; this.pt = F.map(f => this.port(f)); },
  /* quién es quién (con 3 o 4): cartel, color y cuál sos vos */
  tags: [], cols: [], me: -1,
  port(F) { const c = document.createElement('canvas'); c.width = 150; c.height = 150; drawPortrait(c, F, 'n'); return c; },
  announce(s, col, dur, sub) { this.ann = { s, col, t: 0, dur: dur || 70, sub }; },
  spark(x, y, n, col, sp, sz) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (.4 + Math.random()); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 14 + Math.random() * 14, m: 28, r: sz * (.5 + Math.random()), col, g: .35, k: 0 }); } },
  smoke(x, y, n, col) { for (let i = 0; i < n; i++) this.parts.push({ x: x + (Math.random() - .5) * 70, y: y - Math.random() * 18, vx: (Math.random() - .5) * 5, vy: -Math.random() * 2.2, l: 22 + Math.random() * 16, m: 38, r: 12 + Math.random() * 16, col: col || 'rgba(235,235,240,.6)', g: -.02, k: 1 }); },
  bubble(i, s, d) { this.bub = { i, s, t: -(d || 0) }; },
  event(e, s, quiet) {
    const F = this.F, x = (e.x || 0) / U, y = -(e.y || 0) / U, S = quiet ? () => { } : (k, p) => Snd.play(k, p);
    switch (e.k) {
      case 'hit': S('hit', e.pw); this.parts.push({ x, y, k: 2, l: 9 + e.pw * 3, m: 9 + e.pw * 3, r: 44 + e.pw * 30, col: '#fff', a: Math.random() * 3, vx: 0, vy: 0, g: 0 }); this.spark(x, y, 5 + e.pw * 6, e.pw ? '#ffd23a' : '#fff', 6 + e.pw * 4, 5 + e.pw * 2); this.shk = Math.max(this.shk, 2 + e.pw * 6); if (e.pw && Math.random() < .5) this.words.push({ s: WORDS[Math.random() * WORDS.length | 0], x: x + e.dir * 30, y: y - 80, t: 0, r: (Math.random() - .5) * .5 }); if (e.n > 1) this.combo[e.a] = { n: e.n, d: s.p[e.i].cdm, t: 0 }; this.hype = Math.min(1, this.hype + .08 + e.pw * .06); break;
      case 'block': S('block'); this.parts.push({ x, y, k: 3, l: 10, m: 10, r: 46, col: '#8fe3ff', vx: 0, vy: 0, g: 0 }); this.spark(x, y, 4, '#8fe3ff', 5, 4); break;
      case 'sw': S('sw', e.pw); break; case 'sp': S('sp'); break;
      case 'jump': S('jump'); this.smoke(x, 0, 3); break; case 'land': S('land'); this.smoke(x, 0, 3); break;
      case 'dash': S('dash'); this.smoke(x, 0, 4); break; case 'fall': S('fall'); this.smoke(x, 0, 9); this.shk = Math.max(this.shk, 7); break;
      case 'shoot': S('shoot'); this.spark(x, y, 6, F[e.i].color, 5, 5); break; case 'grab': S('grab'); break; case 'fizz': this.smoke(x, y, 3); break; case 'poof': this.smoke(x, 0, 5); break; case "atrapa": S("land"); break;
      case 'tech': S('tech'); this.words.push({ s: '¡ZAFÓ!', x, y: y - 40, t: 0, r: 0 }); this.spark(x, y, 8, '#8fe3ff', 7, 5); break;
      case 'clash': S('clash'); this.spark(x, y, 16, '#fff', 9, 7); break; case 'armor': S('armor'); this.words.push({ s: '¡NI ME DOLIÓ!', x, y: y - 70, t: 0, r: -.1 }); break;
      case 'counter': this.note = { i: e.i, s: '¡TE LA VI VENIR!', t: 0 }; break;
      case 'tele': S('tele'); this.smoke(x, y - 60, 12, F[e.i].color); break; case 'quake': S('quake'); this.shk = 16; this.smoke(x, 0, 14); break;
      case 'super': S('super'); this.ann = null; this.cut = { i: e.i, t: 0, d: e.d || 46 }; this.hype = 1; if (!quiet) Snd.say(F[e.i].moves.su, .7); break;
      case 'taunt': this.bubble(e.i, F[e.i].phrase); if (F[e.i].look.extra === 'keytar') S('cumbia'); if (!quiet) Snd.say(F[e.i].phrase, 1); break;
      case 'round': S('bell'); this.announce('ROUND ' + e.n, '#fff', 62); if (!quiet) Snd.say('Round ' + e.n, .4); break;
      case 'fight': this.announce('¡PIÑAS!', '#ffd23a', 40); if (!quiet) Snd.say('¡Piñas!', .4); S('cheer'); break;
      case 'ko': S('ko'); this.fl = 10; this.announce(e.i < 0 ? 'DOBLE K.O.' : 'K.O.', '#ff4a3a', 120); this.shk = 22; this.hype = 1; break;
      case 'out': S('ko'); this.fl = 5; this.shk = 16; this.hype = 1; this.feed.push({ i: e.i, a: e.a, t: 0 }); if (this.feed.length > 3) this.feed.shift(); break;
      case 'aim': S('ui'); break;
      case 'time': S('bell'); this.announce('¡TIEMPO!', '#fff', 100, e.i < 0 ? 'Empate' : ''); break;
      case 'finish': S('ko'); this.fl = 8; this.announce('¡REMATALO!', '#ff4a3a', 110, (s.p.length > 2 ? (this.tags[e.i] === 'VOS' ? 'Vos: tocá' : `${this.F[e.i].name}: tocá`) : 'Tocá') + ' SÚPER o ESPECIAL'); this.shk = 14; if (!quiet) Snd.say('¡Rematalo!', .2); break;
      case 'fatal': this.ann = null; S('super'); break; case 'fatalhit': S('hit', 2); this.fl = 6; this.shk = 24; this.spark(x, y, 26, '#ffd23a', 14, 9); break;
      case 'whistle': S('whistle'); break; case 'moon': S('moon'); this.shk = 14; break;
      case 'remate': this.announce('REMATE', '#ff4a3a', 110, F[e.i].fatal); if (!quiet) Snd.say('Remate', .2); S('cheer'); break;
      case 'winpose': this.bubble(e.i, F[e.i].phrase, s.ph === 'fatal' ? 105 : 0); if (F[e.i].look.extra === 'keytar') S('cumbia'); S('cheer'); if (!quiet && s.ph !== 'fatal') Snd.say('Gana ' + F[e.i].name.toLowerCase(), .5); break;
    }
  },
  tick(s) {
    this.t++; const P = s.p, n = P.length, cam = this.cam, end = s.ph === 'finish' || s.ph === 'fatal'; let vis = end ? [P[s.wi], P[s.li]] : P.filter(p => !p.out); if (!vis.length) vis = P;
    const xs = vis.map(p => p.x), lo = Math.min(...xs), hi = Math.max(...xs), dist = (hi - lo) / U;
    let z = clamp(1.22 - (dist - 260) / 700 * .36, n > 2 ? .79 : .86, n > 2 ? 1.04 : 1.22), x = (lo + hi) / 2 / U, y = Math.max(0, Math.max(...vis.map(p => p.y)) / U - (n > 2 ? 50 : 110)) * (n > 2 ? .5 : .32);
    if (s.frz > 0 && this.cut) { const p = s.p[this.cut.i]; z = 1.42; x = p.x / U + p.face * 60; y = 10; }
    if (s.ph === 'ko' && s.slow > 0) { z += .12; }
    if (s.ph === 'fatal') { const l = s.p[s.li]; z = s.fin === 0 ? 1.1 : 1.15; y = s.fin === 0 ? Math.max(0, l.y / U - 330) : 0; if (s.pt > 205) y = 0; }
    const L = Math.max(0, 1090 - VW / 2 / z); x = clamp(x, -L, L);
    const k = s.ph === 'fatal' && s.fin === 0 ? .5 : n > 2 ? .2 : .12; cam.x += (x - cam.x) * .14; cam.y += (y - cam.y) * k; cam.z += (z - cam.z) * (s.frz > 0 ? .25 : .08);
    if (this.shk > .3) this.shk *= .86; else this.shk = 0; if (this.fl > 0) this.fl--; this.hype *= .99;
    for (const p of this.parts) { p.l--; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .93; } this.parts = this.parts.filter(p => p.l > 0);
    for (const w of this.words) w.t++; this.words = this.words.filter(w => w.t < 38); if (this.words.length > 3) this.words.shift();
    if (this.ann && ++this.ann.t > this.ann.dur) this.ann = null; if (this.bub && ++this.bub.t > 130) this.bub = null; if (this.note && ++this.note.t > 60) this.note = null;
    for (const f of this.feed) f.t++; this.feed = this.feed.filter(f => f.t < 170);
    if (this.cut && ++this.cut.t > this.cut.d + 4) this.cut = null; for (let i = 0; i < n; i++) { if (this.combo[i] && ++this.combo[i].t > 75) this.combo[i] = null; const h = s.p[i].hp / s.p[i].hpm; if (s.p[i].cmb === 0 || s.ph !== 'fight') this.lag[i] += (h - this.lag[i]) * .09; if (h > this.lag[i]) this.lag[i] = h; }
    for (let i = 0; i < n; i++) {
      const p = s.p[i], q = poseFor(s, i, this.t), o = this.pose[i];
      if (!o) { this.pose[i] = Object.assign({}, q); continue; }
      if (p.hs > 0 && p.st === 'atk') continue;
      const kk = p.st === 'atk' ? (mvd(p).an === 'flurry' || mvd(p).an === 'rush' ? .9 : .7) : p.st === 'hit' || p.st === 'blk' ? .65 : p.st === 'js' ? .7 : .34;
      const w = mix(o, q, kk); if (Math.abs(q.rot - o.rot) > 140 || (p.st === 'atk' && mvd(p).an === 'flip') || p.st === 'thr') w.rot = q.rot; if (Math.abs(q.sx) === 1 && Math.sign(q.sx) !== Math.sign(o.sx)) w.sx = q.sx; if (p.st === 'flat') { w.sx = q.sx; w.sy = q.sy; } this.pose[i] = w;
      if (p.st === 'up' || p.st === 'idle') if (Math.abs(w.rot) > 1 && q.rot === 0) w.rot *= .8;
    }
    if (s.ph === 'fight') for (let i = 0; i < n; i++) if (!s.p[i].out && s.p[i].hp * 5 < s.p[i].hpm && this.t % 5 === 0) this.parts.push({ x: s.p[i].x / U + (Math.random() - .5) * 70, y: -s.p[i].y / U - Math.random() * 200, vx: 0, vy: -2.5, l: 24, m: 24, r: 7, col: '#ff5a3a', g: 0, k: 0 });
  },
  exp(s, i) { const p = s.p[i]; switch (p.st) { case 'atk': return mvd(p).taunt ? 'w' : 'a'; case 'tw': return 'a'; case 'hit': case 'lau': case 'thr': return 'h'; case 'down': case 'lose': return 'k'; case 'dz': return 'd'; case 'flat': return p.sf > 100 ? 'd' : 'k'; case 'win': return 'w'; case 'blk': case 'gd': return 'b'; } return 'n'; },
  fighter(c, s, i) {
    const p = s.p[i], q = this.pose[i] || poseFor(s, i, this.t), F = this.F[i]; let x = p.x / U; if (p.hs > 0 && (p.st === 'hit' || p.st === 'lau' || p.st === 'blk')) x += (this.t % 2 ? 5 : -5);
    const y = -p.y / U; c.save(); c.translate(x, y);
    if (p.st === 'up' && this.t % 4 < 2) c.globalAlpha = .75; if (p.out && p.st === 'lose') c.globalAlpha = .55;
    const out = drawFighter(c, F, q, p.face, { exp: this.exp(s, i), t: this.t, open: p.st === 'dz' || p.st === 'lau' }); c.restore();
    const T = this.trail[i]; let on = false;
    if (p.st === 'atk') { const m = mvd(p), lb = strikeLimb[m.an]; if (lb && m.h && p.sf >= m.h[0].f - 2 && p.sf <= m.h[m.h.length - 1].t + 1) { on = true; const v = out[lb]; const l = T[T.length - 1]; if (!l || Math.hypot(l[0] - x - v[0], l[1] - y - v[1]) > 2) T.push([x + v[0], y + v[1]]); } }
    if (!on && T.length) T.shift(); if (T.length > 7) T.shift();
    if (T.length > 1) { c.lineCap = 'round'; for (let k = 1; k < T.length; k++) { c.strokeStyle = F.color; c.globalAlpha = k / T.length * .55; c.lineWidth = 6 + k * 4.5; c.beginPath(); c.moveTo(T[k - 1][0], T[k - 1][1]); c.lineTo(T[k][0], T[k][1]); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2 + k * 1.4; c.stroke(); } c.globalAlpha = 1; }
    p.st === 'dz' && this.stars(c, x + out.head[0], y + out.head[1] - 62);
    return [x + out.head[0], y + out.head[1]];
  },
  stars(c, x, y) { for (let k = 0; k < 4; k++) { const a = this.t * .09 + k * TAU / 4; c.save(); c.translate(x + Math.cos(a) * 48, y + Math.sin(a) * 13); c.rotate(this.t * .1); star(c, 11, 5, 5, '#ffd23a'); c.restore(); } },
  draw(c, s) {
    const cam = this.cam, t = this.t;
    if (s.ph === 'fatal' && s.fin === 0 && s.pt >= 108 && s.pt < 206) { this.space(c, s); this.over(c, s); return; }
    const sx = this.shk ? (Math.random() - .5) * this.shk : 0, sy = this.shk ? (Math.random() - .5) * this.shk : 0;
    c.save(); c.translate(sx, sy); drawStage(c, this.stage, cam, t, this.hype);
    if (s.frz > 0 && this.cut) { c.fillStyle = 'rgba(8,6,24,.66)'; c.fillRect(-30, -30, VW + 60, VH + 60); }
    c.translate(VW / 2, GY + cam.y * cam.z); c.scale(cam.z, cam.z); c.translate(-cam.x, 0);
    const N = s.p.length; if (N > 2) this.rings(c, s);
    for (let i = 0; i < N; i++) { const p = s.p[i], h = p.y / U; c.fillStyle = `rgba(8,6,20,${clamp(.42 - h / 900, .1, .42)})`; c.beginPath(); c.ellipse(p.x / U, 4, clamp(82 - h * .1, 30, 82) * (p.st === 'down' || p.st === 'lose' || p.st === 'flat' ? 1.7 : 1), 13, 0, 0, TAU); c.fill(); }
    if (s.ph === 'fatal' && s.fin === 1) { const l = s.p[s.li], k = clamp((s.pt - 60) / 44, 0, 1); if (s.pt < 104 && s.pt > 60) { c.fillStyle = `rgba(8,6,20,${.5 * k})`; c.beginPath(); c.ellipse(l.x / U, 6, 40 + 100 * k, 20, 0, 0, TAU); c.fill(); } }
    const top = i => { const p = s.p[i]; return p.out ? 0 : p.st === 'thr' ? 1 : p.st === 'atk' || p.st === 'tw' ? 4 : i === this.me ? 3 : 2; };
    const front = N > 2 ? s.p.map((p, i) => i).sort((a, b) => top(a) - top(b) || b - a) : s.p[0].st === 'atk' || s.p[0].st === 'tw' || s.p[1].st === 'hit' || s.p[1].st === 'lau' ? [1, 0] : [0, 1], hd = [];
    for (const i of front) hd[i] = this.fighter(c, s, i);
    for (const q of s.pj) this.proj(c, q);
    if (s.ph === 'fatal' && s.fin === 1 && s.pt > 60 && s.pt < 190) { const l = s.p[s.li], fw = s.p[s.wi].face, k = (s.pt - 60) / 44; c.save(); if (k < 1) c.translate(l.x / U, -1100 * (1 - k * k)); else { const j = s.pt - 104; if (j < 40) c.translate(l.x / U, -10 - Math.abs(Math.sin(j * .35)) * Math.max(0, 40 - j * 2)); else { const m = j - 40; c.translate(l.x / U + fw * m * 16, -10 - m * 16 + m * m * .5); c.rotate(fw * m * .06); } } drawHeavy(c, this.F[s.wi].heavy); c.restore(); }
    for (const p of this.parts) this.part(c, p);
    for (const w of this.words) { const k = Math.min(1, w.t / 5); txt(c, w.s, w.x, w.y - w.t * .8, 40, '#ffd23a', { rot: w.r, sc: k * (1 + .25 * Math.max(0, 1 - w.t / 9)), st: 10 }); }
    if (N > 2) this.names(c, s, hd);
    if (this.bub && this.bub.t > 0 && hd[this.bub.i]) this.speech(c, hd[this.bub.i], this.bub);
    c.restore();
    c.fillStyle = STAGES[this.stage].amb; c.fillRect(0, 0, VW, VH); this.over(c, s);
  },
  over(c, s) { if (this.cut && s.frz > 0) this.cutin(c, s); if (this.fl > 0) { c.fillStyle = `rgba(255,255,255,${this.fl / 13})`; c.fillRect(0, 0, VW, VH); } if (!this.noHud) { if (s.p.length > 2) this.hudN(c, s); else this.hud(c, s); } this.annDraw(c); },
  /* aro de color a los pies; con línea roja, tu rival en la mira */
  rings(c, s) {
    s.p.forEach((p, i) => { if (p.out || s.ph === 'fatal') return; c.save(); c.translate(p.x / U, 6); c.lineWidth = 7; c.strokeStyle = this.cols[i]; c.globalAlpha = .85; c.beginPath(); c.ellipse(0, 0, 66, 15, 0, 0, TAU); c.stroke(); c.restore(); });
    const m = s.p[this.me]; if (!m || m.out || s.ph !== 'fight' || !s.p[m.tg] || s.p[m.tg].out) return;
    c.save(); c.translate(s.p[m.tg].x / U, 6); c.strokeStyle = '#ff4a3a'; c.lineWidth = 6; c.setLineDash([22, 15]); c.lineDashOffset = -this.t * .8; c.beginPath(); c.ellipse(0, 0, 88, 23, 0, 0, TAU); c.stroke(); c.restore();
  },
  names(c, s, hd) {
    if (this.noHud || s.ph === 'fatal' || s.frz > 0) return;
    s.p.forEach((p, i) => {
      if (p.out || !hd[i] || (this.bub && this.bub.t > 0 && this.bub.i === i)) return; const x = hd[i][0], y = hd[i][1] - 104, me = i === this.me;
      txt(c, this.tags[i] === 'COMPU' ? this.F[i].name : this.tags[i], x, y, me ? 31 : this.tags[i] === 'COMPU' ? 20 : 25, this.cols[i], { st: 7 }); c.beginPath(); c.moveTo(x - 11, y + 19); c.lineTo(x + 11, y + 19); c.lineTo(x, y + 33); c.closePath(); c.lineWidth = 6; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.fillStyle = this.cols[i]; c.fill();
    });
  },
  /* marcador para 3 o 4: una ficha por peleador, dos de cada lado */
  hudN(c, s) {
    const t = this.t, N = s.p.length, XP = N === 4 ? [14, 296, 716, 998] : [14, 296, 998];
    s.p.forEach((p, i) => {
      const F = this.F[i], col = this.cols[i]; c.save(); c.translate(XP[i], 14); c.lineJoin = 'round';
      c.fillStyle = INK; c.beginPath(); c.roundRect(0, 0, 268, 84, 12); c.fill(); c.lineWidth = 4; c.strokeStyle = p.out ? '#5a5768' : col; c.stroke();
      c.save(); c.beginPath(); c.roundRect(7, 7, 70, 70, 8); c.fillStyle = p.out ? '#39404e' : F.color; c.fill(); c.clip(); if (p.out) c.globalAlpha = .35; c.drawImage(this.pt[i], 5, 5, 74, 74); c.restore();
      txt(c, this.tags[i], 86, 22, 16, p.out ? '#8d8a9c' : col, { al: 'left', st: 0 }); c.font = `400 16px ${DISP}`; const w = c.measureText(this.tags[i]).width; txt(c, F.name, 92 + w, 21, 18, p.out ? '#8d8a9c' : '#fff', { al: 'left', st: 0, mw: 122 - w });
      for (let k = 0; k < 2; k++) { c.save(); c.translate(230 + k * 23, 20); star(c, 10, 4.6, 5, s.win[p.te] > k ? '#ffd23a' : '#3d3a4c', 0); c.restore(); }
      const h = clamp(p.hp / p.hpm, 0, 1), W = 174; c.fillStyle = '#4a1c2a'; c.fillRect(86, 36, W, 18);
      if (p.out) txt(c, 'AFUERA', 86 + W / 2, 47, 19, '#ff5a3a', { st: 6 });
      else { c.fillStyle = '#fff'; c.fillRect(86, 36, W * this.lag[i], 18); c.fillStyle = h < .2 ? (t % 16 < 8 ? '#ff5a3a' : '#ffb03a') : h < .5 ? '#ffc21a' : '#4fd06a'; c.fillRect(86, 36, W * h, 18); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(86, 38, W * h, 5); }
      const m = p.me / 1000; c.fillStyle = '#2b2a3c'; c.fillRect(86, 61, W, 12); c.fillStyle = m >= 1 ? (t % 12 < 6 ? '#ffd23a' : '#fff') : '#6cc4ee'; c.fillRect(86, 61, W * m, 12); if (m >= 1 && !p.out) txt(c, '¡SÚPER!', 86 + W / 2, 68, 15, '#ffd23a', { st: 5 });
      const cb = this.combo[i]; if (cb && cb.n > 1) { const k = 1 + .5 * Math.max(0, 1 - cb.t / 7); txt(c, cb.n + ' GOLPES', 134, 118, 28, '#ffd23a', { sc: k, st: 8 }); txt(c, cb.d + ' de daño', 134, 143, 20, '#fff', { f: TXT, w: 700, st: 6 }); }
      c.restore();
    });
    this.clock(c, s);
    const full = i => this.tags[i] === 'COMPU' ? this.F[i].name : `${this.tags[i]} ${this.F[i].name}`;
    if (!this.ann) this.feed.forEach((f, k) => { // quién bajó a quién
      const y = 150 + k * 28, a = this.F[f.a] ? full(f.a) : '', b = full(f.i); c.save(); c.globalAlpha = clamp((170 - f.t) / 20, 0, 1); c.font = `400 17px ${DISP}`; const wa = c.measureText(a).width, wb = c.measureText(b).width, W = wa + wb + 66, x = VW / 2 - W / 2;
      c.fillStyle = 'rgba(20,18,28,.82)'; c.beginPath(); c.roundRect(x - 12, y - 13, W + 24, 26, 8); c.fill(); if (a) txt(c, a, x, y + 1, 17, this.cols[f.a], { al: 'left', st: 0 }); txt(c, a ? 'bajó a' : 'cayó', x + wa + 33, y, 19, '#fff', { f: TXT, w: 700, st: 0 }); txt(c, b, x + wa + 66, y + 1, 17, this.cols[f.i], { al: 'left', st: 0 }); c.restore();
    });
  },
  clock(c, s) { c.save(); c.translate(VW / 2, 52); c.fillStyle = INK; c.beginPath(); c.roundRect(-50, -38, 100, 76, 16); c.fill(); const sec = this.train ? '∞' : Math.ceil(s.tm / 60); txt(c, sec + '', 0, 3, 48, !this.train && sec <= 10 ? '#ff5a3a' : '#fff', { st: 0 }); c.restore(); },
  speech(c, h, b) { const k = Math.min(1, b.t / 7); if (b.t > 122) c.globalAlpha = (130 - b.t) / 8; c.save(); c.font = `700 27px ${TXT}`; const w = Math.min(330, c.measureText(b.s).width) + 36, x = clamp(h[0], this.cam.x - 560 / this.cam.z + w / 2, this.cam.x + 560 / this.cam.z - w / 2); c.translate(x, h[1] - 104); c.scale(k, k); c.beginPath(); c.roundRect(-w / 2, -27, w, 52, 18); c.moveTo(-12 + h[0] - x, 24); c.lineTo(4 + h[0] - x, 48); c.lineTo(14 + h[0] - x, 24); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#fff'; c.fill(); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.s, 0, 0, w - 30); c.restore(); c.globalAlpha = 1; },
  part(c, p) {
    const k = p.l / p.m; c.save(); c.translate(p.x, p.y);
    if (p.k === 0) { c.fillStyle = p.col; c.beginPath(); c.arc(0, 0, p.r * k, 0, TAU); c.fill(); }
    else if (p.k === 1) { c.globalAlpha = k * .7; c.fillStyle = p.col; c.beginPath(); c.arc(0, 0, p.r * (1.5 - k * .6), 0, TAU); c.fill(); }
    else if (p.k === 2) { c.rotate(p.a); const r = p.r * (1.25 - k * .5); star(c, r, r * .42, 9, '#ff8a1f', 7); star(c, r * .68, r * .3, 9, '#ffe04a', 0); star(c, r * .4, r * .2, 9, '#fff', 0); }
    else { c.globalAlpha = k; c.strokeStyle = p.col; c.lineWidth = 9 * k + 2; c.beginPath(); c.arc(0, 0, p.r * (1.4 - k), 0, TAU); c.stroke(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); }
    c.restore();
  },
  proj(c, q) {
    const F = this.F[q.o], x = q.x / U, y = -q.y / U, t = this.t; c.save(); c.translate(x, y); const d = Math.sign(q.vx) || q.dir;
    if (q.k === 'item' || q.k === "item2") { const it = q.k === "item2" ? F.item2 : F.item, r = q.big ? 40 : it === "pizzaentera" ? 36 : 30; if (F.item !== 'energia' && q.vx) { c.globalAlpha = .4; c.strokeStyle = F.color; c.lineCap = 'round'; for (let i = -1; i < 2; i++) { c.lineWidth = 7 - Math.abs(i) * 3; c.beginPath(); c.moveTo(-d * 26, i * 13); c.lineTo(-d * (70 + 14 * Math.sin(t + i)), i * 15 + q.vy / U * -1 * -3); c.stroke(); } c.globalAlpha = 1; } drawItem(c, it, r, t * .28 * d, F.color); }
    else if (q.k === 'mega') { glow(c, 0, 0, 150, F.color); for (let i = 0; i < 3; i++) { c.strokeStyle = i % 2 ? '#fff' : F.color; c.lineWidth = 7; c.globalAlpha = .8; c.beginPath(); c.arc(0, 0, 74 + i * 13 + Math.sin(t * .5 + i) * 6, t * .3 + i * 2, t * .3 + i * 2 + 3.6); c.stroke(); } c.globalAlpha = 1; drawItem(c, F.item, 74, t * .35 * d, F.color); }
    else if (q.k === 'onda') { c.scale(d, 1); for (let i = 0; i < 3; i++) { c.fillStyle = ['#fff', '#ffd23a', F.color][2 - i]; const h = (76 - i * 20) * (.85 + .15 * Math.sin(t * .8)); c.beginPath(); c.moveTo(-54 + i * 14, 4); c.quadraticCurveTo(-6, -h * .3, 14, -h); c.quadraticCurveTo(38 - i * 8, -h * .3, 34 - i * 6, 4); c.fill(); } if (t % 2) this.smoke(x - d * 30, 0, 1); }
    else if (q.k === 'trampa') { const on = q.arm <= 0; c.globalAlpha = .5 + .4 * Math.sin(t * (on ? .4 : .1)); c.strokeStyle = on ? '#ff4a3a' : '#fff'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 40, 10, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; c.translate(0, -26); drawItem(c, F.item, 27, Math.sin(t * .3) * .12, F.color); }
    c.restore();
  },
  cutin(c, s) {
    const u = this.cut, F = this.F[u.i], L = s.p.length > 2 ? s.p[u.i].face > 0 : u.i === 0, k = eo(clamp(u.t / 9, 0, 1)), out = clamp((u.t - u.d + 6) / 8, 0, 1), dx = (L ? -1 : 1) * ((1 - k) * 1400 + out * 1500); c.save(); c.translate(dx, 0);
    c.beginPath(); c.moveTo(-60, 250); c.lineTo(VW + 60, 180); c.lineTo(VW + 60, 430); c.lineTo(-60, 500); c.closePath(); c.fillStyle = INK; c.lineWidth = 16; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = F.color; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.3)'; for (let i = 0; i < 16; i++) { const y = 190 + i * 21, l = 200 + (i * 97) % 300, x = ((i * 211 + u.t * 74) % 1800) - 300; c.fillRect(L ? x : VW - x - l, y, l, 7); }
    c.translate(L ? 330 : VW - 330, 1010); c.scale(2.8, 2.8); drawFighter(c, F, AN.cast.w, L ? 1 : -1, { exp: 'a', t: this.t }); c.restore();
    txt(c, F.moves.su, L ? 850 : VW - 850, 342, 74, '#fff', { rot: -.055, st: 18, mw: 700 }); c.restore();
  },
  space(c, s) {
    const t = s.pt - 108, l = this.F[s.li]; c.fillStyle = '#070716'; c.fillRect(0, 0, VW, VH); const R = rnd(99); c.fillStyle = '#fff'; for (let i = 0; i < 130; i++) { const z = R() * 2.4; c.fillRect(R() * VW, R() * VH, z + .6, z + .6); }
    const hit = t >= 42, j = hit ? Math.max(0, 14 - (t - 42)) : 0, mx = 850 + (Math.random() - .5) * j, my = 330 + (Math.random() - .5) * j; glow(c, mx, my, 400, 'rgba(255,240,190,.3)'); c.fillStyle = '#efe6c4'; c.beginPath(); c.arc(mx, my, 210, 0, TAU); c.fill(); c.fillStyle = '#d3c79c'; for (const [a, b, r] of [[-90, -60, 40], [60, 90, 52], [70, -90, 28], [-40, 110, 24], [120, 10, 20]]) { c.beginPath(); c.arc(mx + a, my + b, r, 0, TAU); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 5; for (const [x, w] of [[-50, 1], [46, 1]]) { c.beginPath(); c.arc(mx + x, my - 14, hit ? 4 : 9, 0, TAU); c.fillStyle = INK; c.fill(); } c.beginPath(); if (hit) c.arc(mx, my + 62, 20, 0, TAU); else c.arc(mx, my + 26, 34, .3, 2.8); c.stroke();
    if (!hit) { const k = t / 42; c.save(); c.translate(lerp(-60, mx - 160, k), lerp(760, my + 90, k)); const z = lerp(1.15, .42, k); c.scale(z, z); drawFighter(c, l, Object.assign({}, PO.lau1, { rot: -t * 24 % 360 }), -1, { exp: 'h', t }); c.restore(); }
    else { c.fillStyle = '#a99c70'; c.beginPath(); c.arc(mx - 130, my + 60, 46, 0, TAU); c.fill(); c.save(); c.translate(mx - 134, my + 62); c.scale(.42, .42); c.rotate(-1.2); drawFighter(c, l, PO.thrown, 1, { exp: 'k', t }); c.restore(); if (t < 60) { c.save(); c.translate(mx - 140, my + 30); c.rotate(.2); star(c, 150 - (t - 42) * 5, 60, 10, '#ffd23a', 8); c.restore(); } txt(c, '¡A LA LUNA!', 640, 632, 74, '#ffd23a', { sc: Math.min(1, (t - 42) / 6), rot: -.04 }); }
  },
  hud(c, s) {
    const t = this.t;
    for (let i = 0; i < 2; i++) {
      const p = s.p[i], F = this.F[i]; c.save(); if (i) { c.translate(VW, 0); c.scale(-1, 1); }
      const X = 118, W = 440, Y = 30, H = 30, h = p.hp / p.hpm, bar = (w, col) => { if (w <= 0) return; c.fillStyle = col; c.beginPath(); c.moveTo(X + W - W * w, Y); c.lineTo(X + W, Y); c.lineTo(X + W - 12, Y + H); c.lineTo(X + W - W * w - 12 * (w > .99 ? 0 : 1), Y + H); c.fill(); };
      c.fillStyle = INK; c.beginPath(); c.moveTo(X - 14, Y - 7); c.lineTo(X + W + 11, Y - 7); c.lineTo(X + W - 9, Y + H + 7); c.lineTo(X - 14, Y + H + 7); c.fill(); bar(1, '#4a1c2a'); bar(this.lag[i], '#fff'); bar(h, h < .2 ? (t % 16 < 8 ? '#ff5a3a' : '#ffb03a') : h < .5 ? '#ffc21a' : '#4fd06a'); c.fillStyle = 'rgba(255,255,255,.28)'; if (h > .02) c.fillRect(X + W - W * h, Y + 3, W * h - 6, 7);
      c.save(); c.beginPath(); c.moveTo(20, 16); c.lineTo(114, 16); c.lineTo(114, 98); c.lineTo(100, 112); c.lineTo(20, 112); c.closePath(); c.fillStyle = F.color; c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.clip(); c.drawImage(this.pt[i], 18, 14, 98, 98); c.restore();
      for (let k = 0; k < 2; k++) { c.save(); c.translate(X + W - 34 - k * 34, 88); star(c, 15, 7, 5, s.win[i] > k ? '#ffd23a' : '#33303f', 6); c.restore(); }
      // súper
      const mw = 330, m = p.me / 1000, my = 676; c.fillStyle = INK; c.beginPath(); c.moveTo(24, my - 6); c.lineTo(24 + mw + 22, my - 6); c.lineTo(24 + mw + 6, my + 24); c.lineTo(24, my + 24); c.fill(); c.fillStyle = '#2b2a3c'; c.fillRect(31, my, mw - 4, 18); c.fillStyle = m >= 1 ? (t % 12 < 6 ? '#ffd23a' : '#fff') : '#6cc4ee'; c.fillRect(31, my, (mw - 4) * m, 18); c.restore();
      const al = i ? 'right' : 'left', fx = x => i ? VW - x : x; txt(c, F.name, fx(130), 88, 27, '#fff', { al, st: 7, mw: 300 }); txt(c, m >= 1 ? '¡SÚPER LISTO!' : 'SÚPER', fx(34), 654, 20, m >= 1 ? '#ffd23a' : '#fff', { al, st: 6 });
      const cb = this.combo[i]; if (cb && cb.n > 1) { const k = 1 + .5 * Math.max(0, 1 - cb.t / 7); txt(c, cb.n + '', fx(92), 226, 76, '#ffd23a', { sc: k, rot: -.06 }); txt(c, 'GOLPES', fx(196), 216, 28, '#fff', { rot: -.06, st: 8 }); txt(c, cb.d + ' de daño', fx(196), 246, 24, '#fff', { f: TXT, w: 700, st: 6, rot: -.06 }); }
      const n = this.note; if (n && n.i === i) txt(c, n.s, fx(160), 150, 26, '#8fe3ff', { st: 7 });
    }
    this.clock(c, s);
  },
  annDraw(c) { const a = this.ann; if (!a) return; const k = a.t < 9 ? 2.6 - 1.6 * eo(a.t / 9) : 1, o = a.t > a.dur - 10 ? (a.dur - a.t) / 10 : Math.min(1, a.t / 4); c.globalAlpha = clamp(o, 0, 1); txt(c, a.s, VW / 2, 186, 92, a.col, { sc: k, rot: -.03, st: 22, mw: 1150 }); if (a.sub) txt(c, a.sub, VW / 2, 256, 31, '#fff', { st: 10, sc: k }); c.globalAlpha = 1; }
};
function star(c, R, r, n, col, st) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r : R; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); if (st !== 0) { c.strokeStyle = INK; c.lineWidth = st || 4; c.lineJoin = 'round'; c.stroke(); } c.fillStyle = col; c.fill(); }
