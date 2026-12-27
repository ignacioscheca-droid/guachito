import { useState } from 'react'
import { sfx } from '../game/sound'
import { actions, findHabit, finished, habitsToday, planOf, skippedToday, timesDone, useGame, type HabitPlan, type Moment } from '../game/store'
import { AmountField, HabitPlanFields, planLine } from './HabitPlanFields'
import { HabitPicker } from './HabitPicker'
import { Button, HabitIcon, Segmented, Sheet } from './ui'

export const MOMENTS: [Moment, string][] = [
  ['morning', 'Al arrancar'],
  ['any', 'Cuando sea'],
  ['night', 'A la noche'],
]


/**
 * One habit's sheet: how many times a day, which days, and its moment (the groups on Home).
 * From here too: «Hoy no puedo», and taking it off the list.
 */
export function PlanSheet({ id, onClose, onSkip }: { id: string; onClose: () => void; onSkip?: () => void }) {
  const s = useGame((g) => g)
  const h = findHabit(s, id)
  const [plan, setPlan] = useState<HabitPlan>(planOf(s, id))
  const canSkip = onSkip && habitsToday(s).includes(id) && !finished(s, id) && !skippedToday(s).includes(id)
  return (
    <Sheet title={h.name} onClose={onClose}>
      <div className="habitplan">
        <AmountField plan={plan} habit={h} onChange={setPlan} />
        <HabitPlanFields plan={plan} habit={h} onChange={setPlan} />
        <p className="habitplan__label">¿En qué momento?</p>
        <Segmented value={plan.moment} options={MOMENTS} onChange={(moment) => setPlan({ ...plan, moment })} />
        <Button
          variant="gold"
          onClick={() => {
            actions.setPlan(id, plan)
            sfx('place')
            onClose()
          }}
        >
          Guardar
        </Button>
        {canSkip && (
          <Button
            variant="light"
            onClick={() => {
              onSkip()
              onClose()
            }}
          >
            💤 Hoy no puedo
          </Button>
        )}
        <button
          className="habitplan__remove"
          onClick={() => {
            if (!confirm(`¿Sacar «${h.name}» de tus hábitos?`)) return
            actions.removeHabit(id)
            onClose()
          }}
        >
          Sacar este hábito
        </button>
      </div>
    </Sheet>
  )
}

/** ✏️: your habits, each opening its sheet, and the catalog to pick others. */
export function HabitsSheet({ onClose, onSkip }: { onClose: () => void; onSkip: (id: string) => void }) {
  const s = useGame((g) => g)
  const [open, setOpen] = useState<string | null>(null)
  const [picking, setPicking] = useState(false)
  const [picked, setPicked] = useState(s.habits)
  if (open) return <PlanSheet id={open} onClose={() => setOpen(null)} onSkip={() => onSkip(open)} />
  if (picking)
    return (
      <Sheet title="Elegí tus hábitos" onClose={() => setPicking(false)}>
        <div className="bsheet__scroll">
          <HabitPicker picked={picked} onChange={setPicked} />
        </div>
        <Button
          variant="gold"
          disabled={picked.length === 0}
          onClick={() => {
            actions.setHabits(picked)
            setPicking(false)
          }}
        >
          Guardar
        </Button>
      </Sheet>
    )
  return (
    <Sheet title="Tus hábitos" onClose={onClose}>
      <p className="bsheet__lead">Tocá uno para elegir cuántas veces, qué días y en qué momento.</p>
      <div className="bsheet__scroll">
        {s.habits.map((id) => {
          const h = findHabit(s, id)
          return (
            <button key={id} className="hrowlist" onClick={() => setOpen(id)}>
              <span className="hcard__icon">
                <HabitIcon habit={h} />
              </span>
              <span className="hrowlist__text">
                <b>{h.name}</b>
                <small>{planLine(planOf(s, id), h)}</small>
              </span>
              <span className="hrowlist__go" aria-hidden>
                ›
              </span>
            </button>
          )
        })}
      </div>
      <Button variant="light" onClick={() => setPicking(true)}>
        Elegir de la lista
      </Button>
    </Sheet>
  )
}

/** ✓ N: what you did today; tapping one unticks it (its last time). */
export function DoneSheet({ ids, onClose }: { ids: string[]; onClose: () => void }) {
  const s = useGame((g) => g)
  return (
    <Sheet title="Hechos hoy" onClose={onClose}>
      <p className="bsheet__lead">Tocá uno para desmarcarlo.</p>
      <div className="bsheet__scroll">
        {ids.map((id) => {
          const h = findHabit(s, id)
          const n = timesDone(s, id)
          return (
            <button
              key={id}
              className="hrowlist"
              onClick={() => {
                sfx('uncheck')
                actions.uncompleteHabit(id)
              }}
            >
              <span className="hcard__icon">
                <HabitIcon habit={h} />
              </span>
              <span className="hrowlist__text">
                <b>{h.name}</b>
                {planOf(s, id).times > 1 && <small>{n} de {planOf(s, id).times}</small>}
              </span>
              <span className="hcard__tick hcard__tick--on">✓</span>
            </button>
          )
        })}
      </div>
    </Sheet>
  )
}

/** 💤 N: the habits set aside today; each can come back. */
export function SkippedSheet({ ids, onClose }: { ids: string[]; onClose: () => void }) {
  const s = useGame((g) => g)
  return (
    <Sheet title="Hoy no" onClose={onClose}>
      <p className="bsheet__lead">No dan energía, pero tampoco cortan la racha. Si al final podés, traelos de vuelta.</p>
      <div className="bsheet__scroll">
        {ids.map((id) => {
          const h = findHabit(s, id)
          return (
            <button
              key={id}
              className="hrowlist"
              onClick={() => {
                sfx('tap')
                actions.skipHabit(id, true)
                if (ids.length === 1) onClose()
              }}
            >
              <span className="hcard__icon">
                <HabitIcon habit={h} />
              </span>
              <span className="hrowlist__text">
                <b>{h.name}</b>
                <small>Volver a la lista</small>
              </span>
              <span className="hrowlist__go" aria-hidden>
                ↩
              </span>
            </button>
          )
        })}
      </div>
    </Sheet>
  )
}
