/* ===== LA COMPU EN "A VOLAR" (usa azar: solo la corre la PC que maneja ese lugar) ===== */
function aiVolar(s, i, lv, M) {
  const p = s.p[i], r = Math.random, V = Volar; M.q = M.q || []; if (s.ph !== 'fight' || p.out) { M.q = []; return 0; }
  const L = [{ re: 26, blk: .12, sp: .35, big: .3 }, { re: 13, blk: .35, sp: .6, big: .6 }, { re: 5, blk: .62, sp: .85, big: .9 }][lv], A = V.ARENAS[s.ar], K = V.PK[p.kit];
  const x = p.x / U, y = p.y / U, on = A.so.find(q => x >= q[0] && x <= q[1]), low = !on || y < on[2] - 20, go = (...q) => { M.q = q.concat([[0, 1]]); }, dirTo = v => v > 0 ? B.R : B.L;
  if (p.st === 'rsp') return p.sf > 30 && r() < .06 ? B.D : 0;
  if (p.st === 'lg') { if (p.sf < 14 + (2 - lv) * 14 || r() > .12) return 0; const k = r(); return k < .4 ? B.LK : k < .7 ? (p.face > 0 ? B.R : B.L) | B.BL : B.LP; }
  if (p.st === 'dz' || p.st === 'fr') return s.f % 4 < 2 ? B.L : B.R; if (p.st === 'dn') return r() < .08 + lv * .05 ? (r() < .5 ? B.L : B.R) : 0;
  if (p.st === 'hit') { M.q = []; const f = p.y < 0 ? 0 : p.x > 0 ? B.L : B.R; return p.vy < -300 && r() < .1 * lv ? B.BL | f : f; }
  /* volver a la cancha es lo primero */
  if (!p.g && low) {
    M.q = []; const e = A.so.map(q => [q[0] - 34, q[2], 1, Math.abs(q[0] - 34 - x)]).concat(A.so.map(q => [q[1] + 34, q[2], -1, Math.abs(q[1] + 34 - x)])).filter(e => !A.so.some(q => e[0] > q[0] && e[0] < q[1])).sort((a, b) => a[3] - b[3])[0];
    const dx = e[0] - x, h = Math.abs(dx) > 16 ? dirTo(dx) : e[2] > 0 ? B.R : B.L, dep = e[1] - 118 - y; if (p.st === 'atk' && !V.mo(p).help) return h; if (p.st === 'hp') return h;
    if (M.w > 0) { M.w--; return h; }
    if (dep > -70 && p.vy < -200) { if (p.dj > 0 && (dep > 30 || Math.abs(dx) > 150)) { M.w = 6; return h | B.LK; } if (!p.us && p.dj === 0 && (dep > 90 || Math.abs(dx) > 200)) { M.w = 5; return p.kit === 2 ? (Math.abs(dx) > 200 && dep < 150 ? h : 0) | B.U | B.SP : h | B.U | B.SP; } if (p.us && p.kit === 1 && !p.sd) { M.w = 6; return B.D | B.SP; } if (p.us && p.dj === 0 && !p.ss && Math.abs(dx) > 120) { M.w = 5; return h | B.SP; } }
    return h;
  }
  if (M.q.length) { const a = M.q[0], v = a[0]; if (--a[1] <= 0) M.q.shift(); return v; }
  /* a quién seguir: rival cercano, empanadas u objetos */
  const E = V.foes(s, i).filter(v => v.st !== 'rsp'), de = v => Math.abs(v.x - p.x) + Math.abs(v.y - p.y) * 1.4 - v.pc * 60 - (s.ru === 'empanadas' ? v.em * 4000 : 0); let t = null; for (const v of E) if (!t || de(v) < de(t)) t = v;
  let g = null; for (const q of s.it) if (q.y < 420 * U && !(q.k === 'chancla' && p.ho) && !(q.k === 'mate' && p.pc < 25)) { const d = Math.abs(q.x - p.x) + Math.abs(q.y - p.y); if (d < (q.k === 'empanada' ? 60000 : 26000) && (!g || d < g.d)) g = { x: q.x, y: q.y, d }; }
  if (!t && !g) return Math.abs(x) > 200 ? dirTo(-x) : 0;
  const near = t ? Math.hypot(t.x - p.x, t.y - p.y) / U : 1e9, aim = g && (g.d < near * U * .8 || near > 300) ? g : t, dx = (aim.x - p.x) / U, dy = (aim.y - p.y) / U, ax = Math.abs(dx), f = dirTo(dx);
  /* no caminar al vacío */
  const edge = d => p.g && !A.so.some(q => x + d * 70 >= q[0] && x + d * 70 <= q[1]) && !V.under(V.surf(s), p.x + d * 7000, p.y);
  const walk = d => { const k = d === B.R ? 1 : -1; if (!edge(k)) return d; const far = A.so.find(q => k > 0 ? q[0] > x + 60 : q[1] < x - 60); if (far && Math.sign(aim.x / U - x) === k && aim.x / U * k > (k > 0 ? far[0] : -far[1])) return d | (p.g ? B.LK : 0); return 0; };
  /* defensa */
  const dg = p.g && (E.some(v => v.st === 'atk' && !v.hl && Math.abs(v.x - p.x) < 13000 && Math.abs(v.y - p.y) < 12000 && (v.x < p.x ? 1 : -1) === v.face) || s.pj.some(q => q.te !== p.te && q.o >= 0 && Math.abs(q.x - p.x) < 16000 && Math.abs(q.y - p.y - 6000) < 10000 && (q.vx * (p.x - q.x) > 0 || q.k === 'torre')));
  if (dg && !M.dg) { M.dg = 1; if (r() < L.blk && p.shd > 1500) { const k = r(); if (k < .55) go([B.BL, 14 + r() * 12 | 0]); else if (k < .8) go([B.BL, 2], [B.BL | (r() < .5 ? B.L : B.R), 3]); else if (p.kit === 0 && k < .95) go([B.D | B.SP, 3]); else go([B.BL, 2], [B.BL | B.D, 3]); return 0; } } if (!dg) M.dg = 0;
  if (p.st === 'sh' && r() < .1) return 0; if (p.st !== 'id' && p.st !== 'run' && p.st !== 'cr' && p.st !== 'air') return p.st === 'atk' && V.mo(p).nx && p.con !== 0 ? (s.f % 5 < 2 ? B.LP : 0) : 0;
  if (M.w > 0) { M.w--; return M.mv ? walk(M.mv) : 0; }
  M.w = r() * L.re | 0; M.mv = 0; const k = r(), T = aim === t && t, hot = T && !(T.inv > 0);
  if (T && p.me >= 1000 && ax < [900, 700, 420, 700, 700][p.kit] && r() < .12 + lv * .12) return f | B.SU;
  if (T && p.ho && ax < 600 && Math.abs(dy) < 70 && r() < .5) return go([f, 1], [f | B.LP, 3]), 0;
  if (T && hot) {
    if (p.g) {
      if (ax < 105 && Math.abs(dy) < 80) {
        const kill = T.pc > 70 || T.st === 'dz' || T.st === 'fr'; if (k < .12) return go([B.TH, 2], [0, 10], [r() < .5 ? f : [B.U, B.D, p.x > 0 ? B.R : B.L][r() * 3 | 0], 8]), 0; if (kill && k < .14 + L.big * .6) { const c = r() * 26 | 0, d = r() < .5 ? f : r() < .5 ? B.U : B.D; return go([d === f ? f : d, 1], [d | B.HP, 3 + (r() < .4 ? c : 0)]), 0; }
        if (k < .5) return go([f, 1], [B.LP, 2], [0, 5], [B.LP, 2], [0, 5], [B.LP, 2]), 0; if (k < .62) return go([B.D, 1], [B.D | B.LP, 2]), 0; if (k < .72) return go([f, 1], [f | B.LP, 2]), 0; if (k < .72 + L.sp * .16) return go([(r() < .5 ? f : B.D) | B.SP, 3]), 0; if (k < .92) return go([B.LK, 3], [f, 4], [f | B.LP, 2]), 0; M.mv = f === B.R ? B.L : B.R; M.w = 8; return 0;
      }
      if (ax < 90 && dy >= 80 && dy < 250) { if (k < .4) return go([B.U | (r() < L.big * .6 ? B.HP : B.LP), 3]), 0; if (k < .75) return go([B.LK, 4], [B.U, 1], [B.U | B.LP, 2]), 0; if (k < .85 && dy < 210) return go([B.U | B.SP, 3]), 0; }
      if (Math.abs(dy) < 90 && ax > 160) { const z = [.3, .14, .22, .42, .3][p.kit] * L.sp; if (k < z) return go([f, 1], [B.SP, 3]), 0; if (k < z + .1 * L.sp && ax < 420) return go([f | B.SP, 3]), 0; if (k < z + .14 * L.sp && (p.kit > 2)) return go([B.D | B.SP, 3]), 0; if (k < .62 && ax < 230) return go([f, 11], [f | B.LP, 2]), 0; if (k < .8 && ax < 280) return go([f | B.LK, 3], [f, 7], [f | B.LP, 2]), 0; }
    } else if (ax < 120 && Math.abs(dy) < 150) {
      if (dy > 40) return go([B.U, 1], [B.U | B.LP, 2]), 0; if (dy < -50 && !low && on && k < .5) return go([B.D | B.LP, 2]), 0; const fr = (dx > 0 ? 1 : -1) === p.face; return go([k < .3 ? B.LP : (fr ? f : f) | B.LP, 2]), 0;
    }
  }
  /* moverse: subir, bajar o acercarse */
  if (dy > 110 && ax < 330) { if (p.g) return go([walk(f) | B.LK, 12]), 0; if (p.dj > 0 && p.vy < 300) return go([f | B.LK, 8]), 0; }
  if (dy < -90 && p.g && !A.so.some(q => q[2] === y) && ax < 260) return go([B.D, 9]), 0;
  if (p.g || ax > 40) { M.mv = ax > 50 ? f : 0; M.w = Math.min(M.w, 6) + 3; return M.mv ? walk(M.mv) : 0; } return 0;
}
