import { useEffect, useRef, useState } from 'react'
import { PauchoTalk } from '../components/PauchoTalk'
import { Button } from '../components/ui'
import { art } from '../game/content'
import { jobInfo, TRIP, WORK_MS } from '../game/journey'
import { haptic, sfx } from '../game/sound'
import { setOff } from '../game/setOff'
import { nextJob, useGame } from '../game/store'
import { speak } from '../game/voice'
import { returnTime } from './TripRun'

/** Herraduras from Paucho's hand (his mate hand, on the right) to the counter on top. */
function flyFromHand(n: number) {
  const guy = document.querySelector('.ptalk__guy')?.getBoundingClientRect()
  const to = document.querySelector('.home3__top .coins, .coins')?.getBoundingClientRect()
  if (!guy || !to) return
  const x0 = guy.left + guy.width * 0.78
  const y0 = guy.top + guy.height * 0.6
  for (let i = 0; i < n; i++) {
    const el = document.createElement('img')
    el.src = art('ui_herradura')
    el.className = 'flyer'
    el.style.zIndex = '95'
    el.style.left = `${x0 - 14}px`
    el.style.top = `${y0 - 14}px`
    document.body.appendChild(el)
    const dx = to.left + 14 - x0
    const dy = to.top + to.height / 2 - y0
    el.animate(
      [
        { transform: 'translate(0, 0) scale(0.4)', opacity: 0 },
        { transform: `translate(${dx * 0.15 + 20 - i * 10}px, ${dy * 0.25 - 40}px) scale(1.15)`, opacity: 1, offset: 0.3 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.75)`, opacity: 1 },
      ],
      { duration: 850, delay: i * 130, easing: 'cubic-bezier(0.5, 0, 0.6, 1)', fill: 'backwards' },
    ).onfinish = () => el.remove()
  }
}

/**
 * The bar is full and Paucho tells you so himself, up close like with the mate: he thanks
 * you and hands you the day's herraduras (`thanks`), and a tap sets him off to the obra, with
 * no message about when it ends (the owner's call, 2026-12-28: the bar's countdown says it).
 * Only the trip has its goodbye (`trip`), also from Home's bar (already full).
 */
export function FullTalk({ start, onCoinsLanded, onDone }: { start: 'thanks' | 'trip'; onCoinsLanded: () => void; onDone: (started: boolean) => void }) {
  const s = useGame((g) => g)
  const [step, setStep] = useState(start)
  // read once: after "¡Dale!" the store moves on
  const [job] = useState(() => nextJob(s))
  // chosen once: the thanks and the gift only if he thanks you here
  const [lines] = useState(() => ({
    thanks: start === 'thanks' ? speak('gracias_barra') : null,
    gift: start === 'thanks' ? speak('regalo_barra') : null,
  }))
  const landed = useRef(false)
  const flown = useRef(false)
  /** The herraduras leave his hand, once: on their beat, or right away if you tap on before it. */
  const flyOnce = () => {
    if (flown.current) return
    flown.current = true
    flyFromHand(6)
    for (let i = 0; i < 6; i++) {
      sfx('coin', 0, 820 + i * 130)
      haptic('tick', 820 + i * 130)
    }
  }

  // he hands over the herraduras while he thanks you
  useEffect(() => {
    if (step !== 'thanks') return
    sfx('full')
    haptic('celebrate')
    const fly = window.setTimeout(flyOnce, 1100)
    const land = window.setTimeout(() => {
      landed.current = true
      onCoinsLanded()
    }, 1100 + 820 + 5 * 130)
    return () => {
      clearTimeout(fly)
      clearTimeout(land)
      if (!landed.current) onCoinsLanded()
    }
  }, [step]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!job) return null
  const trip = job.kind === 'trip'

  if (step === 'thanks') {
    // a finished obra still waits to be seen: first that, then he'll start the next one
    const waiting = s.work.status === 'done'
    const thanks = `${lines.thanks?.text ?? ''} ${lines.gift?.text ?? ''}`.trim()
    return (
      <PauchoTalk
        pose={lines.thanks?.pose ?? 'b4_contento'}
        text={waiting ? `${thanks} ¡Y mirá, ya terminé ${jobInfo(job).the}!` : thanks}
        onNext={() => {
          flyOnce()
          if (waiting) return onDone(false)
          if (trip) return setStep('trip')
          setOff()
          onDone(true)
        }}
      />
    )
  }
  return (
    <PauchoTalk
      pose="b2_habla"
      text={`Me voy de viaje al sur a buscar ${TRIP.brings}. ¡Vuelvo a las ${returnTime(WORK_MS)}!`}
    >
      <Button
        variant="gold"
        onClick={() => {
          setOff()
          onDone(true)
        }}
      >
        ¡Buen viaje, {s.name}!
      </Button>
    </PauchoTalk>
  )
}
