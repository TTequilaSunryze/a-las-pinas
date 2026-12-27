/* ===== RIVAL DE LA COMPU (solo local: usa azar, nunca entra al online) ===== */
function aiInput(s, i, lv, M) {
  const p = s.p[i], o = s.p[p.tg], fwd = p.face > 0 ? B.R : B.L, bck = p.face > 0 ? B.L : B.R, r = Math.random, d = Math.abs(p.x - o.x) / U;
  if (s.ph === 'finish') { if (s.wi !== i) return 0; if (p.tg !== s.li) return 0; return s.pt > 90 && s.pt % 20 < 3 ? B.SU : d > 200 ? fwd : 0; }
  if (s.ph !== 'fight') { M.q = []; return 0; }
  M.q = M.q || []; const L = [{ blk: .22, re: 26, sp: .25, cb: .25 }, { blk: .5, re: 15, sp: .5, cb: .6 }, { blk: .8, re: 7, sp: .8, cb: .92 }][lv];
  const tok = a => (a[0] & ~12) | (a[0] & 4 ? bck : 0) | (a[0] & 8 ? fwd : 0); // 4 = atrás, 8 = adelante
  // defensa: mira al que le está por pegar, aunque no sea su rival en la mira
  let e = o; if (s.p.length > 2) for (const q of s.p) if (q.te !== p.te && !q.out && q.st === 'atk' && Math.abs(q.x - p.x) < 330 * U && (e.st !== 'atk' || Math.abs(q.x - p.x) < Math.abs(e.x - p.x))) e = q;
  const de = Math.abs(p.x - e.x) / U;
  if (e.st === 'atk' && !M.saw && neutral(p) && de < 330) { M.saw = 1; M.blk = r() < L.blk; if (M.blk) M.q = []; } if (e.st !== 'atk') { M.saw = 0; M.blk = 0; }
  const inc = s.pj.some(q => s.p[q.o].te !== p.te && Math.abs(q.x - p.x) < 260 * U && (q.vx === 0 || Math.sign(q.vx) !== Math.sign(q.x - p.x))); if (inc && !M.pj) { M.pj = 1; M.pb = r() < L.blk + .15 ? (r() < .3 ? 2 : 1) : 0; if (M.pb === 2) M.q = [[B.U | 8, 5]]; } if (!inc) M.pj = 0;
  if ((M.blk || (M.pb === 1 && inc) || p.st === 'blk') && !M.q.length) { const m = e.st === 'atk' ? mvd(e) : null, g = m && m.h ? m.h[0].g : 'm'; if (m && m.th && r() < L.blk * .1) return B.TH; return bck | B.BL | (g === 'l' ? B.D : 0); }
  // combos
  if (p.st === 'atk' && p.con && p.hs === 0 && !M.cb) { M.cb = 1; if (r() < L.cb) { const m = mvd(p); if (m.cls === 1) M.q = [[r() < .5 ? B.HP : B.HK, 3], [0, 1]]; else if (m.cls === 2 && !m.th) M.q = p.me >= 1000 && r() < .5 ? [[B.SU, 3]] : p.mv === 'cHP' ? [[0, 1], [B.SP | [0, 8, 2, 8, 2][p.kit], 3]] : [[B.SP | (r() < .5 ? 8 : 0), 3]]; } } if (p.st !== 'atk' || (p.st === 'atk' && !p.con)) M.cb = 0;
  if (M.q.length) { const a = M.q[0], v = tok(a); if (--a[1] <= 0) M.q.shift(); return v; }
  if (M.w > 0) { M.w--; return M.mv ? tok([M.mv]) : 0; } if (!neutral(p)) return 0;
  M.w = (r() * L.re) | 0; M.mv = 0; const go = (...q) => { M.q = q.concat([[0, 1]]); M.w = 0; }, k = r();
  if (p.me >= 1000 && r() < .1 + lv * .1 && d < [900, 260, 420, 800, 850][p.kit]) return go([B.SU, 3]), 0;
  if (o.st === 'down' || o.st === 'up') { M.mv = d > 150 ? 8 : 0; if (d > 400 && p.kit === 3) go([B.SP | 2, 3]); return 0; }
  if (d > 430) { if (k < L.sp * (p.kit === 3 ? .9 : p.kit === 0 || p.kit === 4 ? .6 : .3)) go([B.SP | (p.kit === 3 && r() < .35 ? 8 : 0), 3]); else if (k < .75) { M.mv = 8; M.w = 10 + r() * 16 | 0; } else if (k < .9) go([8, 2], [0, 3], [8, 3]); else go([B.U | 8, 6], [0, 22], [B.HK, 3]); }
  else if (d > 175) { if (k < .34) { M.mv = 8; M.w = 6 + r() * 10 | 0; } else if (k < .5) go([B.U | 8, 6], [0, 20 + r() * 6 | 0], [r() < .5 ? B.HP : B.HK, 3]); else if (k < .5 + L.sp * .3) go([B.SP | (r() < .6 ? 8 : 4), 3]); else if (k < .86) go([8, 2], [0, 3], [8, 3]); else { M.mv = 4; M.w = 12; } }
  else { if (o.st === 'blk' || o.st === 'gd') { if (k < .4) return go([B.TH, 3]), 0; if (k < .6) return go([B.D | B.LK, 3]), 0; if (k < .72) return go([4 | B.HP, 3]), 0; } if (k < .3) go([B.LP, 3], [0, 2], [B.LP, 3]); else if (k < .42) go([B.D | B.LK, 3]); else if (k < .52) go([B.D | B.HK, 3]); else if (k < .62) go([B.D | B.HP, 3]); else if (k < .7) go([B.HK, 3]); else if (k < .8) go([B.TH, 3]); else if (k < .8 + L.sp * .12) go([B.SP | (r() < .5 ? 2 : 0), 3]); else { M.mv = 4; M.w = 14; } }
  return 0;
}
