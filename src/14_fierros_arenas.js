/* ===== A LOS FIERROS: ARENAS =====
   Cada arena se arma sola según cuántos juegan: es la misma, con más o menos anillos alrededor del centro.
   Piezas fijas (W): cajas, rampas y cilindros. Se choca contra el costado y se anda por arriba. Lo que se rompe va en O.
   Medidas en metros. x a la derecha, z adelante, y arriba. Lo usan el motor (14_fierros.js), la compu y el dibujo. */
const Arenas = (() => {
  const sin = Fondo.sin, cos = Fondo.cos, HP = Math.PI / 2, abs = Math.abs, TAM = [46, 58, 72], tam = n => n < 4 ? 0 : n < 6 ? 1 : 2, CE = 8, ESC = .62, FONDO = -6, VAC = [], memo = {};
  const CN = ['El Obelisco', 'El desarmadero', 'El campo', 'El puerto'];
  /* lo que se rompe: r radio, h alto, v cuánto aguanta, fr cuánto te frena */
  const OB = { barril: { r: .62, h: 1.4, v: 6, fr: .06 }, farol: { r: .3, h: 5.4, v: 9, fr: .1 }, kiosco: { r: 1.75, h: 2.9, v: 26, fr: .3 }, fardo: { r: 1.15, h: 1.7, v: 12, fr: .2 }, vaca: { r: 1, h: 1.7, v: 14, fr: .16 }, cajon: { r: .9, h: 1.5, v: 8, fr: .1 }, valla: { r: .95, h: 1.1, v: 5, fr: .05 }, tacho: { r: .5, h: 1.1, v: 5, fr: .04 } };

  function arma(c, z) {
    const S = TAM[z], M = { c, z, S, W: [], O: [], I: [], P: [], A: [], B: [], N: Math.ceil(2 * S / CE) }; let q = 0;
    const ro = (x, y) => q === 0 ? [x, y] : q === 1 ? [y, -x] : q === 2 ? [-x, -y] : [-y, x], gira = (n, f) => { for (let i = 0; i < 4; i += 4 / n) { q = i; f(i); } q = 0; }, si = (n, f) => { if (z >= n) f(); };
    /* caja: w y d son la mitad del ancho y del largo. h1: si es rampa, la altura en la punta de adelante. b: desde qué altura arranca (abajo se pasa) */
    const caja = (k, x, y, w, d, h, a, h1, b) => { const [X, Z] = ro(x, y), g = (a || 0) + q * HP; M.W.push({ k, x: X, z: Z, w, d, a: g, c: cos(g), s: sin(g), h, h1: h1 === undefined ? h : h1, b: b || 0, r: 0, v: M.W.length }); };
    const rampa = (k, x, y, w, d, h, a, h0) => caja(k, x, y, w, d, h0 || 0, a, h), cil = (k, x, y, r, h) => { const [X, Z] = ro(x, y); M.W.push({ k, x: X, z: Z, r, h, h1: h, b: 0, w: r, d: r, a: 0, c: 1, s: 0, v: M.W.length }); };
    const ob = (k, ...L) => { for (const [x, y] of L) { const [X, Z] = ro(x, y); M.O.push({ k, x: X, z: Z, r: OB[k].r, h: OB[k].h }); } }, it = (t, ...L) => { for (const [x, y] of L) { const [X, Z] = ro(x, y); M.I.push({ t, x: X, z: Z }); } }; // t: 0 arma · 1 choripán · 2 nafta
    const agua = (x, y, w, d) => M.A.push([x - w, y - d, x + w, y + d]), barro = (x, y, r) => { const [X, Z] = ro(x, y); M.B.push([X, Z, r]); };

    if (c === 0) { // 9 de Julio: la plaza en el medio, cuatro manzanas con techo y una avenida alrededor por donde pasa el 60
      cil('plaza', 0, 0, 8, .4); caja('obelisco', 0, 0, 1.7, 1.7, 36);
      gira(4, i => {
        caja('manzana', 27, 27, 7, 7, 4.4); rampa('rampa', 14.4, 29.5, 2.7, 5.6, 4.4, HP); caja('torre', 30.4, 23.6, 3.6, 3.6, 15);
        rampa('salto', 0, 21, 2.6, 3.4, 1.7, i % 2 ? 0 : Math.PI); ob('farol', [9.5, 9.5], [16.5, 19], [19, 16.5]); ob('kiosco', [17, 36.5]); ob('valla', [-3.4, 12], [0, 12], [3.4, 12]); ob('tacho', [10, 34], [33, 17.6]); ob('barril', [23, 18.2], [36, 30]);
        it(0, [23, 31], [0, 32], [14, 7]); if (i % 2) it(1, [27.5, 32]); else it(2, [12, 12]);
        si(1, () => { caja('torre', 44, 44, 4.5, 4.5, 19); caja('bondi', 42, 11, 1.35, 3.2, 2.9, .12); ob('farol', [38, 5], [38, -5], [48, 37]); ob('barril', [44, 26], [42, 28]); ob('kiosco', [30, 43]); it(0, [43, 0]); if (!(i % 2)) it(1, [45, 34]); });
        si(2, () => { caja('manzana', 56, 22, 5, 5, 3.6); rampa('rampa', 56, 11.9, 2.6, 5.1, 3.6, 0); caja('torre', 57, 57, 4, 4, 22); ob('farol', [48, 50], [50, 40]); ob('barril', [61, 32], [36, 58]); ob('kiosco', [20, 60]); it(0, [56, 23], [30, 56]); if (i % 2) it(2, [58, -8]); });
      });
    }
    if (c === 1) { // chatarra: pilas de autos aplastados, contenedores para treparse y una bola de demolición dando vueltas
      cil('grua', 0, 0, 2.6, 14);
      gira(4, i => {
        caja('contenedor', 26, 13, 2.7, 6.2, 2.7); rampa('chapa', 26, 1.6, 2.5, 5.2, 2.7, 0); caja('pila', 13, 29, 2.4, 4.8, 4.8); caja('pila', 34, 33, 4.8, 2.3, 3.4); cil('gomas', 24, 27, 2, 2.1);
        ob('barril', [8, 24], [9.4, 24.6], [20, 21.5], [36, 16], [30, 38], [31.4, 38.6]); ob('cajon', [18, 36], [19.6, 37], [38, 24]); ob('tacho', [7, 33], [30, 22]);
        it(0, [26, 14], [20, 33], [38, 6]); if (i % 2) it(1, [6, 27]); else it(2, [6, 27]);
        si(1, () => { caja('pila', 46, 22, 2.3, 5, 5.6); caja('contenedor', 22, 47, 6.2, 1.4, 2.7); ob('barril', [43, 34], [48, 10], [34, 46]); ob('cajon', [40, 50], [41.6, 51]); it(0, [44, 50]); if (!(i % 2)) it(1, [51, 5]); });
        si(2, () => { caja('contenedor', 58, 40, 5.6, 5.6, 2.7); rampa('chapa', 47.2, 40, 2.5, 5.2, 2.7, HP); cil('gomas', 60, 14, 2.6, 2.4); caja('pila', 36, 62, 5, 2.4, 4.2); ob('barril', [62, 26], [50, 58], [51.4, 58.6]); it(0, [59, 41], [18, 62]); if (i % 2) it(2, [62, 4]); });
      });
    }
    if (c === 2) { // el campo de noche: galpón que se cruza de punta a punta, silos, lomas, barro, vacas y rayos
      for (const x of [-6.2, 6.2]) caja('pared', x, 0, .45, 9, 5); caja('techo', 0, 0, 7.2, 9.6, 5.6, 0, 5.6, 4.6); ob('fardo', [-4.4, 6], [4.4, -6], [-4.4, -5], [4.4, 5]); it(0, [0, 0]);
      gira(2, () => {
        caja('loma', 27, 12, 4.4, 3, 2.6, .5); rampa('ladera', 27 - sin(.5) * 9, 12 - cos(.5) * 9, 4.4, 6, 2.6, .5); rampa('ladera', 27 + sin(.5) * 9, 12 + cos(.5) * 9, 4.4, 6, 2.6, .5 + Math.PI); it(0, [27, 12]);
        cil('silo', -25, 16, 3.3, 11); cil('silo', -32.4, 19, 3.3, 11); cil('molino', -14, 30, .9, 9); cil('tanque', -20, 35, 3.6, 1.5); barro(8, 28, 7.5); barro(-32, -6, 6);
        for (const [x, y] of [[36, 32], [30, 37], [-38, 34], [15, 15], [-13, -17], [38, -4], [2, 41]]) cil('arbol', x, y, .55, 8);
        ob('fardo', [18, 28], [20, 30.4], [-10, 20], [-8, 22], [34, 24], [-36, 6], [14, 40]); ob('vaca', [12, 22], [4, 34], [-26, 28], [-30, 5]); ob('barril', [-28.8, 13], [-21, 20], [9.4, 12]); ob('valla', [-20, 4], [-20, 6.2], [-20, 8.4], [24, 28], [26.2, 28]);
        it(0, [-20, 27], [36, 2], [18, 38], [-13, 7]); it(1, [8, 29]); it(2, [-37, 20]);
        si(1, () => { caja('rancho', -46, 12, 3.6, 4.6, 3.2, .1); caja('cosechadora', 44, 26, 2.2, 3.4, 3.3, .7); for (const [x, y] of [[48, 44], [-50, 40], [50, 6], [-24, 50]]) cil('arbol', x, y, .55, 8); ob('fardo', [40, 40], [42.4, 41], [20, 50], [-40, 26]); ob('vaca', [30, 48], [-44, 28], [48, 16]); barro(28, 46, 7); it(0, [46, 34], [-8, 50]); it(1, [-50, 24]); });
        si(2, () => { caja('loma', -50, -30, 4.4, 3, 2.6, 2.3); rampa('ladera', -50 - sin(2.3) * 9, -30 - cos(2.3) * 9, 4.4, 6, 2.6, 2.3); rampa('ladera', -50 + sin(2.3) * 9, -30 + cos(2.3) * 9, 4.4, 6, 2.6, 2.3 + Math.PI); cil('silo', 58, 40, 3.6, 13); for (const [x, y] of [[62, 58], [30, 64], [64, 14], [-62, 50]]) cil('arbol', x, y, .55, 8); ob('fardo', [52, 54], [54, 56], [6, 60], [-58, 34]); ob('vaca', [40, 60], [14, 58], [52, 9]); it(0, [-50, -30], [58, 50], [-34, 60]); it(2, [64, -4]); });
      });
    }
    if (c === 3) { // el puerto: un canal lo parte al medio. Se cruza por los puentes o saltando
      agua(0, 0, S, 4.3); for (const x of [-24, 24]) caja('puente', x, 0, 4, 5.2, .25); si(1, () => { for (const x of [-50, 50]) caja('puente', x, 0, 4, 5.2, .25); });
      gira(2, () => {
        rampa('salto', 0, 9.6, 3.2, 4.4, 2.1, Math.PI); caja('contenedor', 12, 26, 1.4, 6.2, 2.7); rampa('chapa', 12, 14.6, 1.6, 5.2, 2.7, 0); caja('contenedor', 15, 26, 1.4, 6.2, 5.4); caja('contenedor', -14, 20, 6.2, 1.4, 2.7); rampa('chapa', -26, 20, 1.5, 5.8, 2.7, HP); caja('contenedor', -14, 23, 6.2, 1.4, 5.4); caja('contenedor', 34, 18, 6.2, 2.8, 2.7); rampa('chapa', 34, 26.4, 2.4, 5.6, 2.7, Math.PI);
        for (const [x, y] of [[-34, 10], [-34, 30], [-26, 10], [-26, 30]]) caja('pata', x, y, .6, .6, 11); caja('galera', -14, 38, 5, 3, 4.6); ob('cajon', [2, 20], [3.6, 21], [2.6, 22.6], [-4, 34], [24, 36], [25.4, 37]); ob('barril', [8, 18], [20, 12], [21.4, 12.6], [-20, 28], [-6, 27], [40, 34]); ob('tacho', [28, 8], [-20, 9]); ob('valla', [-8, 8], [8, 8]);
        it(0, [12, 28], [4, 36], [-30, 20], [34, 17]); it(1, [-14, 20]); it(2, [40, 8]);
        si(1, () => { caja('contenedor', 52, 24, 1.4, 6.2, 2.7); caja('contenedor', 30, 48, 6.2, 2.8, 5.4); caja('contenedor', -46, 44, 2.8, 6.2, 2.7); rampa('chapa', -46, 32.6, 2.4, 5.2, 2.7, 0); ob('cajon', [46, 40], [47.6, 41], [-28, 48]); ob('barril', [10, 48], [54, 40], [-52, 20]); it(0, [-46, 45], [44, 34]); it(1, [8, 52]); });
        si(2, () => { for (const [x, y] of [[58, 44], [58, 62], [66, 44], [66, 62]]) caja('pata', x, y, .6, .6, 11); caja('contenedor', -64, 24, 2.8, 6.2, 5.4); caja('contenedor', 14, 63, 6.2, 1.4, 2.7); caja('galera', -26, 63, 6, 3, 4.6); ob('cajon', [40, 60], [41.6, 61], [-58, 58]); ob('barril', [64, 20], [-10, 60], [-62, 40]); it(0, [62, 53], [-10, 56], [-62, 10]); it(2, [-62, 52]); });
      });
    }
    /* el piso donde está cada premio, y las piezas repartidas en una grilla para no revisar todas */
    M.G = Array.from({ length: M.N * M.N }, () => []); M.W.forEach((w, i) => { const e = w.r ? w.r + 1.6 : Math.sqrt(w.w * w.w + w.d * w.d) + 1.6; for (let a = Math.max(0, Math.floor((w.x - e + S) / CE)); a <= Math.min(M.N - 1, Math.floor((w.x + e + S) / CE)); a++) for (let b = Math.max(0, Math.floor((w.z - e + S) / CE)); b <= Math.min(M.N - 1, Math.floor((w.z + e + S) / CE)); b++) M.G[a * M.N + b].push(w); });
    for (const p of M.I) p.y = piso(M, p.x, p.z, c === 2 && p.x === 0 ? 0 : 20); for (const o of M.O) o.y = piso(M, o.x, o.z, 0);
    /* ocho lugares para arrancar, parejos alrededor y mirando al centro */
    for (let i = 0; i < 8; i++) { const a0 = i * Math.PI / 4 + Math.PI / 8; let P = null; for (let R = S * .88; R > 14 && !P; R -= 1.5) for (const o of [0, .1, -.1, .2, -.2]) { const a = a0 + o, x = sin(a), y = cos(a); if (libre(M, x * R, y * R, 2.6)) { P = [x * R, y * R, a + Math.PI]; break; } } M.P.push(P); }
    return M;
  }
  const get = (c, z) => memo[c + '_' + z] || (memo[c + '_' + z] = arma(c, z));

  const cel = (M, x, z) => { const i = Math.floor((x + M.S) / CE), j = Math.floor((z + M.S) / CE); return i < 0 || j < 0 || i >= M.N || j >= M.N ? VAC : M.G[i * M.N + j]; };
  /* altura de una pieza en ese punto; -99 si el punto cae afuera */
  function alto(w, x, z) { const dx = x - w.x, dz = z - w.z; if (w.r) return dx * dx + dz * dz <= w.r * w.r ? w.h : -99; const a = dx * w.c - dz * w.s, b = dx * w.s + dz * w.c; if (a < -w.w || a > w.w || b < -w.d || b > w.d) return -99; return w.h === w.h1 ? w.h : w.h + (w.h1 - w.h) * (b + w.d) / (2 * w.d); }
  const moja = (M, x, z) => { for (const a of M.A) if (x > a[0] && x < a[2] && z > a[1] && z < a[3]) return true; return false; };
  /* el piso para algo que está a la altura y: lo más alto a lo que puede subir de un escalón */
  function piso(M, x, z, y) { let h = M.A.length && moja(M, x, z) ? FONDO : 0; for (const w of cel(M, x, z)) { if (w.b && w.b > y + .5) continue; const t = alto(w, x, z); if (t > h && t <= y + ESC) h = t; } return h; }
  /* hay algo macizo en ese punto */
  function duro(M, x, y, z) { if (x < -M.S || x > M.S || z < -M.S || z > M.S) return true; for (const w of cel(M, x, z)) if (y > w.b && y < alto(w, x, z)) return true; return false; }
  /* saca a un círculo de adentro de las paredes. N junta para dónde lo empujaron: [nx, nz, cuánto] */
  function empuja(M, o, r, N) {
    const S = M.S - r; if (o.x > S) { N.push([-1, 0, o.x - S]); o.x = S; } else if (o.x < -S) { N.push([1, 0, -S - o.x]); o.x = -S; } if (o.z > S) { N.push([0, -1, o.z - S]); o.z = S; } else if (o.z < -S) { N.push([0, 1, -S - o.z]); o.z = -S; }
    for (let k = 0; k < 2; k++) for (const w of cel(M, o.x, o.z)) {
      if (w.b && w.b > o.y + 1.7) continue; const dx = o.x - w.x, dz = o.z - w.z;
      if (w.r) { const R = w.r + r, d2 = dx * dx + dz * dz; if (d2 >= R * R || w.h <= o.y + ESC) continue; const d = Math.sqrt(d2) || .001, e = R - d; o.x += dx / d * e; o.z += dz / d * e; N.push([dx / d, dz / d, e]); continue; }
      const a = dx * w.c - dz * w.s, b = dx * w.s + dz * w.c, ca = a < -w.w ? -w.w : a > w.w ? w.w : a, cb = b < -w.d ? -w.d : b > w.d ? w.d : b; let u = a - ca, v = b - cb; const d2 = u * u + v * v; if (d2 >= r * r) continue; const t = w.h === w.h1 ? w.h : w.h + (w.h1 - w.h) * (cb + w.d) / (2 * w.d); if (t <= o.y + ESC) continue;
      let e; if (d2 > 1e-9) { const d = Math.sqrt(d2); u /= d; v /= d; e = r - d; } else { const p = w.w - abs(a), g = w.d - abs(b); if (p < g) { u = a < 0 ? -1 : 1; v = 0; e = p + r; } else { u = 0; v = b < 0 ? -1 : 1; e = g + r; } }
      const nx = u * w.c + v * w.s, nz = -u * w.s + v * w.c; o.x += nx * e; o.z += nz * e; N.push([nx, nz, e]);
    }
  }
  /* cuánto avanza algo en línea recta antes de chocar (L si no choca). u: dirección de largo 1 */
  function recta(M, x, y, z, ux, uy, uz, L) { for (let d = .8; d < L; d += .8) if (duro(M, x + ux * d, y + uy * d, z + uz * d)) return d; return L; }
  const ve = (M, a, b) => { const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z, d = Math.sqrt(x * x + y * y + z * z) || 1; return recta(M, a.x, a.y + 1.1, a.z, x / d, y / d, z / d, d - .8) >= d - .8; };
  const libre = (M, x, z, r) => { if (abs(x) > M.S - r || abs(z) > M.S - r || piso(M, x, z, 0) !== 0) return false; const N = []; empuja(M, { x, y: 0, z }, r, N); if (N.length) return false; for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (M.A.length && moja(M, x + a, z + b)) return false; for (const o of M.O) if ((o.x - x) * (o.x - x) + (o.z - z) * (o.z - z) < (o.r + r) * (o.r + r)) return false; return true; };

  /* ---------- mapa de caminos para la compu: grilla de 3 m, con las ocho direcciones por las que se puede pasar ---------- */
  const DI = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]];
  function nav(M) {
    if (M.nv) return M.nv; const c = 3, n = Math.floor(2 * M.S / c), H = new Float32Array(n * n), ok = new Uint8Array(n * n), ad = new Uint8Array(n * n), X = i => -M.S + (i + .5) * (2 * M.S / n), top = (x, z) => { let h = moja(M, x, z) ? FONDO : 0; for (const w of cel(M, x, z)) if (!w.b) h = Math.max(h, alto(w, x, z)); return h; };
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = X(i), z = X(j), h = H[i * n + j] = top(x, z), N = []; ok[i * n + j] = h > -1 && h < 5 ? 1 : 0; empuja(M, { x, y: h, z }, 1.25, N); if (N.length) ok[i * n + j] = 0; }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (ok[i * n + j]) DI.forEach(([a, b], k) => { const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= n || q >= n || !ok[p * n + q]) return; if (a && b && !(ok[i * n + q] && ok[p * n + j])) return; const h = H[i * n + j], m = top((X(i) + X(p)) / 2, (X(j) + X(q)) / 2); if (m - h < .8 && H[p * n + q] - m < .8 && m > -1) ad[i * n + j] |= 1 << k; });
    M.nv = { n, c: 2 * M.S / n, H, ok, ad, X, DI, en: (x, z) => { const i = clamp(Math.floor((x + M.S) / (2 * M.S / n)), 0, n - 1), j = clamp(Math.floor((z + M.S) / (2 * M.S / n)), 0, n - 1); return i * n + j; } };
    for (const q of M.I) q.no = lejos(M, M.nv.en(q.x, q.z))[M.nv.en(M.P[0][0], M.P[0][1])] < 0; /* premios a los que la compu no sabe llegar */ return M.nv;
  }
  /* distancia de todos los casilleros a uno */
  function lejos(M, to) {
    const V = nav(M), n = V.n, D = new Int16Array(n * n).fill(-1), Q = [to]; D[to] = 0; if (!V.ok[to]) { const i = to / n | 0, j = to % n; for (const [a, b] of DI) { const p = i + a, q = j + b; if (p >= 0 && q >= 0 && p < n && q < n && V.ok[p * n + q]) { D[p * n + q] = 1; Q.push(p * n + q); } } }
    for (let h = 0; h < Q.length; h++) { const c = Q[h], i = c / n | 0, j = c % n; for (let k = 0; k < 8; k++) { const p = i - DI[k][0], q = j - DI[k][1]; if (p < 0 || q < 0 || p >= n || q >= n) continue; const e = p * n + q; if (D[e] < 0 && V.ad[e] & 1 << k) { D[e] = D[c] + 1; Q.push(e); } } } return D;
  }
  return { CN, OB, TAM, tam, get, piso, duro, empuja, recta, ve, moja, alto, libre, nav, lejos, ESC, FONDO };
})();
