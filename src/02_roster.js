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
for (const F of ROSTER) { F.look = Object.assign({}, LOOK0, F.look); F.mark = ''; }
const byId = id => ROSTER.find(f => f.id === id) || null;
