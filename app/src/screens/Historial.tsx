import { useState } from 'react'
import { PlanSheet } from '../components/HabitSheets'
import { Libreta } from '../components/Libreta'
import { Marks } from '../components/Marks'
import { Button, HabitIcon, Icon, Sheet } from '../components/ui'
import { addMonths, dayMark, dayNames, firstDayOf, habitStats, lastDays, monthWeeks, weekCount, type Stats } from '../game/history'
import { daysText, isDaily, numberText, UNITS } from '../game/plans'
import { MARK_LABEL } from '../game/review'
import { findHabit, planOf, todayKey, useGame, weekday, type GameState } from '../game/store'
import { speak } from '../game/voice'
import { useTalk } from './Onboarding'

// The history per habit (design: https://claude.ai/artifact/KV1Ae3FYvhvLcqbNkU3tR6), opened from
// the Paucho tab: your habits with their last seven days, and each one's own page.

const LETTERS = ['D', 'L', 'M', 'M', 'J', 'V', 'S']
const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

/** The letters over a row of days that ends today. */
export function DayLetters({ days }: { days: string[] }) {
  return (
    <span className="wmarks" aria-hidden>
      {days.map((d, i) => (
        <i key={d} className="wmark wmark--letter">
          {i === days.length - 1 ? 'Hoy' : LETTERS[weekday(d)]}
        </i>
      ))}
    </span>
  )
}

/** «Tus hábitos»: how each one has been going these seven days. */
export function HistorySheet({ onClose }: { onClose: () => void }) {
  const s = useGame((g) => g)
  const [open, setOpen] = useState<string | null>(null)
  if (open && s.habits.includes(open)) return <HabitHistory id={open} onClose={() => setOpen(null)} />
  const days = lastDays(s)
  return (
    <Sheet title="Tus hábitos" onClose={onClose}>
      <p className="bsheet__lead">Tocá uno para ver cómo venís.</p>
      <div className="hist__letters">
        <DayLetters days={days} />
      </div>
      <div className="bsheet__scroll">
        {s.habits.map((id) => {
          const h = findHabit(s, id)
          const marks = days.map((d) => dayMark(s, id, d))
          const { done, due } = weekCount(marks, planOf(s, id).days.length)
          return (
            <button key={id} className="hrowlist hist__row" onClick={() => setOpen(id)}>
              <span className="hcard__icon">
                <HabitIcon habit={h} />
              </span>
              <span className="hrowlist__text">
                <span className="hist__name">
                  <b>{h.name}</b>
                  {due > 0 && (
                    <small>
                      {done} de {due}
                    </small>
                  )}
                </span>
                <Marks marks={marks} days={dayNames(days)} />
              </span>
            </button>
          )
        })}
      </div>
    </Sheet>
  )
}

/** Under this many times there isn't much to tell yet. */
const NEW_TIMES = 3
function tale(stats: Stats) {
  if (stats.times < NEW_TIMES) return speak('historia_nueva')
  if (stats.total) return speak('historia_total', { total: stats.total.text })
  return speak('historia_veces', { n: stats.times })
}
const shortDay = (day: string) => `${Number(day.slice(8))} ${MONTHS[Number(day.slice(5, 7)) - 1].slice(0, 3).toLowerCase()}`

/** One habit's page: Paucho reading his notes, its numbers, and its months. */
function HabitHistory({ id, onClose }: { id: string; onClose: () => void }) {
  const s = useGame((g) => g)
  const [editing, setEditing] = useState(false)
  const stats = habitStats(s, id)
  const [line] = useState(() => tale(stats)?.text ?? '')
  const { shown, talking } = useTalk(line)
  if (editing) return <PlanSheet id={id} onClose={() => setEditing(false)} />
  const h = findHabit(s, id)
  const plan = planOf(s, id)
  const daily = isDaily(plan)
  return (
    <Sheet
      title={h.name}
      onClose={onClose}
      top={
        <div className="hist__top">
          <div className="hist__guy">
            <Libreta talking={talking} reaction={null} />
          </div>
          <p className="hist__bubble">
            <span aria-hidden>{line}</span>
            <span>{shown}</span>
          </p>
        </div>
      }
      head={
        <div className="ficha__head">
          <button className="hist__nav" aria-label="Volver" onClick={onClose}>
            <Icon name="back" />
          </button>
          <span className="hcard__icon">
            <HabitIcon habit={h} />
          </span>
          <div>
            <h2 className="bsheet__title">{h.name}</h2>
            <small className="hist__days">{daysText(plan.days)}</small>
          </div>
        </div>
      }
    >
      <div className="bsheet__scroll">
        <div className="hist__stats">
          <Stat n={numberText(stats.times)} label={stats.times === 1 ? 'vez' : 'veces'} />
          {stats.total && plan.goal && (
            <Stat
              n={numberText(stats.total.n)}
              label={`${stats.total.n === 1 ? UNITS[plan.goal.unit].one : UNITS[plan.goal.unit].many}${stats.total.since ? ` desde el ${shortDay(stats.total.since)}` : ''}`}
            />
          )}
          {daily ? <Stat n={String(stats.run)} label="mejor seguidilla" /> : <Stat n={`${stats.week.done} de ${stats.week.of}`} label="mejor semana" />}
        </div>
        <Month s={s} id={id} daily={daily} />
      </div>
      <Button variant="gold" onClick={() => setEditing(true)}>
        Cambiar este hábito
      </Button>
    </Sheet>
  )
}

const Stat = ({ n, label }: { n: string; label: string }) => (
  <span className="hist__stat">
    <b>{n}</b>
    <small>{label}</small>
  </span>
)

function Month({ s, id, daily }: { s: GameState; id: string; daily: boolean }) {
  const today = todayKey(s)
  const [month, setMonth] = useState(today.slice(0, 7))
  const first = firstDayOf(s, id).slice(0, 7)
  const [y, m] = month.split('-').map(Number)
  const name = `${MONTHS[m - 1]}${y === Number(today.slice(0, 4)) ? '' : ` ${y}`}`
  const weeks = monthWeeks(s, id, month)
  const has = (mark: string) => weeks.some((w) => w.cells.some((c) => c?.mark === mark))
  return (
    <div className={`hist__month${daily ? '' : ' hist__month--weeks'}`}>
      <div className="hist__bar">
        <button className="hist__nav" aria-label="Mes anterior" disabled={month <= first} onClick={() => setMonth(addMonths(month, -1))}>
          <Icon name="back" />
        </button>
        <b>{name}</b>
        <button className="hist__nav" aria-label="Mes siguiente" disabled={month >= today.slice(0, 7)} onClick={() => setMonth(addMonths(month, 1))}>
          <Icon name="right" />
        </button>
      </div>
      <div className="hist__week hist__week--head" aria-hidden>
        {[1, 2, 3, 4, 5, 6, 0].map((d) => (
          <i key={d}>{LETTERS[d]}</i>
        ))}
        {!daily && <i>Semana</i>}
      </div>
      {weeks.map((w, i) => (
        <div key={i} className="hist__week">
          {w.cells.map((c, k) =>
            c ? (
              <i
                key={c.day}
                className={`hist__day hist__day--${c.mark}${c.day === today ? ' hist__day--now' : ''}`}
                role="img"
                aria-label={`${c.n}${c.mark === 'none' ? '' : `: ${c.mark === 'today' ? 'hoy, todavía podés' : MARK_LABEL[c.mark]}`}`}
              >
                {c.mark === 'skip' ? '💤' : c.n}
              </i>
            ) : (
              <i key={k} />
            ),
          )}
          {!daily && (
            <small>
              {w.done > 0 && `${w.done} de ${w.of}`}
            </small>
          )}
        </div>
      ))}
      <p className="hist__legend">
        <span>
          <i className="hist__key" aria-hidden />
          Hecho
        </span>
        {has('some') && (
          <span>
            <i className="hist__key hist__key--some" aria-hidden />A medias
          </span>
        )}
        {has('skip') && <span>💤 «Hoy no puedo»{daily && ': no corta la seguidilla'}</span>}
      </p>
    </div>
  )
}
