// Habits and art helpers. The areas, obras and the trip live in journey.ts; the shop in shop.ts.
// Copy is Rioplatense Spanish (voseo), matching the mockups.

import type { Goal, HabitPlan } from './plans'

export const art = (name: string) => `${import.meta.env.BASE_URL}a/${name}.webp`

export type HabitDef = {
  id: string
  name: string
  /** Artist icon (art name) for catalog habits... */
  icon?: string
  /** ...or an emoji for the rest. */
  emoji?: string
}

/** The catalog («Elegir de la lista»). Sizes («10 minutos») are never in the name: they are the plan's goal. */
export const HABITS: HabitDef[] = [
  { id: 'agua', name: 'Tomar un vaso de agua', icon: 'habit_agua' },
  { id: 'ejercicio', name: 'Hacer ejercicio', icon: 'habit_ejercicio' },
  { id: 'fruta', name: 'Comer una fruta', icon: 'habit_fruta' },
  { id: 'dormir', name: 'Acostarme temprano', icon: 'habit_dormir' },
  { id: 'meditar', name: 'Meditar', icon: 'habit_meditar' },
  { id: 'foco', name: 'Una hora de trabajo sin distracciones', icon: 'habit_foco' },
  { id: 'leer', name: 'Leer', icon: 'habit_leer' },
  { id: 'mate', name: 'Un rato sin pantallas', emoji: '📵' },
  { id: 'plantas', name: 'Regar las plantas', icon: 'habit_plantas' },
  { id: 'sol', name: 'Salir al sol', icon: 'habit_sol' },
  { id: 'cocinar', name: 'Cocinar algo casero', icon: 'habit_cocinar' },
  { id: 'pantallas', name: 'Apagar pantallas temprano', icon: 'habit_pantallas' },
]

/**
 * The rest of the habits Paucho can propose: the simple wins, and the ones the questionnaire
 * leads to (AREAS in aboutYou.ts).
 */
export const STARTER_GOALS: HabitDef[] = [
  { id: 'levantarme', name: 'Levantarme de la cama', emoji: '🌻' },
  { id: 'dientes', name: 'Lavarme los dientes', emoji: '🪥' },
  { id: 'cara', name: 'Lavarme la cara', emoji: '🧼' },
  // (not offered any more: «agua» says the same; kept for the saves that have it)
  { id: 'vaso-agua', name: 'Tomar un vaso de agua', emoji: '💧' },
  { id: 'feliz', name: 'Hacer algo que me haga feliz', emoji: '😊' },
  { id: 'respirar', name: 'Respirar hondo 3 veces', emoji: '🍃' },
  // dormir
  { id: 'mi-hora', name: 'Acostarme a mi hora', emoji: '🌙' },
  { id: 'cenar', name: 'Cenar antes de las 22', emoji: '🍽️' },
  { id: 'lo-que-falta', name: 'Dejar lo que falta para mañana', emoji: '📋' },
  { id: 'ultimo-mate', name: 'El último mate, antes de las 18', emoji: '🧉' },
  { id: 'cargar-lejos', name: 'Cargar el celular lejos de la cama', emoji: '🔌' },
  // cuerpo
  { id: 'caminar', name: 'Salir a caminar', emoji: '🚶' },
  { id: 'estirarme', name: 'Estirarme un rato', emoji: '🦒' },
  { id: 'escalera', name: 'Subir por la escalera', emoji: '🪜' },
  { id: 'bailar', name: 'Bailar una canción', emoji: '💃' },
  // calma
  { id: 'aire', name: 'Un rato al aire libre', emoji: '🌳' },
  { id: 'silencio', name: 'Un rato en silencio', emoji: '🤫' },
  { id: 'cancion', name: 'Escuchar una canción tranqui', emoji: '🎧' },
  { id: 'mate-tranqui', name: 'Un mate tranqui, sin pantallas', emoji: '🧉' },
  { id: 'ducha', name: 'Una ducha sin apuro', emoji: '🚿' },
  // foco
  { id: 'sin-celular', name: 'Trabajar sin el celular', emoji: '🔕' },
  { id: 'tres-cosas', name: 'Anotar las tres cosas de mañana', emoji: '📝' },
  { id: 'pendiente', name: 'Hacer una cosa que vengo postergando', emoji: '✅' },
  { id: 'silenciar-grupo', name: 'Silenciar un grupo de WhatsApp', emoji: '🔕' },
  // rutina
  { id: 'tender-cama', name: 'Tender la cama', emoji: '🛏️' },
  { id: 'ropa-manana', name: 'Dejar lista la ropa de mañana', emoji: '🧦' },
  { id: 'platos', name: 'Lavar los platos antes de dormir', emoji: '🫧' },
  // familia
  { id: 'sobremesa', name: 'Sobremesa sin celular', emoji: '🍽️' },
  { id: 'los-mios', name: 'Un rato sin pantallas con los míos', emoji: '🏡' },
  { id: 'llamar-familia', name: 'Llamar a alguien de la familia', emoji: '📞' },
  { id: 'jugar-chicos', name: 'Jugar un rato con los chicos', emoji: '🧸' },
  { id: 'foto-grupo', name: 'Mandar una foto al grupo de la familia', emoji: '📸' },
  // vínculos
  { id: 'juntada', name: 'Proponer una juntada', emoji: '🧉' },
  { id: 'escribirle', name: 'Escribirle a alguien que quiero', emoji: '💌' },
  { id: 'mensaje', name: 'Responder un mensaje pendiente', emoji: '💬' },
  { id: 'vecino', name: 'Saludar a un vecino', emoji: '👋' },
  { id: 'audio', name: 'Mandar un audio en vez de un «jaja»', emoji: '🎙️' },
  // confianza
  { id: 'algo-bien', name: 'Anotar algo que hice bien', emoji: '✍️' },
  { id: 'gusto', name: 'Un rato de algo solo por gusto', emoji: '🎸' },
  { id: 'decir-no', name: 'Decir que no a algo', emoji: '🙅' },
  { id: 'agradecer', name: 'Agradecerle a alguien', emoji: '🙏' },
  { id: 'ponerme-algo', name: 'Ponerme algo que me guste', emoji: '🧢' },
]

const min = (n: number): Goal => ({ n, unit: 'min' })
const WEEKDAYS = [1, 2, 3, 4, 5]
/** The plan each habit is proposed with (the rest: once, every day). */
export const PROPOSED: Record<string, Partial<HabitPlan>> = {
  agua: { times: 4 },
  leer: { goal: { n: 10, unit: 'pag' } },
  ejercicio: { goal: min(10), days: [2, 4] },
  meditar: { goal: min(5) },
  caminar: { goal: min(10) },
  sol: { goal: min(10) },
  estirarme: { goal: min(5) },
  mate: { goal: min(30) },
  aire: { goal: min(5) },
  silencio: { goal: min(5) },
  'sin-celular': { goal: min(30), days: WEEKDAYS },
  pendiente: { days: [1, 3, 5] },
  'silenciar-grupo': { days: [0] },
  cocinar: { days: [1, 3, 5] },
  sobremesa: { days: [1, 3, 5] },
  'los-mios': { goal: min(30) },
  'llamar-familia': { days: [2, 4] },
  'foto-grupo': { days: [2, 4] },
  juntada: { days: [4] },
  escribirle: { days: [1, 3, 5] },
  audio: { days: [2, 4] },
  gusto: { days: [1, 3, 5] },
  'decir-no': { days: [3] },
  agradecer: { days: [1, 3, 5] },
}
/** Before 2026-12-27 these said their size in the name: a save without a plan for them still means it. */
export const SIZE_IN_NAME: Record<string, Goal> = { caminar: min(10), sol: min(10) }
/** The size the weekly review gives a habit that goes well and has none yet. */
export const FIRST_SIZE: Record<string, Goal> = { leer: { n: 10, unit: 'pag' }, ejercicio: min(20), meditar: min(5) }

/** The plan's first goal comes already done on day 1 (energy included); a tutorial will be built on it. */
export const FIRST_HABIT_GIFT = 'levantarme'

/** Emojis offered when creating your own habit. */
export const HABIT_EMOJIS = ['🧸', '🤗', '❤️', '🏋️', '🏃', '🚴', '🧘', '📚', '💧', '🍎', '😴', '🎸', '🌱', '☀️', '🍳', '📵', '🐶', '🎨', '✍️', '📞']

/** Ideas when adding a habit of your own (like Finch's suggestions): five themes, five each. */
export const HABIT_SUGGESTIONS: { id: string; name: string; items: [emoji: string, name: string, goal?: Goal][] }[] = [
  {
    id: 'faciles',
    name: 'Victorias fáciles',
    items: [
      ['🛏️', 'Tender la cama'],
      ['💧', 'Tomar un vaso de agua'],
      ['🪥', 'Lavarme los dientes'],
      ['👕', 'Cambiarme de ropa'],
      ['🧼', 'Lavarme la cara'],
    ],
  },
  {
    id: 'gratitud',
    name: 'Gratitud',
    items: [
      ['🙏', 'Anotar 3 cosas que agradezco'],
      ['💌', 'Agradecerle a alguien'],
      ['🌅', 'Mirar el atardecer'],
      ['📸', 'Sacarle una foto a algo lindo'],
      ['✍️', 'Anotar algo que me salió bien'],
    ],
  },
  {
    id: 'calma',
    name: 'Calma',
    items: [
      ['🌬️', 'Respirar hondo 3 veces'],
      ['🧘', 'Meditar', min(5)],
      ['🧉', 'Un mate sin pantallas'],
      ['🎶', 'Escuchar una canción tranqui'],
      ['🚿', 'Una ducha sin apuro'],
    ],
  },
  {
    id: 'conexion',
    name: 'Conexión',
    items: [
      ['📞', 'Llamar a alguien que quiero'],
      ['🤗', 'Dar un abrazo'],
      ['💬', 'Responder un mensaje pendiente'],
      ['🍽️', 'Comer en familia'],
      ['🐶', 'Jugar con mi mascota'],
    ],
  },
  {
    id: 'movimiento',
    name: 'Movimiento',
    items: [
      ['🚶', 'Caminar', min(10)],
      ['🦒', 'Estirarme un rato'],
      ['💃', 'Bailar una canción'],
      ['🪜', 'Subir por la escalera'],
      ['☀️', 'Salir al sol', min(10)],
    ],
  },
]

/** The top for a list (the starter plan opens with six: aboutYou.ts). */
export const MAX_HABITS = 7
/**
 * Where something stands on a square scene, in % of its side: x = centre, y = where it
 * touches the ground (or hangs), h = height, w = width (only for things that must be
 * squashed, like a rug), z = draw order override (default: lower on screen = in front).
 */
export type Spot = { x: number; y: number; h: number; w?: number; z?: number }

/** Habits that stand in for each other (the weekly review's swaps), the easiest first. */
export const HABIT_FAMILIES: string[][] = [
  ['estirarme', 'escalera', 'bailar', 'sol', 'caminar', 'ejercicio'],
  ['cargar-lejos', 'lo-que-falta', 'pantallas', 'ultimo-mate', 'mi-hora', 'cenar', 'dormir'],
  ['respirar', 'cancion', 'mate-tranqui', 'silencio', 'aire', 'ducha', 'mate', 'meditar'],
  ['foto-grupo', 'llamar-familia', 'sobremesa', 'los-mios', 'jugar-chicos'],
  ['mensaje', 'audio', 'escribirle', 'vecino', 'juntada'],
  ['fruta', 'agua', 'vaso-agua', 'cocinar'],
  ['algo-bien', 'agradecer', 'ponerme-algo', 'feliz', 'gusto', 'decir-no'],
  ['leer', 'pendiente', 'tres-cosas', 'silenciar-grupo', 'sin-celular', 'foco'],
  ['tender-cama', 'ropa-manana', 'plantas', 'platos'],
]

/** The day's basics: the weekly review never touches them. */
export const BASICS = ['levantarme', 'dientes', 'cara']
