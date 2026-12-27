/* ===== ESCENARIOS (dibujados por código, con capas de parallax) ===== */
const VW = 1280, VH = 720, GY = 604, LW = 2700, LU = 900, LD = 170;
const STAGES = [
  { id: 'canchita', name: 'La canchita', rim: '#cfeeff', amb: 'rgba(20,50,90,.10)' },
  { id: 'terraza', name: 'La terraza', rim: '#ffd7a0', amb: 'rgba(255,120,40,.09)' },
  { id: 'subte', name: 'El subte', rim: '#eafff4', amb: 'rgba(20,70,70,.10)' }
];
const stageCache = {};
function rnd(seed) { let a = seed; return () => { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; }; }
function layer(k, f) { const cv = document.createElement('canvas'); cv.width = LW; cv.height = LU + LD; const c = cv.getContext('2d'); c.translate(LW / 2, LU); c.lineJoin = 'round'; f(c); return { k, cv }; }
function glow(c, x, y, r, col) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
function skyline(c, R, col, win, h0, h1, base, tanks) {
  for (let x = -LW / 2; x < LW / 2;) {
    const w = 70 + R() * 110, h = h0 + R() * (h1 - h0); c.fillStyle = col; c.fillRect(x, base - h, w, h + 400);
    if (tanks && R() < .5) { c.fillRect(x + w * .3, base - h - 34, 40, 34); c.fillRect(x + w * .3 + 6, base - h - 42, 28, 10); }
    if (R() < .4) c.fillRect(x + w * .7, base - h - 50, 3, 50);
    c.fillStyle = win; for (let yy = base - h + 16; yy < base - 14; yy += 24) for (let xx = x + 10; xx < x + w - 14; xx += 20) if (R() < .42) c.fillRect(xx, yy, 9, 12);
    x += w + R() * 14;
  }
}
function buildStage(id) {
  if (stageCache[id]) return stageCache[id];
  const R = rnd(id.length * 7919 + 13), S = { L: [] };
  if (id === 'canchita') {
    S.sky = ['#07182e', '#0e3d56', '#2a7f86'];
    S.L.push(layer(.18, c => { c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 120; i++) c.fillRect(R() * LW - LW / 2, -LU + R() * 520, 2, 2); skyline(c, R, '#0c2c42', 'rgba(255,214,110,.55)', 150, 420, -70, false); }));
    S.L.push(layer(.42, c => {
      for (const x of [-900, -300, 300, 900]) { c.fillStyle = '#0a1f2c'; c.fillRect(x - 7, -640, 14, 640); c.fillRect(x - 74, -672, 148, 60); glow(c, x, -640, 330, 'rgba(220,245,255,.42)'); c.fillStyle = '#f7fdff'; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { c.beginPath(); c.arc(x - 52 + i * 35, -656 + j * 28, 11, 0, TAU); c.fill(); } }
    }));
    S.crowd = { k: .62, y: -78, n: 46, cols: ['#e5352b', '#6cc4ee', '#f6b81a', '#f5f5f2', '#1f8a4c', '#7a3fb5'] };
    S.L.push(layer(.7, c => { // alambrado
      c.strokeStyle = 'rgba(210,235,240,.26)'; c.lineWidth = 2; c.beginPath(); for (let x = -LW; x < LW; x += 26) { c.moveTo(x, -330); c.lineTo(x + 310, -20); c.moveTo(x, -20); c.lineTo(x + 310, -330); } c.save(); c.beginPath(); c.rect(-LW / 2, -330, LW, 312); c.clip(); c.beginPath(); for (let x = -LW; x < LW; x += 26) { c.moveTo(x, -330); c.lineTo(x + 310, -20); c.moveTo(x, -20); c.lineTo(x + 310, -330); } c.stroke(); c.restore();
      c.fillStyle = '#a9bcc2'; c.fillRect(-LW / 2, -336, LW, 9); for (let x = -LW / 2; x < LW / 2; x += 300) { c.fillRect(x, -345, 11, 345); }
      const ads = [['KIOSCO EL TÍO', '#e5352b', '#fff'], ['PICADO JUEVES 21 HS', '#f6b81a', '#14121c'], ['PARTY CON LOS PIBES', '#1f6fd6', '#fff'], ['SE ALQUILAN PECHERAS', '#f5f5f2', '#14121c'], ['PANCHOS 2X1', '#1f8a4c', '#fff']];
      let i = 0; for (let x = -LW / 2; x < LW / 2; x += 340) { const a = ads[i++ % 5]; c.fillStyle = INK; c.fillRect(x - 4, -86, 332, 78); c.fillStyle = a[1]; c.fillRect(x, -82, 324, 70); c.fillStyle = a[2]; c.font = '30px "Bowlby One",Impact,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(a[0], x + 162, -46, 300); }
    }));
    S.L.push(layer(1, c => { const g = c.createLinearGradient(0, -24, 0, LD); g.addColorStop(0, '#1d7a48'); g.addColorStop(1, '#0f5434'); c.fillStyle = g; c.fillRect(-LW / 2, -24, LW, LD + 30); for (let i = -14; i < 14; i++) if (i % 2) { c.fillStyle = 'rgba(255,255,255,.055)'; c.beginPath(); c.moveTo(i * 130, -24); c.lineTo(i * 130 + 130, -24); c.lineTo(i * 170 + 170, LD); c.lineTo(i * 170, LD); c.fill(); } c.fillStyle = 'rgba(255,255,255,.88)'; c.fillRect(-LW / 2, 52, LW, 9); c.beginPath(); c.ellipse(0, 56, 330, 62, 0, 0, TAU); c.lineWidth = 8; c.strokeStyle = 'rgba(255,255,255,.88)'; c.stroke(); c.fillRect(-5, -24, 9, 80); }));
  } else if (id === 'terraza') {
    S.sky = ['#3b2a6b', '#d8557a', '#ffc46b'];
    S.L.push(layer(.12, c => { glow(c, 220, -250, 420, 'rgba(255,240,180,.85)'); c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(220, -250, 78, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,225,200,.35)'; for (let i = 0; i < 16; i++) { c.beginPath(); c.ellipse(R() * LW - LW / 2, -600 + R() * 300, 120 + R() * 140, 9 + R() * 10, 0, 0, TAU); c.fill(); } }));
    S.L.push(layer(.26, c => skyline(c, R, '#8a3f73', 'rgba(255,220,130,.5)', 140, 330, -110, true)));
    S.L.push(layer(.42, c => skyline(c, R, '#552a5c', 'rgba(255,205,110,.6)', 60, 220, -90, true)));
    S.L.push(layer(.72, c => { // medianera + parrilla + mesa
      c.fillStyle = '#b5573f'; c.fillRect(-LW / 2, -190, LW, 200); c.strokeStyle = 'rgba(70,20,30,.35)'; c.lineWidth = 3; for (let y = 0; y < 10; y++) { c.beginPath(); c.moveTo(-LW / 2, -190 + y * 20); c.lineTo(LW / 2, -190 + y * 20); c.stroke(); c.beginPath(); for (let x = -LW / 2 + (y % 2) * 24; x < LW / 2; x += 48) { c.moveTo(x, -190 + y * 20); c.lineTo(x, -170 + y * 20); } c.stroke(); }
      c.fillStyle = '#e8cfae'; c.fillRect(-LW / 2, -204, LW, 18); c.fillStyle = INK; c.fillRect(-LW / 2, -186, LW, 4);
      // parrilla de material
      c.fillStyle = INK; c.fillRect(-566, -326, 252, 330); c.fillStyle = '#e9dcc6'; c.fillRect(-560, -320, 240, 322); c.beginPath(); c.moveTo(-572, -318); c.lineTo(-470, -430); c.lineTo(-410, -430); c.lineTo(-308, -318); c.fillStyle = '#d9c8ac'; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.fillRect(-462, -560, 44, 134); c.strokeRect(-462, -560, 44, 134); c.fillStyle = '#2b1a1e'; c.fillRect(-540, -270, 200, 130); glow(c, -440, -160, 130, 'rgba(255,120,30,.9)'); c.save(); c.translate(-440, -140); c.scale(.8, .8); c.fillStyle = '#9a3b22'; for (const x of [-80, -20, 44, 92]) { c.beginPath(); c.ellipse(x, -34, 32, 13, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.stroke(); } c.beginPath(); for (let x = -118; x < 120; x += 14) { c.moveTo(x, -20); c.lineTo(x, -8); } c.lineWidth = 4; c.stroke(); c.fillStyle = INK; c.fillRect(-124, -22, 248, 5); c.restore();
      // mesa
      c.fillStyle = INK; c.fillRect(296, -112, 388, 22); c.fillStyle = '#f5f5f2'; c.fillRect(300, -108, 380, 34); c.fillStyle = '#e5352b'; for (let x = 0; x < 19; x += 2) c.fillRect(300 + x * 20, -108, 20, 17); for (let x = 1; x < 19; x += 2) c.fillRect(300 + x * 20, -91, 20, 17); c.fillStyle = '#5b3420'; c.fillRect(326, -76, 16, 80); c.fillRect(638, -76, 16, 80);
      for (const [x, k] of [[350, 'birra'], [420, 'pizza'], [505, 'mate'], [575, 'empanada'], [636, 'birra']]) { c.save(); c.translate(x, -134); drawItem(c, k, 24, 0); c.restore(); }
      for (const x of [-1000, -780, -120, 90, 860, 1080]) { c.fillStyle = INK; c.fillRect(x - 31, -62, 62, 66); c.fillStyle = '#c9683c'; c.fillRect(x - 26, -58, 52, 60); c.fillStyle = '#c9683c'; c.fillRect(x - 32, -64, 64, 14); for (let i = 0; i < 9; i++) { c.save(); c.translate(x, -62); c.rotate(-1.1 + i * .27); c.fillStyle = i % 2 ? '#2f7a4a' : '#205c3a'; c.beginPath(); c.ellipse(0, -46, 11, 48, 0, 0, TAU); c.fill(); c.restore(); } }
    }));
    S.lights = 1;
    S.L.push(layer(1, c => { const g = c.createLinearGradient(0, -20, 0, LD); g.addColorStop(0, '#c98a63'); g.addColorStop(1, '#8a4c44'); c.fillStyle = g; c.fillRect(-LW / 2, -20, LW, LD + 30); c.strokeStyle = 'rgba(70,24,34,.4)'; c.lineWidth = 3; for (const y of [-20, 2, 34, 78, 134]) { c.beginPath(); c.moveTo(-LW / 2, y); c.lineTo(LW / 2, y); c.stroke(); } c.beginPath(); for (let i = -26; i < 27; i++) { c.moveTo(i * 74, -20); c.lineTo(i * 118, LD); } c.stroke(); }));
  } else {
    S.sky = ['#0a1c20', '#12343a', '#12343a'];
    S.L.push(layer(.5, c => { // túnel y pared
      c.fillStyle = '#d7e3d5'; c.fillRect(-LW / 2, -560, LW, 580); c.strokeStyle = 'rgba(40,80,76,.22)'; c.lineWidth = 2; for (let y = -560; y < 0; y += 28) { c.beginPath(); c.moveTo(-LW / 2, y); c.lineTo(LW / 2, y); c.stroke(); } for (let x = -LW / 2; x < LW / 2; x += 46) { c.beginPath(); c.moveTo(x, -560); c.lineTo(x, 0); c.stroke(); }
      c.fillStyle = '#1f7a6d'; c.fillRect(-LW / 2, -420, LW, 26); c.fillRect(-LW / 2, -96, LW, 100); c.fillStyle = '#0a1c20'; c.fillRect(-LW / 2, -LU, LW, 345);
      for (let x = -1100; x < 1200; x += 620) { c.fillStyle = INK; c.fillRect(x - 176, -372, 352, 84); c.fillStyle = '#12544d'; c.fillRect(x - 170, -366, 340, 72); c.fillStyle = '#fff'; c.font = '38px "Bowlby One",Impact,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LOS PIBES', x + 24, -330); c.fillStyle = '#f6b81a'; c.beginPath(); c.arc(x - 134, -330, 25, 0, TAU); c.fill(); c.fillStyle = INK; c.fillText('P', x - 134, -329); }
      const ps = [['#e5352b', 'HOY PELEA'], ['#1f6fd6', 'SE BUSCA RIVAL'], ['#f6b81a', 'CLASES DE BOXEO']]; let i = 0; for (let x = -800; x < 1200; x += 620) { const q = ps[i++ % 3]; c.fillStyle = INK; c.fillRect(x - 64, -364, 128, 190); c.fillStyle = q[0]; c.fillRect(x - 58, -358, 116, 178); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, -290, 34, 0, TAU); c.fill(); c.fillStyle = INK; c.font = '16px "Bowlby One",Impact,sans-serif'; c.fillText(q[1], x, -212, 106); c.fillRect(x - 30, -238, 60, 6); }
    }));
    S.train = 1;
    S.L.push(layer(.86, c => { for (let x = -1150; x <= 1200; x += 460) { c.fillStyle = INK; c.fillRect(x - 31, -LU, 62, LU); const g = c.createLinearGradient(x - 26, 0, x + 26, 0); g.addColorStop(0, '#2f9484'); g.addColorStop(.5, '#1f7a6d'); g.addColorStop(1, '#0f4a44'); c.fillStyle = g; c.fillRect(x - 26, -LU, 52, LU); c.fillStyle = '#f6b81a'; c.fillRect(x - 26, -170, 52, 16); c.fillStyle = INK; c.fillRect(x - 26, -154, 52, 4); } c.fillStyle = '#0c2529'; c.fillRect(-LW / 2, -LU, LW, 330); for (let x = -1000; x < 1200; x += 400) { c.fillStyle = '#fbfff2'; c.fillRect(x - 100, -566, 200, 12); glow(c, x, -556, 300, 'rgba(236,255,240,.30)'); } }));
    S.L.push(layer(1, c => { const g = c.createLinearGradient(0, -26, 0, LD); g.addColorStop(0, '#8d9a98'); g.addColorStop(1, '#4e5f61'); c.fillStyle = g; c.fillRect(-LW / 2, -26, LW, LD + 30); c.fillStyle = '#f6b81a'; c.fillRect(-LW / 2, -26, LW, 14); c.fillStyle = 'rgba(0,0,0,.28)'; for (let x = -LW / 2; x < LW / 2; x += 18) c.fillRect(x, -23, 8, 8); c.strokeStyle = 'rgba(20,36,40,.35)'; c.lineWidth = 3; for (const y of [8, 52, 112]) { c.beginPath(); c.moveTo(-LW / 2, y); c.lineTo(LW / 2, y); c.stroke(); } c.beginPath(); for (let i = -14; i < 15; i++) { c.moveTo(i * 130, -12); c.lineTo(i * 200, LD); } c.stroke(); }));
  }
  return stageCache[id] = S;
}
function drawStage(c, idx, cam, t, hype) {
  const S = buildStage(STAGES[idx].id);
  const g = c.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, S.sky[0]); g.addColorStop(.55, S.sky[1]); g.addColorStop(1, S.sky[2]); c.fillStyle = g; c.fillRect(0, 0, VW, VH);
  c.save(); c.translate(VW / 2, GY + cam.y * cam.z); c.scale(cam.z, cam.z);
  S.L.forEach((L, i) => {
    const ox = -cam.x * L.k;
    if (S.crowd && i === 2) crowd(c, S.crowd, -cam.x * S.crowd.k, t, hype);
    if (S.train && i === 1) train(c, -cam.x * .62, t);
    c.drawImage(L.cv, ox - LW / 2, -LU);
    if (S.lights && i === 3) bulbs(c, ox, t);
  });
  c.restore();
}
function crowd(c, C, ox, t, hype) {
  const R = rnd(4242);
  for (let r = 0; r < 2; r++) for (let i = 0; i < C.n; i++) {
    const x = -1200 + i * 53 + R() * 22 + r * 26 + ox, ph = R() * 6, sz = .85 + R() * .3, col = C.cols[R() * 6 | 0], up = R() < .3 + hype * .5; if (x < -860 || x > 860) continue;
    const j = Math.abs(Math.sin(t * (.07 + hype * .1) + ph)) * (6 + hype * 26), y = C.y - r * -34 - 66 - j;
    c.fillStyle = r ? shade(col, -.35) : shade(col, -.58); c.beginPath(); c.roundRect(x - 20 * sz, y, 40 * sz, 130, 14); c.fill();
    if (up) { c.fillRect(x - 23 * sz, y - 38, 9, 48); c.fillRect(x + 14 * sz, y - 38, 9, 48); }
    c.fillStyle = r ? '#5b4038' : '#38282a'; c.beginPath(); c.arc(x, y - 14, 16 * sz, 0, TAU); c.fill();
  }
}
function bulbs(c, ox, t) {
  c.strokeStyle = '#2b1a2a'; c.lineWidth = 3; const cols = ['#ffe27a', '#ff8a6a', '#8fe3ff', '#b8ff9a'];
  for (let s = -3; s < 3; s++) { const x0 = s * 420 + ox, x1 = x0 + 420; c.beginPath(); c.moveTo(x0, -470); c.quadraticCurveTo(x0 + 210, -370, x1, -470); c.stroke(); for (let i = 1; i < 8; i++) { const k = i / 8, x = lerp(x0, x1, k), y = -470 + 200 * k * (1 - k), on = Math.sin(t * .05 + i * 2 + s) > -.75; c.fillStyle = on ? cols[(i + s + 9) % 4] : '#5a4a50'; if (on) { c.globalAlpha = .25; c.beginPath(); c.arc(x, y + 8, 20, 0, TAU); c.fill(); c.globalAlpha = 1; } c.beginPath(); c.arc(x, y + 8, 8, 0, TAU); c.fill(); } }
  for (let i = 0; i < 9; i++) { const k = ((t * .004 + i / 9) % 1); c.globalAlpha = .22 * (1 - k); c.fillStyle = '#fff'; c.beginPath(); c.arc(-440 + ox + Math.sin(k * 6 + i) * 26, -560 - k * 260, 22 + k * 60, 0, TAU); c.fill(); } c.globalAlpha = 1;
}
function train(c, ox, t) {
  const T = 1500, k = t % T; if (k > 420) return; const x = -5200 + k * 26 + ox;
  for (let i = 0; i < 4; i++) { const a = x + i * 900; if (a > 1100 || a < -2000) continue; c.fillStyle = INK; c.fillRect(a - 5, -346, 880, 330); c.fillStyle = '#d9b42c'; c.fillRect(a, -340, 870, 318); c.fillStyle = '#c23a2f'; c.fillRect(a, -130, 870, 40); c.fillStyle = '#fff6cf'; for (let w = 0; w < 6; w++) { c.fillRect(a + 30 + w * 140, -300, 104, 130); c.fillStyle = '#5a4b3c'; c.beginPath(); c.arc(a + 84 + w * 140, -214, 20, 0, TAU); c.fill(); c.fillRect(a + 60 + w * 140, -196, 48, 26); c.fillStyle = '#fff6cf'; } }
}
