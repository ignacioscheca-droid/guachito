import { useEffect, useRef, useState } from 'react'
import { Libreta, type Reaction } from '../components/Libreta'
import { Button, Icon } from '../components/ui'
import { AREAS, areasOf, AREAS_TO_PICK, type AboutYou } from '../game/aboutYou'
import { haptic } from '../game/sound'
import { useTalk } from './Onboarding'

type Props = {
  player: string
  answers: AboutYou
  onChange: (answers: AboutYou) => void
  /** With all the answers, the last one included. */
  onDone: (answers: AboutYou) => void
  /** Back from the first question. */
  onBack: () => void
  /** Coming back from the plan: open on the last question. */
  atEnd?: boolean
}

/** What he does when you answer: never the same twice in a row. */
const REACTIONS: Reaction[] = ['asiente', 'contento', 'anotado', 'sorprendido']
const LEFT = ['', 'Te falta una', 'Te faltan dos', 'Elegí tres']

/**
 * "Contame un poco de vos": you choose three areas, in order (the first weighs more), then one
 * question about each. A tap answers. Gauchito stays put taking notes, like Duo.
 */
export function Questionnaire({ player, answers, onChange, onDone, onBack, atEnd }: Props) {
  // 0 = the areas; 1..3 = the question of each
  const [at, setAt] = useState(atEnd ? AREAS_TO_PICK : 0)
  const [reaction, setReaction] = useState<{ key: number; pose: Reaction } | null>(null)
  const [shake, setShake] = useState<string | null>(null)
  const moving = useRef(false)
  const chosen = areasOf(answers)
  const area = at > 0 ? chosen[at - 1] : null
  const line = area ? area.question : `¿Qué tres cosas querés mejorar, ${player.trim()}?`
  const { shown, talking } = useTalk(line, 250)

  useEffect(() => {
    moving.current = false
  }, [at])

  const react = () =>
    setReaction((r) => {
      const choices = REACTIONS.filter((x) => x !== r?.pose)
      return { key: (r?.key ?? 0) + 1, pose: choices[Math.floor(Math.random() * choices.length)] }
    })

  const pickArea = (id: string) => {
    const ids = answers.areas ?? []
    if (ids.includes(id)) return onChange({ ...answers, areas: ids.filter((x) => x !== id) })
    if (ids.length >= AREAS_TO_PICK) {
      haptic('warning')
      setShake(id)
      window.setTimeout(() => setShake(null), 400)
      return
    }
    react()
    onChange({ ...answers, areas: [...ids, id] })
  }

  const answer = (id: string) => {
    if (moving.current || !area) return
    moving.current = true
    react()
    const next = { ...answers, [area.id]: [id] }
    onChange(next)
    // long enough to see the pick
    window.setTimeout(() => (at >= AREAS_TO_PICK ? onDone(next) : setAt(at + 1)), 320)
  }

  return (
    <div className="screen mq">
      <header className="mq-top">
        <button className="mq-back" onClick={() => (at ? setAt(at - 1) : onBack())} aria-label="Volver">
          <Icon name="back" size={22} />
        </button>
        <div className="mq-progress" role="img" aria-label={`Pregunta ${at + 1} de ${AREAS_TO_PICK + 1}`}>
          {Array.from({ length: AREAS_TO_PICK + 1 }, (_, k) => (
            <span key={k} className={`mq-seg${k <= at ? ' mq-seg--on' : ''}`} />
          ))}
        </div>
      </header>

      <div className={`mq-body${area ? '' : ' mq-body--areas'}`}>
        {area && (
          <p className="mq-chip" key={`chip-${area.id}`}>
            <span aria-hidden>{area.emoji}</span> {area.label}
          </p>
        )}
        <div className="mq-guy">
          <Libreta talking={talking} reaction={reaction} />
        </div>
        <h1 className="mi-bubble mq-bubble" aria-label={line}>
          {shown}
          <span className="ptalk__rest">{line.slice(shown.length)}</span>
        </h1>
        {area ? (
          <div className="mq-options" key={area.id}>
            {area.answers.map((o) => {
              const on = answers[area.id]?.[0] === o.id
              return (
                <button key={o.id} className={`mq-opt${on ? ' mq-opt--on' : ''}`} onClick={() => answer(o.id)} aria-pressed={on}>
                  <span className="mq-opt__emoji" aria-hidden>
                    {o.emoji}
                  </span>
                  <span className="mq-opt__text">{o.label}</span>
                  {on && (
                    <span className="mq-opt__mark">
                      <Icon name="check" size={15} />
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        ) : (
          <>
            <p className="mq-sub">La primera que elijas pesa más en tu plan.</p>
            <div className="mq-areas">
              {AREAS.map((a) => {
                const n = chosen.indexOf(a) + 1
                return (
                  <button key={a.id} className={`mq-area${n ? ' mq-area--on' : ''}${shake === a.id ? ' pick--shake' : ''}`} onClick={() => pickArea(a.id)} aria-pressed={!!n}>
                    <span className="mq-opt__emoji" aria-hidden>
                      {a.emoji}
                    </span>
                    <span>{a.label}</span>
                    {n > 0 && <i className="mq-area__n">{n}</i>}
                  </button>
                )
              })}
            </div>
          </>
        )}
      </div>

      {!area && (
        <div className="mq-foot">
          <Button variant="gold" disabled={chosen.length < AREAS_TO_PICK} onClick={() => setAt(1)}>
            {LEFT[AREAS_TO_PICK - chosen.length] || 'Listo, son estas tres'}
          </Button>
        </div>
      )}
    </div>
  )
}
