// The weekly review: when it comes, how a week is read, and the one change Paucho proposes.
import { beforeEach, describe, expect, it } from 'vitest'
import { addDays, newGame, patch, setTime } from '../test/helpers'
import { demoReview, lastWeek, markOf, mondayOf, proposalFor, reviewDue, weekRate, weekReview } from './review'
import type { Goal } from './plans'
import { actions, DEFAULT_PLAN, findHabit, getState, planOf, type HabitPlan, type ReviewAnswer } from './store'

const START = '2026-03-02' // a Monday
const REVIEW = addDays(START, 14)

/** Two weeks from START (x done, . not, z «Hoy no puedo»), read on the Monday after them. */
function weeks(past: Record<string, string>, { plans = {}, log = [], since = {} }: { plans?: Record<string, HabitPlan>; log?: ReviewAnswer[]; since?: Record<string, string> } = {}) {
  const habits = Object.keys(past)
  newGame({ day: START, habits })
  const completions: Record<string, string[]> = {}
  const skips: Record<string, string[]> = {}
  for (const id of habits)
    [...past[id].replace(/ /g, '')].forEach((c, i) => {
      const day = addDays(START, i)
      const n = c === 'x' ? (plans[id]?.times ?? 1) : Number(c) || 0
      if (n) (completions[day] ??= []).push(...Array<string>(n).fill(id))
      if (c === 'z') (skips[day] ??= []).push(id)
    })
  setTime(REVIEW, 9)
  patch({ completions, skips, habitPlans: plans, planSince: { ...Object.fromEntries(habits.map((id) => [id, START])), ...since }, review: { week: null, log } })
  return getState()
}
const daily = (p: Partial<HabitPlan> = {}): HabitPlan => ({ ...DEFAULT_PLAN, ...p })
const on = (days: number[], p: Partial<HabitPlan> = {}) => daily({ days, ...p })
const pages = (n: number): Goal => ({ n, unit: 'pag' })
const OK = 'xxxxx.. xxxxx..'

beforeEach(() => newGame())

describe('when it comes', () => {
  it('once a week, from its first open, whatever day that is', () => {
    weeks({ leer: OK })
    expect(reviewDue(getState())).toBe(true)
    setTime(addDays(REVIEW, 2))
    expect(reviewDue(getState())).toBe(true)
    actions.reviewSeen(mondayOf(addDays(REVIEW, 2)))
    expect(reviewDue(getState())).toBe(false)
    setTime(addDays(REVIEW, 6))
    expect(reviewDue(getState())).toBe(false)
  })
  it('not in the first week, nor after a week with fewer than three days', () => {
    newGame({ day: addDays(START, 2) })
    expect(reviewDue(getState())).toBe(false)
    expect(reviewDue(weeks({ leer: 'xxxxxxx xx.....' }))).toBe(false)
    expect(reviewDue(weeks({ leer: '....... xxx....' }))).toBe(true)
  })
  it('weeks start on Monday, across years and the clock change', () => {
    expect(mondayOf('2027-01-03')).toBe('2026-12-28')
    expect(mondayOf('2026-03-30')).toBe('2026-03-30')
    weeks({ leer: OK })
    expect(lastWeek(getState())).toEqual(Array.from({ length: 7 }, (_, i) => addDays(START, 7 + i)))
  })
})

describe('reading the week', () => {
  it('counts what was done and how many more than the week before', () => {
    const w = weekReview(weeks({ dientes: 'xxxxxxx xxxxxxx', leer: 'xx..... xxxx...' }))
    expect([w.total, w.more]).toEqual([11, 2])
    // the basics are not what he congratulates you on
    expect(w.best.id).toBe('leer')
  })
  it('«Hoy no puedo» does not count against, and half done counts as half', () => {
    const s = weeks({ leer: 'xxxzzzz xxxx...', agua: '2222222 xxxxxxx' }, { plans: { agua: daily({ times: 4 }) } })
    expect(weekRate(s, 'leer', START)).toBe(1)
    expect(weekRate(s, 'agua', START)).toBe(0.5)
    expect(markOf(s, 'agua', START)).toBe('some')
  })
  it('only its days count, and one done on a free day adds', () => {
    const s = weeks({ ejercicio: '.x.x... .x.....' }, { plans: { ejercicio: on([2, 4, 6]) } })
    expect(markOf(s, 'ejercicio', START)).toBe('off')
    expect(weekRate(s, 'ejercicio', addDays(START, 7))).toBeCloseTo(1 / 3)
    expect(markOf(weeks({ ejercicio: 'x...... .......' }, { plans: { ejercicio: on([2]) } }), 'ejercicio', START)).toBe('done')
  })
})

describe('the proposal', () => {
  it('makes easier what stays under 40 %', () => {
    // its size first…
    const sized = { ejercicio: on([1, 2, 4], { goal: { n: 20, unit: 'min' } }) }
    expect(proposalFor(weeks({ leer: OK, ejercicio: '.x..... .x.....' }, { plans: sized }))).toMatchObject({ kind: 'aflojar', id: 'ejercicio', plan: { days: [1, 2, 4], goal: { n: 15 } } })
    // …then its days, keeping the ones it was done
    const p = proposalFor(weeks({ leer: OK, ejercicio: '.x..... ...x...' }, { plans: { ejercicio: on([1, 2, 4]) } }))
    expect(p).toMatchObject({ kind: 'aflojar', id: 'ejercicio', plan: { days: [2, 4] } })
  })
  it('halves the times a day, and turns every day into three days', () => {
    expect(proposalFor(weeks({ leer: OK, agua: '1111111 1111111' }, { plans: { agua: daily({ times: 4 }) } }))).toMatchObject({ kind: 'aflojar', plan: { times: 2 } })
    expect(proposalFor(weeks({ leer: OK, foco: 'x...... ...x...' }))).toMatchObject({ kind: 'aflojar', id: 'foco', plan: { days: [1, 3, 4] } })
  })
  it('leaves free the days that are always missed', () => {
    const p = proposalFor(weeks({ leer: OK.replaceAll('.', 'x'), dormir: 'xxxx... xxxx...' }))
    expect(p).toMatchObject({ kind: 'dias', id: 'dormir', plan: { days: [1, 2, 3, 4] } })
  })
  it('raises what goes well both weeks: its size, its days, or gives it a size', () => {
    const past = { leer: 'xxxxxxx xxxxx.x' }
    expect(proposalFor(weeks(past, { plans: { leer: daily({ goal: pages(10) }) } }))).toMatchObject({ kind: 'subir', plan: { goal: pages(15) } })
    expect(proposalFor(weeks(past))).toMatchObject({ kind: 'subir', plan: { goal: pages(10) } })
    expect(proposalFor(weeks({ ejercicio: 'x.x.x.. x.x.x..' }, { plans: { ejercicio: on([1, 3, 5]) } }))).toMatchObject({ kind: 'subir', plan: { days: [1, 2, 3, 5] } })
    // not back to the days you left free with him
    const log: ReviewAnswer[] = [{ day: addDays(START, -7), id: 'dormir', kind: 'dias', yes: true }]
    expect(proposalFor(weeks({ dormir: 'xxxx... xxxx...' }, { plans: { dormir: on([1, 2, 3, 4]) }, log }))).toBeNull()
  })
  it('never raises the basics, nor anything while another habit struggles', () => {
    expect(proposalFor(weeks({ dientes: 'xxxxxxx xxxxxxx' }))).toBeNull()
    const refusedAll: ReviewAnswer[] = [{ day: addDays(REVIEW, -7), id: 'foco', kind: 'aflojar', yes: false }]
    expect(proposalFor(weeks({ leer: 'xxxxxxx xxxxxxx', foco: 'x...... ...x...' }, { log: refusedAll }))).toBeNull()
  })
  it('never loosens, swaps or takes off a basic', () => {
    expect(proposalFor(weeks({ leer: 'x.xx.x. .xx.x.x', dientes: 'x.....x ..x....' }))).toBeNull()
    expect(proposalFor(weeks({ leer: 'x.xx.x. .xx.x.x', dientes: 'xxxx... xxxx...' }))).toBeNull()
  })
  it('says nothing in the middle, nor with less than two weeks to go by', () => {
    expect(proposalFor(weeks({ leer: 'x.xx.x. .xx.x.x' }))).toBeNull()
    expect(proposalFor(weeks({ leer: 'xxxxxxx xxxxxxx' }, { since: { leer: addDays(START, 5) } }))).toBeNull()
    expect(proposalFor(weeks({ leer: 'x...... xxxxxxx' }))).toBeNull()
  })
  it('does not insist for four weeks with what you turned down', () => {
    const past = { leer: 'xxxxxxx xxxxxxx' }
    const no = (days: number): ReviewAnswer[] => [{ day: addDays(REVIEW, -days), id: 'leer', kind: 'subir', yes: false }]
    expect(proposalFor(weeks(past, { log: no(21) }))).toBeNull()
    expect(proposalFor(weeks(past, { log: no(28) }))).toMatchObject({ kind: 'subir' })
  })
  it('still stuck after loosening: another of its kind, then a rest', () => {
    const past = { leer: 'xxxxx.. xxxxx..', ejercicio: '....... .......' }
    const plans = { ejercicio: on([2, 4]) }
    const loose: ReviewAnswer = { day: START, id: 'ejercicio', kind: 'aflojar', yes: true }
    expect(proposalFor(weeks(past, { plans, log: [loose] }))).toEqual({ kind: 'cambiar', id: 'ejercicio', other: 'estirarme' })
    expect(proposalFor(weeks(past, { plans, log: [loose, { day: START, id: 'ejercicio', kind: 'cambiar', yes: false }] }))).toEqual({ kind: 'pausar', id: 'ejercicio' })
  })
  it('the test menu shows each kind', () => {
    for (const kind of ['aflojar', 'dias', 'subir'] as const) expect(proposalFor(demoReview(getState(), kind))?.kind).toBe(kind)
  })
})

describe('the answer', () => {
  it('a change accepted starts the habit over: two weeks before the next one', () => {
    weeks({ leer: 'xxxxxxx xxxxxxx' }, { plans: { leer: daily({ goal: pages(10) }) } })
    const p = proposalFor(getState())!
    actions.setPlan(p.id, p.plan!)
    actions.answerReview({ id: p.id, kind: p.kind, yes: true })
    expect(findHabit(getState(), 'leer').name).toBe('Leer')
    expect(planOf(getState(), 'leer').goal).toEqual(pages(15))
    expect(getState().planSince.leer).toBe(REVIEW)
    expect(proposalFor(getState())).toBeNull()
  })
  it('swapping keeps the place in the list, its days, its hour and the past', () => {
    weeks({ leer: OK, ejercicio: '.x..... .......', foco: OK }, { plans: { ejercicio: on([2, 4], { hours: ['20:30'], remind: 10 }) } })
    actions.swapHabit('ejercicio', 'estirarme')
    const s = getState()
    expect(s.habits).toEqual(['leer', 'estirarme', 'foco'])
    expect(planOf(s, 'estirarme')).toEqual({ times: 1, days: [2, 4], goal: { n: 5, unit: 'min' }, hours: ['20:30'], remind: 10 })
    expect(s.planSince.estirarme).toBe(REVIEW)
    expect(s.completions[addDays(START, 1)]).toContain('ejercicio')
  })
  it('changing only the hour, the warning or the name is not a new plan', () => {
    weeks({ leer: OK })
    actions.setPlan('leer', daily({ hours: ['21:00'], remind: 0, name: 'Leer en la cama' }))
    expect(getState().planSince.leer).toBe(START)
  })
  it('a save from before takes each habit from the first day it was done', () => {
    weeks({ leer: '..xxxxx xxxxxxx', foco: '....... .......' })
    const old = JSON.parse(actions.exportData())
    delete old.planSince
    delete old.review
    expect(actions.importData(JSON.stringify(old))).toBe(true)
    expect(getState().planSince).toEqual({ leer: addDays(START, 2), foco: REVIEW })
    expect(getState().review).toEqual({ week: null, log: [] })
  })
})
