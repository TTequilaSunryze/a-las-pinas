/* ===== A TRAICIÓN: LA QUINTA =====
   El mapa dibujado una sola vez en un lienzo grande: pisos, paredes, ligustrinas, muebles y las tapas del sótano.
   Las copas de los árboles van aparte, porque tapan a los que pasan por abajo. */
const Quinta = (() => {
  const K = Traicion, { W, H, T, G, RO, ROOMS, OBJ, TAPAS } = K, Z = 1.25, AF = [4, 5, 7, 8]; let MAPA = null;
  const st = (c, w, col) => { c.strokeStyle = col || INK; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
  const re = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); }, ro = (c, x, y, w, h, r, f, l) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); if (l !== 0) st(c, l || 4); }, bo = (c, x, y, r, f, l) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); if (l !== 0) st(c, l || 3.5); };
  /* un mueble con altura: tapa arriba y frente abajo */
  const mue = (c, w, h, a, top, fr, r) => { re(c, 3, h - 4, w - 2, 10, 'rgba(6,4,18,.28)'); ro(c, 2, -a + 4, w - 4, h + a - 6, r || 8, fr); ro(c, 2, -a + 4, w - 4, h - 8, r || 8, top); };
  const plato = (c, x, y) => { bo(c, x, y, 11, '#fff', 3); bo(c, x, y, 6, '#dfe6ee', 0); };

  /* pisos, uno por sala */
  const PI = [
    (c, w, h) => { re(c, 0, 0, w, h, '#b5603f'); c.strokeStyle = 'rgba(70,24,16,.35)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= w; i += 32) { c.moveTo(i, 0); c.lineTo(i, h); } for (let j = 0; j <= h; j += 32) { c.moveTo(0, j); c.lineTo(w, j); } c.stroke(); },
    (c, w, h) => { for (let j = 0; j < h; j += 32) for (let i = 0; i < w; i += 32) re(c, i, j, 32, 32, (i + j) / 32 % 2 ? '#e9e4d6' : '#a9c4d0'); },
    (c, w, h) => { re(c, 0, 0, w, h, '#b98350'); for (let j = 0, k = 0; j < h; j += 21, k++) { re(c, 0, j, w, 2, 'rgba(70,36,14,.4)'); for (let i = (k * 77) % 130; i < w; i += 130) re(c, i, j, 2, 21, 'rgba(70,36,14,.4)'); } ro(c, w * .22, h * .5, w * .56, h * .38, 18, '#8a3348', 0); ro(c, w * .22 + 12, h * .5 + 12, w * .56 - 24, h * .38 - 24, 12, '#b8506a', 0); },
    (c, w, h) => { re(c, 0, 0, w, h, '#8a8c94'); for (let i = 0; i < 60; i++) re(c, i * 137 % w, i * 71 % h, 26, 3, 'rgba(40,42,54,.2)'); },
    (c, w, h) => { re(c, 0, 0, w, h, '#d9c8a4'); c.strokeStyle = 'rgba(110,84,50,.35)'; c.lineWidth = 2.5; for (let j = 0, k = 0; j < h; j += 40, k++) for (let i = -(k % 2) * 34; i < w; i += 68) { c.beginPath(); c.roundRect(i + 2, j + 2, 64, 36, 9); c.stroke(); } },
    (c, w, h) => { pasto(c, w, h, '#5da044'); ro(c, w * .5 - 210, h * .5 - 150, 420, 300, 60, '#cdbb96', 0); c.strokeStyle = 'rgba(110,84,50,.3)'; c.lineWidth = 2.5; c.beginPath(); for (let k = -3; k < 4; k++) { c.moveTo(w / 2 + k * 60, h / 2 - 146); c.lineTo(w / 2 + k * 60, h / 2 + 146); } for (let k = -2; k < 3; k++) { c.moveTo(w / 2 - 206, h / 2 + k * 60); c.lineTo(w / 2 + 206, h / 2 + k * 60); } c.stroke(); },
    (c, w, h) => { re(c, 0, 0, w, h, '#7d6aa6'); for (let j = 0; j < h; j += 26) for (let i = (j / 26 % 2) * 26; i < w; i += 52) bo(c, i + 12, j + 12, 4, 'rgba(255,255,255,.14)', 0); },
    (c, w, h) => { pasto(c, w, h, '#4f9140'); for (let j = 100; j < h - 40; j += 96) re(c, 26, j + 50, w - 52, 12, 'rgba(96,58,32,.45)'); },
    (c, w, h) => { for (let i = 0, k = 0; i < w; i += 104, k++) re(c, i, 0, 104, h, k % 2 ? '#4a9a3e' : '#57aa48'); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 6; c.strokeRect(18, 18, w - 36, h - 36); c.beginPath(); c.moveTo(18, h / 2 + 30); c.lineTo(w - 18, h / 2 + 30); c.stroke(); c.beginPath(); c.arc(w / 2, h / 2 + 30, 74, 0, TAU); c.stroke(); },
    (c, w, h) => { re(c, 0, 0, w, h, '#6d717c'); for (const x of [90, 290]) re(c, x, 70, 7, h - 130, 'rgba(255,210,58,.7)'); c.beginPath(); c.ellipse(w * .74, h * .7, 46, 22, .3, 0, TAU); c.fillStyle = 'rgba(20,20,30,.3)'; c.fill(); },
    (c, w, h) => { for (let j = 0; j < h; j += 21.4) for (let i = 0; i < w; i += 21.4) re(c, i, j, 20, 20, (i * 7 + j * 3 | 0) % 5 ? '#a6dcd6' : '#7fc4c0'); }
  ];
  function pasto(c, w, h, col) { re(c, 0, 0, w, h, col); const R = rnd(w * 7 + h); for (let i = 0; i < w * h / 1500; i++) { const x = R() * w, y = R() * h; c.strokeStyle = R() < .5 ? 'rgba(255,255,200,.16)' : 'rgba(10,50,20,.25)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y - 8); c.moveTo(x + 4, y); c.lineTo(x + 7, y - 7); c.stroke(); } }

  /* muebles: en su lugar, con el origen en la esquina de la casilla */
  const MU = {
    parrilla(c, w, h) { mue(c, w, h, 26, '#7a3a2a', '#b5533a'); re(c, 12, -12, w - 24, h - 26, '#241820'); for (let i = 0; i < 14; i++) bo(c, 22 + i * 12, 14 + i % 2 * 10, 6, i % 3 ? '#e8532a' : '#ffb03a', 0); c.strokeStyle = '#c9ced9'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 15; i++) { c.moveTo(18 + i * 11.4, -10); c.lineTo(18 + i * 11.4, 24); } c.stroke(); for (const [x, y, a] of [[44, 2, .2], [96, 12, -.3], [146, 2, .1]]) { c.save(); c.translate(x, y); c.rotate(a); ro(c, -20, -9, 40, 18, 9, '#8a4230', 3); c.restore(); } },
    lenia(c, w, h) { for (const [x, y] of [[20, 44], [54, 44], [88, 44], [37, 18], [71, 18]]) { bo(c, x + 10, y, 16, '#8a5a34'); bo(c, x + 10, y, 8, '#d8b27a', 0); } },
    mesaq(c, w, h) { mue(c, w, h, 16, '#c98f52', '#8a5a30'); for (let i = 0; i < 4; i++) plato(c, 34 + i * 62, 14); ro(c, 58, 2, 10, 26, 4, '#7a1f3a', 3); drawItem(c, 'pizzaentera', 15, .3); },
    mesada(c, w, h) { mue(c, w, h, 20, '#e4e8ee', '#8fa6ba'); ro(c, 262, -6, 70, 34, 8, '#9aa6b4', 3); c.beginPath(); c.arc(297, -8, 9, Math.PI, 0); st(c, 6, '#5d6880'); for (const [x, y] of [[196, 0], [226, 0], [196, 24], [226, 24]]) bo(c, x, y, 9, '#2a2730', 3); ro(c, 84, -4, 74, 30, 5, '#c98f52', 3); for (let i = 0; i < 4; i++) bo(c, 98 + i * 15, 10, 8, '#d8566a', 2); },
    garrafa(c, w, h) { re(c, 10, h - 6, 44, 9, 'rgba(6,4,18,.28)'); ro(c, 12, -14, 40, 72, 16, '#e8b53a'); ro(c, 24, -30, 16, 18, 4, '#9aa3b5', 3); re(c, 15, 14, 34, 9, '#d8382e'); },
    heladera(c, w, h) { re(c, 4, h - 4, w - 6, 10, 'rgba(6,4,18,.28)'); ro(c, 4, -48, w - 8, h + 44, 8, '#eef2f8'); re(c, 6, -10, w - 12, 4, INK); ro(c, 12, -36, 6, 18, 3, '#8a90a0', 0); ro(c, 12, 2, 6, 26, 3, '#8a90a0', 0); bo(c, 40, 14, 6, '#e5352b', 2); re(c, 32, 26, 14, 12, '#ffd23a'); },
    mesac(c, w, h) { mue(c, w, h, 14, '#e9d3a4', '#a87c48'); plato(c, 30, 16); drawItem(c, 'mate', 12, 0); c.save(); c.translate(94, 14); drawItem(c, 'mate', 14, 0); c.restore(); },
    equipo(c, w, h) { mue(c, w, h, 34, '#3a3650', '#23202f'); for (const x of [30, 98]) { bo(c, x, 14, 20, '#5d5878'); bo(c, x, 14, 8, '#1b1826', 0); } ro(c, 54, -22, 20, 20, 4, '#6cf08a', 3); },
    tele(c, w, h) { mue(c, w, h, 10, '#7a4a2c', '#54301a'); ro(c, 12, -44, w - 24, 62, 6, '#15131f'); const g = c.createLinearGradient(0, -40, 0, 14); g.addColorStop(0, '#4ac46a'); g.addColorStop(1, '#2f8f4a'); c.fillStyle = g; c.fillRect(18, -38, w - 36, 50); bo(c, 64, -12, 5, '#fff', 0); },
    sillon(c, w, h) { mue(c, w, h, 12, '#3f78b0', '#28527c', 18); for (let i = 0; i < 3; i++) ro(c, 14 + i * 56, 0, 52, 34, 10, '#5a96d0', 3); },
    freezer(c, w, h) { mue(c, w, h, 24, '#f4f8fc', '#c4d2e0'); re(c, 10, 2, w - 20, 4, '#9ab0c4'); txt(c, 'BIRRA', w / 2, 42, 20, '#2f7fd6', { st: 0 }); },
    herram(c, w, h) { ro(c, 4, -20, w - 8, h + 10, 6, '#a8743e'); for (const [x, a, f] of [[24, .2, '#d8382e'], [54, -.2, '#c9ced9'], [84, .1, '#ffd23a'], [106, 0, '#c9ced9']]) { c.save(); c.translate(x, 14); c.rotate(a); ro(c, -4, -18, 8, 38, 3, f, 3); ro(c, -9, -24, 18, 12, 4, '#5d6880', 3); c.restore(); } },
    carbon(c, w, h) { for (const [x, y] of [[6, 58], [12, 10]]) { ro(c, x, y - 18, 46, 66, 10, '#d8c49a'); re(c, x + 2, y + 2, 42, 24, '#2a2730'); } },
    agua(c, w, h) { ro(c, -14, -14, w + 28, h + 28, 34, '#f4ead0'); ro(c, 0, 0, w, h, 26, '#2f9cc8'); ro(c, 10, 14, w - 20, h - 24, 20, '#4ac0e4', 0); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; for (let i = 0; i < 6; i++) { c.beginPath(); const y = 40 + i * 36, x = 30 + (i * 83) % 120; c.moveTo(x, y); c.quadraticCurveTo(x + 24, y - 10, x + 48, y); c.quadraticCurveTo(x + 72, y + 10, x + 96, y); c.stroke(); } bo(c, w - 74, 74, 34, '#ff7ab8'); bo(c, w - 74, 74, 15, '#4ac0e4'); for (const x of [30, 48]) re(c, x, -20, 6, 40, '#dfe6ee'); },
    reposera(c, w, h) { ro(c, 8, 4, w - 16, h - 12, 10, '#fff'); for (let i = 0; i < 6; i++) re(c, 11, 14 + i * 17, w - 22, 8, '#ff8a3a'); ro(c, 14, 6, w - 28, 24, 8, '#ffd9a0', 3); },
    mesa(c, w, h) { mue(c, w, h, 20, '#c98f52', '#8a5a30', 16); ro(c, 14, -6, w - 28, h - 34, 10, '#fff', 0); for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) re(c, 15 + i * 18, -5 + j * 18, 18, 18, '#e5453a'); for (const [x, y] of [[36, 12], [36, 66], [156, 12], [156, 66]]) plato(c, x, y); bo(c, w / 2, 40, 25, '#8a5a30'); c.beginPath(); c.moveTo(w / 2 - 19, 46); c.quadraticCurveTo(w / 2 - 17, 14, w / 2, 14); c.quadraticCurveTo(w / 2 + 17, 14, w / 2 + 19, 46); c.closePath(); c.fillStyle = '#ffd23a'; c.fill(); st(c, 4); bo(c, w / 2, 12, 5, '#ffd23a'); },
    dulce(c, w, h) { mue(c, w, h, 16, '#f4ead0', '#c9b48a'); bo(c, 40, 12, 17, '#e8c070'); bo(c, 40, 12, 9, '#f7e3b0', 0); for (let i = 0; i < 4; i++) ro(c, 78 + i * 24, 0, 16, 24, 4, ['#7a4a1c', '#3f8f56', '#e5352b', '#ffd23a'][i], 3); },
    arbol(c, w, h) { bo(c, 34, 42, 26, 'rgba(6,30,14,.35)', 0); ro(c, 22, -6, 22, 54, 7, '#7a4a28'); },
    escritorio(c, w, h) { mue(c, w, h, 18, '#8a5a34', '#5e3a1e'); ro(c, 14, -40, 50, 36, 5, '#15131f'); re(c, 19, -35, 40, 26, '#5ad8ff'); ro(c, 82, -2, 32, 16, 4, '#2a2740', 3); for (const x of [88, 108]) re(c, x, -20, 3, 20, INK); bo(c, 98, 6, 3, '#6cf08a', 0); },
    cama(c, w, h) { mue(c, w, h, 12, '#f4f4fa', '#8a5a34', 12); ro(c, 12, -2, w - 24, 34, 12, '#fff', 3); ro(c, 6, 40, w - 12, h - 56, 10, '#e0662a', 3); re(c, 9, 52, w - 18, 9, '#ffd23a'); },
    placard(c, w, h) { re(c, 4, h - 4, w - 6, 10, 'rgba(6,4,18,.28)'); ro(c, 3, -44, w - 6, h + 40, 6, '#a86a3a'); re(c, w / 2 - 2, -42, 4, h + 34, INK); for (const x of [-9, 9]) bo(c, w / 2 + x, 8, 3.5, '#ffd23a', 2); },
    cantero(c, w, h) { mue(c, w, h, 8, '#6b4126', '#4a2a16'); for (let i = 0; i < w / 32 - .5; i++) { const x = 18 + i * 32; bo(c, x, 14, 12, i % 2 ? '#6cc04a' : '#3f9a3a'); if (i % 2) bo(c, x + 3, 10, 5, '#e5352b', 2); } },
    arco(c, w, h) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 12; i++) { c.moveTo(6 + i * 15, -26); c.lineTo(6 + i * 15, 44); } for (let j = 0; j < 6; j++) { c.moveTo(6, -24 + j * 14); c.lineTo(w - 6, -24 + j * 14); } c.stroke(); c.beginPath(); c.moveTo(6, 52); c.lineTo(6, -26); c.lineTo(w - 6, -26); c.lineTo(w - 6, 52); st(c, 13); c.beginPath(); c.moveTo(6, 52); c.lineTo(6, -26); c.lineTo(w - 6, -26); c.lineTo(w - 6, 52); st(c, 7, '#fff'); },
    banco(c, w, h) { mue(c, w, h, 12, '#c98f52', '#8a5a30'); c.save(); c.translate(26, 4); drawItem(c, 'pelota', 17, 0); c.restore(); },
    auto(c, w, h) { re(c, 8, h - 10, w - 12, 16, 'rgba(6,4,18,.35)'); for (const [x, y] of [[4, 30], [w - 16, 30], [4, h - 58], [w - 16, h - 58]]) ro(c, x, y, 12, 34, 5, '#1b1826', 0); ro(c, 10, -2, w - 20, h - 6, 26, '#e8c33a', 5); ro(c, 22, 42, w - 44, 30, 10, '#a8def2'); ro(c, 22, 76, w - 44, 62, 10, '#f4d65a', 3); ro(c, 24, 142, w - 48, 20, 8, '#a8def2'); for (const x of [26, w - 26]) { bo(c, x, 8, 8, '#fff3b0', 3); bo(c, x, h - 16, 6, '#d8382e', 3); } },
    tablero(c, w, h) { ro(c, 8, -30, 48, 62, 6, '#c9ced9'); for (let i = 0; i < 4; i++) ro(c, 14 + i * 10, -14, 7, 18, 2, '#3a3650', 0); c.beginPath(); c.moveTo(34, 8); c.lineTo(26, 20); c.lineTo(32, 20); c.lineTo(29, 30); c.lineTo(40, 16); c.lineTo(34, 16); c.closePath(); c.fillStyle = '#ffd23a'; c.fill(); st(c, 2.5); },
    inodoro(c, w, h) { ro(c, 14, -26, 36, 28, 6, '#fff'); c.beginPath(); c.ellipse(32, 24, 21, 25, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); st(c, 4); c.beginPath(); c.ellipse(32, 24, 12, 15, 0, 0, TAU); c.fillStyle = '#8fd4f2'; c.fill(); st(c, 3); },
    bacha(c, w, h) { mue(c, w, h, 14, '#fff', '#b8c4d2', 14); c.beginPath(); c.ellipse(32, 14, 18, 12, 0, 0, TAU); c.fillStyle = '#8fd4f2'; c.fill(); st(c, 3); re(c, 29, -10, 6, 16, '#8a90a0'); }
  };
  const tapa = (c, x, y, ab) => { c.save(); c.translate(x, y); ro(c, -27, -21, 54, 42, 6, ab ? '#0c0814' : '#6a4a30', 5); if (!ab) { for (const e of [-13, 0, 13]) re(c, e - 1.5, -18, 3, 36, 'rgba(20,10,6,.55)'); bo(c, 17, 0, 4.5, '#c9ced9', 2.5); } c.restore(); };

  function mapa() {
    if (MAPA) return MAPA; MAPA = document.createElement('canvas'); MAPA.width = W * T * Z; MAPA.height = H * T * Z; const c = MAPA.getContext('2d'), R = rnd(909), es = (i, j) => i < 0 || j < 0 || i >= W || j >= H || G[j * W + i] === 1; c.scale(Z, Z); re(c, 0, 0, W * T, H * T, '#1c3a2a'); for (let i = 0; i < 900; i++) bo(c, R() * W * T, R() * H * T, 10 + R() * 20, R() < .5 ? 'rgba(40,84,54,.5)' : 'rgba(12,30,24,.5)', 0);
    /* pasillos de lajas y pisos */
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (!es(i, j)) { re(c, i * T, j * T, T + 1, T + 1, '#a99f92'); ro(c, i * T + 3, j * T + 3, 34, 27, 6, '#b9afa2', 0); ro(c, i * T + 40, j * T + 3, 21, 27, 6, '#9d9386', 0); ro(c, i * T + 3, j * T + 33, 22, 28, 6, '#a0968a', 0); ro(c, i * T + 28, j * T + 33, 33, 28, 6, '#b3a99b', 0); }
    ROOMS.forEach(([n, x, y, w, h], r) => { c.save(); c.translate(x * T, y * T); c.beginPath(); c.rect(0, 0, w * T, h * T); c.clip(); PI[r](c, w * T, h * T); c.restore(); });
    /* sombra que tira la pared de arriba */
    for (let j = 1; j < H; j++) for (let i = 0; i < W; i++) if (!es(i, j) && es(i, j - 1)) { const g = c.createLinearGradient(0, j * T, 0, j * T + 26); g.addColorStop(0, 'rgba(10,6,26,.42)'); g.addColorStop(1, 'rgba(10,6,26,0)'); c.fillStyle = g; c.fillRect(i * T, j * T, T, 26); }
    /* paredes y ligustrinas */
    const pared = (i, j) => { let v = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (!es(i + a, j + b)) { v = Math.max(v, 1); const r = RO[(j + b) * W + i + a]; if (AF.includes(r)) v = 2; } return v; };
    const FR = ['#d8a878', '#e8dcc0', '#d8b48a', '#a8acb8', '', '', '#b49ad8', '', '', '#b8bcc8', '#c4ece8'];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      if (!es(i, j)) continue; const v = pared(i, j); if (!v) continue; const x = i * T, y = j * T, f = !es(i, j + 1);
      if (v === 2) { re(c, x, y, T + 1, T + 1, '#2f7a3a'); for (let k = 0; k < 9; k++) bo(c, x + 6 + R() * 52, y + 6 + R() * 50, 8 + R() * 7, ['#3f9448', '#276a34', '#4aa552'][k % 3], 0); if (f) { re(c, x, y + 36, T + 1, 28, '#1d5530'); for (let k = 0; k < 5; k++) bo(c, x + 8 + k * 12, y + 37 + R() * 5, 9, '#2f7a3a', 0); } }
      else { re(c, x, y, T + 1, T + 1, '#54384e'); re(c, x, y, T + 1, 3, 'rgba(255,255,255,.05)'); if (f) { const r = RO[(j + 1) * W + i], col = FR[r] || '#cbb89c'; re(c, x, y + 22, T + 1, 42, col); re(c, x, y + 56, T + 1, 8, shade(col, -.3)); re(c, x, y + 20, T + 1, 4, INK); } }
    }
    c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (es(i, j)) { const x = i * T, y = j * T; if (!es(i + 1, j)) { c.moveTo(x + T, y); c.lineTo(x + T, y + T); } if (!es(i - 1, j)) { c.moveTo(x, y); c.lineTo(x, y + T); } if (!es(i, j + 1)) { c.moveTo(x, y + T); c.lineTo(x + T, y + T); } if (!es(i, j - 1)) { c.moveTo(x, y); c.lineTo(x + T, y); } } c.stroke();
    ROOMS.forEach(([n, x, y, w, h]) => { c.globalAlpha = .3; txt(c, n.toUpperCase(), (x + w / 2) * T, (y + h) * T - 34, 38, '#fff', { st: 8, mw: w * T - 40 }); c.globalAlpha = 1; });
    for (const [x, y] of TAPAS) tapa(c, x * T + 32, y * T + 32); OBJ.slice().sort((a, b) => a[2] - b[2]).forEach(([k, x, y, w, h]) => { c.save(); c.translate(x * T, y * T); MU[k](c, w * T, h * T); c.restore(); });
    c.save(); c.translate(44 * T, 27 * T); re(c, 0, 0, 0, 0, INK); c.restore(); return MAPA;
  }
  const COPAS = OBJ.filter(o => o[0] === 'arbol').map(o => [o[1] * T + 32, o[2] * T - 24]);
  /* k: qué tan transparente, por si alguien queda abajo */
  const copa = (c, x, y, t, k) => { c.save(); c.globalAlpha = k; c.translate(x + Math.sin(t * .02 + x) * 3, y); for (const [a, b, r, f] of [[0, 8, 62, '#1f5c30'], [-34, 6, 40, '#2f7a3a'], [36, 4, 42, '#2f7a3a'], [0, -26, 50, '#3f9448'], [-14, -34, 24, '#5ab860']]) bo(c, a, b, r, f, f === '#1f5c30' ? 6 : 0); c.restore(); };
  return { mapa, Z, COPAS, copa, tapa, olvida() { MAPA = null; } };
})();
