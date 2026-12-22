import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Button } from '../components/ui'
import { art } from '../game/content'
import { dayKey } from '../game/friendship'
import { haptic, sfx } from '../game/sound'
import { RESCUE_HABITS, TERMOS_MAX } from '../game/store'
import { say } from '../game/voice'

// The streak's morning mate: the screen that opens each day, and the first one in the onboarding.
// Its art (racha_*) comes from design/tools/import_racha.py; the brief is the Claude Doc
// "Gauchito — Racha diaria: brief para Nano Banana 3", https://claude.ai/artifact/Mo79f1ZwN1HuGtBXsAV7Ny

const DAY_INITIALS = ['D', 'L', 'M', 'M', 'J', 'V', 'S']

/** A wisp of steam, rising from 0,0. */
const WISP = 'M0 0C-9-10 9-18 0-28C-9-38 7-46 0-56'

/**
 * The beats, in ms after the swipe. The CSS reads them as --t-* (set on the screen), so the
 * sounds, the poses and the animations share one clock.
 */
const BEATS = {
  ember: 0, // the ember shoots up out of the sleeping mate
  burst: 260, // it bursts into the sunrise; leaves and sparks fly out, then swirl back in
  land: 640, // the empty gourd drops and lands on its shadow
  yerba: 920, // the yerba fills its mouth
  clink: 1080, // the bombilla drops in…
  num: 1220, // …and on that hit the 0 becomes a 1
  steam: 1320,
  guy: 1620, // a puff, and Paucho is there hugging the mate
  rise: 2350, // everything moves up to make room for the week
  bubble: 2800,
  week: 3050,
  coin: 3400, // today's coin pops in…
  flip: 3720, // …and flips to its check
  ready: 4150,
}
const TYPE_STEP = 26
const IMPACT = 240 // ms from a drop's start to the moment it lands

type Pose = 'abrazo' | 'mira' | 'habla' | 'parpadeo' | 'sorbo' | 'guino'
const POSE_ART: Record<Pose, string> = {
  abrazo: 'racha_p4_abrazo_cerrados',
  mira: 'racha_p4_mira',
  habla: 'racha_p4_mira_habla',
  parpadeo: 'racha_p4_parpadeo',
  sorbo: 'racha_p4_sorbo',
  guino: 'racha_p4_guino',
}

/** Seeded scatter, so every viewing throws the same pieces (and React renders stay pure). */
function scatter<T>(n: number, seed: number, make: (r: () => number, i: number) => T): T[] {
  let x = seed
  const r = () => {
    x = (x * 16807) % 2147483647
    return (x - 1) / 2147483646
  }
  return Array.from({ length: n }, (_, i) => make(r, i))
}
const polar = (deg: number, dist: number) => [Math.cos((deg * Math.PI) / 180) * dist, Math.sin((deg * Math.PI) / 180) * dist]

const BITS = ['racha_hoja_0', 'racha_hoja_1', 'racha_hoja_2', 'racha_hoja_3', 'racha_palito_0', 'racha_palito_1', 'racha_estrella', 'racha_chispa']
/** What the sunrise throws out and the mate gathers back: out on a ray, then round and in. */
const SWIRL = scatter(18, 11, (r, i) => {
  const a = (360 / 18) * i + r() * 12
  const d = 120 + r() * 70
  const [ox, oy] = polar(a, d)
  const [sx, sy] = polar(a + 75, d * 0.5)
  return { src: BITS[i % BITS.length], ox, oy, sx, sy, size: 22 + r() * 16, spin: r() * 360, delay: r() * 60 }
})
/** Sparks drifting up in the dark while the mate sleeps. */
const EMBERS = scatter(12, 3, (r) => ({ x: r() * 100, size: 3 + r() * 4, secs: 4 + r() * 4, delay: r() * -8 }))
/** The puff Paucho pops out of: x, y (% of the stage), diameter (px). */
const PUFF = [
  [76, 50, 96],
  [62, 36, 70],
  [90, 34, 72],
  [62, 66, 66],
  [90, 64, 68],
  [76, 18, 58],
  [76, 84, 60],
]
/** Today's confetti when its coin turns into the check. */
const CONFETTI = scatter(10, 5, (r, i) => {
  const [x, y] = polar((360 / 10) * i + r() * 20, 26 + r() * 14)
  return { x, y, spin: r() * 360, tone: i % 3 }
})

/** What Gauchito says over the mate: the first one, a new run, a termo, the goal, or one more day. */
function streakLine(days: number, first: boolean, goal: number | null, termo: number, rescue: number) {
  if (rescue > 0) return `¡Este mate va de arranque! Hacé ${RESCUE_HABITS} hábitos hoy y recuperamos ${rescue === 1 ? 'el día' : `los ${rescue} días`}.`
  if (termo > 0)
    return termo === 1 ? 'Ayer no viniste, pero el termo mantuvo el agua caliente. ¡Seguimos!' : `Estos ${termo} días no viniste, pero los termos mantuvieron el agua caliente. ¡Seguimos!`
  if (days === 1) return first ? '¡Primer mate de la racha! Volvé mañana y nos cebamos otro.' : say('racha_nueva')
  if (goal && days >= goal) return `¡${days} mates seguidos! Llegamos a tu meta.`
  if (goal && Math.random() < 0.5) return `¡${days} mates seguidos! ${goal - days === 1 ? 'Falta uno' : `Faltan ${goal - days}`} para tu meta.`
  return say('racha', { dias: days })
}

/**
 * Which of the week's days to show: up to three kept days before today, the rest ahead.
 * A day a termo (or recalentar) saved shows frosted instead of with its check.
 */
function weekDays(days: number, saved: Record<string, string>, today?: string) {
  const back = Math.min(days - 1, 3)
  return [0, 1, 2, 3, 4, 5, 6].map((k) => {
    const d = today ? new Date(`${today}T12:00:00`) : new Date()
    d.setDate(d.getDate() + k - back)
    return { initial: DAY_INITIALS[d.getDay()], today: k === back, kept: k < back, frost: k < back && dayKey(d) in saved }
  })
}

/**
 * "1 día de racha", Duolingo's streak screen with a mate: at night the empty mate sleeps with an
 * ember in its mouth. Swipe it up and the ember shoots off and bursts into a sunrise; leaves and
 * sparks fly out and swirl back, the gourd drops on its shadow, the yerba fills it, the bombilla
 * clinks in, and on that hit the 0 turns into a 1. Paucho pops out of a puff hugging the giant
 * mate, says his line, and the week comes in with today's coin flipping to its check.
 * A tap while it plays skips to the end (C-3).
 */
export function StreakDay({
  days = 1,
  first = true,
  goal = null,
  saved = {},
  termo = 0,
  termos = 0,
  rescue = 0,
  today,
  hint = 'Deslizá para arriba para cebar tu primer mate',
  onFill,
  onNext,
}: {
  days?: number
  first?: boolean
  goal?: number | null
  /** Missed days the streak kept anyway (they show frosted). */
  saved?: Record<string, string>
  /** Days a termo just covered (the morning says so), and the termos left. */
  termo?: number
  termos?: number
  /** A streak gone cold that today's habits will recalentar: the days it had. */
  rescue?: number
  /** The game's today (the test menu can move it). */
  today?: string
  /** What the mate says before the swipe. */
  hint?: string
  onFill?: () => void
  onNext: () => void
}) {
  const [line] = useState(() => streakLine(days, first, goal, termo, rescue))
  const [week] = useState(() => weekDays(days, saved, today))
  const screen = useRef<HTMLDivElement>(null)
  const slot = useRef<HTMLDivElement>(null)
  const drag = useRef<{ y: number; pull: number } | null>(null)
  const timers = useRef<number[]>([])
  const [lit, setLit] = useState(false)
  const [skip, setSkip] = useState(false)
  const [typed, setTyped] = useState(0)
  const [ready, setReady] = useState(false)
  const [pose, setPose] = useState<Pose>('abrazo')

  // Until it's lit, the sleeping mate waits in the middle of the screen; then the group rises
  // from there to its place (the CSS reads --drop).
  useLayoutEffect(() => {
    const sc = screen.current
    const f = slot.current
    if (!sc || !f) return
    const s = sc.getBoundingClientRect()
    const r = f.getBoundingClientRect()
    sc.style.setProperty('--drop', `${s.top + s.height * 0.48 - (r.top + r.height / 2)}px`)
  }, [])

  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms))
  const clearAll = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  useEffect(() => clearAll, [])

  // the show: sounds and haptics on each hit, Paucho's poses, the line typing out
  useEffect(() => {
    if (!lit || skip) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (calm) {
      setTyped(line.length)
      setPose('mira')
      setReady(true)
      return
    }
    sfx('start')
    haptic('tap')
    sfx('full', 0, BEATS.burst)
    haptic('heavy', BEATS.burst)
    sfx('place', 0, BEATS.land + IMPACT)
    haptic('tap', BEATS.land + IMPACT)
    sfx('check', 0, BEATS.num)
    haptic('success', BEATS.num)
    sfx('cheer', 0, BEATS.guy)
    sfx('coin', 0, BEATS.flip)
    haptic('tick', BEATS.flip)
    later(BEATS.bubble - 150, () => setPose('mira'))
    later(BEATS.bubble + 100, () => {
      const tick = window.setInterval(() => {
        setTyped((n) => {
          if (n >= line.length) {
            clearInterval(tick)
            setPose('mira')
            return n
          }
          // his mouth moves while the line types out
          if (n % 3 === 0) setPose((p) => (p === 'habla' ? 'mira' : 'habla'))
          return n + 1
        })
      }, TYPE_STEP)
      timers.current.push(tick)
    })
    later(BEATS.ready, () => setReady(true))
    return clearAll
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lit, skip])

  // once it's all there, he lives: looks at you, blinks, now and then a sip or a wink
  useEffect(() => {
    if (!ready) return
    const loop = ['parpadeo', 'mira', 'sorbo', 'mira', 'parpadeo', 'mira', 'guino', 'mira'] as const
    const hold: Record<Pose, number> = { mira: 2200, parpadeo: 140, sorbo: 1500, guino: 1100, habla: 0, abrazo: 0 }
    let k = 0
    let t = 0
    const next = () => {
      const p = loop[k++ % loop.length]
      setPose(p)
      t = window.setTimeout(next, hold[p])
    }
    t = window.setTimeout(next, 1600)
    return () => clearTimeout(t)
  }, [ready])

  const setPull = (pull: number) => screen.current?.style.setProperty('--pull', pull.toFixed(3))
  const fill = () => {
    drag.current = null
    screen.current?.classList.remove('sk--held')
    setLit(true)
    onFill?.()
  }
  /** C-3: a tap while it plays jumps to the end, nothing lost. */
  const skipToEnd = () => {
    if (!lit || ready || skip) return
    clearAll()
    setSkip(true)
    setTyped(line.length)
    setPose('mira')
    setReady(true)
  }

  const beats = Object.fromEntries(Object.entries(BEATS).map(([k, v]) => [`--t-${k}`, `${v}ms`])) as CSSProperties

  return (
    <div
      className={`screen sk${lit ? ' sk--lit' : ''}${skip ? ' sk--skip' : ''}${ready ? ' sk--ready' : ''}`}
      ref={screen}
      style={beats}
      onPointerDown={(e) => {
        if (lit) return skipToEnd()
        drag.current = { y: e.clientY, pull: 0 }
        screen.current?.classList.add('sk--held')
      }}
      onPointerMove={(e) => {
        const d = drag.current
        if (!d) return
        d.pull = Math.max(0, Math.min(1, (d.y - e.clientY) / 160))
        setPull(d.pull)
      }}
      onPointerUp={(e) => {
        const d = drag.current
        if (!d) return
        // a swipe up past halfway, or a plain tap on the mate itself
        if (d.pull > 0.45 || (d.pull < 0.03 && (e.target as Element).closest('.sk-sleep'))) fill()
        else {
          drag.current = null
          screen.current?.classList.remove('sk--held')
          setPull(0)
        }
      }}
      onPointerCancel={() => {
        drag.current = null
        screen.current?.classList.remove('sk--held')
        setPull(0)
      }}
    >
      {/* the night, with sparks drifting up, over the morning; the sunrise wipes it away */}
      <div className="sk-night" aria-hidden>
        {EMBERS.map((m, i) => (
          <i key={i} style={{ left: `${m.x}%`, width: m.size, height: m.size, animationDuration: `${m.secs}s`, animationDelay: `${m.delay}s` }} />
        ))}
      </div>
      <div className="sk-bloom" aria-hidden />

      <div className="sk-group">
        <p className="sk-bubble" aria-live="polite">
          <span>{line.slice(0, typed)}</span>
          <span className="sk-bubble__rest">{line.slice(typed)}</span>
        </p>
        <div className="sk-hero">
          <div className="sk-stage">
            <span className="ashadow sk-shadow" aria-hidden />
            <span className="ashadow sk-shadow sk-shadow--guy" aria-hidden />

            {/* asleep: the night mate with its ember */}
            <div className="sk-sleep" ref={slot}>
              <button className="sk-sleep__btn" aria-label="Cebar el mate" disabled={lit}>
                <span className="sk-sleep__glow" />
                <img src={art('racha_noche')} alt="" />
                <img className="sk-sleep__brasa" src={art('racha_brasa')} alt="" />
              </button>
              <img className="sk-ember" src={art('racha_chispa')} alt="" aria-hidden />
              <img className="sk-sun" src={art('racha_sol')} alt="" aria-hidden />
            </div>

            {/* the mate putting itself together, in the same frame as Paucho's poses */}
            <div className="sk-build" aria-hidden>
              <img className="sk-layer sk-layer--vacio" src={art('racha_mate_vacio')} alt="" />
              <img className="sk-layer sk-layer--yerba" src={art('racha_mate_yerba')} alt="" />
              <img className="sk-layer sk-layer--bombilla" src={art('racha_mate_bombilla')} alt="" />
              <img className="sk-clink" src={art('racha_estrella')} alt="" />
            </div>
            <div className="sk-swirl" aria-hidden>
              {SWIRL.map((s, i) => (
                <img
                  key={i}
                  src={art(s.src)}
                  alt=""
                  style={
                    {
                      width: s.size,
                      '--ox': `${s.ox}px`,
                      '--oy': `${s.oy}px`,
                      '--sx': `${s.sx}px`,
                      '--sy': `${s.sy}px`,
                      '--spin': `${s.spin}deg`,
                      animationDelay: `calc(var(--t-burst) + ${s.delay}ms)`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
            <svg className="sk-steam" viewBox="-20 -60 60 64" aria-hidden>
              <path d={WISP} />
              <path d={WISP} transform="translate(16 4)" />
              <path d={WISP} transform="translate(-14 6)" />
            </svg>

            <div className="sk-guy" aria-hidden>
              {(Object.keys(POSE_ART) as Pose[]).map((p) => (
                <img key={p} className={p === pose ? 'on' : undefined} src={art(POSE_ART[p])} alt="" />
              ))}
            </div>
            <div className="sk-puff" aria-hidden>
              {PUFF.map(([x, y, d], i) => (
                <i key={i} style={{ left: `${x}%`, top: `${y}%`, width: d, height: d, animationDelay: `calc(var(--t-guy) - 80ms + ${i * 25}ms)` }} />
              ))}
            </div>
          </div>
          <p className="sk-hint">
            <span className="sk-hint__arrows" aria-hidden>
              <i />
              <i />
            </span>
            {days === 1 && first ? hint : 'Deslizá para arriba para cebar el mate de hoy'}
          </p>
        </div>

        <div className="sk-count">
          <p className="sk-num" aria-label={String(days)}>
            <span className="sk-num__roll">
              <span className="sk-num__one">{days}</span>
              <span className="sk-num__zero">{days - 1}</span>
            </span>
          </p>
          <p className="sk-label">{days === 1 ? 'día' : 'días'} de racha</p>
        </div>
        {(termo > 0 || (goal != null && !first)) && (
          <div className="sk-goal">
            <p>
              {termo > 0 ? 'Termos' : `Meta: ${goal} días`}
              <small>{termo > 0 ? (termos === 0 ? 'no te queda ninguno' : termos === 1 ? `te queda 1 de ${TERMOS_MAX}` : `te quedan ${termos} de ${TERMOS_MAX}`) : <><img className="sk-goal__icon" src={art('habit_mate')} alt="" />{`${Math.min(days, goal!)} / ${goal}`}</>}</small>
            </p>
            <span className={`sk-goal__track${termo > 0 ? ' sk-goal__track--frost' : ''}`}>
              <i style={{ width: `${(termo > 0 ? termos / TERMOS_MAX : Math.min(1, days / goal!)) * 100}%` }} />
            </span>
          </div>
        )}
      </div>

      <div className="sk-week" aria-hidden>
        {week.map((d, k) => (
          <div
            key={k}
            className={`sk-day${d.today ? ' sk-day--today' : ''}${d.kept ? ' sk-day--kept' : ''}${d.frost ? ' sk-day--frost' : ''}`}
            style={{ animationDelay: `calc(var(--t-week) + ${k * 45}ms)` }}
          >
            <span>{d.initial}</span>
            <i>
              {d.frost && <b className="sk-day__frost">❄</b>}
              {d.kept && !d.frost && (
                <svg className="sk-day__check" viewBox="0 0 24 24">
                  <path d="M6 12.5l4 4 8-9" />
                </svg>
              )}
              {d.today && (
                <>
                  <img className="sk-day__coin" src={art('racha_sello')} alt="" />
                  <span className="sk-day__face">
                    <svg className="sk-day__check" viewBox="0 0 24 24">
                      <path d="M6 12.5l4 4 8-9" />
                    </svg>
                  </span>
                  {CONFETTI.map((c, j) => (
                    <b key={j} className={`sk-day__bit sk-day__bit--${c.tone}`} style={{ '--x': `${c.x}px`, '--y': `${c.y}px`, '--spin': `${c.spin}deg` } as CSSProperties} />
                  ))}
                </>
              )}
            </i>
          </div>
        ))}
      </div>

      <div className="sk-foot">
        <Button variant="gold" onClick={onNext} disabled={!ready} tabIndex={ready ? 0 : -1}>
          ¡Dale!
        </Button>
      </div>
    </div>
  )
}
