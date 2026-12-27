import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { HABIT_EMOJIS, type HabitDef } from '../game/content'
import { daysText, EVERY_DAY, goalText, LEADS, MAX_HOURS, MAX_TIMES, minutesOf, numberText, stepAmount, tickHint, tidy, UNITS, type HabitPlan, type Unit } from '../game/plans'
import { haptic, sfx } from '../game/sound'
import { DEFAULT_PLAN, useGame } from '../game/store'
import { NotifAsk } from './NotifAsk'
import { Button, ChoiceRow, HabitIcon, Icon, SelectField, Sheet, Switch } from './ui'

const LETTERS = ['D', 'L', 'M', 'M', 'J', 'V', 'S']
const DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
const NAME_MAX = 40

/**
 * «La ficha del hábito»: the one sheet to change or create a habit, wherever it is opened from
 * (the plan, Home's ✏️, a habit of your own, the weekly review). Its days, how much a day, its
 * hours and whether Paucho warns you. Only the foot changes: `children` go under the button.
 */
export function Ficha({
  habit,
  plan: start,
  own,
  onSave,
  onClose,
  children,
}: {
  habit: HabitDef
  plan: HabitPlan
  /** A new one of yours: it asks for its name first (and its emoji, if you tap it). */
  own?: boolean
  onSave: (plan: HabitPlan, made: { name: string; emoji: string }) => void
  onClose: () => void
  children?: ReactNode
}) {
  const [plan, setPlan] = useState(() => tidy(start))
  const [name, setName] = useState(habit.name)
  const [emoji, setEmoji] = useState(habit.emoji ?? '⭐')
  const [naming, setNaming] = useState(!!own)
  const [open, setOpen] = useState<null | 'emoji' | 'unit' | 'lead' | { hour: number; warn?: boolean }>(null)
  const [asking, setAsking] = useState<HabitPlan | null>(null)
  const subscribed = useGame((g) => !!g.pushSubscription)
  const change = (p: Partial<HabitPlan>) => setPlan((old) => tidy({ ...old, ...p }))
  const hours = plan.hours ?? []
  const unit = plan.goal ? (plan.goal.n === 1 ? UNITS[plan.goal.unit].one : UNITS[plan.goal.unit].many) : plan.times === 1 ? 'vez' : 'veces'

  const toggleDay = (d: number) => {
    const days = plan.days.includes(d) ? plan.days.filter((x) => x !== d) : [...plan.days, d]
    // at least one stays
    if (days.length) change({ days })
    else haptic('warning')
  }
  /** Turns the warning on; with the phone's notifications off, Paucho asks first. */
  const warn = (p: HabitPlan) => (subscribed ? setPlan(tidy(p)) : setAsking(p))
  const saveHour = (i: number, hour: string | null, andWarn?: boolean) => {
    const next = [...hours]
    if (hour) next[i] = hour
    else next.splice(i, 1)
    const p = tidy({ ...plan, hours: next })
    setPlan(p)
    setOpen(null)
    if (hour && andWarn) warn({ ...p, remind: 0 })
  }

  return (
    <>
      <Sheet
        title={own ? 'Tu hábito' : habit.name}
        onClose={onClose}
        head={
          <div className="ficha__head">
            {own ? (
              <button className="hcard__icon ficha__icon" aria-label="Cambiar el ícono" onClick={() => setOpen('emoji')}>
                <HabitIcon habit={{ ...habit, emoji }} />
              </button>
            ) : (
              <span className="hcard__icon ficha__icon">
                <HabitIcon habit={habit} />
              </span>
            )}
            {naming ? (
              <input
                className="ficha__name"
                value={name}
                maxLength={NAME_MAX}
                autoFocus={!own}
                placeholder="¿Cómo se llama?"
                aria-label="Nombre del hábito"
                enterKeyHint="done"
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
              />
            ) : (
              <>
                <h2 className="bsheet__title">{name}</h2>
                <button className="ficha__pencil" aria-label="Cambiar el nombre" onClick={() => setNaming(true)}>
                  <Icon name="pencil" />
                </button>
              </>
            )}
          </div>
        }
      >
        <div className="ficha">
          <section>
            <div className="ficha__title">
              <h3>¿Qué días?</h3>
              <span>{daysText(plan.days)}</span>
            </div>
            <div className="daypicker" role="group" aria-label="Días">
              {EVERY_DAY.map((d) => (
                <button key={d} className={plan.days.includes(d) ? 'on' : ''} aria-pressed={plan.days.includes(d)} aria-label={DAY_NAMES[d]} onClick={() => toggleDay(d)}>
                  {LETTERS[d]}
                </button>
              ))}
            </div>
          </section>

          <section>
            <div className="ficha__title">
              <h3>¿Cuánto por día?</h3>
            </div>
            <div className="amount">
              <button className="amount__step" aria-label="Menos" disabled={plan.goal ? stepAmount(plan, -1).goal!.n === plan.goal.n : plan.times <= 1} onClick={() => setPlan(stepAmount(plan, -1))}>
                −
              </button>
              <NumberField plan={plan} onChange={(p) => setPlan(tidy(p))} />
              <button className="amount__step" aria-label="Más" disabled={plan.goal ? plan.goal.n >= UNITS[plan.goal.unit].max : plan.times >= MAX_TIMES} onClick={() => setPlan(stepAmount(plan, 1))}>
                +
              </button>
              <SelectField label="Medida" value={unit} onClick={() => setOpen('unit')} />
            </div>
            <p className="ficha__hint">{tickHint(plan)}</p>
          </section>

          <section>
            <div className="ficha__title">
              <h3>¿A qué hora?</h3>
              {!hours.length && <span>Cuando sea</span>}
            </div>
            <div className="hours">
              {hours.map((h, i) => (
                <div className="hours__one" key={h}>
                  <button className="hours__time" onClick={() => setOpen({ hour: i })} aria-label={`Cambiar la hora: ${h}`}>
                    {h}
                  </button>
                  <button className="hours__off" onClick={() => saveHour(i, null)} aria-label={`Quitar ${h}`}>
                    <Icon name="close" />
                  </button>
                </div>
              ))}
              {(!hours.length || hours.length < Math.min(plan.times, MAX_HOURS)) && (
                <button className="addline" onClick={() => setOpen({ hour: hours.length })}>
                  {hours.length > 1 ? '+ Otra' : hours.length ? '+ Otra hora' : '+ Elegir una hora'}
                </button>
              )}
            </div>
          </section>

          <section>
            <div className="ficha__warn">
              <div>
                <h3>Avisarme</h3>
                {!hours.length && <span>Elegí una hora y te aviso.</span>}
              </div>
              <Switch
                label="Avisarme"
                on={plan.remind != null}
                onChange={(on) => {
                  if (!on) change({ remind: undefined })
                  else if (hours.length) warn({ ...plan, remind: 0 })
                  else setOpen({ hour: 0, warn: true })
                }}
              />
            </div>
            {plan.remind != null && <SelectField label="Cuándo" icon="right" value={leadLabel(plan.remind, hours.length)} onClick={() => setOpen('lead')} />}
          </section>
        </div>
        <div className="ficha__foot">
          <Button
            variant="gold"
            disabled={own && !name.trim()}
            onClick={() => {
              const said = name.trim()
              sfx('place')
              onSave(own || !said ? plan : tidy({ ...plan, name: said === habit.name ? plan.name : said }), { name: said, emoji })
            }}
          >
            {own ? 'Crear el hábito' : 'Guardar'}
          </Button>
          {children}
        </div>
      </Sheet>

      {open === 'emoji' && (
        <Sheet title="Elegí un ícono" onClose={() => setOpen(null)}>
          <div className="emojis ficha__emojis" role="radiogroup" aria-label="Ícono">
            {['⭐', ...HABIT_EMOJIS].map((e) => (
              <button
                key={e}
                role="radio"
                aria-checked={e === emoji}
                className={`emojis__opt${e === emoji ? ' emojis__opt--on' : ''}`}
                onClick={() => {
                  setEmoji(e)
                  setOpen(null)
                }}
              >
                {e}
              </button>
            ))}
          </div>
        </Sheet>
      )}
      {open === 'unit' && (
        <Sheet title="¿Cómo lo medís?" onClose={() => setOpen(null)}>
          <div className="choices" role="radiogroup" aria-label="Medida">
            <ChoiceRow
              on={!plan.goal}
              onClick={() => {
                change({ goal: undefined })
                setOpen(null)
              }}
            >
              veces
            </ChoiceRow>
            <p className="ficha__hint">Sumás una cada vez que lo hacés.</p>
            <p className="ficha__hint ficha__hint--gap">O una meta, que marcás una vez al llegar:</p>
            <div className="choices__grid">
              {(Object.keys(UNITS) as Unit[]).map((u) => (
                <ChoiceRow
                  key={u}
                  on={plan.goal?.unit === u}
                  onClick={() => {
                    if (plan.goal?.unit !== u) change({ goal: { unit: u, n: UNITS[u].start } })
                    setOpen(null)
                  }}
                >
                  {UNITS[u].many}
                </ChoiceRow>
              ))}
            </div>
          </div>
        </Sheet>
      )}
      {open === 'lead' && (
        <Sheet title="¿Cuándo te aviso?" onClose={() => setOpen(null)}>
          <div className="choices" role="radiogroup" aria-label="Cuándo">
            {LEADS.map(([m]) => (
              <ChoiceRow
                key={m}
                on={plan.remind === m}
                onClick={() => {
                  change({ remind: m })
                  setOpen(null)
                }}
              >
                {leadLabel(m, hours.length)}
              </ChoiceRow>
            ))}
          </div>
        </Sheet>
      )}
      {open && typeof open === 'object' && (
        <HourSheet start={hours[open.hour] ?? nextHour(hours)} onClose={() => setOpen(null)} onSave={(h) => saveHour(open.hour, h, open.warn)} several={hours.length > 1} onNone={hours[open.hour] ? () => saveHour(open.hour, null) : hours.length ? undefined : () => setOpen(null)} />
      )}
      {asking && (
        <NotifAsk
          habit
          onClose={(on) => {
            if (on) setPlan(tidy(asking))
            setAsking(null)
          }}
        />
      )}
    </>
  )
}

/** A new habit of your own (`from`: an idea to start with). */
export function NewFicha({ from, onCreate, onClose }: { from?: { name: string; emoji: string; goal?: HabitPlan['goal'] }; onCreate: (h: { name: string; emoji: string }, plan: HabitPlan) => void; onClose: () => void }) {
  return <Ficha own habit={{ id: 'nuevo', name: from?.name ?? '', emoji: from?.emoji ?? '⭐' }} plan={{ ...DEFAULT_PLAN, goal: from?.goal }} onClose={onClose} onSave={(plan, made) => onCreate(made, plan)} />
}

const leadLabel = (m: number, hours: number) => (m === 0 && hours > 1 ? 'A la hora de cada uno' : LEADS.find(([x]) => x === m)![1])

/** Where the wheel opens: a sensible hour, and a while after the last one. */
function nextHour(hours: string[]) {
  if (!hours.length) return '09:00'
  const m = Math.min(22 * 60, minutesOf(hours[hours.length - 1]) + 180)
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:00`
}

/** The number, which you can also write. */
function NumberField({ plan, onChange }: { plan: HabitPlan; onChange: (p: HabitPlan) => void }) {
  const value = plan.goal?.n ?? plan.times
  // while it's being written; null = what the plan says
  const [text, setText] = useState<string | null>(null)
  const decimals = plan.goal?.unit === 'km' || plan.goal?.unit === 'hs'
  const done = () => {
    const n = decimals ? Math.round(Number((text ?? '').replace(',', '.')) * 10) / 10 : Math.round(Number((text ?? '').replace(/\D/g, '')))
    if (n > 0) onChange(plan.goal ? { ...plan, goal: { ...plan.goal, n } } : { ...plan, times: n })
    setText(null)
  }
  return (
    <input
      className={`amount__n${value > 999 ? ' amount__n--long' : ''}`}
      value={text ?? numberText(value)}
      inputMode={decimals ? 'decimal' : 'numeric'}
      enterKeyHint="done"
      maxLength={6}
      aria-label={`Cantidad: ${plan.goal ? goalText(plan.goal) : value}. Tocá para escribirla`}
      // it opens empty, with the number behind: you write the new one, or leave it as it was
      placeholder={numberText(value)}
      onFocus={() => setText('')}
      onChange={(e) => setText(e.target.value)}
      onBlur={done}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
    />
  )
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'))

/** The hour, on two wheels. */
function HourSheet({ start, several, onSave, onNone, onClose }: { start: string; several: boolean; onSave: (h: string) => void; onNone?: () => void; onClose: () => void }) {
  const [h, setH] = useState(start.slice(0, 2))
  const [m, setM] = useState(String(Math.floor(Number(start.slice(3)) / 5) * 5).padStart(2, '0'))
  return (
    <Sheet title="¿A qué hora?" onClose={onClose}>
      <div className="wheels">
        <Wheel label="Hora" values={HOURS} value={h} onChange={setH} />
        <b aria-hidden>:</b>
        <Wheel label="Minutos" values={MINUTES} value={m} onChange={setM} />
      </div>
      <Button variant="gold" onClick={() => onSave(`${h}:${m}`)}>
        Listo
      </Button>
      {onNone && (
        <button className="textbtn" onClick={onNone}>
          {several ? 'Quitar esta hora' : 'Sin hora, cuando sea'}
        </button>
      )}
    </Sheet>
  )
}

const ROW = 44
function Wheel({ label, values, value, onChange }: { label: string; values: string[]; value: string; onChange: (v: string) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const at = values.indexOf(value)
  const shown = useRef(at)
  useLayoutEffect(() => {
    box.current!.scrollTop = shown.current * ROW
  }, [])
  // the last tick counts, even if the sheet closes while it still turns
  useEffect(() => {
    shown.current = at
  }, [at])
  const go = (i: number) => box.current?.scrollTo({ top: Math.max(0, Math.min(values.length - 1, i)) * ROW, behavior: 'smooth' })
  return (
    <div
      ref={box}
      className="wheel"
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={Number(value)}
      aria-valuetext={value}
      onScroll={(e) => {
        const i = Math.max(0, Math.min(values.length - 1, Math.round(e.currentTarget.scrollTop / ROW)))
        if (i === shown.current) return
        shown.current = i
        haptic('tick')
        onChange(values[i])
      }}
      onKeyDown={(e) => {
        const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
        if (!d) return
        e.preventDefault()
        go(at + d)
      }}
    >
      {values.map((v, i) => (
        <span key={v} className={i === at ? 'on' : Math.abs(i - at) > 1 ? 'far' : ''} onClick={() => go(i)}>
          {v}
        </span>
      ))}
    </div>
  )
}

