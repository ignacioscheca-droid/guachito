import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { BLINKS, Medio, MEDIO } from '../components/Medio'
import { Button } from '../components/ui'
import { areasOf, buildPlan, type AboutYou, type PlanItem } from '../game/aboutYou'
import { art, type HabitDef } from '../game/content'
import { actions } from '../game/store'
import { StreakDay } from './DayOne'
import { Generating, StreakGoal } from './PlanScreens'
import { StarterPlan } from './StarterPlan'
import { Questionnaire } from './Questionnaire'

// First open, after the video (Intro.tsx): Gauchito te charla in front of the old family home (see CLAUDE.md).
// The only mate is the streak's: you cebás it ('mate'), and that is day 1 of the streak.
type TalkStep = 'name' | 'purpose' | 'player' | 'about'
type Step = TalkStep | 'mate' | 'quiz' | 'generating' | 'plan' | 'goal'

const PURPOSE = 'Soy tu compañero para mejorar tus hábitos. ¿Nos ponemos a trabajar?'
/** He is Paucho unless you call him something else. */
const DEFAULT_NAME = 'Paucho'
const GAUCHO_NAMES = ['Paucho', 'Tito', 'Chacho', 'Lalo', 'Cholo', 'Beto', 'Nino', 'Coco', 'Toto', 'Rulo', 'Fermín', 'Ramón']

function preload() {
  const names = [
    ...MEDIO.flatMap((p) => [`mate_${p}_cerrada`, `mate_${p}_abierta`]),
    ...[...BLINKS].map((p) => `mate_${p}_parpadeo`),
  ]
  names.forEach((n) => {
    new Image().src = art(n)
  })
}

/** Types `text` out after `delayMs`; `talking` is true while letters are appearing.
 * A tap anywhere while it types puts the whole line out; with `tapAnywhere` off, `finish` does. */
export function useTalk(text: string, delayMs = 0, tapAnywhere = true) {
  // The count belongs to one text: a new line starts from zero on its very first render.
  const [typed, setTyped] = useState({ text, count: 0 })
  useEffect(() => {
    let id = 0
    const start = window.setTimeout(() => {
      id = window.setInterval(() => {
        setTyped((t) => {
          const c = t.text === text ? t.count : 0
          if (c >= text.length) {
            clearInterval(id)
            return t
          }
          return { text, count: c + 1 }
        })
      }, 32)
    }, delayMs)
    return () => {
      clearTimeout(start)
      clearInterval(id)
    }
  }, [text, delayMs])
  const count = typed.text === text ? typed.count : 0
  const done = count >= text.length
  const finish = useCallback(() => setTyped({ text, count: text.length }), [text])
  // pointerdown, not click: the click that brought this line is still on its way up when this runs
  useEffect(() => {
    if (done || !tapAnywhere) return
    document.addEventListener('pointerdown', finish)
    return () => document.removeEventListener('pointerdown', finish)
  }, [done, tapAnywhere, finish])
  return { shown: text.slice(0, count), talking: count > 0 && !done, done, finish }
}

function Bubble({ children }: { children: ReactNode }) {
  return (
    <div className="mi-bubble" aria-live="polite">
      {children}
    </div>
  )
}

/**
 * `onPreviewDone`: replay from the test menu; the end goes back instead of saving anything.
 * `afterIntro`: the opening video just played (Intro.tsx), so the name screen fades in over its last cream.
 */
export function Onboarding({ onPreviewDone, afterIntro }: { onPreviewDone?: () => void; afterIntro?: boolean }) {
  const [step, setStep] = useState<Step>('name')
  // only the first screen fades in from the cream
  const [fromIntro] = useState(afterIntro)
  const [companion, setCompanion] = useState(DEFAULT_NAME)
  const [player, setPlayer] = useState('')
  const [answers, setAnswers] = useState<AboutYou>({})
  // the plan put together from the answers, with what you changed; `from` = those answers
  const [plan, setPlan] = useState<{ from: string; items: PlanItem[]; own: HabitDef[] }>({ from: '', items: [], own: [] })
  const [backToQuiz, setBackToQuiz] = useState(false)

  useEffect(preload, [])
  // Stable, because Generating times its exit from it: a new function on
  // every render (Home's clock re-renders us four times a second while Paucho works) would
  // restart their timers forever and leave the screen blank.
  const toPlan = useCallback(() => setStep('plan'), [])

  if (step === 'mate') {
    return <StreakDay hint={`¡Un gusto, ${player.trim()}! Deslizá para arriba y empezamos`} onNext={() => setStep('about')} />
  }
  if (step === 'quiz') {
    return (
      <Questionnaire
        player={player}
        answers={answers}
        atEnd={backToQuiz}
        onChange={setAnswers}
        onDone={(a) => {
          // the same answers again keep the plan as you left it
          const from = JSON.stringify([a.areas, ...areasOf(a).map((x) => a[x.id])])
          if (from !== plan.from) setPlan({ from, items: buildPlan(a), own: [] })
          setStep('generating')
        }}
        onBack={() => setStep('about')}
      />
    )
  }
  const him = companion.trim() || DEFAULT_NAME
  if (step === 'generating') return <Generating companion={him} onDone={toPlan} />
  if (step === 'plan') {
    return (
      <StarterPlan
        player={player}
        answers={answers}
        items={plan.items}
        own={plan.own}
        onChange={(items, own) => setPlan((p) => ({ ...p, items, own }))}
        onBack={() => {
          setBackToQuiz(true)
          setStep('quiz')
        }}
        onAccept={() => setStep('goal')}
      />
    )
  }
  if (step === 'goal') {
    return (
      <StreakGoal
        player={player}
        onCommit={(streakGoal) =>
          onPreviewDone ? onPreviewDone() : actions.finishOnboarding({
                name: companion,
                playerName: player,
                habits: plan.items.map((i) => i.id),
                aboutYou: answers,
                streakGoal,
                habitPlans: Object.fromEntries(plan.items.map((i) => [i.id, i.plan])),
                customHabits: plan.own,
              })
        }
      />
    )
  }

  return (
    <div className={`screen mi mi--${step}${fromIntro && step === 'name' ? ' mi--from-intro' : ''}`}>
      <Talk step={step} companion={companion} />

      <div className="mi-sheet">
        {step === 'name' && (
          <form
            className="mi-form"
            onSubmit={(e) => {
              e.preventDefault()
              if (companion.trim()) setStep('purpose')
            }}
          >
            <label className="field">
              <input
                value={companion}
                maxLength={16}
                placeholder="Ponele un nombre"
                onChange={(e) => setCompanion(e.target.value)}
                aria-label="Nombre de tu Gauchito"
              />
              <button
                type="button"
                className="mi-dice"
                aria-label="Otro nombre"
                onClick={() => setCompanion(GAUCHO_NAMES[Math.floor(Math.random() * GAUCHO_NAMES.length)])}
              >
                🎲
              </button>
            </label>
            <small className="mi-hint">Lo podés cambiar después en Ajustes.</small>
            <Button type="submit" disabled={!companion.trim()}>
              Listo
            </Button>
          </form>
        )}

        {step === 'purpose' && <Button onClick={() => setStep('player')}>¡Dale!</Button>}

        {step === 'about' && <Button onClick={() => setStep('quiz')}>¡Dale!</Button>}

        {step === 'player' && (
          <form
            className="mi-form"
            onSubmit={(e) => {
              e.preventDefault()
              if (player.trim()) setStep('mate')
            }}
          >
            <label className="field">
              <input value={player} maxLength={24} placeholder="Tu nombre" onChange={(e) => setPlayer(e.target.value)} aria-label="Tu nombre" />
            </label>
            <Button type="submit" disabled={!player.trim()}>
              Continuar
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}

type Line = { pose: string; text: string; lead?: { pose: string; ms: number } }

/** Gauchito on top and what he says, at each step. The bubble grows downwards, never over his face. */
function Talk({
  step,
  companion,
}: {
  step: TalkStep
  companion: string
}) {
  const lines: Record<TalkStep, Line> = {
    name: { pose: 'b1_saluda', text: '¡Hola! Soy el Gauchito' },
    purpose: { pose: 'b2_habla', text: PURPOSE, lead: { pose: 'b4_contento', ms: 900 } },
    player: { pose: 'b3_escucha', text: '¿Cómo te llamás?' },
    about: { pose: 'b2_habla', text: 'Bueno, y ahora contame un poco de vos.' },
  }
  const line = lines[step]
  const leadMs = line.lead?.ms ?? 0
  const { shown, talking, done } = useTalk(line.text, leadMs + 250)
  // A line with a `lead` opens with that pose for a moment.
  const [ledStep, setLedStep] = useState<Step | null>(null)
  const hasLead = !!line.lead
  useEffect(() => {
    if (!hasLead) return
    const t = window.setTimeout(() => setLedStep(step), leadMs)
    return () => clearTimeout(t)
  }, [step, hasLead, leadMs])

  const pose = line.lead && ledStep !== step ? line.lead.pose : line.pose
  return (
    <>
      <div className="mi-top">
        <img className="mi-bg" src={art('estancia/llegada1')} alt="" />
        <Medio pose={pose} talking={talking} />
      </div>
      <Bubble>
        {shown}
        {step === 'name' && done && <span className="mi-blank">{companion.trim() || ' '.repeat(12)}</span>}
      </Bubble>
    </>
  )
}
