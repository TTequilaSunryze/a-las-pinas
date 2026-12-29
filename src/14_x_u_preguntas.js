/* ===== AL PULSADOR: LAS PREGUNTAS =====
   Un renglón por pregunta: pregunta|la correcta|mal|mal|mal. Las opciones se mezclan solas al jugar. */
const Preguntas = (() => {
  const CAT = { F: 'FÚTBOL Y DEPORTES', C: 'PARA CHUPARSE LOS DEDOS', H: 'HISTORIA', G: 'EL MAPA', M: 'MÚSICA, CINE Y TELE', D: 'DE TODO UN POCO' };
  const T = {
    F: `¿En qué año salió Argentina campeón del mundo por primera vez?|1978|1986|1974|1982
¿A quién le ganó Argentina la final del Mundial 2022?|Francia|Croacia|Países Bajos|Marruecos
¿Quién era el técnico de la Selección en el Mundial 86?|Carlos Bilardo|César Menotti|Alfio Basile|Daniel Passarella
¿Quién era el técnico de la Selección en el Mundial 78?|César Menotti|Carlos Bilardo|Marcelo Bielsa|José Pekerman
¿A qué club le dicen "la Academia"?|Racing|Independiente|Lanús|Arsenal
¿A qué club le dicen "el Ciclón"?|San Lorenzo|Huracán|Platense|Banfield
¿A qué club le dicen "el Globo"?|Huracán|Tigre|Quilmes|Ferro
¿A qué club de La Plata le dicen "el Lobo"?|Gimnasia|Estudiantes|Villa San Carlos|Defensores de Cambaceres
¿A qué club le dicen "el Pincha"?|Estudiantes|Gimnasia|Quilmes|Banfield
¿De qué jugaba Ubaldo Fillol?|Arquero|Delantero|Marcador central|Enganche
¿Quién atajó los penales contra Italia en el Mundial 90?|Sergio Goycochea|Nery Pumpido|Luis Islas|Ubaldo Fillol
¿En qué club debutó Maradona en Primera?|Argentinos Juniors|Boca|Newell's|Estudiantes
¿En qué ciudad nació Messi?|Rosario|Santa Fe|Córdoba|Buenos Aires
¿Cuántos goles hizo Messi en la final de 2022, sin contar la definición?|Dos|Uno|Tres|Ninguno
¿En qué equipo de la NBA hizo toda su carrera Ginóbili?|San Antonio Spurs|Los Angeles Lakers|Chicago Bulls|Miami Heat
¿En qué Juegos Olímpicos ganó el oro la Generación Dorada?|Atenas 2004|Sídney 2000|Pekín 2008|Londres 2012
¿Cómo le dicen a la selección femenina de hockey?|Las Leonas|Las Panteras|Las Águilas|Las Lobas
¿Cómo le dicen a la selección de rugby?|Los Pumas|Los Cóndores|Los Teros|Los Toros
¿Qué torneo grande ganó Del Potro en 2009?|US Open|Roland Garros|Wimbledon|Abierto de Australia
¿Qué torneo grande ganó Gabriela Sabatini en 1990?|US Open|Roland Garros|Wimbledon|Abierto de Australia
¿Cuántos campeonatos de Fórmula 1 ganó Fangio?|Cinco|Tres|Cuatro|Siete
¿Quién hizo el gol en la final de la Copa América 2021?|Ángel Di María|Lionel Messi|Lautaro Martínez|Leandro Paredes
¿Cuál es el deporte nacional argentino, por ley?|El pato|El polo|El fútbol|El truco
¿Cuántos jugadores tiene un equipo de polo?|Cuatro|Tres|Cinco|Seis
¿A qué boxeador le decían "el Intocable"?|Nicolino Locche|Carlos Monzón|Ringo Bonavena|Víctor Galíndez
¿Cómo le dicen al tiro de espaldas entre las piernas que hizo famoso Vilas?|Gran Willy|Gran Guille|La Vilera|El Caño
¿A qué selección le hizo Maradona el gol con la mano?|Inglaterra|Bélgica|Alemania|Italia
¿Cuántos goles hizo Kempes en el Mundial 78?|Seis|Dos|Cuatro|Diez
¿En qué ciudad de Italia es casi un santo Maradona?|Nápoles|Roma|Milán|Turín
¿En qué país se jugó la final de la Copa América 2021?|Brasil|Argentina|Chile|Colombia`,
    C: `¿Qué día del mes se comen ñoquis?|El 29|El 1|El 15|El 25
¿De qué harina es la fainá?|Garbanzo|Maíz|Trigo|Arroz
¿Cuál de estos NO va en el chimichurri?|Canela|Ajo|Orégano|Vinagre
¿Qué provincia es la más famosa por el Malbec?|Mendoza|Corrientes|Chubut|Santa Fe
¿Con qué se hace el locro?|Maíz blanco|Arroz|Lentejas|Fideos
¿De qué es la chipa?|Almidón de mandioca|Harina de garbanzo|Papa|Avena
¿Qué lleva arriba la milanesa a la napolitana?|Salsa, jamón y queso|Dos huevos fritos|Roquefort y nuez|Cebolla y panceta
¿Qué lleva arriba un bife "a caballo"?|Huevos fritos|Panceta|Morrones|Queso
¿Cómo se llama el mate que se toma bien frío?|Tereré|Cimarrón|Cocido|Lavado
¿Cómo es el mate cimarrón?|Amargo|Dulce|Con leche|Con jugo
¿Qué es la molleja?|Una glándula|Un pedazo de hígado|Un riñón|Un embutido
¿Qué es el chinchulín?|Intestino|Pulmón|Riñón|Lengua
¿Qué trae un submarino?|Leche y una barra de chocolate|Café y crema|Té y limón|Dulce de leche y hielo
¿Cuál de estas es una factura?|Vigilante|Comisario|Sargento|Granadero
¿Qué es el postre vigilante?|Queso y dulce|Flan mixto|Budín de pan|Ensalada de frutas
¿Cuántas empanadas son una docena y media?|18|15|16|24
¿De qué es la humita?|Choclo|Zapallo|Papa|Lentejas
¿De qué provincia es típica la torta galesa?|Chubut|Salta|Misiones|San Juan
¿Qué fruta es la estrella del Alto Valle de Río Negro?|La manzana|La banana|El limón|La frutilla
¿Qué provincia es la reina del limón?|Tucumán|Mendoza|Santa Cruz|La Pampa
¿De qué provincia sale la mayor parte de la yerba mate?|Misiones|Córdoba|San Luis|Neuquén
¿Con qué se mezcla el fernet en cualquier previa argentina?|Cola|Tónica|Naranja|Agua
¿Qué tiene adentro un sorrentino clásico?|Jamón y queso|Carne picada|Verdura|Pescado
¿Cómo se llama la parte de la vaca con la que se hace el matambre arrollado?|Matambre|Vacío|Peceto|Lomo`,
    H: `¿Qué se festeja el 25 de mayo?|El primer gobierno patrio|La independencia|El Día de la Bandera|El cruce de los Andes
¿En qué ciudad se declaró la independencia?|Tucumán|Buenos Aires|Rosario|Córdoba
¿En qué año se declaró la independencia?|1816|1810|1812|1853
¿Quién creó la bandera argentina?|Manuel Belgrano|José de San Martín|Mariano Moreno|Domingo Sarmiento
¿A orillas de qué ciudad se izó por primera vez la bandera?|Rosario|Tucumán|Jujuy|Paraná
¿Qué cruzó San Martín con su ejército en 1817?|Los Andes|El río Uruguay|El Chaco|El océano Atlántico
¿En qué combate murió el sargento Cabral?|San Lorenzo|Maipú|Chacabuco|Ayacucho
¿A quién le dicen "el padre del aula"?|Sarmiento|Belgrano|Rivadavia|Mitre
¿En qué año volvió la democracia?|1983|1976|1989|1973
¿Quién asumió como presidente en diciembre de 1983?|Raúl Alfonsín|Carlos Menem|Fernando de la Rúa|Ítalo Luder
¿En qué año fue la guerra de Malvinas?|1982|1978|1985|1980
¿Quién escribió el Martín Fierro?|José Hernández|Jorge Luis Borges|Esteban Echeverría|Ricardo Güiraldes
¿Cuál era el apellido de Evita antes de casarse?|Duarte|Martínez|Moreau|Ibarguren
¿Quién escribió la letra del Himno?|Vicente López y Planes|Blas Parera|Mariano Moreno|José Hernández
¿Quién presidió la Primera Junta?|Cornelio Saavedra|Mariano Moreno|Manuel Belgrano|Juan José Castelli
¿Qué día es el Día de la Bandera?|20 de junio|25 de mayo|9 de julio|17 de agosto
¿Quién fue la primera mujer presidenta de la Argentina?|Isabel Perón|Cristina Kirchner|Eva Perón|Alicia Moreau
¿De qué país eran los que invadieron Buenos Aires en 1806?|Inglaterra|Francia|Portugal|Holanda
¿En qué año se inauguró el Obelisco?|1936|1910|1886|1955
¿Qué inventó el húngaro Biró, que vivía en la Argentina?|La birome|El colectivo|El sifón|La fotocopiadora
¿Por qué es famoso el doctor René Favaloro?|Por el bypass|Por la penicilina|Por la vacuna de la polio|Por los rayos X
¿Cuántos premios Nobel ganaron argentinos hasta 2020?|Cinco|Uno|Dos|Nueve
¿Qué logró Juan Vucetich?|Identificar gente por las huellas|Cruzar el Atlántico en globo|Fundar La Plata|Inventar el dulce de leche
¿Cuál fue la primera línea de subte de Buenos Aires?|La A|La B|La C|La D
¿De qué provincia era Güemes?|Salta|San Juan|Santa Fe|Mendoza
¿En qué país murió San Martín?|Francia|España|Perú|Chile
¿Qué provincia dejó vacía Belgrano en el famoso éxodo de 1812?|Jujuy|Salta|Tucumán|Catamarca
¿Qué se festeja el 9 de julio?|La independencia|La Revolución de Mayo|La Constitución|El Día del Trabajador`,
    G: `¿Cuántas provincias tiene la Argentina?|23|22|24|25
¿Cuál es la provincia más grande?|Buenos Aires|Santa Cruz|Chubut|Córdoba
¿Cuál de estas provincias es la más chica?|Tucumán|Misiones|Jujuy|San Juan
¿Cuál es la montaña más alta de América?|El Aconcagua|El Lanín|El Fitz Roy|El Tronador
¿En qué provincia está el Aconcagua?|Mendoza|San Juan|Neuquén|Salta
¿En qué provincia están las Cataratas del Iguazú?|Misiones|Corrientes|Formosa|Entre Ríos
¿En qué provincia está el glaciar Perito Moreno?|Santa Cruz|Chubut|Tierra del Fuego|Río Negro
¿Cuál es la capital de Chubut?|Rawson|Trelew|Puerto Madryn|Comodoro Rivadavia
¿Cuál es la capital de Entre Ríos?|Paraná|Concordia|Gualeguaychú|Colón
¿Cuál es la capital de Chaco?|Resistencia|Formosa|Posadas|Corrientes
¿Cuál es la capital de La Pampa?|Santa Rosa|General Pico|San Luis|Toay
¿Cuál es la capital de Río Negro?|Viedma|Bariloche|Cipolletti|General Roca
¿Cuál es la capital de Santa Cruz?|Río Gallegos|El Calafate|Caleta Olivia|Ushuaia
¿En qué provincia está el Cerro de los Siete Colores?|Jujuy|Salta|La Rioja|Catamarca
¿En qué provincia está el Valle de la Luna?|San Juan|Mendoza|San Luis|Salta
¿Adónde se va a ver ballenas?|Puerto Madryn|Mar del Plata|Pinamar|Rosario
¿De qué provincia sale el Tren a las Nubes?|Salta|Jujuy|Tucumán|Mendoza
¿Con cuántos países limita la Argentina?|Cinco|Cuatro|Seis|Siete
¿Con qué país tiene la frontera más larga?|Chile|Brasil|Bolivia|Paraguay
¿A qué provincia pertenece Bariloche?|Río Negro|Neuquén|Chubut|Santa Cruz
¿A qué provincia pertenece San Martín de los Andes?|Neuquén|Río Negro|Mendoza|Chubut
¿Cómo se llama el bicho que dicen que vive en el Nahuel Huapi?|Nahuelito|Patoruzito|Huapito|El Lobizón
¿En qué ciudad está el Monumento a la Bandera?|Rosario|Santa Fe|Buenos Aires|Tucumán
¿Dónde se hace la Fiesta de la Vendimia?|Mendoza|Salta|La Rioja|Neuquén
¿En qué provincia es el festival de Cosquín?|Córdoba|Santiago del Estero|Tucumán|Salta
¿Qué ciudad de Entre Ríos es famosa por su carnaval?|Gualeguaychú|Paraná|Villaguay|Diamante
¿A qué ciudad le dicen "la Feliz"?|Mar del Plata|Villa Gesell|Bariloche|Villa Carlos Paz
¿A qué ciudad le dicen "la Docta"?|Córdoba|La Plata|Rosario|Mendoza
¿A qué ciudad le dicen "la de las diagonales"?|La Plata|Rosario|Tandil|Bahía Blanca
¿En qué provincia está El Impenetrable?|Chaco|Misiones|Santa Fe|San Luis
¿En qué provincia están los Esteros del Iberá?|Corrientes|Entre Ríos|Formosa|Chaco
¿Cuál es la capital de Tierra del Fuego?|Ushuaia|Río Grande|Tolhuin|Río Gallegos
¿Qué río baña las costas de Rosario?|El Paraná|El Uruguay|El Salado|El Bermejo`,
    M: `¿De qué banda es "De música ligera"?|Soda Stereo|Virus|Los Enanitos Verdes|Sumo
¿De qué banda es "La balsa"?|Los Gatos|Almendra|Manal|Sui Generis
¿Cómo se llamaba el dúo de Charly García y Nito Mestre?|Sui Generis|Serú Girán|Pastoral|Vivencia
¿Quién cantaba en Los Redondos?|El Indio Solari|Skay Beilinson|Luca Prodan|Pappo
¿Quién cantaba en Sumo?|Luca Prodan|Andrés Calamaro|Miguel Abuelo|Federico Moura
¿Quién creó a Mafalda?|Quino|Fontanarrosa|Caloi|Maitena
¿Quién creó a Inodoro Pereyra?|Fontanarrosa|Quino|Caloi|Dante Quinterno
¿Cómo se llama el perro de Inodoro Pereyra?|Mendieta|Fatiga|Pampero|Firulais
¿Cómo se llama el caballo de Patoruzú?|Pampero|Mendieta|Rocinante|Relámpago
¿Qué película argentina ganó el Oscar en 2010?|El secreto de sus ojos|Relatos salvajes|Nueve reinas|El hijo de la novia
¿Cuál fue la primera película argentina en ganar un Oscar?|La historia oficial|Camila|Esperando la carroza|El secreto de sus ojos
¿Quién acompaña a Gastón Pauls en "Nueve reinas"?|Ricardo Darín|Guillermo Francella|Diego Peretti|Pablo Echarri
¿Qué comida odia Mafalda?|La sopa|El puré|Los fideos|El pescado
¿A quién le decían "el Zorzal Criollo"?|Carlos Gardel|Julio Sosa|Roberto Goyeneche|Aníbal Troilo
¿A qué cantante tucumana le decían "la Negra"?|Mercedes Sosa|Tita Merello|Soledad|Gilda
¿Quién escribió la canción de Manuelita, la tortuga?|María Elena Walsh|Pipo Pescador|Hugo Midón|Violeta Parra
¿En qué ciudad vivía Manuelita, la tortuga?|Pehuajó|Chivilcoy|Tandil|Junín
¿Quién compuso "Libertango"?|Astor Piazzolla|Carlos Gardel|Osvaldo Pugliese|Mariano Mores
¿Qué instrumento tocaba Piazzolla?|El bandoneón|El piano|El violín|La guitarra
¿Cómo le decían al cantante Rodrigo?|El Potro|El Puma|La Mona|El Chaqueño
¿Quién cantaba "No me arrepiento de este amor"?|Gilda|Lía Crucet|Gladys la Bomba|Karina
¿Cuántos eran Los Simuladores?|Cuatro|Tres|Cinco|Seis
¿Cuál es el apellido de la familia de "Casados con hijos"?|Argento|Benvenuto|Campanelli|Sosa
¿Cómo se llama el perro de "Casados con hijos"?|Fatiga|Mendieta|Coco|Pancho
¿Cómo se llama la abuela de "Esperando la carroza"?|Mamá Cora|Doña Petrona|Mamá Elvira|Doña Tota
¿Qué cae del cielo al principio de "El Eternauta"?|Una nevada mortal|Lluvia ácida|Meteoritos|Cenizas de un volcán
¿Quién escribió "El Aleph"?|Jorge Luis Borges|Julio Cortázar|Ernesto Sabato|Adolfo Bioy Casares
¿Quién escribió "Rayuela"?|Julio Cortázar|Jorge Luis Borges|Manuel Puig|Osvaldo Soriano
¿De qué provincia es el cuarteto?|Córdoba|Santa Fe|Tucumán|Mendoza
¿De qué banda es "Matador"?|Los Fabulosos Cadillacs|Los Auténticos Decadentes|Los Pericos|Bersuit
¿Quién canta "Mariposa Tecknicolor"?|Fito Páez|Charly García|Gustavo Cerati|Luis Alberto Spinetta
¿Quién dirigió "Relatos salvajes"?|Damián Szifron|Juan José Campanella|Lucrecia Martel|Adolfo Aristarain`,
    D: `¿Cuál es la carta más alta del truco?|El ancho de espadas|El ancho de bastos|El siete de oros|El tres de copas
En el truco, ¿qué carta sigue después de los dos anchos bravos?|El siete de espadas|El siete de oros|Un tres|El ancho de copas
¿Cuántas cartas recibe cada uno en el truco?|Tres|Cinco|Cuatro|Siete
¿Cuánta plata es "una luca"?|Mil pesos|Cien pesos|Diez mil pesos|Un millón
¿Cuánta plata es "un palo"?|Un millón|Mil pesos|Cien mil pesos|Diez pesos
¿Cuánta plata es "una gamba"?|Cien pesos|Diez pesos|Mil pesos|Un millón
¿Qué es un bondi?|Un colectivo|Un amigo|Un perro|Un baile
¿Qué es un canillita?|Un vendedor de diarios|Un plomero|Un jugador flaco|Un caño chico
En la quiniela, ¿qué número es "la niña bonita"?|El 15|El 22|El 33|El 48
En la quiniela, ¿qué es el 22?|El loco|El borracho|La desgracia|El perro
En la quiniela, ¿qué es el 48?|El muerto que habla|La niña bonita|El casamiento|La sangre
¿Cuál es la flor nacional?|El ceibo|El jacarandá|La rosa|El girasol
¿Cuál es el ave nacional?|El hornero|El cóndor|El tero|El tucán
¿De qué color es la línea D del subte porteño?|Verde|Roja|Azul|Violeta
¿A qué número se llama a los bomberos?|100|107|144|113
¿Qué día se festeja el Día del Amigo?|20 de julio|14 de febrero|21 de septiembre|1 de mayo
¿Cuál es el prefijo telefónico de la Argentina?|+54|+55|+34|+56
Según la leyenda, ¿quién se convierte en lobizón?|El séptimo hijo varón|El primer hijo|El que no toma mate|El hijo único
¿De qué provincia es el Gauchito Gil?|Corrientes|Misiones|San Juan|Salta
¿De qué color son las cintas del Gauchito Gil?|Rojas|Celestes|Verdes|Amarillas
¿En qué provincia está el santuario de la Difunta Correa?|San Juan|La Rioja|Catamarca|San Luis
¿Cómo está el mate cuando ya no tiene gusto?|Lavado|Cimarrón|Tapado|Quemado
¿Qué es "hacer una vaquita"?|Juntar plata entre todos|Dormir la siesta|Hacer un asado|Faltar al trabajo
¿Qué quiere decir "estar al horno"?|Estar en problemas|Tener calor|Estar cocinando|Estar enamorado
¿Cuántos rayos tiene el sol de la bandera?|32|16|24|12
¿Por qué se llama así el bombo legüero?|Se escucha a una legua|Pesa una legua|Lo inventó un tal Legüero|Se toca caminando
¿En qué mes es el Día de la Primavera en la Argentina?|Septiembre|Octubre|Marzo|Noviembre
¿Cuál es el animal más grande del mundo?|La ballena azul|El elefante africano|El tiburón ballena|La jirafa
¿Cuántos jugadores hay en un equipo de fútbol 5?|Cinco|Cuatro|Seis|Siete
¿Qué avenida porteña es famosa por ser una de las más anchas del mundo?|9 de Julio|Corrientes|Rivadavia|Libertador
¿Cuánto suma el envido con siete y seis de la misma flor?|33|13|32|27`
  };
  const L = []; for (const c in T) for (const r of T[c].split('\n')) { const q = r.split('|'); L.push({ c, q: q[0], o: q.slice(1) }); }
  /* ¿quién de los pibes…? se vota entre los que juegan. Sin mala leche */
  const PIBES = ['llega tarde hasta a su propio cumpleaños', 'se queda dormido primero en la juntada', 'pide "la última" y se queda dos horas más', 'dice "estoy llegando" y todavía se está bañando', 'sobrevive más tiempo en una isla desierta', 'se pierde aunque le den el mapa', 'llora con una película y dice que es alergia', 'quema el agua del mate', 'se gasta el sueldo en una semana', 'gana la lotería y no le cuenta a nadie', 'gana la lotería y lo cuenta en cinco minutos', 'se hace amigo del mozo', 'discute con el GPS', 'se come la última empanada sin preguntar', 'lleva hielo y dice que ya cumplió', 'termina cantando arriba de la mesa', 'se olvida la billetera justo hoy', 'contesta los mensajes tres días después', 'manda audios de cinco minutos', 'se compra algo que no usa nunca', 'sería el mejor presidente', 'sería el peor presidente', 'se anima a hablarle a un famoso', 'ganaría un reality', 'es el primero que echan de un reality', 'se ríe en el peor momento', 'tiene la excusa más creativa', 'arma el grupo para salir y después no va', 'se despierta con la casa hecha un caos y no se acuerda', 'cuenta siempre la misma anécdota', 'hace trampa en el truco', 'se toma en serio un partidito entre amigos', 'adopta todos los perros de la cuadra', 'se quedaría con el control remoto toda la noche', 'cocina mejor', 'pide delivery aunque tenga la heladera llena', 'sabe un dato inútil sobre cualquier cosa', 'se subiría a un escenario sin que lo llamen', 'mira el celular mientras le hablás', 'se va sin saludar', 'tarda una hora en despedirse', 'le habla a las plantas', 'arregla algo y le sobran tornillos', 'va a terminar viviendo en otro país', 'viene a la juntada con ropa de entrecasa', 'le pone nombre al auto'];
  /* lo que escribe la gente: texto limpio, corto y con cuatro opciones distintas */
  const QM = 110, OM = 34, tx = (s, m) => typeof s === 'string' ? s.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, m) : '';
  const limpia = x => { if (!x || !Array.isArray(x.o)) return null; const q = tx(x.q, QM), o = x.o.slice(0, 4).map(s => tx(s, OM)); return q.length > 3 && o.length === 4 && o.every(Boolean) && new Set(o.map(s => s.toLowerCase())).size === 4 ? { q, o } : null; };
  return { CAT, L, PIBES, QM, OM, limpia };
})();
