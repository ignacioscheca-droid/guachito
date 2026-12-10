import { describe, expect, it } from 'vitest'
import { addDays, emptyHub, hello, HubError, NUDGES, run, type HubData, type Note, type Op } from './duoHub'

const T0 = Date.parse('2026-12-10T10:00:00Z')
const D = '2026-12-10'

function setup() {
  const h = emptyHub()
  hello(h, 'lu', 'k1', 'Lu', null)
  hello(h, 'caro', 'k2', 'Caro', null)
  let seed = 0.1
  const rand = () => (seed = (seed * 9301 + 0.49297) % 1)
  const notes: Note[] = []
  const as = (who: 'lu' | 'caro', o: Op, now = T0) => run(h, who, who === 'lu' ? 'k1' : 'k2', o, now, rand, notes)
  return { h, as, notes }
}

/** Lu invites, Caro opens the link and accepts: their racha de a dos. */
function pair(day = D) {
  const t = setup()
  const { code } = t.as('lu', { op: 'invite', day })
  t.as('caro', { op: 'see', code: code! })
  t.as('caro', { op: 'accept', code: code!, day })
  const id = Object.keys(t.h.duos)[0]
  return { ...t, id }
}
const both = (as: ReturnType<typeof setup>['as'], day: string) => {
  as('lu', { op: 'mate', day })
  as('caro', { op: 'mate', day })
}
const duoOf = (h: HubData) => Object.values(h.duos)[0]

describe('rachas de a dos', () => {
  it('an invite waits in the friend’s list once they open the link, and is used once', () => {
    const t = setup()
    const { code } = t.as('lu', { op: 'invite', day: D })
    expect(code).toMatch(/^[A-Z2-9]{6}$/)
    expect(t.as('lu', { op: 'state', day: D }).view!.invitesOut).toEqual([{ code, to: null }])
    expect(t.as('caro', { op: 'see', code: code! }).from).toBe('Lu')
    expect(t.as('caro', { op: 'state', day: D }).view!.invitesIn).toEqual([{ code, from: 'Lu' }])
    t.as('caro', { op: 'accept', code: code!, day: D })
    expect(() => t.as('caro', { op: 'accept', code: code!, day: D })).toThrow(HubError)
    expect(t.notes.map((n) => [n.to, n.body])).toEqual([['lu', '¡Caro aceptó! Ya van de a dos 🧉']])
  })

  it('an invite runs out after 7 days, and you cannot accept your own', () => {
    const t = setup()
    const { code } = t.as('lu', { op: 'invite', day: D })
    expect(() => t.as('lu', { op: 'accept', code: code!, day: D })).toThrow(HubError)
    expect(() => t.as('caro', { op: 'accept', code: code!, day: D }, T0 + 7 * 86_400_000)).toThrow(HubError)
  })

  it('a day counts only when both cebaron, and the friend hears it', () => {
    const t = pair()
    t.as('lu', { op: 'mate', day: D })
    let v = t.as('lu', { op: 'state', day: D }).view!.duos[0]
    expect(v).toMatchObject({ friend: 'Caro', streak: 0, meToday: true, themToday: false })
    t.as('caro', { op: 'mate', day: D })
    v = t.as('lu', { op: 'state', day: D }).view!.duos[0]
    expect(v).toMatchObject({ streak: 1, meToday: true, themToday: true })
    expect(t.notes.at(-1)).toMatchObject({ to: 'lu', body: 'Caro cebó su mate. ¡Ya van 1 día de a dos!' })
    both(t.as, addDays(D, 1))
    expect(duoOf(t.h).streak).toBe(2)
  })

  it('mates cebados before accepting count for the new racha', () => {
    const t = setup()
    t.as('lu', { op: 'mate', day: D })
    t.as('caro', { op: 'mate', day: D })
    const { code } = t.as('lu', { op: 'invite', day: D })
    t.as('caro', { op: 'accept', code: code!, day: D })
    expect(duoOf(t.h).streak).toBe(1)
  })

  it('a missed day goes cold until the next day ends; recalentar keeps the streak for both', () => {
    const t = pair()
    for (let i = 0; i < 5; i++) both(t.as, addDays(D, i))
    // day 5 missed; on day 6 it is cold, with its 5 days
    const d6 = addDays(D, 6)
    let v = t.as('caro', { op: 'state', day: d6 }).view!.duos[0]
    expect(v).toMatchObject({ streak: 0, cold: 5 })
    t.as('lu', { op: 'reheat', duo: t.id, day: d6 })
    expect(t.notes.at(-1)).toMatchObject({ to: 'caro', body: 'Lu recalentó la racha de a dos: siguen los 5 días 🧉' })
    both(t.as, d6)
    v = t.as('caro', { op: 'state', day: d6 }).view!.duos[0]
    expect(v).toMatchObject({ streak: 6, cold: null, best: 6 })
  })

  it('recalentar after both already cebaron today adds today too', () => {
    const t = pair()
    for (let i = 0; i < 3; i++) both(t.as, addDays(D, i))
    const d4 = addDays(D, 4)
    both(t.as, d4)
    expect(duoOf(t.h)).toMatchObject({ streak: 1, cold: { streak: 3 } })
    t.as('caro', { op: 'reheat', duo: t.id, day: d4 })
    expect(duoOf(t.h)).toMatchObject({ streak: 4, cold: null })
    both(t.as, addDays(D, 5))
    expect(duoOf(t.h).streak).toBe(5)
  })

  it('without recalentar it is back to 0; two missed days cannot be recalentados', () => {
    const t = pair()
    for (let i = 0; i < 3; i++) both(t.as, addDays(D, i))
    const d5 = addDays(D, 5)
    const v = t.as('lu', { op: 'state', day: d5 }).view!.duos[0]
    expect(v).toMatchObject({ streak: 0, cold: null, best: 3 })
    expect(() => t.as('lu', { op: 'reheat', duo: t.id, day: d5 })).toThrow(HubError)
  })

  it('«Avisale»: only after my mate, before theirs, once a day, never the same message twice in a row', () => {
    const t = pair()
    expect(() => t.as('lu', { op: 'nudge', duo: t.id, day: D })).toThrow(HubError)
    t.as('lu', { op: 'mate', day: D })
    const r = t.as('lu', { op: 'nudge', duo: t.id, day: D })
    expect(NUDGES).toContain(r.message)
    expect(t.notes.at(-1)).toMatchObject({ to: 'caro', body: `Lu: ${r.message}` })
    expect(r.view!.duos[0].nudgedToday).toBe(true)
    expect(() => t.as('lu', { op: 'nudge', duo: t.id, day: D })).toThrow(HubError)
    const seen = [r.message]
    for (let i = 1; i < 12; i++) {
      const day = addDays(D, i)
      t.as('lu', { op: 'mate', day })
      seen.push(t.as('lu', { op: 'nudge', duo: t.id, day }).message)
      expect(seen.at(-1)).not.toBe(seen.at(-2))
    }
    t.as('caro', { op: 'mate', day: addDays(D, 12) })
    t.as('lu', { op: 'mate', day: addDays(D, 12) })
    expect(() => t.as('lu', { op: 'nudge', duo: t.id, day: addDays(D, 12) })).toThrow(HubError)
  })

  it('no limit on friends, and a wrong key is refused', () => {
    const t = setup()
    for (let i = 0; i < 8; i++) {
      hello(t.h, `f${i}`, 'k', `F${i}`, null)
      const { code } = t.as('lu', { op: 'invite', day: D })
      run(t.h, `f${i}`, 'k', { op: 'accept', code: code!, day: D }, T0, Math.random, [])
    }
    expect(t.as('lu', { op: 'state', day: D }).view!.duos).toHaveLength(8)
    expect(() => run(t.h, 'lu', 'nope', { op: 'state', day: D }, T0, Math.random, [])).toThrow(HubError)
    expect(() => hello(t.h, 'lu', 'nope', 'Lu', null)).toThrow(HubError)
  })

  it('leaving deletes the racha for both', () => {
    const t = pair()
    t.as('caro', { op: 'leave', duo: t.id })
    expect(t.as('lu', { op: 'state', day: D }).view!.duos).toEqual([])
  })
})
