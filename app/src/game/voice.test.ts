// Paucho's voice (doc 06): the bank's rules (every line) and the selector's (budgets, rest, moods).
import { beforeEach, describe, expect, it } from 'vitest'
import { setClock } from './clock'
import { LINES, type Line, type Situacion, type Var } from './lines'
import { HABIT_NAME_MAX, META, greeting, maxLength, moodNow, praise, resetVoice, say, sessionMood, speak, startSession, tapLine, varsOf } from './voice'
import { actions, getState, type GameState } from './store'
import { DAY0, HOUR, addDays, newGame, patch, setTime, tick, timeOf } from '../test/helpers'

const NONE = LINES.length === 0
const VARS: Var[] = ['nombre', 'habito', 'perro', 'meta', 'dias', 'hora', 'obra', 'area', 'n', 'coins', 'extra', 'area_coins', 'total']
const LONGEST_META = Object.values(META).reduce((a, b) => (b.length > a.length ? b : a))
const TYPICAL: Record<Var, string> = {
  nombre: 'Valentina',
  perro: 'Tobías',
  habito: 'x'.repeat(HABIT_NAME_MAX),
  meta: LONGEST_META,
  obra: 'la camioneta',
  area: 'el rancho de Paucho',
  hora: '17:40',
  dias: '100',
  n: '100',
  coins: '100',
  extra: '100',
  area_coins: '100',
  total: '140 minutos',
}
const filled = (l: Line) => l.t.replace(/\{(\w+)\}/g, (_, k: string) => TYPICAL[k as Var] ?? `{${k}}`)

/** Every situation the code asks for (the whole type in lines.ts). */
const SITUACIONES: Situacion[] = [
  'habito', 'habito_nombre', 'primera_vez', 'toque', 'meta', 'hoy_no', 'dia_corto',
  'saludo_manana', 'saludo_tarde', 'saludo_noche', 'dia_semana', 'fecha',
  'sueno', 'frio', 'cansado', 'salida_sueno', 'salida_frio', 'salida_cansado', 'vuelta', 'racha', 'racha_nueva',
  'barra_llena', 'gracias_barra', 'regalo_barra', 'sale_trabajar', 'sale_campo', 'obra_lista', 'area_lista',
  'recalentado', 'encargo_cumplido', 'libreta_hoy', 'libreta_uno', 'libreta_varios', 'libreta_completa',
  'cobrado', 'casita', 'ropa', 'casita_tip',
  'repaso_invita', 'repaso_semana', 'repaso_aflojar', 'repaso_dias', 'repaso_subir', 'repaso_cambiar', 'repaso_pausar', 'repaso_anotado', 'repaso_descansa', 'repaso_igual',
]

const BANNED = ['volviste', 'por fin', 'hace cuánto', 'extrañ', 'ansiedad', 'tratar', 'curar', 'diagnóstico', 'genio', 'crack', 'triste', 'síntoma', 'terapia']
const NOT_VOSEO = /(?<![\p{L}])(tú|usted|tienes|puedes|eres|quieres|haces|sabes|vienes|mira)(?![\p{L}])/iu

/** Small seeded PRNG (mulberry32). */
function seededRandom(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const bad = (rows: string[]) => rows.join('\n')

describe.skipIf(NONE)('the bank: every line', () => {
  it('has unique ids', () => {
    const seen = new Set<string>()
    const dup = LINES.filter((l) => (seen.has(l.id) ? true : (seen.add(l.id), false))).map((l) => l.id)
    expect(dup).toEqual([])
  })

  it('fits its surface once filled with typical values', () => {
    const long = LINES.filter((l) => filled(l).length > maxLength(l)).map((l) => `${l.id} (${filled(l).length}/${maxLength(l)}): ${l.t}`)
    expect(bad(long)).toBe('')
  })

  it('has at most one «¡» and balanced «¿?» and «¡!»', () => {
    const rows = LINES.filter((l) => {
      const c = (ch: string) => l.t.split(ch).length - 1
      return c('¡') > 1 || c('¡') !== c('!') || c('¿') !== c('?')
    }).map((l) => `${l.id}: ${l.t}`)
    expect(bad(rows)).toBe('')
  })

  it('uses only variables that exist', () => {
    const rows = LINES.filter((l) => varsOf(l.t).some((v) => !VARS.includes(v)) || /[{}]/.test(l.t.replace(/\{\w+\}/g, ''))).map((l) => `${l.id}: ${l.t}`)
    expect(bad(rows)).toBe('')
  })

  it('has no banned words', () => {
    const rows = LINES.flatMap((l) => BANNED.filter((w) => l.t.toLowerCase().includes(w)).map((w) => `${l.id} «${w}»: ${l.t}`))
    expect(bad(rows)).toBe('')
  })

  it('speaks in voseo', () => {
    const rows = LINES.filter((l) => NOT_VOSEO.test(l.t)).map((l) => `${l.id}: ${l.t}`)
    expect(bad(rows)).toBe('')
  })

  it('writes {habito} always between quotes', () => {
    const rows = LINES.filter((l) => l.t.includes('{habito}') && l.t.split('{habito}').length - 1 !== l.t.split('"{habito}"').length - 1).map((l) => `${l.id}: ${l.t}`)
    expect(bad(rows)).toBe('')
  })

  it('has dow only on dia_semana and dates only on fecha', () => {
    const rows = LINES.filter((l) => (l.dow && l.s !== 'dia_semana') || (l.dates && l.s !== 'fecha')).map((l) => l.id)
    expect(rows).toEqual([])
  })

  it('gives up-close lines a pose', () => {
    const rows = LINES.filter((l) => l.sup === 'cerca' && !l.pose).map((l) => l.id)
    expect(rows).toEqual([])
  })

  it('has at least 3 lines for every situation the code uses', () => {
    const few = SITUACIONES.filter((s) => LINES.filter((l) => l.s === s).length < 3).map((s) => `${s}: ${LINES.filter((l) => l.s === s).length}`)
    expect(few).toEqual([])
  })

  it('has no situation outside the type', () => {
    expect(LINES.filter((l) => !SITUACIONES.includes(l.s)).map((l) => l.id)).toEqual([])
  })

  it('rarely opens two lines of a situation with the same 3 words (soft)', () => {
    const rows: string[] = []
    for (const s of SITUACIONES) {
      const by = new Map<string, string[]>()
      for (const l of LINES.filter((x) => x.s === s)) {
        const k = l.t.toLowerCase().replace(/[^\p{L}\p{N}{} ]/gu, '').split(/\s+/).slice(0, 3).join(' ')
        by.set(k, [...(by.get(k) ?? []), l.id])
      }
      for (const [k, ids] of by) if (ids.length > 1) rows.push(`${s} «${k}»: ${ids.join(', ')}`)
    }
    expect(bad(rows)).toBe('')
  })
})

// ---- the selector --------------------------------------------------------

/** A player a few weeks in on `day` (past days with a habit done), clock at `hour`. */
function veteran(day: string, hour: number, min = 0, pastDays = 8) {
  newGame({ day: addDays(day, -pastDays), hour: 9 })
  const completions: Record<string, string[]> = {}
  for (let i = 1; i <= pastDays; i++) completions[addDays(day, -i)] = ['agua', 'leer']
  patch({ completions })
  setTime(day, hour, min)
}

beforeEach(() => {
  setClock(null)
  newGame()
  resetVoice(seededRandom(7))
})

describe.skipIf(NONE)('the selector', () => {
  it('shows no braces and never picks a line needing missing vars, with no name, dog or aboutYou', () => {
    veteran('2026-04-15', 9)
    patch({ playerName: '', aboutYou: null, dog: { arrived: false, name: '' } })
    const s = getState()
    for (const sit of SITUACIONES) {
      for (let i = 0; i < 12; i++) {
        const out = speak(sit, {}, s)
        if (!out) continue
        expect(out.text, `${sit} ${out.id}`).not.toMatch(/[{}]/)
        const line = LINES.find((l) => l.id === out.id)!
        const vars = varsOf(line.t)
        expect(vars.some((v) => v === 'nombre' || v === 'perro' || v === 'meta'), `${out.id} needs vars that are missing`).toBe(false)
      }
    }
  })

  it('answers every tap with a line', () => {
    veteran('2026-04-15', 9)
    for (let i = 0; i < 100; i++) expect(tapLine().trim().length).toBeGreaterThan(0)
  })

  it('uses {nombre} in at most 1 of every 4 consecutive lines', () => {
    veteran('2026-04-15', 9)
    patch({ playerName: 'Valentina' })
    const s = getState()
    const flags: boolean[] = []
    const sits: Situacion[] = ['habito', 'toque', 'saludo_manana', 'habito', 'toque']
    for (let i = 0; i < 200; i++) {
      const out = speak(sits[i % sits.length], {}, s)
      if (out) flags.push(out.text.includes('Valentina'))
    }
    for (let i = 0; i + 4 <= flags.length; i++) expect(flags.slice(i, i + 4).filter(Boolean).length, `window ${i}`).toBeLessThanOrEqual(1)
  })

  it('never produces a habito_nombre line for a name over the limit', () => {
    veteran('2026-04-15', 9)
    const long = 'x'.repeat(HABIT_NAME_MAX + 1)
    const ok = 'x'.repeat(HABIT_NAME_MAX)
    for (let i = 0; i < 20; i++) expect(speak('habito_nombre', { habito: long })).toBeNull()
    expect(speak('habito_nombre', { habito: ok })).not.toBeNull()
  })

  it('does not repeat a habito, toque or greeting line within 7 days over 60 days', () => {
    resetVoice(seededRandom(11))
    newGame({ day: DAY0, hour: 9 })
    patch({ playerName: 'Valentina', dog: { arrived: true, name: 'Tobías' }, aboutYou: { areas: ['foco', 'cuerpo'] } as GameState['aboutYou'] })
    const said: { text: string; at: number }[] = []
    for (let d = 1; d <= 60; d++) {
      const day = addDays(DAY0, d)
      setTime(day, 9)
      startSession()
      actions.openDay()
      const s0 = getState()
      const g = greeting(s0)
      if (g) said.push({ text: g.text, at: timeOf(day, 9) })
      const s = getState()
      const habits = s.habits.slice(0, 5)
      habits.forEach((h, i) => {
        setTime(day, 9, 10 + i)
        said.push({ text: praise(h, false, getState()), at: timeOf(day, 9, 10 + i) })
      })
      for (let i = 0; i < 2; i++) {
        setTime(day, 12, i)
        said.push({ text: tapLine(getState()), at: timeOf(day, 12, i) })
      }
    }
    const last = new Map<string, number>()
    const rows: string[] = []
    for (const x of said) {
      const prev = last.get(x.text)
      if (prev != null && x.at - prev < 7 * 24 * HOUR) rows.push(`${x.text} (${((x.at - prev) / (24 * HOUR)).toFixed(1)} days)`)
      last.set(x.text, x.at)
    }
    expect(bad(rows)).toBe('')
  })

  it('keeps meta lines to 1 a day and 2 a week', () => {
    newGame({ day: DAY0, hour: 9 })
    patch({ aboutYou: { areas: ['foco', 'cuerpo'] } as GameState['aboutYou'] })
    const metaTexts = new Set(LINES.filter((l) => l.s === 'meta').flatMap((l) => Object.values(META).map((m) => l.t.replace('{meta}', m).replace(/\{\w+\}/g, ''))))
    const metaPrefixes = LINES.filter((l) => l.s === 'meta').map((l) => l.id)
    expect(metaPrefixes.length).toBeGreaterThan(0)
    const perDay = new Map<string, number>()
    for (let d = 1; d <= 56; d++) {
      const day = addDays(DAY0, d)
      for (let i = 0; i < 6; i++) {
        setTime(day, 9, i)
        const out = praise(getState().habits[i], false, getState())
        // a meta cheer is a filled line of the meta situation (nombre may be empty-free here)
        if ([...metaTexts].some((t) => t === out) || LINES.filter((l) => l.s === 'meta').some((l) => new RegExp('^' + l.t.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\w+\}/g, '.+') + '$').test(out))) perDay.set(day, (perDay.get(day) ?? 0) + 1)
      }
    }
    const weeks = new Map<string, number>()
    for (const [day, n] of perDay) {
      expect(n, day).toBeLessThanOrEqual(1)
      const d = new Date(`${day}T12:00:00`)
      const wk = new Date(d.getTime() - ((d.getDay() + 6) % 7) * 86_400_000).toISOString().slice(0, 10)
      weeks.set(wk, (weeks.get(wk) ?? 0) + 1)
    }
    for (const [wk, n] of weeks) expect(n, `week of ${wk}`).toBeLessThanOrEqual(2)
    expect(perDay.size).toBeGreaterThan(0)
  })
})

describe.skipIf(NONE)('low moods', () => {
  it('never in the first 3 played days', () => {
    newGame({ day: DAY0, hour: 6 })
    expect(moodNow(getState())).toBeNull()
    for (let d = 1; d <= 2; d++) {
      setTime(addDays(DAY0, d), 6, 30)
      tick(1)
      expect(moodNow(getState())).toBeNull()
    }
  })

  it('is allowed from the 4th day on (sleepy at 6:30)', () => {
    veteran('2026-04-15', 6, 30)
    expect(moodNow(getState())).toBe('sueno')
  })

  it('never on a day back after a while or a rescue day', () => {
    veteran('2026-04-15', 6, 30)
    patch({ dayStart: { day: '2026-04-15', termo: [], rescue: null, away: 5 } })
    expect(moodNow(getState())).toBeNull()
    patch({ dayStart: { day: '2026-04-15', termo: [], rescue: { missed: ['2026-04-14'], days: 3, offered: false }, away: undefined } as GameState['dayStart'] })
    expect(moodNow(getState())).toBeNull()
  })

  it('is cold only June to August before 10:00, and sleepy only before 7:30 or from 23:00', () => {
    const at = (day: string, h: number, m = 0) => {
      veteran(day, h, m)
      return moodNow(getState())
    }
    expect(at('2026-07-10', 8)).toBe('frio')
    expect(at('2026-07-10', 11)).toBeNull()
    expect(at('2026-04-10', 8)).toBeNull()
    expect(at('2026-12-10', 8)).toBeNull()
    expect(at('2026-04-10', 7, 29)).toBe('sueno')
    expect(at('2026-04-10', 7, 30)).toBeNull()
    expect(at('2026-04-10', 22, 59)).toBeNull()
    expect(at('2026-04-10', 23)).toBe('sueno')
    // winter dawn: cold wins over sleepy at 6:00 in July; sleepy never shows as cold elsewhere
    for (let h = 0; h < 24; h++) for (const day of ['2026-01-20', '2026-04-20', '2026-10-20']) expect(at(day, h)).not.toBe('frio')
  })

  it('is cansado within 2 hours of an obra from the third on', () => {
    veteran('2026-04-15', 15)
    patch({ jobsDone: 2 })
    // noteObraDone is exported by voice.ts
    return import('./voice').then(({ noteObraDone }) => {
      noteObraDone(timeOf('2026-04-15', 14))
      expect(moodNow(getState())).toBe('cansado')
      setTime('2026-04-15', 16, 30)
      expect(moodNow(getState())).toBeNull()
      patch({ jobsDone: 1 })
      noteObraDone(timeOf('2026-04-15', 16))
      expect(moodNow(getState())).toBeNull()
    })
  })

  it('shows at most once a day and on at most 2 days a week, and is gone after praise', () => {
    // 6:30 every morning for 5 weeks: the sleepy mood is always possible, the budget decides
    newGame({ day: addDays(DAY0, 0), hour: 6, min: 30 } as never)
    const days: string[] = []
    for (let d = 1; d <= 35; d++) {
      const day = addDays(DAY0, d)
      setTime(day, 6, 30)
      tick(1)
      let todays = 0
      for (let session = 0; session < 3; session++) {
        startSession()
        greeting(getState())
        if (sessionMood()) todays++
        if (session === 0 && sessionMood()) {
          const mood = sessionMood()!
          const out = praise(getState().habits[0], false, getState())
          expect(sessionMood(), 'after praise').toBeNull()
          const exits = LINES.filter((l) => l.s === (`salida_${mood}` as Situacion))
          expect(
            exits.some((l) => new RegExp('^' + l.t.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\w+\}/g, '.+') + '$').test(out)),
            `cheer after ${mood}: ${out}`,
          ).toBe(true)
        }
      }
      expect(todays, day).toBeLessThanOrEqual(1)
      if (todays) days.push(day)
    }
    expect(days.length).toBeGreaterThan(0)
    const weeks = new Map<string, number>()
    for (const day of days) {
      const d = new Date(`${day}T12:00:00`)
      const wk = new Date(d.getTime() - ((d.getDay() + 6) % 7) * 86_400_000).toISOString().slice(0, 10)
      weeks.set(wk, (weeks.get(wk) ?? 0) + 1)
    }
    for (const [wk, n] of weeks) expect(n, `week of ${wk}`).toBeLessThanOrEqual(2)
  })
})

// keep `say` imported for quick manual use in the selector tests
void say
