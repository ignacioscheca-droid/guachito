// A habit's plan: what it says, how old ones come over, and the plan the questionnaire builds.
import { beforeEach, describe, expect, it } from 'vitest'
import { addDays, DAY0, newGame, setTime } from '../test/helpers'
import { AREAS, buildPlan, othersOf, proposable } from './aboutYou'
import { HABITS, PROPOSED, STARTER_GOALS } from './content'
import { DEFAULT_PLAN, EVERY_DAY, momentAt, planLine, stepAmount, tickHint, tidy, type HabitPlan } from './plans'
import { actions, findHabit, getState, planOf } from './store'

beforeEach(() => newGame())
const plan = (p: Partial<HabitPlan>) => tidy({ ...DEFAULT_PLAN, ...p })

describe('what it says', () => {
  it('in a line: how much, its days, its hour', () => {
    expect(planLine(plan({}))).toBe('Todos los días')
    expect(planLine(plan({ goal: { n: 10, unit: 'min' }, days: [4, 2], hours: ['18:30'] }))).toBe('10 minutos · Mar y Jue · 18:30')
    expect(planLine(plan({ times: 3, days: [1, 2, 3, 4, 5], hours: ['16:00', '09:00'] }))).toBe('3 veces por día · Lunes a viernes · 09:00 y 16:00')
    expect(planLine(plan({ days: [0] }))).toBe('Domingos')
    expect(planLine(plan({ days: [5, 1, 3] }))).toBe('Lun, Mié y Vie')
  })
  it('how it is ticked', () => {
    expect(tickHint(plan({}))).toBe('Lo marcás una vez y listo.')
    expect(tickHint(plan({ times: 8 }))).toBe('Cada vez suma, hasta llegar a 8.')
    expect(tickHint(plan({ goal: { n: 8000, unit: 'pasos' } }))).toBe('Lo marcás una vez, cuando llegás a los 8.000 pasos.')
    expect(tickHint(plan({ goal: { n: 1, unit: 'hs' } }))).toBe('Lo marcás una vez, cuando llegás a la hora.')
  })
  it('− and + go by whole steps, never to zero', () => {
    const go = (n: number, dir: 1 | -1) => stepAmount(plan({ goal: { n, unit: 'min' } }), dir).goal!.n
    expect([go(10, 1), go(12, 1), go(12, -1), go(5, -1), go(1, -1), go(1, 1)]).toEqual([15, 15, 10, 1, 1, 5])
    expect(stepAmount(plan({}), -1).times).toBe(1)
  })
  it('Home groups it by the hour of its next time', () => {
    const p = plan({ times: 3, hours: ['09:00', '15:00', '21:00'] })
    expect([0, 1, 2].map((n) => momentAt(p, n))).toEqual(['morning', 'afternoon', 'night'])
    expect(momentAt(plan({}))).toBe('any')
    expect(momentAt(plan({ hours: ['00:30'] }))).toBe('night')
  })
  it('one hour unless it is done several times, and no warning without an hour', () => {
    expect(plan({ hours: ['10:00', '16:00'] }).hours).toEqual(['10:00'])
    expect(plan({ times: 2, hours: ['10:00', '16:00', '20:00'] }).hours).toEqual(['10:00', '16:00'])
    expect(plan({ remind: 0 }).remind).toBeUndefined()
  })
})

describe('a save from before', () => {
  const load = (habitPlans: object, habits = ['leer', 'ejercicio', 'agua', 'caminar', 'dientes']) => {
    const old = { ...JSON.parse(actions.exportData()), habits, habitPlans, planSince: Object.fromEntries(habits.map((id) => [id, DAY0])) }
    setTime(addDays(DAY0, 9))
    expect(actions.importData(JSON.stringify(old))).toBe(true)
    return getState()
  }
  it('keeps its habits, days, size and moment', () => {
    const daily = { kind: 'daily' }
    const s = load({
      leer: { times: 1, when: daily, moment: 'night', amount: 15 },
      ejercicio: { times: 1, when: { kind: 'week', times: 3 }, moment: 'any', amount: 20 },
      agua: { times: 4, when: { kind: 'days', days: [1, 3] }, moment: 'morning' },
    })
    expect(s.habits).toHaveLength(5)
    expect(planOf(s, 'leer')).toEqual({ times: 1, days: EVERY_DAY, goal: { n: 15, unit: 'pag' }, hours: ['21:00'] })
    expect(planOf(s, 'ejercicio')).toEqual({ times: 1, days: [1, 3, 5], goal: { n: 20, unit: 'min' } })
    expect(planOf(s, 'agua')).toEqual({ times: 4, days: [1, 3], hours: ['09:00'] })
    // its size was in the name
    expect(planOf(s, 'caminar').goal).toEqual({ n: 10, unit: 'min' })
    expect(planOf(s, 'dientes')).toEqual(DEFAULT_PLAN)
    // N times a week had no days to judge by: it starts over for the review
    expect(s.planSince).toMatchObject({ leer: DAY0, ejercicio: addDays(DAY0, 9), agua: DAY0 })
  })
  it('comes over once: loading it again changes nothing', () => {
    load({ leer: { times: 1, when: { kind: 'week', times: 2 }, moment: 'night' } })
    const raw = actions.exportData()
    setTime(addDays(DAY0, 12))
    actions.importData(raw)
    expect(actions.exportData()).toBe(raw)
  })
})

describe('the questionnaire', () => {
  const known = new Set([...HABITS, ...STARTER_GOALS].map((h) => h.id))
  it('only proposes habits that exist, and every answer has one', () => {
    expect(proposable().filter((id) => !known.has(id))).toEqual([])
    expect(Object.keys(PROPOSED).filter((id) => !known.has(id))).toEqual([])
    expect(AREAS.every((a) => a.answers.length === 4)).toBe(true)
    expect(known.size).toBe(HABITS.length + STARTER_GOALS.length)
  })
  it('builds six, two of them for the first area, whatever you answer', () => {
    for (const a of AREAS)
      for (const b of AREAS)
        for (const c of AREAS) {
          if (new Set([a, b, c]).size < 3) continue
          for (const i of [0, 1, 2, 3]) {
            const p = buildPlan({ areas: [a.id, b.id, c.id], [a.id]: [a.answers[i].id], [b.id]: [b.answers[i].id], [c.id]: [c.answers[i].id] })
            expect(p.map((x) => x.group)).toEqual([a.id, a.id, b.id, c.id, 'simples', 'simples'])
            expect(new Set(p.map((x) => x.id)).size).toBe(6)
          }
        }
  })
  it('the answer sets the size too', () => {
    const p = buildPlan({ areas: ['cuerpo', 'calma', 'foco'], cuerpo: ['mucho'], calma: ['aire'], foco: ['leer'] })
    expect(planLine(p[0].plan)).toBe('20 minutos · Lun, Mié y Vie')
    expect(planLine(p[3].plan)).toBe('10 páginas · Todos los días')
  })
  it('offers at least three others of each kind, none already in the plan', () => {
    for (const a of AREAS) {
      const mine = buildPlan({ areas: [a.id], [a.id]: [a.answers[0].id] }).map((x) => x.id)
      const others = othersOf(a.id, mine).map((x) => x.id)
      expect(others.length).toBeGreaterThanOrEqual(3)
      expect(others.filter((id) => mine.includes(id))).toEqual([])
    }
    expect(othersOf('simples', ['levantarme', 'dientes'])).toHaveLength(4)
  })
  it('saves your own habits and the names you changed', () => {
    actions.debugReset()
    actions.finishOnboarding({ name: 'Paucho', playerName: 'Lu', habits: ['levantarme', 'mio1', 'leer'], aboutYou: { areas: ['foco'] }, streakGoal: 7, customHabits: [{ id: 'mio1', name: 'Tocar la guitarra', emoji: '🎸' }], habitPlans: { leer: plan({ name: 'Leer en la cama' }) } })
    expect(findHabit(getState(), 'mio1').name).toBe('Tocar la guitarra')
    expect(findHabit(getState(), 'leer').name).toBe('Leer en la cama')
  })
})
