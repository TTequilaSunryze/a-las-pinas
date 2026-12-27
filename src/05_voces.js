/* ===== VOCES Y RELATOR =====
   Dos cosas distintas: los gritos, sintetizados (cada uno con su tono y su garganta), y las frases, con las voces en español que tenga la PC.
   Nunca hablan dos a la vez: manda la prioridad (3 súper y goles · 2 relator · 1 frases) y la música baja mientras alguien habla. */
const Voz = {
  on: true, cur: null, cola: null, ug: 0, vivos: 0,
  /* p: altura de la voz que habla · r: velocidad · s: h o m · f: tono del grito en Hz · k: tamaño de la garganta (menos es más grandote) · n: ronquera */
  PF: {
    gasti: { p: .72, r: 1, f: 116, k: .9, n: .2 }, gus: { p: .98, r: 1.12, f: 138, k: 1, n: .1 }, lucho: { p: 1.2, r: 1.26, f: 172, k: 1.1, n: .08 }, mauro: { p: .86, r: 1.06, f: 126, k: .97, n: .12 }, rodri: { p: 1.08, r: 1.16, f: 152, k: 1.02, n: .22 }, axel: { p: .82, r: .97, f: 130, k: 1.05, n: .3 }, facundo: { p: .62, r: .92, f: 100, k: .88, n: .14 },
    lio: { p: 1.12, r: .96, f: 164, k: 1.08, n: .05 }, diego: { p: .94, r: 1.12, f: 150, k: .95, n: .32 }, susana: { p: 1.3, r: 1.12, s: 'm', f: 246, k: 1.18, n: .06 }, mirtha: { p: .9, r: .84, s: 'm', f: 208, k: 1.12, n: .16 }, guille: { p: 1.24, r: 1.22, f: 178, k: 1.04, n: .18 }, ricardo: { p: .76, r: .96, f: 112, k: .93, n: .16 }, manu: { p: .7, r: 1.02, f: 106, k: .87, n: .1 }, charly: { p: 1.12, r: .86, f: 144, k: 1.06, n: .4 }, marcelo: { p: 1.28, r: 1.32, f: 182, k: 1, n: .1 }, gaby: { p: 1, r: 1.02, s: 'm', f: 218, k: 1.1, n: .04 }, dibu: { p: .84, r: 1.16, f: 128, k: .92, n: .28 }, goyco: { p: 1.02, r: 1.06, f: 140, k: .98, n: .14 },
    relator: { p: 1.04, r: 1.24, f: 156, k: 1, n: .25 }
  },
  perfil(id) { return this.PF[id] || this.PF.gus; },
  /* las voces en español de esta PC, primero las argentinas y las naturales; una distinta para cada uno, mientras alcancen */
  lista() {
    if (this.vs && this.vs.n) return this.vs; if (!window.speechSynthesis) return { n: 0 }; const mu = /elena|helena|laura|sabina|paloma|dalia|valentina|paulina|m[oó]nica|female|mujer|elvira|ximena|marisol|catalina|salom[eé]|camila|andrea|yolanda|karla|isabel|teresa|renata|marina|candela|beatriz|abril|estrella|irene|triana|belkis|ramona|mar[ií]a|margarita|lorena|karina|tania|sof[ií]a|google espa[nñ]ol/i, L = speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang)), nota = v => (/AR/i.test(v.lang) ? 9 : /UY/i.test(v.lang) ? 7 : /-(419|MX|US|CL|PY|CO|PE)/i.test(v.lang) ? 4 : 1) + (/natural|online/i.test(v.name) ? 3 : 0); L.sort((a, b) => nota(b) - nota(a)); return this.vs = { n: L.length, m: L.filter(v => mu.test(v.name)), h: L.filter(v => !mu.test(v.name)), t: L };
  },
  elige(id) { const L = this.lista(), P = this.perfil(id), s = P.s === 'm' ? L.m : L.h, G = s && s.length ? s : L.t; if (!G || !G.length) return null; const K = Object.keys(this.PF).filter(k => (this.PF[k].s === 'm') === (P.s === 'm')), i = K.indexOf(id); return { v: G[id === 'relator' ? 0 : Math.max(0, i) % Math.min(G.length, 6)], raro: !(s && s.length) }; },
  /* dice txt con la voz de id. pr: prioridad. Devuelve si va a hablar */
  habla(id, txt, pr) {
    pr = pr || 1; if (!this.on || Snd.muted || !Snd.ctx) return false; const now = performance.now(); if (this.cur && now < this.cur.fin) { if (pr <= this.cur.pr) { if (pr >= 2 || !this.cola) this.cola = { id, txt, pr, t: now }; return false; } if (window.speechSynthesis) speechSynthesis.cancel(); }
    const e = window.speechSynthesis ? this.elige(id) : null, P = this.perfil(id), c = this.cur = { pr, fin: now + 700 + txt.length * 82 / P.r }; Snd.baja(true); const fin = () => { if (this.cur !== c) return; this.cur = null; Snd.baja(false); const q = this.cola; this.cola = null; if (q && performance.now() - q.t < 2600) this.habla(q.id, q.txt, q.pr); };
    if (!e) { this.murmullo(P, txt, fin); return true; }
    try { const u = new SpeechSynthesisUtterance(txt); u.voice = e.v; u.lang = e.v.lang; u.pitch = Math.min(2, Math.max(.1, P.p * (e.raro ? P.s === 'm' ? 1.5 : .6 : 1))); u.rate = P.r; u.volume = 1; u.onend = u.onerror = fin; setTimeout(fin, c.fin - now + 1400); speechSynthesis.speak(u); } catch (_) { fin(); } return true;
  },
  calla() { this.cola = this.cur = null; if (window.speechSynthesis) speechSynthesis.cancel(); if (Snd.ctx) Snd.baja(false); },

  /* ---------- garganta sintetizada: una sílaba, de la vocal a a la b ---------- */
  VO: { a: [800, 1250, 2600], e: [470, 1950, 2650], i: [300, 2280, 3050], o: [500, 900, 2500], u: [330, 780, 2350] },
  sil(t, d, f0, f1, a, b, g, P, to) {
    const x = Snd.ctx, A = this.VO[a], Z = this.VO[b || a], o = x.createOscillator(), o2 = x.createOscillator(), src = x.createGain(), out = x.createGain(); o.type = 'sawtooth'; o2.type = 'square'; for (const [q, r] of [[o, 1], [o2, 1.004]]) { q.frequency.setValueAtTime(f0 * r, t); q.frequency.exponentialRampToValueAtTime(Math.max(40, f1) * r, t + d); q.start(t); q.stop(t + d + .05); } const g2 = x.createGain(); g2.gain.value = .3; o.connect(src); o2.connect(g2); g2.connect(src);
    if (P.n > .15) { const l = x.createOscillator(), lg = x.createGain(); l.frequency.value = 58 + P.n * 40; lg.gain.value = f0 * P.n * .28; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d + .05); }
    A.forEach((f, i) => { const q = x.createBiquadFilter(), h = x.createGain(); q.type = 'bandpass'; q.Q.value = [7, 9, 10][i]; q.frequency.setValueAtTime(f * P.k, t); q.frequency.linearRampToValueAtTime(Z[i] * P.k, t + d * .8); h.gain.value = [1.5, .9, .5][i]; src.connect(q); q.connect(h); h.connect(out); });
    out.gain.setValueAtTime(.0001, t); out.gain.linearRampToValueAtTime(g, t + Math.min(.02, d * .2)); out.gain.setValueAtTime(g, t + d * .62); out.gain.exponentialRampToValueAtTime(.001, t + d + .03); out.connect(to || Snd.out); if (P.n) Snd.noise(t, d, 1800 * P.k, 1200 * P.k, g * P.n * .5, 'bandpass', to);
  },
  /* tipos: golpe · dolor · salto · fiesta · risa · caida · pifie · fuerza */
  grito(id, tipo, vol) {
    const x = Snd.ctx; if (!x || Snd.muted || !this.on) return; const t = x.currentTime; if (t < this.ug + .05 || this.vivos > 3) return; this.ug = t; const P = this.perfil(id), v = .34 * (vol || 1), r = .94 + Math.random() * .12, f = P.f * r, S = (o, d, a, b, y, z, g) => this.sil(t + o, d, f * a, f * b, y, z, v * (g || 1), P), q = Math.random(); let d = .3;
    switch (tipo) {
      case 'golpe': if (q < .5) S(0, .15, 1.75, 1.2, 'i', 'a'); else S(0, .13, 1.6, 1.1, 'a', 'a'); break;
      case 'dolor': if (q < .4) S(0, .24, 2.1, 1.1, 'a', 'i'); else if (q < .7) S(0, .16, 1.5, .9, 'u', 'o'); else S(0, .2, 1.8, 1, 'a', 'u'); break;
      case 'salto': S(0, .1, 1.3, 1.8, q < .5 ? 'o' : 'u', 'a', .7); break;
      case 'fiesta': if (q < .5) { S(0, .5, 1.7, 2.3, 'e', 'e'); d = .6; } else { S(0, .13, 1.6, 1.9, 'i', 'u'); S(.15, .42, 2.3, 1.8, 'u', 'u'); d = .6; } break;
      case 'risa': for (let i = 0; i < 4; i++) S(i * .12, .085, 1.9 - i * .14, 1.6 - i * .14, q < .5 ? 'a' : 'e', 'a', .8); d = .5; break;
      case 'caida': S(0, .95, 2.7, 1, 'a', 'a'); d = 1; break;
      case 'pifie': S(0, .36, 1.7, .85, 'u', 'o', .9); break;
      case 'fuerza': S(0, .22, 1.1, 1.5, 'u', 'a', .8); break;
    }
    this.vivos++; setTimeout(() => this.vivos--, d * 1000);
  },
  /* sin voces instaladas: habla en jerigonza, sílaba por sílaba */
  murmullo(P, txt, fin) { const V = (txt.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[aeiou]+/g) || ['a']).slice(0, 14), t = Snd.ctx.currentTime + .02, d = .115 / P.r; V.forEach((v, i) => this.sil(t + i * d, d * .8, P.f * (1.3 + .25 * Math.sin(i * 1.9)), P.f * (1.2 + .25 * Math.sin(i * 2.3 + 1)), v[0], v[v.length - 1], .2, P)); setTimeout(fin, V.length * d * 1000 + 120); },

  /* ---------- qué dice cada uno ---------- ini al empezar · pega cuando le sale una · gana · sale cuando queda afuera */
  FR: {
    gasti: { ini: ['Permiso, vengo a demoler.', 'A ver ese plano.', 'Con casco, por favor.'], pega: ['¡Se cayó la medianera!', '¡Obra terminada!', '¡Sin permiso municipal!'], gana: ['Final de obra, muchachos.', 'Entregada, llave en mano.'], sale: ['Me fallaron los cimientos.', 'Clausurado.'] },
    gus: { ini: ['Dale, que compila.', 'Ya está en producción.', 'Probado en localhost.'], pega: ['¡Bug resuelto!', '¡Merge aprobado!', '¡Te hice rollback!'], gana: ['Cero errores, cero warnings.', 'Deploy exitoso.'], sale: ['Pantalla azul.', 'Se me colgó todo.'] },
    lucho: { ini: ['Una de muzza para la mesa.', 'Copiar y pegar, papá.', 'Sale en veinte minutos.'], pega: ['¡Sale caliente!', '¡Con fainá!', '¡Marchen dos más!'], gana: ['Me lo llevo con la caja y todo.', 'Propina no incluida.'], sale: ['Se me quemó la masa.', 'Me quedé sin queso.'] },
    mauro: { ini: ['¿A cuánto está el blue?', 'Compro barato, vendo caro.', 'Hoy cierro en verde.'], pega: ['¡Subió el dólar!', '¡Ajuste!', '¡Con intereses!'], gana: ['Superávit, señores.', 'Rendimiento garantizado.'], sale: ['Me agarró el cepo.', 'Entré en default.'] },
    rodri: { ini: ['Línea de cuatro y a correr.', '¡Achiquen, achiquen!', 'Esto se gana con orden.'], pega: ['¡Esa la entrenamos!', '¡Qué jugada, mamma mia!', '¡Tiki taka!'], gana: ['Tácticamente perfecto.', 'Pizza para todos.'], sale: ['¡Cambio, cambio!', '¡Me expulsaron, no puede ser!'] },
    axel: { ini: ['¡Dale que arranca la cumbia!', '¡Que suene ese teclado!', '¡Las manos arriba!'], pega: ['¡Y dice!', '¡Con sentimiento!', '¡Eso, eso, eso!'], gana: ['¡Otra, otra, otra!', 'Gracias, mi gente.'], sale: ['Se cortó la luz.', 'Desafiné, perdón.'] },
    facundo: { ini: ['Tranqui, estoy de vacaciones.', 'Esto es vida.', 'Primero un chapuzón.'], pega: ['¡Al agua!', '¡Alta ola!', '¡Con arena y todo!'], gana: ['Me voy a la reposera.', 'Temporada completa.'], sale: ['Me quemé todo.', 'Me revolcó la ola.'] },
    lio: { ini: ['Andá pa allá.', 'Vamos que se puede.'], pega: ['¡De zurda!', 'La puse donde quería.'], gana: ['Esto es para toda la gente.', 'Ya está, ya está.'], sale: ['Nos faltó un poquito.', 'A levantar la cabeza.'] },
    diego: { ini: ['¡A la pelota, a la pelota!', 'Hoy estoy al diez.'], pega: ['¡Se te escapó la tortuga!', '¡Tomá, maestro!'], gana: ['Gracias, pelota.', '¡Lo hicimos, lo hicimos!'], sale: ['Me cortaron las piernas.', '¡Fue falta, maestro!'] },
    susana: { ini: ['¡Qué divino todo!', '¡Llame ya, mi amor!'], pega: ['¡Correcto!', '¡Divino!'], gana: ['¡Un aplauso, un aplauso!', '¡Me gané el auto!'], sale: ['¿Cómo? ¿Ya está?', '¡Ay, me muero!'] },
    mirtha: { ini: ['Adelante, están en su casa.', 'Buenas noches, público querido.'], pega: ['Lo digo con todo respeto.', 'Sírvanse, por favor.'], gana: ['¡Qué mesaza, qué mesaza!', 'Setenta años así, querido.'], sale: ['¡Qué papelón!', 'Me levanto de la mesa.'] },
    guille: { ini: ['¿Qué hacés, tanto tiempo?', '¡Vamos, vamos, vamos!'], pega: ['¡Qué bestia!', '¡A comerla!'], gana: ['¡Qué alegría, qué alegría!', '¡De película!'], sale: ['¡No puede ser, no puede ser!', '¡Me robaron!'] },
    ricardo: { ini: ['Quedate tranquilo.', 'Yo de esto sé.'], pega: ['Corte, y queda.', 'Escena perfecta.'], gana: ['Telón.', 'Y encima, sin doble.'], sale: ['Exploté.', 'Así no filmo más.'] },
    manu: { ini: ['Dejen todo en la cancha.', 'Un partido más.'], pega: ['¡Adentro!', '¡De palomita!'], gana: ['Esto es de todo el equipo.', 'La generación dorada.'], sale: ['Me quedé sin aire.', 'La próxima entra.'] },
    charly: { ini: ['Esto es rock, nene.', 'Suban el volumen.'], pega: ['¡Afinadísimo!', '¡Qué acorde!'], gana: ['Soy un genio, ya sé.', 'Bis, bis.'], sale: ['Bajame el retorno.', 'Me voy a la pileta.'] },
    marcelo: { ini: ['¡Salimos en vivo!', '¡A ver ese aplauso!'], pega: ['¡Tomá, mirá, papá!', '¡Qué rating!'], gana: ['¡Medimos treinta puntos!', '¡El ritmo no para!'], sale: ['¡Vamos al corte!', '¡Nos levantaron del aire!'] },
    gaby: { ini: ['Saco yo.', 'Revés paralelo.'], pega: ['¡A la línea!', '¡Winner!'], gana: ['Juego, set y partido.', 'Gracias por venir.'], sale: ['Fue afuera, lo vi.', 'Doble falta.'] },
    dibu: { ini: ['Esta no entra, hermano.'], pega: ['¡Te comí, hermano!', '¡Esta no entra!'], gana: ['¡Arco en cero!'], sale: ['Me la desviaron.'] },
    goyco: { ini: ['Me la juego a la derecha.'], pega: ['¡Atajó Goyco!', '¡Siempre a la derecha!'], gana: ['Como en el noventa.'], sale: ['Esa era imposible.'] }
  },
  /* frase al azar de un personaje, sin repetir la última. gl: además la muestra en la tarjeta del relator */
  frase(F, k, pr) { const Q = this.FR[F.id] || {}, L = (k === 'ini' ? [F.phrase] : []).concat(Q[k] || [F.phrase]), u = this['u' + F.id], G = L.length > 1 ? L.filter(x => x !== u) : L, s = G[Math.random() * G.length | 0]; if (this.habla(F.id, s, pr || 1)) { this['u' + F.id] = s; Rel.tarjeta(F, s); return true; } return false; },

  /* ---------- quién grita con qué, en cada juego: [campo del evento, tipo, probabilidad, volumen] ---------- */
  EV: {
    pinas: { hit: [['i', 'dolor', .7], ['a', 'golpe', .4]], sw: [['i', 'golpe', .3, .7]], jump: [['i', 'salto', .3, .6]], grab: [['i', 'fuerza', .8]], fall: [['i', 'dolor', .4]], out: [['i', 'caida', .8]], winpose: [['i', 'fiesta', .8]] },
    volar: { hit: [['i', 'dolor', .65], ['a', 'golpe', .4]], jump: [['i', 'salto', .22, .6]], dj: [['i', 'salto', .3, .6]], sw: [['i', 'golpe', .25, .6]], grab: [['i', 'fuerza', .8]], ledge: [['i', 'fuerza', .8]], out: [['i', 'caida', 1]], winpose: [['i', 'fiesta', .8]] },
    fondo: { golpe: [['i', 'dolor', .9]], vuela: [['i', 'fiesta', .35, .7]], choque: [['i', 'dolor', .25, .7]], multa: [['i', 'pifie', .9]], truco: [['i', 'fiesta', .7]], corte: [['i', 'risa', .8]], kfin: [['i', 'fiesta', .7]] },
    tiros: { dano: [['i', 'dolor', .55, .8]], salta: [['i', 'salto', .15, .5]], out: [['i', 'caida', .9]], escudo: [['i', 'fuerza', .25, .6]], winpose: [['i', 'fiesta', .8]] },
    pelotas: { pgol: [['i', 'pifie', .8]], pfuera: [['i', 'caida', 1]], patapum: [['i', 'dolor', .7]], patea: [['i', 'golpe', .25, .6]] },
    verso: { vpina: [['i', 'dolor', 1]], vzafa: [['i', 'risa', .8]], vfuera: [['i', 'caida', .9]], vido: [['i', 'pifie', .4]], vcara: [['i', 'risa', .6]] },
    traicion: { yecha: [['i', 'pifie', .9]] }, esconder: { epega: [['i', 'dolor', .8]], ehalla: [['i', 'pifie', .8], ['a', 'risa', .4, .8]] },
    fierros: { fbaja: [['i', 'caida', 1]], fespecial: [['i', 'fiesta', .7]], fchoque: [['a', 'dolor', .3, .7]], fhiela: [['i', 'pifie', .7]], fpisa: [['i', 'dolor', .7]] },
    voley: { vsaca: [['i', 'golpe', 1]], vremata: [['i', 'golpe', 1, 1.1]], vrecibe: [['i', 'fuerza', .3, .7]], vtira: [['i', 'fuerza', .8]], vbloquea: [['i', 'golpe', .8]], vsalta: [['i', 'salto', .3, .6]], vpunto: [['i', 'fiesta', .8]] },
    calle: { ctira: [['i', 'golpe', .8]], cbarre: [['i', 'fuerza', .4, .7]], cole: [['a', 'pifie', .8], ['i', 'risa', .4, .8]], croba: [['a', 'dolor', .5]], cvuela: [['i', 'fuerza', 1]], cbloq: [['i', 'dolor', .6]], cgol: [['i', 'fiesta', 1, 1.1]] }
  },
  oye(g, e, s, V) {
    const L = (this.EV[g] || {})[e.k]; if (!L) return; const F = V.fs ? V.fs(s) : V.F, ojo = V.eyes; for (const [q, tipo, pr, vol] of L) { const i = e[q]; if (i === undefined || i < 0 || !F[i] || Math.random() > pr) continue; if (ojo && !ojo.includes(i) && Math.random() < .6) continue; if (e.k === 'hit' && q === 'i' && !e.pw && Math.random() < .6) continue; const own = i === V.me || (ojo && ojo.includes(i)); this.grito(F[i].id, tipo, (vol || 1) * (own ? 1 : .72)); }
  }
};
if (window.speechSynthesis) try { speechSynthesis.addEventListener('voiceschanged', () => { Voz.vs = null; }); } catch (_) { }

/* ===== EL RELATOR ===== */
const RELATOR = { id: 'relator', name: 'CACHO', job: 'Relator', kit: 0, color: '#e0339a', phrase: '¡Bienvenidos!', look: Object.assign({}, { skin: '#f0b48a', face: 'ovalada', hair: 'jopo', hairC: '#1d1518', beard: 'bigote', brow: 'gruesas', nose: 'normal', glasses: 'nada', hat: 'nada', hatC: '#e5352b', body: 'normal', height: 'medio', top: 'campera', topC: '#ffd23a', topC2: '#ffffff', tie: '#e0339a', bottom: 'pantalon', bottomC: '#2a1a4a', shoesC: '#1b1a22', gloves: 'nada', glovesC: '#e5352b' }) };
const Rel = {
  on: true, ult: {}, t: 0, q: null, last: -1e9,
  /* {n} quién · {m} el otro. Cada categoría gira sin repetir la última */
  LN: {
    menu: ['¡Bienvenidos a Party con los pibes! Yo soy Cacho y no me callo nunca.', '¡Buenas, buenas! ¿Quién cobra primero hoy?', '¡Llegaron los pibes! Elijan juego, que esto arranca.'],
    entra: ['¡Llegó otro! Pasá, pasá, que hay lugar.', '¡Se suma uno más a la sala!', '¡Bienvenido! Dejá las zapatillas en la puerta.'],
    party_go: ['¡Arranca la party! Todos contra todos y sin llorar.', '¡Señoras y señores, empieza la party!', '¡Prepárense! Hoy alguien se lleva la corona y otro lava los platos.'],
    party_va: ['¡Va primero {n}! Los demás, a despertarse.', '{n} manda en la tabla. ¿Nadie lo frena?', 'Puntero, {n}. Esto recién empieza.'],
    party_empate: ['¡Van empatados! Esto se pone lindo.', '¡Nadie se saca ventaja!'], doble: ['¡La última vale doble! Acá se define todo.', '¡Atención, que esta vale doble!'], copa: ['¡{n}, campeón de la Copa Argentina!', '¡La Copa Argentina es de {n}!'], campeon: ['¡{n} se lleva la party! ¡Qué noche, por favor!', '¡Campeón de la party: {n}!', '¡La corona es para {n}! Los demás, a lavar los platos.'],
    j_volar: ['¡A volar! El que sale de la pantalla, no vuelve.', '¡A volar! Agárrense de donde puedan.'], j_pinas: ['¡Clásico! Piñas como las de antes.', '¡Pelea clásica! Mano a mano y sin excusas.'], j_fondo: ['¡A fondo! Pónganse el cinturón, por favor.', '¡A fondo! El asfalto está que arde.'], j_tiros: ['¡A los tiros! El que pierde, elige carta.', '¡A los tiros! Apunten bien.'], j_pelotas: ['¡A los pelotazos! Cuiden el arco.', '¡A los pelotazos! Que no pase ninguna.'], j_verso: ['¡A puro verso! Acá miente hasta el mozo.', '¡A puro verso! Cara de póker, muchachos.'], j_fierros: ['¡A los fierros! El seguro no cubre esto.', '¡A los fierros! Rugen los motores.'], j_voley: ['¡A la red! Vóley, y del bueno.', '¡A la red! Arriba esas manos.'], j_traicion: ['¡A traición! Entre ustedes hay alguien que no vino por el asado.', '¡A traición! Hagan las tareas y no confíen en nadie.'], dormido: ['¡Durmieron a {n}! ¿Quién fue?', '¡{n} está roncando en el piso! A la mesa, ya.'], campana: ['¡{n} tocó la campana! Algo sabe.', '¡A la mesa! Llama {n}.'], era: ['¡Era {n}! ¡Qué caradura!', '¡Afuera la traición! Era {n}.'], noera: ['¡No era {n}! ¡Qué vergüenza, muchachos!', '¡Mandaron a lavar los platos a {n}, que no había hecho nada!'], nadie: ['No se va nadie. Alguien se está riendo por adentro.', '¡No se deciden! El asado sigue en peligro.'], sinluz: ['¡Se cortó la luz! Manos donde las vea.'], asado: ['¡Se quema el asado! ¡Corran, por favor!', '¡El asado no! ¡Eso no se hace!'], j_calle: ['¡A los caños! Fútbol de potrero.', '¡A los caños! El que pierde, paga la gaseosa.'],
    j_esconder: ['¡A esconderse! Si ven una maceta con patas, avisen.', '¡A esconderse! Quietitos, que acá nadie es lo que parece.'], hallado: ['¡Apareció {n}! Lo pescó {m}.', '¡{m} no se comió el verso: era {n}!', '¡Afuera el disfraz, {n}!'], salvados: ['¡Se salvó {n}! Un artista del camuflaje.', '¡A {n} no lo vio nadie!'], todos: ['¡Los encontraron a todos! No quedó ni una maceta.', '¡Limpieza total! Aparecieron todos.'], pifiado: ['¡Eso era de verdad, {n}!', '¡{n} está regando los muebles!'],
    fight: ['¡Piñas!', '¡Dale, dale, dale!', '¡A las manos!'], finish: ['¡Rematalo!'], remate: ['¡Qué remate, por favor!', '¡No, no, no! ¡Una animalada!'], ko: ['¡Se terminó!', '¡A dormir la siesta!', '¡Lo desenchufó!'], combo: ['¡Qué combo de {n}!', '¡{n} no para!'],
    gana: ['¡Ganó {n}!', '¡{n}, papá!', '¡Se lo lleva {n}, sin discusión!'], fuera: ['¡Afuera {n}!', '¡Se nos fue {n}!', '¡Chau, {n}!'], saca: ['¡{n} lo mandó a {m} a la luna!', '¡Volando, {m}! Gentileza de {n}.'], subita: ['¡Muerte súbita!'], ultimos: ['¡Quedan dos nada más!', '¡Mano a mano por la gloria!'],
    vuelta: ['¡Última vuelta!', '¡Última vuelta, a fondo!'], corren: ['¡Largaron!', '¡Se largó la carrera!'], llega: ['¡Bandera a cuadros para {n}!', '¡{n} cruza primero!'], apagon: ['¡{n} cortó la luz! ¡No se ve nada!', '¡Apagón! Llamen a la compañía.'],
    ronda: ['¡Ronda para {n}!', '¡Punto de {n}!', '¡{n} se anota otra!'], apuren: ['¡Apuren, que se acaba!', '¡No queda nada!'], goladentro: ['¡Adentro! Pobre {n}.', '¡Se la comió {n}!', '¡{n}, estaba mirando el celular!'],
    atodo: ['¡A todo! ¡{n} puso las seis piñas!', '¡{n} va con todo!'], mentira: ['¡Era puro verso, {n}!', '¡{n} no tenía nada! ¡Nada!'], tenia: ['¡La tenía {n}!', '¡{n} no mentía!'], pina: ['¡Tomá, {n}!', '¡Le tocó la puerta mala a {n}!'], zafo: ['¡Zafó {n}!', '¡{n} tiene un ángel aparte!'],
    baja: ['¡{n} hizo puré a {m}!', '¡Chatarra! {m}, al desarmadero.'], explota: ['¡Explotó {m}!', '¡{m}, al desarmadero!'],
    voley_go: ['¡Se juega, a la red!', '¡Arranca el vóley!'], remate_v: ['¡Qué mazazo de {n}!', '¡La reventó {n}!'], bloqueo: ['¡Pared de {n}!', '¡No pasa nada con {n}!'], matchpoint: ['¡Punto de partido!', '¡Esta puede ser la última!'], largo: ['¡Qué peloteo, señores!', '¡Nadie la deja caer!'], v_ace: ['¡Saque directo de {n}!', '¡Ni la vieron! Puntazo de {n}.'], v_remate: ['¡Puntazo de {n}!', '¡Al piso! Tremendo {n}.', '¡{n} la clavó!'], v_bloqueo: ['¡Punto de bloqueo para {n}!'], v_afuera: ['¡Afuera! Se fue larga.', '¡Le erró a la cancha!'], v_red: ['¡A la red, literal!'], v_saque: ['¡Se perdió el saque!'], v_pifie: ['¡Nadie fue! ¡Hablen entre ustedes!', '¡Mirala, mirala! Y la miraron.'], v_toque: ['¡Suavecita, {n}! Qué categoría.', '¡La tocó, nada más, {n}!'],
    calle_go: ['¡Rueda la pelota!', '¡Arrancó el picado!'], super: ['¡Le pega {n}! ¡Cuidado!', '¡Se viene el supertiro!'], chilena: ['¡De chilena {n}! ¡No, no, no!', '¡Mirá lo que intenta {n}!'], cano: ['¡Caño de {n}! ¡Llamen a un plomero!', '¡Se la pasó por abajo a {m}!', '¡{m}, cerrá las piernas!'], ole: ['¡Ole! {n} lo dejó pagando.', '¡{m} todavía lo está buscando!', '¡Qué bailecito de {n}!'], palo: ['¡Palo! ¡Se salvaron!', '¡El travesaño dijo que no!'], ataja: ['¡Atajadón de {n}!', '¡Qué mano sacó {n}!'], poder: ['¡{n} prendió el poder!', '¿Qué hizo {n}? ¡Eso no está en el reglamento!', '¡Magia de {n}!'],
    gol: ['¡Gooool! ¡Gol de {n}!', '¡Gol, gol, gol! ¡{n}!', '¡La mandó a guardar {n}!', '¡Adentro! ¡{n}, qué definición!'], encontra: ['¡En contra! ¡{n}, para allá no!', '¡Gol en contra! Que alguien abrace a {n}.'], goldoble: ['¡Golazo de fuego de {n}! ¡Se cae el potrero!', '¡Le quemó los guantes! ¡{n}, sos de otro planeta!'], golchilena: ['¡De chilena! ¡{n}, tomatela, terminalo acá!', '¡Golazo de chilena! ¡Que la cuelguen en un cuadro!'], oro: ['¡Gol de oro! El que la mete, gana.'],
    gano: ['¡Ganó {n}!', '¡Partidazo! Gana {n}.', '¡Se terminó! La gloria es de {n}.', '¡{n}, a dar la vuelta!']
  },
  /* importancia: 3 corta al que esté hablando · 2 espera su turno · 1 solo si hay silencio */
  PR: { salvados: 3, todos: 3, hallado: 2, dormido: 3, campana: 3, era: 3, noera: 3, nadie: 3, sinluz: 2, asado: 3, gol: 3, goldoble: 3, golchilena: 3, encontra: 3, gano: 3, gana: 3, campeon: 3, copa: 3, party_go: 2, party_va: 2, doble: 2, menu: 2, llega: 3, remate: 3, finish: 3, matchpoint: 2, apuren: 3, subita: 3, vuelta: 2, atodo: 2, oro: 3, fight: 3, corren: 3, voley_go: 3, calle_go: 3 },
  nombre(n) { const f = x => { x = x + ''; return x.charAt(0) + x.slice(1).toLowerCase(); }; return Array.isArray(n) ? n.map(f).reduce((a, b, i, L) => a + (i ? i === L.length - 1 ? ' y ' : ', ' : '') + b, '') : f(n || ''); },
  /* dice algo de una categoría. o: n y m, los nombres · p: probabilidad */
  di(k, o) {
    if (k === 'remate' && o && o.n) k = 'remate_v'; const L = this.LN[k]; if (!L || !this.on) return false; o = o || {}; const pr = this.PR[k] || 1, now = performance.now(); if (o.p !== undefined && Math.random() > o.p) return false; if (pr < 2 && now - this.last < 2600) return false; let G = L.filter(x => (o.n && o.n.length) || !x.includes('{n}')); if (!G.length) return false; if (G.length > 1) G = G.filter(x => x !== this.ult[k]); const s0 = G[Math.random() * G.length | 0]; let s = s0.replace('{n}', this.nombre(o.n)).replace('{m}', this.nombre(o.m)); if (Array.isArray(o.n) && o.n.length > 1) s = s.replace(/^¡Ganó /, '¡Ganaron ').replace(' Gana ', ' Ganan ');
    if (!Voz.habla('relator', s, pr) && pr < 2) return false; this.ult[k] = s0; this.last = now; this.tarjeta(RELATOR, s, pr); return true;
  },
  /* la tarjeta con la cara y lo que dice */
  tarjeta(F, s, pr) { this.q = { F, s, t: 0, d: Math.max(90, 40 + s.length * 3.4), pr: pr || 1 }; },
  cara(F) { const C = this.cs || (this.cs = {}); return C[F.id] || (C[F.id] = View.port(F)); },
  tick() { this.t++; if (this.q && ++this.q.t > this.q.d) this.q = null; },
  /* dónde va en cada juego, para no tapar el marcador: x, y de la esquina de abajo a la izquierda */
  PO: { pinas: [16, 640], volar: [16, 100], fondo: [16, 704], tiros: [16, 704], pelotas: [16, 704], verso: [16, 486, .86], traicion: [16, 596, .84], esconder: [16, 664, .84], fierros: [16, 470], voley: [16, 640], calle: [16, 540], party: [12, 74, .8] },
  draw(c, g, at) {
    const q = this.q; if (!q || !this.on) return; const [px, py, es] = at || this.PO[g] || [16, 704], x = 0, y = 0, e = Math.min(1, q.t / 9), o = Math.min(1, (q.d - q.t) / 10), k = Math.min(1 - Math.pow(1 - e, 3), o), S = 74; c.save(); c.translate(px, py); if (es) c.scale(es, es); c.globalAlpha = Math.max(0, o); c.translate(-(1 - k) * 260, 0); c.font = `700 24px ${TXT}`; const pal = q.s.split(' '), L = ['']; for (const w of pal) { const z = L[L.length - 1] + (L[L.length - 1] ? ' ' : '') + w; if (c.measureText(z).width > 330 && L.length < 3) L.push(w); else L[L.length - 1] = z; } const w = Math.max(...L.map(z => c.measureText(z).width)) + 34, h = Math.max(46, L.length * 26 + 18), bx = x + S + 12, by = y - S / 2 - h / 2;
    c.fillStyle = INK; c.beginPath(); c.roundRect(bx - 4, by - 4, w + 8, h + 8, 16); c.fill(); c.beginPath(); c.moveTo(bx - 14, y - S / 2); c.lineTo(bx + 4, y - S / 2 - 11); c.lineTo(bx + 4, y - S / 2 + 11); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(bx, by, w, h, 13); c.fill(); L.forEach((z, i) => txt(c, z, bx + 17, by + h / 2 + (i - (L.length - 1) / 2) * 26 + 1, 24, INK, { al: 'left', f: TXT, w: 700, st: 0 }));
    const b = q.t < q.d - 24 ? Math.abs(Math.sin(q.t * .32)) * 4 : 0; c.fillStyle = INK; c.beginPath(); c.roundRect(x - 4, y - S - 4 - b, S + 8, S + 8, 18); c.fill(); c.save(); c.beginPath(); c.roundRect(x, y - S - b, S, S, 14); c.clip(); c.drawImage(this.cara(q.F), x, y - S - b, S, S); c.restore(); if (q.F === RELATOR) { c.fillStyle = INK; c.beginPath(); c.roundRect(x + S - 21, y - 34 - b, 11, 34, 4); c.fill(); c.fillStyle = '#c9ced9'; c.beginPath(); c.arc(x + S - 15.5, y - 36 - b, 10, 0, TAU); c.fill(); c.fillStyle = '#8a90a0'; c.fillRect(x + S - 25, y - 37 - b, 19, 3); } c.restore();
  },
  /* una frase un ratito después, solo si se sigue en la misma partida */
  luego(F, k, ms) { const r = App.run; if (F) setTimeout(() => { if (App.run === r && App.mode !== 'demo') Voz.frase(F, k); }, ms); },
  /* lo que pasa en los juegos que no lo llaman desde su vista */
  oye(g, e, s, V) {
    if (g === 'voley' || g === 'calle') { if (e.k === 'over') { const W = s.p.filter(p => p.te === e.w && !p.ex); if (W.length) this.luego(V.F[W[Math.random() * W.length | 0].i], 'gana', 2600); } else if ((e.k === 'cole' || e.k === 'vremata') && e.i >= 0 && Math.random() < .12) Voz.frase((V.fs ? V.fs(s) : V.F)[e.i], 'pega'); return; }
    const F = V.F, nm = i => F[i] && F[i].name, team = w => s.p.filter(p => p.te === w).map(p => nm(s.p.indexOf(p))), gana = w => { const N = team(w); this.di('gana', { n: N, p: 1 }); const i = s.p.findIndex(p => p.te === w); this.luego(F[i], 'gana', 2300); }, sale = i => { if (Math.random() < .4) this.luego(F[i], 'sale', 1500); };
    switch (g + '.' + e.k) {
      case 'pinas.fight': this.di('fight'); break; case 'pinas.finish': this.di('finish'); break; case 'pinas.remate': this.di('remate'); break; case 'pinas.hit': if (e.n === 5) this.di('combo', { n: nm(e.a), p: .6 }); break; case 'pinas.out': this.di('fuera', { n: nm(e.i), p: .7 }); sale(e.i); break; case 'pinas.winpose': if (s.ph !== 'fatal' && e.i >= 0) gana(s.p[e.i].te); break; case 'pinas.taunt': case 'volar.taunt': if (F[e.i]) Voz.habla(F[e.i].id, F[e.i].phrase, 2); break;
      case 'volar.fight': this.di('j_volar', { p: .5 }); break; case 'volar.out': if (e.a >= 0 && e.a !== undefined && e.a !== e.i) this.di('saca', { n: nm(e.a), m: nm(e.i), p: .5 }); else this.di('fuera', { n: nm(e.i), p: .35 }); if (s.p[e.i] && s.p[e.i].out) sale(e.i); break; case 'volar.sudden': this.di('subita'); break; case 'volar.over': if (e.i >= 0) gana(e.i); break;
      case 'fondo.kgo': this.di('corren'); break; case 'fondo.klap': if (e.n === Fondo.LAPS - 1 && V.eyes.includes(e.i)) this.di('vuelta'); break; case 'fondo.kfin': if (e.n === 1) { this.di('llega', { n: nm(e.i) }); this.luego(F[e.i], 'gana', 2300); } break; case 'fondo.corte': this.di('apagon', { n: nm(e.i), p: .9 }); break;
      case 'tiros.fight': if (s.rd < 2) this.di('j_tiros'); break; case 'tiros.punto': { const n = team(e.i); this.di('ronda', { n: n.length > 1 ? n : n[0], p: .6 }); break; } case 'tiros.over': gana(e.i); break;
      case 'pelotas.kgo': this.di('j_pelotas'); break; case 'pelotas.pgol': this.di('goladentro', { n: nm(e.i), p: .22 }); break; case 'pelotas.pfuera': if (e.q > 1) this.di(e.q === 2 && Math.random() < .5 ? 'ultimos' : 'fuera', { n: nm(e.i), p: 1 }); sale(e.i); break; case 'pelotas.apuren': case 'fierros.apuren': case 'tiros.apuren': this.di('apuren'); break; case 'pelotas.over': case 'fierros.over': gana(e.w); break;
      case 'verso.vsubo': if (e.n >= Verso.TOPE) this.di('atodo', { n: nm(e.i) }); break; case 'verso.vabre': this.di(Verso.tipo(e.v) < 1 ? 'mentira' : 'tenia', { n: nm(e.i), p: .9 }); break; case 'verso.vpina': this.di('pina', { n: nm(e.i), p: .7 }); break; case 'verso.vzafa': this.di('zafo', { n: nm(e.i), p: .45 }); break; case 'verso.vfuera': sale(e.i); break; case 'verso.over': gana(s.p[e.i].te); break;
      case 'traicion.yarranca': this.di('j_traicion'); break; case 'traicion.yllama': this.di(e.b >= 0 ? 'dormido' : 'campana', { n: nm(e.b >= 0 ? e.b : e.i) }); break; case 'traicion.yecha': { const r = App.run, t = e.i < 0 ? 0 : s.p[e.i].te; setTimeout(() => { if (App.run === r) this.di(e.i < 0 ? 'nadie' : t ? 'era' : 'noera', { n: nm(e.i) }); }, e.i < 0 ? 300 : 2300); break; } case 'traicion.ysab': if (e.n < 3) this.di(e.n === 1 ? 'sinluz' : 'asado'); break; case 'traicion.over': gana(e.w); break;
      case 'esconder.erol': if (!s.rd) this.di('j_esconder'); break; case 'esconder.ehalla': this.di('hallado', { n: nm(e.i), m: nm(e.a), p: .75 }); break; case 'esconder.epifia': if (!V.yo(s) || e.i === V.me) this.di('pifiado', { n: nm(e.i), p: .12 }); break; case 'esconder.eapura': this.di('apuren'); break; case 'esconder.eronda': { const L = s.p.filter(p => !p.bu); if (L.length) this.di('salvados', { n: nm(L[Math.random() * L.length | 0].i) }); else this.di('todos'); break; } case 'esconder.over': gana(e.w); break;
      case 'fierros.kgo': this.di('j_fierros'); break; case 'fierros.fbaja': if (e.a >= 0 && e.a !== e.i) this.di('baja', { n: nm(e.a), m: nm(e.i), p: .7 }); else this.di('explota', { n: nm(e.i), m: nm(e.i), p: .6 }); if (e.u) sale(e.i); break;
    }
  }
};
window.Rel = Rel;
