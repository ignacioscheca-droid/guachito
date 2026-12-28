// The history per habit: its marks, its numbers and its months.
import { beforeEach, describe, expect, it } from 'vitest'
import { addDays, newGame, patch, setTime } from '../test/helpers'
import { addMonths, dayMark, dayOfAll, firstDayOf, habitStats, lastDays, monthWeeks, weekCount } from './history'
import { DEFAULT_PLAN, getState, type HabitPlan } from './store'

const START = '2026-03-02' // a Monday

/** Days from START (x done, . not, z «Hoy no puedo»); the last one is today. */
function past(id: string, days: string, plan: Partial<HabitPlan> = {}, since = START) {
  newGame({ day: START, habits: [id] })
  const completions: Record<string, string[]> = {}
  const skips: Record<string, string[]> = {}
  ;[...days].forEach((c, i) => {
    const n = c === 'x' ? (plan.times ?? 1) : Number(c) || 0
    if (n) completions[addDays(START, i)] = Array<string>(n).fill(id)
    if (c === 'z') skips[addDays(START, i)] = [id]
  })
  setTime(addDays(START, days.length - 1), 9)
  patch({ completions, skips, habitPlans: { [id]: { ...DEFAULT_PLAN, ...plan } }, planSince: { [id]: since } })
  return getState()
}
beforeEach(() => newGame())

describe('the last seven days', () => {
  it('end today, which is never a miss while it lasts', () => {
    const s = past('leer', 'xx.xxxz.')
    const marks = lastDays(s).map((d) => dayMark(s, 'leer', d))
    expect(marks).toEqual(['done', 'miss', 'done', 'done', 'done', 'skip', 'today'])
    expect(weekCount(marks)).toEqual({ done: 4, due: 6 })
  })
  it('say nothing of the days before it began', () => {
    const s = past('leer', 'xx')
    expect(lastDays(s).map((d) => dayMark(s, 'leer', d))).toEqual(['off', 'off', 'off', 'off', 'off', 'done', 'done'])
  })
  it('put all your habits in one mark a day', () => {
    past('leer', 'xx.')
    patch({ habits: ['leer', 'agua'], completions: { [START]: ['leer', 'agua'], [addDays(START, 1)]: ['leer'] }, habitPlans: {}, planSince: { leer: START, agua: START } })
    expect([0, 1, 2].map((i) => dayOfAll(getState(), addDays(START, i)))).toEqual(['done', 'some', 'today'])
  })
})

describe('its numbers', () => {
  it('count times, the total of its goal and the best run, which «Hoy no puedo» does not cut', () => {
    const s = past('leer', 'xxzxx.xx', { goal: { n: 10, unit: 'pag' } })
    expect(habitStats(s, 'leer')).toMatchObject({ times: 6, days: 6, total: { n: 60, text: '60 páginas', since: null }, run: 4 })
  })
  it('today still to do does not cut the run', () => {
    expect(habitStats(past('leer', 'xxx.'), 'leer').run).toBe(3)
  })
  it('the total starts over when the goal changed', () => {
    const s = past('leer', 'xxxxx', { goal: { n: 20, unit: 'pag' } }, addDays(START, 3))
    expect(habitStats(s, 'leer')).toMatchObject({ times: 5, total: { n: 40, since: addDays(START, 3) } })
  })
  it('a habit of some days counts its best week, never over its days', () => {
    const s = past('ejercicio', 'x.xx....x..', { days: [1, 3] })
    expect(habitStats(s, 'ejercicio').week).toEqual({ done: 2, of: 2 })
    const week = [START, addDays(START, 2), addDays(START, 3)].map((d) => dayMark(s, 'ejercicio', d))
    expect(weekCount(week, 2)).toEqual({ done: 2, due: 2 })
  })
  it('several times a day: each one counts, the day only when all are done', () => {
    const s = past('agua', 'x2x', { times: 4 })
    expect(habitStats(s, 'agua')).toMatchObject({ times: 10, days: 2, total: null, run: 1 })
  })
  it('with nothing done yet', () => {
    expect(habitStats(past('leer', '.', { goal: { n: 10, unit: 'pag' } }), 'leer')).toMatchObject({ times: 0, total: null, run: 0 })
  })
})

describe('its months', () => {
  it('go from Monday, blank outside the month, before it began and after today', () => {
    const s = past('leer', 'x.x')
    const weeks = monthWeeks(s, 'leer', '2026-03')
    expect(weeks).toHaveLength(6)
    expect(weeks[0].cells.slice(0, 6)).toEqual(Array(6).fill(null)) // March 2026 begins on a Sunday
    expect(weeks[0].cells[6]).toMatchObject({ n: 1, mark: 'none' })
    expect(weeks[1].cells.map((c) => c?.mark)).toEqual(['done', 'miss', 'done', 'none', 'none', 'none', 'none'])
    expect(weeks[1].done).toBe(2)
  })
  it('start with its first day', () => {
    expect(firstDayOf(past('leer', '.xx', {}, addDays(START, 2)), 'leer')).toBe(addDays(START, 1))
    expect(addMonths('2026-01', -1)).toBe('2025-12')
    expect(addMonths('2026-12', 1)).toBe('2027-01')
  })
})
