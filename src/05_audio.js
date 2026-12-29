/* ===== SONIDO: todo sintetizado, sin archivos ===== */
const Snd = {
  /* V: volumen de cada cosa, de 0 a 1. Cada una tiene su canal: mg música, out efectos, vg voces y relator */
  ctx: null, V: { mus: 1, fx: 1, voz: 1 }, mus: true, voice: true, song: null,
  vol(k, v) { this.V[k] = v; if (k === 'mus') this.mus = v > 0; if (!this.ctx) return; if (k === 'mus') this.baja(false); else (k === 'fx' ? this.out : this.vg).gain.setTargetAtTime(v * v, this.ctx.currentTime, .03); },
  init() { if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const x = this.ctx = new A(); const cp = x.createDynamicsCompressor(), V = this.V, canal = g => { const a = x.createGain(); a.gain.value = g; a.connect(cp); return a; }; this.master = x.createGain(); this.master.gain.value = this.muted ? 0 : .8; cp.connect(this.master); this.master.connect(x.destination); this.out = canal(V.fx * V.fx); this.vg = canal(V.voz * V.voz); this.mg = canal(this.MV * V.mus * V.mus); const b = this.nb = x.createBuffer(1, x.sampleRate, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; setInterval(() => this.tick(), 60); },
  mute(v) { this.muted = v; if (this.master) this.master.gain.value = v ? 0 : .8; if (v) Voz.calla(); },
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
      case 'agua': N(.13, 2600, 900, .28 * (pw || 1), 'bandpass'); T(.09, 620, 240, .1 * (pw || 1), 'sine'); break;
      case 'silbo': { const v = .2 * (pw === undefined ? 1 : pw); T(.16, 1250, 1900, v, 'sine'); this.tone(t + .2, .3, 1900, 1180, v, 'sine'); break; }
      case 'whistle': T(1, 1700, 380, .22, 'sine'); break;
      case 'moon': T(.5, 500, 60, .7, 'triangle'); N(.3, 900, 100, .6); break;
      case 'dj': T(.14, 330, 760, .12, 'triangle'); N(.1, 1500, 3500, .08, 'bandpass'); break;
      case 'blast': T(1.1, 240, 24, 1, 'sawtooth'); N(1, 7000, 80, 1); T(.5, 1500, 180, .3, 'square'); this.cheer(1); break;
      case 'brk': T(.5, 1800, 160, .35, 'square'); N(.4, 7000, 500, .6, 'highpass'); break;
      case 'pick': T(.07, 620, 640, .16, 'square'); this.tone(t + .07, .07, 820, 840, .16, 'square'); this.tone(t + .14, .16, 1240, 1250, .16, 'square'); break;
      case 'ledge': T(.08, 380, 240, .2, 'triangle'); break;
      case 'beep': T(.16, 880, 880, .22, 'square'); break;
      case 'tic': T(.03, 900 + (pw || 0) * 700, 700, .13, 'square'); break;
      case 'kick': N(.08, 2400, 500, .6); T(.16, 330, 120, .7, 'triangle'); break;
      case 'parry': T(.4, 1900, 900, .3, 'triangle'); T(.3, 2500, 1300, .2, 'square'); N(.1, 7000, 3000, .3, 'highpass'); break;
      case 'crash': T(.35, 130, 30, 1); N(.35, 2500, 90, .9); break;
      case 'turbo': N(.45, 500, 4200, .42, 'bandpass'); T(.4, 130, 620, .22, 'sawtooth'); break;
      case 'chispa': pw = pw || 0; T(.12, 700 + pw * 260, 1100 + pw * 400, .12, 'square'); N(.1, 5000, 7000, .14, 'highpass'); break;
      case 'caja': T(.06, 900, 1300, .2, 'square'); N(.16, 7000, 2400, .4, 'highpass'); this.tone(t + .06, .16, 1320, 1330, .16, 'square'); break;
      case 'rulo': T(.035, 640 + (pw || 0) * 60, 660 + (pw || 0) * 60, .09, 'square'); break;
      case 'choque': N(.12, 1500, 200, .5); T(.13, 170, 70, .5, 'square'); break;
      case 'trompo': T(.6, 900, 180, .22, 'sawtooth'); N(.5, 2600, 700, .3, 'bandpass'); break;
      case 'corte': T(1, 420, 32, .5, 'sawtooth'); N(.25, 6000, 400, .4, 'highpass'); break;
      case 'multa': N(.07, 8000, 5000, .8, 'highpass'); this.noise(t + .1, .12, 6000, 1500, .5, 'highpass'); this.tone(t + .16, .3, 420, 200, .2, 'square'); break;
      case 'bocina': { const f = [430, 350, 392, 196, 262, 330][pw || 0]; T(.3, f, f, .16, 'square'); this.tone(t, .3, f * 1.26, f * 1.26, .13, 'square'); if (pw === 0) this.tone(t + .32, .2, f, f, .15, 'square'); } break;
      case 'cumbia': { const n = [0, 3, 7, 5, 3, 0, -2, 0, 7, 7, 5, 3, 5, 3, 0], d = .17; n.forEach((s, i) => { const f = 440 * Math.pow(2, s / 12), z = 440 * Math.pow(2, (i ? n[i - 1] : s) / 12), o = x.createOscillator(), a = x.createGain(), l = x.createBiquadFilter(), w = t + i * d; o.type = 'sawtooth'; o.frequency.setValueAtTime(z, w); o.frequency.exponentialRampToValueAtTime(f, w + .05); l.type = 'lowpass'; l.frequency.value = 3200; a.gain.setValueAtTime(.001, w); a.gain.linearRampToValueAtTime(.15, w + .012); a.gain.exponentialRampToValueAtTime(.001, w + d * 1.25); o.connect(l); l.connect(a); a.connect(this.out); o.start(w); o.stop(w + d * 1.3); if (i % 4 === 0) this.tone(w, .16, 120, 55, .55); this.noise(w, i % 2 ? .035 : .09, 5200, 3600, .16, 'bandpass'); }); break; }
      case 'grua': T(.5, 300, 700, .14, 'triangle'); this.tone(t + .5, .5, 700, 300, .12, 'triangle'); break;
      case 'tiro': pw = pw || 0; N(.07 + pw * .05, 5200, 500, .4 + pw * .16); T(.09 + pw * .05, 560 - pw * 170, 90, .34 + pw * .12, 'square'); break;
      case 'pega': pw = pw || 0; N(.05 + pw * .03, 3200, 700, .22 + pw * .1, 'bandpass'); break;
      case 'reb': T(.05, 900 + (pw || 0) * 130, 1350 + (pw || 0) * 130, .13, 'triangle'); break;
      case 'dano': pw = pw || 0; N(.09 + pw * .05, 2600, 300, .5 + pw * .15); T(.12 + pw * .06, 240, 70, .5 + pw * .2); break;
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
      /* vóley y fútbol callejero */
      case 'salto': T(.12, 240, 480, .1, 'triangle'); break;
      case 'silbato': for (const [a, d] of [[0, .13], [.18, .34]]) { const o = x.createOscillator(), l = x.createOscillator(), lg = x.createGain(), g = x.createGain(); o.frequency.value = 2750; l.frequency.value = 38; lg.gain.value = 130; l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(.001, t + a); g.gain.linearRampToValueAtTime(.12, t + a + .015); g.gain.setValueAtTime(.12, t + a + d - .03); g.gain.exponentialRampToValueAtTime(.001, t + a + d); o.connect(g); g.connect(this.out); o.start(t + a); l.start(t + a); o.stop(t + a + d + .02); l.stop(t + a + d + .02); } break;
      case 'vgolpe': T(.1, 330, 170, .6, 'triangle'); N(.05, 2400, 900, .34, 'bandpass'); break;
      case 'varma': T(.07, 520, 400, .3, 'triangle'); N(.03, 3800, 2600, .16, 'bandpass'); break;
      case 'vremate': N(.11, 5200, 700, .8, 'bandpass'); T(.2, 300, 60, .9); T(.05, 1100, 400, .25, 'square'); break;
      case 'vred': for (let i = 0; i < 4; i++) this.noise(t + i * .035, .06, 2600 - i * 300, 900, .22, 'bandpass'); break;
      case 'vpica': T(.13, 210, 80, .55); N(.04, 1200, 400, .24); break;
      case 'raqueta': T(.06 + (pw || 0) * .02, 520 + (pw || 0) * 60, 240, .5 + (pw || 0) * .1, 'triangle'); N(.035 + (pw || 0) * .015, 4200, 1400, .34 + (pw || 0) * .1, 'bandpass'); if (pw > 1) T(.16, 190, 60, .3 + pw * .14); break;
      case 'pique': T(.07, 300, 150, .34, 'triangle'); N(.025, 2200, 900, .16, 'bandpass'); break;
      case 'patada': T(.13, 260 + (pw || 0) * 30, 85, .55 + (pw || 0) * .15, 'triangle'); N(.05 + (pw || 0) * .02, 2600, 600, .3 + (pw || 0) * .14, 'bandpass'); break;
      case 'supertiro': T(.5, 900, 90, .5, 'sawtooth'); N(.55, 700, 5200, .5, 'bandpass'); T(.4, 90, 34, 1); break;
      case 'cano': T(.1, 420, 900, .24, 'square'); this.tone(t + .1, .22, 900, 1500, .2, 'square'); N(.12, 1600, 4200, .24, 'bandpass'); break;
      case 'palo': T(.8, 620, 600, .5, 'triangle'); T(.5, 1490, 1470, .22); N(.05, 5000, 2000, .5, 'bandpass'); break;
      case 'atrapa': N(.09, 1500, 400, .55, 'bandpass'); T(.09, 200, 90, .5, 'triangle'); break;
      case 'red': for (let i = 0; i < 7; i++) this.noise(t + i * .03, .07, 3600 - i * 320, 1500, .2, 'bandpass'); T(.2, 150, 60, .4); break;
      case 'gritogol': for (let i = 0; i < 7; i++) Voz.sil(t + Math.random() * .12, 1.5 + Math.random() * .5, 150 + i * 26, 170 + i * 28, 'o', 'o', .075, { k: .86 + i * .05, n: .2 }); break;
      case 'fanfarria': [0, 4, 7, 12, 7, 12].forEach((n, i) => { const f = 392 * Math.pow(2, n / 12), w = t + [0, .11, .22, .33, .5, .61][i]; for (const r of [1, 1.006, 2]) this.tone(w, i > 4 ? .7 : .13, f * r, f * r, r > 1.5 ? .05 : .12, 'sawtooth'); }); break;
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
  /* motores: uno por cada jugador que se ve en esta PC. L: [{ v: velocidad 0–1, d: derrapa, o: afuera, b: turbo }] */
  mot: [], motT: 0,
  motor(L) {
    const x = this.ctx; if (!x) return; this.motT = performance.now(); while (this.mot.length < Math.min(2, L.length)) { const o = x.createOscillator(), o2 = x.createOscillator(), f = x.createBiquadFilter(), g = x.createGain(), n = x.createBufferSource(), nf = x.createBiquadFilter(), ng = x.createGain(); o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 700; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g); g.connect(this.out); n.buffer = this.nb; n.loop = true; nf.type = 'bandpass'; nf.frequency.value = 1500; nf.Q.value = 1.4; ng.gain.value = 0; n.connect(nf); nf.connect(ng); ng.connect(this.out); o.start(); o2.start(); n.start(); this.mot.push({ o, o2, f, g, nf, ng }); }
    this.mot.forEach((m, i) => { const q = L[i], t = x.currentTime; if (!q) { m.g.gain.setTargetAtTime(0, t, .05); m.ng.gain.setTargetAtTime(0, t, .05); return; } const c = Math.min(3, Math.floor(q.v * 3.6)), r = q.v * 3.6 - c, h = 46 + (c ? 26 : 0) + (.25 + r * .75) * (62 + c * 7) + (q.b ? 26 : 0); m.o.frequency.setTargetAtTime(h, t, .04); m.o2.frequency.setTargetAtTime(h / 2, t, .04); m.f.frequency.setTargetAtTime(420 + q.v * 900 + (q.b ? 700 : 0), t, .06); m.g.gain.setTargetAtTime((.05 + q.v * .035) / Math.sqrt(L.length), t, .06); m.nf.frequency.setTargetAtTime(q.d ? 1700 : 520, t, .05); m.ng.gain.setTargetAtTime((q.d ? .1 : q.o ? .16 * q.v : .02 * q.v), t, .05); });
  }
};
