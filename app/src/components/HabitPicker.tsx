import { useState } from 'react'
import { HABITS, MAX_HABITS, STARTER_GOALS, type HabitDef } from '../game/content'
import { actions, useGame } from '../game/store'
import { NewFicha } from './Ficha'
import { HabitIcon } from './ui'

/** Grid of catalog + own habits, with "Otro hábito" to create one. */
export function HabitPicker({ picked, onChange, max = MAX_HABITS }: { picked: string[]; onChange: (ids: string[]) => void; max?: number }) {
  const custom = useGame((s) => s.customHabits)
  const [shake, setShake] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const full = picked.length >= max

  const toggle = ({ id }: HabitDef) => {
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
            </button>
          )
        })}
        <button className="pick pick--new" onClick={() => setCreating(true)} disabled={full}>
          <span className="pick__plus">+</span>
          <span>Otro hábito</span>
        </button>
      </div>
      {creating && (
        <NewFicha
          onClose={() => setCreating(false)}
          onCreate={({ name, emoji }, plan) => {
            // it joins the list at once, with what was picked so far
            const ids = [...picked, actions.addHabit(name, emoji, plan)]
            actions.setHabits(ids)
            onChange(ids)
            setCreating(false)
          }}
        />
      )}
    </>
  )
}
