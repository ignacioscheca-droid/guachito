import { useEffect, useState, type ReactNode } from 'react'
import { daysLine, planLine } from '../components/HabitPlanFields'
import { PlanSheet } from '../components/HabitSheets'
import { Libreta, type Reaction } from '../components/Libreta'
import { PauchoTalk } from '../components/PauchoTalk'
import { Button, HabitIcon } from '../components/ui'
import { LADDERS, type HabitDef } from '../game/content'
import type { Situacion } from '../game/lines'
import { haptic, sfx } from '../game/sound'
import { actions, addDays, findHabit, getState, planOf, todayKey, type GameState, type HabitPlan } from '../game/store'
import { mondayOf, proposalFor, weekReview, type Mark, type Proposal, type ReviewRow } from '../game/review'
import { speak } from '../game/voice'
import { useTalk } from './Onboarding'

const LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const MARK_LABEL: Record<Mark, string> = { done: 'hecho', some: 'a medias', skip: 'hoy no pude', miss: 'sin marcar', off: 'libre' }
const LINE: Record<Proposal['kind'], Situacion> = {
  aflojar: 'repaso_aflojar',
  dias: 'repaso_dias',
  subir: 'repaso_subir',
  cambiar: 'repaso_cambiar',
  pausar: 'repaso_pausar',
}
const MOOD: Record<Proposal['kind'], Reaction> = { aflojar: 'curioso', dias: 'asiente', subir: 'contento', cambiar: 'curioso', pausar: 'curioso' }

const Letters = () => (
  <span className="wmarks">
    {LETTERS.map((l, i) => (
      <i key={i} className="wmark wmark--letter">
        {l}
      </i>
    ))}
  </span>
)

function Marks({ marks }: { marks: Mark[] }) {
  return (
    <span className="wmarks">
      {marks.map((m, i) => (
        <i key={i} className={`wmark wmark--${m}`} role="img" aria-label={`${LETTERS[i]}: ${MARK_LABEL[m]}`}>
          {m === 'done' ? (
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M5.5 12.5l4.2 4.2L18.5 7.5" />
            </svg>
          ) : m === 'skip' ? (
            '💤'
          ) : null}
        </i>
      ))}
    </span>
  )
}

/** What changes, in two words: the size, the times or the days. */
function changeLabel(plan: HabitPlan, other: HabitPlan, h: HabitDef) {
  const ladder = LADDERS[h.id]
  const amount = plan.amount ?? ladder?.start
  if (amount !== (other.amount ?? ladder?.start)) return amount ? `${amount} ${ladder.unit[1]}` : 'Sin contar'
  if (plan.times !== other.times) return `${plan.times} ${(h.unit ?? ['vez', 'veces'])[plan.times === 1 ? 0 : 1]} por día`
  if (plan.when.kind === 'daily') return 'Todos los días'
  if (plan.when.kind === 'days') return daysLine(plan.when.days)
  return `${plan.when.times} ${plan.when.times === 1 ? 'vez' : 'veces'} por semana`
}

/** A page of his libreta: Paucho on top saying the line, what it's about below, the buttons at the foot. */
function Page({ line, mood, full, children, actions: foot }: { line: string; /** A long list below: he gives it some of his size. */ full?: boolean; mood: Reaction | null; children: ReactNode; actions: ReactNode }) {
  const { shown, talking } = useTalk(line, 250)
  const [reaction, setReaction] = useState<{ key: number; pose: Reaction } | null>(null)
  useEffect(() => {
    if (!talking && shown && mood) setReaction({ key: 1, pose: mood })
  }, [talking, shown, mood])
  return (
    <div className={`review${full ? ' review--full' : ''}`}>
      <div className="review__body">
        <div className="review__guy">
          <Libreta talking={talking} reaction={reaction} />
        </div>
        <h1 className="mi-bubble review__bubble" aria-label={line}>
          {shown}
          <span className="ptalk__rest">{line.slice(shown.length)}</span>
        </h1>
        {children}
      </div>
      <div className="review__foot">{foot}</div>
    </div>
  )
}

/** «60 páginas»: what a habit with a size added up to in the week. */
function totalOf(s: GameState, row: ReviewRow | undefined) {
  const ladder = row && LADDERS[row.id]
  const amount = row && (planOf(s, row.id).amount ?? ladder?.start)
  return ladder && amount && row.done >= 3 ? `${amount * row.done} ${ladder.unit[1]}` : ''
}

/**
 * The weekly review, once a week after the mate: Paucho up close invites you over Home, shows you
 * the week in his libreta, and proposes one change at most (game/review.ts). `demo` = a made-up
 * save, from the test menu: nothing is kept.
 */
export function Review({ demo, onDone }: { demo?: GameState; onDone: (refused: boolean) => void }) {
  // the week as it was when it opened: accepting a change doesn't redraw it
  const [s] = useState(() => demo ?? getState())
  const [week] = useState(() => weekReview(s))
  const [proposal] = useState(() => proposalFor(s))
  const [step, setStep] = useState<'invite' | 'week' | 'proposal' | 'saved'>('invite')
  const [editing, setEditing] = useState(false)
  const [changed, setChanged] = useState<string | null>(null)
  const [lines] = useState(() => {
    const line = (sit: Situacion, ctx = {}) => speak(sit, ctx, s)?.text ?? ''
    const { best } = week
    return {
      invite: line('repaso_invita'),
      week: line('repaso_semana', best && best.done >= 5 ? { habito: findHabit(s, best.id).name, n: best.done, total: totalOf(s, best) } : {}),
      proposal: proposal ? line(LINE[proposal.kind], { habito: findHabit(s, proposal.id).name }) : '',
    }
  })
  const [savedLine, setSavedLine] = useState('')
  const h = proposal && findHabit(s, proposal.id)

  // seen once he shows it (or you leave it for later): closing the app before that brings it back
  const seen = () => {
    if (!demo) actions.reviewSeen(mondayOf(todayKey(s)))
  }
  const answer = (yes: boolean) => {
    if (proposal && !demo) actions.answerReview({ id: proposal.id, kind: proposal.kind, yes })
    seen()
  }
  const saved = (id: string | null) => {
    setChanged(id)
    setSavedLine(speak(id ? 'repaso_anotado' : 'repaso_descansa', {}, s)?.text ?? '')
    sfx('place')
    haptic('success')
    setStep('saved')
  }
  const accept = () => {
    if (!proposal) return
    if (!demo) {
      if (proposal.plan) actions.setPlan(proposal.id, proposal.plan)
      else if (proposal.other) actions.swapHabit(proposal.id, proposal.other)
      else actions.removeHabit(proposal.id)
    }
    answer(true)
    saved(proposal.other ?? (proposal.plan ? proposal.id : null))
  }
  // «Lo cambio yo»: the habit's own sheet; closed without a change, the proposal is still there
  const edited = () => {
    setEditing(false)
    const now = getState()
    const id = proposal!.id
    if (now.habits.includes(id) && JSON.stringify(planOf(now, id)) === JSON.stringify(planOf(s, id))) return
    seen()
    saved(now.habits.includes(id) ? id : null)
  }

  if (step === 'invite')
    return (
      <PauchoTalk pose="b1_saluda" text={lines.invite}>
        <Button
          variant="gold"
          onClick={() => {
            sfx('cheer')
            setStep('week')
            if (!proposal) seen()
          }}
        >
          ¡A ver!
        </Button>
        <Button
          variant="light"
          onClick={() => {
            seen()
            onDone(false)
          }}
        >
          Esta semana no
        </Button>
      </PauchoTalk>
    )

  if (step === 'week')
    return (
      <Page
        key="week"
        full={week.rows.length > 5}
        line={lines.week}
        mood="contento"
        actions={
          <Button variant="gold" onClick={() => (proposal ? setStep('proposal') : onDone(false))}>
            {proposal ? `¿Y ahora qué, ${s.name}?` : '¡Vamos por otra!'}
          </Button>
        }
      >
        <div className="card review__card">
          <div className="review__head">
            <h2>
              {week.total} {week.total === 1 ? 'hábito hecho' : 'hábitos hechos'}
            </h2>
            {week.more > 0 && <span>{week.more} más que la anterior</span>}
          </div>
          <div className="review__row" aria-hidden>
            <span className="review__icon review__icon--none" />
            <Letters />
          </div>
          {week.rows.map((r) => {
            const habit = findHabit(s, r.id)
            return (
              <div className="review__row" key={r.id}>
                <span className="review__icon">
                  <HabitIcon habit={habit} />
                </span>
                <span className="review__text">
                  <b>{habit.name}</b>
                  <Marks marks={r.marks} />
                </span>
              </div>
            )
          })}
        </div>
      </Page>
    )

  if (step === 'proposal' && proposal && h) {
    const plan = planOf(s, h.id)
    const weekly = plan.when.kind === 'week' ? plan.when.times : 0
    const monday = mondayOf(todayKey(s))
    const past = [-14, -7].map((n) => {
      const start = addDays(monday, n)
      const row = n === -7 ? week.rows.find((r) => r.id === h.id)! : weekBefore(s, h.id)
      return { label: `Semana del ${Number(start.slice(8))}`, row }
    })
    // two weeks of nothing: his line says it, no row of holes
    const tried = past.some(({ row }) => row.marks.some((m) => m !== 'miss' && m !== 'off'))
    const from = proposal.other ? h.name : proposal.plan ? changeLabel(plan, proposal.plan, h) : 'En tu lista'
    const to = proposal.other ? findHabit(s, proposal.other).name : proposal.plan ? changeLabel(proposal.plan, plan, h) : 'Descansa'
    return (
      <>
        <Page
          key="proposal"
          line={lines.proposal}
          mood={MOOD[proposal.kind]}
          actions={
            <>
              <Button variant="gold" onClick={accept}>
                ¡Dale, probemos!
              </Button>
              <Button
                variant="light"
                onClick={() => {
                  answer(false)
                  onDone(true)
                }}
              >
                Dejalo como está
              </Button>
              <Button variant="ghost" onClick={() => (demo ? saved(h.id) : setEditing(true))}>
                Lo cambio yo
              </Button>
            </>
          }
        >
          <div className="card review__card">
            <div className="review__habit">
              <span className="review__icon review__icon--big">
                <HabitIcon habit={h} />
              </span>
              <h2>{h.name}</h2>
            </div>
            {!weekly && tried && (
              <div className="review__past" aria-hidden>
                <span />
                <Letters />
              </div>
            )}
            {tried && past.map(({ label, row }) => (
              <div className="review__past" key={label}>
                <span>{label}</span>
                <Marks marks={weekly ? Array.from({ length: weekly }, (_, i) => (i < row.done ? 'done' : 'miss')) : row.marks} />
              </div>
            ))}
            <div className="review__change">
              <span>
                <small>Hasta ahora</small>
                <b>{from}</b>
              </span>
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M4 12h15M13 6l6 6-6 6" />
              </svg>
              <span className="review__new">
                <small>Desde hoy</small>
                <b>{to}</b>
              </span>
            </div>
          </div>
        </Page>
        {editing && <PlanSheet id={h.id} onClose={edited} />}
      </>
    )
  }

  // the list as it is from now on, the change marked
  const now = demo && proposal ? applied(demo, proposal) : getState()
  const list = changed ? [changed, ...now.habits.filter((id) => id !== changed)] : now.habits
  return (
    <Page
      key="saved"
      full={list.length > 6}
      line={savedLine}
      mood="anotado"
      actions={
        <Button variant="gold" onClick={() => onDone(false)}>
          ¡Vamos, {s.name}!
        </Button>
      }
    >
      <div className="card review__card review__card--list">
        <h2>Tu semana</h2>
        {list.map((id) => {
          const habit = findHabit(now, id)
          return (
            <div className={`review__item${id === changed ? ' review__item--new' : ''}`} key={id}>
              <span className="review__icon">
                <HabitIcon habit={habit} />
              </span>
              <span className="review__text">
                <b>{habit.name}</b>
                <small>{planLine(planOf(now, id), habit)}</small>
              </span>
              {id === changed && <em>{s.habits.includes(id) ? 'Cambió' : 'Nuevo'}</em>}
            </div>
          )
        })}
      </div>
    </Page>
  )
}

/** The week before last of one habit, read as if today were seven days ago. */
function weekBefore(s: GameState, id: string): ReviewRow {
  return weekReview({ ...s, habits: [id], planSince: { [id]: '' }, dayOffset: s.dayOffset - 7 }).rows[0]
}

/** A made-up save with the proposal accepted, to show the demo's last page. */
function applied(s: GameState, p: Proposal): GameState {
  if (p.plan) return { ...s, habitPlans: { ...s.habitPlans, [p.id]: p.plan } }
  return { ...s, habits: s.habits.flatMap((id) => (id === p.id ? (p.other ? [p.other] : []) : [id])) }
}
