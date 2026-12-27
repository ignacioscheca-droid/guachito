import { useState } from 'react'
import { MAX_HABITS } from '../game/content'
import { planLine, type Moment } from '../game/plans'
import { sfx } from '../game/sound'
import { actions, findHabit, finished, habitsToday, planOf, skippedToday, timesDone, useGame } from '../game/store'
import { Ficha } from './Ficha'
import { HabitPicker } from './HabitPicker'
import { Button, HabitIcon, Sheet } from './ui'

/** Home's groups, by the habit's hour (momentAt in plans.ts). */
export const MOMENTS: [Moment, string][] = [
  ['morning', 'A la mañana'],
  ['any', 'Cuando sea'],
  ['afternoon', 'A la tarde'],
  ['night', 'A la noche'],
]

/** One of your habits, in its ficha. From here too: «Hoy no puedo», and taking it off the list. */
export function PlanSheet({ id, onClose, onSkip }: { id: string; onClose: () => void; onSkip?: () => void }) {
  const s = useGame((g) => g)
  const canSkip = onSkip && habitsToday(s).includes(id) && !finished(s, id) && !skippedToday(s).includes(id)
  return (
    <Ficha
      habit={findHabit(s, id)}
      plan={planOf(s, id)}
      onClose={onClose}
      onSave={(plan) => {
        actions.setPlan(id, plan)
        onClose()
      }}
    >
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
        className="textbtn textbtn--soft"
        onClick={() => {
          actions.removeHabit(id)
          onClose()
        }}
      >
        Sacar este hábito
      </button>
    </Ficha>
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
        {picked.length >= MAX_HABITS && <p className="bsheet__lead">Ya tenés {MAX_HABITS}. Sacá uno para sumar otro.</p>}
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
      <p className="bsheet__lead">Tocá uno para elegir qué días, cuánto y a qué hora.</p>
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
                <small>{planLine(planOf(s, id))}</small>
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
