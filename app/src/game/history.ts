// What a habit has behind it: the last seven days, its months, and the numbers Paucho tells.
// All of it is read from the save, which keeps every day.
import { addDays, finished, planOf, timesDone, todayKey, weekday, type GameState } from './store'
import { goalText } from './plans'
import { markOf, mondayOf, type Mark } from './review'

/** A day as shown: today with something still to do isn't a miss. */
export type DayMark = Mark | 'today'

export function dayMark(s: GameState, id: string, day: string): DayMark {
  const m = markOf(s, id, day)
  return m === 'miss' && day === todayKey(s) ? 'today' : m
}

/** The last seven days, today the last one. */
export const lastDays = (s: GameState) => Array.from({ length: 7 }, (_, i) => addDays(todayKey(s), i - 6))
const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
export const dayNames = (days: string[]) => days.map((d) => DAYS[weekday(d)])
/** «6 de 7»: done, out of the days it was its turn (`max`: an extra day doesn't count over its plan). */
export function weekCount(marks: DayMark[], max = 7) {
  const due = marks.filter((m) => m !== 'off' && m !== 'skip')
  return { done: Math.min(max, due.filter((m) => m === 'done').length), due: Math.min(max, due.length) }
}

/** All your habits in one day: every one done, some, none, or none to do. */
export function dayOfAll(s: GameState, day: string): DayMark {
  const marks = s.habits.map((id) => dayMark(s, id, day)).filter((m) => m !== 'off' && m !== 'skip')
  if (!marks.length) return 'off'
  if (marks.every((m) => m === 'done')) return 'done'
  if (marks.some((m) => m === 'done' || m === 'some')) return 'some'
  return day === todayKey(s) ? 'today' : 'miss'
}

/** The first day with something to show: its first time, or the day it joined the list. */
export function firstDayOf(s: GameState, id: string): string {
  const done = Object.keys(s.completions).filter((d) => s.completions[d].includes(id))
  return [...done, s.planSince[id] ?? todayKey(s)].sort()[0]
}

export type Stats = {
  /** Times ticked, ever. */
  times: number
  /** Days it was finished, ever. */
  days: number
  /** «170 páginas», counted since its goal is what it is now; null without a goal (or nothing yet). */
  total: { n: number; text: string; since: string | null } | null
  /** Most days in a row, for a habit of every day («Hoy no puedo» doesn't cut it). */
  run: number
  /** Its best week, for a habit of some days. */
  week: { done: number; of: number }
}

export function habitStats(s: GameState, id: string): Stats {
  const today = todayKey(s)
  const plan = planOf(s, id)
  const first = firstDayOf(s, id)
  const since = s.planSince[id] ?? first
  let times = 0
  let days = 0
  let counted = 0
  let run = 0
  let best = 0
  const weeks: Record<string, number> = {}
  for (let d = first; d <= today; d = addDays(d, 1)) {
    times += timesDone(s, id, d)
    if (finished(s, id, d)) {
      days++
      if (d >= since) counted++
      best = Math.max(best, ++run)
      const monday = mondayOf(d)
      weeks[monday] = (weeks[monday] ?? 0) + 1
    } else if (d !== today && !s.skips[d]?.includes(id) && plan.days.includes(weekday(d))) run = 0
  }
  const n = plan.goal ? Math.round(plan.goal.n * counted * 100) / 100 : 0
  return {
    times,
    days,
    total: plan.goal && n ? { n, text: goalText(plan.goal, n), since: counted < days ? since : null } : null,
    run: best,
    week: { done: Math.min(plan.days.length, Math.max(0, ...Object.values(weeks))), of: plan.days.length },
  }
}

/** A cell of the month: before it began or still to come, it says nothing. */
export type Cell = { day: string; n: number; mark: DayMark | 'none' } | null
export type Week = { cells: Cell[]; done: number; of: number }
/** `month` is «2026-12». Weeks from Monday; `done` counts the whole week, also its days of another month. */
export function monthWeeks(s: GameState, id: string, month: string): Week[] {
  const today = todayKey(s)
  const first = firstDayOf(s, id)
  const plan = planOf(s, id)
  const weeks: Week[] = []
  for (let monday = mondayOf(`${month}-01`); monday.slice(0, 7) <= month; monday = addDays(monday, 7)) {
    const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
    weeks.push({
      cells: days.map((day) =>
        day.slice(0, 7) !== month ? null : { day, n: Number(day.slice(8)), mark: day > today || day < first ? 'none' : dayMark(s, id, day) },
      ),
      done: Math.min(plan.days.length, days.filter((d) => d <= today && finished(s, id, d)).length),
      of: plan.days.length,
    })
  }
  return weeks
}
export const addMonths = (month: string, n: number) => {
  const [y, m] = month.split('-').map(Number)
  const at = y * 12 + m - 1 + n
  return `${Math.floor(at / 12)}-${String((at % 12) + 1).padStart(2, '0')}`
}
