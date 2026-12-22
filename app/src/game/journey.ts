import estancia from './estancia.json'
import type { Spot } from './content'

/** left, top, width in % of the art (top and height in % of its height). */
export type Box = { left: number; top: number; width: number; height?: number }

// Layered areas use the box as a tap target. Older stages also need a pile overlay.
export type Piece = { obra: string; pile?: string; box: Box }

export type Obra = {
  id: string
  name: string
  /** For sentences: "va a construir la casita". */
  the: string
  emoji: string
  /** One label per habit the bar needs (the bar may need 3 or 4). */
  steps: string[]
  piece: Piece
  /** What Paucho says when it is finished. */
  done: string
}

export type Area = {
  id: string
  name: string
  /** Art of the area (before any obra, or finished when its obras are `cut`). */
  base: string
  /** Height / width of the art. */
  aspect: number
  /** Independent sprites in paint order, with the stages in which each is visible. */
  scene?: (typeof estancia)[number]
  /**
   * The art in layers: a cloudless sky (`skyHeight` % of the art), clouds crossing it, the
   * scene for each number of obras built (no sky, no trees), the trees on top.
   */
  layers?: {
    sky: string
    skyHeight: number
    stages: string[]
    clouds: { image: string; top: number; width: number; seconds: number }[]
    trees: { image: string; box: Box }[]
  }
  /** Colours above and below the art when the screen is taller than it. */
  skyTop: string
  ground: string
  /** Fraction of the art's height where Home's habit cards begin. */
  cardsAt: number
  /** Fraction of the art's height kept in view when it is shown cropped (Áreas cards). */
  focusY: number
  obras: Obra[]
  /** Where Paucho and the dog stand (x % of width; y, h % of height). */
  hero: Spot
  dog: Spot
  /** Paucho's own thing to do here while he isn't building, and where (Área 1: cebar mate). */
  act?: { kind: 'mate'; spot: Spot } | { kind: 'pose'; image: string; aspect: number; spot: Spot }
  /** Little things that move (see AreaLife). */
  life?: 'cocina' | 'laguna' | 'estacion'
  /** Paucho's line when the area opens. */
  intro: string
}

// Preserve obra IDs and order for existing saves, voice conditions and the trip.
function restoration(area: number, obra: number, sprite: string): Piece {
  const [x, y, w, h] = estancia[area].hit[obra]
  return {
    obra: 'estancia/' + sprite,
    box: { left: x / 1024 * 100, top: y / 1536 * 100, width: w / 1024 * 100, height: h / 1536 * 100 },
  }
}

export const AREAS: Area[] = [
  {
    id: 'rancho',
    name: 'El rancho de Paucho',
    base: 'estancia/llegada1',
    scene: estancia[0],
    aspect: 1.5,
    skyTop: '#419ffc',
    ground: '#baa266',
    cardsAt: 0.69,
    focusY: 0.4,
    hero: { x: 55, y: 64.5, h: 21 },
    dog: { x: 39, y: 65, h: 8 },
    intro: 'Acá tomaba mate con mi abuelo. ¿Me ayudás a levantar el rancho de nuevo?',
    obras: [
      {
        id: 'casa',
        name: 'La casa',
        the: 'la casa',
        emoji: '🏠',
        steps: ['Paredes', 'Techo', 'Galería', 'Puerta'],
        piece: restoration(0, 0, 'a1_casa1'),
        done: '¡Volvimos a casa! Hasta la mecedora del abuelo quedó como antes.',
      },
      {
        id: 'fogon',
        name: 'El fogón',
        the: 'el fogón',
        emoji: '🔥',
        steps: ['Piedras', 'Leña', 'Parrilla', 'Pava'],
        piece: restoration(0, 1, 'a1_fogon1'),
        done: 'El abuelo cebaba el primer mate. Hoy te lo cebo yo.',
      },
      {
        id: 'aljibe',
        name: 'La hamaca',
        the: 'la hamaca',
        emoji: '🌳',
        steps: ['Tabla', 'Lija', 'Sogas', 'Nudos'],
        piece: restoration(0, 2, 'a1_hamaca1'),
        done: '¡Mirá la hamaca que me hizo el abuelo! Todavía están mis marcas en el árbol.',
      },
    ],
  },
  {
    id: 'galpon',
    name: 'El taller del abuelo',
    base: 'estancia/llegada2',
    scene: estancia[1],
    aspect: 1.5,
    skyTop: '#419ffc',
    ground: '#83bb32',
    cardsAt: 0.69,
    focusY: 0.4,
    hero: { x: 46, y: 64.5, h: 21 },
    dog: { x: 30, y: 65, h: 8 },
    intro: '¡Mirá quién se esconde en ese cajón! ¿Le hacemos una cucha?',
    obras: [
      {
        id: 'cucha',
        name: 'La cucha',
        the: 'la cucha',
        emoji: '🐶',
        steps: ['Tablas', 'Techo', 'Mantita', 'Plato'],
        piece: restoration(1, 0, 'a2_cucha1'),
        done: '¡Ya se animó a salir! Parece que le gustó su casita.',
      },
      {
        id: 'galpon',
        name: 'El taller',
        the: 'el taller',
        emoji: '🔨',
        steps: ['Paredes', 'Techo', 'Portones', 'Herramientas'],
        piece: restoration(1, 1, 'a2_taller1'),
        done: '¿Ves ese martillito? El abuelo me lo hizo para que trabajáramos juntos.',
      },
      {
        id: 'gallinero',
        name: 'La camioneta',
        the: 'la camioneta',
        emoji: '🛻',
        steps: ['Ruedas', 'Motor', 'Pintura', 'Faros'],
        piece: restoration(1, 2, 'a2_camioneta1'),
        done: '¡Arrancó la camioneta del abuelo! Y ya tengo copiloto.',
      },
    ],
  },
  {
    id: 'corrales',
    name: 'El hogar de Lucero',
    base: 'estancia/llegada3',
    scene: estancia[2],
    aspect: 1.5,
    skyTop: '#419ffc',
    ground: '#94bd2b',
    cardsAt: 0.69,
    focusY: 0.4,
    hero: { x: 67, y: 64.5, h: 21 },
    dog: { x: 8, y: 65.8, h: 7 },
    intro: 'Lucero me trajo de vuelta del sur. Ahora nos toca cuidarlo. ¿Le hacemos un establo?',
    obras: [
      {
        id: 'corral',
        name: 'El establo',
        the: 'el establo',
        emoji: '🐴',
        steps: ['Postes', 'Techo', 'Puerta', 'Heno'],
        piece: restoration(2, 0, 'a3_establo1'),
        done: 'Ahora Lucero tiene dónde descansar después de tanto andar.',
      },
      {
        id: 'molino',
        name: 'El molino y el bebedero',
        the: 'el molino con bebedero',
        emoji: '💧',
        steps: ['Torre', 'Aspas', 'Caños', 'Bebedero'],
        piece: restoration(2, 1, 'a3_molino1'),
        done: '¡Mirá cómo corre el agua! Ya podés tomar cuando quieras, Lucero.',
      },
      {
        id: 'bebedero',
        name: 'El potrero',
        the: 'el potrero',
        emoji: '🍎',
        steps: ['Desmalezar', 'Postes', 'Tranquera', 'Manzano'],
        piece: restoration(2, 2, 'a3_tranquera'),
        done: '¡Qué lindo verte correr, Lucero! Te guardé una manzana.',
      },
    ],
  },
  {
    id: 'cocina',
    name: 'La cocina',
    base: 'area4_etapa0',
    aspect: 1.5,
    layers: {
      sky: 'area4_sky',
      skyHeight: 26.04,
      stages: ['area4_scene_0', 'area4_scene_1', 'area4_scene_2', 'area4_scene_3'],
      clouds: [
        { image: 'area4_cloud_1', top: 4, width: 32.23, seconds: 220 },
        { image: 'area4_cloud_2', top: 9, width: 24.41, seconds: 180 },
        { image: 'area4_cloud_3', top: 2, width: 16.6, seconds: 150 },
      ],
      trees: [
        { image: 'area4_tree_l', box: { left: 0.0, top: 13.02, width: 19.63 } },
        { image: 'area4_tree_r', box: { left: 81.64, top: 13.02, width: 18.36 } },
      ],
    },
    skyTop: '#55aafe',
    ground: '#fca83b',
    cardsAt: 0.69,
    focusY: 0.38,
    hero: { x: 52, y: 62, h: 21 },
    act: { kind: 'pose', image: 'paucho_pan', aspect: 1.017, spot: { x: 52, y: 62, h: 21 } },
    dog: { x: 34, y: 63, h: 7.5 },
    life: 'cocina',
    intro: 'Con Lucero en casa, nos merecemos una buena cocina. ¿Arrancamos por el horno?',
    obras: [
      {
        id: 'horno',
        name: 'El horno de barro',
        the: 'el horno de barro',
        emoji: '🔥',
        steps: ['Barro', 'Ladrillos', 'Cúpula', 'Leña'],
        piece: { obra: 'area4_obra_horno', pile: 'area4_pila_horno', box: { left: 2.44, top: 14.84, width: 57.62, height: 37.43 } },
        done: '¡Ya calienta! Esta noche hay pan casero.',
      },
      {
        id: 'mesa',
        name: 'La mesa',
        the: 'la mesa',
        emoji: '🍞',
        steps: ['Tablas', 'Patas', 'Bancos', 'Mantel'],
        piece: { obra: 'area4_obra_mesa', pile: 'area4_pila_mesa', box: { left: 44.63, top: 33.07, width: 55.37, height: 22.66 } },
        done: 'Una mesa larga, para que entren todos.',
      },
      {
        id: 'parra',
        name: 'La parra',
        the: 'la parra',
        emoji: '🍇',
        steps: ['Postes', 'Alambres', 'Plantines', 'Racimos'],
        piece: { obra: 'area4_obra_parra', pile: 'area4_pila_parra', box: { left: 37.21, top: 15.89, width: 62.79, height: 40.69 } },
        done: 'Sombra y uvas. ¡Qué lindo lugar para comer!',
      },
    ],
  },
  {
    id: 'laguna',
    name: 'La laguna',
    base: 'area5_etapa0',
    aspect: 1.5,
    layers: {
      sky: 'area5_sky',
      skyHeight: 26.04,
      stages: ['area5_scene_0', 'area5_scene_1', 'area5_scene_2', 'area5_scene_3'],
      clouds: [
        { image: 'area5_cloud_1', top: 4, width: 32.23, seconds: 220 },
        { image: 'area5_cloud_2', top: 9, width: 24.41, seconds: 180 },
        { image: 'area5_cloud_3', top: 2, width: 16.6, seconds: 150 },
      ],
      trees: [
        { image: 'area5_tree_l', box: { left: 0.0, top: 1.76, width: 36.33 } },
        { image: 'area5_tree_r', box: { left: 62.21, top: 1.82, width: 37.79 } },
      ],
    },
    skyTop: '#55aafe',
    ground: '#fca83b',
    cardsAt: 0.69,
    focusY: 0.38,
    hero: { x: 56, y: 63, h: 21 },
    act: { kind: 'pose', image: 'paucho_pesca', aspect: 0.84, spot: { x: 56, y: 63, h: 23 } },
    dog: { x: 38, y: 64, h: 7.5 },
    life: 'laguna',
    intro: 'Al fondo del campo hay una laguna. Con un muelle vamos a poder pescar.',
    obras: [
      {
        id: 'muelle',
        name: 'El muelle',
        the: 'el muelle',
        emoji: '🪵',
        steps: ['Pilotes', 'Tablones', 'Clavos', 'Baranda'],
        piece: { obra: 'area5_obra_muelle', pile: 'area5_pila_muelle', box: { left: 45.21, top: 33.07, width: 54.79, height: 23.83 } },
        done: '¡Qué lindo muelle! Se ve todo el agua desde acá.',
      },
      {
        id: 'bote',
        name: 'El bote',
        the: 'el bote',
        emoji: '🛶',
        steps: ['Casco', 'Pintura', 'Remos', 'Soga'],
        piece: { obra: 'area5_obra_bote', pile: 'area5_pila_bote', box: { left: 0.0, top: 33.98, width: 59.28, height: 30.14 } },
        done: 'El bote ya flota. ¿Nos vamos a remar un rato?',
      },
      {
        id: 'rincon',
        name: 'El rincón de pesca',
        the: 'el rincón de pesca',
        emoji: '🎣',
        steps: ['Banquito', 'Cañas', 'Balde', 'Carnada'],
        piece: { obra: 'area5_obra_rincon', pile: 'area5_pila_rincon', box: { left: 60.35, top: 28.26, width: 39.06, height: 31.12 } },
        done: 'Listo el rincón de pesca. ¡A ver quién saca la primera tararira!',
      },
    ],
  },
  {
    id: 'estacion',
    name: 'La estación',
    base: 'area6_etapa0',
    aspect: 1.5,
    layers: {
      sky: 'area6_sky',
      skyHeight: 26.04,
      stages: ['area6_scene_0', 'area6_scene_1', 'area6_scene_2', 'area6_scene_3'],
      clouds: [
        { image: 'area6_cloud_1', top: 4, width: 32.23, seconds: 220 },
        { image: 'area6_cloud_2', top: 9, width: 24.41, seconds: 180 },
        { image: 'area6_cloud_3', top: 2, width: 16.6, seconds: 150 },
      ],
      trees: [
        { image: 'area6_tree_l', box: { left: 0.0, top: 13.61, width: 20.41 } },
        { image: 'area6_tree_r', box: { left: 77.34, top: 14.0, width: 22.66 } },
      ],
    },
    skyTop: '#55aafe',
    ground: '#fca83b',
    cardsAt: 0.69,
    focusY: 0.38,
    hero: { x: 50, y: 62, h: 21 },
    act: { kind: 'pose', image: 'paucho_saluda', aspect: 0.64, spot: { x: 50, y: 62, h: 22 } },
    dog: { x: 33, y: 63, h: 7.5 },
    life: 'estacion',
    intro: 'Por el campo pasan las vías. ¿Y si armamos una estación para que pare el tren?',
    obras: [
      {
        id: 'estacion',
        name: 'La estación',
        the: 'la estación',
        emoji: '🏠',
        steps: ['Paredes', 'Tejas', 'Ventanas', 'Galería'],
        piece: { obra: 'area6_obra_estacion', pile: 'area6_pila_estacion', box: { left: 0.0, top: 18.68, width: 85.84, height: 31.77 } },
        done: '¡Tenemos estación! Ya parece un pueblo.',
      },
      {
        id: 'anden',
        name: 'El andén',
        the: 'el andén',
        emoji: '🔔',
        steps: ['Ladrillos', 'Escalones', 'Banco', 'Campana'],
        piece: { obra: 'area6_obra_anden', pile: 'area6_pila_anden', box: { left: 7.62, top: 32.68, width: 82.03, height: 20.31 } },
        done: 'Con el andén, la gente espera el tren sentadita.',
      },
      {
        id: 'tanque',
        name: 'El tanque de agua',
        the: 'el tanque de agua',
        emoji: '🚂',
        steps: ['Torre', 'Tanque', 'Caño', 'Agua'],
        piece: { obra: 'area6_obra_tanque', pile: 'area6_pila_tanque', box: { left: 69.04, top: 18.75, width: 30.96, height: 29.1 } },
        done: '¡Pita el tren! Paró a cargar agua en nuestra estación.',
      },
    ],
  },
]

/** An area's name with Paucho's own name in it ("El rancho de Tito"); `the` lowercases the article. */
export function areaName(area: number, companion: string, the = false) {
  const name = AREAS[area].name.replace('Paucho', companion)
  return the ? name.replace(/^(El|La|Los|Las) /, (a) => a.toLowerCase()) : name
}

/** The trip between the workshop and Lucero’s home. */
export const TRIP = {
  id: 'sur',
  name: 'Viaje al sur',
  place: 'el sur',
  emoji: '🏔️',
  steps: ['Ensillar', 'Provisiones', 'Mate', 'Poncho'],
  /** Why he goes, told when the workshop is done. */
  reason: 'Voy al sur con Lucero a buscar madera para su establo.',
  brings: 'postes de lenga',
  bringsEmoji: '🪵',
  coins: 50,
  /** Shown while he rides, one after the other. */
  beats: ['Ensilló a Lucero y salió al trote…', 'Cruzando la meseta, hace cada vez más frío…', '¡Pegó la vuelta con la madera atada al lomo!'],
  story:
    'Crucé media Argentina hasta el sur. Hacía un frío que pelaba, pero los lagos eran turquesa y los bosques de lenga, rojos como el fuego. Un puestero me cambió la madera por unos mates… ¡y me regaló ropa de lana!',
  image: 'ill_adventure_ready',
  replies: [
    { label: '¡Qué viaje!', answer: 'Volví con las orejas congeladas, ¡pero feliz!' },
    { label: '¿Hacía mucho frío?', answer: '¡Mucho! Por suerte me prestaron un gorro de lana.' },
    { label: 'Contame de los lagos', answer: 'Eran tan celestes que parecían de mentira.' },
  ],
}

/** Regions for the trips diary; only the south is in this build. */
export const REGIONS = [
  { id: 'sur', name: 'El sur', emoji: '🏔️' },
  { id: 'norte', name: 'El norte', emoji: '🌵' },
  { id: 'litoral', name: 'El litoral', emoji: '🌊' },
  { id: 'cuyo', name: 'Cuyo', emoji: '🍇' },
]

export type Job = { kind: 'build'; area: number; obra: number } | { kind: 'trip' }

/** Every job in order: the obras of areas 1 and 2, the trip, then the obras of areas 3 to 6. */
export const JOURNEY: Job[] = [
  ...AREAS[0].obras.map((_, obra) => ({ kind: 'build' as const, area: 0, obra })),
  ...AREAS[1].obras.map((_, obra) => ({ kind: 'build' as const, area: 1, obra })),
  { kind: 'trip' },
  ...AREAS.slice(2).flatMap((a, i) => a.obras.map((_, obra) => ({ kind: 'build' as const, area: i + 2, obra }))),
]

/** Index in JOURNEY of the trip. */
export const TRIP_JOB = JOURNEY.findIndex((j) => j.kind === 'trip')

// Finch's economy in round numbers (the owner's call): every habit gives 10 energy and the
// bar asks one more habit at each of Finch's growth stages (7, 22, 42, 67 adventures).
export const ENERGY_PER_HABIT = 10
export function energyGoal(jobsDone: number) {
  return jobsDone < 7 ? 30 : jobsDone < 22 ? 40 : jobsDone < 42 ? 50 : jobsDone < 67 ? 60 : 70
}
/** Herraduras for filling the bar, and for each habit after that. */
export const FULL_ENERGY_COINS = 30
export const EXTRA_HABIT_COINS = 5
/** Herraduras for finishing an area, handed over in its celebration (Reveal). */
export const AREA_COINS = 50
/** Like Finch's adventures, an obra or a trip takes eight real hours. */
export const WORK_MS = 8 * 60 * 60 * 1000

export const jobAt = (jobsDone: number): Job | null => JOURNEY[jobsDone] ?? null

/** Name and steps of a job, whatever its kind. */
export function jobInfo(job: Job) {
  if (job.kind === 'trip') return { name: TRIP.name, the: `el viaje al ${TRIP.place.replace('el ', '')}`, emoji: TRIP.emoji, steps: TRIP.steps }
  const o = AREAS[job.area].obras[job.obra]
  return { name: o.name, the: o.the, emoji: o.emoji, steps: o.steps }
}

/**
 * Which area Home shows after `jobsDone` jobs, and how many of its obras stand. While the
 * trip is next or under way, the workshop stays on screen (finished); after it, Lucero’s home.
 */
export function areaView(jobsDone: number) {
  let done = 0
  for (let a = 0; a < AREAS.length; a++) {
    const start = JOURNEY.findIndex((j) => j.kind === 'build' && j.area === a)
    const count = AREAS[a].obras.length
    if (jobsDone < start + count || a === AREAS.length - 1) {
      // a finished area stays up until the next one starts
      if (jobsDone < start && a > 0) return { area: a - 1, built: AREAS[a - 1].obras.length }
      done = Math.max(0, Math.min(count, jobsDone - start))
      return { area: a, built: done }
    }
  }
  return { area: 0, built: 0 }
}

/** Areas fully built after `jobsDone` jobs. */
export function areasDone(jobsDone: number) {
  return AREAS.filter((_, a) => {
    const last = JOURNEY.findLastIndex((j) => j.kind === 'build' && j.area === a)
    return jobsDone > last
  }).length
}
