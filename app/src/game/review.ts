// The weekly review: what last week looked like, and the ONE change Paucho proposes. Once a week,
// on the first open of a new week, after the mate and the streak's celebration.
// Everything here is read from the save; the answers are written by store.ts (`answerReview`).
import { BASICS, FIRST_SIZE, HABIT_FAMILIES } from './content'
import { EVERY_DAY, isDaily, sortDays, UNITS, type Goal } from './plans'
import { addDays, finished, MAX_TIMES, planOf, timesDone, todayKey, weekday, type GameState, type HabitPlan, type ReviewKind } from './store'

/** Under this, two weeks in a row, a habit is asking to be made easier. */
export const LOW = 0.4
/** From this, both weeks, it is ready for a bit more. */
export const HIGH = 0.85
/** A proposal turned down is not made again for this long. */
export const REFUSED_DAYS = 28
/** Fewer days with a habit than this in the week: there is nothing to review. */
export const MIN_ACTIVE_DAYS = 3
/** A week counts for a habit if it was in the list, as it is now, at least this many of its days. */
const MIN_WEEK_DAYS = 5
/** Glasses, times… a habit is never raised past this. */
const TIMES_TOP = Math.min(8, MAX_TIMES)

/** done, some of its times, «Hoy no puedo», not done, or not its day. */
export type Mark = 'done' | 'some' | 'skip' | 'miss' | 'off'
export const MARK_LABEL: Record<Mark, string> = { done: 'hecho', some: 'a medias', skip: 'hoy no pude', miss: 'sin marcar', off: 'libre' }
export type Proposal = { kind: ReviewKind; id: string; /** The new plan… */ plan?: HabitPlan; /** …or the habit that takes its place. */ other?: string }
export type ReviewRow = { id: string; marks: Mark[]; done: number }

export const mondayOf = (day: string) => addDays(day, -((weekday(day) + 6) % 7))
const weekFrom = (monday: string) => Array.from({ length: 7 }, (_, i) => addDays(monday, i))
/** The seven days of the week before this one. */
export const lastWeek = (s: GameState) => weekFrom(addDays(mondayOf(todayKey(s)), -7))

const activeDays = (s: GameState, days: string[]) => days.filter((d) => s.completions[d]?.length).length

/** The review is waiting: a new week, not offered yet, and enough of the last one to look at. */
export const reviewDue = (s: GameState) =>
  s.onboarded && s.review.week !== mondayOf(todayKey(s)) && activeDays(s, lastWeek(s)) >= MIN_ACTIVE_DAYS

export function markOf(s: GameState, id: string, day: string): Mark {
  if (finished(s, id, day)) return 'done'
  if (s.skips[day]?.includes(id)) return 'skip'
  if (timesDone(s, id, day)) return 'some'
  if (day < (s.planSince[id] ?? day) || !planOf(s, id).days.includes(weekday(day))) return 'off'
  return 'miss'
}

/** Last week, habit by habit, and how many were done against the week before. */
export function weekReview(s: GameState) {
  const days = lastWeek(s)
  const before = days.map((d) => addDays(d, -7))
  const count = (id: string, ds: string[]) => ds.filter((d) => finished(s, id, d)).length
  const rows: ReviewRow[] = s.habits
    .filter((id) => (s.planSince[id] ?? days[6]) <= days[6] || days.some((d) => timesDone(s, id, d)))
    .map((id) => ({ id, marks: days.map((d) => markOf(s, id, d)), done: count(id, days) }))
  const total = rows.reduce((n, r) => n + r.done, 0)
  const more = activeDays(s, before) ? total - rows.reduce((n, r) => n + count(r.id, before), 0) : 0
  // what he congratulates you on: the most done, the basics last
  const best = [...rows].sort((a, b) => Number(BASICS.includes(a.id)) - Number(BASICS.includes(b.id)) || b.done - a.done)[0]
  return { rows, total, more, best }
}

/** How much of a habit was done in a week (0–1), or null when that week can't say. */
export function weekRate(s: GameState, id: string, monday: string): number | null {
  const since = s.planSince[id]
  const days = weekFrom(monday).filter((d) => since && d >= since)
  if (days.length < MIN_WEEK_DAYS) return null
  const plan = planOf(s, id)
  const marks = days.map((d) => markOf(s, id, d))
  const due = days.filter((_, i) => marks[i] !== 'skip' && marks[i] !== 'off')
  return due.length ? due.reduce((n, d) => n + Math.min(1, timesDone(s, id, d) / plan.times), 0) / due.length : null
}

/** The days it always happens, when the misses are always on the others. */
function goodDays(s: GameState, id: string, mondays: string[]): number[] | null {
  const never: number[] = []
  const always: number[] = []
  const mixed: number[] = []
  for (let i = 0; i < 7; i++) {
    const marks = mondays.map((m) => markOf(s, id, addDays(m, i)))
    if (marks.every((m) => m === 'off')) continue
    const wd = (i + 1) % 7
    if (marks.every((m) => m === 'miss')) never.push(wd)
    else if (marks.every((m) => m === 'done' || m === 'some')) always.push(wd)
    else mixed.push(wd)
  }
  return never.length >= 2 && always.length >= 2 && mixed.length <= 1 ? [...always, ...mixed] : null
}

const half = (n: number) => Math.max(1, Math.ceil(n / 2))
/** Days well spread, for when the past doesn't say which are the good ones. */
const SPREAD = [1, 3, 5, 2, 4, 6, 0]

/** The rung under or over a size. */
function rung(goal: Goal, dir: 1 | -1): Goal | null {
  const { rungs } = UNITS[goal.unit]
  const n = dir > 0 ? rungs.find((x) => x > goal.n) : rungs.findLast((x) => x < goal.n)
  return n ? { ...goal, n } : null
}

/** `n` of its days: the ones it was done most in the last two weeks. */
function bestDays(s: GameState, id: string, days: number[], n: number) {
  const monday = mondayOf(todayKey(s))
  const done = (wd: number) => [-14, -7].filter((w) => finished(s, id, addDays(monday, w + EVERY_DAY.indexOf(wd)))).length
  return sortDays(SPREAD.filter((d) => days.includes(d)).sort((a, b) => done(b) - done(a)).slice(0, n))
}

function easier(s: GameState, id: string): HabitPlan | null {
  const plan = planOf(s, id)
  if (plan.times > 1) return { ...plan, times: half(plan.times) }
  const goal = plan.goal && rung(plan.goal, -1)
  if (goal) return { ...plan, goal }
  if (plan.days.length <= 1) return null
  return { ...plan, days: bestDays(s, id, plan.days, isDaily(plan) ? 3 : half(plan.days.length)) }
}

function harder(s: GameState, id: string): HabitPlan | null {
  const plan = planOf(s, id)
  if (plan.goal) {
    const goal = rung(plan.goal, 1)
    if (goal) return { ...plan, goal }
  }
  if (plan.times > 1) return plan.times < TIMES_TOP ? { ...plan, times: plan.times + 1 } : null
  // a day more, unless he and you already chose which ones it goes well on
  if (!isDaily(plan)) {
    const chosen = s.review.log.some((a) => a.yes && a.id === id && a.kind === 'dias')
    const more = SPREAD.find((d) => !plan.days.includes(d))
    return !chosen && more != null && plan.days.length < 6 ? { ...plan, days: sortDays([...plan.days, more]) } : null
  }
  // no size yet: give it one
  return !plan.goal && FIRST_SIZE[id] ? { ...plan, goal: FIRST_SIZE[id] } : null
}

/**
 * The one change he proposes, or null (then he just congratulates you). It looks at the last two
 * weeks, the habit that costs most first; nothing is raised while another one is struggling.
 */
export function proposalFor(s: GameState): Proposal | null {
  const today = todayKey(s)
  const mondays = [-14, -7].map((n) => addDays(mondayOf(today), n))
  if (mondays.some((m) => activeDays(s, weekFrom(m)) < MIN_ACTIVE_DAYS)) return null
  const refused = (id: string, kind: ReviewKind) => s.review.log.some((a) => !a.yes && a.id === id && a.kind === kind && today < addDays(a.day, REFUSED_DAYS))
  const loosened = (id: string) => s.review.log.some((a) => a.yes && a.id === id && a.kind === 'aflojar')
  const judged = s.habits
    .map((id) => ({ id, weeks: mondays.map((m) => weekRate(s, id, m)) }))
    .filter((h): h is { id: string; weeks: number[] } => h.weeks.every((w) => w != null))
    .map((h) => ({ ...h, rate: (h.weeks[0] + h.weeks[1]) / 2 }))
    .sort((a, b) => a.rate - b.rate)

  for (const { id, rate } of judged) {
    if (rate >= HIGH) break
    if (BASICS.includes(id)) continue
    const low = rate < LOW
    const stuck = low && (loosened(id) || !easier(s, id))
    if (stuck) {
      const other = HABIT_FAMILIES.find((f) => f.includes(id))?.find((h) => !s.habits.includes(h))
      if (other && !refused(id, 'cambiar')) return { kind: 'cambiar', id, other }
      if (!refused(id, 'pausar') && s.habits.length > 1) return { kind: 'pausar', id }
      continue
    }
    const days = goodDays(s, id, mondays)
    if (days && !refused(id, 'dias')) return { kind: 'dias', id, plan: { ...planOf(s, id), days: sortDays(days) } }
    const plan = low ? easier(s, id) : null
    if (plan && !refused(id, 'aflojar')) return { kind: 'aflojar', id, plan }
  }

  if (judged.some((h) => h.rate < LOW)) return null
  for (const { id, weeks } of [...judged].reverse()) {
    if (weeks.some((w) => w < HIGH) || BASICS.includes(id) || refused(id, 'subir')) continue
    const plan = harder(s, id)
    if (plan) return { kind: 'subir', id, plan }
  }
  return null
}

export type DemoKind = 'aflojar' | 'dias' | 'subir'
/** The test menu's: this save with two made-up weeks (never saved), so each proposal can be seen. */
export function demoReview(s: GameState, kind: DemoKind): GameState {
  // Monday to Sunday, two weeks: x done, . not, z «Hoy no puedo»
  const past: Record<string, string> = {
    dientes: 'xx.xx.xxxxxxxx',
    leer: kind === 'subir' ? 'xxxzxxxxxxxx.x' : 'xx.xx..xx.xx.x',
    agua: 'xxx.x.x.xxxx.x',
    dormir: kind === 'dias' ? 'xxxx...xxxx...' : 'x.xxx.xxx.xx.x',
    ejercicio: kind === 'aflojar' ? '.x............' : '.x.x....x.x...',
  }
  const habits = Object.keys(past)
  const start = addDays(mondayOf(todayKey(s)), -14)
  const completions: Record<string, string[]> = {}
  const skips: Record<string, string[]> = {}
  for (const id of habits)
    [...past[id]].forEach((c, i) => {
      const day = addDays(start, i)
      if (c === 'x') (completions[day] ??= []).push(...Array<string>(id === 'agua' ? 4 : 1).fill(id))
      if (c === 'z') (skips[day] ??= []).push(id)
    })
  return {
    ...s,
    habits,
    completions,
    skips,
    planSince: Object.fromEntries(habits.map((id) => [id, start])),
    habitPlans: {
      leer: { times: 1, days: EVERY_DAY, goal: { n: 10, unit: 'pag' } },
      agua: { times: 4, days: EVERY_DAY },
      ejercicio: { times: 1, days: kind === 'aflojar' ? [1, 2, 4, 5] : [2, 4], goal: { n: kind === 'aflojar' ? 20 : 30, unit: 'min' } },
    },
    review: { week: null, log: [] },
  }
}
