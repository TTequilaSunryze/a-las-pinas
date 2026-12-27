/* ===== TUTTI FRUTTI: MOTOR (determinista) =====
   Sale una letra y cada uno llena su hoja. El que termina canta ¡BASTA! y a los demás les quedan cinco segundos. Después se votan
   las palabras de a una: si más de la mitad dice que no vale, no suma. Única 10, repetida 5, y 20 si nadie más puso una que valga.
   Lo que se escribe viaja letra por letra dentro de los botones: 3 bits de casillero, 6 de letra u orden y 1 que cambia siempre,
   así dos letras iguales seguidas no se confunden. Las palabras viven en el estado, igual en todas las PCs. */
const Tutti = (() => {
  const AB = ' ABCDEFGHIJKLMNÑOPQRSTUVWXYZÁÉÍÓÚÜ-\'.0123456789', LET = 'ABCDEFGHJLMNOPRSTV', LI = [2, 3, 5, 8], TI = [60, 90, 120], NC = [5, 7], JU = ['Clásico', 'Mezcla'], MAX = 20;
  const BORRA = 60, VALE = 59, NOVA = 58, LISTO = 57, BASTA = 56, GR = 300;
  /* categorías: nombre, y las palabras que sabe la compu */
  const CAT = [
    ['NOMBRE', 'ANA,AGUSTÍN,ALEJO,BRUNO,BELÉN,BAUTISTA,CAMILA,CARLOS,CLARA,DIEGO,DELFINA,DARÍO,ELENA,ESTEBAN,EMILIA,FEDERICO,FLORENCIA,FACUNDO,GONZALO,GUADALUPE,GERMÁN,HÉCTOR,HERNÁN,HELENA,JUAN,JULIETA,JOAQUÍN,LUCÍA,LAUTARO,LEANDRO,MARTÍN,MICAELA,MATEO,NICOLÁS,NATALIA,NORMA,OSCAR,OLIVIA,OMAR,PABLO,PAULA,PEDRO,RAMIRO,ROCÍO,RUBÉN,SOFÍA,SANTIAGO,SUSANA,TOMÁS,TAMARA,TOBÍAS,VALENTINA,VÍCTOR,VERÓNICA'],
    ['ANIMAL', 'ARAÑA,ÁGUILA,AVESTRUZ,BALLENA,BURRO,BÚHO,CABALLO,CARPINCHO,CEBRA,DELFÍN,DROMEDARIO,DINOSAURIO,ELEFANTE,ERIZO,ESCARABAJO,FOCA,FLAMENCO,FAISÁN,GATO,GALLINA,GORILA,HORMIGA,HIPOPÓTAMO,HÁMSTER,JIRAFA,JABALÍ,JAGUAR,LEÓN,LOBO,LLAMA,MONO,MOSCA,MULITA,NUTRIA,NARVAL,OSO,OVEJA,ORCA,PERRO,PATO,PULPO,RATÓN,RANA,RINOCERONTE,SAPO,SERPIENTE,SURUBÍ,TORTUGA,TIGRE,TUCÁN,VACA,VÍBORA,VICUÑA'],
    ['COMIDA', 'ALBÓNDIGAS,ALFAJOR,ARROZ,BIZCOCHUELO,BUDÍN,BONDIOLA,CHORIPÁN,CANELONES,CHURROS,DULCE DE LECHE,DONAS,EMPANADA,ENSALADA,ESTOFADO,FIDEOS,FLAN,FACTURAS,GUISO,GNOCCHI,GELATINA,HAMBURGUESA,HELADO,HUEVO FRITO,JAMÓN,JARDINERA,LOCRO,LASAÑA,LENTEJAS,MILANESA,MEDIALUNA,MATAMBRE,NUGGETS,NACHOS,OMELETTE,OSOBUCO,PIZZA,PASTEL DE PAPA,PROVOLETA,RAVIOLES,RISOTTO,REVUELTO,SORRENTINOS,SOPA,SALAME,TARTA,TALLARINES,TORTILLA,VACÍO,VITEL TONÉ,VERDURAS'],
    ['LUGAR', 'ARGENTINA,ALEMANIA,AVELLANEDA,BRASIL,BARILOCHE,BOLIVIA,CÓRDOBA,CHILE,CATAMARCA,DINAMARCA,DOLORES,ESPAÑA,ECUADOR,ESQUEL,FRANCIA,FORMOSA,FLORENCIA,GRECIA,GUALEGUAYCHÚ,GEORGIA,HURLINGHAM,HOLANDA,HONDURAS,JUJUY,JAPÓN,JUNÍN,LA PLATA,LONDRES,LUJÁN,MENDOZA,MÉXICO,MAR DEL PLATA,NEUQUÉN,NECOCHEA,NORUEGA,OLAVARRÍA,OBERÁ,PARAGUAY,PERÚ,POSADAS,ROSARIO,ROMA,RUSIA,SALTA,SANTA FE,SUECIA,TUCUMÁN,TANDIL,TURQUÍA,VENEZUELA,VIEDMA,VENECIA'],
    ['COSA', 'ALMOHADA,AUTO,ANTEOJOS,BOTELLA,BALDE,BICICLETA,CUCHARA,CELULAR,CAMPERA,DADO,DESTORNILLADOR,DIARIO,ESCOBA,ESPEJO,ENCHUFE,FÓSFORO,FLORERO,FRAZADA,GUITARRA,GORRO,GLOBO,HACHA,HELADERA,HOJA,JARRÓN,JABÓN,JERINGA,LÁPIZ,LÁMPARA,LLAVE,MESA,MOCHILA,MATE,NAIPE,NEUMÁTICO,NOTEBOOK,OLLA,OJOTA,ORGANIZADOR,PELOTA,PARAGUAS,PAVA,RELOJ,RADIO,RAQUETA,SILLA,SOMBRILLA,SARTÉN,TELE,TIJERA,TENEDOR,VASO,VENTILADOR,VELA'],
    ['TRABAJO', 'ABOGADO,ARQUITECTO,ALBAÑIL,BOMBERO,BIÓLOGO,BARRENDERO,CARPINTERO,COCINERO,CONTADOR,DENTISTA,DOCTORA,DISEÑADOR,ELECTRICISTA,ECONOMISTA,ENFERMERA,FOTÓGRAFO,FARMACÉUTICO,FLETERO,GASISTA,GUARDAVIDAS,GEÓLOGO,HERRERO,HELADERO,HISTORIADOR,JARDINERO,JUEZ,JOYERO,LOCUTOR,LECHERO,LADRILLERO,MÉDICO,MOZO,MECÁNICO,NOTARIO,NIÑERA,NUTRICIONISTA,ODONTÓLOGO,OBRERO,OPERADOR,PIZZAIOLO,PROGRAMADOR,PLOMERO,REMISERO,RECEPCIONISTA,RELOJERO,SODERO,SASTRE,SECRETARIA,TAXISTA,TORNERO,TRADUCTORA,VETERINARIO,VERDULERO,VIDRIERO'],
    ['FRUTA O VERDURA', 'ANANÁ,ACELGA,AJO,BANANA,BERENJENA,BATATA,CIRUELA,CEBOLLA,CALABAZA,DURAZNO,DÁTIL,DAMASCO,ESPINACA,ESPÁRRAGO,FRUTILLA,FRAMBUESA,GRANADA,GUAYABA,HIGO,HABAS,HINOJO,JENGIBRE,LIMÓN,LECHUGA,MANZANA,MORRÓN,MANDARINA,NARANJA,NUEZ,NABO,OLIVA,PERA,PAPA,POMELO,RÚCULA,REPOLLO,REMOLACHA,SANDÍA,SOJA,TOMATE,TORONJA,UVA,VAINILLA,VERDEO'],
    ['DEPORTE O JUEGO', 'AJEDREZ,ATLETISMO,ARQUERÍA,BÁSQUET,BOXEO,BOLITAS,CICLISMO,CHINCHÓN,CARTAS,DARDOS,DOMINÓ,DAMAS,ESGRIMA,ESCONDIDA,ESQUÍ,FÚTBOL,FRONTÓN,GOLF,GENERALA,GIMNASIA,HANDBALL,HOCKEY,JUDO,JABALINA,LUCHA,LOTERÍA,LUDO,MANCHA,METEGOL,MARATÓN,NATACIÓN,NAIPES,OLA,OCA,PÁDEL,PING PONG,PÓKER,RUGBY,REMO,RAYUELA,SURF,SKATE,SQUASH,TENIS,TRUCO,TEJO,VÓLEY,VELA,VEINTIUNO'],
    ['ALGO DE UN ASADO', 'ACHURAS,AMIGOS,ASADOR,BRASAS,BONDIOLA,BIFE,CARBÓN,CHIMICHURRI,CHORIZO,DISCUSIÓN,DAMAJUANA,ENTRAÑA,ENSALADA,ESTACA,FUEGO,FERNET,FALDA,GASEOSA,GRASA,GUITARREADA,HIELO,HUMO,HELADERITA,JUGO,JAMÓN,LEÑA,LLAMAS,LECHUGA,MORCILLA,MOLLEJAS,MOSCAS,NALGA,NARANJADA,OLOR A HUMO,OREJA DE CHANCHO,PAN,PARRILLA,PROVOLETA,RIÑÓN,REPOSERA,SAL GRUESA,SOBREMESA,SERVILLETA,TIRA DE ASADO,TABLA,TRUCO,VACÍO,VINO,VERDURITAS'],
    ['EXCUSA PARA NO IR', 'ANDO SIN PLATA,ALERGIA,BAUTISMO,BRONCA,CANSANCIO,CUMPLEAÑOS,COLA DE PAJA,DOLOR DE PANZA,DIETA,ESTOY EN PATAS,EXAMEN,FIEBRE,FALTA DE GANAS,GRIPE,GOTERA,HAMBRE,HAY PARO,JAQUECA,JUEGA BOCA,LLUVIA,LUMBAGO,ME DORMÍ,MÉDICO,MUDANZA,NO TENGO AUTO,NOVIA,NO SONÓ LA ALARMA,OLVIDO,OTRO PLAN,PEREZA,PARO DE TRENES,RESACA,RESFRÍO,SUEÑO,SUEGRA,SIN BATERÍA,TRABAJO,TRÁFICO,TÍA ENFERMA,VISITAS,VIAJE,VERGÜENZA'],
    ['MOTIVO DE PELEA', 'ASADO CRUDO,APODOS,BROMAS,BASURA,CELOS,CONTROL REMOTO,CUENTAS,DINERO,DEUDAS,EL AIRE,EGOÍSMO,FÚTBOL,FERNET CALIENTE,GOL EN CONTRA,GRITOS,HUMEDAD,HERENCIA,JODAS,JUGAR MAL,LADRIDOS,LAVAR LOS PLATOS,LLEGAR TARDE,MENTIRAS,MÚSICA FUERTE,NO PASAR LA PELOTA,NOTAS DE VOZ,OLOR A PATA,ORGULLO,PLATA,POLÍTICA,PENAL,RONQUIDOS,RUIDO,ROPA PRESTADA,SUEGRA,SPOILER,TRAMPA,TRUCO,TELE,VECINOS,VIDEOJUEGOS,VISTO'],
    ['EN LO DE LA ABUELA', 'ALMANAQUE VIEJO,ALFOMBRA,AZUCARERA,BATÓN,BISCUIT,BUDÍN,COSTURERO,CARAMELOS,CARPETITA,DEDAL,DENTADURA,ESTUFA,ENANITO DE JARDÍN,FLORERO,FOTOS,FLORES DE PLÁSTICO,GALLETITAS,GATO,GELATINA,HULE,HILO,HORNO,JARRÓN,JAULA,JABÓN DE TOCADOR,LATA DE GALLETITAS,LANA,LICOR,MECEDORA,MANTEL,MACETA,NAFTALINA,NACIMIENTO,OLLA,OVILLO,PATINES DE TELA,PASTILLERO,PERFUME,RADIO,ROSARIO,REPASADOR,SIFÓN,SOPERA,SANTITO,TEJIDO,TÉ,TELE CUADRADA,VAJILLA,VELADOR,VIRGENCITA'],
    ['MAL REGALO', 'ALMANAQUE,ANILLO TRUCHO,AZÚCAR,BALANZA,BOMBITA,BOLSA USADA,CALZONCILLO,CENICERO,CORBATA,DESODORANTE,DEPILADORA,ESCOBA,ESPONJA,ENEMA,FOTO MÍA,FUNDA,FLORES SECAS,GUÍA TELEFÓNICA,GORRA USADA,HERRADURA,HILO DENTAL,HIELO,JABÓN DE HOTEL,JERINGA,LADRILLO,LLAVERO,LATA DE ATÚN,MEDIAS,MULETA,MOÑO,NADA,NARIZ DE PAYASO,NAFTALINA,OJOTA SOLA,ORTIGA,PAÑUELOS,PLANCHA,PELUCA,RESFRÍO,ROLLO DE COCINA,REPASADOR,SOPAPA,SERVILLETAS,SOGA,TERMÓMETRO,TUPPER SIN TAPA,TORNILLO,VACUNA,VELA USADA,VASO DE PLÁSTICO'],
    ['ALGO QUE SE ROMPE', 'AMISTAD,AUTO,ASCENSOR,BICICLETA,BOTELLA,BOTÓN,COPA,CORAZÓN,CELULAR,DIENTE,DESPERTADOR,DADO,ESPEJO,ESTUFA,ENCHUFE,FLORERO,FOCO,FRASCO,GLOBO,GUITARRA,GRIFO,HUESO,HUEVO,HELADERA,JARRÓN,JARRA,JOYSTICK,LÁMPARA,LENTES,LLAVE,MUELA,MESA,MOTOR,NARIZ,NOVIAZGO,NUEZ,OJOTA,OLLA,OREJA,PLATO,PANTALLA,PIÑATA,RÉCORD,RELOJ,RUEDA,SILLA,SILENCIO,SARTÉN,TAZA,TECLADO,TOBILLO,VASO,VIDRIO,VENTANA']
  ].map(([n, w]) => ({ n, w: w.split(',') }));
  /* inventos de la compu, para que haya algo que votar en contra */
  const INV = ['ULANGO', 'IRIFLÚN', 'ACHURRETA', 'OPONCIO', 'UMBERQUE', 'ALOMPIO', 'ERENGUE', 'ITOTE'], INW = ['BILONGO', 'STRUPICIO', 'NCACHIFLE', 'MBROLLETE', 'RGUMILLO'];
  const TIL = { 'Á': 'A', 'É': 'E', 'Í': 'I', 'Ó': 'O', 'Ú': 'U', 'Ü': 'U' }, norm = w => { let r = ''; for (const c of w) { const k = TIL[c] || c; if (k !== ' ' && k !== '-' && k !== '.' && k !== '\'') r += k; } return r; }, igual = w => { const n = norm(w); return n.length > 4 && n[n.length - 1] === 'S' ? n.slice(0, -1) : n; };
  /* lo que escribe la gente, pasado a las letras que existen acá */
  const limpia = t => { let r = ''; for (const c of t.toUpperCase().normalize('NFC')) { const k = AB.includes(c) ? c : 'ÀÂÄÃ'.includes(c) ? 'A' : 'ÈÊË'.includes(c) ? 'E' : 'ÌÎÏ'.includes(c) ? 'I' : 'ÒÔÖÕ'.includes(c) ? 'O' : 'ÙÛ'.includes(c) ? 'U' : c === 'Ç' ? 'C' : ''; if (k && !(k === ' ' && (!r || r[r.length - 1] === ' ')) && r.length < MAX) r += k; } return r; };
  const DIC = CAT.map(c => new Set(c.w.map(igual))), va = (w, l) => { const n = norm(w); return n.length > 1 && n[0] === LET[l]; };
  const emit = (s, k, o) => s.ev.push(Object.assign({ k }, o)), rnd = (s, n) => { s.rg = (Math.imul(s.rg, 1664525) + 1013904223) | 0; return (s.rg >>> 9) % n; }, hz = (a, b) => ((Math.imul(Math.imul(a | 0, 73856093) ^ Math.imul((b | 0) + 7, 19349663), 1103515245) >>> 14) % 1000) / 1000;

  /* op: nr rondas · nc palabras por ronda · ti segundos · ju 0 clásico, 1 mezcla · sd semilla · hu quiénes son personas · tr práctica · dm demo */
  function make(F, te, rot, op) {
    op = op || {}; const n = F.length, s = { f: 0, t: 0, ph: 'intro', n, r: 0, nr: op.nr || 3, nc: op.nc || 5, ti: (op.ti || 90) * 60, ju: op.ju ? 1 : 0, hu: op.hu | 0, tr: op.tr ? 1 : 0, dm: op.dm ? 1 : 0, rg: (op.sd | 0) ^ 0x51d3a7b, sd: op.sd | 0, L: 0, us: 0, cs: [0, 1, 2, 3, 4], c: 0, bs: -1, bt: 0, de: 0, w: -1, p: [], ev: [] };
    for (let i = 0; i < n; i++) s.p.push({ i, te: te[i], sc: 0, un: 0, va: 0, w: [], ok: [], pt: [], no: 0, li: 0, pi: 0, g: 0 }); return s;
  }
  const clone = s => { const c = Object.assign({}, s); c.p = s.p.map(p => Object.assign({}, p, { w: p.w.slice(), ok: p.ok.slice(), pt: p.pt.slice() })); c.cs = s.cs.slice(); c.ev = []; return c; };
  const hash = s => { let h = 2166136261; const a = v => { h = Math.imul(h ^ (v | 0), 16777619); }; a(s.f); a(s.t); a(s.rg); a(s.r); a(s.L); a(s.c); a(s.bs); a(s.bt); a(s.w); for (let i = 0; i < s.ph.length; i++) a(s.ph.charCodeAt(i)); for (const k of s.cs) a(k); for (const p of s.p) { a(p.sc); a(p.no); a(p.li); a(p.un); for (const w of p.w) { a(w.length); for (let i = 0; i < w.length; i++) a(w.charCodeAt(i)); } for (const k of p.ok) a(k); } return h >>> 0; };

  /* ---------- rondas ---------- */
  function ronda(s) {
    s.r++; s.ph = 'letra'; s.t = 0; s.c = 0; s.bs = -1; s.bt = 0; if (s.us === (1 << LET.length) - 1) s.us = 0; do s.L = rnd(s, LET.length); while (s.us >> s.L & 1); s.us |= 1 << s.L;
    if (s.ju) { const A = [0, 1, 2, 3, 4, 5], Z = [6, 7, 8, 9, 10, 11, 12, 13], q = []; const saca = L => q.push(L.splice(rnd(s, L.length), 1)[0]); const k = s.nc > 5 ? 3 : 2; for (let i = 0; i < k; i++) saca(A); while (q.length < s.nc) saca(Z); s.cs = q; } else s.cs = s.nc > 5 ? [0, 1, 2, 3, 4, 5, 7] : [0, 1, 2, 3, 4];
    for (const p of s.p) { p.w = s.cs.map(() => ''); p.ok = s.cs.map(() => 0); p.pt = s.cs.map(() => 0); p.no = 0; p.li = 0; p.g = 0; } emit(s, 'uletra', { l: s.L, n: s.r });
  }
  const llena = (s, p) => p.w.length === s.nc && p.w.every(w => va(w, s.L)), quedan = s => s.bs >= 0 ? Math.max(0, GR - s.bt) : Math.max(0, s.ti - s.t);
  /* quiénes juzgan la palabra de i: las personas; si no hay otra persona, la compu */
  function juez(s, i) { const L = s.p.filter(p => p.i !== i), H = L.filter(p => s.hu >> p.i & 1); return H.length ? H : L; }
  const enJuego = s => s.p.filter(p => va(p.w[s.c], s.L)), tope = s => Math.min(1500, 600 + 150 * enJuego(s).length);
  const debe = (s, i) => enJuego(s).some(p => p.i !== i && juez(s, p.i).some(q => q.i === i)); // si a i le toca votar algo
  function abre(s) { s.ph = 'voto'; s.t = 0; for (const p of s.p) { p.no = 0; p.li = 0; } if (!enJuego(s).length) cuenta(s); else emit(s, 'uvoto', { c: s.c }); }
  function cuenta(s) {
    const c = s.c, V = []; for (const p of s.p) { if (!p.w[c]) { p.ok[c] = 0; continue; } if (!va(p.w[c], s.L)) { p.ok[c] = -1; continue; } const J = juez(s, p.i), k = J.filter(q => q.no >> p.i & 1).length; if (k * 2 > J.length) p.ok[c] = -2; else { p.ok[c] = 1; V.push(p); } }
    for (const p of V) { const q = V.length === 1 ? 20 : V.some(u => u !== p && igual(u.w[c]) === igual(p.w[c])) ? 5 : 10; p.pt[c] = q; p.g += q; p.sc += q; p.va++; if (q > 5) p.un++; }
    s.ph = 'resul'; s.t = 0; const u = V.length === 1 ? V[0].i : -1, m = s.p.find(p => p.ok[c] === -2); emit(s, 'ures', { c, u, m: m ? m.i : -1, n: V.length });
  }
  function orden(s) { return s.p.slice().sort((a, b) => b.sc - a.sc || b.un - a.un || b.va - a.va || a.i - b.i); }

  function step(s, I) {
    s.f++; s.t++; s.ev = [];
    /* órdenes de cada uno */
    for (const p of s.p) {
      const v = I[p.i] | 0; if (v === p.pi) continue; p.pi = v; const k = v >> 3 & 63, a = v & 7; if (!k) continue;
      if (s.ph === 'escribe' || s.ph === 'cierra') { if (k <= AB.length && a < s.nc) { if (p.w[a].length < MAX) p.w[a] += AB[k - 1]; } else if (k === BORRA && a < s.nc) p.w[a] = p.w[a].slice(0, -1); else if (k === BASTA && s.ph === 'escribe' && s.bs < 0 && llena(s, p)) { s.bs = p.i; s.bt = 0; emit(s, 'ubasta', { i: p.i }); } }
      else if (s.ph === 'voto') { if (k === NOVA && a < s.n && a !== p.i) p.no |= 1 << a; else if (k === VALE) p.no &= ~(1 << a); else if (k === LISTO && !p.li) { p.li = 1; emit(s, 'ulisto', { i: p.i }); } }
      else if (s.ph === 'tabla' && k === LISTO && !p.li) { p.li = 1; emit(s, 'ulisto', { i: p.i }); }
    }
    const H = s.hu ? s.p.filter(p => s.hu >> p.i & 1) : s.p;
    if (s.ph === 'intro') { if (s.t >= (s.dm ? 1 : 110)) ronda(s); }
    else if (s.ph === 'letra') { if (s.t >= 150) { s.ph = 'escribe'; s.t = 0; emit(s, 'uya', { l: s.L }); } }
    else if (s.ph === 'escribe') {
      if (s.bs >= 0) { s.bt++; if (s.bt % 60 === 0 && s.bt < GR) emit(s, 'utic', { n: (GR - s.bt) / 60 }); } else if (!s.tr && s.ti - s.t <= 600 && s.ti - s.t > 0 && (s.ti - s.t) % 60 === 0) emit(s, 'utic', { n: (s.ti - s.t) / 60 });
      if (s.bs >= 0 ? s.bt >= GR || s.p.every(p => llena(s, p)) && s.bt > 60 : !s.tr && s.t >= s.ti) { s.ph = 'cierra'; s.t = 0; emit(s, 'ucierra'); }
    }
    else if (s.ph === 'cierra') { if (s.t >= 50) { s.c = 0; abre(s); } }
    else if (s.ph === 'voto') { const V = s.p.filter(p => debe(s, p.i)), bo = V.some(p => !(s.hu >> p.i & 1)); if (s.t >= tope(s) || s.t > (bo ? 170 : 50) && V.every(p => p.li)) cuenta(s); }
    else if (s.ph === 'resul') { if (s.t >= (s.p.some(p => p.ok[s.c] === 1 || p.ok[s.c] === -2) ? 170 : 120)) { if (++s.c < s.nc) abre(s); else { s.c = s.nc - 1; s.ph = 'tabla'; s.t = 0; for (const p of s.p) p.li = 0; emit(s, 'utabla', { i: orden(s)[0].i }); } } }
    else if (s.ph === 'tabla') {
      if (s.t >= (s.dm ? 300 : 900) || s.t > 60 && H.every(p => p.li)) { const O = orden(s), emp = O.length > 1 && O[0].sc === O[1].sc; if (s.tr || s.r < s.nr) ronda(s); else if (emp && !s.de) { s.de = 1; s.nr++; emit(s, 'udesempate'); ronda(s); } else { s.w = O[0].te; s.ph = 'end'; s.t = 0; emit(s, 'over', { w: s.w }); } }
    } else if (s.ph === 'end' && s.t === 150) emit(s, 'match', { i: s.w });
    return s;
  }

  /* ---------- la lapicera: convierte lo que uno quiere tener escrito en órdenes, de a una por cuadro ---------- */
  const pluma = w => ({ w: w.slice(), tg: 0 }), orden1 = (P, k, a) => { P.tg ^= 1; return a | k << 3 | P.tg << 9; };
  function escribe(P, Q) { for (let c = 0; c < Q.length; c++) { const a = P.w[c] || '', b = Q[c] || ''; if (a === b) continue; if (b.startsWith(a)) { const h = b[a.length]; P.w[c] = a + h; return orden1(P, AB.indexOf(h) + 1, c); } P.w[c] = a.slice(0, -1); return orden1(P, BORRA, c); } return 0; }

  /* ---------- la compu ---------- sa: cuántas sabe · iv: cuánto tarda por letra · pi: cuánto piensa cada una · in: cuánto inventa */
  const LV = [{ sa: .62, iv: 15, pi: 640, in: .3 }, { sa: .8, iv: 11, pi: 450, in: .4 }, { sa: .94, iv: 7, pi: 260, in: .5 }];
  const raro = w => { const n = norm(w); return n.length < 3 || !/[AEIOU]/.test(n) || /(.)\1\1/.test(n) || /[^AEIOU]{5}/.test(n); };
  function ai(s, i, lv, Q) {
    const C = LV[lv === undefined ? 1 : lv], p = s.p[i]; Q = Q || {}; const h = (a, b) => hz(s.sd + s.r * 131 + a * 17, i * 7 + b), cad = 3 + (s.dm ? 0 : 1);
    if (s.ph === 'escribe' || s.ph === 'cierra') {
      if (Q.k !== s.r || !Q.P) { Q.k = s.r; const tg = Q.P ? Q.P.tg : 0; Q.P = pluma(p.w); Q.P.tg = tg; Q.b = 0; let t = 40; const z = s.dm ? .3 : 1; Q.q = s.cs.map((c, j) => { const W = CAT[c].w.filter(w => va(w, s.L)); let w = ''; if (W.length && h(j, 1) < C.sa) w = W[h(j, 2) * W.length | 0]; else if (h(j, 3) < C.in) { const l = LET[s.L]; w = 'AEIO'.includes(l) ? l + INW[h(j, 4) * INW.length | 0] : l + INV[h(j, 4) * INV.length | 0]; } t += C.pi * z * (.5 + h(j, 5)); const t0 = t; t += w.length * C.iv; return { w, t0 }; }); Q.t = t; }
      if (s.f % cad) return 0; const T = s.ph === 'cierra' ? 1e9 : s.t, v = s.ph === 'cierra' ? 0 : escribe(Q.P, Q.q.map((q, j) => T < q.t0 ? '' : q.w.slice(0, ((T - q.t0) / C.iv | 0) + 1))); if (v) return v;
      if (!s.tr && s.bs < 0 && s.ph === 'escribe' && s.t > Q.t + 130 && s.t % 60 < cad && llena(s, p)) return orden1(Q.P, BASTA, 0); return 0;
    }
    if (s.ph === 'voto') {
      const k = s.r * 16 + s.c; if (Q.v !== k) { Q.v = k; Q.no = -1; Q.li = 0; Q.P = Q.P || pluma([]); Q.vt = 45 + h(s.c, 6) * 100 | 0; Q.L = enJuego(s).filter(u => u.i !== i).filter(u => { if (DIC[s.cs[s.c]].has(igual(u.w[s.c]))) return false; const g = hz(s.sd + s.r * 31 + s.c * 7 + u.i, i * 3 + 11); return g < (raro(u.w[s.c]) ? .85 : s.hu >> u.i & 1 ? .07 : .75); }).map(u => u.i); }
      if (s.t < Q.vt || s.f % cad) return 0; if (Q.L.length) return orden1(Q.P, NOVA, Q.L.shift()); if (!Q.li) { Q.li = 1; return orden1(Q.P, LISTO, 0); } return 0;
    }
    if (s.ph === 'tabla') { if (Q.v !== -s.r) { Q.v = -s.r; Q.li = 0; Q.P = Q.P || pluma([]); } if (!Q.li && s.t > 200) { Q.li = 1; return orden1(Q.P, LISTO, 0); } } return 0;
  }
  return { make, step, clone, hash, ai, CAT, LET, LI, TI, NC, JU, AB, GR, MAX, BORRA, VALE, NOVA, LISTO, BASTA, va, igual, limpia, llena, quedan, juez, enJuego, debe, tope, orden, pluma, escribe, orden1 };
})();
