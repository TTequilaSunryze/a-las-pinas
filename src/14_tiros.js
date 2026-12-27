/* ===== A LOS TIROS: MOTOR (determinista) =====
   Duelos cortos a los tiros. El que pierde la ronda elige una carta y se vuelve más fuerte.
   Medidas en px, el centro de la pantalla es (0, 0) y la y crece hacia abajo.
   Usa decimales, pero solo + - * / y raíz: dan lo mismo en todas las PCs. Nada de seno ni azar externo adentro de step().
   Botones de cada cuadro: 6 bits de acciones y 10 de puntería (1024 direcciones). Eligiendo carta, la puntería dice qué carta señala el mouse. */
const Tiros = (() => {
  const L = 1, R = 2, J = 4, F = 8, X = 16, D = 32, AN = 1024, RAD = 28, GR = .62, HX = 640, HY = 360;
  const DIR = Array.from({ length: AN }, (_, a) => [Math.round(Math.cos(a * Math.PI * 2 / AN) * 1e4) / 1e4, Math.round(Math.sin(a * Math.PI * 2 / AN) * 1e4) / 1e4]);
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, to = (v, t, k) => v < t ? Math.min(t, v + k) : Math.max(t, v - k), len = (x, y) => Math.sqrt(x * x + y * y);
  const emit = (s, k, o) => s.ev.push(Object.assign({ k }, o));
  const rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; };

  /* ---------- cartas ----------
     r: 0 común, 1 rara, 2 muy rara · t: qué hace · s: números que se muestran [texto, 1 bueno / 0 malo] · f: cómo cambia al personaje · mx: cuántas veces puede salirte */
  const base = () => ({ hp: 100, sp: 1, jp: 0, sz: 1, dmg: 55, bs: 1, am: 3, rl: 110, fr: 17, n: 1, sd: 0, bg: 1, bn: 0, ls: 0, po: 0, sl: 0, hm: 0, ex: 0, dr: 0, gw: 0, kb: 1, bi: 1, bu: 1, bc: 240, be: 0, rg: 0, rv: 0, dc: 0, fg: 0, tr: 0, tb: 0, si: 0, lb: 0, ra: 0, hu: 0, onda: 0, hielo: 0, tele: 0, bomba: 0, cura: 0, carga: 0, sierra: 0, radar: 0, contra: 0 });
  const CARDS = [
    { n: 'Pelota pulpo', ic: 'pelota', c: '#e8574a', r: 0, t: 'Las balas pican en las paredes.', s: [['+2 rebotes', 1], ['+15% daño', 1], ['+0,3 s de recarga', 0]], f: q => { q.bn += 2; q.dmg *= 1.15; q.rl += 18; } },
    { n: 'Choripán completo', ic: 'chori', c: '#d9772b', r: 0, t: 'Más vida y más panza: sos más grande.', s: [['+60% vida', 1]], f: q => { q.hp *= 1.6; } },
    { n: 'Mate infinito', ic: 'mate', c: '#5a9e4b', r: 1, t: 'Vas recuperando vida todo el tiempo.', s: [['+5 de vida por segundo', 1], ['+15% vida', 1]], f: q => { q.rg += 5; q.hp *= 1.15; } },
    { n: 'Chancla de la vieja', ic: 'chancla', c: '#ff7ab8', r: 1, t: 'Las balas doblan para buscar al rival.', s: [['Balas que persiguen', 1], ['-25% daño', 0], ['-15% velocidad de bala', 0]], f: q => { q.hm += 1; q.dmg *= .75; q.bs *= .85; } },
    { n: 'Pirotecnia', ic: 'boom', c: '#ff5a3a', r: 1, t: 'Las balas explotan donde pegan.', s: [['Explosión', 1], ['Tira 20% más lento', 0]], f: q => { q.ex += 1; q.fr *= 1.2; } },
    { n: 'Fernet puro', ic: 'birra', c: '#7a4a2a', r: 0, t: 'El daño entra de a poco, pero pega mucho más.', s: [['+100% daño', 1], ['Tarda 4 s en hacer efecto', 0]], f: q => { q.po = 1; q.dmg *= 2; } },
    { n: 'Viento polar', ic: 'hielo', c: '#7fd0f5', r: 0, t: 'Al que le pegás queda lento.', s: [['Frena 1,5 s', 1], ['+20% vida', 1]], f: q => { q.sl += 1; q.hp *= 1.2; } },
    { n: 'Taladro del vecino', ic: 'taladro', c: '#c9a23a', r: 1, mx: 2, t: 'Las balas atraviesan paredes.', s: [['Atraviesa', 1], ['+0,3 s de recarga', 0]], f: q => { q.dr += 190; q.rl += 18; } },
    { n: 'Mosquito de enero', ic: 'gota', c: '#c23a4a', r: 1, t: 'Te curás con lo que le sacás al otro.', s: [['Roba 60% del daño', 1], ['+15% daño', 1]], f: q => { q.ls += .6; q.dmg *= 1.15; } },
    { n: 'Manguera', ic: 'chorro', c: '#3aa7e0', r: 1, mx: 1, t: 'Muchísimas balas flojitas.', s: [['+12 balas', 1], ['Tira 5 veces más rápido', 1], ['-65% daño', 0]], f: q => { q.am += 12; q.fr *= .2; q.dmg *= .35; q.sd += 9; } },
    { n: 'Perdigonada', ic: 'perdigon', c: '#b98a5a', r: 1, mx: 1, t: 'Cada tiro sale en abanico.', s: [['+4 balas por tiro', 1], ['+2 balas', 1], ['-55% daño', 0], ['+0,4 s de recarga', 0]], f: q => { q.n += 4; q.am += 2; q.dmg *= .45; q.sd += 24; q.rl += 24; } },
    { n: 'De a tres', ic: 'tres', c: '#e0b43a', r: 0, t: 'Cada vez que tirás salen tres seguidas.', s: [['Ráfaga de 3', 1], ['-35% daño', 0], ['+0,3 s de recarga', 0]], f: q => { q.bu += 2; q.dmg *= .65; q.rl += 18; } },
    { n: 'Pura pinta', ic: 'copa', c: '#e8edf5', r: 0, t: 'Pegás durísimo, pero te bajan de un soplido.', s: [['+120% daño', 1], ['-40% vida', 0]], f: q => { q.dmg *= 2.2; q.hp *= .6; } },
    { n: 'Mano rápida', ic: 'reloj', c: '#6cc4ee', r: 0, t: 'Recargás enseguida.', s: [['-60% de recarga', 1]], f: q => { q.rl *= .4; } },
    { n: 'Bolsillo grande', ic: 'balas', c: '#9aa86a', r: 0, t: 'Entran más balas.', s: [['+4 balas', 1], ['Tira 20% más rápido', 1]], f: q => { q.am += 4; q.fr *= .8; } },
    { n: 'Bocha de fierro', ic: 'bocha', c: '#5d6880', r: 0, t: 'Pocas balas, enormes.', s: [['+130% daño', 1], ['-2 balas', 0], ['+0,4 s de recarga', 0]], f: q => { q.dmg *= 2.3; q.am -= 2; q.rl += 24; } },
    { n: 'Viento a favor', ic: 'flecha', c: '#f0c64a', r: 0, t: 'Las balas van como tren y casi no caen.', s: [['+90% velocidad de bala', 1], ['+15% daño', 1]], f: q => { q.bs *= 1.9; q.bg *= .5; q.dmg *= 1.15; } },
    { n: 'Zapatillas nuevas', ic: 'zapa', c: '#4ad07a', r: 0, t: 'Corrés más y saltás una vez más.', s: [['+35% velocidad', 1], ['+1 salto en el aire', 1], ['+15% vida', 1]], f: q => { q.sp *= 1.35; q.jp += 1; q.hp *= 1.15; } },
    { n: 'Patas de resorte', ic: 'resorte', c: '#b98cff', r: 0, t: 'Saltás en el aire una y otra vez.', s: [['+3 saltos en el aire', 1]], f: q => { q.jp += 3; } },
    { n: 'A dieta', ic: 'pluma', c: '#a6e3c0', r: 1, mx: 2, t: 'Más chico: cuesta pegarte.', s: [['-30% tamaño', 1], ['+15% velocidad', 1]], f: q => { q.sz *= .7; q.sp *= 1.15; } },
    { n: 'Escudo de lata', ic: 'escudo', c: '#8fa3b8', r: 0, t: 'El escudo vuelve antes.', s: [['-35% espera del escudo', 1], ['+25% vida', 1]], f: q => { q.bc *= .65; q.hp *= 1.25; } },
    { n: 'Doble pared', ic: 'escudo2', c: '#6c8ce0', r: 0, t: 'El escudo se activa otra vez solo.', s: [['+1 escudo seguido', 1], ['+20% vida', 1]], f: q => { q.be += 1; q.hp *= 1.2; } },
    { n: '¡Correte!', ic: 'onda', c: '#ffd23a', r: 0, t: 'Al cubrirte, empujás y lastimás a los de cerca.', s: [['30 de daño alrededor', 1], ['+20% vida', 1]], f: q => { q.onda += 1; q.hp *= 1.2; } },
    { n: 'Atajo', ic: 'tele', c: '#a46cff', r: 1, mx: 2, t: 'Al cubrirte, aparecés hacia donde apuntás.', s: [['Teletransporte', 1], ['-20% espera del escudo', 1]], f: q => { q.tele += 1; q.bc *= .8; } },
    { n: 'Bombitas de carnaval', ic: 'bomba', c: '#3ad0c0', r: 0, t: 'Al cubrirte, soltás bombas alrededor.', s: [['5 bombas', 1], ['+20% vida', 1]], f: q => { q.bomba += 1; q.hp *= 1.2; } },
    { n: 'Abrí la heladera', ic: 'hielo2', c: '#bfe6ff', r: 0, t: 'Al cubrirte, congelás a los de cerca.', s: [['Frena 2 s alrededor', 1], ['+25% vida', 1]], f: q => { q.hielo += 1; q.hp *= 1.25; } },
    { n: 'Curita', ic: 'cruz', c: '#ff8a8a', r: 1, t: 'Al cubrirte, te curás.', s: [['+35 de vida por escudo', 1]], f: q => { q.cura += 1; } },
    { n: 'Repuesto', ic: 'recarga', c: '#d8b04a', r: 0, t: 'Al cubrirte, recargás todo.', s: [['Recarga al instante', 1], ['+1 bala', 1]], f: q => { q.carga = 1; q.am += 1; } },
    { n: 'Ventilador de pie', ic: 'sierra', c: '#e04a5a', r: 1, t: 'Al cubrirte, cortás a todo el que se acerque.', s: [['3 s de aspas', 1], ['+15% vida', 1]], f: q => { q.sierra += 1; q.hp *= 1.15; } },
    { n: 'Ojo de tía', ic: 'ojo', c: '#7df09a', r: 1, t: 'Al cubrirte, tirás solo a todos los que ves.', s: [['Tiro automático', 1], ['-15% espera del escudo', 1]], f: q => { q.radar += 1; q.bc *= .85; } },
    { n: 'La próxima duele', ic: 'puno', c: '#ff9a3c', r: 0, t: 'Después de cubrirte, el próximo tiro pega mucho más.', s: [['+120% en el próximo tiro', 1]], f: q => { q.contra += 1; } },
    { n: 'Siete vidas', ic: 'gato', c: '#ffb03a', r: 2, mx: 2, t: 'La primera vez que caés, volvés.', s: [['Revivís una vez', 1], ['-40% vida', 0]], f: q => { q.rv += 1; q.hp *= .6; } },
    { n: 'Bola de nieve', ic: 'crece', c: '#e6f0ff', r: 0, t: 'Cuanto más lejos llega la bala, más pega.', s: [['Crece en el camino', 1]], f: q => { q.gw += 1; } },
    { n: 'Piñata', ic: 'pinata', c: '#ff93d8', r: 1, mx: 2, t: 'Al pegar, la bala se parte en pedacitos.', s: [['4 pedazos', 1]], f: q => { q.fg += 1; } },
    { n: 'Mufa', ic: 'mufa', c: '#6a5a8a', r: 1, t: 'Al que le pegás no puede cubrirse.', s: [['Anula el escudo 2 s', 1], ['+25% vida', 1]], f: q => { q.si += 1; q.hp *= 1.25; } },
    { n: 'Topadora', ic: 'topa', c: '#e8a02a', r: 0, t: 'Las balas empujan todo: rivales y cajas.', s: [['Empuja 3 veces más', 1], ['+45% daño', 1]], f: q => { q.kb *= 3; q.bi *= 3; q.dmg *= 1.45; } },
    { n: 'Calentura', ic: 'fuego', c: '#ff4a3a', r: 1, t: 'Si te pegan, te ponés loco: más rápido y más daño.', s: [['+50% por 3 s', 1], ['+20% vida', 1]], f: q => { q.ra += 1; q.hp *= 1.2; } },
    { n: 'En cuotas', ic: 'tarjeta', c: '#4a90e0', r: 1, mx: 1, t: 'El daño que recibís lo pagás en 4 segundos.', s: [['Daño en cuotas', 1], ['+15% vida', 1]], f: q => { q.dc = 1; q.hp *= 1.15; } },
    { n: 'Humo de asado', ic: 'humo', c: '#8a8f7a', r: 1, t: 'Donde pega la bala queda humo que lastima.', s: [['Humo 3 s', 1], ['-15% daño', 0]], f: q => { q.hu += 1; q.dmg *= .85; } },
    { n: 'Carambola', ic: 'billar', c: '#2f9a5a', r: 1, t: 'Al rebotar, la bala sale para el rival.', s: [['+1 rebote', 1], ['Apunta sola al rebotar', 1]], f: q => { q.bn += 1; q.tb = 1; } },
    { n: 'Pica y pica', ic: 'pica', c: '#f0644a', r: 0, t: 'Cada rebote hace más fuerte a la bala.', s: [['+60% daño por rebote', 1], ['+1 rebote', 1]], f: q => { q.tr += .6; q.bn += 1; } },
    { n: 'La del estribo', ic: 'ultima', c: '#d04a8a', r: 0, t: 'La última bala del cargador pega el triple.', s: [['x3 la última', 1], ['+0,2 s de recarga', 0]], f: q => { q.lb += 1; q.rl += 12; } }
  ];
  CARDS.forEach((c, i) => { c.i = i; });
  const cache = new Map();
  /* de una lista de cartas a los números del personaje. Es siempre el mismo objeto y nadie lo modifica */
  function stats(cs) {
    const k = cs.join(); let q = cache.get(k); if (q) return q; q = base(); for (const c of cs) CARDS[c].f(q);
    q.hp = Math.max(15, Math.round(q.hp)); q.dmg = Math.max(3, q.dmg); q.am = Math.max(1, q.am); q.rl = Math.max(12, Math.round(q.rl)); q.fr = Math.max(2, Math.round(q.fr)); q.bc = Math.max(50, Math.round(q.bc)); q.n = Math.min(17, q.n); q.bs = Math.min(3.6, q.bs);
    q.r = RAD * q.sz * cl(Math.sqrt(Math.sqrt(q.hp / 100)), .82, 1.9); cache.set(k, q); return q;
  }
  function deal(s, p) {
    const L = []; let g = 0;
    while (L.length < 5 && g++ < 400) { const c = CARDS[rnd(s, CARDS.length)]; if (L.includes(c.i) || rnd(s, 100) >= [100, 62, 30][c.r]) continue; if (c.mx && p.cards.filter(k => k === c.i).length >= c.mx) continue; L.push(c.i); }
    return L;
  }

  /* ---------- mapas ----------
     so: paredes [x, y, ancho, alto] desde la esquina · bx: cajas sueltas [x del centro, y del centro, ancho, alto]
     mv: plataformas que van y vienen [x, y, ancho, alto, cuánto en x, cuánto en y, cuadros] · sp: dónde arranca cada uno, izquierda y derecha · c: colores */
  const MAPS = [
    { c: 0, so: [[-330, 190, 660, 200], [-560, 10, 170, 30], [390, 10, 170, 30], [-110, -130, 220, 30]], sp: [[-240, 150], [240, 150], [-475, -30], [475, -30], [-60, -170], [60, -170], [-120, 150], [120, 150]] },
    { c: 1, so: [[-390, 230, 560, 160], [290, 230, 180, 160], [-620, 60, 130, 26]], bx: [[-250, 191, 78, 78], [-250, 47, 78, 210], [-250, -97, 78, 78], [-60, 191, 78, 78], [-60, 47, 78, 210], [-60, -97, 78, 78], [340, 191, 78, 78], [340, 47, 78, 210], [340, -97, 78, 78]], sp: [[-350, 190], [430, 190], [-155, 190], [60, 190], [-560, 20], [130, 190], [-345, 100], [430, 120]] },
    { c: 2, so: [[-600, 120, 300, 40], [300, 120, 300, 40], [-140, 220, 280, 40], [-90, -40, 180, 30], [-420, -120, 120, 26], [300, -120, 120, 26]], sp: [[-450, 80], [450, 80], [-80, 180], [80, 180], [-360, -160], [360, -160], [-550, 80], [550, 80]] },
    { c: 3, so: [[-640, 250, 1280, 140], [-40, 40, 80, 210], [-460, 80, 180, 28], [280, 80, 180, 28], [-150, -110, 300, 28]], sp: [[-420, 210], [420, 210], [-370, 40], [370, 40], [-100, -150], [100, -150], [-560, 210], [560, 210]] },
    { c: 1, so: [[-460, 170, 200, 30], [260, 170, 200, 30], [-130, 280, 260, 80]], bx: [[-360, 140, 60, 60], [-360, 80, 60, 60], [-360, 20, 60, 60], [360, 140, 60, 60], [360, 80, 60, 60], [360, 20, 60, 60], [-60, 240, 80, 80], [60, 240, 80, 80], [0, 175, 200, 50], [0, 120, 60, 60]], sp: [[-430, 130], [430, 130], [-290, 130], [290, 130], [-105, 160], [105, 160], [-360, -40], [360, -40]] },
    { c: 4, so: [[-560, 200, 220, 190], [340, 200, 220, 190], [-520, -90, 140, 26], [380, -90, 140, 26]], mv: [[-110, 150, 220, 28, 180, 0, 420], [-80, -60, 160, 26, 0, 110, 360]], sp: [[-450, 160], [450, 160], [-450, -130], [450, -130], [-520, 160], [520, 160], [-380, 160], [380, 160]] },
    { c: 0, so: [[-640, 270, 520, 120], [120, 270, 520, 120], [-300, 130, 150, 26], [150, 130, 150, 26], [-75, -10, 150, 26], [-470, -10, 150, 26], [320, -10, 150, 26], [-75, 190, 150, 26]], sp: [[-420, 230], [420, 230], [-225, 90], [225, 90], [-395, -50], [395, -50], [-560, 230], [560, 230]] },
    { c: 5, so: [[-50, -110, 100, 330], [-520, 180, 470, 40], [50, 180, 470, 40], [-420, 0, 170, 26], [250, 0, 170, 26], [-600, -130, 130, 26], [470, -130, 130, 26]], sp: [[-330, 140], [330, 140], [-335, -40], [335, -40], [-535, -170], [535, -170], [-460, 140], [460, 140]] },
    { c: 2, so: [[-500, 230, 1000, 160]], bx: [[-150, 200, 60, 60], [-150, 140, 60, 60], [150, 200, 60, 60], [150, 140, 60, 60], [0, 95, 420, 30], [-90, 50, 60, 60], [90, 50, 60, 60], [0, 5, 260, 30], [0, -40, 60, 60]], sp: [[-400, 190], [400, 190], [-300, 190], [300, 190], [-60, 190], [60, 190], [-460, 190], [460, 190]] },
    { c: 4, so: [[-620, 60, 170, 30], [450, 60, 170, 30], [-330, 190, 160, 30], [170, 190, 160, 30], [-90, 60, 180, 30], [-330, -90, 160, 30], [170, -90, 160, 30], [-90, 290, 180, 30]], sp: [[-535, 20], [535, 20], [-250, 150], [250, 150], [-250, -130], [250, -130], [-50, 20], [50, 20]] },
    { c: 3, so: [[-640, 240, 340, 150], [300, 240, 340, 150], [-640, -40, 100, 280], [540, -40, 100, 280]], mv: [[-250, 200, 180, 28, 0, 90, 380], [70, 200, 180, 28, 0, -90, 380], [-90, -110, 180, 26, 210, 0, 520]], sp: [[-430, 200], [430, 200], [-590, -80], [590, -80], [-350, 200], [350, 200], [-500, 200], [500, 200]] },
    { c: 5, so: [[-440, 250, 880, 140], [-440, 60, 40, 190], [400, 60, 40, 190], [-620, 20, 120, 26], [500, 20, 120, 26], [-60, -100, 120, 26]], bx: [[-260, 210, 80, 80], [-260, 130, 80, 80], [260, 210, 80, 80], [260, 130, 80, 80], [0, 195, 50, 110], [-262, 65, 50, 50], [262, 65, 50, 50]], sp: [[-340, 210], [340, 210], [-560, -20], [560, -20], [-120, 210], [120, 210], [-30, -140], [30, -140]] },
    { c: 1, so: [[-210, 120, 420, 34], [-560, 250, 260, 34], [300, 250, 260, 34], [-560, -40, 190, 28], [370, -40, 190, 28], [-100, -190, 200, 28]], sp: [[-430, 210], [430, 210], [-140, 80], [140, 80], [-465, -80], [465, -80], [-60, -230], [60, -230]] }
  ];

  MAPS.forEach(M => { M.t = 0; M.hx = HX; M.hy = HY; });
  /* Mapas grandes: cuantos más juegan, más lugar. Se dibuja la mitad izquierda y la derecha sale espejada. Cada letra son 100 x 100 px:
     # bloque · = piso finito · b y B cajas · c plataforma que cruza el medio · 1 3 5 7 dónde arrancan (sus espejos son 2 4 6 8).
     Con un salto se sube un renglón y se cruzan hasta dos lugares vacíos. */
  const GR4 = [
    [0, '..........|..........|......==..|.1..=.....|===......=|....==..=.|..3....==.|.===..=...|....==..##|##......##'],
    [3, '..........|..........|...===....|.......==.|.1...=...#|===.=....#|......==.#|..b..=..b.|.3##..####|##########'],
    [2, '..........|..........|.....==...|.1..=....c|.===......|.....==..=|........=.|3......=..|==..==...=|...##...##'],
    [4, '..........|1.........|==......==|..=..==...|...=......|.....=..##|.==.....##|...=.3..##|....===...|##.....###'],
    [1, '..........|..........|.......===|.1...=....|.===......|.....==.bB|.......###|.3.==.....|.==..=..==|......====']
  ], GR6 = [
    [0, '.............|.............|.....==......|.1......==...|===.=......==|......==..=..|.........==..|..3..==......|.===....5...#|.....=..===.#|..==...#....#|###....##...#'],
    [3, '.............|.............|..===....==..|.......=.....|.1..==......=|===.......==.|....=.==.....|..=.....=...#|.....=.....##|.3.=....5..##|##..b.####.##|#############'],
    [2, '.............|.............|...==.....=..|.1....=.=...c|.==..=.......|.......=..==.|3.....=......|===.....==..=|...=.......=.|.....=..5.=..|..##...###...|..##...###..#'],
    [5, '.............|.............|.......===...|==...=.......|...=.......=.|.1...=...=..#|====...=....#|.....=.......|3.=...=..5...|##.....####..|##...=.####..|##...........'],
    [4, '.............|.............|1......==...=|==..=.....=..|..=...==.....|....=.......#|.......=.==..|..==.=.......|....=..5.....|3..=..====.##|===........##|.....==....##']
  ], GR8 = [
    [0, '................|................|.....===.....==.|.1......=...=...|===..=.....=....|......==......##|....=.....==..##|..=.....=.......|.....==.....=...|3..=.....=5.....|===.....===...==|#...==......=...|#.......=....7##|##..##..##..####'],
    [3, '................|................|...==.....===...|.1.....=........|.===......=....=|.....==.....==..|........=..=...#|..==......=....#|.....==..=....##|=.......=..=..##|..=......=......|3...=..5..=.b.7.|##....###..####.|################'],
    [2, '................|................|....==.....=....|.1....=..=.....c|.==..=.=.....=..|........==..=...|...=.......=..==|.....==......=..|3.......=..=....|==..=....=.5....|......=...===...|..=....=.......=|....##...=..7.=.|....##..##..###.'],
    [5, '................|................|........==......|...==.=......==.|.....=....=.=...|.1..=......=....|===...=.......==|...=....==..=...|....==.....=....|3.=....=....=.7.|##....=.5..#####|###..=.###.#####|####...###......|####...###......'],
    [1, '................|................|..===......===..|......=..=....7.|.1.=....=.....==|===..==.....=...|....=....=.=....|..==..=......bB.|....=...==..####|3.=...=....=....|==...b..=...5...|....####..====..|..=......=#..#=.|##...=..#.#..#.='],
    [4, '................|................|1......==.......|==..=.....==...c|..=...=..=....=.|....=...=..=....|......==.......#|..==.=.....==..#|5...=..=......##|==.......==.=.##|....=..=.....=##|3..=..7.==.=....|###..###........|###..###..=..=.=']
  ];
  const UN = 100;
  function lee([c, g], t) {
    const R = g.split('|').map(q => q + [...q].reverse().join('')), w = R[0].length, h = R.length, hx = w * UN / 2, hy = h * UN / 2, M = { c, t, hx, hy, so: [], bx: [], mv: [], sp: [] }, B = [];
    R.forEach((q, j) => {
      const y = j * UN - hy; for (let i = 0; i < w; i++) {
        const k = q[i], x = i * UN - hx, m = x + UN / 2; if (k === '#' || k === '=') { let e = i; while (q[e + 1] === k) e++; const W = (e - i + 1) * UN; if (k === '=') M.so.push([x, y, W, 28]); else { const u = B.find(b => b[0] === x && b[2] === W && b[1] + b[3] === y); if (u) u[3] += UN; else B.push([x, y, W, UN]); } i = e; }
        else if (k === 'b') M.bx.push([m, y + UN - 35, 70, 70]); else if (k === 'B') M.bx.push([m, y + UN - 48, 96, 96]); else if (k === 'c' && m < 0) M.mv.push([-110, y, 220, 28, 330, 0, 560]);
        else if (k > '0' && k < '9') M.sp[+k - (m < 0 ? 1 : 0)] = [m, y + UN - 40];
      }
    }); for (const b of B) M.so.push(b); return M;
  }
  [GR4, GR6, GR8].forEach((L, i) => { for (const q of L) MAPS.push(lee(q, i + 1)); });
  const talla = n => n < 3 ? 0 : n < 5 ? 1 : n < 7 ? 2 : 3; // qué tamaño de mapa toca según cuántos juegan

  /* ---------- cuerpos: paredes (im = 0) y cajas ---------- */
  const body = (x, y, w, h, m) => ({ x, y, c: 1, s: 0, vx: 0, vy: 0, w: 0, hx: w / 2, hy: h / 2, im: m ? 1 / m : 0, ii: m ? 12 / (m * (w * w + h * h)) : 0, z: 0 });
  /* dónde está el círculo respecto de la caja: null o [normal x, y, cuánto entró, punto x, y] */
  function touch(b, x, y, r) {
    const dx = x - b.x, dy = y - b.y, lx = dx * b.c + dy * b.s, ly = dy * b.c - dx * b.s, qx = cl(lx, -b.hx, b.hx), qy = cl(ly, -b.hy, b.hy); let nx, ny, pe;
    if (qx === lx && qy === ly) { const ex = b.hx - Math.abs(lx), ey = b.hy - Math.abs(ly); if (ex < ey) { nx = lx < 0 ? -1 : 1; ny = 0; pe = ex + r; } else { nx = 0; ny = ly < 0 ? -1 : 1; pe = ey + r; } }
    else { const ex = lx - qx, ey = ly - qy, d = ex * ex + ey * ey; if (d >= r * r) return null; const l = Math.sqrt(d); nx = ex / l; ny = ey / l; pe = r - l; }
    return [nx * b.c - ny * b.s, nx * b.s + ny * b.c, pe, b.x + qx * b.c - qy * b.s, b.y + qx * b.s + qy * b.c];
  }
  const wake = b => { if (b.im) b.z = 0; };
  function push(b, x, y, jx, jy) { if (!b.im) return; b.z = 0; b.vx += jx * b.im; b.vy += jy * b.im; b.w = cl(b.w + ((x - b.x) * jy - (y - b.y) * jx) * b.ii, -.3, .3); }
  const verts = b => { const ax = b.hx * b.c, ay = b.hx * b.s, bx = -b.hy * b.s, by = b.hy * b.c; return [b.x - ax - bx, b.y - ay - by, b.x + ax - bx, b.y + ay - by, b.x + ax + bx, b.y + ay + by, b.x - ax + bx, b.y - ay + by]; };
  const norm = (b, i) => i === 0 ? [b.s, -b.c] : i === 1 ? [b.c, b.s] : i === 2 ? [-b.s, b.c] : [-b.c, -b.s];
  function sep(A, va, vb) { let bs = -1e9, bi = 0; for (let i = 0; i < 4; i++) { const n = norm(A, i); let m = 1e9; for (let k = 0; k < 8; k += 2) m = Math.min(m, n[0] * (vb[k] - va[i * 2]) + n[1] * (vb[k + 1] - va[i * 2 + 1])); if (m > bs) { bs = m; bi = i; } } return [bs, bi]; }
  function contact(A, B, va, vb, C) {
    const a = sep(A, va, vb); if (a[0] > 0) return; const b = sep(B, vb, va); if (b[0] > 0) return;
    const fl = b[0] > a[0] + .4, P = fl ? B : A, Q = fl ? A : B, vp = fl ? vb : va, vq = fl ? va : vb, i = fl ? b[1] : a[1], n = norm(P, i); let k = 0, m = 1e9;
    for (let j = 0; j < 4; j++) { const q = norm(Q, j), d = q[0] * n[0] + q[1] * n[1]; if (d < m) { m = d; k = j; } }
    let x1 = vq[k * 2], y1 = vq[k * 2 + 1], x2 = vq[(k * 2 + 2) % 8], y2 = vq[(k * 2 + 3) % 8]; const px = vp[i * 2], py = vp[i * 2 + 1], ex = vp[(i * 2 + 2) % 8], ey = vp[(i * 2 + 3) % 8], tx = -n[1], ty = n[0];
    for (const [ox, oy, sx, sy] of [[px, py, -tx, -ty], [ex, ey, tx, ty]]) { const d1 = (x1 - ox) * sx + (y1 - oy) * sy, d2 = (x2 - ox) * sx + (y2 - oy) * sy; if (d1 > 0 && d2 > 0) return; if (d1 > 0) { const t = d1 / (d1 - d2); x1 += (x2 - x1) * t; y1 += (y2 - y1) * t; } else if (d2 > 0) { const t = d2 / (d2 - d1); x2 += (x1 - x2) * t; y2 += (y1 - y2) * t; } }
    for (const [x, y] of [[x1, y1], [x2, y2]]) { const d = (x - px) * n[0] + (y - py) * n[1]; if (d <= 0) C.push({ a: A, b: B, nx: fl ? -n[0] : n[0], ny: fl ? -n[1] : n[1], x, y, pe: -d, pn: 0, pt: 0, mn: 0, mt: 0 }); }
  }
  function bodies(s) {
    const B = s.bx, W = s.so, C = []; for (const b of B) { if (b.z < 40) { b.vy = Math.min(16, b.vy + .5); } }
    if (B.every(b => b.z >= 40)) return; const vb = B.map(verts), vw = W.map(verts), rad = b => b.hx + b.hy;
    for (let i = 0; i < B.length; i++) {
      const a = B[i], ra = rad(a);
      for (let j = i + 1; j < B.length; j++) { const b = B[j], q = ra + rad(b); if ((a.z >= 40 && b.z >= 40) || Math.abs(a.x - b.x) > q || Math.abs(a.y - b.y) > q) continue; const n = C.length; contact(a, b, vb[i], vb[j], C); if (C.length > n && (a.z >= 40 || b.z >= 40)) { const m = a.z >= 40 ? b : a, o = m === a ? b : a; if (m.vx * m.vx + m.vy * m.vy > .7 || m.w * m.w > .0002) wake(o); } }
      if (a.z < 40) for (let j = 0; j < W.length; j++) { const b = W[j]; if (Math.abs(a.x - b.x) > ra + b.hx || Math.abs(a.y - b.y) > ra + b.hy) continue; contact(b, a, vw[j], vb[i], C); }
    }
    for (const c of C) {
      const { a, b, nx, ny } = c, ia = a.z >= 40 ? 0 : a.im, ib = b.z >= 40 ? 0 : b.im, ja = ia ? a.ii : 0, jb = ib ? b.ii : 0, rx = c.x - a.x, ry = c.y - a.y, qx = c.x - b.x, qy = c.y - b.y, ca = rx * ny - ry * nx, cb = qx * ny - qy * nx, ta = rx * nx + ry * ny, tb = qx * nx + qy * ny;
      Object.assign(c, { ia, ib, ja, jb, rx, ry, qx, qy }); const kn = ia + ib + ca * ca * ja + cb * cb * jb, kt = ia + ib + ta * ta * ja + tb * tb * jb; c.mn = kn ? 1 / kn : 0; c.mt = kt ? 1 / kt : 0; c.bi = Math.min(2.4, .16 * Math.max(0, c.pe - .5));
    }
    for (let k = 0; k < 9; k++) for (const c of C) {
      const { a, b, nx, ny, rx, ry, qx, qy, ia, ib, ja, jb } = c, ap = (jx, jy) => { a.vx -= jx * ia; a.vy -= jy * ia; a.w -= (rx * jy - ry * jx) * ja; b.vx += jx * ib; b.vy += jy * ib; b.w += (qx * jy - qy * jx) * jb; };
      let vx = b.vx - b.w * qy - a.vx + a.w * ry, vy = b.vy + b.w * qx - a.vy - a.w * rx; const o = c.pn; c.pn = Math.max(0, o + c.mn * (c.bi - vx * nx - vy * ny)); ap(nx * (c.pn - o), ny * (c.pn - o));
      vx = b.vx - b.w * qy - a.vx + a.w * ry; vy = b.vy + b.w * qx - a.vy - a.w * rx; const t = c.pt, m = .55 * c.pn; c.pt = cl(t - c.mt * (ny * vx - nx * vy), -m, m); ap(ny * (c.pt - t), -nx * (c.pt - t));
    }
    for (const b of B) {
      if (b.z >= 40) continue; b.w = cl(b.w * .995, -.3, .3); b.x += b.vx; b.y += b.vy; const c = b.c - b.s * b.w, q = b.s + b.c * b.w, l = Math.sqrt(c * c + q * q); b.c = c / l; b.s = q / l;
      if (b.vx * b.vx + b.vy * b.vy < .12 && b.w * b.w < .00002) { if (++b.z >= 40) { b.vx = b.vy = b.w = 0; } } else b.z = 0;
    }
    const lim = s.hy + 220; if (B.some(b => b.y > lim)) s.bx = B.filter(b => b.y <= lim);
  }
  /* ¿se ven? */
  function clear(s, x0, y0, x1, y1) {
    for (const G of [s.so, s.bx]) for (const b of G) {
      const ax = x0 - b.x, ay = y0 - b.y, bx = x1 - b.x, by = y1 - b.y, px = ax * b.c + ay * b.s, py = ay * b.c - ax * b.s, dx = bx * b.c + by * b.s - px, dy = by * b.c - bx * b.s - py; let t0 = 0, t1 = 1, ok = true;
      for (const [p, d, h] of [[px, dx, b.hx], [py, dy, b.hy]]) { if (Math.abs(d) < 1e-6) { if (Math.abs(p) > h) { ok = false; break; } continue; } let u = (-h - p) / d, v = (h - p) / d; if (u > v) { const q = u; u = v; v = q; } t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) { ok = false; break; } }
      if (ok) return false;
    }
    return true;
  }

  /* ---------- armar la partida ---------- */
  function make(F, te, rot, op) {
    const n = F.length, tm = Math.max(...te) + 1, s = { f: 0, ph: 'pick', pt: 0, ft: 0, rg: (op.sd | 0) + 11, sq: op.sq ? 1 : 0, tr: op.tr ? 1 : 0, nr: op.tr ? 1e9 : op.nr || 5, np: tm === 2 && !op.tr ? 2 : 1, k: n > 2 ? 1.32 : 1, tl: 2700 + 600 * talla(n), hx: HX, hy: HY, mp: 0, mo: [], rot: rot | 0, rd: 0, pts: Array(tm).fill(0), win: Array(tm).fill(0), w: -1, rw: 0, id: 1, slow: 0, pe: 0, pk: [], p: [], q: [], bx: [], so: [], fx: [], ev: [] };
    const M = MAPS.map((_, i) => i).filter(i => MAPS[i].t === talla(n)); for (let i = M.length - 1; i > 0; i--) { const j = rnd(s, i + 1); [M[i], M[j]] = [M[j], M[i]]; } s.mo = M;
    s.p = F.map((_, i) => ({ te: te[i], x: 0, y: 0, vx: 0, vy: 0, hp: 100, aim: 0, fa: 1, pi: 0, g: 0, cy: 0, jb: 0, wl: 0, wc: 0, aj: 0, am: 3, rl: 0, fr: 0, bu: 0, bw: 0, id: 0, bl: 0, bc: 0, be: 0, bt: 0, inv: 0, po: 0, pr: 0, pb: -1, sl: 0, si: 0, ra: 0, em: 0, sw: 0, rv: 0, hb: 0, out: 0, by: -1, kl: 0, sel: 2, ok: 0, wt: 0, pa: 0, hnd: null, cards: [], st: stats([]) }));
    if (op.dm) { for (const p of s.p) { p.cards = deal(s, p).slice(0, 2); p.st = stats(p.cards); } setup(s); s.ph = 'intro'; return s; } // demostración: arranca con dos cartas
    pick(s, s.tr ? [0] : s.p.map((_, i) => i)); return s;
  }
  /* arranca un mapa nuevo */
  function setup(s) {
    const M = MAPS[s.mo[s.mp % s.mo.length]], k = 1, n = s.p.length, tm = n > 2 && s.p[0].te === s.p[1].te; s.map = s.mo[s.mp % s.mo.length]; s.mp++; s.ft = 0; s.hx = M.hx; s.hy = M.hy;
    s.so = M.so.map(q => body((q[0] + q[2] / 2) * k, (q[1] + q[3] / 2) * k, q[2] * k, q[3] * k)).concat((M.mv || []).map(q => Object.assign(body(0, 0, q[2] * k, q[3] * k), { mv: q }))); s.bx = (M.bx || []).map(q => { const w = q[2] * k, h = q[3] * k, b = body(q[0] * k, q[1] * k, w, h, w * h / 2600); b.z = 30; return b; }); plats(s); s.q = []; s.fx = [];
    s.p.forEach((p, i) => { const j = tm ? (i * 2 < n ? i * 2 : 2 * n - 1 - i * 2) : (i + s.rot + s.rd) % n, q = M.sp[j], S = p.st; Object.assign(p, { x: q[0] * k, y: q[1] * k - 14, vx: 0, vy: 0, hp: S.hp, fa: q[0] < 0 ? 1 : -1, aim: q[0] < 0 ? 0 : 512, g: 0, cy: 0, jb: 0, wl: 0, wc: 0, aj: S.jp, am: S.am, rl: 0, fr: 0, bu: 0, bw: 0, id: 0, bl: 0, bc: 0, be: 0, bt: 0, inv: 0, po: 0, pr: 0, pb: -1, sl: 0, si: 0, ra: 0, em: 0, sw: 0, rv: S.rv, hb: 0, out: 0, by: -1 }); });
    s.rd++;
  }
  function plats(s) { for (const b of s.so) if (b.mv) { const q = b.mv, T = q[6], t = s.ft % T, u = (t * 2 < T ? t : T - t) * 4 / T - 1, e = u * (1.5 - .5 * u * u), x = q[0] + q[2] / 2 + q[4] * e, y = q[1] + q[3] / 2 + q[5] * e; b.vx = s.ft ? x - b.x : 0; b.vy = s.ft ? y - b.y : 0; b.x = x; b.y = y; } }
  function pick(s, L) { s.ph = 'pick'; s.pt = 0; s.pe = 0; s.pk = L; for (const i of L) { const p = s.p[i]; p.hnd = deal(s, p); p.sel = 2; p.ok = 0; p.wt = 0; p.pa = -1; } emit(s, 'elige', { i: L[0] }); }
  /* quiénes están eligiendo ahora: todos juntos, o de a uno si comparten pantalla */
  function active(s) { if (s.ph !== 'pick') return []; const L = s.pk.filter(i => !s.p[i].ok); if (!s.sq || !L.length) return L; const last = s.pk[s.pk.indexOf(L[0]) - 1]; return last !== undefined && s.p[last].wt < 45 ? [] : [L[0]]; }
  function choose(s, i) { const p = s.p[i], c = p.hnd[p.sel]; p.cards = p.cards.concat(c); p.st = stats(p.cards); p.ok = c + 1; p.wt = 0; emit(s, 'carta', { i, a: c }); }
  function picking(s, I) {
    const A = active(s); for (const i of s.pk) if (s.p[i].ok) s.p[i].wt++;
    for (const i of A) {
      const p = s.p[i], v = I[i] | 0, nw = v & ~p.pi & 63, a = v >> 6; p.wt++; if (a !== p.pa) { if (a > 0 && a < 6 && p.sel !== a - 1) { p.sel = a - 1; emit(s, 'sel', { i }); } p.pa = a; }
      if (nw & (L | R)) { p.sel = (p.sel + (nw & R ? 1 : 4)) % 5; emit(s, 'sel', { i }); } if ((nw & (F | J) && p.wt > 38) || p.wt > 1200) choose(s, i);
    }
    s.p.forEach((p, i) => { p.pi = I[i] & 63; }); if (s.pk.every(i => s.p[i].ok) && ++s.pe > 62) { setup(s); s.ph = 'intro'; s.pt = 0; s.pk = []; for (const p of s.p) p.hnd = null; emit(s, 'round', { n: s.rd }); }
  }

  /* ---------- daño ---------- */
  function hurt(s, vi, d, oi, jx, jy, S) {
    const v = s.p[vi]; if (v.out || v.inv > 0 || s.ph !== 'fight') return; const o = oi >= 0 ? s.p[oi] : null; if (o && o.ra > 0) d *= 1.5;
    if ((S && S.po) || v.st.dc) { v.po += d; v.pr = Math.max(v.pr, v.po / 240); v.pb = oi; } else v.hp -= d;
    if (S) { if (S.sl) v.sl = Math.max(v.sl, 90 * S.sl); if (S.si) v.si = Math.max(v.si, 120 * S.si); if (S.ls && o && !o.out) { o.hp = Math.min(o.st.hp, o.hp + d * S.ls); emit(s, 'roba', { i: oi, a: vi }); } }
    v.vx = cl(v.vx + jx, -24, 24); v.vy = cl(v.vy + jy, -22, 22); if (jy < -1) v.g = v.cy = 0; if (v.st.ra) v.ra = 180; v.hb = 9; if (oi >= 0) v.by = oi; emit(s, 'dano', { i: vi, a: oi, x: v.x, y: v.y - v.st.r, n: Math.round(d), f: v.hp <= 0 ? 1 : 0 });
  }
  function boom(s, x, y, r, d, oi, te, S) {
    emit(s, 'boom', { a: s.id++, x, y, r }); s.p.forEach((v, i) => { if (v.te === te || v.out) return; const dx = v.x - x, dy = v.y - y, l = len(dx, dy) || 1, q = l - v.st.r; if (q > r) return; if (v.bl > 0) { emit(s, 'ataja', { i, x: v.x, y: v.y }); return; } const k = 1 - .55 * Math.max(0, q) / r; hurt(s, i, d * k, oi, dx / l * 8 * k, dy / l * 8 * k - 2, S); });
    for (const b of s.bx) { const dx = b.x - x, dy = b.y - y, l = len(dx, dy) || 1, q = l - Math.min(b.hx, b.hy); if (q < r) { const j = 9 * (1 - Math.max(0, q) / r) * (S ? S.bi : 1); push(b, x + dx * .6, y + dy * .6, dx / l * j, dy / l * j - 1); } }
  }

  /* ---------- balas ---------- */
  function bullet(s, i, x, y, dx, dy, d, o) { const p = s.p[i], S = p.st, v = 16.5 * S.bs * (o && o.v || 1); if (s.q.length > 150) return null; const q = Object.assign({ id: s.id++, o: i, te: p.te, x, y, vx: dx * v, vy: dy * v, v, d, l: 260, t: 0, bn: S.bn, dr: S.dr, ch: 0, k: 0, h: 0, S }, o); q.v = v; s.q.push(q); return q; }
  const size = q => q.k ? 9 : cl(3.6 + Math.sqrt(q.d / 55) * 3.2, 4, 21);
  function shoot(s, p, i) {
    const S = p.st, [ax, ay] = DIR[p.aim], last = p.am === 1 && S.lb && p.bu === 0; let d = S.dmg * (last ? 1 + 2 * S.lb : 1) * (p.em ? 1 + 1.2 * S.contra : 1);
    for (let k = 0; k < S.n; k++) { const a = (Math.round(S.sd * (k - (S.n - 1) / 2)) + (S.sd ? rnd(s, 13) - 6 : 0) + 4096) % AN, [c, z] = DIR[a]; bullet(s, i, p.x + ax * p.st.r * .5, p.y + ay * p.st.r * .5, ax * c - ay * z, ax * z + ay * c, d); }
    p.vx -= ax * .9; if (!p.g) p.vy -= ay * .9; p.em = 0; emit(s, 'tiro', { i, x: p.x + ax * (p.st.r + 16), y: p.y + ay * (p.st.r + 16), n: S.dmg * (S.n > 1 ? 2 : 1) > 80 ? 2 : S.dmg < 25 ? 0 : 1 });
  }
  const near = (s, q, x, y, see) => { let b = null, m = 1e9; for (const v of s.p) if (v.te !== q.te && !v.out) { const d = len(v.x - x, v.y - y); if (d < m && (!see || clear(s, x, y, v.x, v.y))) { m = d; b = v; } } return [b, m]; };
  /* la bala pegó en algo: qué deja */
  function land(s, q, nx, ny, vi) {
    const S = q.S; if (q.k) return; if (S.ex) boom(s, q.x, q.y, (62 + 22 * S.ex) * (q.ch ? .6 : 1), q.d * .55, q.o, q.te, S); if (S.hu && !q.ch) s.fx.push({ k: 'humo', x: q.x, y: q.y, r: 62 + 10 * S.hu, l: 180, o: q.o, te: q.te, d: 9 * S.hu });
    if (S.fg && !q.ch) for (let k = 0; k < 2 + S.fg * 2; k++) { const a = rnd(s, AN), [c, z] = DIR[a], w = c * nx + z * ny, x = w < 0 ? c - 2 * w * nx : c, y = w < 0 ? z - 2 * w * ny : z; const f = bullet(s, q.o, q.x + nx * 6, q.y + ny * 6, x, y, q.d * .4, { ch: 1, bn: 0, dr: 0, l: 40, v: .62, te: q.te, S, h: vi >= 0 ? 1 << vi : 0 }); if (f) f.o = q.o; }
    emit(s, 'pega', { a: q.id, x: q.x, y: q.y, n: q.d > 80 ? 2 : q.d < 25 ? 0 : 1 });
  }
  function bullets(s) {
    const lx = s.hx + 90, ly = s.hy + 120, Q = s.q; s.q = [];
    const all = Q.slice(); let n = 0;
    while (n < all.length) {
      const q = all[n++], S = q.S; q.t++; if (--q.l <= 0) { if (q.k) boom(s, q.x, q.y, 74, 34, q.o, q.te, null); continue; }
      if (S.hm && !q.k) { const [t, m] = near(s, q, q.x, q.y); if (t && m < 620 * s.k) { const dx = t.x - q.x, dy = t.y - q.y, l = len(dx, dy) || 1, w = .055 * (1 + S.hm) * q.v; q.vx += dx / l * w; q.vy += dy / l * w; const z = len(q.vx, q.vy) || 1; q.vx *= q.v / z; q.vy *= q.v / z; } }
      q.vy += q.k ? .45 : .15 * S.bg * (S.hm ? .3 : 1); const sp = len(q.vx, q.vy), N = Math.max(1, Math.ceil(sp / 8)), r = size(q); let dead = false;
      for (let k = 0; k < N && !dead; k++) {
        q.x += q.vx / N; q.y += q.vy / N; if (Math.abs(q.x) > lx || q.y > ly || q.y < -ly * 2.2) { dead = true; break; }
        if (!q.k) for (let i = 0; i < s.p.length; i++) {
          const v = s.p[i]; if (v.te === q.te || v.out || q.h >> i & 1) continue; const dx = v.x - q.x, dy = v.y - q.y, z = v.st.r + r + (v.bl > 0 ? 9 : 0); if (dx * dx + dy * dy > z * z) continue;
          if (v.bl > 0) { q.vx = -q.vx; q.vy = -q.vy; q.o = i; q.te = v.te; q.h = 0; q.l = Math.max(q.l, 120); q.t = 0; emit(s, 'ataja', { i, x: q.x, y: q.y }); break; }
          const d = q.d * (1 + S.gw * q.t * .035), l = sp || 1, j = 4.6 * Math.min(2.2, Math.sqrt(d / 55)) * S.kb; hurt(s, i, d, q.o, q.vx / l * j, q.vy / l * j - (S.kb > 1 ? 2 : .6), S); land(s, q, -q.vx / l, -q.vy / l, i); dead = true; break;
        }
        if (dead) break; let ins = false;
        for (const G of [s.so, s.bx]) {
          for (const b of G) {
            if (!b.im && (Math.abs(b.x - q.x) > b.hx + r || Math.abs(b.y - q.y) > b.hy + r)) continue; const c = touch(b, q.x, q.y, r * .7); if (!c) continue; ins = true; if (q.dr > 0) { q.dr -= sp / N; break; }
            const vn = q.vx * c[0] + q.vy * c[1]; if (b.im) { const j = Math.min(3, q.d / 55) * 3.2 * S.bi, l = sp || 1; push(b, c[3], c[4], q.vx / l * j, q.vy / l * j); }
            q.x += c[0] * c[2]; q.y += c[1] * c[2];
            if (q.k) { if (vn < 0) { q.vx = (q.vx - 1.5 * vn * c[0]) * .85; q.vy = (q.vy - 1.5 * vn * c[1]) * .85; } }
            else if (q.bn > 0) {
              q.bn--; if (vn < 0) { q.vx -= 2 * vn * c[0]; q.vy -= 2 * vn * c[1]; } q.d *= 1 + S.tr; q.h = 0; q.l = Math.max(q.l, 90); emit(s, 'reb', { a: q.id, x: q.x, y: q.y, n: q.bn });
              if (S.tb) { const [t] = near(s, q, q.x + c[0] * 4, q.y + c[1] * 4, 1); if (t) { const dx = t.x - q.x, dy = t.y - q.y, l = len(dx, dy) || 1; q.vx = dx / l * q.v; q.vy = dy / l * q.v; } } if (S.ex) boom(s, q.x, q.y, 50, q.d * .3, q.o, q.te, S);
            } else { land(s, q, c[0], c[1], -1); dead = true; }
            break;
          } if (ins) break;
        }
      }
      if (!dead) s.q.push(q);
    }
  }

  /* ---------- escudo ---------- */
  function shield(s, p, i) {
    const S = p.st, foes = r => s.p.map((v, k) => k).filter(k => { const v = s.p[k]; return v.te !== p.te && !v.out && len(v.x - p.x, v.y - p.y) < r + v.st.r; }); p.bl = 19; emit(s, 'escudo', { i, x: p.x, y: p.y });
    if (S.carga) { p.am = S.am; p.rl = 0; } if (S.cura) p.hp = Math.min(S.hp, p.hp + 35 * S.cura); if (S.contra) p.em = 1; if (S.sierra) p.sw = 180 * S.sierra;
    if (S.tele) { const [ax, ay] = DIR[p.aim]; let d = 200 + 70 * S.tele; for (; d > 30; d -= 12) { const x = p.x + ax * d, y = p.y + ay * d; if (Math.abs(x) > s.hx - 20 || Math.abs(y) > s.hy - 20) continue; if (![s.so, s.bx].some(G => G.some(b => touch(b, x, y, S.r)))) { emit(s, 'tele', { i, x: p.x, y: p.y }); p.x = x; p.y = y; p.vy = Math.min(p.vy, -2); break; } } }
    if (S.onda) { emit(s, 'onda', { i, x: p.x, y: p.y, r: 190 }); for (const k of foes(190)) { const v = s.p[k], dx = v.x - p.x, dy = v.y - p.y, l = len(dx, dy) || 1; if (v.bl <= 0) hurt(s, k, 30 * S.onda, i, dx / l * 15, dy / l * 11 - 5, null); } for (const b of s.bx) { const dx = b.x - p.x, dy = b.y - p.y, l = len(dx, dy) || 1; if (l < 200) push(b, b.x, b.y - 4, dx / l * 9, dy / l * 9 - 2); } }
    if (S.hielo) { emit(s, 'hielo', { i, x: p.x, y: p.y, r: 210 }); for (const k of foes(210)) if (s.p[k].bl <= 0) s.p[k].sl = Math.max(s.p[k].sl, 120 * S.hielo); }
    if (S.bomba) for (let k = 0; k < 3 + 2 * S.bomba; k++) { const [c, z] = DIR[(k * AN / (3 + 2 * S.bomba) + 700 | 0) % AN]; bullet(s, i, p.x, p.y, c, z, 34, { k: 1, l: 55 + k * 5, v: .42, bn: 0, dr: 0 }); }
    if (S.radar) s.p.forEach(v => { if (v.te === p.te || v.out || !clear(s, p.x, p.y, v.x, v.y)) return; const dx = v.x - p.x, dy = v.y - p.y, l = len(dx, dy) || 1, t = l / (16.5 * S.bs), ey = dy - .075 * S.bg * t * t, m = len(dx, ey) || 1; for (let k = 0; k < S.radar; k++) bullet(s, i, p.x, p.y, dx / m, ey / m, S.dmg * 1.1); });
  }

  /* ---------- cada personaje ---------- */
  function upd(s, p, i, I) {
    const S = p.st, nw = I & ~p.pi & 63, dx = (I & R ? 1 : 0) - (I & L ? 1 : 0), sl = p.sl > 0 ? .5 : 1, ra = p.ra > 0 ? 1.4 : 1, mv = 6.7 * S.sp * sl * ra; p.pi = I & 63; p.aim = I >> 6 & 1023; const ax = DIR[p.aim][0]; if (Math.abs(ax) > .08) p.fa = ax < 0 ? -1 : 1;
    for (const k of ['sl', 'si', 'ra', 'inv', 'hb', 'bl', 'jb', 'cy', 'wc', 'fr']) if (p[k] > 0) p[k]--; if (p.bc > 0) p.bc--;
    if (S.rg && s.ft < s.tl) p.hp = Math.min(S.hp, p.hp + S.rg / 60); if (p.po > 0) { const d = Math.min(p.po, p.pr); p.po -= d; p.hp -= d; if (p.po <= 0) p.pr = 0; if (p.pb >= 0) p.by = p.pb; }
    /* moverse */
    if (nw & J) p.jb = 7; if (dx) p.vx = Math.abs(p.vx) > mv && p.vx * dx > 0 ? to(p.vx, dx * mv, .35) : to(p.vx, dx * mv, p.g ? 1.15 : .62); else p.vx = to(p.vx, 0, p.g ? .95 : .16);
    p.vy += GR * (p.sl > 0 && p.vy > 0 ? .8 : 1) + (I & D && p.vy < 14 ? .7 : 0); if (p.wl && p.vy > 2.6 && dx === -p.wl && !(I & D)) p.vy = 2.6; p.vy = Math.min(p.vy, 19);
    if (p.jb > 0) { const j = 13.4 * (p.sl > 0 ? .82 : 1); if (p.cy > 0) { p.vy = -j; p.jb = p.cy = 0; emit(s, 'salta', { i, x: p.x, y: p.y + S.r }); } else if (p.wc > 0) { p.vy = -j * .93; p.vx = p.wv * 8.6; p.jb = p.wc = 0; emit(s, 'salta', { i, x: p.x, y: p.y + S.r }); } else if (p.aj > 0) { p.aj--; p.vy = -j * .95; p.jb = 0; emit(s, 'salta2', { i, x: p.x, y: p.y + S.r }); } }
    const was = p.g, fall = p.vy, N = Math.max(1, Math.ceil(len(p.vx, p.vy) / (S.r * .6))); p.g = 0; p.wl = 0;
    for (let k = 0; k < N; k++) {
      p.x += p.vx / N; p.y += p.vy / N;
      for (let z = 0; z < 2; z++) for (const G of [s.so, s.bx]) for (const b of G) {
        if (Math.abs(b.x - p.x) > b.hx + b.hy + S.r || Math.abs(b.y - p.y) > b.hx + b.hy + S.r) continue; const c = touch(b, p.x, p.y, S.r); if (!c) continue; const [nx, ny, pe, x, y] = c, rx = x - b.x, ry = y - b.y, bx = b.vx - b.w * ry, by = b.vy + b.w * rx, vn = (p.vx - bx) * nx + (p.vy - by) * ny;
        p.x += nx * pe; p.y += ny * pe; if (vn < 0) { if (b.im) { const j = Math.min(4, -vn) * .8; if (j > .9 || Math.abs(nx) > .5) push(b, x, y, -nx * j, -ny * j); else if (b.z < 40) push(b, x, y, -nx * .3, -ny * .3); } p.vx -= vn * nx; p.vy -= vn * ny; }
        if (ny < -.55) { p.g = 1; p.cy = 7; p.aj = S.jp; if (b.mv && !dx) p.vx = to(p.vx, b.vx, 1.6); if (b.mv && b.vy > 0) p.y += .01; } else if (Math.abs(nx) > .8) { p.wl = nx > 0 ? 1 : -1; p.wv = p.wl; p.wc = 7; if (S.jp) p.aj = Math.max(p.aj, 1); }
      }
    }
    if (p.g && !was && fall > 7) emit(s, 'cae', { i, x: p.x, y: p.y + S.r });
    /* el borde de la pantalla quema y te devuelve; con el escudo no lastima */
    const bx = s.hx + 12, by = s.hy + 26; if (Math.abs(p.x) > bx || p.y > by) { const side = Math.abs(p.x) > bx; if (side) { p.vx = p.x > 0 ? -13 : 13; p.vy = Math.min(p.vy, -5); p.x = cl(p.x, -bx, bx); } else { p.vy = -21; p.y = by; p.aj = Math.max(p.aj, S.jp, 1); } if (p.bl <= 0) hurt(s, i, Math.max(26, S.hp * .3), -1, 0, 0, null); emit(s, 'borde', { i, x: p.x, y: p.y }); if (!p.out) p.inv = Math.max(p.inv, 12); }
    if (s.ph !== 'fight') return;
    /* escudo */
    if (nw & X && p.bc === 0 && p.si === 0) { p.bc = S.bc; p.be = S.be; p.bt = 26; shield(s, p, i); } else if (p.be > 0 && --p.bt <= 0) { p.be--; p.bt = 26; shield(s, p, i); }
    if (p.sw > 0) { p.sw--; if (p.sw % 9 === 0) s.p.forEach((v, k) => { if (v.te !== p.te && !v.out && v.bl <= 0 && len(v.x - p.x, v.y - p.y) < S.r + v.st.r + 62) hurt(s, k, 8, i, (v.x > p.x ? 1 : -1) * 1.6, -1, null); }); }
    /* arma */
    p.id = I & F ? 0 : p.id + 1; if (p.rl > 0) { if (--p.rl === 0) { p.am = S.am; emit(s, 'carga', { i }); } } else if (p.am < S.am && p.bu === 0 && (p.am <= 0 || p.id > 75)) p.rl = S.rl;
    if (p.bu > 0) { if (--p.bw <= 0) { p.bu--; p.bw = 4; shoot(s, p, i); if (p.bu === 0) p.am--; } } else if (I & F && p.rl === 0 && p.fr === 0 && p.am > 0) { p.fr = S.fr; if (S.bu > 1) { p.bu = S.bu - 1; p.bw = 4; shoot(s, p, i); } else { shoot(s, p, i); p.am--; } }
  }
  function fields(s) { for (const q of s.fx) { q.l--; if (q.k === 'humo' && q.l % 15 === 0) s.p.forEach((v, i) => { if (v.te !== q.te && !v.out && len(v.x - q.x, v.y - q.y) < q.r + v.st.r * .6) hurt(s, i, q.d * .5, q.o, 0, 0, null); }); } if (s.fx.length) s.fx = s.fx.filter(q => q.l > 0); }
  function deaths(s) {
    s.p.forEach((p, i) => {
      if (p.out || p.hp > 0) return; if (p.rv > 0) { p.rv--; p.hp = Math.max(1, Math.round(p.st.hp * .6)); p.po = p.pr = 0; p.inv = 60; p.vy = -9; emit(s, 'revive', { i, x: p.x, y: p.y }); return; }
      p.out = 1; p.hp = 0; if (p.by >= 0 && p.by !== i) s.p[p.by].kl++; emit(s, 'out', { i, a: p.by, x: p.x, y: p.y });
    });
    const T = [...new Set(s.p.filter(p => !p.out).map(p => p.te))]; if (T.length > 1) return; s.w = T.length ? T[0] : -1; s.rw = 0; if (s.w >= 0) { if (++s.pts[s.w] >= s.np) { s.rw = 1; if (!s.tr) s.win[s.w]++; } } s.ph = 'won'; s.pt = 0; s.slow = 34; emit(s, 'punto', { i: s.w, n: s.rw });
  }
  function after(s) { // terminó el punto: ¿otro, carta o final?
    if (s.w >= 0 && s.win[s.w] >= s.nr) { s.ph = 'end'; s.pt = 0; emit(s, 'over', { i: s.w }); return; }
    if (s.rw) { s.pts = s.pts.map(() => 0); pick(s, s.tr ? [0] : s.p.map((_, i) => i).filter(i => s.p[i].te !== s.w)); return; } setup(s); s.ph = 'intro'; s.pt = 0; emit(s, 'round', { n: s.rd });
  }
  function step(s, I) {
    s.f++; s.ev = []; if (s.slow > 0) { s.slow--; if (s.slow % 3) return s; } s.pt++;
    if (s.ph === 'pick') { picking(s, I); return s; }
    if (s.ph === 'intro' && s.pt >= 62) { s.ph = 'fight'; s.pt = 0; emit(s, 'fight', {}); }
    s.ft++; plats(s); bodies(s); const go = s.ph === 'fight' || s.ph === 'won';
    s.p.forEach((p, i) => { if (p.out) { p.pi = I[i] & 63; return; } upd(s, p, i, go && !(s.tr && i) ? I[i] | 0 : (I[i] | 0) & 65472 & (s.tr && i ? 0 : 65535) | (s.tr && i ? p.aim << 6 : 0)); });
    if (s.ph === 'intro') return s; bullets(s); fields(s);
    if (s.ph === 'fight') { if (s.ft === s.tl) emit(s, 'apuren', {}); if (s.ft > s.tl) for (const p of s.p) if (!p.out) p.hp -= p.st.hp * .0011 * (1 + (s.ft - s.tl) / 600); deaths(s); }
    else if (s.ph === 'won') { if (s.pt >= (s.rw ? 130 : 100)) after(s); }
    else if (s.ph === 'end') { if (s.pt === 20) emit(s, 'winpose', { i: s.p.findIndex(p => p.te === s.w && !p.out) }); if (s.pt === 150) emit(s, 'match', { i: s.w }); }
    return s;
  }
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => Object.assign({}, p)); c.q = s.q.map(q => Object.assign({}, q)); c.bx = s.bx.map(b => Object.assign({}, b)); c.so = s.so.map(b => b.mv ? Object.assign({}, b) : b); c.fx = s.fx.map(q => Object.assign({}, q)); c.pts = s.pts.slice(); c.win = s.win.slice(); c.ev = []; return c; };
  const hash = s => { const t = JSON.stringify([s.f, s.ph, s.pt, s.ft, s.rg, s.mp, s.pts, s.win, s.w, s.id, s.slow, s.pk, s.p, s.q, s.bx, s.fx], (k, v) => k === 'st' || k === 'S' ? undefined : v); let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; };

  /* puntería sola, para el que juega sin mouse: al rival más cercano que ve, compensando la caída de la bala */
  function auto(s, i) { const p = s.p[i]; let b = null, m = 1e9; for (const v of s.p) if (v.te !== p.te && !v.out) { const d = len(v.x - p.x, v.y - p.y) + (clear(s, p.x, p.y, v.x, v.y) ? 0 : 600); if (d < m) { m = d; b = v; } } if (!b) return p.aim; const dx = b.x - p.x, t = Math.min(60, len(dx, b.y - p.y) / (16.5 * p.st.bs)), dy = b.y - p.y - .075 * p.st.bg * t * t; return (Math.round(Math.atan2(dy, dx) / (Math.PI * 2) * AN) + AN) % AN; }

  /* En los mapas grandes la compu mira por dónde se llega de un piso a otro. x: desde dónde · d: para dónde · l: dónde cae · j: si hay que saltar */
  const RED = new Map();
  function red(s) {
    let g = RED.get(s.map); if (g) return g; const W = s.so.filter(b => !b.mv), P = W.map(b => ({ a: b.x - b.hx, b: b.x + b.hx, y: b.y - b.hy })), E = P.map(() => []), T = { so: W, bx: [] }, ok = (x0, y0, x1, y1) => clear(T, x0, y0, x1, y1);
    P.forEach((A, i) => P.forEach((B, j) => {
      const up = A.y - B.y; if (i === j || up > 128 || A.y <= -s.hy) return; const gap = Math.max(B.a - A.b, A.a - B.b);
      if (gap >= 0) { const d = B.a >= A.b ? 1 : -1, x = d > 0 ? A.b - 14 : A.a + 14, l = d > 0 ? Math.min(B.a + 44, (B.a + B.b) / 2) : Math.max(B.b - 44, (B.a + B.b) / 2), tt = (13.4 + Math.sqrt(179.5 - 1.24 * up)) / .62, h = Math.min(A.y, B.y) - 62; if (gap - 46 > tt * 5.6 || !ok(x, A.y - 30, x, h) || !ok(x, h, l, B.y - 34)) return; E[i].push({ to: j, y: B.y, x, d, l, j: gap > 0 || up > 0 ? 1 : 0 }); }
      else if (up > 0) { for (const d of [1, -1]) { const x = d > 0 ? B.a - 42 : B.b + 42; if (x < A.a + 8 || x > A.b - 8 || !ok(x, A.y - 30, x, B.y - 40)) continue; E[i].push({ to: j, y: B.y, x, d, l: d > 0 ? B.a + 44 : B.b - 44, j: 1 }); } }
      else for (const d of [1, -1]) { const x = d > 0 ? A.b + 36 : A.a - 36; if (x < B.a + 10 || x > B.b - 10 || !ok(x, A.y - 30, x, B.y - 34)) continue; E[i].push({ to: j, y: B.y, x, d, l: x, j: 0 }); }
    })); g = { P, E }; RED.set(s.map, g); return g;
  }
  const piso = (N, x, y) => { let b = -1, m = 1e9; N.P.forEach((q, i) => { if (x < q.a - 34 || x > q.b + 34 || q.y < y - 8) return; if (q.y - y < m) { m = q.y - y; b = i; } }); return b; };
  function ruta(N, a, b) { if (a < 0 || b < 0 || a === b) return null; const v = new Array(N.P.length).fill(null), Q = [a]; v[a] = 1; for (let k = 0; k < Q.length; k++) for (const e of N.E[Q[k]]) if (!v[e.to]) { v[e.to] = { e, de: Q[k] }; if (e.to === b) { let c = b; while (v[c].de !== a) c = v[c].de; return v[c].e; } Q.push(e.to); } return null; }

  /* ---------- la compu (usa azar: solo la corre la PC que maneja ese lugar) ---------- */
  function ai(s, i, lv, M) {
    const p = s.p[i], r = Math.random, S = p.st; if (s.ph === 'pick') { if (!active(s).includes(i)) { M.t = 0; return 0; } M.t = (M.t || 0) + 1; if (M.t === 1) M.c = r() * 5 | 0; return M.t > 50 && M.t % 12 < 3 ? (p.sel !== M.c ? R : F) : 0; }
    if (p.out || s.ph !== 'fight') return p.aim << 6; const E = s.p.filter(v => v.te !== p.te && !v.out); if (!E.length) return p.aim << 6;
    const T = [{ re: 30, er: 70, bl: .15, fi: .5 }, { re: 15, er: 34, bl: .45, fi: .8 }, { re: 6, er: 13, bl: .8, fi: 1 }][lv], k = s.k; let t = null, m = 1e9, vis = false; for (const v of E) { const see = clear(s, p.x, p.y, v.x, v.y), d = len(v.x - p.x, v.y - p.y) + (see ? 0 : 500); if (d < m) { m = d; t = v; vis = see; } } const dx = t.x - p.x, dy = t.y - p.y, d = len(dx, dy) || 1;
    /* puntería: adelanta el tiro y compensa la caída */
    if (!(M.a > 0)) { M.a = T.re * (.5 + r()) | 0; M.e = (r() - .5) * 2 * T.er; } M.a--; const v = 16.5 * S.bs, tf = Math.min(60, d / v), gx = dx + t.vx * tf * .7, gy = dy + (t.g ? 0 : t.vy * tf * .35) - .075 * S.bg * (S.hm ? .3 : 1) * tf * tf; let aim = Math.round(Math.atan2(gy, gx) / (Math.PI * 2) * AN + M.e * Math.min(1, 260 / d + .35)); aim = (aim % AN + AN) % AN; let o = aim << 6;
    /* cubrirse o saltar si viene una bala */
    let dan = null; for (const q of s.q) if (q.te !== p.te && !q.k) { const ex = p.x - q.x, ey = p.y - q.y, sp = len(q.vx, q.vy) || 1, al = (ex * q.vx + ey * q.vy) / sp, pe = Math.abs(ex * q.vy - ey * q.vx) / sp; if (al > 0 && al < sp * 13 && pe < S.r + 16) { dan = q; if (M.q !== q.id) { M.q = q.id; M.b = r() < T.bl; M.j = r() < T.bl * .6; } if (M.b && p.bc === 0 && al < sp * 7) o |= p.pi & X ? 0 : X; else if (M.j && p.bc > 0) o |= p.pi & J ? 0 : J; break; } }
    if (!dan && p.bc === 0 && (S.onda || S.hielo || S.sierra || S.bomba) && d < 170 && r() < .08) o |= X; if (p.bc === 0 && p.y > s.hy - 10 && p.vy > 0) o |= X; if (S.cura && p.hp < S.hp * .55 && p.bc === 0 && r() < .05) o |= X;
    /* tirar */
    if (p.rl === 0 && (vis || S.dr > 0 || (S.bn > 0 && r() < .3)) && d < 1100 * k && (M.f = M.f > 0 ? M.f - 1 : r() < T.fi * .22 ? 10 : 0)) o |= F;
    /* moverse: acercarse si no lo ve o está lejos, alejarse si recarga */
    const low = p.rl > 30 || p.hp < S.hp * .3, want = low ? 520 : S.n > 2 || S.onda || S.sierra ? 170 : 330; if (!(M.w > 0)) { M.w = 12 + r() * 26 | 0; M.d = !vis ? Math.sign(dx) : d > want + 90 ? Math.sign(dx) : d < want - 90 ? -Math.sign(dx) : r() < .5 ? 1 : -1; if (r() < .12) M.d = 0; } M.w--; let g = M.d || 0; const floor = x => [s.so, s.bx].some(G => G.some(b => Math.abs(x - b.x) < b.hx * Math.abs(b.c) + b.hy * Math.abs(b.s) && b.y > p.y && b.y - p.y < 420 * k));
    if (Math.abs(p.x + g * 60) > s.hx - 30) { g = -g; M.d = g; } const gap = g && !floor(p.x + g * 62), jmp = p.pi & J ? 0 : J; if (gap && p.g) { let far = 0; for (let e = 110; e < 330; e += 40) if (floor(p.x + g * e)) far = e; if (far) o |= jmp; else { g = -g; M.d = g; } } if (!p.g && !floor(p.x)) { let b = null; for (const q of s.so) { const h = q.y - q.hy, lo = q.x - q.hx, hi = q.x + q.hx, un = p.y + S.r > h + 8, e = un ? (p.x < q.x ? lo - S.r - 4 : hi + S.r + 4) : cl(p.x, lo + 20, hi - 20), z = Math.abs(e - p.x) + Math.max(0, p.y - h) * 1.4 + (Math.abs(e) > s.hx - 20 ? 400 : 0); if (!b || z < b[1]) b = [e, z, h]; } if (b) { g = Math.abs(b[0] - p.x) < 6 ? 0 : Math.sign(b[0] - p.x); if (p.vy > -2 && (p.aj > 0 || p.wc > 0) && p.y > b[2] - 90) o |= jmp; } }
    /* mapa grande y el rival lejos o tapado: ir por los pisos hasta donde está */
    if (s.hx > HX) {
      if (M.no > 0) M.no--; if (p.g && !(M.no > 0) && (!vis || d > want + 170)) { const N = red(s), a = piso(N, p.x, p.y + S.r - 6), e = ruta(N, a, piso(N, t.x, t.y)); if (e && M.v && M.v.x === e.x && M.v.to === e.to) { if (++M.et > 170) { M.no = 90; M.v = null; } } else { M.v = e; M.et = 0; } } else if (p.g) M.v = null;
      const e = M.v; if (e) { o &= ~J; if (p.g) { const q = e.x - p.x; if (e.j ? q * e.d < 16 && q * e.d > -30 : false) { g = e.d; o |= jmp; } else g = e.j ? (Math.abs(q) < 8 ? e.d : Math.sign(q)) : e.d; } else { const q = e.l - p.x; g = Math.abs(q) < 12 ? 0 : Math.sign(q); if (!e.j && p.y < e.y - S.r) ; else if (p.wl && p.vy > -3) o |= jmp; else if (p.aj > 0 && p.vy > 3) o |= jmp; } if (g) o |= g > 0 ? R : L; return o; }
    }
    if (p.wl && g === -p.wl && p.vy > -3) o |= jmp; if (p.g && ((dy < -70 && r() < .06) || (!vis && r() < .035) || r() < .008)) o |= jmp; else if (!p.g && p.aj > 0 && dy < -60 && p.vy > 1 && r() < .1) o |= jmp;
    if (g) o |= g > 0 ? R : L; return o;
  }
  return { make, step, clone, hash, ai, auto, red, CARDS, MAPS, stats, active, clear, size, DIR, AN, L, R, J, F, X, D, HX, HY };
})();
