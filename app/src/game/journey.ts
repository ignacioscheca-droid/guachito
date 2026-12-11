// The road Paucho and the player walk together: three areas to build, one obra per day
// of full energy, and a trip to the south between the second and the third (Royal Match
// areas, Finch's day loop).
//
// Areas 1 and 2 are the final art (design/tools/import_area1.py, import_area2.py): one
// scene per stage (each obra not built yet is a pile of its materials), in layers so it
// can move: the sky, clouds drifting, the stage, the trees swaying, and the area's own
// life (AreaLife). Each obra and its pile are also cut out for the build transition (the
// pile shakes, dust, the obra pops up). Areas 4 to 6 too (import_areas456.py). Area 3
// (Los corrales) still runs on stand-ins: a base image and a wooden sign per obra.

import type { Spot } from './content'

/** left, top, width in % of the art (top and height in % of its height). */
export type Box = { left: number; top: number; width: number; height?: number }

export type Piece =
  /** A cut-out laid over the base: `box` in % of the square base (left, top, width). */
  | { image: string; box: { left: number; top: number; width: number } }
  /** A cut-out standing on the ground at `spot` (x = centre, y = feet, h = height, all %). */
  | { image: string; spot: Spot }
  /** No art yet: a sign at `spot` with the obra's emoji and name. */
  | { sign: Spot }
  /** Drawn in the area's stages: the obra and its pile cut out, for the build transition. */
  | { obra: string; pile: string; box: Box }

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
  act?: { kind: 'mate' | 'maiz'; spot: Spot } | { kind: 'pose'; image: string; aspect: number; spot: Spot }
  /** Little things that move (see AreaLife). */
  life?: 'casa' | 'galpon' | 'cocina' | 'laguna' | 'estacion'
  /** Paucho's line when the area opens. */
  intro: string
}

const HERO_H = 25.1

export const AREAS: Area[] = [
  {
    id: 'rancho',
    name: 'El rancho de Paucho',
    base: 'area1_etapa0',
    aspect: 1.5,
    layers: {
      sky: 'area1_sky',
      skyHeight: 27.34,
      stages: ['area1_scene_0', 'area1_scene_1', 'area1_scene_2', 'area1_scene_3'],
      clouds: [
        { image: 'area1_cloud_1', top: 6, width: 32.23, seconds: 210 },
        { image: 'area1_cloud_2', top: 3, width: 24.41, seconds: 170 },
        { image: 'area1_cloud_3', top: 11, width: 16.6, seconds: 140 },
      ],
      trees: [
        { image: 'area1_tree_l', box: { left: 0, top: 9.77, width: 18.65 } },
        { image: 'area1_tree_r', box: { left: 83.01, top: 8.53, width: 16.99 } },
      ],
    },
    skyTop: '#50a8fc',
    ground: '#fba239',
    cardsAt: 0.69,
    focusY: 0.42,
    hero: { x: 57.6, y: 62.8, h: 21 },
    act: { kind: 'mate', spot: { x: 57.6, y: 62.6, h: 21.2 } },
    dog: { x: 46, y: 64, h: 7.5 },
    life: 'casa',
    intro: 'Acá voy a hacer mi rancho. ¡Con tu ayuda, en tres días está!',
    obras: [
      {
        id: 'casa',
        name: 'La casa',
        the: 'la casa',
        emoji: '🏠',
        steps: ['Paredes', 'Techo', 'Galería', 'Puerta'],
        piece: { obra: 'area1_obra_casa', pile: 'area1_pila_casa', box: { left: 0, top: 4.04, width: 100, height: 47.4 } },
        done: '¡Ya tengo casa! Gracias a vos.',
      },
      {
        id: 'fogon',
        name: 'El fogón',
        the: 'el fogón',
        emoji: '🔥',
        steps: ['Piedras', 'Leña', 'Pava', 'Troncos'],
        piece: { obra: 'area1_obra_fogon', pile: 'area1_pila_fogon', box: { left: 0, top: 46.81, width: 48.24, height: 18.68 } },
        done: 'Ahora tenemos dónde tomar unos mates juntos.',
      },
      {
        id: 'aljibe',
        name: 'El aljibe',
        the: 'el aljibe',
        emoji: '🪣',
        steps: ['Piedras', 'Pozo', 'Roldana', 'Balde'],
        piece: { obra: 'area1_obra_aljibe', pile: 'area1_pila_aljibe', box: { left: 62.11, top: 44.47, width: 37.89, height: 23.05 } },
        done: 'Agua fresquita para el mate, todos los días.',
      },
    ],
  },
  {
    id: 'galpon',
    name: 'El galpón',
    base: 'area2_etapa0',
    aspect: 1.5,
    layers: {
      sky: 'area2_sky',
      skyHeight: 28.65,
      stages: ['area2_scene_0', 'area2_scene_1', 'area2_scene_2', 'area2_scene_3'],
      clouds: [
        { image: 'area2_cloud_1', top: 4, width: 32.23, seconds: 220 },
        { image: 'area2_cloud_2', top: 9, width: 24.41, seconds: 180 },
        { image: 'area2_cloud_3', top: 2, width: 16.6, seconds: 150 },
      ],
      trees: [
        { image: 'area2_tree_l', box: { left: 0, top: 7.49, width: 21 } },
        { image: 'area2_tree_r', box: { left: 81.05, top: 9.7, width: 18.95 } },
      ],
    },
    skyTop: '#35a4fd',
    ground: '#fca846',
    cardsAt: 0.69,
    focusY: 0.38,
    hero: { x: 44, y: 62.5, h: 21 },
    act: { kind: 'maiz', spot: { x: 44, y: 62.5, h: 21 } },
    dog: { x: 30, y: 63, h: 7.5 },
    life: 'galpon',
    intro: 'Detrás del rancho hay lugar para un galpón. ¿Arrancamos?',
    obras: [
      {
        id: 'cucha',
        name: 'La cucha',
        the: 'la cucha',
        emoji: '🛖',
        steps: ['Tablas', 'Techo', 'Mantita', 'Plato'],
        piece: { obra: 'area2_obra_cucha', pile: 'area2_pila_cucha', box: { left: 1.46, top: 47.01, width: 31.74, height: 14.58 } },
        done: '¡Mirá quién llegó! Un perrito encontró su cucha.',
      },
      {
        id: 'galpon',
        name: 'El galpón',
        the: 'el galpón',
        emoji: '🛠️',
        steps: ['Paredes', 'Techo', 'Portones', 'Veleta'],
        piece: { obra: 'area2_obra_galpon', pile: 'area2_pila_galpon', box: { left: 1.37, top: 5.86, width: 77.64, height: 49.28 } },
        done: 'Ahora las herramientas tienen dónde dormir.',
      },
      {
        id: 'gallinero',
        name: 'El gallinero',
        the: 'el gallinero',
        emoji: '🐔',
        steps: ['Paredes', 'Nidos', 'Rampita', 'Gallinas'],
        piece: { obra: 'area2_obra_gallinero', pile: 'area2_pila_gallinero', box: { left: 54.39, top: 40.04, width: 45.61, height: 22.72 } },
        done: '¡Dos gallinas nuevas! Mañana hay huevos frescos.',
      },
    ],
  },
  {
    id: 'corrales',
    name: 'Los corrales',
    base: 'area3_0',
    aspect: 1,
    skyTop: '#7aa6dc',
    ground: '#c08a48',
    cardsAt: 0.95,
    focusY: 0.6,
    hero: { x: 50, y: 84, h: HERO_H },
    dog: { x: 36, y: 85, h: 11.3 },
    intro: 'Con la madera del sur hacemos los corrales. ¡Y Lucero va a tener su casa!',
    obras: [
      {
        id: 'corral',
        name: 'El corral',
        the: 'el corral',
        emoji: '🐴',
        steps: ['Postes', 'Travesaños', 'Tranquera', 'Montura'],
        piece: { sign: { x: 30, y: 60, h: 15 } },
        done: 'Lucero ya tiene su corral. ¡Mirá cómo corre!',
      },
      {
        id: 'molino',
        name: 'El molino',
        the: 'el molino',
        emoji: '💨',
        steps: ['Torre', 'Aspas', 'Tanque', 'Caños'],
        piece: { sign: { x: 74, y: 56, h: 15 } },
        done: 'Con el molino no nos falta agua nunca más.',
      },
      {
        id: 'bebedero',
        name: 'El bebedero',
        the: 'el bebedero',
        emoji: '🪣',
        steps: ['Tablas', 'Agua', 'Comedero', 'Fardos'],
        piece: { sign: { x: 48, y: 68, h: 15 } },
        done: 'Agua y pasto para Lucero. ¡Está chocho!',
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
    intro: 'Con los corrales listos, nos merecemos una buena cocina. ¿Arrancamos por el horno?',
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

/** The trip between El galpón and Los corrales. */
export const TRIP = {
  id: 'sur',
  name: 'Viaje al sur',
  place: 'el sur',
  emoji: '🏔️',
  steps: ['Ensillar', 'Provisiones', 'Mate', 'Poncho'],
  /** Why he goes, told when El galpón is done. */
  reason: 'Para los corrales necesito postes de lenga, una madera dura que solo hay en el sur.',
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
 * trip is next or under way, El galpón stays on screen (finished); after it, Los corrales.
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
