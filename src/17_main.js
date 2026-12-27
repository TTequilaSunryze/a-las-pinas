/* ===== MENÚS, SALA Y BUCLE PRINCIPAL ===== */
const $ = id => document.getElementById(id), cv = $('cv'), cx = cv.getContext('2d');
/* seats: los lugares de la sala (8 online, 4 en la misma PC). k: 'me' (vos) · 'dev' (alguien en esta PC) · 'pc' (alguien online) · 'cpu' · 'open' (libre)
   Pelean los primeros nF(); si en la sala hay más gente, el resto mira. */
const App = { scr: 'title', mode: 'demo', game: 'volar', ru: 'vidas', it: 1, gm: 'duel', nf: 4, nt: 4, stage: 0, lv: 1, seats: [], turn: 0, run: null, s: null, sess: null, F: [], ai: [], sets: {}, last: {}, paused: false, ended: false, busy: false, ep: 0, kc: 'carrera', tk: 0, cup: null, dn: Math.random() * 3 | 0, dt: Math.random() * 4 | 0, dg: Math.random() * 3 | 0, cn: 0, dc: Math.random() * 4 | 0, vb: 3, fa: 0, df: Math.random() * 4 | 0, party: null, np: 4, pn: 10, yn: 1, yt: 5, yr: 0, vc: 0, vp: 7, cc: 0, cg: 3, dv: Math.random() * 4 | 0, dl: Math.random() * 4 | 0 }; // vc y vp: cancha y puntos de A la red · cc y cg: cancha y goles de A los caños
const GMS = { duel: '1 vs 1', team: '2 vs 2', ffa: 'Todos contra todos' }, SC = ['#ffd23a', '#6cc4ee', '#ff7a6a', '#7df09a', '#c39bff', '#ff9a3c', '#ff93d8', '#e9edf5'];
const GAMES = { pinas: 'Clásico', volar: 'A volar', fondo: 'A fondo', tiros: 'A los tiros', pelotas: 'A los pelotazos', verso: 'A puro verso', fierros: 'A los fierros', voley: 'A la red', calle: 'A los caños', traicion: 'A traición' }, KC = { carrera: 'Carrera', copa: 'Copa Argentina' }, party = () => App.game === 'party', GN = k => k === 'party' ? 'Party' : GAMES[k], CORTO = { party: 'Party', pinas: 'Clásico', volar: 'Volar', fondo: 'Fondo', tiros: 'Tiros', pelotas: 'Pelotazos', verso: 'Verso', fierros: 'Fierros', voley: 'Vóley', calle: 'Fútbol', traicion: 'Traición' }, RU = { vidas: 'Vidas', bajas: 'Bajas', empanadas: 'Empanadas' }, volar = () => App.game === 'volar', kart = () => App.game === 'fondo', tiros = () => App.game === 'tiros', pelotas = () => App.game === 'pelotas', verso = () => App.game === 'verso', traicion = () => App.game === 'traicion', fierros = () => App.game === 'fierros', voley = () => App.game === 'voley', calle = () => App.game === 'calle', deporte = () => voley() || calle(), autos = () => kart() || fierros(), gmx = () => kart() || party() ? 'ffa' : App.gm; // en las carreras no hay equipos: 8 autos en total
let Vw = View, Eng = ENG.pinas; // la vista y el motor del juego en curso
const VISTAS = { fondo: VFondo, volar: VVista, tiros: VTiros, pelotas: VPelotas, verso: VVerso, fierros: VFierros, voley: VVoley, calle: VCalle, traicion: VTraicion, pinas: View }, EN3D = { fondo: 1, pelotas: 1, fierros: 1, voley: 1, calle: 1 };
/* el póker no va por equipos, y el vóley y el fútbol van siempre por equipos */
const gmOk = k => !(k === 'team' && verso()) && !(k === 'ffa' && deporte()) && !(k !== 'ffa' && traicion()), gmFix = k => gmOk(k) ? k : k === 'team' || traicion() ? 'ffa' : 'team';
/* A TRAICIÓN se juega de 4 a 8, y cada uno en su pantalla: en la misma PC se verían los secretos */
const nfs = { otros: 4, traicion: 6 }, nfK = () => traicion() ? 'traicion' : 'otros'; Object.defineProperty(App, 'nf', { get: () => nfs[nfK()], set: v => { nfs[nfK()] = v; } });
/* cuántos pueden pelear a la vez: online, 8, menos Clásico, que son 4. En la misma PC, 4, menos A los fierros y los deportes, que completa la compu. nf: en todos contra todos · nt: por equipos */
const MX = () => traicion() || (fierros() || deporte()) && App.mode !== 'train' || App.mode === 'online' && (volar() || tiros() || pelotas() || verso() || party()) ? 8 : 4, gmN = k => k === 'team' && MX() > 4 ? 'Equipos' : GMS[k];
const nF = () => party() ? (App.party ? App.party.P.length : App.np) : kart() ? Math.max(1, App.seats.filter(human).length) : App.gm === 'duel' ? 2 : Math.min(App.gm === 'team' ? App.nt : App.nf, MX());
/* A LOS TIROS, a cuántas rondas: todos contra todos lleva su propia cuenta, porque se reparten entre más */
const NRS = () => App.gm === 'ffa' ? [2, 3, 5] : [3, 5, 7], nrs = { ffa: 3, otros: 5 }, nrK = () => App.gm === 'ffa' ? 'ffa' : 'otros';
/* A LOS PELOTAZOS, con cuántas vidas: con más de 4 se arranca con menos para que no se haga eterno */
const vis = { pocos: 15, muchos: 10 }, viK = () => nF() > 4 ? 'muchos' : 'pocos', record = () => { try { return +localStorage.getItem('alp-atajadas') || 0; } catch (_) { return 0; } };
Object.defineProperty(App, 'vi', { get: () => vis[viK()], set: v => { vis[viK()] = v; } });
/* A LOS FIERROS, con cuántas vidas: con más de 4, menos */
const fvs = { pocos: 3, muchos: 2 }; Object.defineProperty(App, 'fv', { get: () => fvs[viK()], set: v => { fvs[viK()] = v; } });
Object.defineProperty(App, 'nr', { get: () => nrs[nrK()], set: v => { nrs[nrK()] = v; } });
const solo = () => party() || traicion() || (pelotas() && App.mode === 'train'); // A LOS PELOTAZOS se practica sin rival
const human = q => q.k === 'me' || q.k === 'dev' || q.k === 'pc', isF = () => App.scr === 'fight', online = () => App.mode === 'online';
const mine = q => q.k === 'me' || (q.k === 'pc' && q.pid === Net.pid), mySeat = () => App.seats.findIndex(mine);
const tagOf = q => mine(q) ? 'VOS' : q.k === 'pc' ? 'J' + (q.pid + 1) : q.k === 'dev' ? 'J' + q.num : q.k === 'cpu' ? 'COMPU' : '';
const colOf = (gm, i, n) => gm === 'team' ? SC[i * 2 < n ? 0 : 1] : SC[i];
const carOf = q => q.car === undefined ? byId(q.id).car : q.car;
/* el auto de cada uno: los de la compu, al azar y sin repetir los que ya eligieron */
const carros = S => { const us = S.filter(human).map(carOf), L = [0, 1, 2, 3, 4, 5], cp = mix8(L).filter(k => !us.includes(k)).concat(mix8(L)); return S.map(q => human(q) ? carOf(q) : cp.shift()); };
const free = () => ({ k: gmx() === 'duel' && App.mode !== 'cpu' && App.mode !== 'train' ? 'open' : 'cpu', id: FAMOSOS[0].id, lock: false });

/* ---------- teclado ---------- */
addEventListener('keydown', e => {
  Snd.init(); document.body.classList.remove('pad');
  if (e.target.tagName === 'INPUT') { if (e.key === 'Escape') e.target.blur(); return; } if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Escape' || (e.code === 'Enter' && isF())) { if (!e.repeat) esc(); e.preventDefault(); return; }
  if (isF() || localSel()) { if (T0[e.code] || T1[e.code] || e.code === 'Space') e.preventDefault(); if (!e.repeat) { keys.add(e.code); taps.add(e.code); } if (localSel() && e.code === 'Enter' && canStart()) { e.preventDefault(); startFight(); } return; }
  const d = { ArrowDown: [0, 1], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowLeft: [-1, 0] }[e.code]; if (d) { nav(d[0], d[1]); e.preventDefault(); }
});
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
addEventListener('pointerdown', () => { Snd.init(); document.body.classList.remove('pad'); }); addEventListener('contextmenu', e => e.preventDefault());

/* ---------- moverse por los menús con flechas o joystick ---------- */
const spots = () => [...$('ui').querySelectorAll('section:not([hidden]) button:not(:disabled), section:not([hidden]) input')].filter(b => b.offsetParent);
function nav(dx, dy) {
  const L = spots(), a = document.activeElement; if (!L.length) return; Snd.play('ui');
  if (!L.includes(a)) { (L.find(b => b.classList.contains('big')) || L[0]).focus(); return; }
  const c = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = c(a); let b = null, best = 1e9, wrap = null, far = -1;
  for (const e of L) if (e !== a) { const [u, v] = c(e), p = (u - x) * dx + (v - y) * dy, q = Math.abs((u - x) * dy) + Math.abs((v - y) * dx); if (p > 4 && p + q * 2.2 < best) { best = p + q * 2.2; b = e; } if (p < -4 && q < 60 && -p > far) { far = -p; wrap = e; } }
  if (b || wrap) (b || wrap).focus();
}
function codePad(h) { // escribir el código de sala con el joystick
  const e = $('iCode'), v = e.value.toUpperCase(), n = v.length;
  if (h & (B.U | B.D)) { const c = n ? ABC.indexOf(v[n - 1]) : h & B.U ? -1 : 1; e.value = v.slice(0, -1) + ABC[(c + (h & B.U ? 1 : -1) + ABC.length) % ABC.length]; Snd.play('ui'); }
  else if (h & (B.LK | B.R | ST)) { if (n < 4) e.value = v + 'A'; else $('fJoin').requestSubmit(); }
  else if (h & B.HK) { if (n) e.value = v.slice(0, -1); else esc(); } else if (h & B.L) nav(-1, 0);
}
let rep = 0;
function padMenu() {
  if (Pad.wiz) return;
  for (const d of Dev.ids) {
    if (d[0] !== 'g') continue; const cur = Dev.cur[d]; let h = Dev.hit(d); if (!cur) continue;
    if (h) { Snd.init(); document.body.classList.add('pad'); rep = 0; } else if (cur & 15 && ++rep > 22 && rep % 6 === 0) h = cur & 15; if (!h) continue;
    const a = document.activeElement; if (a === $('iCode')) { codePad(h); return; }
    if (App.scr === 'party' && Party.t < 40) return; // recién termina la partida: lo que venían apretando no toca el tablero
    if (h & 15) nav(h & B.R ? 1 : h & B.L ? -1 : 0, h & 12 ? 0 : h & B.D ? 1 : -1);
    else if (h & (B.LK | ST)) { if (App.scr === 'pause' && h & ST) esc(); else if (spots().includes(a)) { if (a.tagName === 'BUTTON') a.click(); } else nav(0, 1); }
    else if (h & B.HK) esc();
    if (document.activeElement === $('iCode')) $('onMsg').textContent = 'Con el joystick: ↑ ↓ cambia la letra y el botón de aceptar pasa a la siguiente.';
    return;
  }
}

/* ---------- pantallas ---------- */
function show(n) {
  App.scr = n; if (n === 'modes') gameUI(); for (const s of document.querySelectorAll('.scr')) s.hidden = s.id !== n; const f = n === 'fight';
  $('ui').classList.toggle('fight', f || n === 'end' || n === 'pause'); $('ui').classList.toggle('kart', !!App.run && App.run.game === 'fondo'); $('ui').classList.toggle('tiros', !!App.run && App.run.game === 'tiros'); $('ui').classList.toggle('pelotas', !!App.run && App.run.game === 'pelotas'); $('ui').classList.toggle('verso', !!App.run && App.run.game === 'verso'); $('ui').classList.toggle('traicion', !!App.run && App.run.game === 'traicion'); $('ui').classList.toggle('fierros', !!App.run && App.run.game === 'fierros'); document.body.classList.toggle('mira', f && !!App.run && App.run.game === 'tiros'); $('ui').classList.toggle('fin', App.scr === 'end'); $('ui').classList.toggle('many', !!App.run && App.run.game === 'volar' && App.run.seats.length > 4); $('ui').classList.toggle('split', !!App.run && (App.run.game === 'fondo' && VFondo.eyes.length > 2 || App.run.game === 'fierros' && VFierros.eyes.length > 2)); $('bPause').hidden = !f; for (const b of ['bMus', 'bRel', 'bVoz']) $(b).hidden = n !== 'title' && n !== 'pause'; for (const g of ['voley', 'calle']) $('ui').classList.toggle(g, !!App.run && App.run.game === g); $('net').hidden = !(online() && f);
  keys.clear(); if (f) Dev.hold(); if (document.activeElement) document.activeElement.blur();
  if (!f && !(n === 'select' && App.mode === 'local')) { const b = document.querySelector(`#${n} button.big:not(:disabled)`) || document.querySelector(`#${n} button:not(:disabled)`); if (b) b.focus({ preventScroll: true }); }
}
let tt; function toast(t, ms) { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, ms || 4200); }
/* Mismo luchador dos veces: el segundo va con otra ropa */
const ALT = ['#8a4fd0', '#2fa86a', '#e0662a', '#d23f78', '#2f7fd6', '#c79a1e', '#5d6880'];
function outfit(L) { const c = {}; return L.map(F => { const k = c[F.id] = (c[F.id] || 0) + 1; if (k < 2) return F; const a = ALT[k - 2], l = F.look; return Object.assign({}, F, { look: Object.assign({}, l, l.top === 'cuero' ? { hatC: a, bottomC: a } : l.top === 'estampada' ? { topC: shade(a, .35), leaf: [a, shade(a, -.4), '#ffffff'] } : { topC: a }) }); }); }
function begin(run) {
  const kt = run.game === 'fondo', o = run.op; Eng = ENG[run.game]; Vw = VISTAS[run.game]; Dev.plat = !['pinas', 'fierros', 'voley', 'calle', 'traicion'].includes(run.game); App.run = run; App.F = outfit(kt ? o.dr.map(byId) : run.seats.map(q => byId(q.id)));
  const L = run.seats.map((q, i) => i).filter(i => App.mode === 'local' ? run.seats[i].k === 'dev' : mine(run.seats[i])); if (run.game === 'fierros') { Object.assign(VFierros, { cars: o.cars, demo: App.mode === 'demo', net: online(), eyes: L.length ? L : [0] }); Ptr.w = 0; } if (run.game === 'calle') VCalle.ex = o.ex || null; if (run.game === 'voley') VVoley.ai = null;
  if (kt) { Object.assign(VFondo, { cars: o.cars, cup: o.cup ? { n: o.cup.n, tot: o.cup.tot } : null, demo: App.mode === 'demo', net: online(), eyes: L.length ? L : [0], rec: false, best: o.tr ? times()[o.tk] : null }); } App.s = Eng.make(App.F, run.te, run.rot, run.op); App.ai = App.F.map(() => ({})); App.ended = App.paused = false;
  Rel.q = null; Vw.train = App.mode === 'train'; Vw.noHud = false; Vw.tags = run.seats.map(tagOf); Vw.cols = run.seats.map((_, i) => run.who && run.gm !== 'team' ? SC[run.who[i]] : colOf(run.gm, i, run.seats.length)); Vw.me = run.seats.findIndex(mine); Vw.reset(App.F, kt ? o.tk : App.stage); if (run.game === 'pelotas') VPelotas.best = record(); if (run.game === 'tiros') { VTiros.cross = null; VTiros.hum = App.mode === 'demo' ? [] : run.seats.map((_, i) => i).filter(i => run.seats[i].k === 'dev' || mine(run.seats[i])); VTiros.dots = run.seats.map((_, i) => i).filter(i => run.seats[i].k === 'dev' && run.seats[i].dev !== 'k0'); }
}
/* ---------- A FONDO: quién maneja qué ---------- */
const mix8 = L => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; }, times = () => { try { return JSON.parse(localStorage.getItem('alp-tiempos') || '{}') || {}; } catch (_) { return {}; } };
function raceOp(S) { // S: las personas. El resto de la grilla lo completa la compu
  const c = App.cup, n = App.mode === 'train' ? 1 : 8; if (c && c.n < 4) return { tk: (c.t0 + c.n) % Pistas.n, lv: App.lv, it: App.it, sd: Math.random() * 1e9 | 0, dr: c.dr, cars: c.cars, cpu: c.dr.map((_, i) => i < c.seats.length ? 0 : 1), cup: { n: c.n, tot: c.tot.slice() } };
  const dr = S.map(q => q.id), cars = S.map(carOf), pool = mix8(famosos()), cp = mix8([0, 1, 2, 3, 4, 5]).concat(mix8([0, 1, 2, 3, 4, 5])).filter((k, i) => i > 5 || !cars.includes(k)); while (dr.length < n) { dr.push(pool.shift()); cars.push(cp.shift()); }
  const op = { tk: App.tk, lv: App.lv, it: App.it, sd: Math.random() * 1e9 | 0, tr: App.mode === 'train' ? 1 : 0, dr, cars, cpu: dr.map((_, i) => i < S.length ? 0 : 1) };
  if (App.kc === 'copa' && App.mode !== 'train') { App.cup = { n: 0, t0: App.tk, tot: dr.map(() => 0), dr, cars, seats: S.map(q => [q.k === 'pc' ? q.pid : -1, q.id]) }; op.cup = { n: 0, tot: App.cup.tot.slice() }; } else App.cup = null; return op;
}
/* los que completan el equipo en A LOS CAÑOS: famosos que no estén ya jugando */
const relleno = S => mix8(famosos().filter(id => !S.some(q => q.id === id))).slice(0, 4);
/* reglas de A VOLAR para esta pelea; sd es la semilla de los objetos */
const opts = () => traicion() ? { nt: App.yn, ta: App.yt, sd: Math.random() * 1e9 | 0, rl: App.mode === 'train' ? App.yr : 0, hu: App.seats.slice(0, nF()).reduce((m, q, i) => m | (human(q) ? 1 << i : 0), 0) } : voley() ? { li: App.vp, cn: App.vc, sd: Math.random() * 1e9 | 0, tr: App.mode === 'train' ? 1 : 0 } : calle() ? { li: App.cg, cn: App.cc, sd: Math.random() * 1e9 | 0, lv: App.mode === 'train' ? 0 : App.lv, tr: App.mode === 'train' ? 1 : 0, ex: relleno(App.seats.slice(0, nF())) } : fierros() ? { li: App.fv, cn: App.fa, cars: carros(App.seats.slice(0, nF())), sd: Math.random() * 1e9 | 0, tr: App.mode === 'train' ? 1 : 0 } : verso() ? { li: App.vb, sd: Math.random() * 1e9 | 0, tr: App.mode === 'train' ? 1 : 0, hu: App.seats.slice(0, nF()).reduce((m, q, i) => m | (human(q) ? 1 << i : 0), 0) } : pelotas() ? { li: App.vi, cn: App.cn, sd: Math.random() * 1e9 | 0, tr: App.mode === 'train' ? 1 : 0 } : tiros() ? { nr: App.nr, sd: Math.random() * 1e9 | 0, sq: App.mode === 'local' && App.seats.slice(0, nF()).filter(human).length > 1 ? 1 : 0, tr: App.mode === 'train' ? 1 : 0 } : ({ st: App.stage, ru: App.ru, li: 3, it: App.it, sd: Math.random() * 1e9 | 0, tr: App.mode === 'train' ? 1 : 0 });
const tune = () => Snd.music(App.run && App.run.game === 'voley' ? VVoley.song(App.run.op.cn) : App.run && App.run.game === 'calle' ? VCalle.song(App.run.op.cn) : App.run && App.run.game === 'fierros' ? VFierros.song(App.run.op.cn) : App.run && App.run.game === 'verso' ? 'verso' : App.run && App.run.game === 'traicion' ? 'traicion' : App.run && App.run.game === 'pelotas' ? VPelotas.song(App.run.op.cn) : App.run && App.run.game === 'tiros' ? 'tiros' : App.run && App.run.game === 'fondo' ? Pais.ENV[App.run.op.tk].song : App.run && App.run.game === 'volar' && App.stage === 0 ? 'volar' : STAGES[App.stage].id);
function demo() {
  const gm = ['duel', 'team', 'ffa'][Math.random() * 3 | 0], n = gm === 'duel' ? 2 : 4, L = mix8(mix8(ROSTER.map(f => f.id)).slice(0, 4).concat(mix8(famosos()).slice(0, 4)));
  App.mode = 'demo'; App.sess = null; App.stage = Math.random() * STAGES.length | 0; const dk = App.dn++ % 9; if (dk === 8) { begin({ game: 'traicion', op: { nt: 1, ta: 4, sd: Math.random() * 1e9 | 0, dm: 1 }, rot: 0, gm: 'ffa', te: [0, 1, 2, 3, 4, 5], seats: L.slice(0, 6).map(id => ({ k: 'cpu', id })) }); Vw.noHud = true; return; } if (dk > 5 && G3.init()) { const v = dk === 6; begin({ game: v ? 'voley' : 'calle', op: { li: 3, cn: (v ? App.dv++ : App.dl++) % 4, sd: Math.random() * 1e9 | 0, lv: 2, dm: 1 }, rot: 0, gm: 'team', te: [0, 0, 1, 1], seats: L.slice(0, 4).map(id => ({ k: 'cpu', id })) }); Vw.noHud = true; return; }
  if (dk === 5 && G3.init()) { const F = mix8(L.concat(L)).slice(0, 6); begin({ game: 'fierros', op: { li: 2, cn: App.df++ % 4, cars: mix8([0, 1, 2, 3, 4, 5]), sd: Math.random() * 1e9 | 0, dm: 1 }, rot: 0, gm: 'ffa', te: [0, 1, 2, 3, 4, 5], seats: F.map(id => ({ k: 'cpu', id })) }); Vw.noHud = true; return; }
  if (dk === 3 && G3.init()) { begin({ game: 'pelotas', op: { li: 6, cn: App.dc++ % 4, sd: Math.random() * 1e9 | 0, dm: 1 }, rot: 0, gm: 'ffa', te: [0, 1, 2, 3], seats: L.slice(0, 4).map(id => ({ k: 'cpu', id })) }); Vw.noHud = true; return; }
  if (dk === 4) { begin({ game: 'verso', op: { li: 1, sd: Math.random() * 1e9 | 0, dm: 1 }, rot: 0, gm: 'ffa', te: [0, 1, 2, 3], seats: L.slice(0, 4).map(id => ({ k: 'cpu', id })) }); Vw.noHud = true; return; }
  if (dk === 1 && G3.init()) { const dr = mix8(L.concat(L)).slice(0, 8); begin({ game: 'fondo', op: { tk: App.dt++ % Pistas.n, lv: 2, it: 1, sd: Math.random() * 1e9 | 0, dm: 1, dr, cars: mix8([0, 1, 2, 3, 4, 5, 0, 2]), cpu: dr.map(() => 1) }, rot: 0, gm: 'ffa', te: [0], seats: [{ k: 'cpu', id: dr[0] }] }); return; } begin({ game: ['volar', 'tiros', 'pinas'][App.dg++ % 3], op: { st: App.stage, ru: 'vidas', li: 2, it: 1, sd: Math.random() * 1e9 | 0, nr: 1, dm: 1 }, rot: 0, gm, te: teamsOf(gm, n), seats: L.slice(0, n).map(id => ({ k: 'cpu', id })) }); Vw.noHud = true;
}
function home() { if (Net.st !== 'off') Net.close(); $('toast').hidden = true; App.sets = {}; App.seats = []; App.busy = false; App.cup = App.party = null; Snd.music('menu'); demo(); show('title'); }
function esc() {
  const s = App.scr;
  if (Pad.wiz) { Pad.wiz = null; padUI(); }
  else if (s === 'fight') { if (!online()) App.paused = true; Snd.play('ui'); $('pause').querySelector('h2').textContent = online() ? '¿Te vas?' : 'Pausa'; show('pause'); }
  else if (s === 'pause') { App.paused = false; show('fight'); } else if (s === 'help') helpBack(); else if (s === 'pad') openHelp(helpF); else if (s === 'select') $('bSelBack').click(); else if (s === 'online' || s === 'modes' || s === 'con') home();
}

/* ---------- elegir luchadores ---------- */
function mkCards() {
  $('cards').innerHTML = ''; ROSTER.concat(FAMOSOS).forEach(F => { const b = document.createElement('button'), c = document.createElement('canvas'), n = document.createElement('b'), g = document.createElement('i'); c.width = c.height = 180; drawPortrait(c, F, 'n'); n.textContent = F.name; b.append(c, n, g); b.dataset.id = F.id; if (FAMOSOS.includes(F)) b.dataset.fam = 1; b.setAttribute('aria-label', `${F.name}, ${F.job}`); b.onclick = () => choose(F.id); $('cards').append(b); });
}
/* La compu usa a los famosos. Primero reserva los que ya están puestos, así no cambian solos */
function fillCpu() { const used = App.seats.filter(human).map(q => q.id), rest = mix8(famosos()); for (const q of App.seats) if (!human(q)) { if (!rest.includes(q.id)) q.id = rest[0] || FAMOSOS[0].id; rest.splice(rest.indexOf(q.id), 1); } }
/* Primero van las personas. En equipos solo se mueve al que quedó sin lugar, para no desarmarlos */
function tidy() {
  const h = App.seats.filter(human).length, m = MX(); App.nf = clamp(App.nf, clamp(h, traicion() ? 4 : 3, m), m); App.nt = clamp(App.nt, clamp(h + h % 2, 4, m), m); App.np = clamp(App.np, clamp(h, 2, m), m);
  if (gmx() !== 'team') App.seats = App.seats.filter(human).concat(App.seats.filter(q => !human(q)));
  else for (let i = 0, n = nF(), s = App.seats; i < n && i < s.length; i++) if (!human(s[i])) { const j = s.findIndex((q, k) => k >= n && human(q)); if (j < 0) break; [s[i], s[j]] = [s[j], s[i]]; }
  for (const q of App.seats) if (!human(q)) q.k = free().k; fillCpu();
}
function setMode(gm) { App.gm = gmFix(gm); for (const q of App.seats) q.lock = false; tidy(); }
/* Reparte los equipos de otra forma: a cuatro hay tres maneras y van en orden; con más, al azar */
function shuffle() {
  const s = App.seats, n = nF(); let L = [s[0], s[2], s[3], s[1]]; if (n > 4) { const a = s.slice(0, n), h = n / 2; let k; do { L = mix8(a); k = L.slice(0, h).filter(q => a.indexOf(q) < h).length; } while (!k || k === h); }
  App.seats = L.concat(s.slice(n)); for (const q of App.seats) q.lock = false;
}
/* Entran los que miraban y salen otros tantos. En 1 vs 1, de a uno */
function rotate() { const h = App.seats.filter(human), n = nF(), k = App.gm === 'duel' ? 1 : Math.min(n, h.length - n); App.seats = h.slice(k).concat(h.slice(0, k), App.seats.filter(q => !human(q))); for (const q of App.seats) q.lock = false; }
function toSelect(mode) {
  App.mode = mode; App.sess = null; App.s = null; App.turn = 0; App.selT = 0; App.busy = false; App.cup = App.party = null; if (mode === 'local' && traicion()) App.game = 'volar'; if (mode === 'train') { if (party()) App.game = 'volar'; App.gm = traicion() ? 'ffa' : 'duel'; } else App.gm = gmFix(App.gm);
  if (mode === 'cpu' || mode === 'train') { const id = App.last.me || 'rodri', o = mix8(famosos()); App.seats = [{ k: 'me', id, lock: false }].concat(o.slice(0, 7).map(x => ({ k: 'cpu', id: x, lock: false }))); }
  else if (mode === 'local') { if (!App.seats.some(q => q.k === 'dev')) App.seats = [0, 1, 2, 3, 4, 5, 6, 7].map(free); for (const q of App.seats) q.lock = false; tidy(); }
  show('select'); selUI();
}
function choose(id) {
  Snd.play('ui');
  if (online()) { const q = App.seats[mySeat()]; if (!q) return; q.id = id; q.car = undefined; q.lock = false; mySend(q); return; }
  if (App.mode === 'local') { const q = App.seats.find(q => q.k === 'dev' && !q.lock); if (q) { q.id = id; q.car = undefined; } else if (!App.seats.some(human)) sit('k0', id); fillCpu(); }
  else { App.seats[App.turn].id = id; App.seats[App.turn].car = undefined; if (!App.turn) App.last.me = id; }
  selUI();
}
/* auto: el suyo preferido, o el que elija */
function pickCar(k) { Snd.play('ui'); const q = online() ? App.seats[mySeat()] : App.mode === 'local' ? App.seats.find(q => q.k === 'dev' && !q.lock) : App.seats[0]; if (!q) return; q.car = k; if (online()) { q.lock = false; mySend(q); } selUI(); }
function mkCars() { $('cars').innerHTML = ''; if (!G3.init()) return; Fondo.CARS.forEach((C, i) => { const b = document.createElement('button'), c = document.createElement('canvas'), n = document.createElement('b'), g = document.createElement('i'); c.width = 220; c.height = 124; VFondo.thumb(c, i); n.textContent = C.n; b.append(c, n, g); b.setAttribute('aria-label', C.n + '. ' + C.d); b.onclick = () => pickCar(i); $('cars').append(b); }); }
const ready = () => { const q = App.seats.slice(0, nF()).filter(human); return [q.filter(x => x.lock).length, q.length]; };
function canStart() { const [a, b] = ready(); return b > 0 && a === b && (!party() || nF() > 1) && (gmx() !== 'duel' || b === 2) && (!online() || App.seats.filter(human).length > 1); }
function selUI() {
  const on = online(), loc = App.mode === 'local', boss = !on || Net.host, n = nF(), t = App.turn, me = mySeat(), my = App.seats[me], [a, b] = ready(), go = canStart(), kt = kart(), fr = fierros(), au = autos(); $('select').classList.toggle('kart', au); $('select').classList.toggle('sala', on); $('select').classList.toggle('many', n > 4 && !au); $('cars').hidden = !au; if (au && !$('cars').children.length) mkCars();
  const turnT = party() ? ['Elegí tu luchador'] : au ? ['Elegí piloto y auto'] : App.gm === 'team' ? ['Elegí tu luchador', 'Elegí a tu compañero', 'Elegí al primer rival', 'Elegí al otro rival'] : App.gm === 'ffa' ? ['Elegí tu luchador', 'Elegí al rival 1', 'Elegí al rival 2', 'Elegí al rival 3'] : ['Elegí tu luchador', 'Elegí a tu rival'];
  $('selH').textContent = loc ? (go ? '¡Todos listos!' : b ? `Listos ${a} de ${b}` : 'Aprieten un botón para entrar') : !on ? turnT[t] : App.busy ? (kt ? 'Están corriendo: entrás en la próxima' : 'Están peleando: entrás en la próxima') : me >= n ? 'Esta la mirás' : my && my.lock ? (go ? '¡Todos listos!' : `Listos ${a} de ${Math.max(b, gmx() === 'duel' ? 2 : b)}`) : au ? 'Elegí piloto y auto' : 'Elegí tu luchador';
  if (deporte() || pelotas() || verso() || traicion()) $('selH').textContent = $('selH').textContent.replace('luchador', 'jugador').replace('Están peleando', 'Están jugando'); $('selRoom').hidden = !on; if (on) { $('oCode').textContent = Net.code; $('selN').textContent = `${App.seats.filter(human).length} de ${MAXPC}`; }
  const fam = !on && !loc && t > 0 && !party(); $('select').classList.toggle('fam', fam);
  for (const c of $('cards').children) {
    c.hidden = !!c.dataset.fam !== fam;
    const L = App.seats.map((q, i) => [q, i]).filter(([q, i]) => q.id === c.dataset.id && (on ? human(q) : loc ? q.k === 'dev' : i <= t)); const cur = on ? my : loc ? null : App.seats[t];
    c.style.borderColor = cur && cur.id === c.dataset.id ? '#fff' : ''; const g = c.lastChild; g.innerHTML = ''; for (const [q, i] of L) { const e = document.createElement('u'); e.textContent = tagOf(q); e.style.background = i < n ? colOf(gmx(), i, n) : '#9aa3b5'; g.append(e); }
  }
  if (au) [...$('cars').children].forEach((c, k) => { const L = App.seats.map((q, i) => [q, i]).filter(([q, i]) => human(q) && carOf(q) === k), cur = on ? my : loc ? null : App.seats[0]; c.style.borderColor = cur && carOf(cur) === k ? '#fff' : ''; const g = c.lastChild; g.innerHTML = ''; for (const [q, i] of L) { const e = document.createElement('u'); e.textContent = tagOf(q); e.style.background = i < n ? colOf(gmx(), i, n) : SC[i]; g.append(e); } });
  const lb = $('bLock'); lb.textContent = loc ? (go ? '¡Empezar!' : 'Esperando…') : on ? (my && my.lock ? (go && boss ? '¡Empezar!' : 'Cambiar') : '¡Listo!') : party() ? '¡A la party!' : kt ? '¡A correr!' : fr ? '¡A los fierros!' : t === n - 1 || solo() || n > 4 ? (voley() ? '¡A la red!' : calle() ? '¡A la cancha!' : tiros() ? '¡A los tiros!' : pelotas() ? '¡A los pelotazos!' : verso() ? '¡A mentir!' : traicion() ? '¡A la quinta!' : '¡A pelear!') : '¡Listo!'; lb.disabled = (loc && !go) || (on && (App.busy || !my || me >= n));
  const chips = (box, L) => { box.innerHTML = ''; let gr = box; for (const c of L) { if (typeof c === 'string') { const e = document.createElement('span'); e.textContent = c; gr = document.createElement('div'); gr.className = 'gr'; gr.append(e); box.append(gr); continue; } const [tx, on1, f, dis] = c, b2 = document.createElement('button'); b2.textContent = tx; if (on1 !== null) b2.setAttribute('aria-pressed', on1); b2.disabled = !!dis; b2.onclick = () => { Snd.play('ui'); f(); if (on) sync(); selUI(); const k = [...box.querySelectorAll('button')].find(x => x.textContent === tx); if (k && !loc) k.focus(); }; gr.append(b2); } };
  const modos = party() ? [] : kt ? Object.keys(KC).map(k => [KC[k], App.kc === k, () => App.kc = k, !boss]) : Object.keys(GMS).filter(gmOk).map(k => [gmN(k), App.gm === k, () => { if (App.gm !== k) { setMode(k); App.turn = 0; } }, !boss]);
  chips($('selMode'), (App.mode === 'train' ? [] : ['party']).concat(Object.keys(GAMES).filter(k => !loc || k !== 'traicion')).map(k => [CORTO[k], App.game === k, () => { if (App.game !== k) { App.game = k; App.turn = 0; App.gm = App.mode === 'train' ? (traicion() ? 'ffa' : 'duel') : gmFix(App.gm); tidy(); for (const q of App.seats) q.lock = false; } }, !boss]));
  const hs = App.seats.filter(human).length, L = party() ? ['Partidas:'].concat(Party.NG.map(k => [k + '', App.pn === k, () => App.pn = k, !boss]), '  Juegan:', [2, 3, 4, 5, 6, 7, 8].filter(k => k <= MX()).map(k => [k + '', n === k, () => { App.np = k; tidy(); }, !boss || App.seats.filter(human).length > k])) : traicion() ? ['Tareas para cada uno:'].concat(Traicion.TA.map(k => [k + '', App.yt === k, () => App.yt = k, !boss]), n > 7 ? ['  Traidores:'].concat(Traicion.TR.map(k => [k + '', App.yn === k, () => App.yn = k, !boss])) : [], App.mode === 'train' ? ['  Te toca:'].concat(['Al azar', 'Pibe', 'Traidor'].map((x, k) => [x, App.yr === k, () => App.yr = k])) : []) : voley() ? ['Cancha:'].concat(Voley.CN.map((x, i) => [x, App.vc === i, () => App.vc = i, !boss]), App.mode === 'train' ? [] : ['  Puntos:'].concat(Voley.LI.map(k => [k + '', App.vp === k, () => App.vp = k, !boss]))) : calle() ? ['Cancha:'].concat(Calle.CN.map((x, i) => [x, App.cc === i, () => App.cc = i, !boss]), App.mode === 'train' ? [] : ['  Goles:'].concat(Calle.LI.map(k => [k + '', App.cg === k, () => App.cg = k, !boss]))) : verso() ? (App.mode === 'train' ? [] : ['Vidas:'].concat(Verso.LI.map(k => [k + '', App.vb === k, () => App.vb = k, !boss]))) : pelotas() ? ['Cancha:'].concat(Pelotas.CN.map((x, i) => [x, App.cn === i, () => App.cn = i, !boss]), App.mode === 'train' ? [] : ['  Vidas:'].concat(Pelotas.LI.map(k => [k + '', App.vi === k, () => App.vi = k, !boss]))) : tiros() ? (App.mode === 'train' ? [] : ['Gana el que llega a:'].concat(NRS().map(k => [k + ' rondas', App.nr === k, () => App.nr = k, !boss]))) : kt ? [] : fr ? ['Arena:'].concat(Fierros.CN.map((x, i) => [x, App.fa === i, () => App.fa = i, !boss]), App.mode === 'train' ? [] : ['  Vidas:'].concat(Fierros.LI.map(k => [k + '', App.fv === k, () => App.fv = k, !boss]))) : ['Dónde:'].concat(STAGES.map((S, i) => [S.name, App.stage === i, () => App.stage = i, !boss]));
  if (App.mode !== 'train' && !party() && !traicion()) L.unshift('Modo:', ...modos); // los modos van abajo: arriba, con siete juegos, no entran
  if (volar() && App.mode !== 'train') L.push('  Se gana por:', ...Object.keys(RU).map(k => [RU[k], App.ru === k, () => App.ru = k, !boss]));
  const mx = MX(), hn = Math.min(hs, mx);
  if (App.gm === 'ffa' && !kt && !party()) L.push(verso() ? '  Se sientan:' : traicion() ? '  Juegan:' : '  Pelean:', ...[3, 4, 5, 6, 7, 8].filter(k => k <= mx && (k > 3 || !traicion())).map(k => [k + '', n === k, () => { App.nf = k; App.turn = Math.min(App.turn, k - 1); }, !boss || hn > k]));
  if (App.gm === 'team' && !kt && !party() && mx > 4) L.push('  Equipos:', ...[4, 6, 8].map(k => [`${k / 2} vs ${k / 2}`, n === k, () => { App.nt = k; tidy(); }, !boss || hn > k]));
  if (boss && !kt && !party() && App.gm === 'team' && (on || loc)) L.push('  ', ['Cambiar equipos', null, shuffle]);
  if (boss && !kt && on && hs > n) L.push('  ', ['Cambiar quién pelea', null, rotate]);
  if ((App.mode !== 'train' || traicion()) && boss && (kt || App.seats.slice(0, n).some(q => q.k === 'cpu'))) L.push('  Compu:', ...['Fácil', 'Normal', 'Brava'].map((x, i) => [x, App.lv === i, () => App.lv = i]));
  if (volar() || (kt && App.mode !== 'train')) L.push('  Objetos:', ['Sí', App.it === 1, () => App.it = 1, !boss], ['No', App.it === 0, () => App.it = 0, !boss]);
  if (kt) L.push(App.kc === 'copa' && App.mode !== 'train' ? 'Empieza en:' : 'Pista:', ...Pistas.D.map((S, i) => [S.name, App.tk === i, () => App.tk = i, !boss])); // las pistas al final, en su propio renglón
  chips($('opts'), L);
  $('selTip').textContent = party() ? `${n > 4 ? 'Con más de 4 no sale Clásico. ' : 'Salen todos los juegos, al azar. '}${n === 2 ? 'El que gana suma 10 y el otro 4' : 'El 1º suma 10, el 2º 7, el 3º 5' + (n > 3 ? ', el 4º 4' : '') + (n > 4 ? ' y así' : '')}. La última vale doble.` : kt && App.kc === 'copa' ? `La copa: ${[0, 1, 2, 3].map(i => Pistas.D[(App.tk + i) % Pistas.n].name).join(' → ')}.` : au && loc ? 'Cada uno con lo suyo: ← → piloto · ↑ ↓ auto · piña o patada rápida acepta · patada fuerte vuelve' : kt ? (on ? `Corren hasta ${MAXPC} personas. La compu maneja los autos que falten.` : '') : loc ? 'Cada uno con lo suyo: ← → elige · piña o patada rápida acepta · patada fuerte vuelve' : on && hs > n ? `En ${App.gm === 'duel' ? '1 vs 1 pelean dos' : 'Clásico pelean hasta 4'}. Esta la miran: ${App.seats.slice(n).filter(human).map(tagOf).join(', ')}.` : fr ? (() => { const q = on ? my : App.seats[0]; if (!q) return ''; const id = Fondo.CARS[carOf(q)].id; return `Especial de tu auto: ${Fierros.ESP[id].n.toLowerCase()}. ${Fierros.ESP[id].t}${on && hs < n ? ' Los lugares libres los juega la compu.' : ''}`; })() : traicion() ? (App.mode === 'train' ? 'Elegí de qué te toca y probá tranquilo. Las tareas y los sabotajes son los mismos.' : `${n > 7 && App.yn > 1 ? 'Dos traidores escondidos' : 'Un traidor escondido'} entre ustedes. Hagan las tareas, desconfíen y voten.${on ? ' Se juega hablando, pero el que se duerme no cuenta nada.' : ''}`) : on && hs < n && App.gm !== 'duel' ? 'Los lugares libres los juega la compu.' : voley() ? VVoley.TX[App.vc] + (App.mode === 'train' ? ' Se juega punto a punto, sin límite.' : ' Tres toques por lado, y se gana por dos.') : calle() ? VCalle.TX[App.cc] + (n < 6 ? ' Cada equipo se completa con famosos y un arquero.' : ' Cada equipo lleva un arquero famoso.') : tiros() ? (App.mode === 'train' ? 'Cada vez que bajás al muñeco elegís otra carta. Sirve para probar combinaciones.' : 'Se mueve con A y D, se apunta y se tira con el mouse. El que pierde la ronda elige una carta.') : pelotas() ? VPelotas.TX[App.cn] : verso() ? (App.mode === 'train' ? 'No perdés vidas, y ves tu chance de ganar cada mano.' : 'Póker con dos cartas en la mano y cinco en la mesa. Se apuestan piñas, y se puede mentir.') : ''; $('selTip').hidden = !$('selTip').textContent;
}
function lockIn() {
  Snd.play('ok');
  if (online()) { const q = App.seats[mySeat()]; if (q.lock && Net.host && canStart()) { tryGo(true); return; } q.lock = !q.lock; mySend(q); return; }
  if (App.mode === 'local') { if (canStart()) startFight(); return; }
  if (App.turn < nF() - 1 && nF() < 5 && !solo() && !autos()) { App.turn++; selUI(); $('bLock').focus(); } else startFight();
}
function startFight() { const n = nF(); if (party()) { Party.start(); return; } if (kart()) { const S = App.seats.filter(human).map(q => Object.assign({}, q)); begin({ game: 'fondo', op: raceOp(S), gm: 'ffa', te: S.map((_, i) => i), rot: Math.random() * 8 | 0, seats: S }); tune(); show('fight'); return; } begin({ game: App.game, op: opts(), gm: App.gm, te: teamsOf(App.gm, n), rot: Math.random() * n | 0, seats: App.seats.slice(0, n).map(q => Object.assign({}, q)) }); tune(); show('fight'); }

/* ---------- varios en esta PC: cada uno con su teclado o joystick ---------- */
const localSel = () => App.scr === 'select' && App.mode === 'local';
function sit(d, id) {
  if (App.seats.filter(human).length > 3) return; // en una PC entran hasta 4
  const i = App.seats.findIndex((q, k) => !human(q) && k < Math.max(nF(), gmx() === 'ffa' ? 4 : 0)); if (i < 0) return; const nums = App.seats.map(q => q.num), num = [1, 2, 3, 4].find(k => !nums.includes(k));
  const used = App.seats.filter(human).map(q => q.id); App.seats[i] = { k: 'dev', dev: d, num, id: id || (ROSTER.find(f => !used.includes(f.id)) || ROSTER[0]).id, lock: false }; tidy(); Snd.play('ok');
}
function localTick() {
  const GO = B.LP | B.LK | ST, NO = B.HP | B.HK; let ch = false;
  for (const d of Dev.ids) {
    const h = Dev.hit(d); if (!h) continue; if (d[0] === 'g') { Snd.init(); document.body.classList.add('pad'); }
    const q = App.seats.find(x => x.k === 'dev' && x.dev === d);
    if (!q) { if (h & (GO | B.HP | B.SP | B.SU)) { sit(d); ch = true; } else if (h & B.HK && !App.seats.some(human)) { $('bSelBack').click(); return; } continue; }
    if (h & GO) { if (!q.lock) { q.lock = true; Snd.play('ok'); } else if (canStart()) { Snd.play('ok'); startFight(); return; } ch = true; }
    else if (h & NO) { Snd.play('ui'); if (q.lock) q.lock = false; else { App.seats[App.seats.indexOf(q)] = free(); tidy(); } ch = true; }
    else if (h & 12 && !q.lock) { const k = ROSTER.findIndex(f => f.id === q.id); q.id = ROSTER[(k + (h & B.R ? 1 : -1) + ROSTER.length) % ROSTER.length].id; q.car = undefined; fillCpu(); Snd.play('ui'); ch = true; }
    else if (h & 3 && !q.lock && autos()) { q.car = (carOf(q) + (h & B.D ? 1 : 5)) % 6; Snd.play('ui'); ch = true; }
    else if (h & B.SP && party()) { const L = Party.NG; App.pn = L[(L.indexOf(App.pn) + 1) % L.length]; Snd.play('ui'); ch = true; }
    else if (h & B.SP && kart()) { App.tk = (App.tk + 1) % Pistas.n; Snd.play('ui'); ch = true; }
    else if (h & B.SP && fierros()) { App.fa = (App.fa + 1) % 4; Snd.play('ui'); ch = true; }
    else if (h & B.SP && tiros()) { const L = NRS(); App.nr = L[(L.indexOf(App.nr) + 1) % 3]; Snd.play('ui'); ch = true; }
    else if (h & B.SP && verso()) { App.vb = App.vb % 3 + 1; Snd.play('ui'); ch = true; }
    else if (h & B.SP && voley()) { App.vc = (App.vc + 1) % 4; Snd.play('ui'); ch = true; }
    else if (h & B.SP && calle()) { App.cc = (App.cc + 1) % 4; Snd.play('ui'); ch = true; }
    else if (h & B.SP && pelotas()) { App.cn = (App.cn + 1) % 4; Snd.play('ui'); ch = true; }
    else if (h & B.SP) { App.stage = (App.stage + 1) % STAGES.length; Snd.play('ui'); ch = true; }
  }
  if (ch) selUI();
}

/* ---------- online ---------- */
const roomMsg = () => ({ t: 'room', game: App.game, ru: App.ru, nr: App.nr, cn: App.cn, vi: App.vi, vb: App.vb, yn: App.yn, yt: App.yt, fa: App.fa, fv: App.fv, vc: App.vc, vp: App.vp, cc: App.cc, cg: App.cg, it: App.it, gm: App.gm, nf: App.nf, nt: App.nt, stage: App.stage, kc: App.kc, tk: App.tk, seats: App.seats.map(q => [q.k === 'pc' ? q.pid : -1, q.id, q.lock ? 1 : 0, carOf(q)]), sets: App.sets, busy: App.busy, np: App.np, pn: App.pn, pt: Party.pack() });
function redraw() { if (App.scr === 'select') selUI(); else if (App.scr === 'end') endUI(); else if (App.scr === 'party') Party.ui(); }
function sync() { if (Net.host) Net.all(roomMsg()); } // la sala manda; los demás copian
function mySend(q) { if (Net.host) { fillCpu(); sync(); redraw(); tryGo(); } else { Net.hub.msg({ t: 'pick', id: q.id, lock: q.lock, car: carOf(q) }); redraw(); } }
function lobby() { for (const q of App.seats) q.lock = false; toSelect('online'); if (Net.host) { tidy(); sync(); selUI(); } }
/* cuadros de espera según la distancia entre los que juegan: dos invitados se hablan pasando por la sala */
const lag = S => { const far = S.map(q => q.k === 'pc' && q.pid ? (Net.on().find(l => l.pid === q.pid) || { rtt: 0 }).rtt : 0).sort((a, b) => b - a), rtt = far[0] + (far[1] ? far[1] + 16 : 0); return rtt < 50 ? 1 : rtt < 110 ? 2 : rtt < 180 ? 3 : 4; };
function tryGo(force) {
  if (!Net.host || App.busy || !canStart()) return; const n = nF(), S = App.seats.slice(0, n); if (!force && App.scr === 'select' && S.some(q => !human(q))) return; // con compu, arranca quien creó la sala
  if (party()) { if (!App.party || Party.fin) { Party.start(); return; } const r = Party.arma(); App.ep = App.ep % 250 + 1; const g = { t: 'go', game: r.game, op: r.op, ep: App.ep, gm: r.gm, rot: r.rot, stage: r.stage, dl: lag(r.seats), seats: r.seats.map(q => [q.k === 'pc' ? q.pid : -1, q.id]), who: r.who, pt: Party.pack() }; Net.all(g); goOnline(g); for (const q of App.seats) q.lock = false; App.busy = true; sync(); return; }
  const kt = kart(), c = kt && App.cup && App.cup.n < 4 ? App.cup : null, SS = c ? c.seats.map(([p, id]) => [p === 0 || Net.on().some(l => l.pid === p) ? p : -1, id]) : S.map(q => [q.k === 'pc' ? q.pid : -1, q.id]);
  App.ep = App.ep % 250 + 1; const g = { t: 'go', game: App.game, op: kt ? raceOp(S) : opts(), ep: App.ep, gm: gmx(), rot: Math.random() * (kt ? 8 : n) | 0, stage: App.stage, dl: lag(S), seats: SS }; Net.all(g); goOnline(g); for (const q of App.seats) q.lock = false; App.busy = true; sync();
}
function goOnline(g) {
  const o = g.op || {}, kt = g.game === 'fondo', ok = GAMES[g.game] && (kt ? Array.isArray(o.dr) && o.dr.length === 8 && o.dr.every(byId) && Array.isArray(o.cars) && o.cars.length === 8 && o.cars.every(k => Fondo.CARS[k]) && Pistas.D[o.tk] : g.game === 'fierros' ? Fierros.LI.includes(o.li) && !!Fierros.CN[o.cn] && Array.isArray(o.cars) && Array.isArray(g.seats) && o.cars.length === g.seats.length && o.cars.every(k => Fondo.CARS[k]) : g.game === 'voley' ? Voley.LI.includes(o.li) && !!Voley.CN[o.cn] && g.gm !== 'ffa' : g.game === 'calle' ? Calle.LI.includes(o.li) && !!Calle.CN[o.cn] && g.gm !== 'ffa' : g.game === 'verso' ? Verso.LI.includes(o.li) && g.gm !== 'team' : g.game === 'traicion' ? Traicion.TR.includes(o.nt) && Traicion.TA.includes(o.ta) && g.gm === 'ffa' && Array.isArray(g.seats) && g.seats.length > 3 : g.game === 'pelotas' ? Pelotas.LI.includes(o.li) && !!Pelotas.CN[o.cn] : g.game === 'tiros' ? [2, 3, 5, 7].includes(o.nr) : RU[o.ru]) && GMS[g.gm] && Array.isArray(g.seats) && g.seats.length >= 2 && g.seats.length <= (g.game === 'pinas' ? 4 : 8) && (g.gm !== 'team' || g.seats.length % 2 === 0) && g.seats.every(q => byId(q[1])); const pt = g.pt ? Party.read(g.pt) : null; if (!ok || (g.pt && (!pt || !Array.isArray(g.who) || new Set(g.who.filter(i => i !== -1)).size !== pt.P.length || !g.who.every(i => i === -1 || pt.P[i])))) return Net.fail('La sala mandó datos que no entiendo.');
  const seats = g.seats.map(([pid, id]) => ({ k: pid < 0 ? 'cpu' : 'pc', pid: pid | 0, id })), te = teamsOf(g.gm, seats.length), of = p => seats.map((q, i) => i).filter(i => seats[i].pid === p);
  App.mode = 'online'; App.stage = clamp(g.stage | 0, 0, STAGES.length - 1); App.ep = g.ep & 255; const op = kt ? { tk: o.tk, lv: clamp(o.lv | 0, 0, 2), it: o.it ? 1 : 0, sd: o.sd | 0, tr: 0, dr: o.dr, cars: o.cars, cpu: o.dr.map((_, i) => i < seats.length ? 0 : 1), cup: o.cup && Array.isArray(o.cup.tot) ? { n: o.cup.n | 0, tot: o.cup.tot.map(Number) } : null } : g.game === 'fierros' ? { li: o.li, cn: o.cn, cars: o.cars.slice(), sd: o.sd | 0, tr: 0 } : g.game === 'voley' ? { li: o.li, cn: o.cn, sd: o.sd | 0, tr: 0 } : g.game === 'calle' ? { li: o.li, cn: o.cn, sd: o.sd | 0, lv: clamp(o.lv | 0, 0, 2), tr: 0, ex: Array.isArray(o.ex) ? o.ex.slice(0, 4).filter(byId) : [] } : g.game === 'traicion' ? { nt: o.nt, ta: o.ta, sd: o.sd | 0, rl: 0, hu: o.hu & 255 } : g.game === 'verso' ? { li: o.li, sd: o.sd | 0, tr: 0, hu: o.hu & 255 } : g.game === 'pelotas' ? { li: o.li, cn: o.cn, sd: o.sd | 0, tr: 0 } : g.game === 'tiros' ? { nr: o.nr, sd: o.sd | 0, sq: 0, tr: 0 } : { st: App.stage, ru: o.ru, li: clamp(o.li | 0, 1, 9), it: o.it ? 1 : 0, sd: o.sd | 0, tr: 0 }; App.game = pt ? 'party' : g.game; if (!Net.host) App.party = pt; if (kt && !Net.host) App.cup = op.cup ? { n: op.cup.n, tot: op.cup.tot.slice() } : null; begin(Object.assign({ game: g.game, op, gm: g.gm, te, rot: g.rot & 7, seats }, pt ? { who: g.who, pt: 1 } : {})); const own = of(Net.pid).concat(Net.host ? of(-1) : []);
  App.sess = new Session(App.F.slice(0, seats.length), te, g.rot & 7, own, clamp(g.dl | 0, 1, 6), App.ep, Net.host ? Net.on().map(l => ({ pid: l.pid, own: of(l.pid) })) : [{ pid: 0, own: seats.map((q, i) => i).filter(i => !own.includes(i)) }], Net.host, (p, b) => { const l = Net.links.find(q => q.pid === p); if (l) l.raw(b); }, (f, h) => { if (!Net.host) Net.hub.msg({ t: 'ck', f, h, ep: App.ep }); }, Eng, op);
  App.s = App.sess.s; tune(); show('fight');
}
Net.cb.state = st => {
  if (st === 'link') { $('onMsg').textContent = 'Conectando con la sala…'; return; }
  if (st === 'puente') { $('onMsg').textContent = 'La conexión directa no sale. Probando por el puente…'; return; }
  App.sets = {}; App.mode = 'online'; Snd.play('bell');
  if (st === 'room') { App.gm = 'duel'; App.seats = [{ k: 'pc', pid: 0, id: App.last.me || 'rodri', lock: false }]; while (App.seats.length < MAXPC) App.seats.push(free()); tidy(); }
  else App.seats = [{ k: 'pc', pid: Net.pid, id: 'rodri', lock: false }];
  toSelect('online');
};
Net.cb.join = l => {
  const i = App.seats.findIndex(q => !human(q)); if (i < 0) return; const used = App.seats.filter(human).map(q => q.id);
  App.seats[i] = { k: 'pc', pid: l.pid, id: (ROSTER.find(f => !used.includes(f.id)) || ROSTER[0]).id, lock: false }; tidy(); Snd.play('bell'); Rel.di('entra'); sync(); redraw(); toast(`Entró J${l.pid + 1}. Son ${App.seats.filter(human).length} de ${MAXPC}.`, 2600);
};
Net.cb.leave = l => {
  const tag = 'J' + (l.pid + 1), i = App.seats.findIndex(q => q.k === 'pc' && q.pid === l.pid); if (i >= 0) App.seats[i] = free(); delete App.sets['p' + l.pid]; tidy(); Snd.play('bad');
  if (App.sess) {
    const k = App.run.seats.findIndex(q => q.pid === l.pid);
    if (k >= 0 && App.busy && App.run.gm === 'duel') { back(`Se fue ${tag}.`); return; }
    App.sess.drop(l.pid); if (k >= 0) { App.run.seats[k] = { k: 'cpu', pid: -1, id: App.run.seats[k].id }; if (App.busy) { const m = { t: 'note', k, s: `Se fue ${tag}. Sigue la compu.` }; Net.all(m); note(m); sync(); return; } }
  }
  toast(`Se fue ${tag}.`, 2600); sync(); redraw(); if (App.scr === 'end' || App.scr === 'party') tryGo();
};
Net.cb.miss = t => toast(t, 12000);
Net.cb.fail = t => { Snd.play('bad'); if (App.scr !== 'online') { home(); show('online'); } $('onMsg').textContent = t; };
Net.cb.lost = () => { App.sess = null; Snd.play('bad'); home(); toast('Se cerró la sala o se cortó la conexión.'); };
Net.cb.inp = (b, l) => { if (App.sess) App.sess.recv(l.pid, b, l.rtt); };
function note(m) { if (App.run && App.run.seats[m.k]) { App.run.seats[m.k].k = 'cpu'; App.run.seats[m.k].pid = -1; Vw.tags[m.k] = 'COMPU'; } toast(m.s + '', 3200); }
function back(why) { App.party = null; Net.all({ t: 'sel', s: why || '' }); lobby(); if (why) toast(why, 3200); } // todos a elegir de nuevo
Net.cb.msg = (m, l) => {
  if (Net.host) {
    if (m.t === 'pick') { const q = App.seats.find(x => x.k === 'pc' && x.pid === l.pid); if (!q || !byId(m.id)) return; q.id = m.id; q.car = Fondo.CARS[m.car] ? m.car : undefined; q.lock = !!m.lock; fillCpu(); sync(); redraw(); tryGo(); }
    else if (m.t === 'ck') { if (App.sess && m.ep === App.ep) App.sess.cmp(m.f | 0, m.h >>> 0, 'p' + l.pid); }
    else if (m.t === 'sel' && !App.busy) back();
    return;
  }
  if (m.t === 'room' && GMS[m.gm] && Array.isArray(m.seats)) {
    App.gm = m.gm; if (GAMES[m.game] || m.game === 'party') App.game = m.game; App.np = clamp(m.np | 0, 2, 8); if (Party.NG.includes(m.pn)) App.pn = m.pn; App.party = m.pt ? Party.read(m.pt) : null; if (RU[m.ru]) App.ru = m.ru; if ([2, 3, 5, 7].includes(m.nr)) App.nr = m.nr; App.it = m.it ? 1 : 0; App.nf = clamp(m.nf | 0, 3, 8); App.nt = clamp((m.nt | 0) & ~1, 4, 8); if (Pelotas.CN[m.cn]) App.cn = m.cn; if (Pelotas.LI.includes(m.vi)) App.vi = m.vi; if (Verso.LI.includes(m.vb)) App.vb = m.vb; if (Traicion.TR.includes(m.yn)) App.yn = m.yn; if (Traicion.TA.includes(m.yt)) App.yt = m.yt; if (Fierros.CN[m.fa]) App.fa = m.fa; if (Fierros.LI.includes(m.fv)) App.fv = m.fv; if (Voley.CN[m.vc]) App.vc = m.vc; if (Voley.LI.includes(m.vp)) App.vp = m.vp; if (Calle.CN[m.cc]) App.cc = m.cc; if (Calle.LI.includes(m.cg)) App.cg = m.cg; App.stage = clamp(m.stage | 0, 0, STAGES.length - 1); if (KC[m.kc]) App.kc = m.kc; App.tk = clamp(m.tk | 0, 0, Pistas.n - 1); App.busy = !!m.busy; App.sets = m.sets && typeof m.sets === 'object' ? m.sets : {};
    App.seats = m.seats.slice(0, MAXPC).filter(q => byId(q[1])).map(([pid, id, lock, car]) => pid < 0 ? Object.assign(free(), { id }) : { k: 'pc', pid: pid | 0, id, lock: !!lock, car: Fondo.CARS[car] ? car : undefined }); if (App.party && !App.busy && (App.scr === 'select' || App.scr === 'end')) show('party'); redraw();
  } else if (m.t === 'go') goOnline(m); else if (m.t === 'note') note(m); else if (m.t === 'otra' && App.party) Party.retry(m.s + ''); else if (m.t === 'sel') { lobby(); if (m.s) toast(m.s + '', 3200); }
};

/* ---------- ayuda y joystick ---------- */
const kb = s => s.split(' ').map(k => `<kbd>${k}</kbd>`).join(' '); let helpF = 'title', helpWho = 0, helpDev = 'k', helpG = 'volar';
/* A VOLAR: qué hace el poder de cada uno. u y d: qué nombre de la ficha va con ↑ y con ↓ */
const PODER = [
  { u: 'sD', d: 'sB', t: ['Tira un billete que cruza la cancha.', 'Embiste de frente.', 'Sube pegando. Sirve para volver.', 'Si te pegan en ese momento, lo devolvés más fuerte.', 'Llueven cajas fuertes.'] },
  { u: 'sB', d: 'sD', t: ['Golpea el piso y sale una onda a cada lado. En el aire cae en picada.', 'Embiste y no lo frenan los golpes chicos.', 'Sube pegando. Sirve para volver.', 'Construye una losa: en el aire te salva de caer.', 'Brotan edificios abajo de los rivales.'] },
  { u: 'sB', d: 'sD', t: ['Manda una copia suya que corre y pega.', 'Pasa de largo pegando.', 'Se teletransporta para donde apuntes.', 'Gira y pega varias veces, también caminando.', 'Salen copias para los dos lados.'] },
  { u: 'sB', d: 'sD', t: ['Suelta un bug que camina. Hasta 3 a la vez.', 'Engancha de lejos y te trae.', 'Vuelve a donde estaba hace un segundo.', 'Deja una trampa que congela al que la pisa.', 'Un servidor en llamas avanza y explota.'] },
  { u: 'sD', d: 'sB', t: ['La pizza va y vuelve, y pega las dos veces.', 'Chilena hacia adelante.', 'Sube de cabeza. Sirve para volver.', 'Patea una pelota: cualquiera la puede volver a patear.', 'Cinco pelotas que buscan a los rivales.'] }
];
function openHelp(from, who, game) {
  helpF = from; if (game) helpG = game; if (who !== undefined && who >= 0) helpWho = who; const F = ROSTER[helpWho], K = KIT_ES[F.kit], g = Pad.get(0), m = g ? Pad.map(g) : PADSTD, G = helpDev === 'g', b = k => `<kbd>${Pad.label(g || { mapping: 'standard', id: '' }, m[k])}</kbd>`, row = (a, t) => `<tr><td>${a}</td><td>${t}</td></tr>`;
  const sp = G ? b('SP') : kb('O'), su = G ? b('SU') : kb('P');
  const left = G ? `<table>${row('Palanca o cruceta', 'Moverse, saltar y agacharse')}${row(b('LP') + ' ' + b('HP'), 'Piña rápida · piña fuerte')}${row(b('LK') + ' ' + b('HK'), 'Patada rápida · patada fuerte')}${row(b('BL'), 'Cubrirse (o ir para atrás). Agachado cubre lo bajo')}${row(b('TH'), 'Agarrar: rompe la defensa')}${row(b('SP'), 'Especial, combinado con una dirección')}${row(b('SU'), 'Súper, con la barra llena')}${row('↓ + ' + b('HP'), 'Gancho que levanta: seguilo en el aire')}${row(b('TG'), 'Cambiar de rival, si hay más de uno')}${row(b('TA') + ' ' + b('ST'), 'Burlarse · pausa')}</table>`
    : `<table>${row(kb('W A S D'), 'Moverse, saltar y agacharse (o flechas)')}${row(kb('U I'), 'Piña rápida · piña fuerte')}${row(kb('J K'), 'Patada rápida · patada fuerte')}${row(kb('L'), 'Cubrirse (o ir para atrás). Agachado cubre lo bajo')}${row(kb('H'), 'Agarrar: rompe la defensa')}${row(kb('O'), 'Especial, combinado con una dirección')}${row(kb('P'), 'Súper, con la barra llena')}${row(kb('S') + ' + ' + kb('I'), 'Gancho que levanta: seguilo en el aire')}${row(kb('Q') + ' ' + kb('T'), 'Cambiar de rival · burlarse')}</table><p>Segundo teclado: flechas y numérico (4 5 1 2, 3 cubre, 6 especial, 9 súper, 0 agarra, 7 cambia de rival).</p>`;
  if (helpG === 'fondo') { helpKart(G, g, b, row); } else if (helpG === 'tiros') helpTiros(G, b, row); else if (helpG === 'pelotas') helpPelotas(G, b, row); else if (helpG === 'verso') helpVerso(G, b, row); else if (helpG === 'traicion') helpTraicion(G, b, row); else if (helpG === 'fierros') helpFierros(G, b, row); else if (helpG === 'voley') helpVoley(G, b, row); else if (helpG === 'calle') helpCalle(G, b, row); else if (helpG === 'volar') {
    const Z = Object.assign({}, PODER[F.kit], F.pod ? { t: F.pod } : null), or = ' o ', L2 = G ? [['Palanca o cruceta', 'Moverse. ↓ baja de la plataforma o cae más rápido'], [b('LK') + or + '↑', 'Saltar. En el aire, salta otra vez'], [b('LP'), 'Golpe rápido: cambia con cada dirección'], [b('HP'), 'Golpe fuerte: mantenelo para cargarlo'], [b('HK') + or + b('SP'), 'Poder: cambia con cada dirección'], [b('SU'), 'Súper, con la barra llena'], [b('BL'), 'Escudo. Con ← → rueda, en el aire esquiva'], [b('TH'), 'Agarrar, y una dirección para tirarlo'], [b('TA') + ' ' + b('ST'), 'Burlarse · pausa']]
      : [[kb('A D'), 'Moverse (o flechas)'], [kb('W') + or + kb('Espacio'), 'Saltar. En el aire, salta otra vez'], [kb('S'), 'Bajar de la plataforma o caer más rápido'], [kb('U'), 'Golpe rápido: cambia con cada dirección'], [kb('I'), 'Golpe fuerte: mantenelo para cargarlo'], [kb('O') + or + kb('K'), 'Poder: cambia con cada dirección'], [kb('P'), 'Súper, con la barra llena'], [kb('L'), 'Escudo. Con ← → rueda, en el aire esquiva'], [kb('H') + ' ' + kb('T'), 'Agarrar · burlarse']];
    const pw = (k, n, i) => `<tr><td>${k}</td><td><b>${n}</b><br>${Z.t[i]}</td></tr>`;
    $('helpB').innerHTML = `<div><div class="row" id="helpDev"></div><table>${L2.map(q => row(...q)).join('')}</table><p>Cada golpe suma %. Cuanto más tenés, más lejos volás: si salís de la pantalla, perdés una vida. Para volver: salto, otro salto y ↑ con el poder.</p></div><div><h3></h3><table class="pw">${pw(sp, F.moves.sN, 0)}${pw('→ ' + sp, F.moves.sF, 1)}${pw('↑ ' + sp, F.moves[Z.u], 2)}${pw('↓ ' + sp, F.moves[Z.d], 3)}${pw(su, F.moves.su, 4)}</table><p></p></div>`;
  } else $('helpB').innerHTML = `<div><div class="row" id="helpDev"></div>${left}</div><div><h3></h3><table>${row(sp, F.moves.sN)}${row('→ ' + sp, F.moves.sF)}${row('↓ ' + sp, F.moves.sD)}${row('← ' + sp, F.moves.sB)}${row(su, F.moves.su)}</table><p></p><p>También salen los clásicos: ↓ ↘ → + piña, → ↓ ↘ + piña y ↓ ↙ ← + piña. Tres piñas rápidas seguidas arman un combo fácil.</p></div>`;
  $('helpGame').innerHTML = ''; const r = $('helpB').children[1]; const fig = helpG === 'volar' || helpG === 'pinas'; if (fig) r.querySelector('h3').textContent = `${F.name} · ${K.n}`; if (fig) r.querySelector('p').textContent = helpG === 'volar' ? '' : K.d;
  const chip = (box, t, p, f) => { const e = document.createElement('button'); e.textContent = t; if (p !== null) e.setAttribute('aria-pressed', p); e.onclick = () => { Snd.play('ui'); f(); const k = spots().find(x => x.textContent === t); if (k) k.focus(); }; box.append(e); };
  for (const k in GAMES) chip($('helpGame'), CORTO[k] || GAMES[k], helpG === k, () => openHelp(helpF, helpWho, k));
  chip($('helpDev'), 'Teclado', !G, () => { helpDev = 'k'; openHelp(helpF); }); chip($('helpDev'), 'Joystick', G, () => { helpDev = 'g'; openHelp(helpF); }); chip($('helpDev'), 'Configurar joystick', null, () => { show('pad'); padUI(); });
  const t = $('helpTabs'); t.innerHTML = ''; if (fig) ROSTER.forEach((f, i) => chip(t, f.name, i === helpWho, () => openHelp(helpF, i))); if (App.scr !== 'help') show('help');
}
/* A FONDO: manejo y objetos */
function helpKart(G, g, b, row) {
  const or = ' o ', L = G ? [[b('LK') + or + b('SU'), 'Acelerar'], ['Palanca o cruceta', 'Doblar'], [b('HK') + or + b('BL'), 'Frenar y marcha atrás'], [b('SP'), 'Saltito. Mantenelo doblando para derrapar'], [b('LP') + or + b('TH'), 'Usar el objeto. Con ↓ lo tirás para atrás'], [b('HP') + ' ' + b('TA'), 'Mirar atrás · bocina'], [b('ST'), 'Pausa']] : [[kb('W') + or + kb('↑'), 'Acelerar'], [kb('A D') + or + kb('← →'), 'Doblar'], [kb('S') + or + kb('↓'), 'Frenar y marcha atrás'], [kb('Espacio') + or + kb('L'), 'Saltito. Mantenelo doblando para derrapar'], [kb('O') + or + kb('P'), 'Usar el objeto. Con ' + kb('S') + ' lo tirás para atrás'], [kb('Q') + ' ' + kb('T'), 'Mirar atrás · bocina']];
  const O = { mate: 'Turbo.', termo: 'Tres mates.', pelota: 'Sale derecho y rebota.', chancla: 'Persigue al que va adelante.', bache: 'Lo dejás atrás y el que lo pisa hace un trompo.', cobertor: 'Te cubre de un golpe.', chori: 'Más rápido, y nada te frena.', corte: 'Deja a todos los demás lentos y a oscuras.', bondi: 'Te lleva solo, llevándose puesto al que cruce.', foto: 'Un dron frena al que va primero.' };
  $('helpB').innerHTML = `<div><div class="row" id="helpDev"></div><table>${L.map(q => row(...q)).join('')}</table><p><b>Derrape:</b> cuanto más dura, mejor el turbo al soltar. Chispas celestes, naranjas y violetas.</p><p><b>Largada:</b> acelerá apenas aparece el 1 para salir con turbo.</p><p><b>Rampas:</b> saltito justo al despegar, y caés con turbo. <b>Rebufo:</b> pegate atrás de otro.</p></div><div><h3>Objetos</h3><table class="pw" id="helpO"></table></div>`;
  for (const k in O) { const r = $('helpO').insertRow(), c = document.createElement('canvas'); c.width = c.height = 56; c.style.cssText = 'width:1.9em;height:1.9em;display:block'; VFondo.icon(c.getContext('2d'), k, 28, 28, 22); r.insertCell().append(c); const d = r.insertCell(); d.innerHTML = `<b>${VFondo.ITN[k]}</b> ${O[k]}`; }
}
/* A LOS TIROS: controles y todas las cartas */
function helpTiros(G, b, row) {
  const or = ' o ', L = G ? [['Palanca izquierda', 'Moverse. ↓ cae más rápido'], ['Palanca derecha', 'Apuntar. Si no la usás, apunta sola'], [b('LK'), 'Saltar. Contra una pared, salta de la pared'], [b('SU') + or + b('LP'), 'Tirar'], [b('BL') + or + b('HK'), 'Escudo: devuelve las balas'], [b('ST'), 'Pausa']] : [[kb('A D'), 'Moverse (o flechas)'], [kb('W') + or + kb('Espacio'), 'Saltar. Contra una pared, salta de la pared'], [kb('S'), 'Caer más rápido'], ['Mouse', 'Apuntar'], ['Clic izquierdo', 'Tirar. Mantenelo apretado'], ['Clic derecho' + or + kb('E'), 'Escudo: devuelve las balas'], ['Sin mouse', 'Tirá con ' + kb('U') + ': apunta sola']];
  $('helpB').innerHTML = `<div><div class="row" id="helpDev"></div><table>${L.map(q => row(...q)).join('')}</table><p><b>Cómo se gana:</b> el que baja al otro dos veces gana la ronda, y el que la pierde elige una de cinco cartas. En todos contra todos, cada punto es una ronda y eligen todos menos el que ganó.</p><p><b>Bordes:</b> si te vas de la pantalla te quemás y rebotás. Con el escudo prendido, no duele.</p><p><b>Escudo:</b> dura un instante y tarda 4 segundos en volver. Muchas cartas le suman algo.</p></div><div><h3>Las ${Tiros.CARDS.length} cartas</h3><div id="helpC"><table class="pw"></table></div></div>`;
  const T = $('helpC').firstChild; for (const C of [...Tiros.CARDS].sort((a, b) => a.r - b.r)) { const r = T.insertRow(), c = document.createElement('canvas'); c.width = c.height = 72; c.style.cssText = 'width:2.1em;height:2.1em;display:block'; c.getContext('2d').drawImage(VTiros.chip(C.i), 0, 0); r.insertCell().append(c); r.insertCell().innerHTML = `<b>${C.n}</b> ${C.t}<br><i>${C.s.map(q => q[0]).join(' · ')}</i>`; }
}
/* A LOS PELOTAZOS: controles, reglas y canchas */
function helpPelotas(G, b, row) {
  const or = ' o ', L = G ? [['Palanca o cruceta', 'Moverte a lo largo de tu arco'], [b('LK') + or + b('LP'), 'Patear: la pelota sale más fuerte'], [b('SU') + or + b('BL'), 'Acelerar. Mantenelo apretado'], [b('ST'), 'Pausa']] : [[kb('A D') + or + kb('← →'), 'Moverte a lo largo de tu arco'], [kb('Espacio') + or + kb('J'), 'Patear: la pelota sale más fuerte'], [kb('L') + or + kb('E'), 'Acelerar. Mantenelo apretado']];
  $('helpB').innerHTML = `<div><div class="row" id="helpDev"></div><table>${L.map(q => row(...q)).join('')}</table><p><b>Cómo se gana:</b> cada pelota que entra en tu arco te saca una vida. Sin vidas, explotás y tu arco se cierra. Gana el último que queda, o el último equipo.</p><p><b>De dónde salen:</b> cuando se prenden las tres flechas verdes de una torre, sale una pelota de ahí. Cada vez hay más y van más rápido.</p><p><b>Varios en esta PC:</b> la cámara es una sola. Si tu arco quedó al costado, te movés con arriba y abajo.</p></div><div><h3>Para jugar mejor</h3><p>Según con qué parte del autito le pegás, la pelota sale para otro lado: con la punta la cruzás. Si venís corriendo, le das efecto.</p><p>Patear tarda un momento en cargarse: el aro verde arriba tuyo avisa cuándo está listo.</p><h3>Las canchas</h3><table class="pw">${Pelotas.CN.map((n, i) => row(n, VPelotas.TX[i])).join('')}</table></div>`;
}
/* A LOS FIERROS: manejo, armas y el especial de cada auto */
function helpFierros(G, b, row) {
  const or = ' o ', L = G ? [[b('SU') + ' ' + b('BL'), 'Acelerar · frenar y marcha atrás'], ['Palanca', 'Doblar'], [b('TH'), 'Metralleta. Si te pasás, se recalienta'], [b('SP'), 'Tirar el arma elegida'], [b('HP'), 'Cambiar de arma'], [b('HK'), 'Especial, con el círculo lleno'], [b('LK'), 'Turbo: gasta la barra celeste'], [b('LP'), 'Freno de mano, para doblar cerrado'], [b('TG') + ' ' + b('TA'), 'Mirar y tirar para atrás · bocina']]
    : [[kb('W S'), 'Acelerar · frenar y marcha atrás'], [kb('A D'), 'Doblar'], [kb('J') + or + 'clic', 'Metralleta. Si te pasás, se recalienta'], [kb('K') + or + 'clic derecho', 'Tirar el arma elegida'], [kb('Q') + or + 'rueda', 'Cambiar de arma'], [kb('L') + or + kb('E'), 'Especial, con el círculo lleno'], [kb('Shift') + or + kb('O'), 'Turbo: gasta la barra celeste'], [kb('Espacio'), 'Freno de mano, para doblar cerrado'], [kb('R') + ' ' + kb('T'), 'Mirar y tirar para atrás · bocina']];
  $('helpB').innerHTML = `<div><div class="row" id="helpDev"></div><table>${L.map(q => row(...q)).join('')}</table><p><b>Cómo se gana:</b> queda en pie el último auto, o el último equipo. El choripán cura y el bidón llena el turbo.</p><p><b>Chocar pega:</b> de frente, rápido y con turbo hace mucho más daño, y el auto pesado sale mejor parado.</p>${G ? '' : '<p>Segundo teclado: flechas y numérico (1 metralleta, 2 arma, 3 especial, 6 turbo, 0 freno de mano, 4 cambia, 5 atrás).</p>'}</div><div><h3>Armas</h3><table class="pw" id="helpO"></table><h3>El especial de cada auto</h3><table class="pw">${Fondo.CARS.map(C => `<tr><td><b>${C.n}</b></td><td>${Fierros.ESP[C.id].t}</td></tr>`).join('')}</table></div>`;
  for (const w of Fierros.ARM) { const r = $('helpO').insertRow(), c = document.createElement('canvas'); c.width = c.height = 56; c.style.cssText = 'width:1.7em;height:1.7em;display:block'; VFierros.icon(c.getContext('2d'), w.k, 28, 28, 28); r.insertCell().append(c); r.insertCell().innerHTML = `<b>${w.n}</b> ${w.d}`; }
}
/* A LA RED: controles y cómo se arma una jugada */
function helpVoley(G, b, row) {
  const or = ' o ', L = G ? [['Palanca izquierda', 'Moverte. Al pegarle, también apunta'], ['Palanca derecha', 'Apuntar: ↑ al fondo, ↓ cerca de la red'], [b('LP') + or + b('SU'), 'Golpear: recibir, sacar y rematar'], [b('HP') + or + b('SP'), 'Armar: la deja alta cerca de la red'], [b('LK'), 'Saltar'], [b('HK') + or + b('BL'), 'Bloquear en la red. Más atrás, tirarte de palomita'], [b('ST'), 'Pausa']]
    : [[kb('W A S D'), 'Moverte'], ['Mouse', 'Apuntar: la pelota va a donde está el círculo celeste'], ['Clic' + or + kb('J'), 'Golpear: recibir, sacar y rematar'], [kb('K') + or + kb('E'), 'Armar: la deja alta cerca de la red'], [kb('Espacio'), 'Saltar'], ['Clic derecho' + or + kb('L'), 'Bloquear en la red. Más atrás, tirarte de palomita'], ['Sin mouse', 'Apuntás con la dirección que tengas apretada']];
  $('helpB').innerHTML = `<div><div class="row" id="helpDev"></div><table>${L.map(q => row(...q)).join('')}</table>${G ? '' : '<p>Segundo teclado: flechas y numérico (1 golpe, 2 armar, 0 saltar, 3 bloquear o tirarse).</p>'}<p><b>El saque:</b> mantené golpear y soltá en la parte verde de la barra. Si te pasás, se va larga o queda en la red.</p></div><div><h3>Cómo se arma una jugada</h3><p><b>1. Recibir:</b> parate en el círculo que marca dónde cae y golpeá.</p><p><b>2. Armar:</b> con el segundo toque, dejala alta cerca de la red.</p><p><b>3. Rematar:</b> saltá cuando baja y golpeala bien arriba. Cuanto más alto le das, más fuerte sale.</p><p>Son tres toques por lado y nadie puede tocarla dos veces seguidas, salvo en 1 vs 1. El bloqueo no cuenta.</p><p>Gana el que llega primero a los puntos, por dos de diferencia. Si se estira mucho, el que se adelanta gana.</p><h3>Las canchas</h3><table class="pw">${Voley.CN.map((n, i) => row(n, VVoley.TX[i])).join('')}</table></div>`;
}
/* A LOS CAÑOS: controles, trucos y modo crack */
function helpCalle(G, b, row) {
  const or = ' o ', L = G ? [['Palanca o cruceta', 'Moverte'], [b('LK'), 'Pase · sin la pelota, quitar'], [b('LP'), 'Patear, mantenelo para darle más · sin la pelota, barrida'], [b('HK'), 'Pase por arriba'], [b('SP') + or + b('TH'), 'Truco'], [b('SU') + or + b('BL'), 'Correr'], [b('HP'), 'Cambiar de jugador'], [b('ST'), 'Pausa']]
    : [[kb('W A S D'), 'Moverte (o flechas)'], [kb('J'), 'Pase · sin la pelota, quitar'], [kb('K'), 'Patear, mantenelo para darle más · sin la pelota, barrida'], [kb('Espacio'), 'Pase por arriba'], [kb('L'), 'Truco'], [kb('Shift'), 'Correr'], [kb('E') + or + kb('Q'), 'Cambiar de jugador']];
  $('helpB').innerHTML = `<div><div class="row" id="helpDev"></div><table>${L.map(q => row(...q)).join('')}</table>${G ? '' : '<p>Segundo teclado: flechas y numérico (1 pase, 2 patear, 0 por arriba, 3 truco, 6 correr, 7 cambiar).</p>'}<p><b>Cómo se gana:</b> el primero que llega a los goles, o el que va arriba a los tres minutos. Si empatan, gol de oro.</p><p>La cancha tiene paredes: la pelota no sale nunca y se puede jugar de rebote.</p></div><div><h3>Los trucos</h3><table class="pw">${[['Hacia adelante', '<b>Caño.</b> Se la pasás entre las piernas'], ['Hacia el costado', '<b>Ruleta.</b> Girás y te vas'], ['Hacia atrás', '<b>Pisada.</b> El que venía a quitártela pasa de largo'], ['Quieto', '<b>Jueguito.</b> La levantás: pateá y sale de chilena']].map(q => row(...q)).join('')}</table><h3>Modo crack</h3><p>Cada truco llena la barra de estilo de tu equipo, y dejar pagando a un rival la llena mucho más. Con la barra llena, el próximo tiro sale prendido fuego y el gol vale dos.</p><p><b>Por el aire:</b> si la pelota viene alta, patear hace volea, cabezazo o chilena.</p><h3>Las canchas</h3><table class="pw">${Calle.CN.map((n, i) => row(n, VCalle.TX[i])).join('')}</table></div>`;
}
/* A PURO VERSO: cómo se juega y qué le gana a qué */
function helpVerso(G, b, row) {
  const or = ' o ', L = G ? [['Palanca o cruceta ← →', 'Elegir qué hacer, o qué puerta abrir'], [b('LK') + or + b('LP'), 'Aceptar'], ['↑ ↓ y ' + b('TA'), 'Agrandarte · llorar · apurar'], [b('BL'), 'Mirar tus cartas, si juegan varios en esta PC'], [b('ST'), 'Pausa']] : [['Mouse o dedo', 'Tocá el botón o la puerta que quieras'], [kb('A D') + or + kb('← →'), 'Elegir qué hacer, o qué puerta abrir'], [kb('Espacio') + or + kb('J'), 'Aceptar'], [kb('W S T'), 'Agrandarte · llorar · apurar'], [kb('Q'), 'Qué le gana a qué'], [kb('L'), 'Mirar tus cartas, si juegan varios en esta PC']];
  const E = ['Cinco seguidas del mismo palo', 'Cuatro iguales', 'Una pierna y un par', 'Cinco del mismo palo', 'Cinco seguidas', 'Tres iguales', 'Dos pares', 'Dos iguales', 'Nada: vale la más alta'];
  $('helpB').innerHTML = `<div><div class="row" id="helpDev"></div><table>${L.map(q => row(...q)).join('')}</table><p><b>La mano:</b> te dan dos cartas y en la mesa salen tres, una y una. Vale la mejor combinación de cinco. Todos arrancan con una piña puesta y, en cada vuelta, pasás, subís hasta seis o te vas.</p><p><b>La caja:</b> el que gana zafa. Los demás, también los que se fueron, abren una de seis puertas: hay tantas piñas como habían puesto. Si te toca una, perdés una vida. Gana el último sentado.</p><p>Si todos se van, ganás sin mostrar. Para eso está el verso.</p></div><div><h3>Qué le gana a qué</h3><table class="pw">${E.map((x, i) => row(Verso.MANOS[8 - i], x)).join('')}</table><p>Si dos tienen lo mismo, gana el de cartas más altas. Si empatan del todo, zafan los dos.</p><p>Cada cuatro manos se arranca con una piña más, hasta tres.</p></div>`;
}
function helpTraicion(G, b, row) {
  const or = ' o ', L = G ? [['Palanca o cruceta', 'Moverte, y elegir en la votación'], [b('LK'), 'Usar, hacer la tarea y votar'], [b('HP'), 'Avisar que hay alguien dormido · bancar a alguien'], [b('LP'), 'Dormir a alguien, si sos traidor · acusar a alguien'], [b('TH') + ' ' + b('SP') + ' ' + b('BL'), 'Sabotajes: luz, asado y wifi'], [b('SU'), 'Mapa'], [b('HK'), 'Salir de una tarea'], [b('ST'), 'Pausa']] : [[kb('W A S D') + or + 'flechas', 'Moverte'], [kb('E') + or + kb('Espacio'), 'Usar, hacer la tarea y votar'], [kb('R'), 'Avisar que hay alguien dormido'], [kb('Q'), 'Dormir a alguien, si sos traidor'], [kb('1 2 3'), 'Sabotajes: luz, asado y wifi'], [kb('M'), 'Mapa'], [kb('X'), 'Salir de una tarea'], ['Mouse', 'Los botones, las tareas y la votación se pueden tocar']];
  $('helpB').innerHTML = `<div><div class="row" id="helpDev"></div><table>${L.map(q => row(...q)).join('')}</table><p><b>Los pibes</b> ganan si terminan todas las tareas o si echan a los traidores. <b>La traición</b> gana si quedan tantos traidores como pibes, o si se quema el asado.</p></div><div><h3>Cómo es</h3><p>Es un asado en una quinta, y a uno le toca ser traidor sin que nadie lo sepa. Anda durmiendo a los demás de un chancletazo y se escapa por las tapas del sótano.</p><p><b>Si encontrás a alguien durmiendo, avisá.</b> Se juntan todos a la mesa, hablan y votan: el más votado se va a lavar los platos. También se puede tocar la campana del patio, una vez cada uno.</p><p><b>Si te duermen,</b> quedás de fantasma: atravesás paredes y tus tareas siguen valiendo. No le cuentes a nadie lo que viste.</p><p><b>Sabotajes:</b> sin luz se ve muy poco. Si se quema el asado hay 45 segundos para dar vuelta la carne en el quincho y cerrar el gas en la cocina.</p><p>Se juega de 4 a 8, cada uno en su PC. Online conviene estar hablando por Discord.</p></div>`;
}
function helpBack() { show(helpF === 'pause' ? 'pause' : 'title'); }
let padI = 0;
function padUI() {
  const L = Pad.list(); padI = Math.min(padI, Math.max(0, L.length - 1)); const g = L[padI], w = Pad.wiz, m = w ? w.map : g ? Pad.map(g) : PADSTD;
  $('padMsg').textContent = !g ? 'No veo ningún joystick. Enchufalo (o conectalo por Bluetooth) y apretá cualquier botón.' : w ? `Apretá el botón para: ${ACTS[w.i][1]}` : `${Pad.name(g)}. Apretá los botones y mirá cuál se prende. Si alguno no va, configuralos.`;
  $('padT').innerHTML = ''; ACTS.forEach(([k, n], i) => { const r = $('padT').insertRow(); r.insertCell().textContent = n; r.insertCell().textContent = w && i >= w.i ? (i === w.i ? '…' : '') : Pad.label(g || { mapping: 'standard', id: '' }, m[k]); r.className = w ? (i === w.i ? 'on' : '') : ''; });
  $('padSel').innerHTML = ''; if (L.length > 1) L.forEach((q, i) => { const e = document.createElement('button'); e.textContent = 'Joystick ' + (i + 1); e.setAttribute('aria-pressed', i === padI); e.onclick = () => { padI = i; Pad.wiz = null; padUI(); }; $('padSel').append(e); });
  $('bPadWiz').textContent = w ? 'Saltear este' : 'Configurar botones'; $('bPadWiz').disabled = !g; $('bPadStd').textContent = w ? 'Cancelar' : 'Volver al original'; $('bPadStd').disabled = !g; $('padPos').textContent = '';
}
let padN = -1;
function padTick() {
  const L = Pad.list(), g = L[padI]; if (L.length !== padN) { padN = L.length; if (!g) Pad.wiz = null; padUI(); } if (!g) return; const w = Pad.wiz;
  if (w) {
    const now = Pad.raw(g); w.base = w.base.filter(c => now.includes(c)); const c = now.find(x => !w.base.includes(x)); if (!c) return; w.base = now;
    if (Object.values(w.map).includes(c)) { Snd.play('bad'); return; } w.map[ACTS[w.i][0]] = c; Snd.play('ok'); wizNext(); return;
  }
  const m = Pad.map(g); ACTS.forEach(([k], i) => { const r = $('padT').rows[i]; if (r) r.className = Pad.is(g, m[k]) ? 'on' : ''; }); const d = Pad.dirs(g); $('padPos').textContent = 'Dirección: ' + ((d & B.U ? '↑' : '') + (d & B.D ? '↓' : '') + (d & B.L ? '←' : '') + (d & B.R ? '→' : '') || '·');
}
function wizNext() { const w = Pad.wiz; if (++w.i >= ACTS.length) { const g = Pad.get(padI); if (g) { Pad.maps[g.id] = w.map; Pad.save(); } Pad.wiz = null; toast('Listo: quedó guardado para este joystick.', 2600); Dev.hold(); } padUI(); }
addEventListener('gamepadconnected', e => { const g = e.gamepad; toast(`Joystick conectado: ${Pad.name(g)}.` + (g.mapping !== 'standard' && !Pad.maps[g.id] ? ' Si algún botón no va, configuralo en Controles y joystick.' : ''), 3600); });
addEventListener('gamepaddisconnected', () => { toast('Se desconectó un joystick.', 3600); if (isF() && !online() && Dev.last[0] === 'g') esc(); });

/* ---------- botones ---------- */
let modeFor = 'cpu';
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { Snd.init(); Snd.play('ok'); const g = b.dataset.go; if (g !== 'title' && !Rel.hola) { Rel.hola = 1; Rel.di('menu'); } if (g === 'title') home(); else if (g === 'online') { if (party()) App.game = 'volar'; $('onMsg').textContent = ''; show('online'); } else if (g === 'party') show('con'); else if (g === 'help') { if (Pad.list().length) helpDev = 'g'; openHelp('title'); } else if (g === 'train') toSelect('train'); else { if (party()) App.game = 'volar'; modeFor = g; App.seats = []; show('modes'); } });
document.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { Snd.play('ok'); App.game = 'party'; const g = b.dataset.pt; if (g === 'online') { $('onMsg').textContent = ''; show('online'); } else { modeFor = g; App.seats = []; show('modes'); } });
document.querySelectorAll('[data-pn]').forEach(b => b.onclick = () => { Snd.play('ok'); App.pn = +b.dataset.pn; toSelect(modeFor); });
$('bPtGo').onclick = () => Party.press(); $('bPtEnd').onclick = () => { if (!Party.seguro('bPtEnd')) return; Snd.play('ui'); if (online()) back(Party.fin ? '' : 'Terminó la party.'); else toSelect(App.mode); }; $('bPtOut').onclick = () => { if (Party.seguro('bPtOut')) home(); }; cv.addEventListener('pointerdown', e => { Ptr.at(e); if (App.scr === 'title') Menu.clic(); });
document.querySelectorAll('[data-gm]').forEach(b => b.onclick = () => { Snd.play('ok'); App.gm = b.dataset.gm; toSelect(modeFor); });
document.querySelectorAll('[data-kc]').forEach(b => b.onclick = () => { Snd.play('ok'); App.kc = b.dataset.kc; toSelect(modeFor); });
const gameUI = () => { { const q = document.querySelector('[data-game=traicion]'), l = modeFor === 'local'; q.hidden = l; if (l && traicion()) App.game = 'volar'; } document.querySelectorAll('[data-game]').forEach(b => b.setAttribute('aria-pressed', b.dataset.game === App.game)); $('gmFight').hidden = kart() || party(); $('gmKart').hidden = !kart(); $('gmParty').hidden = !party(); $('gmH').textContent = party() ? '¿Cuánto dura?' : kart() ? '¿Qué corren?' : traicion() ? '¿Vamos a la quinta?' : pelotas() || verso() || deporte() ? '¿Cómo juegan?' : '¿Cómo pelean?'; { const e = document.querySelector('#gmFight [data-gm=team]'), f = document.querySelector('#gmFight [data-gm=ffa]'); e.hidden = !gmOk('team'); f.hidden = !gmOk('ffa'); document.querySelector('#gmFight [data-gm=duel]').hidden = !gmOk('duel'); f.children[0].textContent = traicion() ? 'Armar la juntada' : 'Todos contra todos'; const m = fierros() || deporte(); document.querySelector('#gmFight [data-gm=duel]').children[1].textContent = calle() ? 'Vos, dos famosos y un arquero de cada lado.' : 'Mano a mano.'; e.children[0].textContent = m ? 'Equipos' : '2 vs 2'; e.children[1].textContent = m ? 'Dos equipos, hasta 4 contra 4.' : 'Dos equipos, los cuatro a la vez.'; f.children[1].textContent = traicion() ? 'De 4 a 8, con uno o dos traidores escondidos.' : m ? 'De tres a ocho autos en la arena.' : 'De a tres o cuatro, cada uno en la suya.'; } $('gmP').textContent = party() ? 'El 1º suma 10, el 2º 7, el 3º 5 y el 4º 4. La última vale doble.' : kart() ? 'Son 8 autos por carrera: los que falten los maneja la compu.' : 'Los lugares que falten los juega la compu.'; };
document.querySelectorAll('[data-game]').forEach(b => b.onclick = () => { Snd.play('ui'); App.game = b.dataset.game; gameUI(); }); gameUI();
$('bCreate').onclick = () => { Snd.play('ok'); $('onMsg').textContent = 'Abriendo la sala…'; Net.create(); };
$('fJoin').onsubmit = e => { e.preventDefault(); const c = $('iCode').value.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length !== 4) { $('onMsg').textContent = 'El código tiene 4 letras.'; Snd.play('bad'); return; } $('onMsg').textContent = 'Buscando la sala…'; $('iCode').blur(); Net.join(c); };
$('bCopy').onclick = async () => { const web = /^https?:/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname), t = `¡Te espero en Party Con los Pibes! Código de sala: ${Net.code}` + (web ? `\n${location.origin}${location.pathname}#${Net.code}` : ''); try { await navigator.clipboard.writeText(t); $('bCopy').textContent = 'Copiado'; } catch (_) { $('bCopy').textContent = 'Copialo a mano'; } setTimeout(() => $('bCopy').textContent = 'Copiar', 1800); };
$('bLock').onclick = lockIn;
$('bSelBack').onclick = () => { Snd.play('ui'); if (!online() && App.turn > 0) { App.turn--; selUI(); } else if (App.mode === 'cpu' || App.mode === 'local') { const m = App.mode; home(); modeFor = m; show('modes'); } else home(); };
$('bHelpBack').onclick = helpBack; $('bPadBack').onclick = () => { Pad.wiz = null; openHelp(helpF); };
$('bPadWiz').onclick = () => { const g = Pad.get(padI); if (!g) return; if (Pad.wiz) { wizNext(); return; } Pad.wiz = { i: 0, map: {}, base: Pad.raw(g) }; padUI(); };
$('bPadStd').onclick = () => { const g = Pad.get(padI); if (Pad.wiz) Pad.wiz = null; else if (g) { delete Pad.maps[g.id]; Pad.save(); } padUI(); };
$('bResume').onclick = esc; $('bPauseExit').onclick = home; $('bPauseHelp').onclick = () => { if (Dev.last[0] === 'g') helpDev = 'g'; openHelp('pause', ROSTER.findIndex(f => f.id === App.run.seats[Math.max(0, Vw.me)].id), App.run.game); }; $('bPause').onclick = esc; $('bExit').onclick = home;
$('bAgain').onclick = () => { Snd.play('ok'); if (online()) { const q = App.seats[mySeat()]; if (q) { q.lock = true; mySend(q); } } else startFight(); };
$('bChange').onclick = () => { Snd.play('ok'); if (!online()) toSelect(App.mode); else if (Net.host) back(); else Net.hub.msg({ t: 'sel' }); };
$('bSnd').onclick = () => { const m = !Snd.muted; Snd.mute(m); $('bSnd').textContent = 'Sonido: ' + (m ? 'no' : 'sí'); $('bSnd').setAttribute('aria-pressed', !m); $('bSnd').blur(); };
/* música, relator y voces, cada uno por su lado. Queda guardado en esta PC */
const OIR = { mus: ['bMus', 'Música', v => { Snd.mus = v; Snd.baja(false); }], rel: ['bRel', 'Relator', v => { Rel.on = v; if (!v) { Rel.q = null; Voz.calla(); } }], voz: ['bVoz', 'Voces', v => { Voz.on = v; if (!v) Voz.calla(); }] };
const oir = (k, v) => { const [b, t, f] = OIR[k]; f(v); $(b).textContent = `${t}: ${v ? 'sí' : 'no'}`; $(b).setAttribute('aria-pressed', v); }; let gusto = {}; try { gusto = JSON.parse(localStorage.getItem('alp-oir') || '{}') || {}; } catch (_) { }
for (const k in OIR) { oir(k, gusto[k] !== 0); $(OIR[k][0]).onclick = () => { const v = gusto[k] === 0; gusto[k] = v ? 1 : 0; oir(k, v); try { localStorage.setItem('alp-oir', JSON.stringify(gusto)); } catch (_) { } Snd.play('ui'); }; }

/* ---------- bucle ---------- */
/* qué aprieta cada uno. d: su aparato, o nada si juega solo y vale cualquiera */
const LEE = { fondo: d => Dev.kart(d), fierros: d => Dev.fierro(d), calle: d => Dev.calle(d), voley: (d, i, s) => Dev.voley(d, i, s), pelotas: (d, i, s) => Dev.pelota(d, i, s), verso: (d, i, s) => Dev.verso(d, i, s), traicion: (d, i, s) => Dev.traicion(d, i, s), tiros: (d, i, s) => Dev.tiro(d, i, s) }, leer = (d, i, s) => { const f = LEE[App.run.game]; return f ? f(d, i, s) : d ? Dev.read(d) : Dev.solo(); };
/* en Practicar: el rival de los deportes juega tranquilo, el de A los fierros maneja sin tirar y los demás se quedan quietos */
const manso = (i, s) => { const g = App.run.game; return g === 'voley' || g === 'calle' ? Eng.ai(s, i, 0, App.ai[i]) : g === 'fierros' ? bot(i, s) & ~56 : g === 'verso' || g === 'traicion' ? bot(i, s) : 0; };
const bot = (i, s) => App.run.game === 'fondo' ? Eng.ai(s, i) : App.run.game === 'voley' || App.run.game === 'calle' ? Eng.ai(s, i, App.mode === 'demo' ? 2 : App.lv, App.ai[i]) : App.run.game === 'pelotas' || App.run.game === 'verso' || App.run.game === 'traicion' || App.run.game === 'fierros' ? Eng.ai(s, i, App.mode === 'demo' ? 2 : App.lv, App.ai[i]) : App.run.game === 'tiros' ? Eng.ai(s, i, App.mode === 'demo' ? 1 : App.lv, App.ai[i]) : clean(Eng.ai(s, i, App.mode === 'demo' ? 2 : App.lv, App.ai[i]));
function feel(e) { // vibra el joystick del que pega o recibe
  if (App.run.game === 'fondo') { const k = { golpe: [.9, 260], pared: [.4, 90], choque: [.35, 80], turbo: [.3, 130], multa: [.6, 200], cae: [.3, 80] }[e.k], q = k && App.mode !== 'demo' && App.run.seats[e.i], d = !q ? '' : q.k === 'dev' ? q.dev : mine(q) ? Dev.last : ''; if (d && d[0] === 'g') Pad.rumble(Pad.get(+d[1]), k[0], k[1]); return; }
  if (App.run.game === 'fierros') { const k = { fdano: [clamp(.2 + e.n / 45, .2, 1), 120], fbala: [.1, 40], ftira: [.3, 80], fchoque: [.35 + .15 * e.pw, 120], fpared: [.2 + .15 * e.pw, 90], fcae: [.4, 90], fxplota: [1, 460], fespecial: [.6, 180] }[e.k], q = k && App.mode !== 'demo' && App.run.seats[e.i], d = !q ? '' : q.k === 'dev' ? q.dev : mine(q) ? Dev.last : ''; if (d && d[0] === 'g') Pad.rumble(Pad.get(+d[1]), k[0], k[1]); return; }
  if (App.run.game === 'voley' || App.run.game === 'calle') { const v = App.run.game === 'voley', k = (v ? { vsaca: [.4, 90], vrecibe: [.3, 70], varma: [.15, 50], vremata: [.7, 130], vbloquea: [.7, 150], vtira: [.4, 110] } : { ctira: [.5, 110], cpasa: [.15, 50], cbarre: [.4, 100], croba: [.3, 80], cole: [.4, 120], cgol: [1, 420], cbloq: [.4, 90] })[e.k], q = k && App.mode !== 'demo' && App.run.seats[v ? e.i : VCalle.quien(App.s, e.i)], d = !q ? '' : q.k === 'dev' ? q.dev : mine(q) ? Dev.last : ''; if (d && d[0] === 'g') Pad.rumble(Pad.get(+d[1]), k[0], k[1]); return; }
  if (App.run.game === 'pelotas') { const k = { pgol: [.7, 220], patea: [.35, 70], ataja: [.15, 40], pfuera: [1, 420], patapum: [.9, 300] }[e.k], q = k && App.mode !== 'demo' && App.run.seats[e.i], d = !q ? '' : q.k === 'dev' ? q.dev : mine(q) ? Dev.last : ''; if (d && d[0] === 'g') Pad.rumble(Pad.get(+d[1]), k[0], k[1]); return; }
  if (App.run.game === 'traicion') { if (App.mode !== 'demo' && Vw.me >= 0 && Dev.last[0] === 'g' && (e.k === 'yllama' || e.i === Vw.me)) { const k = { yduerme: [1, 420], yllama: [.5, 260], ytarea: [.2, 60] }[e.k]; if (k) Pad.rumble(Pad.get(+Dev.last[1]), k[0], k[1]); } return; }
  if (App.run.game === 'verso') { const k = { vpina: [1, 380], vturno: [.3, 90], vzafa: [.2, 60] }[e.k], q = k && App.mode !== 'demo' && App.run.seats[e.i], d = !q ? '' : q.k === 'dev' ? q.dev : mine(q) ? Dev.last : ''; if (d && d[0] === 'g') Pad.rumble(Pad.get(+d[1]), k[0], k[1]); return; }
  if (App.run.game === 'tiros') { const k = { dano: [clamp(e.n / 90, .25, 1), 130], tiro: [.12 + .1 * e.n, 50], borde: [.8, 200] }[e.k], q = k && App.mode !== 'demo' && App.run.seats[e.i], d = !q ? '' : q.k === 'dev' ? q.dev : mine(q) ? Dev.last : ''; if (d && d[0] === 'g') Pad.rumble(Pad.get(+d[1]), k[0], k[1]); return; }
  if (e.k !== 'hit' || App.mode === 'demo') return; const R = App.run.seats;
  for (const [i, k] of [[e.i, 1], [e.a, .45]]) { const q = R[i]; if (!q) continue; const d = q.k === 'dev' ? q.dev : mine(q) ? Dev.last : ''; if (d[0] === 'g') Pad.rumble(Pad.get(+d[1]), k * (.35 + e.pw * .3), 70 + e.pw * 60); }
}
/* lo que se oye de cada jugada: gritos y relator. Un error acá no frena la partida */
function oye(e, s, quiet) { if (quiet) return; try { const g = App.run.game; Voz.oye(g, e, s, Vw); Rel.oye(g, e, s, Vw); if (e.k === 'apuren' || e.k === 'capura' || e.k === 'sudden' || (e.k === 'klap' && e.n === Fondo.LAPS - 1 && Vw.eyes.includes(e.i))) Snd.prisa(1); if (e.k === 'over' || e.k === 'kfin') Snd.prisa(0); } catch (x) { console.error(x); } }
function tick() {
  Dev.poll(); Rel.tick();
  if (isF()) { if (Dev.ids.some(d => d[0] === 'g' && Dev.hit(d) & ST)) esc(); } else if (localSel()) localTick(); else { padMenu(); if (App.scr === 'pad') padTick(); }
  if (App.scr === 'select') { App.selT = (App.selT || 0) + 1; return; } const tab = App.scr === 'party'; if (tab) { Party.tick(); if (!online() || !App.sess) return; } if (App.mode === 'demo') Menu.tick(); if (!App.s || App.paused) return;
  const quiet = App.mode === 'demo' || tab; let ev = []; // en el tablero la partida anterior sigue de fondo, por si alguno viene atrasado
  if (online() && App.sess) {
    const S = App.sess, me = Vw.me, inp = (i, s) => i === me ? (isF() ? leer(null, i, s) : App.run.game === 'tiros' && s.ph !== 'pick' ? s.p[i].aim << 6 : 0) : bot(i, s), n = !S.own.length && S.sure() - S.s.f > 12 ? 2 : 1; // el que mira, si se atrasa, se pone al día
    for (let k = 0; k < n; k++) { const r = S.tick(inp); App.s = S.s; for (const e of r.out) { Vw.event(e, S.s, tab); oye(e, S.s, tab); } if (r.moved) Vw.tick(S.s); ev = ev.concat(r.out); }
    if (S.desync) { S.desync = 0; if (Net.host) { if (App.party) { const s = 'Las PCs calcularon distinto. Se juega de nuevo, sin sumar.'; Party.retry(s); Net.all({ t: 'otra', s }); sync(); } else back('Las PCs calcularon distinto. Volvemos a elegir.'); return; } }
    if (Vw.t % 20 === 0) { const r = Math.max(0, ...Net.on().map(l => l.rtt)); $('net').textContent = S.stall > 30 ? 'Esperando a los demás…' : (me < 0 ? 'Mirando · ' : '') + Math.round(r) + ' ms'; }
  } else {
    const s = App.s, R = App.run.seats, I = R.map((q, i) => q.k === 'me' ? leer(null, i, s) : q.k === 'dev' ? leer(q.dev, i, s) : App.run.game === 'fondo' ? 0 : App.mode === 'train' ? manso(i, s) : bot(i, s));
    if (App.mode === 'train' && s.ph === 'fight' && App.run.game === 'pinas') { s.tm = ROUND_TIME; for (const p of s.p) { if (p.st === 'idle' || p.st === 'cr') p.hp = p.hpm; if (p.hp < 200) p.hp = 200; } s.p[0].me = 1000; }
    Eng.step(s, I); ev = s.ev; for (const e of ev) { Vw.event(e, s, quiet); oye(e, s, quiet); } Vw.tick(s);
    if (App.mode === 'train' && App.run.game === 'pelotas' && s.mr > record()) try { localStorage.setItem('alp-atajadas', s.mr); } catch (_) { }
  }
  for (const e of ev) { feel(e); if (e.k === 'match' && !App.ended) { App.ended = true; if (App.mode === 'demo') setTimeout(() => { if (App.mode === 'demo') { const q = App.scr; demo(); App.scr = q; } }, 1200); else endScreen(e.i); } }
}
function endScreen(w) {
  Snd.prisa(0); if (App.run.pt && App.party) { Party.end(); return; }
  if (App.run.game === 'fondo') { endRace(w); return; }
  const R = App.run, yt = R.game === 'traicion', W = R.seats.map((q, i) => i).filter(i => (yt ? App.s.p[i].te : R.te[i]) === w), nm = i => App.F[i].name;
  for (const i of W) { const q = R.seats[i], k = q.k === 'pc' ? 'p' + q.pid : q.k === 'dev' ? 'd' + q.num : ''; if (k && (!online() || Net.host)) App.sets[k] = (App.sets[k] || 0) + 1; }
  if (App.mode !== 'train') Snd.music('ganaste');
  $('endH').textContent = yt ? (w ? (W.length > 1 ? `Ganaron los traidores: ${W.map(nm).join(' y ')}` : `Ganó la traición: era ${nm(W[0])}`) : `Ganaron los pibes. ${App.s.nt > 1 ? 'Traicionaban' : 'Traicionaba'} ${App.s.p.filter(p => p.te).map(p => nm(p.i)).join(' y ')}`) : !W.length ? 'Empate' : W.length > 2 ? `Ganó el equipo ${w ? 'celeste' : 'amarillo'}` : W.length > 1 ? `Ganaron ${nm(W[0])} y ${nm(W[1])}` : `Ganó ${nm(W[0])}`; App.busy = false; if (online()) { for (const q of App.seats) q.lock = false; sync(); } show('end'); endUI();
}
/* fin de una carrera: puntos de la copa, récords y botones */
function endRace(w) {
  const R = App.run, s = App.s, o = R.op, c = App.cup, nm = i => App.F[i].name, win = i => { const q = R.seats[i], k = !q ? '' : q.k === 'pc' ? 'p' + q.pid : q.k === 'dev' ? 'd' + q.num : ''; if (k && (!online() || Net.host)) App.sets[k] = (App.sets[k] || 0) + 1; }; let h = 'Ganó ' + nm(w);
  if (o.tr) { const p = s.p[0], T = times(), b = T[o.tk]; if (!b || p.fin < b) { T[o.tk] = p.fin; try { localStorage.setItem('alp-tiempos', JSON.stringify(T)); } catch (_) { } VFondo.rec = true; } VFondo.best = T[o.tk]; h = Fondo.CARS[p.car].n + ' en ' + Pistas.D[o.tk].name; }
  else if (c) { s.p.forEach((p, i) => c.tot[i] += Fondo.PTS[p.rk]); c.n++; VFondo.cup.tot = c.tot; const L = c.tot.map((v, i) => i).sort((a, b) => c.tot[b] - c.tot[a] || s.p[a].rk - s.p[b].rk); if (c.n > 3) { h = `¡${nm(L[0])}, campeón de la Copa!`; win(L[0]); Snd.play('cheer'); setTimeout(() => Rel.di('copa', { n: nm(L[0]) }), 2600); } else h = `Ganó ${nm(w)} · Puntero: ${nm(L[0])}`; } else win(w);
  if (!o.tr) Snd.music('ganaste'); $('endH').textContent = h; App.busy = false; if (online()) { for (const q of App.seats) q.lock = false; sync(); } show('end'); endUI();
}
const againT = () => App.run && App.run.game === 'fondo' ? (App.run.op.tr ? 'Otra vuelta' : App.cup ? (App.cup.n < 4 ? 'Siguiente pista' : 'Otra copa') : 'Revancha') : 'Revancha';
function endUI() {
  $('bChange').textContent = kart() ? 'Cambiar auto o pista' : fierros() ? 'Cambiar auto o arena' : pelotas() || deporte() ? 'Cambiar jugador o cancha' : verso() ? 'Cambiar jugador o vidas' : traicion() ? 'Cambiar jugador o reglas' : 'Cambiar luchador';
  const on = online(), S = on ? App.seats : App.run.seats, L = S.filter(q => q.k === 'pc' || q.k === 'dev').map(q => `${tagOf(q)} ${App.sets[q.k === 'pc' ? 'p' + q.pid : 'd' + q.num] || 0}`), me = App.seats[mySeat()], [a, b] = on ? ready() : [0, 0], w = on && (!me || mySeat() >= nF());
  $('endP').textContent = L.length ? (kart() ? (App.kc === 'copa' ? 'Copas ganadas: ' : 'Carreras ganadas: ') : pelotas() || verso() || fierros() || deporte() || traicion() ? 'Partidos ganados: ' : 'Peleas ganadas: ') + L.join(' · ') + (on && a ? ` — Listos ${a} de ${b}` : '') : ''; $('bAgain').disabled = on && (w || me.lock); $('bAgain').textContent = on && me && me.lock ? 'Esperando…' : againT();
}
/* dibujo de la pantalla de selección */
/* pantalla de elegir de A FONDO: cada uno con su auto, y de fondo la pista */
/* con más de 4 en la sala: ocho lugares en dos filas */
const colA = i => fierros() && i < nF() ? colOf(App.gm, i, nF()) : SC[i];
function drawKarts8(c, t, S) {
  const F = outfit(S.map(q => byId(q.id))), L = [], H = fierros() ? 101 : 119, z = H / 119, at = i => [320 * (i % 4) + 8, 68 + (H + 6) * (i >> 2)]; // en A LOS FIERROS hay más opciones abajo: paneles más bajos
  for (let i = 0; i < 8; i++) {
    const q = S[i], [x, y] = at(i), hid = !q || !human(q); c.save(); c.globalAlpha = .72; c.fillStyle = hid ? '#39404e' : byId(q.id).color; c.beginPath(); c.roundRect(x, y, 304, H, 14); c.fill(); c.globalAlpha = 1; c.fillStyle = colA(i); c.beginPath(); c.roundRect(x, y, 304, 7, 4); c.fill(); c.restore();
    if (hid) { txt(c, 'Esperando…', x + 152, y + 52 * z, 24, '#fff', { st: 6 }); txt(c, (fierros() && i >= nF() ? '' : 'Si no, lo maneja la compu'), x + 152, y + 82 * z, 19, '#dfe6ee', { f: TXT, w: 700, st: 5 }); continue; }
    const k = carOf(q), id = Fondo.CARS[k].id, P = Garage.PAINT[id]; L.push({ x: x + 2, y: y + 9, w: 172, h: H - 11, f: 28, car: k, F: F[i], pc: P[S.slice(0, i).filter(p => human(p) && carOf(p) === k).length % P.length], on: q.lock });
  }
  VFondo.show(c, L, t); for (let i = 0; i < 8; i++) { const q = S[i], [x, y] = at(i); if (!q || !human(q)) continue; txt(c, tagOf(q), x + 236, y + 28 * z, 17, colA(i), { st: 5 }); txt(c, F[i].name, x + 236, y + 56 * z, 26, '#fff', { st: 8, mw: 122 }); txt(c, q.lock ? '¡LISTO!' : Fondo.CARS[carOf(q)].n, x + 236, y + 88 * z, 20, q.lock ? '#6cf08a' : '#ffd23a', { st: 6, mw: 122 }); }
}
function drawKarts(c) {
  const t = App.selT || 0, S = App.seats, one = App.mode === 'cpu' || App.mode === 'train', fr = fierros(), n = one ? 1 : fr ? Math.min(4, nF()) : 4; if (!(fr ? VFierros.pick(c, App.fa, one ? .38 : .5) : VFondo.pick(c, App.tk, null, t))) { drawStage(c, 0, { x: 0, y: 0, z: 1 }, t, .2); return; } if (!S.length) return; if (online() && S.filter(human).length > 4) { drawKarts8(c, t, S); return; } const LB = ['Velocidad', 'Pique', 'Manejo', fr ? 'Peso' : 'Barro'], F = outfit(S.slice(0, n).map(q => byId(q.id))), L = [], W = VW / n, bar = (x, y, w, C, z) => LB.forEach((s, i) => { txt(c, s, x, y + i * 26 * z, 21 * z, '#fff', { al: 'left', f: TXT, w: 700, st: 5 }); for (let k = 0; k < 5; k++) { c.fillStyle = k < (fr && i > 2 ? { fitito: 1, citro: 2, tacho: 3, torino: 3, falcon: 5, rastro: 5 }[C.id] : C.bar[i]) ? '#ffd23a' : 'rgba(255,255,255,.22)'; c.beginPath(); c.roundRect(x + 84 * z + k * w, y - 6 * z + i * 26 * z, w - 5, 12 * z, 3); c.fill(); } });
  for (let i = 0; i < n; i++) { const q = S[i], x = W * i, hid = !q || !human(q); if (!one) { c.save(); c.globalAlpha = .72; c.fillStyle = hid ? '#39404e' : byId(q.id).color; c.beginPath(); c.roundRect(x + 8, 68, W - 16, fr ? 207 : 244, 16); c.fill(); c.globalAlpha = 1; c.fillStyle = colA(i); c.beginPath(); c.roundRect(x + 8, 68, W - 16, 9, 5); c.fill(); c.restore(); } if (hid) { txt(c, online() ? 'Esperando…' : 'Apretá un botón', x + W / 2, fr ? 156 : 200, 28, '#fff', { st: 7 }); txt(c, (fierros() && i >= nF() ? '' : 'Si no, lo maneja la compu'), x + W / 2, fr ? 190 : 234, 21, '#dfe6ee', { f: TXT, w: 700, st: 5 }); continue; } L.push(one ? fr ? { x: 330, y: 58, w: 620, h: 226 } : { x: 330, y: 70, w: 620, h: 330 } : { x: x + 8, y: 122, w: W - 16, h: fr ? 128 : 162 }); const o = L[L.length - 1], k = carOf(q), id = Fondo.CARS[k].id, same = S.slice(0, i).filter(p => human(p) && carOf(p) === k).length; Object.assign(o, { car: k, F: F[i], pc: Garage.PAINT[id][same % 8], on: q.lock }); }
  VFondo.show(c, L, t); for (let i = 0; i < n; i++) { const q = S[i]; if (!q || !human(q)) continue; const C = Fondo.CARS[carOf(q)], x = W * i; if (one) { txt(c, F[i].name, 46, 140, 62, '#fff', { al: 'left', st: 15 }); txt(c, C.n, 48, 196, 38, '#ffd23a', { al: 'left', st: 10 }); txt(c, C.d, 48, 234, 24, '#fff', { al: 'left', f: TXT, w: 700, st: 6 }); bar(48, 276, fr ? 26 : 36, C, 1.15); if (fr) { txt(c, Fierros.CN[App.fa], VW - 40, 128, 36, '#fff', { al: 'right', st: 9 }); const w = Chapa.C[App.fa].tx.split('. '); w.forEach((s, k) => txt(c, s + (k < w.length - 1 ? '.' : ''), VW - 40, 168 + k * 28, 23, '#ffd23a', { al: 'right', f: TXT, w: 700, st: 6, mw: 520 })); txt(c, 'Especial', VW - 40, 300, 23, '#fff', { al: 'right', f: TXT, w: 700, st: 6 }); txt(c, Fierros.ESP[C.id].n, VW - 40, 334, 32, '#ff9ae4', { al: 'right', st: 9, mw: 236 }); continue; } const D = Pistas.D[App.tk], b = App.mode === 'train' && times()[App.tk]; txt(c, D.name, VW - 40, 128, 34, '#fff', { al: 'right', st: 9 }); txt(c, D.where, VW - 40, 164, 25, '#ffd23a', { al: 'right', f: TXT, w: 700, st: 6 }); track(c, App.tk, VW - 150, 278, 88); if (b) txt(c, 'Récord ' + VFondo.tm(b), VW - 40, 388, 24, '#7df09a', { al: 'right', f: TXT, w: 700, st: 6 }); } else { txt(c, tagOf(q) + (q.k === 'dev' ? ' · ' + Dev.name(q.dev) : ''), x + W / 2, 92, 18, colA(i), { st: 5, mw: W - 40 }); txt(c, F[i].name, x + W / 2, 118, 32, '#fff', { st: 9 }); txt(c, q.lock ? '¡LISTO!' : C.n, x + W / 2, fr ? 257 : 293, 25, q.lock ? '#6cf08a' : '#ffd23a', { st: 7 }); } }
}
function track(c, k, x, y, r) { const T = Pistas.get(k); VFondo.k = k; VFondo.tags = []; VFondo.cols = []; VFondo.F = []; VFondo.map(c, { p: [] }, x, y, r, 0); }
function drawSelect(c) {
  if (autos()) { drawKarts(c); return; }
  const t = App.selT || 0, n = nF(), S = App.seats, on = online(); const pel = pelotas() ? VPelotas.pick(c, App.cn, .3) : voley() ? VVoley.pick(c, App.vc, .3) : calle() && VCalle.pick(c, App.cc, .3); if (pel) ; else if (traicion()) { const k = Quinta.Z, a = 1000 + Math.sin(t * .003) * 220; c.drawImage(Quinta.mapa(), a * k, 700 * k, 1280 * k, 720 * k, 0, 0, VW, VH); } else if (verso()) c.drawImage(VVerso.bg(), 0, 0, VW, VH); else if (tiros()) c.drawImage(VTiros.bg((t / 420 | 0) % 6), 0, 0, VW, VH); else drawStage(c, App.stage, { x: Math.sin(t * .004) * 120, y: 0, z: 1 }, t, .2); if (!pel) { c.fillStyle = tiros() || verso() ? 'rgba(8,12,26,.3)' : 'rgba(8,12,26,.55)'; c.fillRect(0, 0, VW, VH); } if (!S.length) return;
  const hidden = i => !S[i] || S[i].k === 'open' || ((App.mode === 'cpu' || App.mode === 'train') && i > App.turn && !party() && !traicion() && n < 5), pose = (i, q) => { const br = Math.sin(t * .09 + i); return q.lock ? mix(PO.win, PO.winB, .5 + .5 * Math.sin(t * .16)) : Object.assign({}, PO.idle, { hy: 117 + br * 3, ny: 194 + br * 4, fy: 208 + br * 5 }); };
  const F = outfit(S.slice(0, n).map(q => byId(q.id))), man = (i, x, y, z, f) => { c.fillStyle = 'rgba(8,6,20,.4)'; c.beginPath(); c.ellipse(x, y + 2, 82 * z, 13, 0, 0, TAU); c.fill(); c.save(); c.translate(x, y); c.scale(z, z); drawFighter(c, F[i], pose(i, S[i]), f, { exp: S[i].lock ? 'w' : 'n', t }); c.restore(); };
  const wait = q => on ? 'Esperando…' : 'Apretá un botón', st = (i, q) => q.lock ? '¡LISTO!' : q.k === 'dev' ? Dev.name(q.dev) : q.k === 'cpu' && App.mode === 'local' ? 'Apretá un botón para entrar' : tiros() || pelotas() || verso() || traicion() || deporte() ? F[i].job : KIT_ES[F[i].kit].n;
  if (n === 2) {
    for (let i = 0; i < 2; i++) {
      const hid = hidden(i), q = S[i], x = i ? VW - 250 : 250, fx = i ? VW - 480 : 480, al = i ? 'right' : 'left'; c.save(); c.fillStyle = hid ? '#39404e' : F[i].color; c.globalAlpha = .85; c.beginPath(); if (i) { c.moveTo(VW, 66); c.lineTo(VW - 380, 66); c.lineTo(VW - 470, 440); c.lineTo(VW, 440); } else { c.moveTo(0, 66); c.lineTo(470, 66); c.lineTo(380, 440); c.lineTo(0, 440); } c.fill(); c.restore();
      if (hid) { if (q && q.k === 'open') { txt(c, wait(q), x, on ? 180 : 250, 38, '#fff', { st: 9 }); if (on) { txt(c, 'Pasale este código', x, 226, 26, '#fff', { f: TXT, w: 700, st: 6 }); txt(c, Net.code, x, 306, 92, '#ffd23a', { st: 18 }); } } else if (solo()) { txt(c, 'Vos solo', x, 190, 44, '#fff', { st: 11 }); txt(c, 'contra las paredes', x, 232, 28, '#fff', { f: TXT, w: 700, st: 7 }); txt(c, 'Récord: ' + record() + ' atajadas seguidas', x, 290, 25, '#7df09a', { f: TXT, w: 700, st: 6 }); } else txt(c, '?', x, 260, 200, '#fff'); continue; }
      man(i, x, 428, 1.04, i ? -1 : 1); const y = i ? 318 : 128; txt(c, F[i].name, fx + (i ? 10 : 0), y, 56, '#fff', { al, st: 14 }); txt(c, F[i].job, fx, y + 44, 27, '#ffd23a', { al, f: TXT, w: 700, st: 7 }); txt(c, [tiros() || pelotas() || verso() || deporte() ? '' : KIT_ES[F[i].kit].n, q.k === 'dev' ? Dev.name(q.dev) : '', q.lock ? '¡LISTO!' : ''].filter(Boolean).join(' · '), fx, y + 76, 25, q.lock ? '#6cf08a' : '#fff', { al, f: TXT, w: 700, st: 7 }); if (App.mode !== 'cpu' && App.mode !== 'train') txt(c, tagOf(q), i ? VW - 24 : 24, 92, 26, SC[i], { al, st: 7 });
    }
    if (!solo()) txt(c, 'VS', VW / 2 + 106, 224, 72, '#ff4a3a', { rot: -.08, st: 18 }); return;
  }
  const W = VW / n, T = App.gm === 'team', z = Math.min(n > 4 ? .64 : .76, W / 268);
  for (let i = 0; i < n; i++) {
    const q = S[i], hid = hidden(i), x = W * i + W / 2, col = colOf(App.gm, i, n); c.save(); c.globalAlpha = .85; c.fillStyle = hid ? '#39404e' : F[i].color; c.beginPath(); c.moveTo(W * i + 18, 66); c.lineTo(W * (i + 1) + 8, 66); c.lineTo(W * (i + 1) - 18, 440); c.lineTo(W * i - 8, 440); c.fill(); c.globalAlpha = 1; c.fillStyle = col; c.beginPath(); c.moveTo(W * i + 18, 66); c.lineTo(W * (i + 1) + 8, 66); c.lineTo(W * (i + 1) + 7, 74); c.lineTo(W * i + 17, 74); c.fill(); c.restore();
    if (hid) { txt(c, '?', x, 270, 150 * z / .76, '#fff'); continue; }
    man(i, x, n > 4 ? 384 : 426, z, T ? (i * 2 < n ? 1 : -1) : i < n / 2 ? 1 : -1); txt(c, tagOf(q), x + 6, 90, 20, col, { st: 6 }); txt(c, F[i].name, x + 5, 117, 33, '#fff', { st: 9, mw: W - 40 }); txt(c, st(i, q), x + 4, 146, 21, q.lock ? '#6cf08a' : '#fff', { f: TXT, w: 700, st: 6, mw: W - 40 });
  }
  if (T) txt(c, 'VS', VW / 2, n > 4 ? 192 : 262, n > 4 ? 46 : 66, '#ff4a3a', { rot: -.08, st: 16 });
}
let last = 0, acc = 0;
function frame(n) {
  requestAnimationFrame(frame); let dt = n - last; last = n; if (dt > 250) dt = 16.67; if (Math.abs(dt - 16.67) < 2.2) dt = 16.6667; acc += dt; let k = 0; while (acc >= 16.6 && k < 4) { acc -= 16.6667; tick(); k++; } if (k === 4) acc = 0; if (k) render();
}
/* mira del mouse, solo si alguien juega con él */
function mira() { const R = App.run.seats, i = App.mode === 'demo' ? -1 : App.mode === 'local' ? R.findIndex(q => q.dev === 'k0') : Vw.me; VTiros.cross = isF() && i >= 0 && !Ptr.auto && (App.mode === 'local' || Dev.last[0] !== 'g') ? { x: Ptr.x, y: Ptr.y, i, on: (Ptr.b & 1) > 0 } : null; if (App.mode !== 'local' && Vw.me >= 0) VTiros.dots = VTiros.cross || !isF() ? [] : [Vw.me]; }
function render() { const z = cv.width / VW; cx.setTransform(z, 0, 0, z, 0, 0); if (App.scr === 'select') drawSelect(cx); else if (App.scr === 'party') Party.draw(cx); else if (App.mode === 'demo') Menu.draw(cx); else if (App.s) { if (App.run.game === 'tiros') mira(); Vw.draw(cx, App.s); if (App.run.game === 'traicion' && (['charla', 'votos', 'intro'].includes(App.s.ph) || VTraicion.mapa)) return; if (App.scr === 'fight' || App.scr === 'end') Rel.draw(cx, App.run.game, App.scr === 'end' ? [16, 150] : EN3D[App.run.game] && App.s.ph === 'intro' ? [16, 570] : null); } }
/* online con la pestaña tapada: un worker sigue marcando el paso para no congelar a los demás, y mantiene anotada la sala */
try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),1000/60);setInterval(()=>postMessage(1),5000)'], { type: 'text/javascript' }))); w.onmessage = e => { if (e.data) Net.beat(); else if (document.hidden && online() && App.sess) tick(); }; w.onerror = () => setInterval(() => Net.beat(), 5000); } catch (_) { setInterval(() => Net.beat(), 5000); }
function fit() { const w = Math.min(innerWidth, innerHeight * 16 / 9), h = w * 9 / 16, g = $('game'); g.style.width = w + 'px'; g.style.height = h + 'px'; g.style.fontSize = Math.max(8.5, w / 80) + 'px'; const d = Math.min(1920, Math.round(w * Math.min(2, devicePixelRatio || 1))); if (cv.width !== d) { cv.width = d; cv.height = Math.round(d * 9 / 16); } }
addEventListener('resize', fit); fit();
const fonts = () => { VVerso.olvida(); VTraicion.olvida(); if (G3.ok) G3.atlas(); for (const k in stageCache) delete stageCache[k]; mkCards(); Menu.caras($('gCaras')); Menu.fotos(); };
mkCards(); home(); if (/^#[A-Z]{4}$/i.test(location.hash)) { show('online'); $('iCode').value = location.hash.slice(1).toUpperCase(); $('onMsg').textContent = 'Te invitaron a esta sala. Tocá Entrar.'; }
if (document.fonts) Promise.all([document.fonts.load('40px "Bowlby One"', 'ÑÁ'), document.fonts.load('700 30px "Barlow Condensed"')]).then(fonts, fonts); else fonts();
if (/[?&]prueba/.test(location.search)) window.__T = { Traicion, VTraicion, Tareas, Quinta, Puente, Musica, Voz, Rel, RELATOR, VCalle, Calle, VVoley, Voley, Cuerpo, Cancha3, drawFighter, PO, FAMOSOS, ARQUEROS, TODOS, byId, VFierros, Chapa, G3, Fierros, Arenas, Party, Menu, get View() { return Vw; }, Tiros, VTiros, Ptr, Pelotas, VPelotas, Verso, VVerso, Fondo, VFondo, Pistas, Pais, G3, Garage, raceOp, demo, home, goOnline, ENG, CRIT, Rel, VVista, Volar, aiVolar, MANY, App, Net, Session, Pad, Dev, step, newMatch, teamsOf, cloneS, hashS, aiInput, KITS, ROSTER, B, U, HALF, tick, render, Snd, show, begin, clean, startFight, toSelect, selUI, keys };
requestAnimationFrame(frame);
