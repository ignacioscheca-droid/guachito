// Paucho's voice (doc 06 «Memoria y voz de Paucho»): the one place that chooses what he says.
// Lines live in lines.ts by situation; here they are filtered (missing variables, weekday,
// dates, length), rested (a line doesn't come back until 70 % of its bag was used after it
// and 7 days went by) and budgeted ({nombre} at most 1 line in 4, the meta 1 a day and 2 a
// week, a low mood 1 a day and 2 days a week). What he said is kept in its own key,
// `gauchito.v2.voice`, outside the game state, so choosing a line never re-renders anything.
import type { TalkPose } from '../components/PauchoTalk'
import { now } from './clock'
import { AREAS, JOURNEY } from './journey'
import { LINES, type Line, type Situacion, type Var } from './lines'
import { findHabit, getState, todayKey, type GameState } from './store'

export type Ctx = Partial<Record<Var, string | number>>
export type Spoken = { id: string; text: string; pose?: TalkPose }
export type Mood = 'sueno' | 'frio' | 'cansado'

const KEY = 'gauchito.v2.voice'
const DAY = 86_400_000
const REST_DAYS = 7
const REST_SHARE = 0.7
/** {nombre}: at most one line in this many. */
const NAME_EVERY = 4
/** A habit cheered by its name: one in this many. */
const HABIT_NAME_EVERY = 3
/** Longer names get a generic cheer. */
export const HABIT_NAME_MAX = 28
export const FIELD_MAX = 60
export const CLOSE_MAX = 110
/** Up-close and roomy bubbles (libreta, casita) may be up to CLOSE_MAX. */
const ROOMY: Situacion[] = ['racha', 'racha_nueva', 'libreta_hoy', 'libreta_uno', 'libreta_varios', 'libreta_completa', 'cobrado', 'casita', 'ropa', 'historia_nueva', 'historia_veces', 'historia_total']
export const maxLength = (l: Line) => (l.sup === 'cerca' || ROOMY.includes(l.s) ? CLOSE_MAX : FIELD_MAX)

/** `aboutYou.areas` → what {meta} says («para {meta}», «querías {meta}»). */
export const META: Record<string, string> = {
  familia: 'estar más con los tuyos',
  vinculos: 'ver más a tu gente',
  foco: 'ganar foco',
  rutina: 'armar una rutina',
  dormir: 'dormir mejor',
  cuerpo: 'moverte más',
  calma: 'andar más tranqui',
  confianza: 'confiar más en vos',
}

type Memory = {
  /** Line id → when it was last said (ms). */
  used: Record<string, number>
  /** Lines said so far, and the count when the last one with {nombre} was. */
  count: number
  nameAt: number
  /** Days the meta was remembered, and days a low mood showed. */
  metaDays: string[]
  moodDays: string[]
  /** When the last obra was finished (ms), for «cansado de la obra». */
  obraAt: number | null
}

const fresh = (): Memory => ({ used: {}, count: 0, nameAt: -NAME_EVERY, metaDays: [], moodDays: [], obraAt: null })

let memory: Memory = load()

function load(): Memory {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null
    if (raw) return { ...fresh(), ...JSON.parse(raw) }
  } catch {
    /* corrupted or blocked: every line rested */
  }
  return fresh()
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(memory))
  } catch {
    /* storage full or blocked: keep it in memory */
  }
}

/** Test-only (and «Reiniciar»): forget everything he said; `rnd` replaces Math.random. */
export function resetVoice(rnd?: () => number) {
  memory = fresh()
  session = { mood: undefined, exited: false }
  random = rnd ?? Math.random
  save()
}

let random = Math.random
/** The mood of this session: decided at the first greeting, gone after the first habit. */
let session: { mood: Mood | null | undefined; exited: boolean } = { mood: undefined, exited: false }

// ---- filling ----------------------------------------------------------

const VAR_RE = /\{(\w+)\}/g
export const varsOf = (t: string) => [...t.matchAll(VAR_RE)].map((m) => m[1] as Var)

/** The context every line can use: the player's name, the dog's, the meta. */
function baseCtx(s: GameState): Ctx {
  const areas = (s.aboutYou?.areas ?? []).filter((a) => META[a])
  return {
    nombre: s.playerName.trim(),
    perro: s.dog.name.trim(),
    meta: areas.length ? META[areas[Math.floor(random() * areas.length)]] : '',
  }
}

const fill = (t: string, ctx: Ctx) => t.replace(VAR_RE, (_, k: string) => String(ctx[k as Var] ?? ''))

function usable(l: Line, ctx: Ctx, at: Date, s: GameState): boolean {
  if (l.needs && !built(s, l.needs)) return false
  for (const v of varsOf(l.t)) {
    const x = ctx[v]
    if (x == null || x === '') return false
  }
  if (varsOf(l.t).includes('habito') && String(ctx.habito).length > HABIT_NAME_MAX) return false
  if (l.dow && !l.dow.includes(at.getDay())) return false
  if (l.dates) {
    const md = `${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`
    if (!l.dates.includes(md)) return false
  }
  const n = Number(ctx.dias ?? ctx.n)
  if (l.min != null && !(n >= l.min)) return false
  if (l.max != null && !(n <= l.max)) return false
  return true
}

/** An obra of the journey is built (seen finished). */
function built(s: GameState, obraId: string) {
  const i = JOURNEY.findIndex((j) => j.kind === 'build' && AREAS[j.area].obras[j.obra].id === obraId)
  return i >= 0 && i < s.jobsDone
}

/** Rested: never said, or said 7+ days ago with 70 % of its bag said after it. */
function rested(l: Line, bag: Line[], t: number) {
  const at = memory.used[l.id]
  if (at == null) return true
  if (t - at < REST_DAYS * DAY) return false
  const after = bag.filter((o) => (memory.used[o.id] ?? -1) > at).length
  return after >= REST_SHARE * (bag.length - 1)
}

/** The game's "now", with the test menu's extra days. */
function clockDate(s: GameState) {
  return new Date(now() + s.dayOffset * DAY)
}

/** The lines of a situation that could be said right now (missing variables etc. out). */
export function candidates(situacion: Situacion, ctx: Ctx = {}, s: GameState = getState()): Line[] {
  const full = { ...baseCtx(s), ...ctx }
  const at = clockDate(s)
  return LINES.filter((l) => l.s === situacion && usable(l, full, at, s))
}

/**
 * Chooses and records a line of a situation, or null when none can be said (a variable
 * missing in all of them). Dated and weekday lines are preferred when they apply.
 */
export function speak(situacion: Situacion, ctx: Ctx = {}, s: GameState = getState()): Spoken | null {
  const full = { ...baseCtx(s), ...ctx }
  const at = clockDate(s)
  let bag = LINES.filter((l) => l.s === situacion && usable(l, full, at, s))
  if (!bag.length) return null
  // {nombre} at most one line in four (when there is anything else to say)
  if (memory.count - memory.nameAt < NAME_EVERY) {
    const noName = bag.filter((l) => !varsOf(l.t).includes('nombre'))
    if (noName.length) bag = noName
  }
  // a milestone or a date beats the general lines
  const special = bag.filter((l) => l.dates || l.dow || (l.min != null && l.min === l.max))
  if (special.length) bag = special
  const t = now()
  const pool = bag.filter((l) => rested(l, bag, t))
  let line: Line
  if (pool.length) {
    // at random, the oldest weighing more (never said weighs most)
    const w = pool.map((l) => (memory.used[l.id] == null ? REST_DAYS * 4 : Math.min(REST_DAYS * 4, (t - memory.used[l.id]) / DAY)))
    let r = random() * w.reduce((a, b) => a + b, 0)
    line = pool[pool.length - 1]
    for (let i = 0; i < pool.length; i++) {
      r -= w[i]
      if (r < 0) {
        line = pool[i]
        break
      }
    }
  } else {
    line = bag.reduce((a, b) => ((memory.used[a.id] ?? 0) <= (memory.used[b.id] ?? 0) ? a : b))
  }
  memory.used[line.id] = t
  memory.count++
  if (varsOf(line.t).includes('nombre')) memory.nameAt = memory.count
  save()
  return { id: line.id, text: fill(line.t, full), pose: line.pose }
}

/** Just the text (empty when nothing can be said, which the bank never lets happen). */
export const say = (situacion: Situacion, ctx: Ctx = {}) => speak(situacion, ctx)?.text ?? ''

// ---- moods --------------------------------------------------------------

/** Days with something done, counting today: the first three never get a low mood. */
function playedDays(s: GameState, today: string) {
  return new Set([...s.mates, ...Object.keys(s.completions).filter((d) => s.completions[d].length), today]).size
}

const weekOf = (day: string) => {
  const d = new Date(`${day}T12:00:00`)
  const monday = new Date(d.getTime() - ((d.getDay() + 6) % 7) * DAY)
  return monday.toISOString().slice(0, 10)
}

/** The low mood this moment allows, if any (doc 06 «Estados bajos»). Pure: records nothing. */
export function moodNow(s: GameState = getState()): Mood | null {
  const today = todayKey(s)
  if (playedDays(s, today) <= 3) return null
  // never on a day back after a while, nor on a rescue day
  if (s.dayStart?.day === today && (s.dayStart.away || s.dayStart.rescue)) return null
  if (memory.moodDays.includes(today)) return null
  if (memory.moodDays.filter((d) => weekOf(d) === weekOf(today)).length >= 2) return null
  const at = clockDate(s)
  const h = at.getHours() + at.getMinutes() / 60
  if (memory.obraAt != null && s.jobsDone >= 2 && now() - memory.obraAt < 2 * 60 * 60 * 1000 && now() >= memory.obraAt) return 'cansado'
  // the pampa's winter: June to August
  if ([5, 6, 7].includes(at.getMonth()) && h < 10) return 'frio'
  if (h < 7.5 || h >= 23) return 'sueno'
  return null
}

/** This session's mood (null: none, or gone after the first habit). */
export const sessionMood = (): Mood | null => (session.exited ? null : (session.mood ?? null))

/** A new session (the app opened, or came back after a long while): the mood is decided again. */
export function startSession() {
  session = { mood: undefined, exited: false }
}

/** Test menu: this session in a low mood, whatever the clock says (not recorded). */
export function forceMood(mood: Mood | null) {
  session = { mood, exited: false }
}

/** The mood lifts without its line (the habit had a bigger moment to celebrate). */
export function endMood() {
  session.exited = true
}

/** The obra just finished at `at` (ms): for «cansado de la obra». */
export function noteObraDone(at: number) {
  memory.obraAt = at
  save()
}

// ---- the moments ----------------------------------------------------------

/**
 * What he says when the app opens: his low mood, if today allows one (it then lasts the
 * session), a date or the weekday now and then, otherwise hello by the hour.
 */
export function greeting(s: GameState = getState()): Spoken | null {
  if (session.mood === undefined) {
    const mood = moodNow(s)
    session = { mood, exited: false }
    if (mood) {
      memory.moodDays = [...memory.moodDays.slice(-13), todayKey(s)]
      save()
      return speak(mood, {}, s)
    }
  } else if (sessionMood()) return speak(sessionMood()!, {}, s)
  const dated = candidates('fecha', {}, s)
  if (dated.length && dated.some((l) => !memory.used[l.id] || now() - memory.used[l.id] > DAY)) return speak('fecha', {}, s)
  if (random() < 0.3) {
    const wd = speak('dia_semana', {}, s)
    if (wd) return wd
  }
  const h = clockDate(s).getHours()
  return speak(h >= 5 && h < 13 ? 'saludo_manana' : h >= 13 && h < 20 ? 'saludo_tarde' : 'saludo_noche', {}, s)
}

/** Tapping him in the field: always a line (his mood's, while it lasts). */
export function tapLine(s: GameState = getState()): string {
  const mood = sessionMood()
  return (mood && random() < 0.5 && speak(mood, {}, s)?.text) || say('toque')
}

/**
 * The cheer after a habit: the low mood lifting, the first time ever, the meta now and then
 * (1 a day, 2 a week), the habit by its name one time in three, or a plain one.
 */
export function praise(habitId: string, firstTime: boolean, s: GameState = getState()): string {
  const habito = findHabit(s, habitId).name.trim()
  const mood = sessionMood()
  if (mood) {
    session.exited = true
    const out = say(`salida_${mood}` as Situacion)
    if (out) return out
  }
  if (firstTime) {
    const out = say('primera_vez', { habito })
    if (out) return out
  }
  const today = todayKey(s)
  const metaOk = !memory.metaDays.includes(today) && memory.metaDays.filter((d) => weekOf(d) === weekOf(today)).length < 2
  if (metaOk && baseCtx(s).meta && random() < 0.25) {
    const out = say('meta')
    if (out) {
      memory.metaDays = [...memory.metaDays.slice(-13), today]
      save()
      return out
    }
  }
  if (random() < 1 / HABIT_NAME_EVERY) {
    const out = say('habito_nombre', { habito })
    if (out) return out
  }
  return say('habito')
}
