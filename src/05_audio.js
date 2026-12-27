/* ===== SONIDO: todo sintetizado, sin archivos ===== */
const Snd = {
  ctx: null, vol: 1, mus: true, voice: true, song: null,
  init() { if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const x = this.ctx = new A(); this.out = x.createDynamicsCompressor(); this.master = x.createGain(); this.master.gain.value = .8; this.out.connect(this.master); this.master.connect(x.destination); this.mg = x.createGain(); this.mg.gain.value = .3; this.mg.connect(this.out); const b = this.nb = x.createBuffer(1, x.sampleRate, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; setInterval(() => this.tick(), 60); },
  mute(v) { this.muted = v; if (this.master) this.master.gain.value = v ? 0 : .8; if (v && window.speechSynthesis) speechSynthesis.cancel(); },
  noise(t, d, f0, f1, g, type, to) { const x = this.ctx, s = x.createBufferSource(), f = x.createBiquadFilter(), a = x.createGain(); s.buffer = this.nb; s.loop = true; f.type = type || 'lowpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(a); a.connect(to || this.out); s.start(t, Math.random()); s.stop(t + d + .02); },
  tone(t, d, f0, f1, g, type, to) { const x = this.ctx, o = x.createOscillator(), a = x.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(a); a.connect(to || this.out); o.start(t); o.stop(t + d + .02); },
  play(k, pw) {
    if (!this.ctx || this.muted) return; const x = this.ctx, t = x.currentTime, N = (...a) => this.noise(t, ...a), T = (...a) => this.tone(t, ...a);
    switch (k) {
      case 'hit': if (pw >= 2) { N(.35, 5000, 200, .9); T(.4, 190, 38, 1); T(.12, 900, 200, .3, 'square'); } else if (pw) { N(.2, 4200, 300, .8); T(.24, 210, 50, .9); } else { N(.1, 3200, 600, .5); T(.1, 260, 90, .5); } break;
      case 'block': N(.09, 1800, 700, .5, 'bandpass'); T(.09, 420, 240, .25, 'triangle'); break;
      case 'sw': N(.12, 900, 2600, pw > 1 ? .22 : .13, 'bandpass'); break;
      case 'jump': T(.12, 220, 460, .1, 'triangle'); break;
      case 'land': N(.08, 500, 120, .3); break;
      case 'dash': N(.16, 700, 1900, .16, 'bandpass'); break;
      case 'fall': N(.22, 700, 80, .7); T(.2, 110, 40, .7); break;
      case 'shoot': T(.2, 340, 860, .2, 'square'); N(.2, 1200, 3800, .2, 'bandpass'); break;
      case 'sp': T(.14, 280, 560, .12, 'sawtooth'); break;
      case 'super': T(.7, 90, 1300, .28, 'sawtooth'); N(.7, 400, 6000, .35, 'bandpass'); T(.5, 60, 40, .8); break;
      case 'grab': N(.1, 900, 300, .5); break;
      case 'tech': case 'clash': case 'armor': T(.25, 1300, 700, .25, 'square'); N(.12, 6000, 2000, .3, 'highpass'); break;
      case 'tele': T(.2, 1400, 200, .16, 'triangle'); N(.18, 5000, 900, .2, 'bandpass'); break;
      case 'quake': T(.5, 90, 28, 1); N(.4, 600, 60, .8); break;
      case 'ko': T(.9, 160, 26, 1); N(.9, 6000, 90, .9); this.cheer(1); break;
      case 'cheer': this.cheer(.7); break;
      case 'whistle': T(1, 1700, 380, .22, 'sine'); break;
      case 'moon': T(.5, 500, 60, .7, 'triangle'); N(.3, 900, 100, .6); break;
      case 'dj': T(.14, 330, 760, .12, 'triangle'); N(.1, 1500, 3500, .08, 'bandpass'); break;
      case 'blast': T(1.1, 240, 24, 1, 'sawtooth'); N(1, 7000, 80, 1); T(.5, 1500, 180, .3, 'square'); this.cheer(1); break;
      case 'brk': T(.5, 1800, 160, .35, 'square'); N(.4, 7000, 500, .6, 'highpass'); break;
      case 'pick': T(.07, 620, 640, .16, 'square'); this.tone(t + .07, .07, 820, 840, .16, 'square'); this.tone(t + .14, .16, 1240, 1250, .16, 'square'); break;
      case 'ledge': T(.08, 380, 240, .2, 'triangle'); break;
      case 'beep': T(.16, 880, 880, .22, 'square'); break;
      case 'kick': N(.08, 2400, 500, .6); T(.16, 330, 120, .7, 'triangle'); break;
      case 'parry': T(.4, 1900, 900, .3, 'triangle'); T(.3, 2500, 1300, .2, 'square'); N(.1, 7000, 3000, .3, 'highpass'); break;
      case 'crash': T(.35, 130, 30, 1); N(.35, 2500, 90, .9); break;
      case 'turbo': N(.45, 500, 4200, .42, 'bandpass'); T(.4, 130, 620, .22, 'sawtooth'); break;
      case 'chispa': T(.12, 700 + pw * 260, 1100 + pw * 400, .12, 'square'); N(.1, 5000, 7000, .14, 'highpass'); break;
      case 'caja': T(.06, 900, 1300, .2, 'square'); N(.16, 7000, 2400, .4, 'highpass'); this.tone(t + .06, .16, 1320, 1330, .16, 'square'); break;
      case 'rulo': T(.035, 640 + (pw || 0) * 60, 660 + (pw || 0) * 60, .09, 'square'); break;
      case 'choque': N(.12, 1500, 200, .5); T(.13, 170, 70, .5, 'square'); break;
      case 'trompo': T(.6, 900, 180, .22, 'sawtooth'); N(.5, 2600, 700, .3, 'bandpass'); break;
      case 'corte': T(1, 420, 32, .5, 'sawtooth'); N(.25, 6000, 400, .4, 'highpass'); break;
      case 'multa': N(.07, 8000, 5000, .8, 'highpass'); this.noise(t + .1, .12, 6000, 1500, .5, 'highpass'); this.tone(t + .16, .3, 420, 200, .2, 'square'); break;
      case 'bocina': { const f = [430, 350, 392, 196, 262, 330][pw || 0]; T(.3, f, f, .16, 'square'); this.tone(t, .3, f * 1.26, f * 1.26, .13, 'square'); if (pw === 0) this.tone(t + .32, .2, f, f, .15, 'square'); } break;
      case 'cumbia': { const n = [0, 3, 7, 5, 3, 0, -2, 0, 7, 7, 5, 3, 5, 3, 0], d = .17; n.forEach((s, i) => { const f = 440 * Math.pow(2, s / 12), z = 440 * Math.pow(2, (i ? n[i - 1] : s) / 12), o = x.createOscillator(), a = x.createGain(), l = x.createBiquadFilter(), w = t + i * d; o.type = 'sawtooth'; o.frequency.setValueAtTime(z, w); o.frequency.exponentialRampToValueAtTime(f, w + .05); l.type = 'lowpass'; l.frequency.value = 3200; a.gain.setValueAtTime(.001, w); a.gain.linearRampToValueAtTime(.15, w + .012); a.gain.exponentialRampToValueAtTime(.001, w + d * 1.25); o.connect(l); l.connect(a); a.connect(this.out); o.start(w); o.stop(w + d * 1.3); if (i % 4 === 0) this.tone(w, .16, 120, 55, .55); this.noise(w, i % 2 ? .035 : .09, 5200, 3600, .16, 'bandpass'); }); break; }
      case 'grua': T(.5, 300, 700, .14, 'triangle'); this.tone(t + .5, .5, 700, 300, .12, 'triangle'); break;
      case 'tiro': N(.07 + pw * .05, 5200, 500, .4 + pw * .16); T(.09 + pw * .05, 560 - pw * 170, 90, .34 + pw * .12, 'square'); break;
      case 'pega': N(.05 + pw * .03, 3200, 700, .22 + pw * .1, 'bandpass'); break;
      case 'reb': T(.05, 900 + (pw || 0) * 130, 1350 + (pw || 0) * 130, .13, 'triangle'); break;
      case 'dano': N(.09 + pw * .05, 2600, 300, .5 + pw * .15); T(.12 + pw * .06, 240, 70, .5 + pw * .2); break;
      case 'escudo': T(.22, 420, 980, .2, 'triangle'); N(.16, 1800, 5200, .16, 'bandpass'); break;
      case 'hielo': T(.4, 2400, 1100, .14, 'triangle'); this.tone(t + .05, .35, 3100, 1500, .09, 'triangle'); N(.3, 9000, 4000, .16, 'highpass'); break;
      case 'borde': T(.28, 180, 60, .5, 'sawtooth'); N(.24, 6000, 900, .5, 'highpass'); break;
      case 'cargado': N(.03, 4000, 2500, .3, 'highpass'); this.noise(t + .07, .04, 5000, 2000, .35, 'highpass'); break;
      case 'carta': for (let i = 0; i < 5; i++) this.noise(t + i * .055, .05, 2200 + i * 300, 5200, .2, 'bandpass'); break;
      case 'torre': N(.17, 900, 110, .7); T(.2, 210, 60, .6, 'triangle'); break;
      case 'aviso': T(.07, 620, 640, .07, 'square'); break;
      case 'peloteo': T(.09, 400 + (pw || 0) * 140, 190, .45, 'triangle'); N(.04, 2600, 900, .22, 'bandpass'); break;
      case 'gol': N(.26, 3800, 900, .3, 'bandpass'); T(.2, 520, 250, .16, 'square'); break;
      case 'golmio': T(.38, 330, 105, .36, 'sawtooth'); N(.3, 2600, 280, .5); break;
      case 'naipe': this.noise(t + (pw || 0) * .15, .07, 2600, 6000, .32, 'bandpass'); this.tone(t + (pw || 0) * .15 + .05, .05, 300, 180, .16, 'triangle'); break;
      case 'naipes': for (let i = 0; i < 9; i++) this.noise(t + i * .05, .045, 2000 + (i % 3) * 500, 5400, .22, 'bandpass'); break;
      case 'toc': for (const d of [0, .13]) { this.tone(t + d, .07, 190, 120, .5, 'triangle'); this.noise(t + d, .04, 900, 300, .3); } break;
      case 'pone': N(.08, 700, 200, .5); T(.1, 160, 80, .5); this.tone(t + .09, .07, 520, 540, .1, 'square'); break;
      case 'sube': for (let i = 0; i < Math.min(5, pw || 2); i++) this.tone(t + i * .07, .1, 360 + i * 110, 380 + i * 115, .17, 'square'); N(.09, 900, 200, .5); break;
      case 'puertas': for (let i = 0; i < 6; i++) this.noise(t + i * .05, .05, 1100, 300, .35); T(.2, 140, 70, .5); break;
      case 'redoble': for (let i = 0; i < 17; i++) this.noise(t + i * .046, .05, 2100, 900, .07 + i * .016, 'bandpass'); T(.8, 90, 150, .2, 'triangle'); break;
      case 'resorte': { const o = x.createOscillator(), a = x.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(180, t); for (let i = 0; i < 12; i++) o.frequency.linearRampToValueAtTime(i % 2 ? 260 - i * 6 : 520 - i * 22, t + .04 + i * .045); a.gain.setValueAtTime(.3, t); a.gain.exponentialRampToValueAtTime(.001, t + .6); o.connect(a); a.connect(this.out); o.start(t); o.stop(t + .62); break; }
      case 'zafa': T(.12, 520, 700, .2, 'triangle'); this.tone(t + .1, .12, 660, 880, .2, 'triangle'); this.tone(t + .2, .24, 880, 1180, .2, 'triangle'); break;
      case 'ui': T(.06, 520, 700, .12, 'square'); break;
      case 'ok': T(.08, 520, 540, .13, 'square'); this.tone(t + .08, .14, 780, 800, .13, 'square'); break;
      case 'bad': T(.2, 220, 120, .16, 'square'); break;
      /* A LOS FIERROS */
      case 'metra': N(.05, 4200, 700, pw ? .3 : .16, 'bandpass'); T(.05, 210, 80, pw ? .3 : .14, 'square'); break;
      case 'misil': N(.5, 900, 3600, .34, 'bandpass'); T(.22, 260, 720, .12, 'sawtooth'); break;
      case 'boom': { const g = .55 + (pw || 0) * .22; T(.3 + (pw || 0) * .16, 150 - (pw || 0) * 25, 28, g); N(.28 + (pw || 0) * .2, 3200, 70, g); if (pw > 1) this.noise(t + .08, .7, 700, 50, .5); break; }
      case 'fuego': N(.7, 500, 2400, .4, 'bandpass'); N(.5, 300, 90, .4); break;
      case 'ficha': T(.05, 1500, 1520, .09, 'square'); this.tone(t + .06, .09, 2000, 2010, .08, 'square'); break;
      case 'trueno': N(.08, 9000, 3000, .8, 'highpass'); this.noise(t + .05, 1.5, 900, 40, .9); T(1.1, 80, 26, .8); break;
      case 'muu': { const o = x.createOscillator(), a = x.createGain(), l = x.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(150, t); o.frequency.linearRampToValueAtTime(205, t + .16); o.frequency.linearRampToValueAtTime(128, t + .75); l.type = 'lowpass'; l.frequency.setValueAtTime(380, t); l.frequency.linearRampToValueAtTime(1000, t + .25); l.frequency.linearRampToValueAtTime(420, t + .75); a.gain.setValueAtTime(.001, t); a.gain.linearRampToValueAtTime(.3, t + .1); a.gain.setValueAtTime(.3, t + .5); a.gain.exponentialRampToValueAtTime(.001, t + .8); o.connect(l); l.connect(a); a.connect(this.out); o.start(t); o.stop(t + .82); break; }
      case 'bell': for (const d of [0, .22]) { this.tone(t + d, .7, 1250, 1240, .3, 'triangle'); this.tone(t + d, .5, 2790, 2780, .12); } break;
    }
  },
  cheer(g) { const x = this.ctx, t = x.currentTime, s = x.createBufferSource(), f = x.createBiquadFilter(), a = x.createGain(); s.buffer = this.nb; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = .7; a.gain.setValueAtTime(.001, t); a.gain.linearRampToValueAtTime(.28 * g, t + .35); a.gain.exponentialRampToValueAtTime(.001, t + 2.4); s.connect(f); f.connect(a); a.connect(this.out); s.start(t); s.stop(t + 2.5); },
  say(txt, pitch) { if (this.muted || !this.voice || !window.speechSynthesis) return; try { const u = new SpeechSynthesisUtterance(txt); const v = speechSynthesis.getVoices(), e = v.find(z => /es-AR/i.test(z.lang)) || v.find(z => /es-(MX|US|419)/i.test(z.lang)) || v.find(z => /^es/i.test(z.lang)); if (!e) return; u.voice = e; u.lang = e.lang; u.pitch = pitch || .5; u.rate = 1.05; u.volume = 1; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (_) { } },
  /* Secuenciador: 32 pasos. Notas en semitonos sobre la tónica; '.' = silencio */
  songs: {
    menu: { bpm: 96, root: 45, k: 'x..x..x.x..x..x.', s: '....x.......x...', h: 'x.xxx.xxx.xxx.xx', b: '0..0..7.0..0..3.5..5..0.7..7..5.', l: '7...c.a.7.5.3...5...a.7.5.3.0...', lt: 'triangle' },
    canchita: { bpm: 138, root: 40, k: 'x...x...x...x.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', b: '0.000.000.0030303.333.335.555.57', l: '0..3..5.7...5.3.0..3..5.a...7...', lt: 'sawtooth' },
    terraza: { bpm: 104, root: 45, k: 'x.......x.......', s: '....x.......x..x', h: 'x.xxx.xxx.xxx.xx', b: '0...7.0.0...7.0.5...c.5.7...2.7.', l: '..c.c.a.c...7.....a.a.7.a...5...', lt: 'square' },
    volar: { bpm: 150, root: 43, k: 'x..x..x.x..x..x.', s: '....x.......x..x', h: 'x.xxx.xxx.xxx.xx', b: '0.0.7.0.3.3.a.3.5.5.c.5.7.7.a.7.', l: '7.a.c...f.c.a.7.5.8.c...a...7...', lt: 'square' },
    c_obelisco: { bpm: 132, root: 45, k: 'x..x..x.x..x..x.', s: '....x.......x...', h: 'x.xxx.xxx.xxx.xx', b: '0..0..7.0..0..8.5..5..0.7..7..7.', l: 'c...e.f.e.c.b...c...8.7.5.7.b...', lt: 'sawtooth' },
    c_colores: { bpm: 118, root: 45, k: 'x...x.x.x...x.x.', s: '..x...x...x...x.', h: 'x.xxx.xxx.xxx.xx', b: '0...0.7.3...3.a.5...5.c.7...7.3.', l: 'c.cfc.a.f.fhf.c.c.caf.a.c.a.7...', lt: 'square' },
    c_cataratas: { bpm: 144, root: 43, k: 'x..x..x..x..x.x.', s: '...x..x....x..x.', h: 'x.xx.xx.xx.xx.xx', b: '0..4..7..4..7.4.5..9..c..9..7.b.', l: 'g.e.c.e.g...j.g.h.e.c.9.b.e.c...', lt: 'triangle' },
    c_fin: { bpm: 126, root: 40, k: 'x...x...x...x...', s: '....x.......x.x.', h: 'x.x.xxx.x.x.xxx.', b: '0.0.7.0.3.3.a.3.8.8.3.8.a.a.5.a.', l: 'c...f.e.c...a...8...c.a.7...a...', lt: 'sawtooth' },
    c_palermo: { bpm: 140, root: 43, k: 'x...x...x...x...', s: '....x.......x...', h: '..x.x.x...x.x.xx', b: '0.0.7.4.9.9.4.9.5.5.c.5.7.7.b.7.', l: 'g...e.g.j...g.e.h...e.c.b.c.e...', lt: 'square' },
    c_boca: { bpm: 124, root: 45, k: 'x.....x.x.....x.', s: '....x...x...x...', h: 'x...x...x...x.x.', b: '0..0..0.8..8..8.5..5..5.7..7..b.', l: 'c.f.e.f.c...7...8.c.b.c.8...7...', lt: 'sawtooth' },
    c_mardel: { bpm: 156, root: 40, k: 'x...x.x.x...x.x.', s: '....x..x....x...', h: 'x.x.x.x.x.x.x.x.', b: '0.0.c.0.0.0.c.0.5.5.h.5.7.7.j.a.', l: 'c.c.e.g.e.c.a.c.h.g.e.c.b...g...', lt: 'triangle' },
    c_bariloche: { bpm: 134, root: 41, k: 'x...x...x...x...', s: '..x...x...x...x.', h: 'x...x...x...x...', b: '0...7...5...c...7...2...0...7...', l: 'g.e.g.j.i.h.e...f.h.b.e.c...g...', lt: 'square' },
    tiros: { bpm: 122, root: 40, k: 'x...x...x..x..x.', s: '....x.......x..x', h: '..x...x...x...xx', b: '0.0...0.3...0.5.0.0...0.7...6.5.', l: '....c...a.7.........f...e.c.a...', lt: 'square' },
    verso: { bpm: 92, root: 45, k: 'x.....x...x.....', s: '....x.......x..x', h: 'x..xx..xx..xx..x', b: '0...7...3...a...5...c...7...2.7.', l: '....c...f.e.c.......8...b.8.7...', lt: 'triangle' },
    calesita: { bpm: 136, root: 43, k: 'x.......x.......', s: '....x.......x...', h: '..x...x...x...x.', b: '0...7...0...4...5...c...7...2...', l: 'c.g.j.g.h.e.c.e.c.f.h.f.g.e.b.7.', lt: 'triangle' },
    fierros: { bpm: 152, root: 40, k: 'x..xx...x..xx.x.', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.x.', b: '0.00.0.3.0.5.0.60.00.0.3.0.a.7.5', l: 'c...c.f.e.c.....c...f.h.i.h.f.e.', lt: 'sawtooth' },
    fierros2: { bpm: 144, root: 38, k: 'x...x..xx...x..x', s: '....x..x....x...', h: 'xxx.xxx.xxx.xxx.', b: '0.0.0.7.0.0.0.a.3.3.3.a.5.5.6.7.', l: '7.a.c...a.7.5...3.5.7...a.7.6.5.', lt: 'square' },
    subte: { bpm: 126, root: 41, k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.', b: '0.0.0.3.0.0.0.5.0.0.0.3.7.5.3.2.', l: 'c.....a.....7...5.....7.....3...', lt: 'square' }
  },
  /* motores: uno por cada jugador que se ve en esta PC. L: [{ v: velocidad 0–1, d: derrapa, o: afuera, b: turbo }] */
  mot: [], motT: 0,
  motor(L) {
    const x = this.ctx; if (!x) return; this.motT = performance.now(); while (this.mot.length < Math.min(2, L.length)) { const o = x.createOscillator(), o2 = x.createOscillator(), f = x.createBiquadFilter(), g = x.createGain(), n = x.createBufferSource(), nf = x.createBiquadFilter(), ng = x.createGain(); o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 700; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g); g.connect(this.out); n.buffer = this.nb; n.loop = true; nf.type = 'bandpass'; nf.frequency.value = 1500; nf.Q.value = 1.4; ng.gain.value = 0; n.connect(nf); nf.connect(ng); ng.connect(this.out); o.start(); o2.start(); n.start(); this.mot.push({ o, o2, f, g, nf, ng }); }
    this.mot.forEach((m, i) => { const q = L[i], t = x.currentTime; if (!q) { m.g.gain.setTargetAtTime(0, t, .05); m.ng.gain.setTargetAtTime(0, t, .05); return; } const c = Math.min(3, Math.floor(q.v * 3.6)), r = q.v * 3.6 - c, h = 46 + (c ? 26 : 0) + (.25 + r * .75) * (62 + c * 7) + (q.b ? 26 : 0); m.o.frequency.setTargetAtTime(h, t, .04); m.o2.frequency.setTargetAtTime(h / 2, t, .04); m.f.frequency.setTargetAtTime(420 + q.v * 900 + (q.b ? 700 : 0), t, .06); m.g.gain.setTargetAtTime((.05 + q.v * .035) / Math.sqrt(L.length), t, .06); m.nf.frequency.setTargetAtTime(q.d ? 1700 : 520, t, .05); m.ng.gain.setTargetAtTime((q.d ? .1 : q.o ? .16 * q.v : .02 * q.v), t, .05); });
  },
  music(n) { if (this.song === n) return; this.song = n; this.stp = 0; this.nt = 0; },
  tick() {
    const x = this.ctx; if (this.mot.length && performance.now() - this.motT > 160) for (const m of this.mot) { m.g.gain.setTargetAtTime(0, x.currentTime, .04); m.ng.gain.setTargetAtTime(0, x.currentTime, .04); }
    if (!x || !this.song || !this.mus || this.muted || document.hidden) { this.nt = 0; return; }
    const S = this.songs[this.song], sp = 60 / S.bpm / 4; if (!this.nt || this.nt < x.currentTime) this.nt = x.currentTime + .05;
    while (this.nt < x.currentTime + .2) {
      const t = this.nt, i = this.stp % 16, j = this.stp % 32, m = this.mg, f = n => 440 * Math.pow(2, (S.root + n - 69) / 12), v = ch => parseInt(ch, 20);
      if (S.k[i] === 'x') this.tone(t, .16, 150, 42, .9, 'sine', m); if (S.s[i] === 'x') { this.noise(t, .14, 3500, 900, .5, 'bandpass', m); this.tone(t, .08, 220, 120, .3, 'triangle', m); } if (S.h[i] === 'x') this.noise(t, .04, 8000, 6000, i % 4 ? .16 : .28, 'highpass', m);
      if (S.b[j] !== '.') this.tone(t, sp * 1.7, f(v(S.b[j]) - 12 + 12), f(v(S.b[j])), .55, 'triangle', m);
      if (S.l[j] !== '.' && ((this.stp / 32 | 0) % 2 || this.song === 'menu')) this.tone(t, sp * 2.4, f(v(S.l[j]) + 24), f(v(S.l[j]) + 24), .13, S.lt, m);
      this.nt += sp; this.stp++;
    }
  }
};
