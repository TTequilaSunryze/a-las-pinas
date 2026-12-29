/* ===== MÚSICA =====
   Todo original y sintetizado. Cada tema son acordes y melodía (A y B); la batería, el bajo y el acompañamiento salen de patrones por estilo.
   Melodía: letra + largo en semicorcheas. minúscula = octava 4, MAYÚSCULA = 5, ' sube otra, # y b alteran, -4 = silencio, | separa compases.
   fo: orden de las partes. i = base sin melodía · A y B · a y b = con segunda voz · x = respiro. Al terminar vuelve a la segunda. */
const Musica = (() => {
  const NT = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const QL = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], 9: [0, 4, 7, 10, 14], m6: [0, 3, 7, 9], dim: [0, 3, 6, 9], 5: [0, 7, 12] };
  /* patrones: X fuerte, x normal, o suave */
  const DR = {
    cumbia: { k: 'X...x...X...x...', g: 'X.xxX.xxX.xxX.xx', w: 'x...x...x...x...', l: '......x.......x.', s: '....x.......x...' },
    villera: { k: 'X...x...X...x.x.', g: 'X.xxX.xxX.xxX.xx', z: '..........x...x.', s: '....X.......X..x', w: 'x...x...x...x...' },
    rock: { k: 'X.....x.X.x.....', s: '....X.......X...', h: 'X.x.X.x.X.x.X.x.' },
    rock2: { k: 'X..x..x.X.x..x..', s: '....X.......X..o', h: 'X.x.X.x.X.x.X.x.' },
    metal: { k: 'X.xxX.xxX.xxX.xx', s: '....X.......X...', h: 'X...X...X...X...' },
    indus: { k: 'X..xX..xX..xX.xx', s: '....X.......X..x', a: '..x..x....x..x..', h: '..x...x...x...x.' },
    house: { k: 'X...X...X...X...', c: '....X.......X...', o: '..x...x...x...x.', x: 'x.xxx.xxx.xxx.xx' },
    funk: { k: 'X..x..x...x..x..', s: '....X..o.o..X..o', h: 'X.xxX.xxX.xxX.xx' },
    boom: { k: 'X..x......xx....', s: '....X.......X...', h: 'X.x.X.xxX.x.X.x.' },
    trap: { k: 'X......x..x.....', c: '........X.......', h: 'x.x.xxx.x.xxx.xx', a: '..x......x......' },
    samba: { k: 'X..xX..xX..xX..x', x: 'XxxXxxXxXxxXxxXx', a: 'x.x..x.x.x.xx.x.', t: '......x.......xx', w: 'X.X..X..X.X.X..x' },
    etango: { k: 'X...X...X...X...', c: '....x.......x...', h: '..x...x...x...x.', a: 'X..x..X...X..x..' },
    noir: { a: '...x..x....x..x.', x: 'x...x...x...x...', s: '..............ox' },
    murga: { b: 'X..X..X.X..X..X.', q: 'X...X...X...X...', s: 'x.xxX.xxx.xxX.xx' },
    carna: { b: 'X..x..X.X..x..X.', a: '..x..x....x..x..', x: 'x.xxx.xxx.xxx.xx' },
    surf: { k: 'X.....x.X.x...x.', s: '....X.X.....X...', h: 'X.x.X.x.X.x.X.x.' },
    polka: { k: 'X...X...X...X...', s: '..x...x...x...x.', h: '..x...x...x...x.' },
    dembow: { k: 'X...X...X...X...', s: '...x..x....x..x.', x: 'x.x.x.x.x.x.x.x.', t: '..............x.' },
    dnb: { k: 'X.........X.....', s: '....X..x.x..X..x', h: 'X.x.X.x.X.x.X.x.' },
    techno: { k: 'X...X...X...X...', o: '..x...x...x...x.', c: '....x.......x...', h: 'x.xxx.xxx.xxx.xx' },
    swing: { k: 'X...x...X...x...', s: '....X.......X...', h: 'X..xX..xX..xX..x', c: '....x.......x..x' },
    galope: { k: 'X...X...X...X...', s: 'x.xxx.xxx.xxX.xx', h: '..x...x...x...x.' },
    synth: { k: 'X...X...X...X...', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
    epica: { k: 'X..x..x.X..x..x.', s: '....X.......X..x', h: 'X.xxX.xxX.xxX.xx', t: '..............xx' }
  };
  /* 1 tónica · 3 · 5 · 7 · 8 octava · n se acerca al acorde que viene · - sostiene */
  const BS = { cumbia: '1...5.8.1...5.3.', rock: '1.1.1.1.1.1.1.n.', galope: '1.111.111.111.n1', house: '..1...1.8.1...8.', funk: '1..1..8.7..5..n.', walk: '1-..3-..5-..n-..', tango: '1-....5.1-....5.', polka: '1-......5-......', reggae: '1----.5.3-..1-..', boom: '1---..1...5-..n.', trap: '1-------..1-..n.', samba: '1..55..11..55..n', murga: '1-..1-..5-..1-..', synth: '1.1.8.1.1.1.8.1.', dnb: '1-----..8---5-n.', metal: '1.111.111.11n.n.', tresillo: '1--1--5-1--1--n-', negras: '1-..1-..1-..1-..' };
  const CP = { off: '..x...x...x...x.', org: '..x...x...x.x.x.', pw: 'X-------X-x-..X-', chug: 'X.xxx.xxX.xxx.X-', marc: 'X...x...X...x...', tres: 'x.xxx.xxx.xxx.xx', house: '...x..x....x..x.', stab: 'X..x..X...x.....', pad: 'X---------------', epi: 'X---..x-..x-....', funk: 'x.xx.xx.x.xx.xx.', son: 'x..x..x...x.x...' };
  const AR = { sube: '1.2.3.4.5.4.3.2.', oct: '1.3.5.3.1.3.5.3.', diez: '1234543212345432', bell: '5...3...4...2...', ola: '1.35.31.35.31.3.' };
  /* instrumentos. w: [onda, por cuánto, volumen, desafine] · lp: filtro [de, a, en] · pl: se apaga solo en · ds: distorsión · gl: arrastra la nota · vb: vibrato */
  const IN = {
    bajo: { w: [['triangle', 1, .8], ['sine', 1, .5], ['sawtooth', 1, .16]], lp: [1500, 500, .15], su: .75, rl: .05 },
    bajosyn: { w: [['sawtooth', 1, .55], ['square', .5, .4]], lp: [2200, 320, .16], q: 3, su: .6, rl: .05 },
    slap: { w: [['sawtooth', 1, .5], ['triangle', 1, .7]], lp: [3600, 380, .09], q: 4, su: .45, rl: .04 },
    contra: { w: [['triangle', 1, 1], ['sine', 2, .2]], lp: [1100, 300, .2], pl: .42 },
    sub: { w: [['sine', 1, 1], ['triangle', 1, .3]], su: .8, rl: .1, gl: .04 },
    organo: { w: [['sine', 1, .55], ['sine', 2, .45], ['sine', 3, .22], ['sine', 4, .16]], su: .9, rl: .04 },
    rhodes: { w: [['sine', 1, .8], ['sine', 2, .14], ['triangle', 1, .16], ['sine', 7, .05]], pl: .9 },
    pad: { w: [['sawtooth', 1, .32, -9], ['sawtooth', 1, .32, 9], ['triangle', .5, .3]], lp: [700, 1500, .7], at: .14, su: .9, rl: .35 },
    cuerdas: { w: [['sawtooth', 1, .3, -11], ['sawtooth', 1, .3, 8], ['sawtooth', 2, .1, 4]], lp: [1500, 2600, .3], at: .06, su: .9, rl: .2, vb: 5 },
    golpe: { w: [['sawtooth', 1, .4, -7], ['sawtooth', 1, .4, 7], ['square', 1, .15]], lp: [4200, 800, .12], pl: .2 },
    dist: { w: [['sawtooth', 1, .6, -6], ['sawtooth', 1, .5, 7]], su: .95, rl: .05, ds: 1 },
    solo: { w: [['sawtooth', 1, .8], ['square', 1, .25, 5]], su: .95, rl: .06, ds: 1, vb: 6, gl: .05 },
    bando: { w: [['sawtooth', 1, .34, -8], ['square', 1, .22, 6], ['sawtooth', 2, .1, 3]], lp: [2600, 1700, .3], at: .03, su: .85, rl: .07, vb: 5.4 },
    keytar: { w: [['sawtooth', 1, .5], ['square', 1, .2, 5]], lp: [4200, 2600, .2], su: .8, rl: .06, gl: .045, vb: 5.5 },
    quena: { w: [['sine', 1, .85], ['triangle', 2, .1]], at: .04, su: .9, rl: .08, vb: 5, ns: .07 },
    flauta: { w: [['sine', 1, .8], ['sine', 2, .16]], at: .05, su: .85, rl: .1, vb: 4.6, ns: .05 },
    silbo: { w: [['sine', 1, .9]], at: .05, su: .95, rl: .12, vb: 5.6, gl: .07, ns: .03 },
    campana: { w: [['sine', 1, .7], ['sine', 2.76, .22], ['sine', 5.4, .08]], pl: 1.1 },
    marimba: { w: [['sine', 1, .9], ['sine', 3.9, .18]], pl: .32 },
    steel: { w: [['triangle', 1, .6], ['sine', 2, .4], ['sine', 3.02, .16]], pl: .5 },
    pua: { w: [['triangle', 1, .6], ['sawtooth', 2, .12]], lp: [5200, 1200, .12], pl: .2 },
    surf: { w: [['triangle', 1, .6], ['sawtooth', 1, .24, 4]], lp: [4200, 1800, .2], pl: .5 },
    metales: { w: [['sawtooth', 1, .36, -8], ['sawtooth', 1, .36, 8], ['square', 1, .12]], lp: [600, 3000, .05], at: .02, su: .8, rl: .07, vb: 5 },
    super: { w: [['sawtooth', 1, .28, -14], ['sawtooth', 1, .28, 0], ['sawtooth', 1, .28, 14]], lp: [5200, 3600, .2], su: .8, rl: .12, vb: 5 },
    chip: { w: [['square', 1, .5]], su: .7, rl: .05, vb: 6 },
    tubos: { w: [['square', 1, .25], ['sine', 2, .4], ['sine', 1, .4]], su: .9, rl: .05, at: .012, vb: 6 },
    acord: { w: [['sawtooth', 1, .3, -10], ['sawtooth', 1, .3, 10], ['square', 2, .08]], lp: [3200, 2600, .2], at: .025, su: .9, rl: .06 }
  };
  const VO = { dr: .5, bs: .36, cp: .2, ar: .14, pd: .1, ld: .36, l2: .19 }, RV = { dr: .06, bs: 0, cp: .16, ar: .3, pd: .3, ld: .26, l2: .3 };

  const T = {
    menu: { bpm: 100, dr: 'cumbia', bs: ['cumbia', 'bajo'], cp: ['org', 'organo'], pd: 'pad', ld: 'keytar', l2: 'metales', oc: 0, fo: 'iAABaxB',
      A: ['Am F C G Am F G E7', 'e2 a2 C2 a2 E4 D2 C2|D2 C2 a2 f2 a6 -2|g2 C2 E2 C2 G4 E2 D2|D2 E2 D2 b2 g6 -2|e2 a2 C2 a2 E4 D2 C2|F2 E2 D2 C2 a6 -2|b2 D2 G2 D2 B4 A2 G2|G#4 E4 b4 e4'],
      B: ['F G Am Am F G C E7', 'a2 a2 C2 F2 E2 C2 a4|b2 b2 D2 G2 F2 D2 b4|C4 E4 A4 G2 E2|E8 -8|a2 a2 C2 F2 E2 C2 a4|b2 b2 D2 G2 F2 D2 b4|E4 G4 C4 D2 E2|D4 b4 g#4 e4'] },
    party: { bpm: 132, sw: .16, dr: 'swing', bs: ['walk', 'contra'], cp: ['stab', 'golpe'], ar: ['bell', 'campana'], ld: 'metales', l2: 'metales', oc: 0, fo: 'iABaBx',
      A: ['C Am Dm7 G7', 'E2 -2 E2 G2 -2 E2 C4|C2 -2 C2 E2 -2 C2 a4|D2 -2 D2 F2 -2 D2 a4|b2 C2 D2 b2 g4 -4'],
      B: ['F G Em Am F G C C', 'A4 F2 C2 A4 -4|B4 G2 D2 B4 -4|G4 E2 b2 G4 -4|E2 D2 C2 b2 a4 -4|A2 A2 F2 C2 A4 G2 F2|G2 G2 D2 b2 G4 F2 D2|E4 C4 G4 E4|C\'4 -4 g4 -4'] },
    ganaste: { bpm: 138, dr: 'swing', bs: ['walk', 'bajo'], cp: ['off', 'organo'], pd: 'cuerdas', ld: 'metales', l2: 'metales', fo: 'AaB',
      A: ['C F G C', 'g2 C2 E2 G4 E2 G4|A2 F2 C2 F4 A2 C\'4|B2 G2 D2 G4 B2 D\'4|C\'4 G4 E4 C\'4'], B: ['Am F G C', 'C\'4 A2 E2 A4 C\'4|A4 F2 C2 F4 A4|B2 A2 G2 F2 D4 G4|E4 G4 C\'4 -4'] },
    canchita: { bpm: 138, dr: 'rock2', bs: ['rock', 'bajo'], cp: ['pw', 'dist'], ld: 'solo', l2: 'solo', oc: -12, fo: 'iAABaxB',
      A: ['E5 E5 G5 A5', 'e2 g2 a2 a#2 a2 g2 e4|-4 e2 g2 b4 a2 g2|D4 b4 g4 a2 b2|C#4 a4 e4 -4'],
      B: ['C5 D5 E5 E5 C5 D5 B5 B5', 'E4 G4 E2 D2 C4|D4 F#4 A4 F#2 D2|E8 -2 b2 D2 E2|G4 E4 b8|E4 G4 E2 D2 C4|D4 F#4 A4 B4|B8 A4 F#4|D#8 b8'] },
    terraza: { bpm: 114, dr: 'funk', bs: ['funk', 'slap'], cp: ['funk', 'pua'], pd: 'pad', ld: 'super', l2: 'rhodes', oc: -12, fo: 'iAABaxB',
      A: ['Am7 Am7 Dm7 E7', 'a2 C2 -2 E2 D2 C2 a2 g2|a4 -4 e2 g2 a4|D2 F2 -2 A2 G2 F2 D2 C2|b4 g#4 e4 -4'],
      B: ['F G Am C F G E7 E7', 'C4 a2 C2 F4 E2 C2|D4 b2 D2 G4 F2 D2|E6 C2 a8|G4 E4 C4 E4|F2 E2 C2 a2 F4 C4|G2 F2 D2 b2 G4 D4|E8 g#8|b4 D4 G#8'] },
    subte: { bpm: 128, dr: 'techno', bs: ['house', 'bajosyn'], cp: ['house', 'golpe'], ar: ['diez', 'chip'], ld: 'super', l2: 'super', oc: -12, fo: 'iAABxaB',
      A: ['Fm Fm Db Eb', 'F2 -2 F2 Ab2 F2 Eb2 C4|-4 C2 Eb2 F4 -4|Db2 -2 Db2 F2 Db2 C2 ab4|bb4 Eb4 G4 -4'],
      B: ['Bbm Fm Db C7', 'Db4 F4 Bb4 Ab2 F2|C4 F4 Ab4 G2 F2|F4 Ab4 Db\'4 C\'2 Ab2|G4 E4 C4 bb4'] },
    volar: { bpm: 154, dr: 'epica', bs: ['galope', 'bajo'], cp: ['chug', 'dist'], pd: 'cuerdas', ld: 'metales', l2: 'cuerdas', oc: -12, fo: 'iAABaxB',
      A: ['Dm Bb C Am Dm Bb C A7', 'D4 F2 A4 G2 F2 E2|F4 D2 bb6 D2 F2|E4 G2 C\'4 Bb2 A2 G2|A8 E4 C4|D4 F2 A4 G2 F2 E2|F4 D2 Bb6 A2 G2|E4 G2 C\'4 D\'2 C\'2 Bb2|A8 C#4 E4'],
      B: ['Gm C F Bb Gm A7 Dm Dm', 'G4 Bb4 D\'4 C\'2 Bb2|C\'6 G2 E4 G4|A4 F4 C4 F2 A2|Bb8 F4 D4|G4 Bb4 D\'4 C\'2 Bb2|A4 C#4 E4 G4|F4 E2 D2 a4 D4|D8 -8'] },
    c_obelisco: { bpm: 124, dr: 'etango', bs: ['tango', 'bajosyn'], cp: ['marc', 'bando'], ar: ['oct', 'rhodes'], ld: 'bando', l2: 'cuerdas', oc: 0, fo: 'iAABaxB',
      A: ['Am E7 E7 Am', 'E3 D#1 E4 C2 a2 C4|D3 C#1 D4 b2 g#2 b4|E3 F1 E2 D2 b2 g#2 e4|a4 C4 E4 A4'],
      B: ['Dm G7 C F Dm B7 E7 E7', 'F4 D4 A4 G2 F2|F4 D4 b4 D4|E4 C4 G4 E4|A6 G2 F4 C4|F4 D4 A4 G2 F2|D#4 F#4 A4 B4|B8 G#8|E4 D4 b4 g#4'] },
    c_colores: { bpm: 112, dr: 'carna', bs: ['tresillo', 'contra'], cp: ['tres', 'pua'], ld: 'quena', l2: 'quena', oc: 0, fo: 'iAABaBx',
      A: ['Am Am C C', 'a2 C2 D2 E4 D2 C2 D2|E4 G2 E2 D2 C2 a4|C2 D2 E2 G4 E2 D2 E2|C8 E4 G4'],
      B: ['C G Em Am F C Em Am', 'G4 E2 G2 A4 G4|D4 b2 D2 G4 D4|E2 G2 E2 D2 b4 E4|C2 D2 C2 g2 a8|A4 F2 A2 C\'4 A4|G4 E2 G2 C\'4 G4|E2 G2 E2 D2 b4 D4|a8 -8'] },
    c_cataratas: { bpm: 126, dr: 'samba', bs: ['samba', 'bajo'], cp: ['son', 'pua'], ar: ['ola', 'marimba'], ld: 'flauta', l2: 'marimba', oc: 0, fo: 'iAABaBx',
      A: ['G Em Am D7', 'b2 D4 G4 D2 B4|G2 E4 B4 G2 E4|C2 E4 A4 E2 C4|D2 F#4 A4 F#2 D4'],
      B: ['C Cm G E7 Am D7 G G', 'E4 G4 C\'4 B2 A2|Eb4 G4 C\'4 A2 G2|B4 G4 D4 G4|G#4 B4 E4 D4|C4 E4 A4 G2 E2|F#4 A4 C\'4 A4|B8 G4 D4|G8 -8'] },
    c_fin: { bpm: 118, dr: 'synth', bs: ['synth', 'bajosyn'], cp: ['pad', 'pad'], ar: ['sube', 'super'], ld: 'super', l2: 'campana', oc: 0, fo: 'iAABaxB',
      A: ['Em C G D', 'E6 G2 F#4 E4|E6 D2 C4 g4|D6 E2 D4 b4|A6 F#2 D8'],
      B: ['Am Bm C D Am Bm Em Em', 'C4 E4 A8|D4 F#4 B8|E4 G4 C\'8|F#4 A4 D\'8|C\'4 B4 A4 E4|B4 A4 F#4 D4|G4 F#4 E8|b4 E4 G4 B4'] },
    c_palermo: { bpm: 146, dr: 'galope', bs: ['polka', 'bajo'], cp: ['off', 'metales'], ld: 'metales', l2: 'marimba', oc: 0, fo: 'iAABaBx',
      A: ['D D G A7', 'a1 a1 a2 a1 a1 a2 D2 E2 F#4|F#1 F#1 F#2 F#1 F#1 F#2 A2 G2 F#4|G1 G1 G2 G1 G1 G2 B2 A2 G4|E1 E1 E2 G1 G1 G2 E2 C#2 a4'],
      B: ['Bm F#m G D Em A7 D D', 'B4 F#4 D4 F#4|A4 F#4 C#4 F#4|G4 B4 D\'4 B4|A8 F#8|G4 E4 B4 G4|A4 G4 E4 C#4|D4 F#4 A4 D\'4|D\'8 -8'] },
    c_boca: { bpm: 122, dr: 'murga', bs: ['murga', 'bajo'], cp: ['marc', 'acord'], ld: 'bando', l2: 'metales', oc: 0, fo: 'iAABaBx',
      A: ['Am Dm E7 Am', 'E2 E2 F2 E2 C4 a4|F2 F2 G2 F2 D4 a4|E2 E2 F2 E2 D2 b2 g#4|a4 C2 E2 A4 -4'],
      B: ['Dm Am E7 Am Dm Am E7 Am', 'A4 F4 D4 F4|E4 C4 a4 C4|b4 D4 g#4 b4|C4 b2 a2 E8|A4 F4 D4 F4|E4 C4 a4 C4|D2 C2 b2 C2 D2 E2 F2 D2|a8 -8'] },
    c_mardel: { bpm: 158, dr: 'surf', bs: ['rock', 'bajo'], cp: ['off', 'surf'], ld: 'surf', l2: 'organo', oc: 0, fo: 'iAABaBx',
      A: ['Em Em Am B7', 'E1 E1 E1 E1 G2 E2 D2 b2 D4|E1 E1 E1 E1 G2 A2 B4 G4|A1 A1 A1 A1 C\'2 A2 G2 E2 C4|B2 A2 F#2 D#2 b8'],
      B: ['C G D Em C G B7 B7', 'E4 G4 C\'6 B2|D4 G4 B6 A2|F#4 A4 D\'6 C\'2|B8 G4 E4|E4 G4 C\'6 B2|D4 G4 B6 G2|F#4 D#4 A4 F#4|B8 D#8'] },
    c_bariloche: { bpm: 132, dr: 'polka', bs: ['polka', 'contra'], cp: ['off', 'acord'], ar: ['bell', 'campana'], ld: 'acord', l2: 'campana', oc: 0, fo: 'iAABaBx',
      A: ['F C7 C7 F', 'C2 F2 A2 F2 C4 A4|Bb2 A2 G2 E2 C4 G4|G2 Bb2 G2 E2 C4 E4|F4 A4 C\'4 -4'],
      B: ['Bb F C7 F Bb F G7 C7', 'D\'4 Bb4 F4 Bb4|C\'4 A4 F4 A4|G4 Bb4 E4 G4|A8 F8|D\'4 Bb4 F4 Bb4|C\'4 A4 F4 A4|B4 G4 D4 F4|E4 G4 C\'8'] },
    tiros: { bpm: 136, dr: 'trap', bs: ['trap', 'sub'], cp: ['epi', 'surf'], pd: 'cuerdas', ar: ['oct', 'pua'], ld: 'silbo', l2: 'surf', oc: 0, fo: 'iAABaxB',
      A: ['Dm Dm Bb A7', 'D4 A4 D2 -2 A4|F2 E2 D2 C2 D8|D4 Bb4 D2 -2 Bb4|A2 G2 F2 E2 C#4 a4'],
      B: ['Gm Dm Bb C Gm Dm A7 A7', 'Bb4 D\'4 G8|A4 F4 D8|D4 F4 Bb4 A2 G2|G4 E4 C8|Bb4 D\'4 G4 Bb4|A4 D4 F4 A4|G4 E4 C#4 E4|A8 a8'] },
    tejo: { bpm: 122, dr: 'samba', bs: ['cumbia', 'contra'], cp: ['off', 'organo'], ar: ['diez', 'campana'], ld: 'marimba', l2: 'metales', oc: 0, fo: 'iAABaBx',
      A: ['C F G C', 'E2 G2 C\'4 G4 E4|F2 A2 C\'4 A4 F4|D2 G2 B4 G2 B2 D\'4|C\'4 G4 E4 -4'],
      B: ['F G Em Am Dm G C G', 'A4 C\'2 A2 F4 A4|B4 G2 B2 D\'4 B4|G4 E2 G2 B4 G4|A4 C\'2 A2 E4 C4|F2 A2 D\'4 A4 F4|G2 B2 D\'2 B2 G4 F4|E2 G2 C\'2 G2 E4 C4|D4 F4 G4 -4'] },
    corridas: { bpm: 164, dr: 'galope', bs: ['polka', 'bajo'], cp: ['off', 'golpe'], ar: ['diez', 'chip'], ld: 'marimba', l2: 'metales', oc: 0, fo: 'iAABaBx',
      A: ['C F G7 C', 'G4 E2 G2 C\'4 G4|A2 G2 F2 A2 C\'4 -4|B2 A2 G2 B2 D\'4 B4|C\'4 G4 C\'4 -4'],
      B: ['Am F C G Am F D7 G7', 'E\'4 C\'2 A2 E\'4 C\'4|F\'4 C\'2 A2 F4 A4|G2 C\'2 E\'2 C\'2 G4 E4|D\'8 B4 -4|E\'2 D\'2 C\'2 A2 E4 A4|C\'2 A2 F4 A4 C\'4|D\'4 F#4 A4 C\'4|B2 D\'2 G4 G4 -4'] },
    aguante: { bpm: 128, dr: 'villera', bs: ['cumbia', 'bajosyn'], cp: ['org', 'organo'], pd: 'cuerdas', ar: ['diez', 'tubos'], ld: 'keytar', l2: 'tubos', oc: 0, fo: 'iAABaBx',
      A: ['Em Em C B7', 'E4 G2 B2 A4 G4|E2 F#2 G4 E4 -4|C\'4 B2 A2 G4 E4|F#4 A4 B4 -4'],
      B: ['Am Em B7 Em C G Am B7', 'A4 C\'2 E\'2 C\'4 A4|G4 B4 E\'4 B4|D#4 F#4 A4 B4|G8 E4 -4|E\'4 C\'2 G2 C\'4 E\'4|D\'4 B2 G2 D4 G4|C\'4 A4 E4 A4|B8 -8'] },
    metegol: { bpm: 138, dr: 'polka', bs: ['polka', 'bajo'], cp: ['off', 'acord'], ar: ['diez', 'campana'], ld: 'metales', l2: 'silbo', oc: 0, fo: 'iAABaBx',
      A: ['G C D7 G', 'B4 D\'2 B2 G4 D4|E2 G2 C\'4 E\'4 C\'4|A2 C\'2 D\'4 C\'2 A2 F#4|G4 B4 G4 -4'],
      B: ['Em C G D7 C G A7 D7', 'E\'4 B2 G2 B4 E\'4|C\'4 G2 E2 G4 C\'4|D\'4 B2 G2 B4 D\'4|A8 F#8|E\'2 C\'2 G4 E4 G4|D\'2 B2 G4 D4 G4|C#\'4 A4 E4 G4|F#2 A2 C\'4 D\'8'] },
    hoyo: { bpm: 112, sw: .12, dr: 'samba', bs: ['samba', 'contra'], cp: ['off', 'rhodes'], ar: ['ola', 'marimba'], ld: 'flauta', l2: 'marimba', oc: 0, fo: 'iAABaBx',
      A: ['F Dm Gm C7', 'A4 C\'2 A2 F4 -4|D2 F2 A4 F4 D4|Bb4 D\'2 Bb2 G4 -4|E2 G2 Bb4 C\'4 -4'],
      B: ['Bb F Gm Dm Bb F G7 C7', 'D\'4 Bb4 F2 Bb2 D\'4|C\'4 A4 F2 A2 C\'4|Bb4 G4 D2 G2 Bb4|A8 F4 -4|D\'2 F\'2 D\'4 Bb4 F4|C\'2 F\'2 C\'4 A4 F4|B4 D\'4 G4 B4|C\'4 Bb4 G4 E4'] },
    pool: { bpm: 104, sw: .18, dr: 'swing', bs: ['walk', 'contra'], cp: ['epi', 'rhodes'], pd: 'cuerdas', ar: ['diez', 'campana'], ld: 'tubos', l2: 'metales', oc: 0, fo: 'iAABaBx',
      A: ['Dm7 Gm7 A7 Dm7', 'D4 F2 A2 -2 G2 F4|G4 Bb2 A2 G4 -4|-4 E2 G2 A4 C#4|D8 -8'],
      B: ['Gm7 Dm7 Gm7 Dm7 Bb F A7 A7', 'Bb4 -2 D\'2 Bb4 G4|A4 -2 C\'2 A4 F4|G2 A2 Bb4 G4 D4|F8 D4 -4|D\'4 Bb4 F4 D4|C\'4 A4 F4 C4|C#4 E4 G4 Bb4|A8 -8'] },
    aro: { bpm: 98, dr: 'boom', bs: ['boom', 'slap'], cp: ['funk', 'rhodes'], pd: 'cuerdas', ar: ['oct', 'campana'], ld: 'keytar', l2: 'metales', oc: 0, fo: 'iAABaBx',
      A: ['Em7 Em7 Am7 B7', 'E2 G2 -2 A2 Bb2 A2 G2 E2|-4 E2 G2 A4 G2 E2|A2 C\'2 -2 D\'2 C\'2 A2 G2 A2|B4 -2 A2 F#4 D#4'],
      B: ['C D Em Em C D B7 B7', 'G4 E2 G2 C\'4 B4|A4 F#2 A2 D\'4 A4|B2 A2 G2 E2 G4 A4|B8 -4 E4|C\'4 B2 A2 G4 E4|D\'4 A2 F#2 A4 D\'4|B2 A2 F#2 D#2 F#4 A4|B8 -8'] },
    papa: { bpm: 152, dr: 'galope', bs: ['polka', 'bajo'], cp: ['off', 'golpe'], ar: ['diez', 'campana'], ld: 'marimba', l2: 'metales', oc: 0, fo: 'iAABaBx',
      A: ['Gm D7 D7 Gm', 'G2 Bb2 D\'2 Bb2 G4 D4|F#2 A2 C\'2 A2 F#4 D4|A2 C\'2 F#2 A2 D4 F#4|G4 Bb4 G4 -4'],
      B: ['Cm Gm D7 Gm Eb Bb A7 D7', 'C4 Eb2 G2 C\'4 G4|D4 G2 Bb2 D\'4 Bb4|C4 F#2 A2 C\'4 A4|Bb2 A2 G2 F#2 G8|G4 Bb2 Eb\'2 Bb4 G4|F4 Bb2 D\'2 Bb4 F4|E4 A2 C#\'2 A4 G4|F#2 A2 D\'2 C\'2 A4 F#4'] },
    impostor: { bpm: 96, dr: 'noir', bs: ['walk', 'contra'], cp: ['epi', 'rhodes'], pd: 'cuerdas', ar: ['diez', 'campana'], ld: 'tubos', l2: 'bando', oc: 0, fo: 'iAABxaB',
      A: ['Em C Am B7', 'E2 -2 G2 -2 B4 A#2 B2|C2 -2 E2 -2 G4 -4|A2 -2 C\'2 -2 B2 A2 G2 A2|F#4 D#4 b4 -4'],
      B: ['Am Em B7 Em C G B7 B7', 'C\'4 A2 E2 A4 C\'4|B4 G2 E2 G4 B4|A2 F#2 D#2 F#2 A4 B4|G2 F#2 E4 -4 E4|E2 G2 C\'4 G4 E4|D2 G2 B4 G4 D4|D#2 F#2 A2 F#2 B4 A4|F#4 D#4 b8'] },
    pulsador: { bpm: 134, sw: .12, dr: 'swing', bs: ['walk', 'bajo'], cp: ['off', 'organo'], ar: ['diez', 'campana'], ld: 'metales', l2: 'organo', oc: 0, fo: 'iAABaBx',
      A: ['F Dm Gm C7', 'F2 A2 C\'4 A2 C\'2 D\'4|D2 F2 A4 F4 D4|G2 Bb2 D\'4 Bb4 G4|E2 G2 Bb2 G2 C\'4 -4'],
      B: ['Bb F G7 C7 Bb F C7 F', 'D\'4 Bb2 F2 Bb4 D\'4|C\'4 A2 F2 A4 C\'4|B4 G2 D2 F4 G4|E4 G4 Bb4 C\'4|D\'2 C\'2 Bb2 F2 D4 F4|C\'2 A2 F2 C2 F4 A4|G2 A2 Bb2 G2 E4 C4|F4 A4 F4 -4'] },
    petardos: { bpm: 144, dr: 'techno', bs: ['synth', 'bajosyn'], cp: ['off', 'golpe'], ar: ['diez', 'marimba'], ld: 'steel', l2: 'keytar', oc: 0, fo: 'iAABaBx',
      A: ['Am F G E7', 'A2 C\'2 E\'2 C\'2 A2 E2 A4|F2 A2 C\'2 A2 F2 C2 F4|G2 B2 D\'2 B2 G2 D2 G4|E2 G#2 B2 G#2 E4 -4'],
      B: ['Dm Am E7 Am Dm Am B7 E7', 'D\'4 A2 F2 A4 D\'4|C\'4 A2 E2 A4 C\'4|B4 G#2 E2 G#4 B4|A2 B2 C\'2 B2 A8|F2 A2 D\'4 A2 F2 D4|E2 A2 C\'4 A2 E2 C4|D#4 F#4 A4 B4|G#2 B2 E\'4 B2 G#2 E4'] },
    truco: { bpm: 112, dr: 'etango', bs: ['polka', 'contra'], cp: ['tres', 'organo'], pd: 'cuerdas', ar: ['ola', 'pua'], ld: 'bando', l2: 'quena', oc: 0, fo: 'iAABaBx',
      A: ['Dm Gm A7 Dm', 'A4 F2 D2 F4 A4|Bb4 G2 D2 G4 Bb4|A2 G2 E2 C#2 E4 G4|F4 E4 D4 -4'],
      B: ['Bb F A7 Dm Gm Dm A7 Dm', 'D\'4 Bb2 F2 Bb4 D\'4|C\'4 A2 F2 A4 C\'4|C#\'4 A2 E2 A4 G4|F2 A2 D\'4 A8|Bb4 G2 Bb2 D\'4 Bb4|A4 F2 A2 D\'4 A4|G4 E2 C#2 E4 G4|D8 -8'] },
    timba: { bpm: 126, sw: .16, dr: 'swing', bs: ['walk', 'contra'], cp: ['off', 'rhodes'], ar: ['diez', 'campana'], ld: 'marimba', l2: 'bando', oc: 0, fo: 'iAABaBx',
      A: ['Cm Ab G7 Cm', 'C4 Eb2 G2 C\'4 G4|Ab4 C\'2 Ab2 Eb4 C4|D2 F2 G2 B2 D\'4 B4|C\'4 G4 Eb4 -4'],
      B: ['Fm Bb7 Eb Ab Fm G7 Cm G7', 'F2 Ab2 C\'4 Ab4 F4|D2 F2 Ab4 F4 D4|G2 Bb2 Eb\'4 Bb4 G4|C\'4 Ab4 Eb4 Ab4|F4 Ab4 C\'4 Ab4|G2 B2 D\'2 B2 G4 F4|Eb2 G2 C\'2 G2 Eb4 C4|D4 F4 G4 -4'] },
    verso: { bpm: 104, dr: 'noir', bs: ['walk', 'contra'], cp: ['marc', 'rhodes'], pd: 'cuerdas', ld: 'bando', l2: 'cuerdas', oc: 0, fo: 'iAABaBx',
      A: ['Cm Fm G7 Cm', '-2 G2 G2 Ab2 G4 Eb4|-2 F2 F2 G2 F4 C4|-2 b2 D2 F2 Ab4 G4|Eb4 C4 g8'],
      B: ['Fm Bb7 Eb Ab Ddim G7 Cm G7', 'Ab4 C\'4 F4 Ab4|Ab4 F4 D4 F4|G4 Bb4 Eb4 G4|C\'4 Ab4 Eb4 C4|F4 Ab4 D4 F4|B4 G4 D4 F4|Eb2 D2 C2 b2 C8|g8 b4 D4'] },
    traicion: { bpm: 88, dr: 'noir', bs: ['walk', 'contra'], cp: ['epi', 'rhodes'], pd: 'cuerdas', ar: ['diez', 'campana'], ld: 'silbo', l2: 'bando', oc: 0, fo: 'iAABxaB',
      A: ['Am Dm F E7', 'E4 -2 F2 E2 D2 C4|D4 -2 E2 F4 D4|C2 F2 A4 G2 F2 C4|E4 g#4 b8'],
      B: ['F G Am Am Dm Am E7 E7', 'A4 F2 C2 A8|B4 G2 D2 B8|C\'4 B2 A2 E8|A2 G2 E2 C2 a8|F4 D2 F2 A8|E4 C2 E2 A8|G#4 E4 D4 b4|e8 E8'] },
    esconder: { bpm: 112, dr: 'noir', bs: ['walk', 'contra'], cp: ['off', 'tubos'], ar: ['diez', 'campana'], ld: 'tubos', l2: 'silbo', oc: 0, fo: 'iAABaBx',
      A: ['Dm Dm A7 Dm', 'D2 -2 F2 -2 A2 -2 G#2 A2|D2 -2 F2 -2 A4 -4|C#2 -2 E2 -2 G2 -2 F#2 G2|F2 E2 D2 C#2 D4 -4'],
      B: ['Gm Dm A7 Dm Gm Dm E7 A7', 'B2 A2 G2 A2 B4 -4|A2 G2 F2 G2 A4 -4|G2 F2 E2 F2 G4 E4|F2 -2 A2 -2 D\'4 -4|B4 -2 G2 B2 D\'2 B4|A4 -2 F2 A2 D\'2 A4|G#2 B2 E2 G#2 B4 -4|A2 G2 E2 C#2 a4 -4'] },
    calesita: { bpm: 134, dr: 'polka', bs: ['polka', 'bajo'], cp: ['off', 'tubos'], ar: ['bell', 'campana'], ld: 'tubos', l2: 'tubos', oc: 0, fo: 'iAABaBx',
      A: ['C G7 G7 C', 'G2 E2 C2 E2 G2 C\'2 G4|F2 D2 b2 D2 F2 A2 G4|F2 E2 D2 E2 F2 G2 A2 B2|C\'4 G4 E4 C4'],
      B: ['F C G7 C F C D7 G7', 'A2 C\'2 A2 F2 C4 F4|G2 C\'2 G2 E2 C4 E4|F2 A2 G2 F2 D4 b4|E4 G4 C\'4 -4|A2 C\'2 A2 F2 C4 F4|G2 C\'2 G2 E2 C4 E4|F#2 A2 F#2 D2 A4 F#4|G4 F4 D4 b4'] },
    fierros: { bpm: 160, dr: 'metal', bs: ['metal', 'bajo'], cp: ['chug', 'dist'], ld: 'solo', l2: 'solo', oc: -12, fo: 'iAiBaxB',
      A: ['E5 E5 F5 E5', 'e2 e1 e1 g2 e1 e1 a#2 a2 g4|e2 e1 e1 g2 a2 b4 D4|f2 f1 f1 a2 C2 F4 C4|e4 b4 E8'],
      B: ['C5 D5 E5 G5 C5 D5 B5 B5', 'E2 G2 E2 C2 G4 E4|F#2 A2 F#2 D2 A4 F#4|G2 B2 G2 E2 B4 G4|B4 D\'4 G4 B4|C\'4 G4 E4 G4|D\'4 A4 F#4 A4|D#2 F#2 B2 F#2 D#2 F#2 B2 F#2|B8 b8'] },
    fierros2: { bpm: 142, dr: 'indus', bs: ['synth', 'bajosyn'], cp: ['pw', 'dist'], ar: ['diez', 'chip'], ld: 'solo', l2: 'super', oc: -12, fo: 'iAABaxB',
      A: ['D5 D5 F5 G5', 'D2 -2 D2 F2 -2 G2 G#2 A2|G2 F2 D4 a4 C4|C2 -2 C2 F2 -2 A2 G2 F2|D4 G4 B4 -4'],
      B: ['Bb5 C5 D5 D5 Bb5 C5 A5 A5', 'D4 F4 Bb8|E4 G4 C\'8|F4 A4 D\'8|A4 F4 D8|D4 F4 Bb4 A2 F2|E4 G4 C\'4 Bb2 G2|A4 E4 C#4 E4|A8 a8'] },
    voley: { bpm: 122, dr: 'funk', bs: ['funk', 'slap'], cp: ['stab', 'metales'], ar: ['ola', 'pua'], ld: 'metales', l2: 'organo', oc: -12, fo: 'iAABaxB',
      A: ['F Dm Bb C', 'C2 F2 -2 A2 G2 F2 D2 C2|D4 F2 A2 -2 F2 D4|D2 F2 -2 Bb2 A2 F2 D2 F2|E4 G4 C\'4 -4'],
      B: ['Bb C Am Dm Gm C F F', 'D4 F4 Bb4 D\'4|C\'4 G4 E4 G4|E4 A4 C\'4 A4|F4 D4 A8|G2 Bb2 D\'2 Bb2 G4 D4|E2 G2 C\'2 G2 E4 C4|F4 A4 C\'4 A4|F8 -8'] },
    voleyplaya: { bpm: 104, dr: 'dembow', bs: ['reggae', 'sub'], cp: ['off', 'pua'], pd: 'organo', ld: 'steel', l2: 'steel', oc: 0, fo: 'iAABaBx',
      A: ['C G Am F', 'E2 G4 E2 D2 C2 g4|D2 G4 D2 b2 g2 b4|C2 E4 C2 a2 C2 E4|F2 A4 F2 E2 C2 a4'],
      B: ['F G C Am F G C C', 'A4 F2 A2 C\'4 A4|B4 G2 B2 D\'4 B4|G4 E2 G2 C\'4 G4|A8 E4 C4|A4 F2 A2 C\'4 A4|G4 F4 D4 b4|C4 E4 G4 C\'4|C\'8 -8'] },
    voleynoche: { bpm: 124, dr: 'house', bs: ['house', 'bajosyn'], cp: ['house', 'organo'], pd: 'pad', ld: 'super', l2: 'rhodes', oc: -12, fo: 'iAABxaB',
      A: ['Dm7 G7 CM7 Am7', 'F2 -2 F2 D2 -2 A2 F4|F2 -2 F2 D2 -2 B2 G4|E2 -2 E2 C2 -2 G2 E4|E2 D2 C2 a2 E4 -4'],
      B: ['FM7 G7 Em7 Am7 FM7 G7 Em7 Am7', 'A4 C\'4 A4 F4|B4 D\'4 B4 G4|G4 B4 G4 E4|C\'4 A4 E8|F2 A2 C\'2 A2 F4 C4|G2 B2 D\'2 B2 G4 D4|B2 G2 E2 G2 B4 E4|A8 -8'] },
    voleyhielo: { bpm: 128, dr: 'synth', bs: ['synth', 'bajosyn'], cp: ['pad', 'pad'], ar: ['diez', 'campana'], ld: 'campana', l2: 'super', oc: 0, fo: 'iAABaxB',
      A: ['A F#m D E', 'E2 A2 C#\'2 A2 E4 C#4|F#2 A2 C#\'2 A2 F#4 C#4|F#2 A2 D\'2 A2 F#4 D4|G#2 B2 E\'2 B2 G#4 E4'],
      B: ['D E C#m F#m D E A A', 'D\'4 A4 F#4 A4|E\'4 B4 G#4 B4|C#\'4 G#4 E4 G#4|A8 F#8|D\'4 C#\'4 A4 F#4|B4 A4 G#4 E4|A4 C#\'4 E\'4 C#\'4|A8 -8'] },
    tutti: { bpm: 112, sw: .14, dr: 'polka', bs: ['polka', 'contra'], cp: ['off', 'acord'], ar: ['bell', 'campana'], ld: 'marimba', l2: 'campana', oc: 0, fo: 'iAABaBx',
      A: ['C Am Dm G7', 'E2 G2 C\'2 G2 E4 C4|C2 E2 A2 E2 C4 a4|D2 F2 A2 F2 D4 F4|G2 F2 E2 D2 b4 G4'],
      B: ['F G C Am F G C C', 'A4 F2 A2 C\'4 A4|B4 G2 B2 D\'4 B4|C\'2 B2 G2 E2 C4 E4|A4 E4 C4 E4|F2 A2 C\'2 A2 F4 A4|G2 B2 D\'2 B2 G4 F4|E4 G4 C\'4 E\'4|C\'8 -8'] },
    tenis: { bpm: 136, sw: .1, dr: 'surf', bs: ['walk', 'bajo'], cp: ['off', 'pua'], ar: ['diez', 'chip'], ld: 'surf', l2: 'metales', oc: 0, fo: 'iAABaBx',
      A: ['G Em C D', 'D2 G2 B2 D\'2 B4 G4|E2 G2 B2 G2 E4 b4|E2 G2 C\'2 G2 E4 C4|D2 F#2 A2 C\'2 B2 A2 F#4'],
      B: ['C D Bm Em C D G G', 'G4 E2 G2 C\'4 G4|A4 F#2 A2 D\'4 A4|B4 A2 F#2 D4 F#4|G4 E8 -4|E2 G2 C\'2 E\'2 C\'4 G4|F#2 A2 D\'2 F#\'2 D\'4 A4|B2 D\'2 B2 G2 A4 F#4|G8 -8'] },
    calle: { bpm: 98, dr: 'villera', bs: ['cumbia', 'bajosyn'], cp: ['org', 'organo'], ld: 'keytar', l2: 'keytar', oc: 0, fo: 'iAABaBx',
      A: ['Em G D Em', 'E2 G2 B2 G2 E4 D2 E2|D2 G2 B2 G2 D4 b4|D2 F#2 A2 F#2 D4 a4|E2 D2 b2 D2 E8'],
      B: ['C D G Em C D B7 B7', 'G4 E2 G2 C\'4 B2 A2|A4 F#2 A2 D\'4 C\'2 B2|B4 G4 D4 G4|G2 F#2 E2 D2 E8|G4 E2 G2 C\'4 B2 A2|A4 F#2 A2 D\'4 C\'2 B2|B4 A4 F#4 D#4|b4 D#4 F#8'] },
    ribera: { bpm: 124, dr: 'murga', bs: ['murga', 'bajo'], cp: ['marc', 'metales'], ld: 'metales', l2: 'metales', oc: -12, fo: 'iAABaBx',
      A: ['G G D7 G', 'D4 G4 G2 A2 B4|B2 A2 G2 A2 B4 G4|A4 F#4 D4 F#2 A2|G4 B4 G4 -4'],
      B: ['C G D7 G C G A7 D7', 'C\'4 E4 G4 C\'4|B4 D4 G4 B4|A4 C\'4 F#4 A4|B8 G8|C\'4 E4 G4 C\'4|B4 D4 G4 B4|C#\'4 A4 E4 G4|F#4 A4 D\'8'] },
    autopista: { bpm: 92, sw: .2, dr: 'boom', bs: ['boom', 'sub'], cp: ['epi', 'rhodes'], pd: 'pad', ld: 'flauta', l2: 'rhodes', oc: 0, fo: 'iAABaBx',
      A: ['Cm7 Ab Fm7 G7', 'C2 -2 Eb2 C2 -2 g2 bb4|C4 Ab2 G2 Eb4 C4|F2 -2 Ab2 F2 -2 C2 Eb4|D4 F4 b4 g4'],
      B: ['Ab Bb Gm Cm Ab Bb G7 G7', 'Eb4 Ab4 C\'4 Ab4|D4 F4 Bb4 F4|D4 G4 Bb4 G4|Eb8 C8|Eb4 Ab4 C\'4 Eb\'4|D\'4 Bb4 F4 Bb4|B4 G4 F4 D4|g8 b8'] },
    jaula: { bpm: 168, dr: 'dnb', bs: ['dnb', 'bajosyn'], cp: ['pad', 'pad'], ar: ['diez', 'chip'], ld: 'super', l2: 'super', oc: -12, fo: 'iAABxaB',
      A: ['Fm Db Ab Eb', 'C4 F4 Ab4 F4|F4 Ab4 Db\'4 Ab4|Eb4 Ab4 C\'4 Ab4|G4 Bb4 Eb\'4 Bb4'],
      B: ['Bbm C7 Fm Fm Db Eb C7 C7', 'Db\'4 Bb4 F4 Bb4|C\'4 G4 E4 G4|Ab4 F4 C4 F4|Ab8 C\'8|F4 Ab4 Db\'4 F\'4|Eb\'4 Bb4 G4 Bb4|C\'4 Bb4 G4 E4|C8 E8'] }
  };

  /* ---------- lectura ---------- */
  function acorde(k) { const m = /^([A-G])([#b]?)(.*)$/.exec(k), r = (NT[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12, q = QL[m[3]] || QL[''], v = q.map(d => 54 + ((r + d - 54) % 12 + 12) % 12).sort((a, b) => a - b); return { r, q, v, b: 28 + ((r - 28) % 12 + 12) % 12, p: m[3] === '5' ? [40 + ((r - 40) % 12 + 12) % 12].flatMap(x => [x, x + 7, x + 12]) : null }; }
  function melodia(s) { const E = {}; s.split('|').forEach((bar, n) => { let at = n * 16; for (const w of bar.trim().split(/\s+/)) { const m = /^(?:-(\d+)|([a-gA-G])([#b]?)(')?(\d+))$/.exec(w); if (!m) continue; if (m[1]) { at += +m[1]; continue; } const lo = m[2].toLowerCase(); E[at] = { m: 60 + NT[lo] + (m[2] !== lo ? 12 : 0) + (m[3] === '#' ? 1 : m[3] === 'b' ? -1 : 0) + (m[4] ? 12 : 0), l: +m[5] }; at += +m[5]; } }); return E; }
  const listo = {}, lee = n => listo[n] || (listo[n] = (S => { const P = {}; for (const k of 'AB') { const ch = S[k][0].split(' ').map(acorde); P[k] = { ch, me: melodia(S[k][1]), n: ch.length }; } return P; })(T[n]));

  /* ---------- mesa de mezcla ---------- */
  let M = null, rev = null, curva = null;
  /* para que todos los temas suenen igual de fuerte: medido con parlantes chicos */
  const NIV = { menu: 1.27, party: 1.48, ganaste: .94, canchita: .79, terraza: 1.31, subte: 1.44, volar: 1.22, c_obelisco: 1.24, c_colores: .66, c_cataratas: .64, c_fin: 1.05, c_palermo: 1.07, c_boca: 1.05, c_mardel: 1.05, c_bariloche: 1.45, tiros: .6, aro: 1.2, petardos: 1, truco: 1.2, tejo: 1.2, corridas: 1.2, aguante: 1.05, metegol: 1.2, hoyo: 1.2, pool: 1.2, timba: 1.3, verso: 1.29, traicion: 1.2, esconder: 1.2, calesita: .61, fierros: .7, fierros2: .8, voley: 1.18, voleyplaya: 1.02, voleynoche: 1.07, voleyhielo: .95, calle: 1.1, tutti: 1.9, tenis: 1.9, ribera: 1.05, autopista: .72, jaula: 1.05 };
  function mesa(n) {
    const S = T[n], x = Snd.ctx, out = x.createGain(); out.gain.value = NIV[n] || 1; out.connect(Snd.mg); if (!rev || rev.context !== x) { const L = Math.floor(x.sampleRate * 1.5), b = x.createBuffer(2, L, x.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2); } rev = x.createConvolver(); rev.buffer = b; const g = x.createGain(); g.gain.value = .5; rev.connect(g); g.connect(Snd.mg); }
    if (!curva) { curva = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const v = i / 512 - 1; curva[i] = Math.tanh(v * 5.5); } }
    const ch = {}, gan = k => (S.v && S.v[k] || 1) * VO[k], sp = 60 / S.bpm / 4, dl = x.createDelay(1), fb = x.createGain(), dg = x.createGain(); dl.delayTime.value = Math.min(.9, sp * 3); fb.gain.value = .3; dg.gain.value = .22; dl.connect(fb); fb.connect(dl); dl.connect(dg); dg.connect(out);
    for (const [k, I] of [['dr'], ['bs', S.bs[1]], ['cp', S.cp[1]], ['ar', S.ar && S.ar[1]], ['pd', S.pd], ['ld', S.ld], ['l2', S.l2]]) { const g = x.createGain(); g.gain.value = gan(k) * (I && IN[I].ds ? .42 : 1); g.connect(out); if (RV[k]) { const r = x.createGain(); r.gain.value = RV[k]; g.connect(r); r.connect(rev); } if (k === 'ld') g.connect(dl); let n = g; if (I && IN[I].ds) { const w = x.createWaveShaper(), f = x.createBiquadFilter(), h = x.createBiquadFilter(), a = x.createGain(); w.curve = curva; f.type = 'lowpass'; f.frequency.value = k === 'cp' ? 3000 : 4200; h.type = 'highpass'; h.frequency.value = 90; a.gain.value = k === 'cp' ? .55 : .8; a.connect(w); w.connect(f); f.connect(h); h.connect(g); n = a; } ch[k] = n; }
    return { out, ch, S, n, last: {} };
  }
  function suelta(m) { if (!m) return; const t = Snd.ctx.currentTime; m.out.gain.cancelScheduledValues(t); m.out.gain.setTargetAtTime(0, t, .09); setTimeout(() => { try { m.out.disconnect(); } catch (_) { } }, 900); }

  function nota(to, t, d, m, g, I, m0) {
    const x = Snd.ctx, a = x.createGain(), f = hz(m), at = I.at || .006, rl = I.rl || .08; let end; a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(g, t + at); if (I.pl) { const l = I.pl * (m > 76 ? .75 : 1); a.gain.exponentialRampToValueAtTime(.0006, t + at + l); end = t + at + l; } else { a.gain.setTargetAtTime(g * (I.su || .7), t + at, .05); a.gain.setTargetAtTime(0, t + Math.max(d, at + .02), rl / 3); end = t + Math.max(d, at + .02) + rl * 1.6; }
    let dest = a; if (I.lp) { const q = x.createBiquadFilter(); q.type = 'lowpass'; q.Q.value = I.q || .8; q.frequency.setValueAtTime(I.lp[0], t); q.frequency.exponentialRampToValueAtTime(I.lp[1], t + I.lp[2]); q.connect(a); dest = q; }
    let lfo = null; if (I.vb && d > .24) { const o = x.createOscillator(); lfo = x.createGain(); o.frequency.value = I.vb; lfo.gain.setValueAtTime(0, t); lfo.gain.linearRampToValueAtTime(16, t + Math.min(.4, d * .7)); o.connect(lfo); o.start(t); o.stop(end); }
    for (const [ty, r, v, de] of I.w) { const o = x.createOscillator(), h = x.createGain(); o.type = ty; if (I.gl && m0) { o.frequency.setValueAtTime(hz(m0) * r, t); o.frequency.exponentialRampToValueAtTime(f * r, t + I.gl); } else o.frequency.setValueAtTime(f * r, t); if (de) o.detune.value = de; if (lfo) lfo.connect(o.detune); h.gain.value = v; o.connect(h); h.connect(dest); o.start(t); o.stop(end + .01); }
    if (I.ns) Snd.noise(t, Math.min(.12, d), f * 2, f * 2, I.ns * g * 4, 'bandpass', to); a.connect(to);
  }
  function bate(k, t, v, to) {
    const N = (d, a, b, g, ty, o) => Snd.noise(t + (o || 0), d, a, b, g * v, ty, to), O = (d, a, b, g, ty, o) => Snd.tone(t + (o || 0), d, a, b, g * v, ty, to);
    switch (k) {
      case 'k': O(.17, 150, 44, 1); O(.02, 900, 200, .25, 'triangle'); break; case 's': N(.15, 3600, 1400, .5, 'bandpass'); N(.09, 7000, 5000, .2, 'highpass'); O(.09, 230, 150, .4, 'triangle'); break;
      case 'c': for (const o of [0, .011, .023]) N(.05, 1800, 1300, .4, 'bandpass', o); N(.14, 1700, 1100, .3, 'bandpass', .03); break; case 'h': N(.035, 9000, 8000, .22, 'highpass'); break; case 'o': N(.17, 8500, 7000, .2, 'highpass'); break;
      case 'p': N(1.1, 7000, 4000, .3, 'highpass'); N(.5, 4200, 3000, .16, 'bandpass'); break; case 'a': O(.05, 820, 780, .3, 'triangle'); N(.03, 2600, 2000, .2, 'bandpass'); break; case 'x': N(.045, 6500, 7500, .13, 'highpass'); break;
      case 't': O(.2, 260, 130, .5); O(.06, 420, 260, .18, 'triangle'); break; case 'u': O(.26, 170, 80, .6); break; case 'g': if (v > .9) { for (let i = 0; i < 5; i++) N(.028, 3400 + i * 260, 3000, .2, 'bandpass', i * .024); } else N(.05, 4200, 3600, .2, 'bandpass'); break;
      case 'w': O(.07, 562, 560, .1, 'square'); O(.07, 845, 842, .08, 'square'); break; case 'b': O(.34, 105, 50, 1); N(.05, 500, 160, .4); break; case 'z': O(.2, 1200, 130, .34, 'triangle'); break; case 'l': O(.1, 430, 380, .34, 'triangle'); N(.05, 3200, 2200, .2, 'bandpass'); break; case 'q': N(.2, 6200, 4600, .26, 'highpass'); O(.12, 1300, 1250, .05, 'square'); break;
    }
  }

  /* un paso de semicorchea */
  function paso(t, st, sp) {
    const S = M.S, P = lee(M.n), fo = S.fo; let bar = Math.floor(st / 16), k = 0; const i = st % 16; for (; ;) { const n = P[fo[k].toLowerCase() === 'b' ? 'B' : 'A'].n; if (bar < n) break; bar -= n; if (++k >= fo.length) k = 1; }
    const p = fo[k], Q = P[p.toLowerCase() === 'b' ? 'B' : 'A'], C = Q.ch[bar % Q.n], fin = bar === Q.n - 1, NX = Q.ch[(bar + 1) % Q.n], x = p === 'x', two = p === 'a' || p === 'b' || (p === 'B' && k > 3), nxt = () => { const q = fo[k + 1 < fo.length ? k + 1 : 1]; return fin ? P[q.toLowerCase() === 'b' ? 'B' : 'A'].ch[0] : NX; }, ch = M.ch, sw = i % 2 && S.sw ? sp * S.sw : 0, hu = () => .92 + Math.random() * .16; t += sw;
    /* batería, con repique al final de cada parte */
    const D = DR[S.dr], rep = fin && i >= 8 && !x; if (i === 0 && bar === 0 && st) bate('p', t, x ? .4 : .8, ch.dr); for (const q in D) { const c = D[q][i]; if (c === '.' || !c) continue; if (x && !'hxga'.includes(q)) continue; if (rep && 'sclt'.includes(q)) continue; bate(q, t, (c === 'X' ? 1 : c === 'o' ? .35 : .66) * hu(), ch.dr); } if (rep) { const F = ['....x.x.', '..x.x.xx', 'x.xxx.xx', 'x..x..xx'][(k + bar) % 4]; if (F[i - 8] === 'x') bate(i < 11 ? (D.b ? 'b' : 's') : i < 14 ? 't' : 'u', t, .6 + (i - 8) * .05, ch.dr); }
    /* bajo */
    const B = BS[S.bs[0]], c = B[i]; if (c !== '.' && c !== '-' && !(x && i % 8)) { let l = 1; while (i + l < 16 && B[i + l] === '-') l++; if (l === 1) l = B[i + 1] === '.' ? 1.7 : .92; let m = C.b + (c === '3' ? C.q[1] === 7 ? 12 : C.q[1] : c === '5' ? 7 : c === '7' ? C.q[3] && C.q[3] < 12 ? C.q[3] : 12 : c === '8' ? 12 : 0); if (c === 'n') { const b = nxt().b; m = b + (b > C.b ? -1 : b < C.b ? 1 : 7); } if (m < 31) m += 12; nota(ch.bs, t, sp * l * .95, m, .9 * hu(), IN[S.bs[1]], M.last.bs); M.last.bs = m; }
    /* acompañamiento */
    const G = CP[S.cp[0]], g = G[i]; if (g === 'x' || g === 'X') { let l = 1; while (i + l < 16 && G[i + l] === '-') l++; const I = IN[S.cp[1]], v = C.p && I.ds ? C.p : C.v; if (!(x && i % 8)) v.forEach((m, j) => nota(ch.cp, t + (S.cp[1] === 'pua' ? j * .008 : 0), sp * (l === 1 ? .8 : l * .96), m + (I.ds && !C.p ? -12 : 0), (g === 'X' ? 1 : .72) * hu(), I)); }
    if (S.pd && i === 0 && (p !== 'i' || x)) C.v.forEach(m => nota(ch.pd, t, sp * 15.6, m + 12, x ? 1.5 : 1, IN[S.pd]));
    if (S.ar) { const a = AR[S.ar[0]][i]; if (a && a !== '.' && (two || x || p === 'i')) { const n = +a - 1, L = C.q.length > 3 ? C.v : C.v.concat(C.v[0] + 12), m = L[n % L.length] + 12 + 12 * Math.floor(n / L.length); nota(ch.ar, t, sp * .9, m, .8 * hu(), IN[S.ar[1]]); } }
    /* melodía y segunda voz */
    const E = p !== 'i' && Q.me[bar * 16 + i]; if (E) { const m = E.m + (S.oc || 0), l = sp * E.l * (E.l > 2 ? .94 : .86); if (!x) { nota(ch.ld, t, l, m, hu(), IN[S.ld], M.last.ld); M.last.ld = m; } if (two || x) { let h = m - 3, b = null; for (let q = m - 3; q > m - 10; q--) if (C.q.some(z => (C.r + z - q) % 12 === 0)) { b = q; break; } h = b === null ? m - 12 : b; nota(ch.l2, t, l, x ? m : h, .85, IN[S.l2]); } } else if (E === undefined && i === 0 && p !== 'i') M.last.ld = 0;
  }

  Object.assign(Snd, {
    songs: T, ap: 1,
    /* cambia de tema: el anterior se apaga de a poco */
    music(n) { if (!T[n]) n = 'menu'; if (this.song === n) return; this.song = n; this.stp = 0; this.nt = 0; this.ap = 1; if (this.ctx) suelta(M); M = null; },
    /* el final del partido: la música se acelera */
    prisa(v) { this.ap = v ? 1.13 : 1; },
    /* cuando alguien habla, la música baja */
    baja(on) { if (this.mg) this.mg.gain.setTargetAtTime(this.MV * this.V.mus * this.V.mus * (on ? .45 : 1), this.ctx.currentTime, on ? .06 : .25); }, MV: .5,
    tick() {
      const x = this.ctx; if (this.mot.length && performance.now() - this.motT > 160) for (const m of this.mot) { m.g.gain.setTargetAtTime(0, x.currentTime, .04); m.ng.gain.setTargetAtTime(0, x.currentTime, .04); }
      if (!x || !this.song || !this.mus || this.muted || document.hidden || x.state !== 'running') { this.nt = 0; return; }
      if (!M || M.n !== this.song) M = mesa(this.song); if (!this.nt || this.nt < x.currentTime) this.nt = x.currentTime + .06; const sp = 60 / M.S.bpm / 4 / this.ap;
      while (this.nt < x.currentTime + .26) { paso(this.nt, this.stp, sp); this.nt += sp; this.stp++; }
    }
  });
  /* para probar: graba un tema sin que suene */
  async function graba(n, seg) { const X = window.OfflineAudioContext, x = new X(2, 44100 * seg, 44100), o = { ctx: Snd.ctx, out: Snd.out, mg: Snd.mg, nb: Snd.nb }, m0 = M, r0 = rev; const b = x.createBuffer(1, 44100, 44100), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; Snd.ctx = x; Snd.nb = b; Snd.out = x.createGain(); Snd.out.connect(x.destination); Snd.mg = x.createGain(); Snd.mg.gain.value = Snd.MV; Snd.mg.connect(Snd.out); rev = null; M = mesa(n); const sp = 60 / T[n].bpm / 4; for (let k = 0, t = .05; t < seg - .3; k++, t += sp) paso(t, k, sp); Object.assign(Snd, o); M = m0; rev = r0; return x.startRendering(); }
  return { T, lee, graba, DR, BS, CP, AR, IN };
})();
