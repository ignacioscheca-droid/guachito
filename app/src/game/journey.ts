import estancia from './estancia.json'
import type { Spot } from './content'

/** left, top, width in % of the art (top and height in % of its height). */
export type Box = { left: number; top: number; width: number; height: number }

// Whole sprite for the job icon and independent tap target in the scene.
export type Piece = { obra: string; box: Box }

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
  /** Static preview of the area before its first restoration. */
  base: string
  /** Height / width of the art. */
  aspect: number
  /** Independent sprites in paint order, with the stages in which each is visible. */
  scene: (typeof estancia)[number]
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
  /** Ambient effects rendered on top of the layers. */
  life?: 'cocina' | 'laguna' | 'estacion'
  /** Paucho's line when the area opens. */
  intro: string
}

// Preserve obra IDs and order for existing saves, and voice conditions.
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
    intro: 'Lucero, mi caballo, todavía duerme al sereno. ¿Le hacemos un establo?',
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
    name: 'El quincho',
    base: 'estancia/llegada4',
    scene: estancia[3],
    aspect: 1.5,
    skyTop: '#409ffc',
    ground: '#cdb9aa',
    cardsAt: 0.69,
    focusY: 0.38,
    hero: { x: 36, y: 65, h: 20 },
    dog: { x: 53, y: 66, h: 7.5 },
    life: 'cocina',
    intro: 'El quincho quedó medio abandonado. ¿Me ayudás a arreglar el horno?',
    obras: [
      {
        id: 'horno',
        name: 'El horno de barro',
        the: 'el horno de barro',
        emoji: '🔥',
        steps: ['Barro', 'Ladrillos', 'Cúpula', 'Leña'],
        piece: restoration(3, 0, 'a4_horno1'),
        done: '¡Ya calienta! Esta noche hay pan casero.',
      },
      {
        id: 'mesa', // Legacy save ID for the second job.
        name: 'La parrilla',
        the: 'la parrilla',
        emoji: '🌽',
        steps: ['Ladrillos', 'Rejilla', 'Carbón', 'Brasas'],
        piece: restoration(3, 1, 'a4_parrilla1'),
        done: '¡Mirá esas brasas! Ya puse las verduras en la parrilla.',
      },
      {
        id: 'parra',
        name: 'La mesa bajo la parra',
        the: 'la mesa bajo la parra',
        emoji: '🍇',
        steps: ['Postes', 'Parra', 'Bancos', 'Mesa'],
        piece: restoration(3, 2, 'a4_parra1'),
        done: 'Sombra y uvas. ¡Qué lindo lugar para comer!',
      },
    ],
  },
  {
    id: 'laguna',
    name: 'La laguna',
    base: 'estancia/llegada5',
    scene: estancia[4],
    aspect: 1.5,
    skyTop: '#40a5fa',
    ground: '#94bb68',
    cardsAt: 0.69,
    focusY: 0.38,
    hero: { x: 49, y: 65, h: 20 },
    dog: { x: 33, y: 66, h: 7.5 },
    life: 'laguna',
    intro: 'Al fondo del campo hay una laguna. ¿Arreglamos el muelle para ir a pescar?',
    obras: [
      {
        id: 'muelle',
        name: 'El muelle',
        the: 'el muelle',
        emoji: '🪵',
        steps: ['Pilotes', 'Tablones', 'Clavos', 'Refuerzos'],
        piece: restoration(4, 0, 'a5_muelle1'),
        done: '¡Qué lindo muelle! ¡Desde acá se ven los peces!',
      },
      {
        id: 'bote',
        name: 'El bote',
        the: 'el bote',
        emoji: '🛶',
        steps: ['Casco', 'Pintura', 'Remos', 'Barniz'],
        piece: restoration(4, 1, 'a5_bote1'),
        done: 'El bote ya flota. ¿Nos vamos a remar un rato?',
      },
      {
        id: 'rincon',
        name: 'El refugio de pesca',
        the: 'el refugio de pesca',
        emoji: '🎣',
        steps: ['Postes', 'Toldo', 'Banco', 'Cañas'],
        piece: restoration(4, 2, 'a5_refugio1'),
        done: 'Listo el refugio de pesca. ¡A ver quién saca la primera tararira!',
      },
    ],
  },
  {
    id: 'estacion',
    name: 'La estación',
    base: 'estancia/llegada6',
    scene: estancia[5],
    aspect: 1.5,
    skyTop: '#42a7fe',
    ground: '#929db5',
    cardsAt: 0.69,
    focusY: 0.38,
    hero: { x: 43, y: 65, h: 20 },
    dog: { x: 27, y: 66, h: 7.5 },
    life: 'estacion',
    intro: 'Hace años que el tren no sale de acá. ¿Le damos vida a la estación?',
    obras: [
      {
        id: 'estacion',
        name: 'La estación',
        the: 'la estación',
        emoji: '🏠',
        steps: ['Paredes', 'Tejas', 'Ventanas', 'Galería'],
        piece: restoration(5, 0, 'a6_estacion1'),
        done: '¡Tenemos estación! Ya parece un pueblo.',
      },
      {
        id: 'anden',
        name: 'El andén',
        the: 'el andén',
        emoji: '🔔',
        steps: ['Ladrillos', 'Escalones', 'Banco', 'Macetas'],
        piece: restoration(5, 1, 'a6_anden1'),
        done: '¡Ya podemos esperar el tren en el banco del andén!',
      },
      {
        id: 'tanque', // Legacy save ID for the last job.
        name: 'La locomotora',
        the: 'la locomotora',
        emoji: '🚂',
        steps: ['Ruedas', 'Caldera', 'Pintura', 'Vapor'],
        piece: restoration(5, 2, 'a6_tren1'),
        done: '¡Mirá el vapor! El tren vuelve a andar.',
      },
    ],
  },
]

/** An area's name with Paucho's own name in it ("El rancho de Tito"); `the` lowercases the article. */
export function areaName(area: number, companion: string, the = false) {
  const name = AREAS[area].name.replace('Paucho', companion)
  return the ? name.replace(/^(El|La|Los|Las) /, (a) => a.toLowerCase()) : name
}

export type Job = { kind: 'build'; area: number; obra: number }

/** Every job in order: the obras of each area. (The trip to the south sat after area 2 until 2026-12-28: docs/viajes.md.) */
export const JOURNEY: Job[] = AREAS.flatMap((a, area) => a.obras.map((_, obra) => ({ kind: 'build' as const, area, obra })))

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
/** Like Finch's adventures, an obra takes eight real hours. */
export const WORK_MS = 8 * 60 * 60 * 1000

export const jobAt = (jobsDone: number): Job | null => JOURNEY[jobsDone] ?? null

/** Name and steps of a job. */
export function jobInfo(job: Job) {
  const o = AREAS[job.area].obras[job.obra]
  return { name: o.name, the: o.the, emoji: o.emoji, steps: o.steps }
}

/**
 * Which area Home shows after `jobsDone` jobs, and how many of its obras stand. A
 * finished area gives way to the next one.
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
