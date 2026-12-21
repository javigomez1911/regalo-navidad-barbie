// ============================================================================
//  config.js — TODO lo que puedes afinar vive aquí.
//  Cambia números/textos, guarda, haz commit + push y listo. No hay build.
// ============================================================================

export const CONFIG = {
  // ---------- Identidad y textos ----------
  name: 'Barbie',
  from: 'Ricardo',
  title: 'El Tocador de Barbie',
  tagline: 'Navidad 2026',

  // Dedicatoria (se escribe sola en el espejo). Cada elemento es una línea.
  dedication: [
    'Para Barbie,',
    'la luz de mi vida.',
    'Esta noche brillas tú.',
  ],

  // Carta final (se abre al terminar). Usa \n para saltos de línea.
  finalLetter:
    'Gracias, Barbie, por otro año más contigo. Gracias por hacerme los días tan felices.\n\n' +
    'Te amo mucho, mamaciti. Eres lo mejor que me ha pasado y le agradezco a Dios por haberme dado una mujer tan increíble como tú.\n\n' +
    'Feliz Navidad ♥\nRicardo',
  letterPhoto: 'assets/foto.webp', // foto que aparece en la carta ('' para quitarla)

  // Mensajes de los easter eggs
  eggs: {
    dedicationTaps: 7,
    dedicationText: 'Psst… Te amo más que a todo el maquillaje del mundo. ✦',
    bowText: 'Este moño lo até yo, para ti. 🎀',
    mirrorTaps: 5,
    mirrorText: 'Espejito, espejito… ¿quién es la más guapa? Tú. Siempre tú.',
    hubWheelTaps: 3,
    hubWheelText: 'No se vale hacer trampa, preciosa 😘',
    shakeText: '¡Feliz Navidad, Barbie! 🎄',
    tokenLongPress: 'Vale por un beso (canjeable en cualquier momento) 💋',
    typedWord: 'teamo',
    typedText: 'Yo también te amo ♥',
  },

  // ---------- Reglas globales ----------
  attemptsPerGame: 3,      // fichas ("oportunidades") por minijuego
  helpsPerGame: 1,         // ayudas por minijuego (una sola vez)
  countdownSeconds: 3,     // cuenta regresiva previa a cada intento

  // ---------- Balance de cada minijuego ----------
  games: {
    memory: {
      pairs: 12,            // pares (24 cartas) + 1 carta trampa
      timeSeconds: 150,     // tiempo total
      maxErrors: 0,         // errores permitidos (0 = sin límite de errores; solo cuenta el tiempo)
      shuffleEveryPairs: 6, // cada N pares, las cartas restantes se barajan
      trapPenaltySeconds: 3,// segundos que resta la carta trampa
      previewSeconds: 4,    // vistazo inicial a todas las cartas
      helpRevealSeconds: 2.5, // ayuda "Revelar": muestra todo (tiempo congelado)
      mismatchShowMs: 850,  // tiempo que se ven dos cartas distintas
    },
    rain: {
      goal: 22,             // productos correctos a atrapar
      lives: 7,             // vidas
      listSize: 3,          // productos en la lista de objetivos
      listChangeSeconds: 14, // la lista cambia cada N segundos
      spawnPerSecStart: 1.0,// caída de objetos por segundo al inicio…
      spawnPerSecEnd: 1.5,  // …y al final (sube con el progreso)
      fallSpeedStart: 135,  // px/s al inicio (en pantalla de referencia 390px de ancho)
      fallSpeedEnd: 205,    // px/s al final
      targetShare: 0.65,    // % de objetos que son de la lista
      brokenShare: 0.08,    // % de frascos rotos
      windStartAtProgress: 0.5, // el viento aparece al llegar a esta fracción de la meta
      windStrength: 35,     // px/s de desvío lateral (máx.)
      helpExtraLives: 1,    // ayuda: vidas extra
    },
    simon: {
      goal: 8,              // pasos seguidos para ganar
      stepMsStart: 780,     // ms por tono al inicio
      stepMsEnd: 460,       // ms por tono en el paso final
      similarFromStep: 6,   // desde este paso entran los tonos muy parecidos
      inputTimeoutMs: 9000, // tiempo máximo entre toques
      helpSlowFactor: 1.7,  // ayuda: repetir la secuencia más lenta
    },
    brand: {
      rounds: 8,            // marcas que se presentan
      needed: 6,            // aciertos necesarios para ganar (se permiten rounds-needed fallos)
      roundSeconds: 16,     // tiempo por marca (la imagen se va aclarando)
      startBlock: 26,       // tamaño inicial del pixel (más alto = más borroso)
      helpRemove: 2,        // ayuda 50/50: opciones incorrectas que se quitan
    },
    lips: {
      timeSeconds: 40,      // tiempo para pintar
      coverage: 0.88,       // % de labios que hay que cubrir
      maxSpill: 0.22,       // exceso permitido fuera del contorno (fracción del área del labio)
      brush: 13,            // radio del labial en px (en pantalla de 390 px)
    },
    puzzle: {
      size: 4,              // 4x4
      maxMoves: 360,        // límite de movimientos (cada ficha desplazada cuenta 1)
      timeSeconds: 360,     // tiempo máximo
      previewSeconds: 8,    // la imagen de referencia se ve solo este tiempo
      scrambleMoves: 30,    // movimientos de mezcla (siempre con solución garantizada)
      showNumbers: false,   // números en las fichas (false = más difícil)
      helpFreezeSeconds: 8, // ayuda: congela el tiempo y muestra la foto
    },
  },

  // ---------- Ruleta ----------
  wheel: {
    blankChancePercent: 15,   // probabilidad total de caer en "sin premio"
    spinSeconds: 7.2,         // duración del giro
    // Segmentos SIN premio (se reparten entre los premios). Puedes poner más o menos.
    blanks: [
      { text: 'Casi, Barbie', sub: 'Estuvo cerquita' },
      { text: 'La próxima será', sub: 'Ya casi, mi amor' },
      { text: 'Brillas igual', sub: 'Eso no se pierde' },
      { text: 'Un beso de consuelo', sub: 'Va de mi parte 💋' },
    ],
    // Premios (key = foto en assets/prizes/<key>.webp). weight = peso relativo entre premios.
    prizes: [
      { key: 'lipstick',    name: 'Labial',            weight: 12 },
      { key: 'gloss',       name: 'Gloss',             weight: 14 },
      { key: 'blush',       name: 'Rubor',             weight: 10 },
      { key: 'powder',      name: 'Polvo compacto',    weight: 9 },
      { key: 'foundation',  name: 'Base de maquillaje',weight: 6 },
      { key: 'mascara',     name: 'Rímel',             weight: 13 },
      { key: 'eyeliner',    name: 'Delineador',        weight: 13 },
      { key: 'palette',     name: 'Paleta de sombras', weight: 5 },
      { key: 'highlighter', name: 'Iluminador',        weight: 8 },
      { key: 'brushes',     name: 'Set de brochas',    weight: 6 },
    ],
  },

  // ---------- Catálogo de productos (fotos y nombres) ----------
  // Usados en memoria, lluvia, ruleta. Cambia `name` si quieres.
  products: {
    lipstick:    { name: 'Labial' },
    gloss:       { name: 'Gloss' },
    blush:       { name: 'Rubor' },
    powder:      { name: 'Polvo compacto' },
    foundation:  { name: 'Base' },
    concealer:   { name: 'Corrector' },
    mascara:     { name: 'Rímel' },
    eyeliner:    { name: 'Delineador' },
    palette:     { name: 'Paleta de sombras' },
    highlighter: { name: 'Iluminador' },
    brushes:     { name: 'Brochas' },
    spray:       { name: 'Spray fijador' },
    remover:     { name: 'Desmaquillante' },
  },

  // Estética de los labiales del Simón (tonos). Los últimos 2 son "casi iguales" a otros.
  simonTones: [
    { name: 'Cereza',  color: '#a3122f', note: 261.63 },
    { name: 'Nude',    color: '#c9906f', note: 329.63 },
    { name: 'Ciruela', color: '#5e1a3c', note: 392.0 },
    { name: 'Coral',   color: '#e0654f', note: 493.88 },
    { name: 'Rubí',    color: '#b31238', note: 293.66, similarTo: 0 },
    { name: 'Beige',   color: '#cc9a7b', note: 349.23, similarTo: 1 },
  ],

  music: { volume: 0.5, startMuted: false },
  sfxVolume: 0.8,
};
