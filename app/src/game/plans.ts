// How a habit is done: its days, how much a day, at what hours, and whether Paucho warns you.
// Set in the habit's sheet (components/HabitCardSheet.tsx) and read all over the game.

/** What a goal is counted in. Without a goal a habit is counted in «veces». */
export type Unit = 'min' | 'hs' | 'pag' | 'pasos' | 'km' | 'ml'
export type Goal = { n: number; unit: Unit }
/** Minutes before the hour that he warns you (0 = at the hour). */
export type Lead = 0 | 10 | 30 | 60
export type HabitPlan = {
  /** Ticks a day: more than one only without a goal (a goal is ticked once, when you get there). */
  times: number
  /** Days of the week, 0 = Sunday; the seven of them = every day. Never empty. */
  days: number[]
  goal?: Goal
  /** «18:30», in order; none = whenever. */
  hours?: string[]
  /** «Avisarme», if it's on (it needs an hour). */
  remind?: Lead
  /** The name you gave it, over the catalog's. */
  name?: string
}
/** The groups on Home, from the hour: none = «Cuando sea». */
export type Moment = 'morning' | 'any' | 'afternoon' | 'night'

export const MAX_TIMES = 10
/** Only a habit of several times can have several hours. */
export const MAX_HOURS = 3
export const EVERY_DAY = [1, 2, 3, 4, 5, 6, 0]
export const DEFAULT_PLAN: HabitPlan = { times: 1, days: EVERY_DAY }
export const LEADS: [Lead, string][] = [
  [0, 'A la hora del hábito'],
  [10, '10 minutos antes'],
  [30, '30 minutos antes'],
  [60, '1 hora antes'],
]

type UnitDef = {
  one: string
  many: string
  /** «a los 10 minutos», «a las 10 páginas». */
  article: ['al', 'a los'] | ['a la', 'a las']
  /** What − and + move. */
  step: number
  /** Where it starts when you choose it. */
  start: number
  max: number
  /** The rungs the weekly review moves along. */
  rungs: number[]
}
export const UNITS: Record<Unit, UnitDef> = {
  min: { one: 'minuto', many: 'minutos', article: ['al', 'a los'], step: 5, start: 10, max: 600, rungs: [5, 10, 15, 20, 30, 45, 60, 90] },
  hs: { one: 'hora', many: 'horas', article: ['a la', 'a las'], step: 1, start: 1, max: 24, rungs: [1, 2, 3, 4] },
  pag: { one: 'página', many: 'páginas', article: ['a la', 'a las'], step: 5, start: 10, max: 500, rungs: [5, 10, 15, 20, 30, 50] },
  pasos: { one: 'paso', many: 'pasos', article: ['al', 'a los'], step: 500, start: 5000, max: 60_000, rungs: [1000, 2000, 3000, 5000, 6500, 8000, 10_000, 12_000, 15_000] },
  km: { one: 'kilómetro', many: 'kilómetros', article: ['al', 'a los'], step: 1, start: 2, max: 100, rungs: [1, 2, 3, 5, 8, 10] },
  ml: { one: 'mililitro', many: 'mililitros', article: ['al', 'a los'], step: 100, start: 1000, max: 6000, rungs: [250, 500, 1000, 1500, 2000] },
}

// ---- reading a plan ----------------------------------------------------

/** 8000 → «8.000», 2.5 → «2,5». */
export const numberText = (n: number) => {
  const [int, dec] = String(n).split('.')
  return int.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (dec ? `,${dec}` : '')
}
export const goalText = (g: Goal, n = g.n) => `${numberText(n)} ${n === 1 ? UNITS[g.unit].one : UNITS[g.unit].many}`
/** «10 minutos», «4 veces por día», or nothing for a plain once a day. */
export const amountText = (p: HabitPlan) => (p.goal ? goalText(p.goal) : p.times > 1 ? `${p.times} veces por día` : '')

const LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
const ALONE = ['Domingos', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábados']
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`)
export const sortDays = (days: number[]) => EVERY_DAY.filter((d) => days.includes(d))
export const isDaily = (p: HabitPlan) => p.days.length >= 7

/** «Todos los días», «Lunes a viernes», «Mar y Jue», «Domingos». */
export function daysText(days: number[]) {
  const ds = sortDays(days)
  if (ds.length >= 7) return 'Todos los días'
  if (ds.length === 1) return ALONE[ds[0]]
  const at = ds.map((d) => EVERY_DAY.indexOf(d))
  if (ds.length > 2 && at[at.length - 1] - at[0] === at.length - 1) return `${LONG[ds[0]][0].toUpperCase()}${LONG[ds[0]].slice(1)} a ${LONG[ds[ds.length - 1]]}`
  return list(ds.map((d) => SHORT[d]))
}
/** The days as said in a sentence: «martes y jueves», «de lunes a viernes». */
export function daysSaid(days: number[]) {
  const ds = sortDays(days)
  const text = daysText(ds)
  if (ds.length >= 7) return 'todos los días'
  if (ds.length === 1) return `los ${text.toLowerCase()}`
  return text.includes(' a ') ? `de ${text.toLowerCase()}` : list(ds.map((d) => LONG[d]))
}
export const hoursText = (p: HabitPlan) => list(p.hours ?? [])
/** «10 minutos · Mar y Jue · 18:30»: what a plan says in a line. */
export const planLine = (p: HabitPlan) => [amountText(p), daysText(p.days), hoursText(p)].filter(Boolean).join(' · ')

/** How ticking it works, under the amount. */
export function tickHint(p: HabitPlan) {
  if (p.goal) {
    const { article, one, many } = UNITS[p.goal.unit]
    return `Lo marcás una vez, cuando llegás ${p.goal.n === 1 ? `${article[0]} ${one}` : `${article[1]} ${numberText(p.goal.n)} ${many}`}.`
  }
  return p.times === 1 ? 'Lo marcás una vez y listo.' : `Cada vez suma, hasta llegar a ${p.times}.`
}

export const minutesOf = (hour: string) => Number(hour.slice(0, 2)) * 60 + Number(hour.slice(3))
/** The hour of its next time, when `done` of them are done. */
export const hourAt = (p: HabitPlan, done = 0): string | undefined => p.hours?.[Math.min(done, p.hours.length - 1)]
export function momentAt(p: HabitPlan, done = 0): Moment {
  const hour = hourAt(p, done)
  if (!hour) return 'any'
  const m = minutesOf(hour)
  return m < 4 * 60 || m >= 19 * 60 ? 'night' : m < 12 * 60 ? 'morning' : 'afternoon'
}

// ---- changing one ------------------------------------------------------

/** A plan that holds together, whatever it came from (the sheet, an old save, a backup). */
export function tidy(p: HabitPlan): HabitPlan {
  const days = sortDays(Array.isArray(p.days) ? p.days : [])
  const def = p.goal && UNITS[p.goal.unit]
  const goal = p.goal && def && p.goal.n > 0 ? { unit: p.goal.unit, n: Math.min(def.max, p.goal.n) } : undefined
  const times = goal ? 1 : Math.max(1, Math.min(MAX_TIMES, Math.round(p.times) || 1))
  const hours = [...new Set(p.hours ?? [])].filter((h) => /^\d\d:\d\d$/.test(h)).sort((a, b) => minutesOf(a) - minutesOf(b)).slice(0, times > 1 ? Math.min(times, MAX_HOURS) : 1)
  const name = p.name?.trim()
  return {
    times,
    days: days.length ? days : EVERY_DAY,
    ...(goal && { goal }),
    ...(hours.length && { hours }),
    ...(hours.length && p.remind != null && { remind: p.remind }),
    ...(name && { name }),
  }
}

/** The same work: its name, hour or warning don't make it another plan. */
export const samePlan = (a: HabitPlan, b: HabitPlan) =>
  a.times === b.times && a.goal?.n === b.goal?.n && a.goal?.unit === b.goal?.unit && sortDays(a.days).join() === sortDays(b.days).join()

/** The next value for − or +: always on a whole step, never under one. */
export function stepAmount(p: HabitPlan, dir: 1 | -1): HabitPlan {
  if (!p.goal) return tidy({ ...p, times: p.times + dir })
  const { step, max } = UNITS[p.goal.unit]
  const n = dir > 0 ? (Math.floor(p.goal.n / step) + 1) * step : (Math.ceil(p.goal.n / step) - 1) * step
  return { ...p, goal: { ...p.goal, n: Math.min(max, n > 0 ? n : step > 1 && step < 100 ? 1 : Math.min(step, p.goal.n)) } }
}

// ---- plans from before 2026-12-27 ---------------------------------------

type OldPlan = {
  times?: number
  when?: { kind: 'daily' } | { kind: 'days'; days: number[] } | { kind: 'week'; times: number }
  moment?: 'morning' | 'any' | 'night'
  amount?: number
}
/** «N veces por semana», as fixed days. */
const WEEKLY: Record<number, number[]> = { 1: [3], 2: [2, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6] }
const OLD_HOUR = { morning: '09:00', night: '21:00' }
/** What an old `amount` was counted in. */
const OLD_UNIT: Record<string, Unit> = { leer: 'pag', ejercicio: 'min', meditar: 'min', caminar: 'min', sol: 'min' }

export const isOld = (p: object) => !('days' in p)
/** Its days, its size as a goal, and its moment as an hour (so Home still groups it there). */
export function fromOld(id: string, p: OldPlan, base: HabitPlan): HabitPlan {
  const days = p.when?.kind === 'days' ? p.when.days : p.when?.kind === 'week' ? (WEEKLY[p.when.times] ?? EVERY_DAY) : EVERY_DAY
  const times = p.times ?? 1
  const goal = times > 1 ? undefined : p.amount && OLD_UNIT[id] ? { n: p.amount, unit: OLD_UNIT[id] } : base.goal
  const hours = p.moment === 'morning' || p.moment === 'night' ? [OLD_HOUR[p.moment]] : undefined
  return tidy({ times, days, goal, hours })
}
