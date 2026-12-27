/* ===== CONTROLES DE A TRAICIÓN =====
   Moverse, usar, dormir, avisar y sabotear; el minijuego abierto; y la votación. Con mouse, teclado o joystick.
   El minijuego corre acá, un paso por cuadro, y al motor solo le llega "ya la hice". */
Dev.traicion = function (d, i, s) {
  const K = Traicion.K, T = Traicion, V = VTraicion, G = Pad.list(), p = s.p[i], h = {}, wifi = V.ta && p.op && V.ta.m === 'wifi'; let dg = null;
  for (const k of d ? [d] : this.ids) {
    const m = (this.cur[k] || 0) & ~(this.mask[k] || 0), pad = k[0] === 'g', q = pad && G[+k[1]], k0 = k === 'k0', has = b => (m & b) !== 0, te = (...L) => k0 && L.some(c => this.on.has(c)); if (!m && !q && !k0) continue;
    const a = this.palanca(m, q); if (a) { if (a[0] > .38) h.r = 1; if (a[0] < -.38) h.l = 1; if (a[1] > .38) h.u = 1; if (a[1] < -.38) h.d = 1; }
    if ((has(B.LK) && !(k === 'k1' && wifi)) || te('Space', 'KeyE')) h.a = 1; if (pad ? has(B.LP) : has(B.TG)) h.q = 1; if (pad ? has(B.HP) : te('KeyR')) h.re = 1; if (pad ? has(B.HK) : te('KeyX')) h.x = 1; if (pad ? has(B.SU) : te('KeyM', 'Tab')) h.m = 1; if (pad ? has(B.TH) : te('Digit1')) h.s1 = 1; if (pad ? has(B.SP) : te('Digit2')) h.s2 = 1; if (pad ? has(B.BL) : te('Digit3')) h.s3 = 1;
    if (k0) for (let n = 0; n < 10; n++) if (this.on.has('Digit' + n) || this.on.has('Numpad' + n)) { h['n' + n] = 1; if (!V.ph['n' + n]) dg = n; }
  }
  const e = k => h[k] && !V.ph[k], b = Ptr.b | Ptr.tap, tap = Ptr.tap & 1; Ptr.tap = 0; let r = 0; const sig = () => { V.ph = h; return r; };

  if (s.ph === 'juego') {
    V.men = []; if (p.op) {
      V.mapa = false; V.pul = null; const sa = p.op > 50, key = `${s.mn}-${p.op}-${p.ca}-${s.sb}`, mi = sa ? s.sb && T.SAB[s.sb].a[p.op - 51] : T.TAREAS[p.tk[p.op - 1]]; if (!mi) return sig(); if (!V.ta || V.tk !== key) { V.ta = Tareas.nueva(mi.m); V.tk = key; V.sol = 0; V.cie = 0; V.li = 0; }
      if (!h.a && !(b & 1)) V.sol = 1; if (V.li) { V.li++; if (V.li % 8 < 4) r |= K.OK; return sig(); } if (e('x') || (tap && V.sol && Tareas.fuera(Ptr.x, Ptr.y))) V.cie = 1; if (V.cie) { if (V.cie++ % 8 < 4) r |= K.X; return sig(); }
      const I = { x: Ptr.x - 640, y: Ptr.y - Tareas.CY, b: V.sol && (b & 1) !== 0, tap: V.sol && !!tap, u: e('u'), d: e('d'), l: e('l'), r: e('r'), hu: h.u, hd: h.d, hl: h.l, hr: h.r, ok: V.sol && e('a'), hok: V.sol && h.a, dg }; if (Tareas.juega(V.ta, I)) V.li = 1; return sig();
    }
    V.ta = null; V.tk = ''; if (e('m')) { V.mapa = !V.mapa; Snd.play('ui'); } if (h.u) r |= K.U; if (h.d) r |= K.D; if (h.l) r |= K.L; if (h.r) r |= K.R; if (h.a) r |= K.US; if (h.q) r |= K.KI; if (h.re) r |= K.RE; const z = h.s1 ? 1 : h.s2 ? 2 : h.s3 ? 3 : 0; r |= z << K.S;
    if (tap) { const a = V.at(Ptr.x, Ptr.y, s), n = a && ({ us: K.US, re: K.RE, ki: K.KI }[a] || (a[0] === 's' ? +a[1] << K.S : 0)); if (a === 'map') { V.mapa = !V.mapa; Snd.play('ui'); } else if (n) V.pul = { v: n, n: 4 }; } if (V.pul) { r |= V.pul.v; if (!--V.pul.n) V.pul = null; } return sig();
  }
  V.ta = null; V.pul = null; if (s.ph !== 'charla' || p.out) { V.men = []; return sig(); }

  /* la votación: sel es a quién (0 a n-1) o uno de los tres botones de abajo (n a n+2) */
  const n = s.n, vale = j => j >= 0 && (j < n ? !s.p[j].out && j !== i : j < n + 3), di = (a, t) => { if (V.men.length < 3) V.men.push({ v: K.M | a << 4 | t, n: 8 }); }, voto = j => { if (p.vo || s.pt <= 90) return; if (V.cf !== j) { V.cf = j; Snd.play('ui'); return; } V.cf = -1; di(T.VOTO, j === n + 2 ? T.NADIE : j + 1); }, mu = j => { if (j !== V.sel) { V.sel = j; V.cf = -1; Snd.play('ui'); } };
  const dx = e('r') ? 1 : e('l') ? -1 : 0, dy = e('d') ? 1 : e('u') ? -1 : 0; if (dx || dy) {
    let j = V.sel; if (j < 0) { for (j = 0; !vale(j); j++); } else if (j >= n) { if (dx) j = n + (j - n + dx + 3) % 3; else if (dy < 0) { const c = j === n + 2 ? 1 : 0; let k = -1; for (let q = n - 1; q >= 0 && k < 0; q--) if (vale(q) && q % 2 === c) k = q; for (let q = n - 1; q >= 0 && k < 0; q--) if (vale(q)) k = q; if (k >= 0) j = k; } }
    else if (dx) { const k = j ^ 1; if (vale(k) && k < n) j = k; } else { let k = j + dy * 2; while (k >= 0 && k < n && !vale(k)) k += dy * 2; if (k >= n) j = j % 2 ? n + 2 : n; else if (k >= 0) j = k; } mu(j);
  }
  const usa = j => { if (j === n) di(T.DONDE, 0); else if (j === n + 1) di(T.COART, 0); else voto(j); }; if (vale(V.sel)) { if (e('a')) usa(V.sel); if (V.sel < n) { if (e('q')) di(T.SOSP, V.sel + 1); if (e('re')) di(T.BANCO, V.sel + 1); } }
  if (tap) { const a = V.at(Ptr.x, Ptr.y, s); if (a) { const k = +a[1]; if (a[0] === 'j') { if (vale(k)) mu(k); } else if (a[0] === 'p') { mu(n + k); usa(n + k); } else if (k === 0) { V.cf = V.sel; voto(V.sel); } else di(k === 1 ? T.SOSP : T.BANCO, V.sel + 1); } }
  const q = V.men[0]; if (q) { if (q.n > 4) r = q.v; if (!--q.n) V.men.shift(); } return sig();
};
