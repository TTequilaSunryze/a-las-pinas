/* ===== CONTROLES: teclado y joystick =====
   Aparatos: 'k0' = WASD, 'k1' = flechas + teclado numérico, 'g0'…'g3' = joysticks. */
const T0 = { KeyW: B.U, KeyS: B.D, KeyA: B.L, KeyD: B.R, KeyU: B.LP, KeyI: B.HP, KeyJ: B.LK, KeyK: B.HK, KeyL: B.BL, KeyO: B.SP, KeyP: B.SU, KeyH: B.TH, KeyT: B.TA, KeyQ: B.TG };
const ARR = { ArrowUp: B.U, ArrowDown: B.D, ArrowLeft: B.L, ArrowRight: B.R };
const T1 = Object.assign({ Numpad4: B.LP, Numpad5: B.HP, Numpad1: B.LK, Numpad2: B.HK, Numpad3: B.BL, Numpad6: B.SP, Numpad9: B.SU, NumpadAdd: B.SU, Numpad0: B.TH, NumpadDecimal: B.TA, Numpad7: B.TG }, ARR);
const ST = 1 << 14; // Start: no es un golpe, pausa o confirma
const clean = v => { if ((v & 12) === 12) v &= ~12; if ((v & 3) === 3) v &= ~2; return v & 16383; };

/* Acciones que se pueden asignar en el joystick, en el orden en que se preguntan */
const ACTS = [['LP', 'Piña rápida', 2], ['HP', 'Piña fuerte', 3], ['LK', 'Patada rápida · Aceptar', 0], ['HK', 'Patada fuerte · Volver', 1], ['TH', 'Agarrar', 4], ['SP', 'Especial', 5], ['BL', 'Cubrirse', 6], ['SU', 'Súper', 7], ['TG', 'Cambiar de rival', 11], ['TA', 'Burlarse', 8], ['ST', 'Pausa', 9]];
const PADSTD = {}; for (const a of ACTS) PADSTD[a[0]] = 'b' + a[2];
const XB = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Select', 'Start', 'L3', 'R3'], PS = ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'L3', 'R3'];

const Pad = {
  maps: {}, wiz: null,
  load() { try { this.maps = JSON.parse(localStorage.getItem('alp-joystick') || '{}') || {}; } catch (_) { this.maps = {}; } },
  save() { try { localStorage.setItem('alp-joystick', JSON.stringify(this.maps)); } catch (_) { } },
  list() { try { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(g => g && g.connected !== false); } catch (_) { return []; } },
  get(i) { return this.list()[i] || null; },
  name(g) { return g.id.replace(/\(.*?\)|STANDARD GAMEPAD|Vendor:.*$/gi, '').trim() || 'Joystick'; },
  isPS(g) { return /054c|playstation|dualshock|dualsense|wireless controller/i.test(g.id); },
  map(g) { return this.maps[g.id] || PADSTD; },
  btn(g, k) { const b = g.buttons[k]; return !!b && (b.pressed || b.value > .5); },
  /* todo lo que está apretado: botones (b3) y gatillos que llegan como eje (a2+) */
  raw(g) { const r = []; g.buttons.forEach((b, k) => { if (this.btn(g, k)) r.push('b' + k); }); if (g.mapping !== 'standard') g.axes.forEach((v, k) => { if (k > 1 && k !== 9 && Math.abs(v) > .6) r.push('a' + k + (v > 0 ? '+' : '-')); }); return r; },
  is(g, c) { if (!c) return false; const k = parseInt(c.slice(1), 10); return c[0] === 'b' ? this.btn(g, k) : c.endsWith('+') ? g.axes[k] > .6 : g.axes[k] < -.6; },
  label(g, c) { if (!c) return '—'; const k = parseInt(c.slice(1), 10); if (c[0] === 'a') return `Gatillo ${k}${c.slice(-1)}`; return g && g.mapping === 'standard' && k < 12 ? (this.isPS(g) ? PS : XB)[k] : 'Botón ' + (k + 1); },
  dirs(g) {
    let v = 0; const std = g.mapping === 'standard', x = g.axes[0] || 0, y = g.axes[1] || 0, m = Math.hypot(x, y);
    if (m > .45) { if (Math.abs(x) / m > .383) v |= x > 0 ? B.R : B.L; if (Math.abs(y) / m > (Dev.plat && y < 0 ? .6 : .383)) v |= y > 0 ? B.D : B.U; } // ocho direcciones parejas
    if (std) v |= (this.btn(g, 12) ? B.U : 0) | (this.btn(g, 13) ? B.D : 0) | (this.btn(g, 14) ? B.L : 0) | (this.btn(g, 15) ? B.R : 0);
    else if (g.axes.length > 9) { const h = g.axes[9]; if (Math.abs(h) > .05 && Math.abs(h) <= 1.05) v |= [B.U, B.U | B.R, B.R, B.R | B.D, B.D, B.D | B.L, B.L, B.L | B.U][Math.round((h + 1) * 3.5) % 8]; } // cruceta de los joysticks genéricos
    return v;
  },
  read(g) { const m = this.map(g); let v = this.dirs(g); for (const [k] of ACTS) if (this.is(g, m[k])) v |= k === 'ST' ? ST : B[k]; return v; },
  rumble(g, s, ms) { try { const a = g && g.vibrationActuator; if (a) a.playEffect('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: s * .7 }).catch(() => { }); } catch (_) { } }
};

const keys = new Set(), taps = new Set(); // taps: teclas tocadas entre dos cuadros, para no perder toques cortísimos
const rd = m => { let v = 0; for (const k of keys) v |= m[k] || 0; for (const k of taps) v |= m[k] || 0; return v; };
const Dev = {
  ids: ['k0', 'k1', 'g0', 'g1', 'g2', 'g3'], cur: {}, prev: {}, mask: {}, on: new Set(), last: 'k0', plat: false, // plat: se está jugando A VOLAR (espacio salta)
  /* una vez por cuadro */
  poll() {
    const g = Pad.list(); this.on = new Set([...keys, ...taps]); // on: las teclas de este cuadro, para las que no son botones de pelea
    for (const d of this.ids) { this.prev[d] = this.cur[d] || 0; const v = d === 'k0' ? rd(T0) | (this.plat && (keys.has('Space') || taps.has('Space')) ? B.LK : 0) : d === 'k1' ? rd(T1) : g[+d[1]] ? Pad.read(g[+d[1]]) : 0; this.mask[d] = (this.mask[d] || 0) & v; this.cur[d] = v; if (v & ~this.prev[d]) this.last = d; }
    taps.clear();
  },
  hit(d) { return this.cur[d] & ~this.prev[d]; }, // recién apretado
  hold() { for (const d of this.ids) this.mask[d] = this.cur[d] || 0; Ptr.b = Ptr.tap = 0; }, // lo que ya venía apretado del menú no pega en la pelea
  read(d) { return clean((this.cur[d] || 0) & ~(this.mask[d] || 0)); },
  solo() { let v = rd0(this); for (const d of this.ids) if (d[0] === 'g') v |= (this.cur[d] || 0) & ~(this.mask[d] || 0); return clean(v); },
  /* A FONDO: volante y pedales. Sin aparato, vale cualquiera de los conectados */
  kart(d) {
    const g = Pad.list(), K = Fondo.K; let r = 0, w = 0; for (const k of d ? [d] : this.ids) { const v = (this.cur[k] || 0) & ~(this.mask[k] || 0), pad = k[0] === 'g', has = m => (v & m) !== 0; if (!v && !pad) continue;
      if (pad ? has(B.LK | B.SU) : has(B.U)) r |= K.A; if (pad ? has(B.HK | B.BL) : has(B.D)) r |= K.B; if (pad ? has(B.SP) : has(B.LK | B.HK | B.BL | B.TH)) r |= K.D; if (pad ? has(B.LP | B.TH) : has(B.LP | B.HP | B.SP | B.SU)) r |= K.I; if (has(B.D)) r |= K.K; if (pad ? has(B.HP) : has(B.TG)) r |= K.V; if (has(B.TA)) r |= K.H;
      let x = has(B.R) ? 1 : has(B.L) ? -1 : 0; const q = pad && g[+k[1]]; if (q) { const a = q.axes[0] || 0, m = Math.abs(a); if (m > .16) x = Math.sign(a) * Math.min(1, Math.pow((m - .16) / .74, 1.25)); else if (!(this.btn4(q))) x = 0; } if (x) w = x; }
    return r | Fondo.wheel(w);
  },
  btn4(g) { return g.mapping === 'standard' ? Pad.btn(g, 14) || Pad.btn(g, 15) : g.axes.length > 9 && Math.abs(g.axes[9]) <= 1.05; },
  name(d) { return d === 'k0' ? 'Teclado WASD' : d === 'k1' ? 'Teclado flechas' : 'Joystick ' + (+d[1] + 1); }
};
/* ===== mouse: apunta en A LOS TIROS. x, y en la pantalla de 1280 x 720 · b: botones apretados · tap: clics cortísimos · auto: apunta sola, para el que tira con el teclado */
const Ptr = {
  x: 640, y: 300, b: 0, tap: 0, t: -1e9, auto: false,
  at(e) { const r = document.getElementById('game').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 1280, y = (e.clientY - r.top) / r.height * 720; if (Math.abs(x - this.x) + Math.abs(y - this.y) > 2) { this.t = performance.now(); this.auto = false; Dev.last = 'k0'; } this.x = x; this.y = y; },
  btn(e) { return e.button === 0 ? 1 : e.button === 2 ? 2 : 0; }
};
addEventListener('pointermove', e => Ptr.at(e)); addEventListener('pointerdown', e => { Ptr.at(e); Ptr.t = performance.now(); Ptr.auto = false; const b = Ptr.btn(e); Ptr.b |= b; Ptr.tap |= b; }); addEventListener('pointerup', e => { Ptr.b &= ~Ptr.btn(e); }); addEventListener('blur', () => { Ptr.b = 0; });
/* A LOS TIROS: botones y puntería del lugar i. d: su aparato, o nada si juega solo (vale cualquiera) */
Dev.stk = {};
Dev.tiro = function (d, i, s) {
  const K = Tiros, p = s.p[i], g = Pad.list(), pick = s.ph === 'pick', now = performance.now(); let r = 0, a = -1, mouse = false;
  for (const k of d ? [d] : this.ids) {
    const v = (this.cur[k] || 0) & ~(this.mask[k] || 0), pad = k[0] === 'g', has = m => (v & m) !== 0, q = pad && g[+k[1]]; if (pad && !q) continue;
    if (has(B.L)) r |= K.L; if (has(B.R)) r |= K.R; if (has(B.D)) r |= K.D;
    if (pad) {
      if (has(B.LK)) r |= K.J; if (has(B.LP | B.SU | B.SP)) r |= K.F; if (has(B.HK | B.BL | B.TH)) r |= K.X;
      const x = q.axes[2] || 0, y = (q.mapping === 'standard' || q.axes.length < 6 ? q.axes[3] : q.axes[5]) || 0, m = Math.hypot(x, y), S = this.stk[k] || (this.stk[k] = { t: -1e9, a: 0 }); if (m > .35 && m < 1.6) { S.t = now; S.a = Vw.ang(x, y); } if (d || this.last === k) a = now - S.t < 4000 ? S.a : K.auto(s, i);
    } else {
      if (has(B.U) || (k === 'k0' && has(B.LK))) r |= K.J; const f = has(B.LP | B.HP | B.SP | B.SU); if (f) { r |= K.F; if (k === 'k0' && now - Ptr.t > 1200) Ptr.auto = true; } if (has(B.BL | B.HK | B.TH | B.TG) || (k === 'k1' && has(B.LK)) || (k === 'k0' && (keys.has('KeyE') || keys.has('KeyF')))) r |= K.X;
      if (k === 'k0') mouse = true; else if (d) a = K.auto(s, i);
    }
  }
  if (mouse) { const b = Ptr.b | Ptr.tap; Ptr.tap = 0; if (pick) { const c = Vw.cardAt(Ptr.x, Ptr.y); if (b & 1 && c) r |= K.F; return r | (now - Ptr.t < 1500 ? c : 0) << 6; } if (b & 1) r |= K.F; if (b & 2) r |= K.X; if (a < 0) a = Ptr.auto ? K.auto(s, i) : Vw.aimAt(s, i, Ptr.x, Ptr.y); }
  return pick ? r : r | (a < 0 ? p.aim : a) << 6;
};
/* A LOS PELOTAZOS: para dónde moverte según cómo se ve tu arco en la pantalla (derecha es siempre derecha, arriba es siempre arriba), patear y acelerar */
Dev.pelota = function (d, i, s) {
  const K = Pelotas, G = K.geo(s.N), t = G.t[s.p[i].sd], v = VPelotas.side(s), ex = t[0] * G.t[v][0] + t[1] * G.t[v][1], ey = -(t[0] * G.n[v][0] + t[1] * G.n[v][1]), big = Math.max(Math.abs(ex), Math.abs(ey)), P = Pad.list(); let r = 0, a = 0;
  for (const k of d ? [d] : this.ids) {
    const m = (this.cur[k] || 0) & ~(this.mask[k] || 0), pad = k[0] === 'g', has = q => (m & q) !== 0, g = pad && P[+k[1]]; if (!m && !g) continue;
    if (has(B.LP | B.HP | B.LK | B.HK | B.SP)) r |= K.K; if (has(B.BL | B.SU | B.TH) || (k === 'k0' && keys.has('KeyE'))) r |= K.T;
    let x = has(B.R) ? 1 : has(B.L) ? -1 : 0, y = has(B.U) ? 1 : has(B.D) ? -1 : 0, f = 1; if (g) { const ax = g.axes[0] || 0, ay = -(g.axes[1] || 0), z = Math.hypot(ax, ay); if (z > .18 && z < 1.6) { f = Math.min(1, (z - .18) / .62); x = ax / z; y = ay / z; } }
    const q = (x * ex + y * ey) / big; if (Math.abs(q) > .3) a = Math.sign(q) * Math.max(1, Math.round(7 * f * (f < 1 ? Math.min(1, Math.abs(q)) : 1)));
  }
  return r | (a & 15);
};
/* A LOS FIERROS: volante, pedales y armas. Con el teclado WASD también valen los clics y la rueda del mouse */
Dev.fierro = function (d) {
  const g = Pad.list(), K = Fierros.K; let r = 0, w = 0; for (const k of d ? [d] : this.ids) {
    const v = (this.cur[k] || 0) & ~(this.mask[k] || 0), pad = k[0] === 'g', k0 = k === 'k0', q = pad && g[+k[1]], has = m => (v & m) !== 0, te = (...L) => k0 && L.some(c => keys.has(c)); if (!v && !q && !k0) continue; const on = (P, T, U, b) => { if (pad ? has(P) : has(k0 ? T : U)) r |= b; };
    on(B.SU, B.U, B.U, K.A); on(B.BL, B.D, B.D, K.B); on(B.TH, B.LK, B.LK, K.F); on(B.SP, B.HK, B.HK, K.W); on(B.HK, B.BL, B.BL, K.E); on(B.HP, B.LP | B.TG, B.LP | B.TG, K.N); on(B.LK, B.SP | B.SU, B.SP | B.SU, K.T); on(B.LP, 0, B.TH, K.D); on(B.TG, B.HP, B.HP, K.V); on(B.TA, B.TA | B.TH, 0, K.H);
    if (te('Space')) r |= K.D; if (te('ShiftLeft', 'ShiftRight')) r |= K.T; if (te('KeyE', 'KeyF')) r |= K.E; if (te('KeyR')) r |= K.V; if (k0) { const b = Ptr.b | Ptr.tap; Ptr.tap = 0; if (b & 1) r |= K.F; if (b & 2) r |= K.W; if (Ptr.w && !this.rue) { r |= K.N; Ptr.w--; this.rue = 1; } else this.rue = 0; }
    let x = has(B.R) ? 1 : has(B.L) ? -1 : 0; if (q) { const a = q.axes[0] || 0, m = Math.abs(a); if (m > .16) x = Math.sign(a) * Math.min(1, Math.pow((m - .16) / .74, 1.25)); else if (!this.btn4(q)) x = 0; } if (x) w = x;
  }
  return r | Fondo.wheel(w);
};
addEventListener('wheel', e => { if (e.deltaY) Ptr.w = Math.min(2, (Ptr.w || 0) + 1); }, { passive: true });
/* A PURO VERSO: ← → elige, aceptar confirma, ↑ ↓ y burlarse son las caras. Con el mouse o el dedo se toca directo */
Dev.verso = function (d, i, s) {
  const K = Verso; let r = 0; for (const k of d ? [d] : this.ids) { const v = (this.cur[k] || 0) & ~(this.mask[k] || 0), has = m => (v & m) !== 0; if (!v) continue; if (has(B.L)) r |= K.L; if (has(B.R)) r |= K.R; if (has(B.LK | B.LP)) r |= K.OK; if (has(B.BL)) r |= K.M; if (has(B.HK)) r |= K.TRA; if (has(B.HP)) r |= K.FIN; if (has(B.SP)) r |= K.DEN; const g = has(B.U) ? 1 : has(B.D) ? 2 : has(B.TA | B.TH) ? 3 : 0; if (g) r = r & ~(3 << K.CARA) | g << K.CARA; }
  if (!d || d === 'k0') { const te = c => this.on.has(c); if (te('KeyE')) r |= K.TRA; if (te('KeyR')) r |= K.FIN; if (te('KeyF')) r |= K.DEN; const b = Ptr.tap; Ptr.tap = 0; if (b & 1) r |= VVerso.at(Ptr.x, Ptr.y, s, i); if (!d && taps0.q) { taps0.q = 0; VVerso.guia = !VVerso.guia; } } return r;
};
/* A LA TIMBA: caminar, aceptar, volver, ficha de oro y chancleta */
Dev.timba = function (d) {
  const K = Timba.K; let r = 0; for (const k of d ? [d] : this.ids) { const v = (this.cur[k] || 0) & ~(this.mask[k] || 0), has = m => (v & m) !== 0; if (!v) continue; if (has(B.U)) r |= K.U; if (has(B.D)) r |= K.D; if (has(B.L)) r |= K.L; if (has(B.R)) r |= K.R; if (has(B.LK | B.LP)) r |= K.OK; if (has(B.HK)) r |= K.VO; if (has(B.HP)) r |= K.FI; if (has(B.SP)) r |= K.CH; }
  if (!d || d === 'k0') { const te = c => this.on.has(c); if (te('KeyE')) r |= K.OK; if (te('KeyQ')) r |= K.VO; if (te('KeyR')) r |= K.FI; if (te('KeyF')) r |= K.CH; } return r;
};
/* AL TEJO: apuntar, elegir salvavidas, correrse y cargar */
Dev.tejo = function (d) {
  const K = Tejo.K; let r = 0; for (const k of d ? [d] : this.ids) { const v = (this.cur[k] || 0) & ~(this.mask[k] || 0), has = m => (v & m) !== 0; if (!v) continue; if (has(B.U)) r |= K.U; if (has(B.D)) r |= K.D; if (has(B.L)) r |= K.L; if (has(B.R)) r |= K.R; if (has(B.LK | B.LP)) r |= K.OK; if (has(B.BL)) r |= K.IZ; if (has(B.TH)) r |= K.DE; }
  if (!d || d === 'k0') { const te = c => this.on.has(c); if (te('KeyQ')) r |= K.IZ; if (te('KeyE')) r |= K.DE; } return r;
};
const taps0 = { q: 0, t: 0 }; addEventListener('keydown', e => { if (e.code === 'KeyQ' && !e.repeat) taps0.q = 1; if (e.code === 'Tab' && App.scr === 'fight' && App.run && App.run.game === 'truco') { e.preventDefault(); if (!e.repeat) taps0.t = 1; } });
/* AL TRUCO: cada cosa tiene su tecla, o se elige con ← → y aceptar. Con el mouse se toca directo */
Dev.truco = function (d, i, s) {
  const K = Truco, A = K.AC; let r = 0, a = 0; for (const k of d ? [d] : this.ids) {
    const v = (this.cur[k] || 0) & ~(this.mask[k] || 0), pad = k[0] === 'g', has = m => (v & m) !== 0; if (!v) continue; if (has(B.L)) r |= K.L; if (has(B.R)) r |= K.R; if (has(B.LK) || !pad && has(B.LP)) r |= K.OK; if (pad ? has(B.BL | B.TH) : has(B.BL)) r |= K.M;
    if (pad) { if (has(B.HP)) a = A.ENV; else if (has(B.LP)) a = A.TRU; else if (has(B.HK)) a = A.NO; }
  }
  if (!d || d === 'k0') {
    const T = { Digit1: 1, Digit2: 2, Digit3: 3, KeyE: A.ENV, KeyR: A.REAL, KeyF: A.FALTA, KeyT: A.TRU, KeyQ: A.SI, KeyN: A.NO, KeyM: A.MAZO, KeyZ: A.SENA }; for (const c in T) if (this.on.has(c)) { a = T[c]; break; } if (this.on.has('Space')) r |= K.OK; if (taps0.t) { taps0.t = 0; VTruco.guia = !VTruco.guia; }
    const b = Ptr.tap; Ptr.tap = 0; if (b & 1) a = VTruco.at(Ptr.x, Ptr.y, s, i) || a;
  }
  return r | a;
};
const rd0 = D => ((D.cur.k0 || 0) & ~(D.mask.k0 || 0)) | ((D.cur.k1 || 0) & ~(D.mask.k1 || 0)); // uno solo: vale cualquier parte del teclado
Pad.load();
