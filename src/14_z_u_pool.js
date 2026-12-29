/* ===== AL POOL: MOTOR (determinista) =====
   Lisas y rayadas: cada equipo mete las siete suyas y después la negra. Bolas: 0 blanca · 1 a 7 lisas · 8 negra · 9 a 15 rayadas.
   La mesa mide 100 x 50, con el cero en el medio. Entre varios, los de cada equipo se turnan. */
const Pool = (() => {
  const { cx, cz, len, lee, gira, carga, choque, dist2, rnd, emit, huella, ang, A, K } = Bola, CN = ['El Billar', 'La Esquina', 'El Sótano', 'La Quinta'], LI = [1, 2, 3], X = 50, Z = 25, R = 1.35, VM = 3.6, TT = 60 * 35, TP = 60 * 540;
  /* cada mesa: cuánto corre el paño, cuánto devuelve la banda y qué tan grandes son las troneras */
  const ME = [{ fr: .9925, ro: .0035, re: .8, tr: 2.9 }, { fr: .9895, ro: .005, re: .72, tr: 3.3 }, { fr: .9945, ro: .0025, re: .9, tr: 2.7 }, { fr: .9915, ro: .004, re: .78, tr: 3.7 }], TR = [[-X, -Z], [0, -Z - .9], [X, -Z], [-X, Z], [0, Z + .9], [X, Z]];
  const tipo = n => n === 0 || n === 8 ? -1 : n < 8 ? 0 : 1;

  /* op: li partidas · cn mesa · sd semilla · tr practicar · dm demo · tp cuadros que dura como mucho cada partida */
  function make(F, te, rot, op) {
    op = op || {}; const n = F.length, c = [0, 0], s = { f: 0, t: 0, ph: 'intro', n, nt: 2, to: op.li || 1, cn: op.cn | 0, tp: op.tp || TP, tr: op.tr ? 1 : 0, dm: op.dm ? 1 : 0, rg: (op.sd | 0) ^ 0x7c3b1d5, w: -1, win: [0, 0], b: [], gr: -1, tu: -1, te: 0, sq: 0, or: [0, 0], ab: 1, mn: 0, re: 0, pr: -1, ca: [], gn: -1, mt: '', p: [], ev: [] };
    for (let i = 0; i < n; i++) s.p.push({ i, te: te[i], o: c[te[i]]++, an: 0, hl: 0, pw: 0, ca: 0, dir: 1, ok: 1, ef: 0, ue: 0, me: 0 }); s.m = c; s.sq = rnd(s, 2); arma(s); if (s.dm) { s.ph = 'corre'; s.t = 0; const b = s.b[0]; s.p[s.tu].an = 0; b.vx = 3; b.vz = .02; b.mv = 1; } return s;
  }
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => Object.assign({}, p)); c.b = s.b.map(b => Object.assign({}, b)); c.win = s.win.slice(); c.or = s.or.slice(); c.ca = s.ca.slice(); c.ev = []; return c; };
  const hash = s => { const h = huella(); for (const v of [s.f, s.t, s.rg, s.w, s.gr, s.tu, s.te, s.ab, s.mn, s.re, s.pr, s.win[0], s.win[1], s.or[0], s.or[1], s.ca.length]) h.a(v); h.s(s.ph); for (const p of s.p) { h.a(p.an); h.a(p.pw); h.a(p.ca); h.a(p.ef); } for (const b of s.b) { h.a(b.on); h.d(b.x); h.d(b.z); h.d(b.vx); h.d(b.vz); } return h.fin(); };
  /* el triángulo: la negra en el medio y las de atrás, una de cada una */
  function arma(s) {
    const L = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15]; for (let i = L.length - 1; i > 0; i--) { const j = rnd(s, i + 1); [L[i], L[j]] = [L[j], L[i]]; } const P = []; let k = 0; for (let f = 0; f < 5; f++) for (let j = 0; j <= f; j++) P.push(f === 2 && j === 1 ? 8 : L[k++]); if (tipo(P[10]) === tipo(P[14])) for (let i = 0; i < 14; i++) if (i !== 4 && i !== 10 && tipo(P[i]) !== tipo(P[14])) { [P[i], P[14]] = [P[14], P[i]]; break; }
    s.b = Array.from({ length: 16 }, (_, n) => ({ n, x: -25, z: 0, vx: 0, vz: 0, on: 1, mv: 0 })); k = 0; for (let f = 0; f < 5; f++) for (let j = 0; j <= f; j++) { const b = s.b[P[k++]]; b.x = 25 + f * (R * 1.75 + .02); b.z = (j - f / 2) * (R * 2 + .03) + (rnd(s, 21) - 10) / 2000; }
    s.gr = -1; s.ab = 1; s.mn = s.av = 0; s.re = 0; s.ca = []; s.te = s.sq; turno(s, 0);
  }
  const quedan = (s, te) => { if (s.gr < 0) return 7; const g = te ? 1 - s.gr : s.gr; let n = 0; for (const b of s.b) if (b.on && tipo(b.n) === g) n++; return n; };
  /* ¿es una bola que ese equipo puede tocar primero? */
  const legal = (s, te, n) => n === 0 ? false : s.gr < 0 ? s.ab === 1 || n !== 8 : quedan(s, te) ? tipo(n) === (te ? 1 - s.gr : s.gr) : n === 8;
  /* le toca al equipo s.te. sigue: 1 si metió y repite el mismo */
  function turno(s, sigue) {
    if (!sigue) { const o = s.or[s.te]++; for (const p of s.p) if (p.te === s.te && p.o === o % s.m[s.te]) s.tu = p.i; } const p = s.p[s.tu], b = s.b[0]; p.ca = p.pw = p.ef = p.hl = p.ue = 0; p.ok = 1; s.pr = -1; s.ca = []; s.t = 0; s.ph = s.mn ? 'mano' : 'apunta'; if (s.mn && !b.on) { b.on = 1; b.x = -25; b.z = 0; b.vx = b.vz = 0; libre(s, b); } apunta(s, p); if (s.f) emit(s, 'poturno', { i: s.tu, n: sigue ? 1 : 0, c: s.mn });
  }
  /* arranca mirando a la que tenga más cerca de las suyas */
  function apunta(s, p) { const b = s.b[0]; let m = 1e9, q = null; for (const o of s.b) if (o.on && legal(s, p.te, o.n)) { const d = (o.x - b.x) * (o.x - b.x) + (o.z - b.z) * (o.z - b.z); if (d < m) { m = d; q = o; } } if (!q) return; const dx = q.x - b.x, dz = q.z - b.z, l = Math.sqrt(m) || 1; let v = -9; for (let a = 0; a < A; a += 16) { const w = (cx(a) * dx + cz(a) * dz) / l; if (w > v) { v = w; p.an = a; } } }
  const tapa = (s, x, z) => { for (const o of s.b) if (o.on && o.n && (o.x - x) * (o.x - x) + (o.z - z) * (o.z - z) < 4.05 * R * R) return true; return false; };
  function libre(s, b) { for (let k = 0; k < 400 && tapa(s, b.x, b.z); k++) { b.x += R * .7; if (b.x > X - R - 1) { b.x = R + 1 - X; b.z += R * 1.5; if (b.z > Z - R - 1) b.z = R + 1 - Z; } } }

  function step(s, I) {
    s.f++; s.t++; s.ev = []; if (['mano', 'apunta', 'corre', 'mira'].includes(s.ph)) s.re++;
    switch (s.ph) {
      case 'intro': if (s.t >= 110) { emit(s, 'popartida', { n: s.win[0] + s.win[1] + 1 }); s.or[s.te]--; turno(s, 0); } break;
      case 'mano': { const p = s.p[s.tu], v = I[p.i] | 0, b = s.b[0]; let ok; if (v & K.ABS) { b.x = Math.max(R + .3 - X, Math.min(X - R - .3, ((v & 63) / 63 * 2 - 1) * X)); b.z = Math.max(R + .3 - Z, Math.min(Z - R - .3, ((v >> 6 & 63) / 63 * 2 - 1) * Z)); ok = v & K.AOK ? 1 : 0; } else { const u = v & K.FI ? .12 : .42; b.x = Math.max(R + .3 - X, Math.min(X - R - .3, b.x + (v & K.R ? u : v & K.L ? -u : 0))); b.z = Math.max(R + .3 - Z, Math.min(Z - R - .3, b.z + (v & K.D ? u : v & K.U ? -u : 0))); ok = v & K.OK ? 1 : 0; } b.mal = tapa(s, b.x, b.z) ? 1 : 0; const pide = ok && !p.ok; p.ok = ok; if (pide && b.mal) emit(s, 'pono', { i: p.i }); if (pide && !b.mal || s.t > TT && !s.tr) { libre(s, b); b.mal = 0; s.ph = 'apunta'; s.t = 0; s.mn = 0; p.ok = 1; apunta(s, p); emit(s, 'popone', { i: p.i, x: b.x, z: b.z }); } break; }
      case 'apunta': {
        const p = s.p[s.tu], e = lee(I[p.i] | 0); if (!p.ca) { const u = e.u - e.d; if (u && u !== p.ue) { const n = Math.max(-2, Math.min(2, p.ef + u)); if (n !== p.ef) { p.ef = n; emit(s, 'poefecto', { i: p.i, n }); } } p.ue = u; } gira(p, e); const c = carga(p, e.ok, 15); if (c === 1) emit(s, 'pocarga', { i: p.i });
        if (c === 2) { tira(s, p); break; } if (!s.tr && !s.dm) { const q = TT - s.t; if (q === 600 || q === 300 || q === 180 || q === 120 || q === 60) emit(s, 'potic', { i: p.i, n: q / 60 }); if (q <= 0) { emit(s, 'potarde', { i: p.i }); falta(s, 'Se le fue el tiempo'); } } break;
      }
      case 'corre': { const k = corre(s); if (!k || s.t > 1500) { for (const b of s.b) b.vx = b.vz = b.mv = 0; s.ph = 'mira'; s.t = 0; } break; }
      case 'mira': if (s.t === 24) juzga(s); break;
      case 'cuenta': if (s.t >= 200) { if (s.win[s.gn] >= s.to && !s.tr) { s.w = s.gn; s.ph = 'end'; s.t = 0; emit(s, 'over', { w: s.w }); } else { s.sq = 1 - s.sq; arma(s); emit(s, 'popartida', { n: s.win[0] + s.win[1] + 1 }); } } break;
      case 'end': if (s.t === 210) emit(s, 'match', { i: s.w }); break;
    } return s;
  }
  function tira(s, p) { const b = s.b[0], q = p.pw / 1000, v = .12 + VM * q * (.3 + .7 * q); b.vx = cx(p.an) * v; b.vz = cz(p.an) * v; b.mv = 1; s.ph = 'corre'; s.t = 0; s.pr = -1; s.ca = []; s.ba = 0; s.ex = cx(p.an); s.ez = cz(p.an); s.ef = p.ef; emit(s, 'potira', { i: p.i, x: b.x, z: b.z, n: p.pw / 10 | 0 }); p.pw = 0; }
  /* un cuadro de bolas rodando. Devuelve cuántas se mueven */
  function corre(s) {
    const M = ME[s.cn], B = s.b; let m = 0; for (const b of B) if (b.on && b.mv) { const v = len(b.vx, b.vz); if (v < M.ro + .004) { b.vx = b.vz = b.mv = 0; continue; } const u = (v - M.ro) / v * M.fr; b.vx *= u; b.vz *= u; if (v * u > m) m = v * u; } if (!m) { let k = 0; for (const b of B) k += b.on && b.mv ? 1 : 0; return k; }
    const ns = Math.ceil(m / .55); let pg = 0, bd = 0, px = 0, pz = 0, bx = 0, bz = 0;
    for (let k = 0; k < ns; k++) {
      for (const b of B) if (b.on && b.mv) {
        b.x += b.vx / ns; b.z += b.vz / ns; const ax = b.x < 0 ? -b.x : b.x, az = b.z < 0 ? -b.z : b.z; if (ax < X - 6 && ax > 5 && az < Z - R || az < Z - 6 && ax < X - R) continue;
        let en = -1, ce = 0; for (let t = 0; t < 6; t++) { const dx = b.x - TR[t][0], dz = b.z - TR[t][1], d = dx * dx + dz * dz, r = t === 1 || t === 4 ? M.tr * .9 : M.tr; if (d < r * r) { en = t; break; } if (d < (r + .8) * (r + .8)) ce = 1; } if (en < 0 && (ax > X + 1 || az > Z + 1)) en = (b.z > 0 ? 3 : 0) + (b.x > X / 2 ? 2 : b.x < -X / 2 ? 0 : 1);
        if (en >= 0) { b.on = b.mv = 0; b.vx = b.vz = 0; b.tn = en; s.ca.push(b.n); emit(s, 'poemboca', { i: s.tu, a: b.n, n: en, x: TR[en][0], z: TR[en][1], c: b.n && s.pr >= 0 && (s.gr < 0 ? b.n !== 8 : legal(s, s.te, b.n)) ? 1 : 0 }); continue; } if (ce) continue;
        let h = 0; if (b.x > X - R && b.vx > 0) { b.x = X - R; h = b.vx; b.vx *= -M.re; b.vz *= .97; } else if (b.x < R - X && b.vx < 0) { b.x = R - X; h = -b.vx; b.vx *= -M.re; b.vz *= .97; } if (b.z > Z - R && b.vz > 0) { b.z = Z - R; h = Math.max(h, b.vz); b.vz *= -M.re; b.vx *= .97; } else if (b.z < R - Z && b.vz < 0) { b.z = R - Z; h = Math.max(h, -b.vz); b.vz *= -M.re; b.vx *= .97; } if (h && s.pr >= 0) s.ba = 1; if (h > bd) { bd = h; bx = b.x; bz = b.z; }
      }
      for (let i = 0; i < 16; i++) { const a = B[i]; if (!a.on) continue; for (let j = i + 1; j < 16; j++) { const b = B[j]; if (!b.on || !a.mv && !b.mv) continue; const v = choque(a, b, R, .97); if (v < 0) continue; if (v > 0) { a.mv = b.mv = 1; if (v > pg) { pg = v; px = (a.x + b.x) / 2; pz = (a.z + b.z) / 2; } } if (!i && s.pr < 0) { s.pr = b.n; if (s.ef) { const e = s.ef * .3 * v; a.vx += s.ex * e; a.vz += s.ez * e; } } } }
    }
    if (pg > .05) emit(s, 'pochoca', { x: px, z: pz, n: Math.min(99, pg * 40 | 0) }); if (bd > .12) emit(s, 'pobanda', { x: bx, z: bz, n: Math.min(99, bd * 40 | 0) }); return 1;
  }
  function falta(s, m) { if (s.n > 1) s.te = 1 - s.te; s.mt = m; s.mn = 1; s.ab = 0; emit(s, 'pofalta', { i: s.tu, m }); fuera8(s); turno(s, 0); }
  const vuelve = (s, n) => { const b = s.b[n]; b.on = 1; b.mv = 0; b.vx = b.vz = 0; b.x = 25; b.z = 0; for (let k = 0; k < 60; k++) { let c = 0; for (const o of s.b) if (o !== b && o.on && (o.x - b.x) * (o.x - b.x) + (o.z - b.z) * (o.z - b.z) < 4.05 * R * R) c = 1; if (!c) break; b.x -= R * .8; } };
  function fuera8(s) { if (!s.b[8].on) vuelve(s, 8); }
  function gana(s, te, m) { s.gn = te; s.win[te]++; s.mt = m; s.ph = 'cuenta'; s.t = 0; emit(s, 'pogana', { a: te, i: s.tu, m }); }
  /* qué pasó en el tiro */
  function juzga(s) {
    const te = s.te, C = s.ca, bl = C.includes(0), oc = C.includes(8), ab = s.ab, an = quedan(s, te) + C.filter(n => s.gr >= 0 && tipo(n) === (te ? 1 - s.gr : s.gr)).length; let f = ''; if (bl) f = 'Se fue la blanca'; else if (s.pr < 0) f = 'No tocó ninguna'; else if (!ab && !(s.gr < 0 ? s.pr !== 8 : an ? tipo(s.pr) === (te ? 1 - s.gr : s.gr) : s.pr === 8)) f = s.pr === 8 ? 'Tocó primero la negra' : 'Tocó primero una ajena';
    if (oc && !s.tr) { if (ab) { vuelve(s, 8); emit(s, 'povuelve'); } else if (!f && s.gr >= 0 && an === 0) return gana(s, te, 'Metió la negra'); else return gana(s, 1 - te, f && s.gr >= 0 && an === 0 ? 'Metió la negra con falta' : 'Metió la negra antes de tiempo'); } else if (oc) { if (!f && s.gr >= 0 && an === 0) { arma(s); emit(s, 'popartida', { n: 2 }); return; } vuelve(s, 8); }
    if (s.re > s.tp && !s.tr) { if (s.gr >= 0) { const a = quedan(s, 0), b = quedan(s, 1); if (a !== b) return gana(s, a < b ? 0 : 1, 'Se acabó el tiempo: le quedaban menos'); } else if (C.some(n => n && n !== 8) && !f) return gana(s, te, 'Se acabó el tiempo y metió'); }
    if (f) return falta(s, f); s.ab = 0; let mio = 0; for (const n of C) if (n && n !== 8) { if (s.gr < 0 && !ab) { s.gr = te ? 1 - tipo(n) : tipo(n); emit(s, 'pogrupo', { i: s.tu, a: te, n: tipo(n) }); } if (s.gr < 0 || tipo(n) === (te ? 1 - s.gr : s.gr)) mio++; } if (mio) s.p[s.tu].me += mio; s.mn = 0;
    if (mio) { if (mio > 1) emit(s, 'podoble', { i: s.tu, n: mio }); turno(s, 1); } else { if (s.n > 1) s.te = 1 - te; if (C.length) emit(s, 'poajena', { i: s.tu }); turno(s, 0); } if (s.re > s.tp - 3600 && !s.av && !s.tr) { s.av = 1; emit(s, 'poapura'); }
  }

  /* la línea de puntería: dónde frena la blanca y a cuál le pega primero. La usan el dibujo y la compu */
  function mira(s, x, z, an, sin) { const dx = cx(an), dz = cz(an); let m = 1e9, q = -1; for (const b of s.b) if (b.on && b.n && b.n !== sin) { const ex = b.x - x, ez = b.z - z, t = ex * dx + ez * dz; if (t <= 0) continue; const h = ex * ex + ez * ez - t * t, r = 4 * R * R - h; if (r <= 0) continue; const d = t - Math.sqrt(r); if (d < m) { m = d; q = b.n; } } const bx = dx > 0 ? (X - R - x) / dx : dx < 0 ? (R - X - x) / dx : 1e9, bz = dz > 0 ? (Z - R - z) / dz : dz < 0 ? (R - Z - z) / dz : 1e9, w = Math.min(bx, bz); if (w < m) { m = Math.max(0, w); q = -1; } return { d: m, n: q, x: x + dx * m, z: z + dz * m }; }

  /* ---------- la compu ---------- a: cuánto le erra al apuntar · p: a la fuerza */
  const LV = [{ a: 44, p: 130, c: .42 }, { a: 19, p: 80, c: .3 }, { a: 6, p: 30, c: .14 }], Rn = Math.random, paso = (s, x0, z0, x1, z1, no) => { for (const b of s.b) if (b.on && b.n && !no.includes(b.n) && dist2(b.x, b.z, x0, z0, x1, z1) < 4 * R * R * .98) return false; return true; };
  /* el mejor tiro desde (x, z): cuanto más derecha y más cerca, mejor */
  function mejor(s, te, x, z) {
    let r = null; const M = ME[s.cn]; for (const b of s.b) if (b.on && b.n && legal(s, te, b.n) && (b.n !== 8 || s.ab !== 1)) for (let t = 0; t < 6; t++) {
      const tx = TR[t][0] * (t % 3 === 1 ? 1 : .985), tz = TR[t][1] * (t % 3 === 1 ? .99 : .975), px = tx - b.x, pz = tz - b.z, pl = len(px, pz) || 1; if (t % 3 === 1 && Math.abs(pz) / pl < .45) continue; const gx = b.x - px / pl * 2 * R, gz = b.z - pz / pl * 2 * R; if (Math.abs(gx) > X - R || Math.abs(gz) > Z - R) continue; const cxx = gx - x, czz = gz - z, cl = len(cxx, czz) || .01, co = (cxx * px + czz * pz) / cl / pl; if (co < .22) continue; if (!paso(s, b.x, b.z, tx, tz, [b.n, 0]) || !paso(s, x, z, gx, gz, [b.n])) continue;
      const v = co * co * 100 - pl * .55 - cl * .35 + (M.tr - 2.7) * 8; if (!r || v > r.v) { const e = (1 - M.fr) * 1.15, ne = .32 + (pl + 8) * e + M.ro * 12, v0 = Math.min(VM * .97, (ne / co + cl * e) * 1.08); r = { v, a: ang(cxx, czz), n: b.n, co, pw: 1000 * (-.3 + Math.sqrt(.09 + 2.8 * Math.max(.02, v0 - .12) / VM)) / 1.4 }; } } return r;
  }
  function ai(s, i, lv, Q) {
    if (s.tu !== i || s.ph !== 'apunta' && s.ph !== 'mano') { Q.k = ''; return 0; } const p = s.p[i], C = LV[lv === undefined ? 1 : lv], b = s.b[0];
    if (s.ph === 'mano') { if (Q.k !== 'mano') { Q.k = 'mano'; Q.w = 35 + Rn() * 40 | 0; let m = -1e9; for (let k = 0; k < (lv === 0 ? 10 : lv === 2 ? 90 : 40); k++) { const x = Rn() * 64 | 0, z = Rn() * 64 | 0, wx = (x / 63 * 2 - 1) * (X - 2), wz = (z / 63 * 2 - 1) * (Z - 2); if (tapa(s, wx, wz) || tapa(s, (x / 63 * 2 - 1) * X, (z / 63 * 2 - 1) * Z)) continue; const q = mejor(s, p.te, wx, wz), v = q ? q.v : -500; if (v > m) { m = v; Q.x = x; Q.z = z; } } if (Q.x === undefined) { Q.x = 16; Q.z = 32; } } Q.w--; if (b.mal && Q.w < -30) Q.k = ''; return K.ABS | Q.x | Q.z << 6 | (Q.w === 0 || Q.w === -20 ? K.AOK : 0); }
    if (Q.k !== 'apunta') {
      Q.k = 'apunta'; Q.w = 45 + Rn() * 55 | 0; Q.ef = 0; Q.go = 0; Q.uu = 0; const q = s.ab ? null : mejor(s, p.te, b.x, b.z); if (s.ab) { Q.a = ang(25 - b.x, -b.z) + (Rn() - .5) * 26; Q.p = 930 + Rn() * 55; }
      else if (q && q.v > -25) { Q.a = q.a; Q.p = Math.max(200, Math.min(960, q.pw)); if (lv > 0 && Rn() < .45) Q.ef = q.co > .96 && Rn() < .7 ? -1 : 1; } else { let m = null; for (let k = 0; k < 90; k++) { const a = Rn() * A | 0, h = mira(s, b.x, b.z, a); if (h.n > 0 && legal(s, p.te, h.n) && (!m || h.d < m.d)) m = { a, d: h.d }; } if (m) { Q.a = m.a; Q.p = 330 + Rn() * 260; } else { Q.a = Rn() * A; Q.p = 600 + Rn() * 250; let g = 0; for (let k = 0; k < (lv === 0 ? 5 : 26) && !g; k++) { const a = Rn() * A | 0, c = clone(s); c.mudo = 1; c.p[i].an = a; c.p[i].pw = 650; c.p[i].ef = 0; tira(c, c.p[i]); for (let u = 0; u < 150 && c.pr < 0; u++) corre(c); if (c.pr > 0 && legal(s, p.te, c.pr)) { Q.a = a; Q.p = 650; g = 1; } } } }
      const e = Rn() < C.c ? 2.2 : 1; Q.a = Math.round(Q.a + (Rn() + Rn() - 1) * C.a * e + A) & (A - 1); Q.p = Math.max(120, Math.min(988, Q.p + (Rn() + Rn() - 1) * C.p)); Q.v = p.an;
    }
    Q.w--; const d = (Q.a - Q.v + A * 1.5) % A - A / 2, u = Math.abs(d) < 2 ? d : d * .12 + Math.sign(d); Q.v = (Q.v + u + A) % A; const an = Q.w > 0 || p.ca ? p.ca || Math.abs(d) < 2 ? Q.a : Math.round(Q.v) & (A - 1) : Q.a; if (Q.w > 0) { const f = p.ef !== Q.ef && Q.w % 8 < 4 ? Q.ef > p.ef ? K.AU : K.AD : 0; return K.ABS | an | f; } if (!p.ca && !Q.go) { if (p.ok) return K.ABS | Q.a; Q.go = 1; return K.ABS | Q.a | K.AOK; } if (p.ca && p.pw + 8 < Q.p) return K.ABS | Q.a | K.AOK; Q.go = 0; return K.ABS | Q.a;
  }
  return { make, step, clone, hash, ai, CN, LI, X, Z, R, TR, ME, TT, TP, tipo, quedan, legal, mira };
})();
