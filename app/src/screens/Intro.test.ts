import { afterEach, expect, it, vi } from 'vitest'
import { resetIntro, shouldPlayIntro } from './Intro'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

it('ofrece la intro en el primer inicio y en partidas que nunca la vieron', () => {
  expect(shouldPlayIntro()).toBe(true)
  localStorage.setItem('gauchito.v2', JSON.stringify({ onboarded: true, jobsDone: 7 }))
  expect(shouldPlayIntro()).toBe(true)
})

it('no repite la intro vista y permite restablecerla sin tocar el progreso', () => {
  localStorage.setItem('gauchito.v2', 'partida')
  localStorage.setItem('gauchito.introSeen', '1')
  expect(shouldPlayIntro()).toBe(false)
  resetIntro()
  expect(shouldPlayIntro()).toBe(true)
  expect(localStorage.getItem('gauchito.v2')).toBe('partida')
})

it('respeta la preferencia de reducir movimiento', () => {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(prefers-reduced-motion: reduce)' }))
  expect(shouldPlayIntro()).toBe(false)
})
