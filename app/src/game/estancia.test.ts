/// <reference types="node" />
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { AREAS, areaView, JOURNEY } from './journey'

describe('Restauración de la estancia', () => {
  it('va de obra en obra, sin el viaje al sur en el medio', () => {
    expect(areaView(5)).toEqual({ area: 1, built: 2 })
    expect(areaView(6)).toEqual({ area: 2, built: 0 })
    expect(areaView(9)).toEqual({ area: 3, built: 0 })
    expect(JOURNEY.slice(0, 9).map(j => AREAS[j.area].obras[j.obra].id))
      .toEqual(['casa', 'fogon', 'aljibe', 'cucha', 'galpon', 'gallinero', 'corral', 'molino', 'bebedero'])
  })

  it('mantiene los nueve trabajos guardados después de Lucero', () => {
    expect(JOURNEY.slice(10, 19).map(j => j.kind === 'build' && AREAS[j.area].obras[j.obra].id))
      .toEqual(['horno', 'mesa', 'parra', 'muelle', 'bote', 'rincon', 'estacion', 'anden', 'tanque'])
    for (let i = 0; i < 9; i++) {
      expect(areaView(10 + i)).toEqual({ area: 3 + Math.floor(i / 3), built: i % 3 })
    }
    expect(areaView(19)).toEqual({ area: 5, built: 3 })
  })

  for (const area of AREAS) {
    it(area.name + ' tiene arte y transiciones para las tres obras', () => {
      const { layers, hit } = area.scene
      for (let stage = 0; stage <= 3; stage++) {
        const visible = layers.filter(l => l.stages.includes(stage))
        expect(visible.filter(l => l.id.includes('_g_'))).toHaveLength(1)
        if (AREAS.indexOf(area) >= 3) {
          for (const [index, obra] of area.obras.entries()) {
            const restored = obra.piece.obra.slice('estancia/'.length)
            const damaged = restored.slice(0, -1) + '0'
            expect(visible.some(l => l.src === restored)).toBe(stage > index)
            expect(visible.some(l => l.src === damaged)).toBe(stage <= index)
          }
        }
      }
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
