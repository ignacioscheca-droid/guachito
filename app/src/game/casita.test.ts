import { describe, expect, it } from 'vitest'
import { actions, getState } from './store'
import { ROOM_SLOTS, ROOM_TABS } from './room'

describe('Casita', () => {
  it('has a unique id and three options per slot', () => {
    expect(ROOM_TABS.map((t) => ROOM_SLOTS.filter((sl) => sl.tab === t.id).length)).toEqual([5, 4, 5, 5])
    expect(new Set(ROOM_SLOTS.flatMap((sl) => sl.options.map((o) => o.id))).size).toBe(57)
  })
  it('splits the old mate, preserves purchases and refunds retired items once', () => {
    const placed = { cama: 'cama_2', mesa_top: 'mesa_top_1', calzado: 'calzado_1', cortinas: 'cortinas_1' }
    expect(
      actions.importData(JSON.stringify({ version: 2, coins: 20, room: [...Object.values(placed), 'cama_1'], placed })),
    ).toBe(true)
    expect(getState().placed).toEqual({ cama: 'cama_2', manta: 'manta_2', mate: 'mate_1', termo: 'termo_1' })
    expect(getState().coins).toBe(70)
    const raw = actions.exportData()
    expect(actions.importData(raw)).toBe(true)
    expect(actions.exportData()).toBe(raw)
  })
  it('requires both subscription and funds and never charges twice', () => {
    const load = (premium: boolean, coins: number) => actions.importData(JSON.stringify({ version: 2, premium, coins }))
    load(false, 500)
    expect(actions.buyRoom('mate_3')).toBe(false)
    load(true, 159)
    expect(actions.buyRoom('mate_3')).toBe(false)
    load(true, 400)
    expect(actions.buyRoom('mate_3')).toBe(true)
    expect(actions.buyRoom('mate_3')).toBe(false)
    expect(getState().coins).toBe(240)
    expect(getState().placed.mate).toBe('mate_3')
  })
})
