/* ===== MODO PARTY =====
   Una partida de cada juego, al azar, y entre una y otra el tablero con los puntos. La última vale doble.
   App.party: n (cuántas van) · L (juegos: [juego, lugar, regla]) · P (quiénes juegan) · tot (puntos) · got y pl (lo que sumó y en qué puesto salió cada uno en la última)
   Online la lleva quien creó la sala y viaja dentro de los mensajes de la sala. */
const Party = (() => {
  const PT = [10, 7, 5, 4, 3, 2, 1, 0], NG = [4, 8, 15], R0 = p => p.n ? 118 : 170, eo = k => 1 - Math.pow(1 - k, 3);
  const G = {
    volar: { c: '#3aa0e8', t: r => ['Dos vidas cada uno. La perdés si te sacan de la pantalla.', 'Gana el que más veces saca a los demás.', 'Juntá empanadas y aguantalas diez segundos.'][r], k: [['A D', 'moverse'], ['W', 'saltar'], ['U', 'golpe'], ['I', 'fuerte'], ['O', 'poder'], ['L', 'escudo']], j: [['Palanca', 'moverse'], ['LK', 'saltar'], ['LP', 'golpe'], ['HP', 'fuerte'], ['SP', 'poder'], ['BL', 'escudo']] },
    pinas: { c: '#e5452e', t: () => 'Todos a la vez. Gana el que se lleva dos rondas.', k: [['A D', 'moverse'], ['U I', 'piñas'], ['J K', 'patadas'], ['L', 'cubrirse'], ['O', 'especial'], ['P', 'súper']], j: [['Palanca', 'moverse'], ['LP', 'piña'], ['LK', 'patada'], ['BL', 'cubrirse'], ['SP', 'especial'], ['SU', 'súper']] },
    fondo: { c: '#3fae5a', t: () => 'Tres vueltas con 8 autos. Puntúan ustedes, según cómo llegan.', k: [['W', 'acelerar'], ['A D', 'doblar'], ['Espacio', 'derrapar'], ['O', 'usar objeto'], ['S', 'frenar']], j: [['LK', 'acelerar'], ['Palanca', 'doblar'], ['SP', 'derrapar'], ['LP', 'usar objeto'], ['HK', 'frenar']] },
    tiros: { c: '#c39bff', t: (r, n) => `Gana el que llega a ${n > 2 ? 2 : 3} rondas. El que pierde elige una carta.`, k: [['A D', 'moverse'], ['W', 'saltar'], ['Mouse', 'apuntar'], ['Clic', 'tirar'], ['Clic derecho', 'escudo']], j: [['Palanca', 'moverse'], ['Palanca derecha', 'apuntar'], ['LK', 'saltar'], ['SU', 'tirar'], ['BL', 'escudo']] },
    pelotas: { c: '#ff9a3c', t: (r, n) => `Cuidá tu arco: aguanta ${n > 4 ? 5 : 10} goles.`, k: [['A D', 'moverse'], ['Espacio', 'patear'], ['L', 'acelerar']], j: [['Palanca', 'moverse'], ['LK', 'patear'], ['SU', 'acelerar']] },
    tejo: { c: '#28b8c8', t: (r, n) => `Tejo en salvavidas${n < 3 ? ', a dos rondas' : ''}. Quedate en el triángulo y sacá a los demás.`, k: [['A D', 'apuntar'], ['Q E', 'correrse'], ['W S', 'elegir salvavidas'], ['Espacio', 'mantener y soltar']], j: [['Palanca', 'apuntar y elegir'], ['BL', 'a la izquierda'], ['TH', 'a la derecha'], ['LK', 'mantener y soltar']] },
    timba: { c: '#2fb060', t: (r, n) => 'Dos noches de casino. Gana el que termina con más plata.', k: [['WASD', 'caminar y elegir'], ['Espacio', 'entrar y apostar'], ['Q', 'levantarse'], ['R', 'ficha de oro'], ['F', 'chancleta']], j: [['Palanca', 'caminar y elegir'], ['LK', 'entrar y apostar'], ['HK', 'levantarse'], ['HP', 'ficha de oro'], ['SP', 'chancleta']] },
    verso: { c: '#ff4f9a', t: (r, n) => 'Una sola vida. Apostá piñas, mentí, y que no te toque la puerta.', k: [['A D', 'elegir'], ['Espacio', 'aceptar'], ['E R', 'trampa o amague'], ['F', '¡trampa!'], ['Mouse', 'también anda']], j: [['Palanca', 'elegir'], ['LK', 'aceptar'], ['HK', 'trampa'], ['HP', 'amague'], ['SP', '¡trampa!']] },
    fierros: { c: '#ff6a3a', t: (r, n) => `Autos armados. ${n > 4 ? 'Una sola vida' : 'Dos vidas'} cada uno: gana el último que queda.`, k: [['W S', 'manejar'], ['A D', 'doblar'], ['J', 'metralleta'], ['K', 'arma'], ['L', 'especial'], ['Shift', 'turbo']], j: [['SU', 'acelerar'], ['TH', 'metralleta'], ['SP', 'arma'], ['HK', 'especial'], ['LK', 'turbo'], ['HP', 'cambiar']] },
    voley: { c: '#2fb8c4', t: (r, n) => `Vóley a 5 puntos${n > 2 ? '. Los equipos salen por sorteo, y los que ganan suman lo mismo' : ''}.`, k: [['A D', 'moverse'], ['Mouse', 'apuntar'], ['J', 'golpear'], ['K', 'armar'], ['Espacio', 'saltar'], ['L', 'bloquear']], j: [['Palanca', 'moverse'], ['LP', 'golpear'], ['HP', 'armar'], ['LK', 'saltar'], ['HK', 'bloquear']] },
    calle: { c: '#7ac943', t: (r, n) => `Fútbol a 2 goles${n > 2 ? '. Los equipos salen por sorteo, y los que ganan suman lo mismo' : ', con famosos que completan tu equipo'}.`, k: [['J', 'pase o quitar'], ['K', 'patear'], ['L', 'gambeta'], ['Espacio', 'poder'], ['E', 'cambiar']], j: [['LK', 'pase o quitar'], ['LP', 'patear'], ['SP', 'gambeta'], ['HK', 'poder'], ['HP', 'cambiar']] },
    tutti: { c: '#2f7fd6', t: () => 'Tutti Frutti a dos letras. Cada palabra se vota.', k: [['Teclado', 'escribir'], ['Enter', 'la que sigue y ¡BASTA!'], ['↑ ↓', 'cambiar de renglón'], ['Mouse', 'votar la que no vale']], j: [['Teclado', 'escribir'], ['Enter', 'la que sigue y ¡BASTA!'], ['↑ ↓', 'cambiar de renglón'], ['Mouse', 'votar la que no vale']] },
    tenis: { c: '#c8602f', t: (r, n) => `Tenis a un game${n > 2 ? '. Los equipos salen por sorteo, y los que ganan suman lo mismo' : ''}.`, k: [['W A S D', 'correr y apuntar'], ['J', 'golpe fuerte'], ['K', 'cortado'], ['L', 'globo']], j: [['Palanca', 'correr y apuntar'], ['LK', 'golpe fuerte'], ['LP', 'cortado'], ['HP', 'globo']] },
    esconder: { c: '#2f9f5e', t: (r, n) => `Unos se disfrazan de cosas y ${n > 4 ? 'dos los buscan' : 'uno los busca'}. Después cambian. Gana el que suma más.`, k: [['W A S D', 'moverse'], ['E', 'copiar una cosa'], ['Q', 'señuelo'], ['F', 'silbar'], ['Mouse', 'apuntar y tirar']], j: [['Palancas', 'moverse y apuntar'], ['LK', 'copiar'], ['HP', 'señuelo'], ['LP', 'silbar'], ['SU', 'tirar']] },
    traicion: { c: '#8a4fd0', t: (r, n) => `Tareas en la quinta, con ${n > 7 ? 'dos traidores' : 'un traidor'} entre ustedes. Hablen y voten.`, k: [['W A S D', 'moverse'], ['E', 'usar'], ['R', 'avisar'], ['Q', 'dormir'], ['1 2 3', 'sabotajes'], ['M', 'mapa']], j: [['Palanca', 'moverse'], ['LK', 'usar'], ['HP', 'avisar'], ['LP', 'dormir'], ['SU', 'mapa']] }
  }, EQ = { voley: 1, calle: 1, tenis: 1 };
  /* qué juegos entran: Clásico es de a cuatro, y varios necesitan el dibujo en 3D */
  const quedan = n => Object.keys(GAMES).filter(k => (k !== 'pinas' || n < 5) && ((k !== 'traicion' && k !== 'esconder' && k !== 'tutti') || (n > (k === 'traicion' ? 3 : k === 'tutti' ? 1 : 2) && (App.mode !== 'local' || App.seats.filter(human).length < 2))) && (!EN3D[k] || G3.init())), CNS = { pelotas: Pelotas.CN, fierros: Fierros.CN, voley: Voley.CN, calle: Calle.CN, tenis: Tenis.CN, tejo: Tejo.CN };
  const lugar = ([g, a]) => g === 'fondo' ? Pistas.D[a].name : CNS[g] ? CNS[g][a] : g === 'volar' || g === 'pinas' ? STAGES[a].name : '';
  /* el mazo: antes de repetir un juego salen todos, y nunca dos iguales seguidos */
  function mazo(n, len) { const K = quedan(n), L = [], tk = mix8(Pistas.D.map((_, i) => i)), cn = {}; for (const k in CNS) cn[k] = mix8([0, 1, 2, 3]); while (L.length < len) { let q = mix8(K); while (L.length && q[0] === L[L.length - 1][0]) q = mix8(K); for (const g of q) if (L.length < len) L.push([g, g === 'fondo' ? tk[L.filter(x => x[0] === g).length % tk.length] : cn[g] ? cn[g][L.filter(x => x[0] === g).length % 4] : Math.random() * STAGES.length | 0, g === 'volar' ? [0, 0, 1, 2][Math.random() * 4 | 0] : 0]); } return L; }
  /* sorteo de equipos: si son impares, entra un famoso (-1) para completar. Los que ganan comparten el primer puesto y los otros, el que sigue */
  const sorteo = n => mix8(Array.from({ length: n + n % 2 }, (_, i) => i < n ? i : -1));
  /* el puesto de cada uno al terminar, desde 0. Los que empatan en todo comparten */
  function puestos(g, s) {
    if (g === 'traicion') { const w = s.p.filter(p => p.te === s.w).length; return s.p.map(p => p.te === s.w ? 0 : Math.min(s.p.length - 1, Math.max(3, w))); } /* los que pierden van todos al fondo */
    const W = p => p.te === s.w ? 1 : 0, K = s.p.map((p, i) => EQ[g] ? [W(p)] : g === 'fondo' ? [-p.rk] : g === 'pelotas' || g === 'fierros' ? [-(p.pl || 9)] : g === 'esconder' ? [W(p), p.sc, p.ha] : g === 'tejo' ? [W(p), s.pts[p.te]] : g === 'timba' ? [W(p), Timba.neto(p)] : g === 'tutti' ? [W(p), p.sc, p.un] : g === 'verso' ? [W(p), p.out || 1e9] : g === 'tiros' ? [W(p), s.win[p.te], p.kl] : g === 'volar' ? [W(p), p.of || 1e9, s.ru === 'bajas' ? p.sc : s.ru === 'empanadas' ? p.em : p.vl || p.li * 1000 - (p.out ? 0 : p.pc)] : s.p.length > 2 ? [W(p), s.win[p.te], s.sc[i]] : [W(p)]);
    const mas = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] > b[i]; return false; }; return K.map(k => K.filter(q => mas(q, k)).length);
  }
  const vale = (pl, n, doble) => (n === 2 ? [10, 4][pl] : PT[pl]) * (doble ? 2 : 1);
  const quien = q => Object.assign({ k: q.k === 'open' ? 'cpu' : q.k, id: q.id }, q.k === 'pc' ? { pid: q.pid } : q.k === 'dev' ? { dev: q.dev, num: q.num } : {}, q.car === undefined ? {} : { car: q.car });

  const X = {
    G, NG, puestos, vale, mazo, lugar, t: 0, key: '', pc: {},
    get fin() { const p = App.party; return !!p && p.n >= p.L.length; },
    /* nueva party con los que están en la sala. Queda en el tablero hasta que todos estén listos */
    start() {
      const P = App.seats.slice(0, nF()).map(quien); App.party = { id: Math.random() * 1e6 | 0, n: 0, L: mazo(P.length, App.pn), P, tot: P.map(() => 0), got: P.map(() => 0), pl: P.map(() => 0) };
      for (const q of App.seats) q.lock = false; App.busy = false; App.sess = null; App.s = null; show('party'); this.ui(); if (online()) sync();
    },
    /* online: el que se va deja su lugar a la compu, y el que vuelve o llega lo recupera con los puntos */
    sienta() {
      const p = App.party; if (!p || App.busy || !online()) return; const H = App.seats.filter(human);
      for (const q of p.P) if (q.k === 'pc' && !H.some(h => h.pid === q.pid)) { q.k = 'cpu'; delete q.pid; q.ido = 1; }
      for (const h of H) { let q = p.P.find(q => q.k === 'pc' && q.pid === h.pid); if (!q) { q = p.P.find(q => q.ido) || p.P.find(q => q.k === 'cpu'); if (!q) { if (p.P.length >= MAXPC) continue; q = {}; p.P.push(q); p.tot.push(0); p.got.push(0); p.pl.push(p.P.length - 1); p.L.forEach((x, i) => { if (i >= p.n && x[0] === 'pinas' && p.P.length > 4) p.L[i] = ['volar', x[1], 0]; }); } delete q.ido; q.k = 'pc'; q.pid = h.pid; } q.id = h.id; q.car = h.car; }
    },
    pack() { const p = App.party; if (!p) return null; this.sienta(); return { id: p.id, n: p.n, L: p.L, tot: p.tot, got: p.got, pl: p.pl, P: p.P.map(q => [q.k === 'pc' ? q.pid : -1, q.id, q.car === undefined ? -1 : q.car]) }; },
    /* lo que llega de la sala se revisa antes de usarlo */
    read(m) {
      const nums = a => Array.isArray(a) && a.length === m.P.length && a.every(v => Number.isFinite(v) && v >= 0 && v < 1e4); if (!m || typeof m !== 'object' || !Array.isArray(m.P) || m.P.length < 2 || m.P.length > MAXPC || !m.P.every(q => Array.isArray(q) && byId(q[1])) || !Array.isArray(m.L) || !m.L.length || m.L.length > NG[NG.length - 1] || !nums(m.tot) || !nums(m.got) || !nums(m.pl)) return null;
      if (!m.L.every(([g, a, r]) => GAMES[g] && Number.isInteger(a) && a >= 0 && a < (g === 'fondo' ? Pistas.n : CNS[g] ? 4 : 3) && [0, 1, 2].includes(r))) return null;
      return { id: m.id | 0, n: clamp(m.n | 0, 0, m.L.length), L: m.L.map(x => x.slice(0, 3)), tot: m.tot.slice(), got: m.got.slice(), pl: m.pl.map(v => v | 0), P: m.P.map(([pid, id, car]) => Object.assign({ k: pid < 0 ? 'cpu' : 'pc', id }, pid < 0 ? {} : { pid: pid | 0 }, Fondo.CARS[car] ? { car } : {})) };
    },
    /* la partida que sigue. who: qué jugador de la party maneja cada lugar (en las carreras van primero las personas) */
    arma() {
      const p = App.party, [g, a, r] = p.L[p.n], n = p.P.length, all = p.P.map((_, i) => i), hum = all.filter(i => human(p.P[i])), who = g === 'fondo' ? hum.concat(all.filter(i => !hum.includes(i))) : EQ[g] ? sorteo(n) : all, sd = Math.random() * 1e9 | 0, ref = mix8(famosos().filter(id => !p.P.some(q => q.id === id)))[0] || 'lio', S = (g === 'fondo' ? hum : who).map(i => i < 0 ? { k: 'cpu', id: ref } : p.P[i]); let op;
      if (g === 'fondo') { const dr = who.map(i => p.P[i].id), cars = who.map(i => carOf(p.P[i])), pool = mix8(famosos().filter(id => !dr.includes(id))), cp = mix8([0, 1, 2, 3, 4, 5]).concat(mix8([0, 1, 2, 3, 4, 5])); while (dr.length < 8) { dr.push(pool.shift()); cars.push(cp.shift()); } op = { tk: a, lv: App.lv, it: 1, sd, tr: 0, dr, cars, cpu: dr.map((_, i) => i < hum.length ? 0 : 1) }; }
      else op = g === 'tejo' ? { li: n < 3 ? 2 : 1, cn: a, sd, tr: 0 } : g === 'timba' ? { ju: 1, nn: 2, ti: 60, sd, tr: 0, hu: hum.reduce((m, i) => m | 1 << i, 0) } : g === 'tutti' ? { nr: 2, nc: 5, ti: 90, ju: Math.random() * 2 | 0, sd, tr: 0, hu: hum.reduce((m, i) => m | 1 << i, 0) } : g === 'esconder' ? { ti: 60, sd, rl: 0 } : g === 'traicion' ? { nt: n > 7 ? 2 : 1, ta: 4, sd, rl: 0, hu: hum.reduce((m, i) => m | 1 << i, 0) } : g === 'voley' ? { li: 5, cn: a, sd, tr: 0 } : g === 'tenis' ? { li: 1, cn: a, sd, tr: 0 } : g === 'calle' ? { li: 2, cn: a, sd, lv: App.lv, tr: 0, ex: relleno(S) } : g === 'fierros' ? { li: n > 4 ? 1 : 2, cn: a, cars: carros(p.P), sd, tr: 0 } : g === 'verso' ? { li: 1, sd, tr: 0, hu: hum.reduce((m, i) => m | 1 << i, 0) } : g === 'pelotas' ? { li: n > 4 ? 5 : 10, cn: a, sd, tr: 0 } : g === 'tiros' ? { nr: n > 2 ? 2 : 3, sd, sq: App.mode === 'local' && hum.length > 1 ? 1 : 0, tr: 0 } : { st: a, ru: ['vidas', 'bajas', 'empanadas'][r], li: 2, it: 1, sd, tr: 0 };
      return { game: g, op, gm: g !== 'fondo' && n === 2 ? 'duel' : EQ[g] ? 'team' : 'ffa', stage: g === 'volar' || g === 'pinas' ? a : App.stage, rot: Math.random() * (g === 'fondo' ? 8 : n) | 0, who, seats: S };
    },
    /* arranca la que sigue, sin sala */
    go() { const r = this.arma(); App.stage = r.stage; begin({ game: r.game, op: r.op, gm: r.gm, te: teamsOf(r.gm, r.seats.length), rot: r.rot, seats: r.seats.map(q => Object.assign({}, q)), who: r.who, pt: 1 }); tune(); show('fight'); },
    /* terminó una partida: reparte los puntos y vuelve al tablero */
    end() {
      const p = App.party, R = App.run;
      if (!online() || Net.host) {
        const n = p.P.length, eq = EQ[R.game], who = eq ? R.who.filter(i => i >= 0) : R.who.slice(0, n), sj = App.s.p.slice(0, R.who.length).filter((_, k) => !eq || R.who[k] >= 0), pl = eq ? puestos(R.game, { p: sj, w: App.s.w }) : puestos(R.game, R.game === 'fondo' ? { p: App.s.p.slice(0, n), w: App.s.w } : App.s), db = p.n === p.L.length - 1; who.forEach((i, k) => { p.pl[i] = pl[k]; p.got[i] = vale(pl[k], n, db); p.tot[i] += p.got[i]; }); p.n++;
        if (this.fin) { const top = Math.max(...p.tot); p.P.forEach((q, i) => { const k = q.k === 'pc' ? 'p' + q.pid : q.k === 'dev' ? 'd' + q.num : ''; if (k && p.tot[i] === top) App.sets[k] = (App.sets[k] || 0) + 1; }); }
      }
      App.busy = false; if (online()) { for (const q of App.seats) q.lock = false; sync(); } show('party'); this.ui();
    },
    /* las PCs no coincidieron: se juega de nuevo la misma, sin sumar */
    retry(why) { App.busy = false; App.sess = null; App.s = null; for (const q of App.seats) q.lock = false; show('party'); this.ui(); if (why) toast(why, 3600); },
    /* irse con la party empezada pide apretar dos veces */
    seguro(id) { if (this.t < 40) return false; if (this.fin || !App.party || !App.party.n || this.ok === id) { this.ok = null; $('bPtOut').textContent = 'Salir'; return true; } this.ok = null; this.ui(); this.ok = id; this.okT = this.t; $('bPtOut').textContent = 'Salir'; $(id).textContent = '¿Seguro? Otra vez'; Snd.play('ui'); return false; },
    press() {
      if (this.t < 40) return; Snd.play('ok'); if (!online()) { if (this.fin) this.start(); else this.go(); return; }
      const q = App.seats[mySeat()]; if (!q) return; if (q.lock && Net.host && canStart()) { tryGo(true); return; } q.lock = !q.lock; mySend(q);
    },
    ui() {
      const p = App.party; if (!p) return; const on = online(), me = on && App.seats[mySeat()], [a, b] = ready(), solo1 = on && App.seats.filter(human).length < 2;
      $('bPtGo').textContent = on && me && me.lock ? (Net.host && canStart() ? '¡Empezar!' : `Listos ${a} de ${b}`) : this.fin ? 'Otra party' : on ? '¡Listo!' : p.n ? '¡Dale!' : '¡Que empiece!'; $('bPtGo').disabled = solo1 || (on && !me);
      $('bPtEnd').hidden = on && !Net.host; if (this.ok !== 'bPtEnd') $('bPtEnd').textContent = this.fin ? 'Cambiar algo' : 'Terminar la party';
      if (this.fin) { const L = (on ? App.seats : p.P).filter(q => q.k === 'pc' || q.k === 'dev').map(q => `${tagOf(q)} ${App.sets[q.k === 'pc' ? 'p' + q.pid : 'd' + q.num] || 0}`); $('ptTip').textContent = L.length ? 'Partys ganadas: ' + L.join(' · ') : ''; }
      else { const g = G[p.L[p.n][0]], pad = document.body.classList.contains('pad') && Pad.get(0), m = pad && Pad.map(pad); $('ptTip').innerHTML = (pad ? g.j : g.k).map(([k, t]) => `<span>${(pad && m[k] ? [Pad.label(pad, m[k])] : k === 'Clic derecho' || k === 'Palanca derecha' ? [k] : k.split(' ')).map(x => `<kbd>${x}</kbd>`).join('')} ${t}</span>`).join(''); }
      if (solo1) $('ptTip').textContent = 'Quedaste solo en la sala. Cuando entre alguien, siguen con los mismos puntos.';
    },
    tick() {
      const p = App.party; if (!p) return; const k = p.id + ':' + p.n; if (k !== this.key) { this.key = k; this.t = 0; this.conf = []; this.pc = {}; this.ok = null; $('bPtOut').textContent = 'Salir'; this.ui(); Snd.music('party'); } if (this.ok && this.t - this.okT > 180) { this.ok = null; $('bPtOut').textContent = 'Salir'; this.ui(); } const t = ++this.t, r0 = R0(p);
      if (p.n && t === 30) Snd.play('carta'); if (p.n && t > 62 && t < 102 && t % 5 === 0) Snd.play('ui');
      if (!this.fin) { const q = this.rul(t - r0); if (q.d && q.k !== this.rk) Snd.play('ui'); this.rk = q.k; if (t === r0 + 76) { Snd.play('ok'); Rel.di('j_' + p.L[p.n][0]); } if (!p.n && t === 14) Rel.di('party_go');
        if (p.n && t === 58) { const m = Math.max(...p.tot), T = p.P.filter((_, i) => p.tot[i] === m); if (p.n === p.L.length - 1) Rel.di('doble'); else if (T.length > 1) Rel.di('party_empate'); else Rel.di('party_va', { n: byId(T[0].id).name }); } }
      else { if (t === 100) Snd.music('ganaste'); if (t === 128) { const w = this.orden()[0], T = p.P.filter((_, i) => p.tot[i] === p.tot[w]).map(q => byId(q.id).name); Snd.play('fanfarria'); Snd.play('cheer'); Rel.di('campeon', { n: T.length > 1 ? T : T[0] }); if (byId(p.P[w].id).look.extra === 'keytar') Snd.play('cumbia'); } if (t > 120 && t < 900 && t % 3 === 0) this.conf.push({ x: Math.random() * VW, y: -20, v: 2 + Math.random() * 3, a: Math.random() * 6, c: SC[Math.random() * 8 | 0], w: 6 + Math.random() * 9 }); for (const c of this.conf) { c.y += c.v; c.x += Math.sin(c.y * .02 + c.a) * 1.6; c.a += .12; } this.conf = this.conf.filter(c => c.y < VH + 20); }
    },
    orden() { const p = App.party; return p.P.map((_, i) => i).sort((a, b) => p.tot[b] - p.tot[a] || p.pl[a] - p.pl[b]); },
    /* la ruleta: qué juego se ve ahora, y si todavía gira */
    rul(t) { const p = App.party, K = quedan(p.P.length), T = p.L[p.n][0]; if (t < 0) return { k: '', d: false }; if (t >= 76) return { k: T, d: false, t: t - 76 }; const n = Math.floor(18 * eo(t / 76)), i = K.indexOf(T); return { k: K[((i - 18 + n) % K.length + K.length * 4) % K.length], d: true }; },
    draw(c) {
      const p = App.party; if (!p) return; const t = this.t, n = p.P.length; fondo(c, t); if (this.fin && t > 116) { this.podio(c, t - 116); Rel.draw(c, 'party', [12, 200, .9]); return; }
      /* arriba: cuántas van y cuál sigue */
      c.fillStyle = 'rgba(8,10,28,.62)'; c.fillRect(0, 0, VW, 66); if (!Rel.q || (!p.n && t < R0(p))) txt(c, 'MODO PARTY', 28, 35, 34, '#ffd23a', { al: 'left', st: 9 }); if (online()) { txt(c, 'Sala ' + Net.code, VW - 28, 35, 28, '#fff', { al: 'right', st: 7 }); } const N = p.L.length, W0 = Math.min(58, 620 / N), x0 = VW / 2 - (N - 1) * W0 / 2;
      p.L.forEach(([g], i) => { const x = x0 + i * W0, on = i < p.n, now = i === p.n; c.fillStyle = on ? G[g].c : now ? '#fff' : 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(x, 33, now ? 23 + Math.sin(t * .12) * 1.5 : 20, 0, TAU); c.fill(); if (on) icono(c, g, x, 33, 13, '#fff'); else txt(c, i === N - 1 ? 'x2' : i + 1 + '', x, 35, 20, now ? INK : '#fff', { st: 0 }); });
      if (!this.fin) {
        const q = this.rul(t - R0(p)), L = p.L[p.n], db = p.n === N - 1; if (q.k) { const land = !q.d, z = land ? 1 + .12 * Math.max(0, 1 - q.t / 10) : 1, col = G[q.k].c; c.save(); c.translate(VW / 2, 150); c.scale(z, z); c.fillStyle = INK; c.beginPath(); c.roundRect(-430, -68, 860, 136, 26); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(-422, -60, 844, 120, 20); c.fill(); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.roundRect(-422, -60, 132, 120, 20); c.fill(); icono(c, q.k, -356, 0, 40, '#fff'); const lg = land && lugar(L); txt(c, GAMES[q.k].toUpperCase() + (lg ? '' : ''), -266, land ? -24 : 2, land ? 50 : 58, '#fff', { al: 'left', st: 13 }); if (lg) txt(c, lg, 404, -26, 32, '#fff', { al: 'right', st: 9, mw: 300 }); if (land) txt(c, G[q.k].t(L[2], n), -264, 26, 27, '#fff', { al: 'left', f: TXT, w: 700, st: 7, mw: db ? 540 : 664 }); if (land && db) txt(c, 'VALE DOBLE', 404, 27, 27, '#ffd23a', { al: 'right', st: 8, sc: 1 + .05 * Math.sin(t * .15) }); c.restore(); }
        else if (p.n) txt(c, 'Así quedaron', VW / 2, 150, 54, '#fff', { st: 15 });
      }
      this.barras(c, t); if (!p.n && t < R0(p)) this.presenta(c, t); else Rel.draw(c, 'party');
    },
    /* al empezar, el relator sale al medio del escenario y saluda */
    presenta(c, t) {
      const e = eo(clamp((t - 6) / 20, 0, 1)), o = clamp((R0(App.party) - t) / 12, 0, 1), k = e * o, s = Rel.q && Rel.q.F === RELATOR ? Rel.q.s : '¡Bienvenidos a Party con los pibes!'; if (!k) return; c.save(); c.globalAlpha = Math.min(1, k * 1.4); const y = 268 + (1 - k) * 60, hop = Math.abs(Math.sin(t * .13)) * 8; c.fillStyle = 'rgba(255,240,190,.13)'; c.beginPath(); c.moveTo(300, 66); c.lineTo(390, 66); c.lineTo(470, y + 8); c.lineTo(220, y + 8); c.fill(); c.fillStyle = 'rgba(255,240,190,.3)'; c.beginPath(); c.ellipse(345, y + 4, 124, 15, 0, 0, TAU); c.fill();
      c.save(); c.translate(345, y - hop); c.scale(.62, .62); const hd = drawFighter(c, RELATOR, mix(PO.win, PO.idle, .5 + .5 * Math.sin(t * .1)), 1, { exp: 'w', t }), [hx, hy] = hd.head; c.strokeStyle = INK; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx + 62, hy + 66); c.lineTo(hx + 46, hy + 30); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(hx + 44, hy + 24, 17, 0, TAU); c.fill(); c.fillStyle = '#c9ced9'; c.beginPath(); c.arc(hx + 44, hy + 24, 12, 0, TAU); c.fill(); c.restore();
      c.font = `700 34px ${TXT}`; const L = ['']; for (const w of s.split(' ')) { const z = L[L.length - 1] + (L[L.length - 1] ? ' ' : '') + w; if (c.measureText(z).width > 520) L.push(w); else L[L.length - 1] = z; } const W = Math.max(...L.map(z => c.measureText(z).width)) + 60, h = L.length * 38 + 34, x = 470, y0 = 168 - h / 2; c.fillStyle = INK; c.beginPath(); c.roundRect(x - 6, y0 - 6, W + 12, h + 12, 22); c.fill(); c.beginPath(); c.moveTo(x - 30, 176); c.lineTo(x + 4, 152); c.lineTo(x + 4, 190); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x, y0, W, h, 17); c.fill(); c.beginPath(); c.moveTo(x - 18, 174); c.lineTo(x + 6, 159); c.lineTo(x + 6, 184); c.fill(); L.forEach((z, i) => txt(c, z, x + 30, 169 + (i - (L.length - 1) / 2) * 38, 34, INK, { al: 'left', f: TXT, w: 700, st: 0 })); c.restore();
    },
    /* cada uno arriba de su columna, que crece con los puntos */
    barras(c, t) {
      const p = App.party, n = p.P.length, W = Math.min(230, 1220 / n), x0 = VW / 2 - W * (n - 1) / 2, k = p.n ? eo(clamp((t - 62) / 42, 0, 1)) : 1, was = p.tot.map((v, i) => v - (p.n ? p.got[i] : 0)), now = was.map((v, i) => v + (p.tot[i] - v) * k), mx = Math.max(30, ...p.tot), F = outfit(p.P.map(q => byId(q.id))), best = Math.max(...p.tot), Y = 588, z = Math.min(.6, W / 215);
      p.P.forEach((q, i) => {
        const x = x0 + W * i, h = 86 + 84 * now[i] / mx, w = W - 14, y = Y - h, col = SC[i], S = online() ? App.seats.find(s => s.k === 'pc' && q.k === 'pc' && s.pid === q.pid) : null, up = p.n && t > 30 && t < 118, win = p.n && p.pl[i] === 0 && t > 24;
        c.fillStyle = INK; c.beginPath(); c.roundRect(x - w / 2 - 5, y - 5, w + 10, h + 12, 14); c.fill(); const g = c.createLinearGradient(0, y, 0, Y); g.addColorStop(0, col); g.addColorStop(1, shade(col, -.35)); c.fillStyle = g; c.beginPath(); c.roundRect(x - w / 2, y, w, h + 2, 10); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - w / 2 + 6, y + 5, w - 12, 5);
        const br = Math.sin(t * .09 + i), hop = win ? Math.abs(Math.sin(t * .16)) * 12 : 0; let hd; c.save(); c.translate(x, y - 2 - hop); c.scale(z, z); hd = drawFighter(c, F[i], win || (S && S.lock) ? mix(PO.win, PO.winB, .5 + .5 * Math.sin(t * .16)) : Object.assign({}, PO.idle, { hy: 117 + br * 3, ny: 194 + br * 4, fy: 208 + br * 5 }), i < n / 2 ? 1 : -1, { exp: win || (S && S.lock) ? 'w' : 'n', t }); c.restore();
        const top = y - 2 - hop - 300 * z; if (p.tot[i] === best && best > 0 && (!p.n || t > 104)) corona(c, x + hd.head[0] * z, y - 2 - hop + (hd.head[1] - ALTO(F[i])) * z, 24 * Math.max(.8, z * 1.5));
        txt(c, Math.round(now[i]) + '', x, y + 36, 44, '#fff', { st: 11 }); txt(c, F[i].name, x, y + 69, W < 170 ? 19 : 23, '#fff', { st: 6, mw: w - 12 }); const tg = tagOf(q) === 'COMPU' ? '' : tagOf(q); if (tg) txt(c, tg, x - w / 2 + 9, y + 20, W < 170 ? 15 : 18, '#fff', { al: 'left', st: 5 });
        if (up) { const e = eo(clamp((t - 30) / 16, 0, 1)), f = clamp((118 - t) / 14, 0, 1); c.save(); c.globalAlpha = Math.min(e, f); txt(c, '+' + p.got[i], x, top - 12 - e * 18, W < 170 ? 42 : 52, p.pl[i] === 0 ? '#ffd23a' : '#fff', { st: 13 }); txt(c, p.pl[i] + 1 + 'º', x, top - 50 - e * 18, 24, '#fff', { st: 7 }); c.restore(); }
        if (S && S.lock) txt(c, '¡LISTO!', x, top - 4 - 16 * (p.tot[i] === best && best > 0 ? 1 : 0), 24, '#6cf08a', { st: 7 });
      });
    },
    /* el final: los tres primeros arriba y el resto aplaudiendo abajo */
    podio(c, t) {
      const p = App.party, O = this.orden(), n = O.length, F = outfit(p.P.map(q => byId(q.id))), e = eo(clamp(t / 26, 0, 1)), A = [[0, 150, .88, 210], [-1, 112, .74, 200], [1, 70, .68, 200]], pu = i => p.tot.filter(v => v > p.tot[i]).length + 1, top = p.tot[O[0]], co = O.filter(i => p.tot[i] === top);
      txt(c, co.length > 1 ? `¡EMPATARON ${co.map(i => F[i].name).join(' Y ')}!` : `¡${F[O[0]].name} GANÓ LA PARTY!`, VW / 2, 60, 64, '#ffd23a', { sc: 1.5 - .5 * e, st: 18, mw: 1180 }); const rest = O.slice(3), Y = 572;
      rest.forEach((i, k) => { const s = k % 2 ? 1 : -1, x = VW / 2 + s * (372 + (k >> 1) * 104 + (rest.length < 3 ? 50 : 0)), z = .52, b = Math.sin(t * .12 + k); c.save(); c.translate(x, Y - 6); c.scale(z, z); drawFighter(c, F[i], Object.assign({}, PO.idle, { hy: 117 + b * 3, fy: 208 + b * 9 }), -s, { exp: 'n', t }); c.restore(); txt(c, pu(i) + 'º ' + F[i].name, x, Y + 10, 19, '#fff', { st: 6, mw: 116 }); txt(c, p.tot[i] + '', x, Y - 178, 26, SC[i], { st: 7 }); });
      O.slice(0, 3).map((i, r) => [i, r]).reverse().forEach(([i, r]) => { const [dx, h0, z, w] = A[r], h = h0 * e, x = VW / 2 + dx * 214, y = Y - h, col = ['#ffd23a', '#d5dce6', '#e0935a'][r]; c.fillStyle = INK; c.fillRect(x - w / 2 - 5, y - 5, w + 10, h + 12); const g = c.createLinearGradient(0, y, 0, Y); g.addColorStop(0, col); g.addColorStop(1, shade(col, -.4)); c.fillStyle = g; c.fillRect(x - w / 2, y, w, h + 2); const hop = r ? 0 : Math.abs(Math.sin(t * .13)) * 16; c.save(); c.translate(x, y - hop); c.scale(z, z); const hd = drawFighter(c, F[i], r < 2 ? mix(PO.win, PO.winB, .5 + .5 * Math.sin(t * .16 + r)) : PO.idle, dx > 0 ? -1 : 1, { exp: r < 2 ? 'w' : 'n', t }); c.restore(); if (pu(i) === 1) corona(c, x + hd.head[0] * z, y - hop + (hd.head[1] - ALTO(F[i])) * z, 32 * z + 4); if (h > 60) { txt(c, pu(i) + 'º', x, y + 30, 36, '#fff', { st: 10 }); } if (h > 104) txt(c, p.tot[i] + '', x, y + 74, 38, '#fff', { st: 10 }); txt(c, F[i].name + (h <= 104 ? ' · ' + p.tot[i] : ''), x, Y + 12, 25, SC[i], { st: 7, mw: w }); });
      for (const q of this.conf || []) { c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.fillStyle = q.c; c.fillRect(-q.w / 2, -3, q.w, 6 * Math.abs(Math.cos(q.a * 1.7)) + 1); c.restore(); }
    }
  };

  /* cuánto sube la corona según lo que lleve en la cabeza */
  const ALTO = F => F.look.hat === 'piluso' ? 66 : F.look.hair === 'tenido' ? 62 : 48;
  /* corona del que va primero */
  function corona(c, x, y, r) { c.save(); c.translate(x, y); c.rotate(-.06); c.beginPath(); c.moveTo(-r, 0); c.lineTo(-r * 1.1, -r * .95); c.lineTo(-r * .5, -r * .45); c.lineTo(0, -r * 1.2); c.lineTo(r * .5, -r * .45); c.lineTo(r * 1.1, -r * .95); c.lineTo(r, 0); c.closePath(); c.lineJoin = 'round'; c.lineWidth = r * .24; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#ffd23a'; c.fill(); c.fillStyle = '#e5452e'; for (const k of [-.55, 0, .55]) { c.beginPath(); c.arc(k * r, -r * .2, r * .11, 0, TAU); c.fill(); } c.restore(); }
  /* un dibujito por juego */
  function icono(c, g, x, y, r, col) {
    c.save(); c.translate(x, y); c.scale(r / 10, r / 10); c.strokeStyle = c.fillStyle = col; c.lineWidth = 2.4; c.lineCap = c.lineJoin = 'round'; const L = (...p) => { c.beginPath(); p.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); }, O = (a, b, q) => { c.beginPath(); c.arc(a, b, q, 0, TAU); };
    if (g === 'volar') { L([-7, 8], [7, 8]); c.stroke(); L([0, 4], [0, -8]); c.stroke(); L([-5.5, -3], [0, -8.6], [5.5, -3]); c.stroke(); }
    else if (g === 'pinas') { c.beginPath(); c.roundRect(-7, -6, 14, 10, 3.4); c.fill(); c.beginPath(); c.roundRect(-4.6, 3, 9.6, 6, 1.6); c.fill(); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 1.1; for (const k of [-3.4, 0, 3.4]) { L([k, -5.4], [k, -1.4]); c.stroke(); } c.globalCompositeOperation = 'source-over'; }
    else if (g === 'fondo') { O(0, 0, 8); c.stroke(); O(0, 0, 2.3); c.fill(); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .52; L([0, 0], [Math.cos(a) * 7.6, Math.sin(a) * 7.6]); c.stroke(); } }
    else if (g === 'tiros') { O(0, 0, 6); c.stroke(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { L([a * 4, b * 4], [a * 9.4, b * 9.4]); c.stroke(); } }
    else if (g === 'pelotas') { O(0, 0, 8); c.stroke(); c.beginPath(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - HALF_PI; c.lineTo(Math.cos(a) * 3.4, Math.sin(a) * 3.4); } c.closePath(); c.fill(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - HALF_PI; L([Math.cos(a) * 3.4, Math.sin(a) * 3.4], [Math.cos(a) * 7.6, Math.sin(a) * 7.6]); c.stroke(); } }
    else if (g === 'fierros') { c.beginPath(); c.roundRect(-9, -1, 18, 7, 2); c.fill(); L([-5, -1], [-3, -6], [4, -6], [6, -1]); c.closePath(); c.fill(); for (const a of [-5, 5]) { O(a, 6.6, 2.7); c.fill(); } c.lineWidth = 1.8; for (const y of [-8.6, -4.6, -.4]) { L([-9.6, y * .7 - 3], [-6.6, y * .4 - 2]); } L([6.4, -4.4], [10, -5.6]); c.stroke(); }
    else if (g === 'voley') { O(0, 0, 8.2); c.stroke(); c.lineWidth = 1.7; for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * TAU / 3); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(5.4, -1.4, 6.4, -5); c.stroke(); c.beginPath(); c.moveTo(3, -.4); c.quadraticCurveTo(6.4, 1.4, 7.6, 2.8); c.stroke(); c.restore(); } }
    else if (g === 'calle') { L([-9, 7.4], [-9, -5.6], [9, -5.6], [9, 7.4]); c.stroke(); c.lineWidth = 1; for (const k of [-4.5, 0, 4.5]) { L([k, -5], [k, 1.6]); c.stroke(); } L([-8, -1.6], [8, -1.6]); c.stroke(); O(1.6, 5, 3.4); c.fill(); }
    else if (g === 'tejo') { L([0, -9], [9, 5.4], [-9, 5.4]); c.closePath(); c.lineWidth = 1.8; c.stroke(); O(0, 1.6, 4.6); c.lineWidth = 3.4; c.stroke(); }
    else if (g === 'timba') { c.beginPath(); c.roundRect(-9.4, -7, 15.6, 14.6, 2.4); c.fill(); L([8.4, 3], [8.4, -5]); c.stroke(); O(8.4, -6.6, 2); c.fill(); c.globalCompositeOperation = 'destination-out'; c.fillRect(-7.4, -3.6, 11.6, 7.2); c.globalCompositeOperation = 'source-over'; c.lineWidth = 1.5; for (const x of [-5.2, -1.6, 2]) { L([x - 1.1, -1.8], [x + 1.1, -1.8], [x - .3, 2.2]); c.stroke(); } }
    else if (g === 'tutti') { c.beginPath(); c.roundRect(-7.6, -9, 13, 18, 1.6); c.stroke(); c.lineWidth = 1.7; for (const y of [-4.6, -.6, 3.4]) { L([-4.6, y], [2.4, y]); c.stroke(); } c.save(); c.translate(5.4, 3.4); c.rotate(-.6); c.beginPath(); c.roundRect(-1.8, -8, 3.6, 11, .8); c.fill(); c.beginPath(); c.moveTo(-1.8, 4); c.lineTo(1.8, 4); c.lineTo(0, 7.6); c.fill(); c.restore(); }
    else if (g === 'tenis') { c.save(); c.rotate(.7); c.beginPath(); c.ellipse(0, -3.4, 4.6, 5.8, 0, 0, TAU); c.stroke(); c.lineWidth = 1; for (const k of [-1.6, 1.6]) { L([k, -8.4], [k, 1.6]); L([-4, -3.4 + k * 1.2], [4, -3.4 + k * 1.2]); } c.stroke(); L([0, 2.4], [0, 9.6]); c.lineWidth = 2.8; c.stroke(); c.restore(); O(6.4, 6.6, 2.2); c.fill(); }
    else if (g === 'esconder') { c.beginPath(); c.moveTo(-7, -1); c.lineTo(7, -1); c.lineTo(5, 9.5); c.lineTo(-5, 9.5); c.closePath(); c.fill(); for (const [x, y, r] of [[-4.2, -5, 3.6], [4.2, -5, 3.6], [0, -8, 4]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.globalCompositeOperation = 'destination-out'; for (const x of [-2.6, 2.6]) { c.beginPath(); c.arc(x, 3, 1.3, 0, TAU); c.fill(); } c.globalCompositeOperation = 'source-over'; }
    else if (g === 'traicion') { c.beginPath(); c.moveTo(-8.4, -6); c.quadraticCurveTo(0, -9.6, 8.4, -6); c.quadraticCurveTo(9, 4, 0, 9); c.quadraticCurveTo(-9, 4, -8.4, -6); c.fill(); c.globalCompositeOperation = 'destination-out'; for (const k of [-1, 1]) { L([k * 6, -3.6], [k * 1.8, -1]); c.lineWidth = 2; c.stroke(); } L([-3.4, 4], [0, 2.4], [3.4, 4]); c.lineWidth = 1.6; c.stroke(); c.globalCompositeOperation = 'source-over'; }
    else if (g === 'party') { L([-8, 8.6], [-3.6, -3], [4, 4.6]); c.closePath(); c.fill(); for (const [a, b] of [[1.6, -7.4], [7.4, -6], [8, .6], [3.4, -2.4]]) { O(a, b, 1.5); c.fill(); } }
    else { c.beginPath(); c.moveTo(0, -8.6); c.bezierCurveTo(2, -4, 8, -2.4, 8, 2.2); c.bezierCurveTo(8, 6, 3, 6.4, 1.2, 3.4); c.lineTo(3, 8.8); c.lineTo(-3, 8.8); c.lineTo(-1.2, 3.4); c.bezierCurveTo(-3, 6.4, -8, 6, -8, 2.2); c.bezierCurveTo(-8, -2.4, -2, -4, 0, -8.6); c.fill(); }
    c.restore();
  }
  const HALF_PI = Math.PI / 2;
  /* fondo del tablero: rayos que giran, banderines y piso */
  let BN = null;
  function fondo(c, t) {
    const g = c.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#2b1a5e'); g.addColorStop(.6, '#6a2a86'); g.addColorStop(1, '#d4486a'); c.fillStyle = g; c.fillRect(0, 0, VW, VH); c.save(); c.translate(VW / 2, 600); c.rotate(t * .0012); c.fillStyle = 'rgba(255,255,255,.055)'; for (let i = 0; i < 16; i++) { const a = i * TAU / 16; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 1200, Math.sin(a) * 1200); c.lineTo(Math.cos(a + .2) * 1200, Math.sin(a + .2) * 1200); c.fill(); } c.restore();
    if (!BN) { BN = document.createElement('canvas'); BN.width = VW; BN.height = 150; const q = BN.getContext('2d'), cu = (x0, x1, d) => { const y = x => 4 + d * (1 - ((x - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 2); q.strokeStyle = 'rgba(20,18,28,.8)'; q.lineWidth = 3; q.beginPath(); for (let x = x0; x <= x1; x += 10) q.lineTo(x, y(x)); q.stroke(); let i = 0; for (let x = x0 + 16; x < x1 - 20; x += 34) { q.fillStyle = ['#6cc4ee', '#ffffff', '#ffd23a'][i++ % 3]; q.beginPath(); q.moveTo(x, y(x)); q.lineTo(x + 26, y(x + 26)); q.lineTo(x + 13, y(x + 13) + 30); q.closePath(); q.fill(); } }; cu(-40, 420, 62); cu(860, VW + 40, 62); cu(380, 900, 26); }
    c.drawImage(BN, 0, 62); c.fillStyle = '#2a1440'; c.beginPath(); c.ellipse(VW / 2, 700, 1000, 126, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.ellipse(VW / 2, 700, 960, 112, 0, 0, TAU); c.fill();
  }
  X.icono = icono; X.fondo = fondo; X.corona = corona; return X;
})();
