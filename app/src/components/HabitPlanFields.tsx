import { LADDERS, type HabitDef } from '../game/content'
import { MAX_TIMES, type HabitPlan } from '../game/store'
import { Segmented, Stepper } from './ui'

/** The week Monday first, as Date.getDay numbers them. */
const WEEK: [number, string][] = [
  [1, 'L'],
  [2, 'M'],
  [3, 'M'],
  [4, 'J'],
  [5, 'V'],
  [6, 'S'],
  [0, 'D'],
]
/** For a line of text, where a lone M could be martes or miércoles. */
const SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
/** «vez / veces», or the habit's own unit. */
const unitOf = (habit: HabitDef | undefined, n: number) => (habit?.unit ?? ['vez', 'veces'])[n === 1 ? 0 : 1]

/** "8 veces por día · Lun · Mié", what a habit's plan says in a line. */
export function planLine(plan: HabitPlan, habit?: HabitDef) {
  const times = plan.times > 1 ? `${plan.times} ${unitOf(habit, plan.times)} por día` : ''
  const when =
    plan.when.kind === 'days'
      ? WEEK.filter(([d]) => (plan.when as { days: number[] }).days.includes(d))
          .map(([d]) => SHORT[d])
          .join(' · ')
      : plan.when.kind === 'week'
        ? `${plan.when.times} ${plan.when.times === 1 ? 'vez' : 'veces'} por semana`
        : times
          ? ''
          : 'Todos los días'
  return [times, when].filter(Boolean).join(' · ')
}

/** «Lunes a jueves», or «Lun · Mié · Vie» when they don't follow each other. */
export function daysLine(days: number[]) {
  const LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
  const at = WEEK.map(([d], i) => (days.includes(d) ? i : -1)).filter((i) => i >= 0)
  const run = at.length > 2 && at[at.length - 1] - at[0] === at.length - 1
  const text = run ? `${LONG[WEEK[at[0]][0]]} a ${LONG[WEEK[at[at.length - 1]][0]]}` : at.map((i) => SHORT[WEEK[i][0]]).join('\u00a0· ')
  return text[0].toUpperCase() + text.slice(1)
}

/** Its size, for a habit with a ladder: «Leer 10 / 15 / 20 páginas». */
export function AmountField({ plan, habit, onChange }: { plan: HabitPlan; habit: HabitDef; onChange: (plan: HabitPlan) => void }) {
  const ladder = LADDERS[habit.id]
  if (!ladder) return null
  const amount = plan.amount ?? ladder.start
  return (
    <>
      <p className="habitplan__label">{ladder.unit[1] === 'páginas' ? '¿Cuántas páginas?' : '¿Cuántos minutos?'}</p>
      <Segmented
        value={String(amount ?? '')}
        options={[...(ladder.start ? [] : [['', 'Sin contar'] as [string, string]]), ...ladder.steps.map((n) => [String(n), String(n)] as [string, string])]}
        onChange={(v) => onChange({ ...plan, amount: v && Number(v) !== ladder.start ? Number(v) : undefined })}
      />
    </>
  )
}

/** How many times a day and which days: in the ✏️ sheet and when you pick a habit. */
export function HabitPlanFields({ plan, habit, onChange }: { plan: HabitPlan; habit?: HabitDef; onChange: (plan: HabitPlan) => void }) {
  const kind = plan.when.kind
  const days = plan.when.kind === 'days' ? plan.when.days : [1, 3, 5]
  const week = plan.when.kind === 'week' ? plan.when.times : 3
  return (
    <>
      <p className="habitplan__label">{habit?.unit ? `¿Cuántos ${habit.unit[1]} por día?` : '¿Cuántas veces por día?'}</p>
      <Stepper value={plan.times} min={1} max={MAX_TIMES} unit={unitOf(habit, plan.times)} onChange={(times) => onChange({ ...plan, times })} />
      <p className="habitplan__hint">{plan.times === 1 ? 'Lo marcás una vez y listo.' : `Cada vez suma, hasta llegar a ${plan.times}.`}</p>
      <p className="habitplan__label">¿Cuándo?</p>
      <Segmented
        value={kind}
        options={[
          ['daily', 'Todos los días'],
          ['days', 'Algunos días'],
          ['week', 'Veces por semana'],
        ]}
        onChange={(k) => onChange({ ...plan, when: k === 'days' ? { kind: 'days', days } : k === 'week' ? { kind: 'week', times: week } : { kind: 'daily' } })}
      />
      {kind === 'days' && (
        <>
          <div className="habitplan__days">
            {WEEK.map(([d, l]) => (
              <button
                key={d}
                className={days.includes(d) ? 'on' : ''}
                aria-pressed={days.includes(d)}
                onClick={() => {
                  const next = days.includes(d) ? days.filter((x) => x !== d) : [...days, d]
                  if (next.length) onChange({ ...plan, when: { kind: 'days', days: next } })
                }}
              >
                {l}
              </button>
            ))}
          </div>
          <p className="habitplan__hint">Los otros días no aparece en Inicio.</p>
        </>
      )}
      {kind === 'week' && (
        <>
          <Stepper value={week} min={1} max={6} unit={week === 1 ? 'vez por semana' : 'veces por semana'} onChange={(times) => onChange({ ...plan, when: { kind: 'week', times } })} />
          <p className="habitplan__hint">Aparece todos los días hasta que completás las de la semana.</p>
        </>
      )}
    </>
  )
}
