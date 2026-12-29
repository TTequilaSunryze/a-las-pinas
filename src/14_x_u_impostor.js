/* ===== EL IMPOSTOR DE LA PALABRA: MOTOR (determinista) =====
   Todos ven la misma palabra menos uno, que tiene que disimular. Por turnos cada uno escribe una pista; después se discute y se vota.
   Si lo agarran, el impostor todavía puede adivinar la palabra. Lo escrito viaja letra por letra en los botones, igual que en Tutti Frutti. */
const Impostor = (() => {
  const T = Tutti, AB = T.AB, NR = [3, 5, 8], NP = [1, 2, 3], TI = [45, 90, 150], MAX = 18, BORRA = T.BORRA, VOTA = T.VALE, LISTO = T.LISTO, TT = 60 * 30, TA = 60 * 25, igual = T.igual;
  /* tema: [nombre, lo que diría un impostor sin saber nada, palabras con sus pistas para la compu] */
  const TEMA = [
    ['COMIDA', 'RICO,HAMBRE,CENA,FAMILIA,CASERO,PLATO,DOMINGO,CALIENTE,ANTOJO', 'ASADO:DOMINGO,PARRILLA,HUMO,CARBÓN,CHIMICHURRI|EMPANADA:REPULGUE,HORNO,DOCENA,CARNE,TUCUMÁN|MILANESA:FRITA,NAPOLITANA,PAN RALLADO,HUEVO,PURÉ|PIZZA:MUZZARELLA,PORCIÓN,FAINÁ,HORNO,CAJA|ALFAJOR:KIOSCO,TAPITAS,TRIPLE,RECREO,MAR DEL PLATA|MEDIALUNA:MANTECA,CAFÉ,PANADERÍA,GRASA,CURVA|LOCRO:MAÍZ,PATRIO,OLLA,INVIERNO,MAYO|CHORIPÁN:CANCHA,PAN,PARRILLA,MARIPOSA,COSTANERA|ÑOQUIS:VEINTINUEVE,PAPA,BILLETE,TENEDOR,SALSA|HELADO:VERANO,CUCURUCHO,CUARTO,FRÍO,PALITO|FLAN:TEMBLOR,CARAMELO,MIXTO,HUEVOS,POSTRE|PROVOLETA:QUESO,ORÉGANO,PARRILLA,ENTRADA,DERRETIDA'],
    ['BEBIDA', 'SED,FRÍA,VASO,JUNTADA,TRAGO,AMIGOS,BOTELLA,TARDE,COMPARTIR', 'MATE:BOMBILLA,YERBA,RONDA,TERMO,AMARGO|FERNET:COLA,CÓRDOBA,ESPUMA,HIELO,NEGRO|VINO:MENDOZA,CORCHO,TINTO,COPA,UVA|CAFÉ:OFICINA,TAZA,MAÑANA,CORTADO,DESPIERTA|CERVEZA:ESPUMA,PINTA,RUBIA,BAR,CEBADA|SODA:SIFÓN,BURBUJAS,VINO,CHORRO,SODERO|SIDRA:NAVIDAD,MANZANA,BRINDIS,CORCHO,DICIEMBRE|SUBMARINO:CHOCOLATE,LECHE,BARRITA,BARILOCHE,HUNDIR'],
    ['LUGAR', 'LEJOS,GENTE,VIAJE,FOTOS,VISITA,RUIDO,GRANDE,VACACIONES,CONOCIDO', 'BARILOCHE:NIEVE,CHOCOLATE,EGRESADOS,LAGO,ESQUÍ|MAR DEL PLATA:LOBOS,PLAYA,ALFAJOR,CASINO,ENERO|OBELISCO:FESTEJO,CORRIENTES,BLANCO,PUNTA,CENTRO|CATARATAS:AGUA,MISIONES,GARGANTA,PILOTO,SELVA|LA BOMBONERA:LATIDO,BOCA,CANCHA,AZUL,DOCE|ESCUELA:RECREO,GUARDAPOLVO,TIMBRE,PIZARRÓN,BANDERA|HOSPITAL:GUARDIA,CAMILLA,ESPERA,BLANCO,JERINGA|KIOSCO:GOLOSINAS,CAMBIO,ESQUINA,VENTANA,CARAMELOS|CANCHITA:PICADO,ARCO,PASTO,TURNO,PELOTA|CEMENTERIO:FLORES,SILENCIO,CRUZ,LÁPIDA,NOCHE|PELUQUERÍA:TIJERA,ESPEJO,REVISTAS,CORTE,CHISMES|AEROPUERTO:VALIJA,DEMORA,DESPEGUE,EZEIZA,ABRAZO|SUBTE:TÚNEL,MOLINETE,APRETADOS,ANDÉN,LÍNEA'],
    ['COSA DE LA CASA', 'USO,COCINA,VIEJO,ROTO,TODOS LOS DÍAS,ÚTIL,COMÚN,PRESTADO,GUARDADO', 'HELADERA:FRÍO,IMANES,PUERTA,SOBRAS,LUZ|CONTROL REMOTO:PILAS,SILLÓN,PERDIDO,TELE,PELEA|INODORO:TRONO,CADENA,BAÑO,TAPA,LECTURA|COLCHÓN:SIESTA,RESORTES,CAMA,DOS PLAZAS,DORMIR|VENTILADOR:VERANO,PALETAS,TECHO,GIRA,AIRE|ESPEJO:REFLEJO,SELFIE,SIETE AÑOS,BAÑO,CARA|ESCOBA:BRUJA,BARRER,PALITA,PALO,VISITAS|LLAVE:PUERTA,CERRADURA,COPIA,BOLSILLO,PERDIDA|PAVA:SILBA,MATE,HERVIR,HORNALLA,AGUA|DESPERTADOR:ALARMA,MAÑANA,CINCO MINUTOS,ODIO,RUIDO|OJOTA:VERANO,DEDO,PLAYA,CHANCLETAZO,GOMA|PARAGUAS:LLUVIA,OLVIDADO,VIENTO,VARILLAS,ABIERTO'],
    ['ANIMAL', 'PATAS,NATURALEZA,RUIDOSO,BICHO,PELUDO,CAMPO,RÁPIDO,TIERNO,PELIGROSO', 'CARPINCHO:NORDELTA,AGUA,TRANQUILO,ROEDOR,PASTO|PERRO:LADRIDO,CORREA,PLAZA,FIEL,HUESO|GATO:SIESTA,SIETE VIDAS,TECHO,BIGOTES,RATÓN|VACA:LECHE,CAMPO,ASADO,MUGIDO,MANCHAS|HORMIGA:FILA,AZÚCAR,TRABAJADORA,CHIQUITA,PICNIC|MOSQUITO:VERANO,ZUMBIDO,PICADURA,ESPIRAL,NOCHE|PINGÜINO:PATAGONIA,FRÍO,VINO,SMOKING,HUEVO|CABALLO:GAUCHO,CARRERA,HERRADURA,GALOPE,MONTURA|GALLO:MADRUGAR,CRESTA,KIKIRIKÍ,GALLINERO,VELETA|TIBURÓN:ALETA,DIENTES,PELÍCULA,MAR,SURFISTA|LLAMA:ESCUPE,JUJUY,LANA,MONTAÑA,PONCHO|PALOMA:PLAZA,MENSAJE,PAZ,MIGAS,ESTATUA'],
    ['TRABAJO', 'HORARIO,SUELDO,LUNES,UNIFORME,JEFE,CANSADO,ESTUDIO,CLIENTES,TEMPRANO', 'DENTISTA:MUELA,TORNO,MIEDO,ANESTESIA,BOCA|TAXISTA:RELOJ,CHARLA,AMARILLO,VIAJE,RADIO|MOZO:PROPINA,BANDEJA,CUENTA,MESA,MOÑO|PROGRAMADOR:TECLADO,CAFÉ,PANTALLA,ERROR,NOCHE|ARQUITECTO:PLANOS,MAQUETA,CASA,REGLA,OBRA|PIZZERO:HARINA,HORNO,MASA,PALA,REVOLEO|ÁRBITRO:SILBATO,TARJETA,INSULTOS,NEGRO,PENAL|BOMBERO:FUEGO,SIRENA,ESCALERA,MANGUERA,CASCO|POLÍTICO:PROMESA,DISCURSO,VOTO,TRAJE,CAMPAÑA|PSICÓLOGO:DIVÁN,MADRE,HORA,ESCUCHA,LLANTO|PLOMERO:CAÑO,GOTERA,LLAVE,SOPAPA,BAÑO|ECONOMISTA:DÓLAR,PRONÓSTICO,INFLACIÓN,GRÁFICO,NÚMEROS'],
    ['DEPORTE O JUEGO', 'GANAR,EQUIPO,TRANSPIRAR,PUNTOS,COMPETENCIA,PRACTICAR,TRAMPA,TARDE,REGLAS', 'FÚTBOL:PELOTA,ONCE,GOL,ARCO,DOMINGO|TRUCO:MENTIR,CARTAS,SEÑAS,ENVIDO,ANCHO|TENIS:RAQUETA,RED,SAQUE,POLVO,SILENCIO|POLO:CABALLO,TACO,PALERMO,HÁNDICAP,BOTAS|BOXEO:GUANTES,CAMPANA,NOCAUT,RINCÓN,VENDAS|METEGOL:MOLINETE,FICHA,BAR,VARILLA,MUÑECOS|ESCONDIDA:CONTAR,PIEDRA LIBRE,ÁRBOL,OJOS,SILENCIO|PENAL:ONCE METROS,ARQUERO,NERVIOS,PUNTO,TANDA|PADDLE:PARED,PALETA,VIDRIO,PAREJA,CODO|AJEDREZ:REY,TABLERO,PENSAR,JAQUE,RELOJ|BINGO:CARTÓN,LÍNEA,BOLILLA,ABUELA,NÚMEROS'],
    ['COSAS DE LA VIDA', 'SIEMPRE,FAMILIA,NERVIOS,ESPERAR,AMIGOS,PLATA,CONTAR,UNA VEZ,IMPORTANTE', 'NAVIDAD:PAN DULCE,REGALOS,CUÑADO,COHETES,DICIEMBRE|CASAMIENTO:ANILLO,ARROZ,CARNAVAL CARIOCA,VESTIDO,SUEGRA|MUDANZA:CAJAS,FLETE,AMIGOS,ESCALERA,COLCHÓN|RESACA:DOMINGO,AGUA,ARREPENTIMIENTO,CABEZA,OSCURIDAD|SIESTA:DOS DE LA TARDE,BABA,PERSIANA,PROVINCIA,SILENCIO|CORTE DE LUZ:VELA,HELADERA,VERANO,LINTERNA,ASCENSOR|FERIADO:PUENTE,DORMIR,CALENDARIO,RUTA,LUNES|CUMPLEAÑOS:TORTA,VELITAS,DESEO,GLOBOS,EDAD|SUEGRA:DOMINGO,CRÍTICA,VISITA,RECETA,YERNO|AGUINALDO:JUNIO,DEUDAS,DICIEMBRE,MEDIO,ESPERADO|COLECTIVO:SUBE,PARADA,CHOFER,TIMBRE,LLENO|MUNDIAL:COPA,CUATRO AÑOS,QATAR,TERCERA,CÁBALA|EX:STALKEAR,MENSAJE,TRES DE LA MAÑANA,BLOQUEADO,PASADO']
  ].map(([n, g, w]) => ({ n, g: g.split(','), w: w.split('|').map(q => { const [a, b] = q.split(':'); return { w: a, p: b.split(',') }; }) }));
  const PAL = []; TEMA.forEach((t, c) => t.w.forEach(q => PAL.push({ c, w: q.w, p: q.p })));
  const emit = (s, k, o) => s.ev.push(Object.assign({ k }, o)), rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; }, hz = (a, b) => { let h = Math.imul(a ^ 0x5bd1e995, 374761393) + Math.imul(b + 11, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

  /* op: nr rondas · np pistas por persona · ti segundos para discutir · ca si el impostor sabe el tema · sd semilla · hu quiénes son personas · dm demo */
  function make(F, te, rot, op) {
    op = op || {}; const n = F.length, s = { f: 0, t: 0, ph: 'intro', n, r: 0, nr: op.nr || 3, np: op.np || 2, ti: (op.ti || 90) * 60, ca: op.ca ? 1 : 0, hu: op.hu | 0, dm: op.dm ? 1 : 0, rg: (op.sd | 0) ^ 0x2c9d17b, sd: op.sd | 0, wd: 0, im: 0, us: [], co: [], od: [], tu: 0, cl: [], ag: 0, ac: 0, mx: -1, de: 0, w: -1, p: [], ev: [] };
    for (let i = 0; i < n; i++) s.p.push({ i, te: te[i], sc: 0, g: 0, w: [''], v: -1, li: 0, pi: 0, im: 0, ac: 0 }); return s;
  }
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => Object.assign({}, p, { w: p.w.slice() })); c.us = s.us.slice(); c.co = s.co.slice(); c.od = s.od.slice(); c.cl = s.cl.slice(); c.ev = []; return c; };
  const hash = s => { let h = 2166136261; const a = v => { h = Math.imul(h ^ (v | 0), 16777619); }, S = w => { a(w.length); for (let i = 0; i < w.length; i++) a(w.charCodeAt(i)); }; for (const v of [s.f, s.t, s.rg, s.r, s.wd, s.im, s.tu, s.ag, s.ac, s.w, s.cl.length]) a(v); S(s.ph); for (const c of s.cl) { a(c.i); S(c.w); } for (const p of s.p) { a(p.sc); a(p.v); a(p.li); S(p.w[0]); } return h >>> 0; };

  const pal = s => PAL[s.wd], tema = s => TEMA[pal(s).c], turno = s => s.ph === 'pista' ? s.od[s.tu % s.n] : -1, limite = s => s.ph === 'pista' ? TT : s.ph === 'voto' ? s.ti : s.ph === 'adivina' ? TA : 0, quedan = s => Math.max(0, limite(s) - s.t);
  /* una pista vale si dice algo, no es la palabra y nadie la usó */
  const vale = (s, w) => { const n = igual(w); return n.length > 1 && n !== igual(pal(s).w) && !s.cl.some(c => igual(c.w) === n); };
  function ronda(s) {
    s.r++; s.ph = 'palabra'; s.t = 0; s.cl = []; s.tu = 0; s.ag = s.ac = 0; s.mx = -1; if (s.us.length > PAL.length - 8) s.us = []; do s.wd = rnd(s, PAL.length); while (s.us.includes(s.wd)); s.us.push(s.wd);
    if (!s.co.length) { const L = s.p.map(p => p.i); while (L.length) s.co.push(L.splice(rnd(s, L.length), 1)[0]); if (s.co.length > 1 && s.co[0] === s.im && s.r > 1) s.co.push(s.co.shift()); } s.im = s.co.shift();
    const L = s.p.map(p => p.i); s.od = []; while (L.length) s.od.push(L.splice(rnd(s, L.length), 1)[0]); if (s.od[0] === s.im) { s.od.shift(); s.od.splice(1 + rnd(s, s.n - 1), 0, s.im); } // el impostor nunca abre la ronda
    for (const p of s.p) { p.w = ['']; p.v = -1; p.li = 0; p.g = 0; p.im = p.i === s.im ? 1 : 0; } emit(s, 'wpalabra', { n: s.r });
  }
  const abre = (s, ph) => { s.ph = ph; s.t = 0; for (const p of s.p) { p.li = 0; p.w = ['']; } };
  function pone(s, i, w) { s.cl.push({ i, w: w }); s.p[i].w = ['']; emit(s, 'wpista', { i, n: s.cl.length }); s.t = 0; if (++s.tu >= s.n * s.np) { abre(s, 'voto'); emit(s, 'wvoto'); } else emit(s, 'wturno', { i: turno(s) }); }
  const votos = s => { const V = s.p.map(() => 0); for (const p of s.p) if (p.v >= 0) V[p.v]++; return V; };
  function cuenta(s) { const V = votos(s), m = Math.max(...V), L = V.map((v, i) => i).filter(i => V[i] === m); s.mx = m && L.length === 1 ? L[0] : -1; s.ag = s.mx === s.im ? 1 : 0; s.ph = 'revela'; s.t = 0; emit(s, 'wcuenta', { i: s.mx }); }
  /* puntos: el que votó bien 10, y si entre todos lo agarran, 5 para cada uno. El impostor que zafa, 25; si lo agarran pero adivina, 15 */
  function puntos(s) { for (const p of s.p) { if (p.im) p.g = s.ag ? s.ac ? 15 : 0 : 25; else p.g = (p.v === s.im ? 10 : 0) + (s.ag && !s.ac ? 5 : 0); if (!p.im && p.v === s.im) p.ac++; p.sc += p.g; } }
  const orden = s => s.p.slice().sort((a, b) => b.sc - a.sc || b.ac - a.ac || a.i - b.i);
  function tabla(s) { puntos(s); abre(s, 'tabla'); emit(s, 'wtabla'); }

  function step(s, I) {
    s.f++; s.t++; s.ev = [];
    for (const p of s.p) {
      const v = I[p.i] | 0; if (v === p.pi) continue; p.pi = v; const k = v >> 3 & 63, a = v & 7; if (!k) continue; const esc = s.ph === 'pista' && turno(s) === p.i || s.ph === 'adivina' && p.im;
      if (esc) { if (k <= AB.length) { if (p.w[0].length < MAX) p.w[0] += AB[k - 1]; } else if (k === BORRA) p.w[0] = p.w[0].slice(0, -1); else if (k === LISTO && s.t > 5) { if (s.ph === 'pista') { if (vale(s, p.w[0])) pone(s, p.i, p.w[0].trim()); } else if (igual(p.w[0]).length > 1) adivina(s, p.w[0]); } }
      else if (s.ph === 'voto') { if (p.li) continue; if (k === VOTA && a < s.n && a !== p.i) { p.v = a; } else if (k === LISTO && p.v >= 0) { p.li = 1; emit(s, 'wlisto', { i: p.i }); } }
      else if ((s.ph === 'palabra' || s.ph === 'tabla') && k === LISTO && !p.li) { p.li = 1; emit(s, 'wlisto', { i: p.i }); }
    }
    const H = s.hu ? s.p.filter(p => s.hu >> p.i & 1) : s.p, todos = () => H.every(p => p.li), q = quedan(s); if (q > 0 && q <= 300 && q % 60 === 0 && (s.ph === 'pista' || s.ph === 'voto' || s.ph === 'adivina')) emit(s, 'wtic', { n: q / 60 });
    if (s.ph === 'intro') { if (s.t >= (s.dm ? 1 : 120)) ronda(s); }
    else if (s.ph === 'palabra') { if (s.t >= (s.dm ? 200 : 600) || s.t > 90 && todos()) { abre(s, 'pista'); emit(s, 'wturno', { i: turno(s) }); } }
    else if (s.ph === 'pista') { if (s.t >= TT) { const i = turno(s), w = s.p[i].w[0]; pone(s, i, vale(s, w) ? w.trim() : ''); } }
    else if (s.ph === 'voto') { if (s.t >= s.ti || s.t > 90 && s.p.every(p => p.li)) cuenta(s); }
    else if (s.ph === 'revela') { if (s.t === 200) emit(s, 'wera', { i: s.im, n: s.ag }); if (s.t >= 380) { if (s.ag) { abre(s, 'adivina'); emit(s, 'wadivina', { i: s.im }); } else tabla(s); } }
    else if (s.ph === 'adivina') { if (s.t >= TA) adivina(s, s.p[s.im].w[0]); }
    else if (s.ph === 'dijo') { if (s.t >= 210) tabla(s); }
    else if (s.ph === 'tabla') { if (s.t >= (s.dm ? 240 : 900) || s.t > 60 && todos()) { const O = orden(s), emp = O.filter(p => p.sc === O[0].sc && p.ac === O[0].ac); if (s.r < s.nr) ronda(s); else if (emp.length > 1 && !s.de) { s.de = 1; s.nr++; ronda(s); emit(s, 'wdesempate'); } else { if (emp.length > 1) emp[rnd(s, emp.length)].ac++; /* sigue el empate: a la suerte */ s.w = orden(s)[0].te; s.ph = 'end'; s.t = 0; emit(s, 'over', { w: s.w }); } } }
    else if (s.ph === 'end' && s.t === 150) emit(s, 'match', { i: s.w });
    return s;
  }
  function adivina(s, w) { s.ac = igual(w) === igual(pal(s).w) ? 1 : 0; s.p[s.im].w = [w.trim()]; s.ph = 'dijo'; s.t = 0; emit(s, s.ac ? 'wacierta' : 'werra', { i: s.im }); }

  /* ---------- la compu ---------- */
  const { pluma, escribe, orden1 } = T, LV = [{ co: .35, ad: .2, iv: 14 }, { co: .6, ad: .45, iv: 10 }, { co: .85, ad: .75, iv: 7 }];
  function ai(s, i, lv, Q) {
    const C = LV[lv === undefined ? 1 : lv], p = s.p[i]; Q = Q || {}; if (!Q.P) Q.P = pluma(p.w); const k = s.ph + s.r + '_' + s.tu, h = a => hz(s.sd + s.r * 131 + s.tu * 17 + a, i * 7), z = s.dm ? .4 : 1; if (Q.k !== k) { const tg = Q.P.tg; Q.k = k; Q.P = pluma(p.w); Q.P.tg = tg; Q.li = 0; Q.q = null; Q.t = (70 + h(1) * 160) * z | 0; } if (s.f % 4) return 0;
    if (s.ph === 'palabra' || s.ph === 'tabla') { if (!Q.li && s.t > Q.t + 60) { Q.li = 1; return orden1(Q.P, LISTO, 0); } return 0; }
    if (s.ph === 'pista' && turno(s) === i || s.ph === 'adivina' && p.im) {
      if (Q.q === null) { if (s.ph === 'adivina') { const S = TEMA[pal(s).c].w, U = s.cl.filter(c => c.i !== i).map(c => igual(c.w)), sc = S.map((q, j) => q.p.filter(x => U.includes(igual(x))).length + hz(s.sd + j, i) * .5), b = sc.indexOf(Math.max(...sc)); Q.q = h(3) < C.ad ? S[b].w : S[h(4) * S.length | 0].w; } else { let L = (p.im ? tema(s).g : pal(s).p).filter(w => vale(s, w)); if (!L.length) L = tema(s).g.filter(w => vale(s, w)); if (!L.length) L = ['NI IDEA', 'PASO', 'ESO MISMO'].filter(w => vale(s, w)); Q.q = L.length ? L[h(2) * L.length | 0] : 'EH ' + 'ABCDEFGH'[i] + (s.tu + 1); } }
      if (s.t < Q.t) return 0; const v = escribe(Q.P, [Q.q.slice(0, ((s.t - Q.t) / C.iv | 0) + 1)]); if (v) return v; if (s.t > Q.t + Q.q.length * C.iv + 40 && s.t % 40 < 4) return orden1(Q.P, LISTO, 0); return 0;
    }
    if (s.ph === 'voto') { if (Q.li || s.t < Q.t + (150 + h(5) * 260) * z) return 0; if (Q.q === null) { const P = pal(s).p.map(igual), sc = s.p.map(q => q.i === i ? -9 : (p.im ? 0 : s.cl.filter(c => c.i === q.i && !P.includes(igual(c.w))).length * C.co * 2) + h(20 + q.i)); Q.q = sc.indexOf(Math.max(...sc)); return orden1(Q.P, VOTA, Q.q); } Q.li = 1; return orden1(Q.P, LISTO, 0); } return 0;
  }
  return { make, step, clone, hash, ai, TEMA, PAL, NR, NP, TI, TT, TA, MAX, BORRA, VOTA, LISTO, pal, tema, turno, quedan, limite, vale, votos, orden, limpia: T.limpia };
})();
