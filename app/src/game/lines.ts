// Paucho's lines, by situation (doc 06 «Memoria y voz de Paucho»). Everything he says that
// used to be a loose pick([...]) lives here, and voice.ts chooses: rested lines first, no
// line again within 7 days while its bag has others, {nombre} at most 1 line in 4.
import type { TalkPose } from '../components/PauchoTalk'
import { LINES_CORE } from './lines/core'
import { LINES_DAY } from './lines/day'
import { LINES_UI } from './lines/ui'

export type Situacion =
  // ── habits and taps (lines/core.ts)
  | 'habito' // a habit done, generic
  | 'habito_nombre' // a habit done, with "{habito}"
  | 'primera_vez' // the first time ever that habit is done
  | 'toque' // the player taps Paucho in the field
  | 'meta' // remembers why you came: {meta}
  | 'hoy_no' // «Hoy no puedo» on a habit
  | 'dia_corto' // «Hoy no puedo» and today's bar can't fill any more
  // ── the day and Paucho's moods (lines/day.ts)
  | 'saludo_manana' // opening the app, 5:00–12:59
  | 'saludo_tarde' // 13:00–19:59
  | 'saludo_noche' // 20:00–4:59
  | 'dia_semana' // weekday lines (use `dow`)
  | 'fecha' // dates (use `dates`)
  | 'sueno' // low mood: sleepy (opening before 7:30 or after 23:00)
  | 'frio' // low mood: cold (June–August before 10:00, pampa winter)
  | 'cansado' // low mood: tired from the obra (within 2 h of finishing one)
  | 'salida_sueno' // first habit while sleepy: he wakes up
  | 'salida_frio' // first habit while cold: he warms up
  | 'salida_cansado' // first habit while tired: he gets going
  | 'vuelta' // back after many days (up close, WelcomeBack); must end asking for one habit today
  | 'racha' // the morning mate, {dias} days in a row (use min/max for milestones)
  | 'racha_nueva' // the morning mate when the streak starts over at 1
  // ── ceremonies and screens (lines/ui.ts)
  | 'barra_llena' // field, the instant the bar fills
  | 'gracias_barra' // up close: thanks for filling the bar
  | 'regalo_barra' // up close: hands you the day's herraduras
  | 'sale_trabajar' // up close: what he'll build, {obra} and at {hora}
  | 'sale_campo' // field, right after he sets off to work
  | 'obra_lista' // up close: an obra waits under its pile, {obra}; invites you to see it
  | 'area_lista' // up close: the whole area is finished, {area}
  | 'recalentado' // field: the habit recalentó the mate, back to {dias} days
  | 'encargo_cumplido' // field: a habit also cumplió an encargo
  | 'libreta_hoy' // Encargos tab, nothing to cobrar yet
  | 'libreta_uno' // Encargos tab, one to cobrar
  | 'libreta_varios' // Encargos tab, {n} to cobrar
  | 'libreta_completa' // Encargos tab, all of today's cobrados
  | 'cobrado' // just cobró {coins} herraduras
  | 'casita' // Casita: something just bought and placed
  | 'ropa' // Casita: he just put on new clothes
  // the weekly review, all up close but the last
  | 'repaso_invita' // a new week: shall we look at the last one?
  | 'repaso_semana' // the week at a glance ({n} days of {habito}, {total}: «60 páginas»)
  | 'repaso_aflojar' // proposal: make it easier
  | 'repaso_dias' // proposal: only on the days it happens
  | 'repaso_subir' // proposal: a bit more
  | 'repaso_cambiar' // proposal: another habit in its place
  | 'repaso_pausar' // proposal: off the list for now
  | 'repaso_anotado' // you said yes
  | 'repaso_descansa' // you said yes, and the habit left the list
  | 'repaso_igual' // field: you said no, all stays
  // a habit's history, in a bubble by his libreta
  | 'historia_nueva' // just started
  | 'historia_veces' // {n} times so far
  | 'historia_total' // {total} so far: «170 páginas»

/** The variables a line may use; a line whose variable is missing or empty is never chosen. */
export type Var = 'nombre' | 'habito' | 'perro' | 'meta' | 'dias' | 'hora' | 'obra' | 'area' | 'n' | 'coins' | 'total'

export type Line = {
  /** Unique and stable (rest is kept by id): situation prefix + number, e.g. 'hab-07'. */
  id: string
  s: Situacion
  /** The text, with {var} placeholders. Field lines ≤ 60 characters, up-close ≤ 110 (filled). */
  t: string
  /** Where it's said: the field bubble (default) or up close (PauchoTalk). */
  sup?: 'campo' | 'cerca'
  /** Up-close pose, from the ones that exist. */
  pose?: TalkPose
  /** Only on these weekdays (0 = Sunday). */
  dow?: number[]
  /** Only on these dates, 'MM-DD'. */
  dates?: string[]
  /** Only once this obra (its id in journey.ts) is built: things that exist on the ranch. */
  needs?: string
  /** Only when {dias} (or {n}) is at least / at most this. */
  min?: number
  max?: number
}

export const LINES: Line[] = [...LINES_CORE, ...LINES_DAY, ...LINES_UI]
