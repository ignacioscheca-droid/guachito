import { useEffect, useState } from 'react'
import { Ficha, NewFicha } from '../components/Ficha'
import { Libreta, type Reaction } from '../components/Libreta'
import { Button, HabitIcon, Icon, Sheet } from '../components/ui'
import { areaById, areasOf, groupTitle, othersOf, SIMPLE, type AboutYou, type PlanItem } from '../game/aboutYou'
import { MAX_HABITS, type HabitDef } from '../game/content'
import { daysSaid, hoursText, planLine } from '../game/plans'
import { haptic, sfx } from '../game/sound'
import { findHabit, newHabitId, useGame } from '../game/store'
import { useTalk } from './Onboarding'

type Open = { kind: 'edit' | 'swap'; id: string } | { kind: 'add'; group: string } | { kind: 'own'; group: string; instead?: string }

/**
 * The plan Paucho put together from your answers, by area. Tap a habit to change it in its ficha,
 * swap it for another of its kind or take it out; and add one more, up to seven.
 */
export function StarterPlan({
  player,
  answers,
  items,
  own,
  onChange,
  onBack,
  onAccept,
}: {
  player: string
  answers: AboutYou
  items: PlanItem[]
  /** The ones you wrote yourself (not saved until the end). */
  own: HabitDef[]
  onChange: (items: PlanItem[], own: HabitDef[]) => void
  onBack: () => void
  onAccept: () => void
}) {
  const s = useGame((g) => g)
  const [open, setOpen] = useState<Open | null>(null)
  const [changed, setChanged] = useState<{ id: string; isNew: boolean } | null>(null)
  const you = player.trim()
  const [line, setLine] = useState(`Esto armé para vos, ${you}.\nSi algo no te cierra, tocalo.`)
  const [reaction, setReaction] = useState<{ key: number; pose: Reaction } | null>(null)
  const { shown, talking } = useTalk(line, 250)
  useEffect(() => {
    if (!talking && shown) setReaction((r) => ({ key: (r?.key ?? 0) + 1, pose: r ? 'anotado' : 'contento' }))
  }, [talking, shown])

  const nameOf = (item: PlanItem): HabitDef => {
    const h = own.find((x) => x.id === item.id) ?? findHabit(s, item.id)
    return item.plan.name ? { ...h, name: item.plan.name } : h
  }
  const taken = items.map((i) => i.id)
  const groups = [...areasOf(answers).map((a) => a.id), SIMPLE].map((g) => ({ g, items: items.filter((i) => i.group === g) })).filter((x) => x.items.length)
  const room = MAX_HABITS - items.length

  const say = (text: string, id: string | null, isNew = false) => {
    setLine(text)
    setChanged(id ? { id, isNew } : null)
    setOpen(null)
    sfx('place')
    haptic('success')
  }
  const put = (item: PlanItem, instead?: string, mine: HabitDef[] = own) => {
    onChange(instead ? items.map((i) => (i.id === instead ? item : i)) : [...items, item], instead ? mine.filter((h) => h.id !== instead) : mine)
    if (instead) say('Cambiado. Ahora sí, este plan es bien tuyo.', item.id, true)
    else say(items.length + 1 >= MAX_HABITS ? 'Sumado. Con siete ya tenemos para rato.' : 'Sumado. Me gusta cómo viene.', item.id, true)
  }
  const editing = open && 'id' in open ? items.find((i) => i.id === open.id) : null

  return (
    <div className="screen splan">
      <button className="mq-back splan__back" onClick={onBack} aria-label="Volver">
        <Icon name="back" size={22} />
      </button>
      <div className="splan__guy">
        <Libreta talking={talking} reaction={reaction} />
      </div>
      <h1 className="mi-bubble mq-bubble" aria-label={line}>
        {shown}
        <span className="ptalk__rest">{line.slice(shown.length)}</span>
      </h1>

      <div className="card splan__card">
        {groups.map(({ g, items: list }) => (
          <section key={g}>
            <h2>{groupTitle(g)}</h2>
            {list.map((item) => {
              const h = nameOf(item)
              const now = changed?.id === item.id
              return (
                <button key={item.id} className={`splan__row${now ? ' splan__row--new' : ''}`} onClick={() => setOpen({ kind: 'edit', id: item.id })} aria-label={`Cambiar: ${h.name}`}>
                  <span className="hcard__icon">
                    <HabitIcon habit={h} />
                  </span>
                  <span className="splan__text">
                    <b>{h.name}</b>
                    <small>{planLine(item.plan)}</small>
                  </span>
                  {now && changed.isNew && <em>Nuevo</em>}
                  <Icon name="pencil" size={19} />
                </button>
              )
            })}
          </section>
        ))}
        {room > 0 && (
          <button className="addline" onClick={() => setOpen({ kind: 'add', group: groups[0]?.g ?? SIMPLE })}>
            + Agregar un hábito
          </button>
        )}
      </div>

      <div className="mq-foot splan__foot">
        <Button variant="gold" disabled={!items.length} onClick={onAccept}>
          ¡Me gusta, arranquemos!
        </Button>
      </div>

      {open?.kind === 'edit' && editing && (
        <Ficha
          key={editing.id}
          habit={nameOf(editing)}
          plan={editing.plan}
          onClose={() => setOpen(null)}
          onSave={(plan) => {
            onChange(items.map((i) => (i.id === editing.id ? { ...i, plan } : i)), own)
            if (JSON.stringify(plan) === JSON.stringify(editing.plan)) return setOpen(null)
            const days = daysSaid(plan.days)
            say(plan.hours ? `Anotado. ${days[0].toUpperCase()}${days.slice(1)} a las ${hoursText(plan)}.` : 'Anotado. Así queda mejor para vos.', editing.id)
          }}
        >
          <div className="ficha__more">
            <button className="textbtn" onClick={() => setOpen({ kind: 'swap', id: editing.id })}>
              Cambiar por otro
            </button>
            <button
              className="textbtn textbtn--soft"
              onClick={() => {
                onChange(items.filter((i) => i.id !== editing.id), own.filter((h) => h.id !== editing.id))
                say('Listo, lo saqué. Mejor pocos y que salgan.', null)
              }}
            >
              Sacarlo del plan
            </button>
          </div>
        </Ficha>
      )}

      {open?.kind === 'swap' && editing && (
        <Sheet title="¿Cuál te va mejor?" onClose={() => setOpen(null)}>
          <p className="bsheet__lead">{editing.group === SIMPLE ? 'También son victorias simples.' : `También son ${groupTitle(editing.group).replace('Para', 'para')}.`}</p>
          <Options items={othersOf(editing.group, taken)} onPick={(item) => put(item, editing.id)} />
          <Button variant="light" onClick={() => setOpen({ kind: 'own', group: editing.group, instead: editing.id })}>
            Escribir el mío
          </Button>
        </Sheet>
      )}

      {open?.kind === 'add' && (
        <Sheet title="Sumá uno más" onClose={() => setOpen(null)}>
          <p className="bsheet__lead">{room === 1 ? 'Con este llegás a siete, el tope por ahora.' : `Podés sumar hasta ${room} más.`}</p>
          <div className="splan__chips" role="radiogroup" aria-label="Área">
            {areasOf(answers).map((a) => (
              <button key={a.id} role="radio" aria-checked={a.id === open.group} className={a.id === open.group ? 'on' : ''} onClick={() => setOpen({ kind: 'add', group: a.id })}>
                {a.emoji} {a.short}
              </button>
            ))}
          </div>
          <Options key={open.group} items={othersOf(open.group, taken)} onPick={(item) => put(item)} />
          <Button variant="light" onClick={() => setOpen({ kind: 'own', group: open.group })}>
            Escribir el mío
          </Button>
        </Sheet>
      )}

      {open?.kind === 'own' && (
        <NewFicha
          onClose={() => setOpen(null)}
          onCreate={(made, plan) => {
            const h = { id: newHabitId(), ...made }
            const group = areaById(open.group) ? open.group : SIMPLE
            put({ id: h.id, group, plan }, open.instead, [...own, h])
          }}
        />
      )}
    </div>
  )
}

function Options({ items, onPick }: { items: PlanItem[]; onPick: (item: PlanItem) => void }) {
  const s = useGame((g) => g)
  return (
    <div className="bsheet__scroll">
      {items.map((item) => {
        const h = findHabit(s, item.id)
        return (
          <button key={item.id} className="hrowlist" onClick={() => onPick(item)}>
            <span className="hcard__icon">
              <HabitIcon habit={h} />
            </span>
            <span className="hrowlist__text">
              <b>{h.name}</b>
              <small>{planLine(item.plan)}</small>
            </span>
          </button>
        )
      })}
    </div>
  )
}
