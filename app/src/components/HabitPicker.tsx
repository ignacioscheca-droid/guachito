import { useState } from 'react'
import { HABIT_EMOJIS, HABITS, MAX_HABITS, STARTER_GOALS, type HabitDef } from '../game/content'
import { actions, DEFAULT_PLAN, firstPlan, useGame, type HabitPlan } from '../game/store'
import { HabitPlanFields, planLine } from './HabitPlanFields'
import { Button, HabitIcon, Sheet } from './ui'

type Props = {
  picked: string[]
  onChange: (ids: string[]) => void
  max?: number
  /** With `onPlan`, picking a habit asks how many times and which days (the onboarding). */
  plans?: Record<string, HabitPlan>
  onPlan?: (id: string, plan: HabitPlan) => void
}

/** Grid of catalog + own habits, with "Otro hábito" to create one. */
export function HabitPicker({ picked, onChange, max = MAX_HABITS, plans = {}, onPlan }: Props) {
  const custom = useGame((s) => s.customHabits)
  const [shake, setShake] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [planning, setPlanning] = useState<HabitDef | null>(null)
  const full = picked.length >= max

  const toggle = (h: HabitDef) => {
    const id = h.id
    if (onPlan && (picked.includes(id) || !full)) return setPlanning(h)
    if (picked.includes(id)) return onChange(picked.filter((p) => p !== id))
    if (full) {
      setShake(id)
      window.setTimeout(() => setShake(null), 400)
      return
    }
    onChange([...picked, id])
  }

  // The player's own habits first: they are the ones they came for. Then the starter
  // plan's goals they have, so they can be taken out.
  const all = [...custom, ...STARTER_GOALS.filter((g) => picked.includes(g.id)), ...HABITS]

  return (
    <>
      <div className="habits__grid">
        {all.map((h) => {
          const on = picked.includes(h.id)
          return (
            <button
              key={h.id}
              className={`pick${on ? ' pick--on' : ''}${full && !on ? ' pick--dim' : ''}${shake === h.id ? ' pick--shake' : ''}`}
              onClick={() => toggle(h)}
            >
              {on && <span className="pick__tick">{picked.indexOf(h.id) + 1}</span>}
              <HabitIcon habit={h} />
              <span>{h.name}</span>
              {on && plans[h.id] && <small className="pick__plan">{planLine(plans[h.id], h)}</small>}
            </button>
          )
        })}
        <button className="pick pick--new" onClick={() => setCreating(true)} disabled={full}>
          <span className="pick__plus">+</span>
          <span>Otro hábito</span>
        </button>
      </div>
      {planning && (
        <PickSheet
          habit={planning}
          on={picked.includes(planning.id)}
          plan={plans[planning.id] ?? firstPlan(planning.id)}
          onClose={() => setPlanning(null)}
          onSave={(plan) => {
            onPlan?.(planning.id, plan)
            if (!picked.includes(planning.id)) onChange([...picked, planning.id])
            setPlanning(null)
          }}
          onRemove={() => {
            onChange(picked.filter((p) => p !== planning.id))
            setPlanning(null)
          }}
        />
      )}
      {creating && (
        <NewHabit
          onCancel={() => setCreating(false)}
          onCreate={(name, emoji, plan) => {
            const id = actions.addCustomHabit(name, emoji)
            if (onPlan) onPlan(id, plan)
            else if (plan !== DEFAULT_PLAN) actions.setPlan(id, plan)
            onChange([...picked, id])
            setCreating(false)
          }}
        />
      )}
    </>
  )
}

/** A habit just tapped: how many times and which days, before it joins your plan. */
function PickSheet({ habit, on, plan: start, onClose, onSave, onRemove }: { habit: HabitDef; on: boolean; plan: HabitPlan; onClose: () => void; onSave: (plan: HabitPlan) => void; onRemove: () => void }) {
  const [plan, setPlan] = useState(start)
  return (
    <Sheet title={habit.name} onClose={onClose}>
      <div className="habitplan">
        <HabitPlanFields plan={plan} habit={habit} onChange={setPlan} />
        <Button variant="gold" onClick={() => onSave(plan)}>
          {on ? 'Guardar' : 'Agregar'}
        </Button>
        {on && (
          <button className="habitplan__remove" onClick={onRemove}>
            Sacar este hábito
          </button>
        )}
      </div>
    </Sheet>
  )
}

/** A habit of your own: its name and how often come first; the icon is a small button by the name. */
function NewHabit({ onCreate, onCancel }: { onCreate: (name: string, emoji: string, plan: HabitPlan) => void; onCancel: () => void }) {
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('⭐')
  const [choosing, setChoosing] = useState(false)
  const [plan, setPlan] = useState<HabitPlan>(DEFAULT_PLAN)
  return (
    <Sheet title="Tu hábito" onClose={onCancel}>
      <div className="habitplan">
        <div className="newhabit__name">
          <button className="newhabit__emoji" onClick={() => setChoosing((c) => !c)} aria-label="Cambiar el ícono" aria-expanded={choosing}>
            {emoji}
            <i aria-hidden>✏️</i>
          </button>
          <label className="field">
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Ej: Jugar con mi hija" aria-label="Nombre del hábito" />
          </label>
        </div>
        {choosing && (
          <div className="emojis" role="radiogroup" aria-label="Ícono">
            {['⭐', ...HABIT_EMOJIS].slice(0, 20).map((e) => (
              <button
                key={e}
                role="radio"
                aria-checked={e === emoji}
                className={`emojis__opt${e === emoji ? ' emojis__opt--on' : ''}`}
                onClick={() => {
                  setEmoji(e)
                  setChoosing(false)
                }}
              >
                {e}
              </button>
            ))}
          </div>
        )}
        <HabitPlanFields plan={plan} onChange={setPlan} />
        <Button variant="gold" disabled={!name.trim()} onClick={() => onCreate(name, emoji, plan)}>
          Agregar
        </Button>
      </div>
    </Sheet>
  )
}
