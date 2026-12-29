/* ===== BOLAS: lo que comparten el metegol, el minigolf y el pool =====
   Bola: ángulos, rebotes y puntería (determinista: solo + - * / y raíz, así da lo mismo en todas las PCs) · VBola: la base del dibujo de los tres.
   Los ángulos van de 0 a 4095: 0 es a la derecha y crece para abajo en la pantalla. */
const Bola = (() => {
  const A = 4096, sen = x => { let t = x, s = x; for (let k = 1; k < 14; k++) { t *= -x * x / (2 * k * (2 * k + 1)); s += t; } return s; }, SN = Array.from({ length: A }, (_, i) => sen((i > A / 2 ? i - A : i) * 6.283185307179586 / A));
  const cx = a => SN[(a + A / 4) & (A - 1)], cz = a => SN[a & (A - 1)], len = (x, z) => Math.sqrt(x * x + z * z);
  /* lo que manda cada uno. Con teclas: arriba, abajo, izquierda, derecha, pegar y fino. Con el mouse o la compu (ABS): el ángulo entero, pegar, arriba y abajo */
  const K = { U: 1, D: 2, L: 4, R: 8, OK: 16, FI: 32, ABS: 32768, AOK: 4096, AU: 8192, AD: 16384 };
  const lee = v => v & K.ABS ? { an: v & 4095, ok: v & K.AOK ? 1 : 0, u: v & K.AU ? 1 : 0, d: v & K.AD ? 1 : 0, x: 0, fi: 0 } : { an: -1, ok: v & K.OK ? 1 : 0, u: v & K.U ? 1 : 0, d: v & K.D ? 1 : 0, x: v & K.R ? 1 : v & K.L ? -1 : 0, fi: v & K.FI ? 1 : 0 };
  /* girar la puntería: un toque es un pelito, y manteniendo se acelera */
  function gira(p, q) { if (q.an >= 0) { p.an = q.an; p.hl = 0; return; } if (!q.x) { p.hl = 0; return; } p.hl++; const n = q.fi ? (p.hl === 1 || p.hl > 10 ? 1 : 0) : p.hl === 1 ? 3 : p.hl < 9 ? 0 : p.hl < 30 ? 7 : p.hl < 55 ? 16 : 30; p.an = (p.an + q.x * n + A) & (A - 1); }
  /* cargar y soltar: la fuerza sube y baja sola. Devuelve 1 cuando arranca y 2 cuando se suelta */
  function carga(p, ok, vel) { if (!p.ca) { if (ok && !p.ok) { p.ca = 1; p.pw = 0; p.dir = 1; p.ok = 1; return 1; } p.ok = ok; return 0; } p.ok = ok; if (ok) { p.pw += vel * p.dir; if (p.pw >= 1000) { p.pw = 1000; p.dir = -1; } else if (p.pw <= 0) { p.pw = 0; p.dir = 1; } return 0; } p.ca = 0; if (p.pw < 40 && p.dir > 0) { p.pw = 0; return 0; } return 2; }
  /* rebote contra un tramo de pared. w: velocidad de la pared. Devuelve con cuánta fuerza pegó, o −1 */
  function pared(b, r, x0, z0, x1, z1, e, wx, wz) {
    const ax = x1 - x0, az = z1 - z0, L = ax * ax + az * az; let t = L ? ((b.x - x0) * ax + (b.z - z0) * az) / L : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = b.x - x0 - ax * t, dz = b.z - z0 - az * t, d = dx * dx + dz * dz; if (d >= r * r || !d) return -1;
    const l = Math.sqrt(d), nx = dx / l, nz = dz / l; b.x += nx * (r - l); b.z += nz * (r - l); const v = (b.vx - (wx || 0)) * nx + (b.vz - (wz || 0)) * nz; if (v >= 0) return 0; b.vx -= (1 + e) * v * nx; b.vz -= (1 + e) * v * nz; return -v;
  }
  function redondo(b, r, x, z, R, e, plus) { const dx = b.x - x, dz = b.z - z, d = dx * dx + dz * dz, q = r + R; if (d >= q * q || !d) return -1; const l = Math.sqrt(d), nx = dx / l, nz = dz / l; b.x = x + nx * q; b.z = z + nz * q; const v = b.vx * nx + b.vz * nz; if (v >= 0) return 0; b.vx -= (1 + e) * v * nx - (plus || 0) * nx; b.vz -= (1 + e) * v * nz - (plus || 0) * nz; return -v; }
  /* choque entre dos bolas iguales */
  function choque(a, b, r, e) { const dx = b.x - a.x, dz = b.z - a.z, q = 2 * r; if (dx > q || dx < -q || dz > q || dz < -q) return -1; const d = dx * dx + dz * dz; if (d >= q * q || !d) return -1; const l = Math.sqrt(d), nx = dx / l, nz = dz / l, g = (q - l) / 2; a.x -= nx * g; a.z -= nz * g; b.x += nx * g; b.z += nz * g; const v = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (v <= 0) return 0; const J = (1 + e) * v / 2; a.vx -= J * nx; a.vz -= J * nz; b.vx += J * nx; b.vz += J * nz; return v; }
  const adentro = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > z !== e > z && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
  const dist2 = (x, z, x0, z0, x1, z1) => { const ax = x1 - x0, az = z1 - z0, L = ax * ax + az * az; let t = L ? ((x - x0) * ax + (z - z0) * az) / L : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = x - x0 - ax * t, dz = z - z0 - az * t; return dx * dx + dz * dz; };
  const rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; }, emit = (s, k, o) => { if (!s.mudo) s.ev.push(Object.assign({ k }, o)); };
  const huella = () => { let h = 2166136261; const a = v => { h = Math.imul(h ^ (v | 0), 16777619); }; return { a, d: v => a(Math.round(v * 1e4)), s: t => { for (let i = 0; i < t.length; i++) a(t.charCodeAt(i)); }, fin: () => h >>> 0 }; };
  /* solo para la compu y el mouse: de una dirección al ángulo */
  const ang = (x, z) => (Math.round(Math.atan2(z, x) * A / 6.283185307179586) + A) & (A - 1);
  return { A, K, cx, cz, len, lee, gira, carga, pared, redondo, choque, adentro, dist2, rnd, emit, huella, ang };
})();

const VBola = (() => {
  const T7 = { f: TXT, w: 700 }, AMA = '#ffd23a', ROJ = '#ff6a5a', VER = '#7df09a', AN = ['#ffd23a', '#6cc4ee', '#ff7a6a', '#7ef09a', '#c39bff', '#ff9a3c', '#ff8fd6', '#e8eef8'];
  const st = (c, w, col) => { c.strokeStyle = col || INK; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); }, caja = (c, x, y, w, h, r, f, l, lc) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } if (l) st(c, l, lc); }, bo = (c, x, y, r, f, l, lc) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (l) st(c, l, lc); }, el = (c, x, y, a, b, f, l, lc) => { c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), 0, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (l) st(c, l, lc); }, tx = (c, s, x, y, z, f, o) => txt(c, s, x, y, z, f, Object.assign({ st: 0 }, T7, o)), po = (c, L, f, l, lc) => { c.beginPath(); L.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (l) st(c, l, lc); }, li = (c, L, w, col) => { c.beginPath(); L.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); st(c, w, col); };
  const SEN = P([0, 118], 2, 0, [66, 196], [-52, 192], [-40, 0], [40, 0]), VUE = P([0, 118], -12, -8, [70, 262], [-64, 258], [-40, 0], [40, 0]), CAR = P([0, 112], 20, 10, [74, 150], [-20, 150], [-52, 0], [44, 0]);
  return Object.assign(Object.create(View), {
    D: { st, caja, bo, el, tx, po, li, T7, AMA, ROJ, VER, AN, SEN, VUE, CAR }, tags: [], cols: [], me: -1, olvida() { this.fo = {}; },
    reset(F, stage) { View.reset.call(this, F, stage); this.pop = []; this.co = []; this.sm = F.map(() => 0); this.ex = F.map(() => 0); this.ban = null; this.fo = this.fo || {}; this.nace && this.nace(); },
    aro(i) { return this.cols[i] || AN[i % 8]; },
    mio(i) { return i === this.me || (this.me < 0 && App.run && !this.noHud && human(App.run.seats[i] || {})); },
    quien(i) { const t = this.tags[i]; return t && t !== 'COMPU' ? t : this.F[i].name; },
    nom(i) { return i === this.me ? 'VOS' : this.F[i].name; },
    grito(s, x, y, col, sz) { this.pop.push({ s, x: clamp(x, 150, VW - 150), y: clamp(y, 120, 640), t: 0, col: col || AMA, sz: sz || 36 }); if (this.pop.length > 7) this.pop.shift(); },
    cart(s, sub, col, dur) { this.ban = { s, sub, col: col || AMA, t: 0, dur: dur || 100 }; },
    papelitos() { this.co = Array.from({ length: 90 }, () => ({ x: Math.random() * VW, y: -Math.random() * 600, v: 2.5 + Math.random() * 3, a: Math.random() * 6, c: AN[Math.random() * 8 | 0] })); },
    base() {
      this.t++; if (this.shk > .3) this.shk *= .86; else this.shk = 0; if (this.fl > 0) this.fl--; if (this.ann && ++this.ann.t > this.ann.dur) this.ann = null; if (this.ban && ++this.ban.t > this.ban.dur) this.ban = null;
      for (const p of this.parts) { p.l--; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .93; } this.parts = this.parts.filter(p => p.l > 0); for (const p of this.pop) p.t++; this.pop = this.pop.filter(p => p.t < 72); for (const p of this.co) { p.y += p.v; p.a += .1; } this.co = this.co.filter(p => p.y < VH + 20); for (let i = 0; i < this.ex.length; i++) { if (this.ex[i] > 0) this.ex[i]--; if (this.sm[i] > 0) this.sm[i]--; }
    },
    /* dibujos que se hacen una sola vez y después se pegan */
    lienzo(w, h) { w = Math.ceil(w); h = Math.ceil(h); try { const o = new OffscreenCanvas(w, h); if (o.getContext('2d') && o.transferToImageBitmap) return o; } catch (e) { } const v = document.createElement('canvas'); v.width = w; v.height = h; return v; },
    fija(v) { return v.transferToImageBitmap ? v.transferToImageBitmap() : v; },
    una(k, f, w, h) { if (!this.fo) this.fo = {}; const q = this.fo[k]; if (q) return q; const e = 1.5, v = this.lienzo((w || VW) * e, (h || VH) * e), c = v.getContext('2d'); c.scale(e, e); f(c); const L = Object.keys(this.fo); if (L.length > 7) delete this.fo[L[0]]; return this.fo[k] = this.fija(v); },
    /* chi: cuando son muchos y chiquitos, cada pose se dibuja una vez, se guarda y se pega. Pieza por pieza, siendo ocho, no llega a 60 cuadros en cualquier PC */
    figu: new Map(),
    chico(c, i, x, y, z, d, q, e) {
      const F = this.F[i], k = Math.ceil(z * this.chi * 1.3 * 20) / 20, r = v => Math.round(v / 6), id = [F.id, F.name, k, d, e, r(q.hx), r(q.hy), r(q.ln), r(q.hd), r(q.nx), r(q.ny), r(q.fx), r(q.fy), r(q.ax), r(q.ay), r(q.bx), r(q.by), r(q.rot)].join(), M = this.figu; let v = M.get(id);
      if (!v) { const o = this.lienzo(400 * k, 370 * k), g = o.getContext('2d'); g.scale(k, k); g.translate(200, 326); drawFighter(g, F, q, d, { exp: e, t: 40 }); v = this.fija(o); if (M.size > 260) { let n = 60; for (const a of M.keys()) { M.delete(a); if (!--n) break; } } M.set(id, v); }
      c.drawImage(v, x - 200 * z, y - 326 * z, v.width / k * z, v.height / k * z);
    },
    pibe(c, i, x, y, z, d, q, e, F) { if (this.chi && !F && !(e === 'w' && this.F[i].look.extra === 'keytar')) { this.chico(c, i, x, y, z, d || 1, q || SEN, e || 'n'); return; } c.save(); c.translate(x, y); c.scale(z, z); drawFighter(c, F || this.F[i], q || SEN, d || 1, { exp: e || 'n', t: this.t + i * 23 }); c.restore(); },
    cara(c, i, x, y, z, col) { caja(c, x - 2, y - 2, z + 4, z + 4, z * .2, INK); c.save(); c.beginPath(); c.roundRect(x, y, z, z, z * .17); c.clip(); c.drawImage(this.pt[i], x, y, z, z); c.restore(); if (col) caja(c, x - 1, y - 1, z + 2, z + 2, z * .19, null, 3, col); },
    encima(c) { for (const p of this.parts) this.part(c, p); for (const p of this.pop) { const k = p.t < 7 ? 1.7 - p.t * .1 : 1; c.globalAlpha = clamp((72 - p.t) / 14, 0, 1); txt(c, p.s, p.x, p.y - p.t * .5, p.sz, p.col, { st: p.sz * .28, sc: k }); c.globalAlpha = 1; } },
    letrero(c) { if (this.ban) { const b = this.ban, k = b.t < 9 ? .7 + .3 * eo(b.t / 9) : 1; c.save(); c.globalAlpha = clamp(Math.min(b.t / 5, (b.dur - b.t) / 12), 0, 1); c.translate(640, this.banY || 330); c.scale(k * (this.banZ || 1), k * (this.banZ || 1)); caja(c, -300, -48, 600, 96, 16, 'rgba(12,8,24,.94)', 4, b.col); txt(c, b.s, 0, -14, 38, b.col, { st: 0, mw: 570 }); tx(c, b.sub || '', 0, 25, 25, '#fff', { mw: 570 }); c.restore(); } this.annDraw(c); },
    /* arriba: a la izquierda qué se juega, y cada jugador o equipo con su número. val(k): el número · tu: a quién le toca · chico(k): lo que va al lado */
    tablero(c, s, tit, sub, val, tu, chico) {
      const n = s.nt, g = n < s.n, w = Math.min(184, 1010 / n), x0 = 640 - n * w / 2 + (n > 5 ? 96 : 0); c.fillStyle = 'rgba(8,8,22,.66)'; c.fillRect(0, 0, VW, 62); txt(c, tit, 16, 22, 19, '#fff', { al: 'left', st: 5, mw: x0 - 28 }); tx(c, sub, 16, 45, 20, AMA, { al: 'left', mw: x0 - 28 });
      for (let k = 0; k < n; k++) { const L = s.p.filter(p => p.te === k), x = x0 + k * w, on = tu && tu(k), col = g ? AN[k] : this.aro(L[0].i), ch = w < 140; if (tu && s.tu >= 0) L.sort((a, b) => (b.i === s.tu) - (a.i === s.tu) || a.i - b.i); caja(c, x + 3, 5, w - 6, 52, 11, on ? '#fff' : '#1e1838', 3, col); const m = Math.min(g ? 2 : 1, L.length); for (let j = m - 1; j >= 0; j--) this.cara(c, L[j].i, x + 8 + j * 28, 10, 42); const lx = x + 57 + (m - 1) * 28; if (!ch) tx(c, g ? k ? 'Celestes' : 'Amarillos' : (this.tags[k] && this.tags[k][0] === 'J' ? this.tags[k] + ' ' : '') + this.nom(L[0].i), lx, 18, 17, on ? INK : col, { al: 'left', mw: x + w - 8 - lx }); txt(c, val(k) + '', ch ? x + w - 10 : lx, ch ? 32 : 42, (ch ? 23 : 22) * (this.sm[L[0].i] ? 1.18 : 1), on ? INK : '#fff', { al: ch ? 'right' : 'left', st: 0 }); if (chico && !ch) chico(k, x + w - 12, 42, on); }
    },
    reloj(c, q, x, y) { caja(c, x - 46, y - 20, 92, 40, 11, q <= 5 ? '#c2202c' : 'rgba(8,8,22,.78)', 3, '#fff'); txt(c, Math.max(0, q) + '', x, y + 1, 25, '#fff', { st: 0 }); },
    pie(c, s, col, w) { w = w || 760; caja(c, 640 - w / 2, 662, w, 44, 13, 'rgba(8,8,22,.8)'); tx(c, s, 640, 685, 24, col || '#fff', { mw: w - 24 }); },
    /* cómo se llama la tecla del que juega */
    tecla(k, T) { const s = App.s, i = s && s.tu >= 0 ? s.tu : this.me, u = App.run && App.run.seats[i], d = u && u.k === 'dev' ? u.dev : Dev.last; if (d === 'k1' && u && u.k === 'dev') return T[1]; if (d && d[0] === 'g') { const g = Pad.get(+d[1]); if (g) return k === 'pal' ? 'Palanca' : Pad.label(g, Pad.map(g)[k]); } return T[0]; },
    podio(c, s, val, ord) {
      const en = App.scr === 'end' && !this.noHud, t = this.t; c.fillStyle = 'rgba(8,8,24,.45)'; c.fillRect(0, 0, VW, VH); const G = s.p.filter(p => p.te === s.w), O = s.p.filter(p => p.te !== s.w), Y = en ? 520 : 640; glow(c, 640, Y - 200, 420, 'rgba(255,220,120,.35)');
      O.forEach((p, i) => { const l = i & 1 ? 1 : -1, x = 640 + l * ((G.length > 2 ? 420 : 250) + (i >> 1) * 105); el(c, x, Y - 26, 52, 12, 'rgba(0,0,0,.4)'); this.pibe(c, p.i, x, Y - 26, .72, -l, SEN, 'd'); }); G.forEach((p, i) => { const x = 640 + (i - (G.length - 1) / 2) * 165; el(c, x, Y, 78, 17, 'rgba(0,0,0,.4)'); this.pibe(c, p.i, x, Y - Math.abs(Math.sin(t * .11 + i)) * 26, G.length > 2 ? 1 : 1.2, i & 1 ? -1 : 1, mix(VUE, SEN, .5 + .5 * Math.sin(t * .18 + i)), 'w'); });
      for (const p of this.co) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.fillRect(-7, -4, 14, 8); c.restore(); } if (this.noHud) return; const g = s.nt < s.n, S = Array.from({ length: s.nt }, (_, i) => i).sort((a, b) => (b === s.w) - (a === s.w) || (ord ? ord(a, b) : 0)), w = Math.min(170, 1160 / S.length); caja(c, 640 - w * S.length / 2 - 12, 16, w * S.length + 24, 70, 16, 'rgba(12,8,26,.9)', 4, AMA); S.forEach((k, i) => { const x = 640 + (i - (S.length - 1) / 2) * w, a = s.p.find(p => p.te === k); tx(c, g ? k ? 'Celestes' : 'Amarillos' : this.nom(a.i), x, 36, 21, g ? AN[k] : this.aro(a.i), { mw: w - 10 }); txt(c, val(k) + '', x, 64, 26, '#fff', { st: 0, mw: w - 10 }); });
      if (!en) txt(c, g ? `¡GANÓ EL EQUIPO ${s.w ? 'CELESTE' : 'AMARILLO'}!` : s.w === this.me ? '¡GANASTE!' : `¡GANÓ ${this.F[G[0].i].name}!`, 640, 134, 54, AMA, { st: 16 });
    }
  });
})();
