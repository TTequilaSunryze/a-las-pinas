/* ===== LUCHADORES =====
   Cada persona es SOLO DATOS. Para sumar un amigo se agrega una ficha a ROSTER.
   kit: 0 equilibrado · 1 tanque · 2 veloz · 3 tirador · 4 técnico
   car: su auto preferido en A FONDO (0 Fitito · 1 3CV · 2 Torino · 3 Falcon TC · 4 Rastrojero · 5 Tacho)
   fin: 0 = remate "A la luna" · 1 = le cae encima el objeto "heavy" */
const KIT_ES = [
  { n: 'Equilibrado', d: 'Tira, sube y gira. Sirve para todo.' },
  { n: 'Tanque', d: 'Lento y duro. Si te agarra, fuiste.' },
  { n: 'Veloz', d: 'Combos largos y teletransporte.' },
  { n: 'Tirador', d: 'Te llena de cosas desde lejos.' },
  { n: 'Técnico', d: 'Lo que tira, vuelve. Y patea de lejos.' }
];
const LOOK0 = { skin: '#f6c39c', face: 'ovalada', hair: 'corto', hairC: '#3d2618', beard: 'nada', brow: 'normales', nose: 'normal', glasses: 'nada', hat: 'nada', hatC: '#e5352b', body: 'normal', height: 'medio', top: 'remera', topC: '#e5352b', topC2: '#f5f5f2', bottom: 'jean', bottomC: '#2f4a78', shoesC: '#f5f5f2', gloves: 'nada', glovesC: '#e5352b' };
const ROSTER = [
  {
    id: 'gasti', car: 4, name: 'GASTI', job: 'Arquitecto', kit: 1, fin: 1, color: '#3aa0e8', phrase: 'Esto no lo firmo.', item: 'plano', heavy: 'edificio',
    moves: { sN: 'Terremoto', sF: 'Demolición', sD: 'Los cimientos', sB: 'Plomada', su: '¡OBRA EN CONSTRUCCIÓN!' }, fatal: 'Fin de obra',
    look: { skin: '#f3bd95', face: 'ovalada', hair: 'corto', hairC: '#35231a', brow: 'gruesas', body: 'atleta', height: 'alto', top: 'remangada', topC: '#f5f5f2', topC2: '#3aa0e8', bottom: 'short', bottomC: '#1c2a52', cord: '#7be03a', shoesC: '#d9a25a', tat: 1, extra: 'lapiz' }
  },
  {
    id: 'gus', car: 1, name: 'GUS', job: 'Programador', kit: 3, fin: 1, color: '#c23a55', phrase: 'En mi máquina anda.', item: 'bug', heavy: 'servidor',
    moves: { sN: 'Tirar un bug', sF: 'Pull request', sD: 'Breakpoint', sB: 'Rollback', su: '¡DEPLOY UN VIERNES!' }, fatal: 'Se cayó el servidor',
    look: { skin: '#f5c7a4', face: 'ovalada', hair: 'copete', hairC: '#2c1c16', beard: 'barbacorta', brow: 'gruesas', glasses: 'aviador', body: 'normal', height: 'alto', top: 'buzo', topC: '#8a1f33', topC2: '#6e1628', bottom: 'jean', bottomC: '#9fc0dc', shoesC: '#f5f5f2' }
  },
  {
    id: 'lucho', car: 0, name: 'LUCHO', job: 'Programador y pizzero', kit: 2, fin: 1, color: '#ef8a22', phrase: 'Sale con fritas y sin bugs.', item: 'teclado', heavy: 'pizzagigante',
    moves: { sN: 'Copiar y pegar', sF: 'Delivery', sD: 'Dar vuelta la masa', sB: 'Alt + Tab', su: '¡FULL STACK!' }, fatal: 'Grande de muzza',
    look: { skin: '#fbd9c3', face: 'larga', hair: 'mechas', hairC: '#8a5f3a', brow: 'normales', body: 'flaco', height: 'alto', top: 'camperacap', topC: '#4a4e57', topC2: '#1d2f63', bottom: 'jean', bottomC: '#2a3045', shoesC: '#ef8a22' }
  },
  {
    id: 'mauro', car: 5, name: 'MAURO', job: 'Economista', kit: 0, fin: 0, color: '#3fbf6a', phrase: 'Esto lo paga la inflación.', item: 'billete', heavy: 'cajafuerte',
    moves: { sN: 'Billetazo', sF: 'Ajuste', sD: 'Suba del dólar', sB: 'Bicicleta financiera', su: '¡DEFAULT!' }, fatal: 'Se fue a las nubes',
    look: { skin: '#f0b88f', face: 'ovalada', hair: 'crop', hairC: '#17141a', brow: 'gruesas', body: 'normal', height: 'medio', top: 'campera', topC: '#7fb0dc', topC2: '#1b1a22', denim: 1, bottom: 'jean', bottomC: '#a9cbe6', rip: 1, shoesC: '#1b1a22', extra: 'cadena' }
  },
  {
    id: 'rodri', car: 2, name: 'RODRI', job: 'Pizzaiolo y DT', kit: 4, fin: 1, color: '#f2b01e', phrase: '¡Mamma mia, volvé a marcar!', item: 'pizzaentera', item2: 'pelota', heavy: 'pelotagigante',
    moves: { sN: 'Muzza que vuelve', sF: 'Chilena', sD: 'Cabezazo', sB: 'Cambio de frente', su: '¡TIKI-TAKA!' }, fatal: 'Pelota parada',
    look: { skin: '#efb78c', face: 'ovalada', hair: 'tenido', hairC: '#1b1518', dye: ['#e2c27c', '#b9b6b4'], beard: 'chivita', brow: 'gruesas', body: 'normal', height: 'medio', top: 'remangada', topC: '#f5f5f2', topC2: '#1c2f5e', stripes: 1, bottom: 'pantalon', bottomC: '#c9ad80', shoesC: '#1b1a22', manga: 1, extra: 'silbato' }
  },
  {
    id: 'axel', car: 3, name: 'AXEL', job: 'Cantante y tecladista', kit: 3, fin: 1, color: '#8e55e6', phrase: '¡Arriba las palmas!', item: 'nota', heavy: 'parlante',
    moves: { sN: 'Nota al aire', sF: 'Te saco a bailar', sD: 'Pausa', sB: 'Rebobinar', su: '¡QUE SUENE LA CUMBIA!' }, fatal: 'Se cayó el parlante',
    pod: ['Suelta una nota que va saltando. Hasta 3 a la vez.', 'Te engancha de lejos y te trae a bailar.', 'Rebobina: vuelve a donde estaba hace un segundo.', 'Deja una trampa que pone en pausa al que la pisa.', 'Un parlante en llamas avanza y explota.'],
    look: { skin: '#eab58c', face: 'ovalada', hair: 'corto', hairC: '#6a4227', beard: 'barbacorta', brow: 'normales', glasses: 'chorros', hat: 'piluso', hatC: '#2d2c37', body: 'atleta', height: 'alto', top: 'cuero', topC: '#eab58c', topC2: '#f5f5f2', gold: 1, bottom: 'short', bottomC: '#25242d', shoesC: '#5b5f6b', extra: 'keytar' }
  },
  {
    id: 'facundo', car: 1, name: 'FACU', job: 'De vacaciones', kit: 0, fin: 1, color: '#18b0ac', phrase: '¿Quién trajo el protector?', item: 'playera', heavy: 'lancha',
    moves: { sN: 'Pelota de playa', sF: 'Moto de agua', sD: 'La ola', sB: 'Sombrilla', su: '¡TEMPORADA ALTA!' }, fatal: 'Llegó la lancha',
    pod: ['Tira una pelota de playa que cruza la cancha.', 'Embiste de frente.', 'Sube pegando. Sirve para volver.', 'Abre la sombrilla: si te pegan en ese momento, lo devolvés más fuerte.', 'Llueven lanchas.'],
    look: { skin: '#8f5d3f', face: 'ovalada', hair: 'corto', hairC: '#17110f', beard: 'barba', brow: 'gruesas', glasses: 'redondossol', hat: 'piluso', hatC: '#f1efe9', body: 'normal', height: 'alto', top: 'estampada', topC: '#efe4cc', topC2: '#7a4f28', bottom: 'short', bottomC: '#f7f6f2', shoesC: '#f7f6f2', socks: '#ffffff', extra: 'reloj' }
  }
];
/* ===== FAMOSOS =====
   Personajes inspirados en figuras argentinas, en caricatura. Los usa la compu en los lugares libres, y también los puede elegir cualquiera.
   look.num: número en la camiseta · fem: pestañas y labios · tie: corbata · raya: traje a rayas finitas */
const FAMOSOS = [
  {
    id: 'lio', car: 0, name: 'LIO', job: 'El mejor del mundo', kit: 2, fin: 1, color: '#6cb8ea', phrase: '¿Qué mirás, bobo?', item: 'pelota', heavy: '@copa',
    moves: { sN: 'Zurdazo', sF: 'Gambeta larga', sD: 'De rabona', sB: 'Pared', su: '¡AL ÁNGULO!' }, fatal: 'Campeón del mundo',
    look: { skin: '#f3c39c', hair: 'corto', hairC: '#6b4426', beard: 'barbacorta', body: 'atleta', height: 'bajo', top: 'futbol', topC: '#ffffff', topC2: '#7cc4ee', bottom: 'short', bottomC: '#1b1d2a', shoesC: '#ffd23a', socks: '#ffffff', num: '10' }
  },
  {
    id: 'diego', car: 2, name: 'DIEGO', job: 'El Diez', kit: 4, fin: 1, color: '#2f56b8', phrase: 'La pelota no se mancha.', item: 'pelota', heavy: '@copa',
    moves: { sN: 'Tiro libre', sF: 'Barrilete cósmico', sD: 'La mano', sB: 'Rabona', su: '¡EL GOL DEL SIGLO!' }, fatal: 'Vuelta olímpica',
    look: { skin: '#d9a077', face: 'redonda', hair: 'rulos', hairC: '#17110f', brow: 'gruesas', body: 'atleta', height: 'bajo', top: 'futbol', topC: '#2f56b8', topC2: '#223f92', bottom: 'short', bottomC: '#17181f', shoesC: '#14121c', socks: '#2f56b8', num: '10', gold: 1 }
  },
  {
    id: 'susana', car: 5, name: 'SUSANA', job: 'La diva de los teléfonos', kit: 3, fin: 1, color: '#e83a9a', phrase: '¿Hola? ¡Hola, Susana!', item: 'telefono', heavy: '@telefono',
    moves: { sN: 'Telefonazo', sF: 'Llamado sorpresa', sD: 'Puro glamour', sB: 'Corte comercial', su: '¡MEGASHOW!' }, fatal: 'Número equivocado',
    look: { skin: '#f7cda6', hair: 'melena', hairC: '#f2cf6a', brow: 'finas', nose: 'chica', body: 'flaco', height: 'medio', top: 'vestido', topC: '#e83a9a', topC2: '#ffd23a', bottom: 'pollera', bottomC: '#e83a9a', shoesC: '#ffd23a', extra: 'aros', fem: 1 }
  },
  {
    id: 'mirtha', car: 1, name: 'MIRTHA', job: 'La señora de los almuerzos', kit: 4, fin: 1, color: '#f08fb4', phrase: 'Como te ven, te tratan.', item: 'plato', heavy: '@plato',
    moves: { sN: 'Platazo', sF: 'Pregunta incómoda', sD: 'Sobremesa', sB: 'Etiqueta', su: '¡ALMUERZO COMPLETO!' }, fatal: 'Levanten la mesa',
    look: { skin: '#f9d9c0', hair: 'batido', hairC: '#f4e3b0', brow: 'finas', nose: 'chica', body: 'flaco', height: 'bajo', top: 'campera', topC: '#f4a8c0', topC2: '#ffffff', bottom: 'pollera', bottomC: '#f4a8c0', shoesC: '#ffffff', extra: 'perlas', fem: 1 }
  },
  {
    id: 'guille', car: 4, name: 'GUILLE', job: 'Capocómico', kit: 0, fin: 1, color: '#e0a02e', phrase: '¡A comerla!', item: 'empanada', heavy: '@claqueta',
    moves: { sN: 'Empanadazo', sF: 'Hincha fanático', sD: 'Remate del chiste', sB: 'Carcajada', su: '¡RISAS GRABADAS!' }, fatal: 'Se cae el telón',
    look: { skin: '#f0bd96', face: 'larga', hair: 'corto', hairC: '#4a3a30', beard: 'bigote', brow: 'gruesas', nose: 'grande', body: 'normal', height: 'medio', top: 'campera', topC: '#2b3350', topC2: '#ffffff', tie: '#c2203a', bottom: 'pantalon', bottomC: '#2b3350', shoesC: '#17181f' }
  },
  {
    id: 'ricardo', car: 3, name: 'RICARDO', job: 'Actor de película', kit: 1, fin: 1, color: '#5a7fa8', phrase: 'Esta escena la hago yo.', item: 'libro', heavy: '@claqueta',
    moves: { sN: 'Guionazo', sF: 'Toma dos', sD: 'Primer plano', sB: 'Corten', su: '¡Y EL PREMIO ES PARA…!' }, fatal: 'Créditos finales',
    look: { skin: '#f0c09a', hair: 'copete', hairC: '#a5a6aa', beard: 'barbacorta', brow: 'normales', body: 'normal', height: 'medio', top: 'campera', topC: '#23242c', topC2: '#9fb6c8', bottom: 'jean', bottomC: '#33486a', shoesC: '#5a3a22' }
  },
  {
    id: 'manu', car: 4, name: 'MANU', job: 'Basquetbolista', kit: 1, fin: 1, color: '#7ac8b0', phrase: '¡Esta va de tres!', item: 'basquet', heavy: '@basquet',
    moves: { sN: 'Triple', sF: 'Paso europeo', sD: 'Volcada', sB: 'Tapón', su: '¡MEDALLA DE ORO!' }, fatal: 'Sobre la bocina',
    look: { skin: '#efb88e', face: 'larga', hair: 'entradas', hairC: '#2a1c16', beard: 'sombra', brow: 'gruesas', nose: 'grande', body: 'atleta', height: 'alto', top: 'musculosa', topC: '#f5f5f2', topC2: '#6cb8ea', bottom: 'short', bottomC: '#f5f5f2', shoesC: '#6cb8ea', num: '5' }
  },
  {
    id: 'charly', car: 1, name: 'CHARLY', job: 'Rockero', kit: 3, fin: 1, color: '#c2352b', phrase: 'Si sale mal, es rock.', item: 'nota', heavy: 'parlante',
    moves: { sN: 'Nota falsa', sF: 'Salto a la pileta', sD: 'Silencio', sB: 'Otra vez', su: '¡BIS, BIS, BIS!' }, fatal: 'Fin del recital',
    look: { skin: '#f3cfae', face: 'larga', hair: 'largo', hairC: '#4a3222', beard: 'bicolor', brow: 'finas', glasses: 'redondos', body: 'flaco', height: 'alto', top: 'campera', topC: '#17181f', topC2: '#e5352b', bottom: 'pantalon', bottomC: '#17181f', shoesC: '#ffffff' }
  },
  {
    id: 'marcelo', car: 3, name: 'MARCELO', job: 'Conductor', kit: 1, fin: 1, color: '#7a5fe0', phrase: '¡Buenas noches, América!', item: 'microfono', heavy: '@microfono',
    moves: { sN: 'Microfonazo', sF: 'Previa eterna', sD: 'Puntaje: uno', sB: 'Vamos al corte', su: '¡QUE ENTREN TODOS!' }, fatal: 'Quedaste eliminado',
    look: { skin: '#e8b088', face: 'cuadrada', hair: 'jopo', hairC: '#241812', brow: 'gruesas', body: 'normal', height: 'alto', top: 'campera', topC: '#1f2b55', topC2: '#ffffff', tie: '#7a5fe0', bottom: 'pantalon', bottomC: '#1f2b55', shoesC: '#17181f' }
  },
  {
    id: 'gaby', car: 0, name: 'GABY', job: 'Tenista', kit: 2, fin: 1, color: '#8fd06a', phrase: '¡Punto para mí!', item: 'tenis', heavy: '@tenis',
    moves: { sN: 'Saque', sF: 'Subida a la red', sD: 'Globo', sB: 'Revés', su: '¡GAME, SET Y MATCH!' }, fatal: 'Partido liquidado',
    look: { skin: '#d9a077', hair: 'colita', hairC: '#17110f', hat: 'vincha', hatC: '#ffffff', body: 'atleta', height: 'alto', top: 'musculosa', topC: '#ffffff', topC2: '#6cb8ea', bottom: 'pollera', bottomC: '#ffffff', shoesC: '#ffffff', fem: 1 }
  },
  {
    id: 'chiqui', car: 5, name: 'CHIQUI', job: 'El capo de la AFA', kit: 1, fin: 1, color: '#7b8bb8', phrase: 'Acá el fixture lo armo yo.', item: 'tarjeta', heavy: '@copa',
    moves: { sN: 'Roja directa', sF: 'Charla en el despacho', sD: 'Ascenso directo', sB: 'Se reprograma', su: '¡TORNEO DE CIEN EQUIPOS!' }, fatal: 'Quedaste libre en la fecha',
    look: { skin: '#e9b48b', face: 'redonda', hair: 'corto', hairC: '#1c1512', brow: 'gruesas', beard: 'sombra', glasses: 'sol', hat: 'funyi', hatC: '#2a2e40', body: 'grandote', height: 'bajo', top: 'campera', topC: '#2a2e40', topC2: '#ffffff', raya: '#6f7898', tie: '#6cb8ea', bottom: 'pantalon', bottomC: '#2a2e40', shoesC: '#14121c', extra: 'clavel' }
  }
];
/* los que atajan en A LOS CAÑOS */
const ARQUEROS = [
  { id: 'dibu', car: 0, name: 'DIBU', job: 'Arquero', kit: 1, fin: 1, color: '#3fd07a', phrase: 'Mirá que te como.', item: 'pelota', heavy: '@copa', moves: { sN: 'Saque largo', sF: 'Salida', sD: 'Volada', sB: 'Bailecito', su: '¡PENAL ATAJADO!' }, fatal: 'Arco en cero', look: { skin: '#f0bd96', face: 'larga', hair: 'rapado', hairC: '#5a3a22', beard: 'barbacorta', body: 'atleta', height: 'alto', top: 'camisa', topC: '#3fd07a', topC2: '#1f8a4c', bottom: 'short', bottomC: '#1f8a4c', shoesC: '#ffffff', socks: '#3fd07a', gloves: 'arquero', glovesC: '#ffd23a' } },
  { id: 'goyco', car: 3, name: 'GOYCO', job: 'Arquero', kit: 1, fin: 1, color: '#ff9a3c', phrase: 'Los penales son lo mío.', item: 'pelota', heavy: '@copa', moves: { sN: 'Saque largo', sF: 'Salida', sD: 'Volada', sB: 'Descuelgue', su: '¡PENAL ATAJADO!' }, fatal: 'Arco en cero', look: { skin: '#eebb92', face: 'cuadrada', hair: 'mechas', hairC: '#7a5230', body: 'atleta', height: 'alto', top: 'camisa', topC: '#ff9a3c', topC2: '#7a3fd0', bottom: 'short', bottomC: '#17181f', shoesC: '#17181f', socks: '#ff9a3c', gloves: 'arquero', glovesC: '#ffffff' } }
];
const TODOS = ROSTER.concat(FAMOSOS, ARQUEROS); // en este orden salen para elegir: primero los amigos
for (const F of TODOS) { F.look = Object.assign({}, LOOK0, F.look); F.mark = F.look.num || ''; }
const byId = id => TODOS.find(f => f.id === id) || null, famosos = () => FAMOSOS.map(f => f.id);
