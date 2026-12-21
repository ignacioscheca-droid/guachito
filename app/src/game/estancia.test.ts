/// <reference types="node" />
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { AREAS, areaView, JOURNEY, TRIP_JOB } from './journey'

describe('Restauración de la estancia', () => {
  it('conserva los índices de progreso y el viaje antes del establo', () => {
    expect(TRIP_JOB).toBe(6)
    expect(areaView(6)).toEqual({ area: 1, built: 3 })
    expect(areaView(7)).toEqual({ area: 2, built: 0 })
    expect(areaView(10)).toEqual({ area: 3, built: 0 })
    expect(JOURNEY.slice(0, 10).map(j => j.kind === 'trip' ? 'sur' : AREAS[j.area].obras[j.obra].id))
      .toEqual(['casa', 'fogon', 'aljibe', 'cucha', 'galpon', 'gallinero', 'sur', 'corral', 'molino', 'bebedero'])
  })

  for (const area of AREAS.slice(0, 3)) {
    it(area.name + ' tiene arte y transiciones para las tres obras', () => {
      const { layers, hit } = area.scene!
      const files = [area.base, ...area.obras.map(o => o.piece.obra), ...layers.map(l => 'estancia/' + l.src)]
      for (const path of files) expect(existsSync('public/a/' + path + '.webp'), path).toBe(true)
      expect(new Set(layers.map(l => l.id)).size).toBe(layers.length)
      for (let j = 0; j < 3; j++) {
        const [x, y, w, h] = hit[j]
        expect(x >= 0 && y >= 0 && x + w <= 1024 && y + h < area.cardsAt * 1536).toBe(true)
        expect(layers.some(l => l.stages.includes(j) && !l.stages.includes(j + 1))).toBe(true)
        expect(layers.some(l => !l.stages.includes(j) && l.stages.includes(j + 1))).toBe(true)
      }
    })
  }
})
