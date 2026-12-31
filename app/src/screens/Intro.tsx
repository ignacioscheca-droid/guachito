import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { holdMusic } from '../game/sound'

// The opening video (docs/intro-animada.md): 10 s, no words, before the onboarding and only
// on the first open. Gauchito rides into his campito, looks at the photo with his abuelo,
// smiles, and it dissolves to cream; the onboarding's name screen comes up on that same cream
// (--intro-cream), so the cut can't be seen. Muted by default (iPhone won't autoplay sound):
// A slow or blocked autoplay offers a user gesture instead of silently dropping the intro.

const clips = {
  opening: { key: 'gauchito.introSeen', file: 'intro.mp4', label: 'Intro: Gauchito llega a su campito' },
  estacion: { key: 'gauchito.estacionSeen', file: 'estacion.mp4', label: 'La estación: el primer viaje en tren de Paucho con su abuelo' },
  laguna: { key: 'gauchito.lagunaSeen', file: 'laguna.mp4', label: 'La laguna: Paucho y su abuelo van de pesca' },
  quincho: { key: 'gauchito.quinchoSeen', file: 'quincho.mp4', label: 'El quincho: Paucho hace pan con su abuelo' },
  lucero: { key: 'gauchito.luceroSeen', file: 'lucero.mp4', label: 'El hogar de Lucero: Paucho conoce al potrillo' },
  workshop: { key: 'gauchito.workshopSeen', file: 'taller.mp4', label: 'El taller del abuelo: Paucho de chico' },
}
type Clip = keyof typeof clips
const START_HINT_MS = 1500
const STALL_MS = 2500
const SKIP_AFTER_MS = 1000
const FADE_MS = 350

function seen(clip: Clip) {
  try {
    return localStorage.getItem(clips[clip].key) === '1'
  } catch {
    return false
  }
}

export function resetIntro() {
  try {
    for (const clip of Object.values(clips)) localStorage.removeItem(clip.key)
  } catch {
    // Storage unavailable.
  }
}

function markSeen(clip: Clip) {
  try {
    localStorage.setItem(clips[clip].key, '1')
  } catch {
    /* blocked storage: it may show once more, that's all */
  }
}

/** First open only, and never for someone who asked the phone for less motion. */
export function shouldPlayIntro(clip: Clip = 'opening') {
  if (seen(clip)) return false
  return !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)
}

/** `played`: it got to play (to the end, or skipped by a tap); false if it never started. */
export function Intro({ onDone, clip = 'opening', preview = false }: { clip?: Clip; preview?: boolean; onDone: (played: boolean) => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [needsTap, setNeedsTap] = useState(false)
  const [started, setStarted] = useState(false)
  const [muted, setMuted] = useState(true)
  const [skippable, setSkippable] = useState(false)
  const [leaving, setLeaving] = useState(false)
  // the last second dissolves to cream: the buttons go with it, so nothing pops off at the end
  const [ending, setEnding] = useState(false)
  const finished = useRef(false)
  const startedRef = useRef(false)
  const doneRef = useRef(onDone)
  useLayoutEffect(() => {
    doneRef.current = onDone
  })

  const finish = (played: boolean) => {
    if (finished.current) return
    finished.current = true
    const v = video.current
    // heard with sound: the music goes on from where the video's soundtrack is
    holdMusic(false, v && !v.muted ? v.currentTime : undefined)
    v?.pause()
    doneRef.current(played)
  }
  const finishRef = useRef(finish)
  useLayoutEffect(() => {
    finishRef.current = finish
  })

  // the music waits for the video; it is released when it ends (or if this goes away)
  useEffect(() => {
    holdMusic(true)
    return () => {
      if (!finished.current) holdMusic(false)
    }
  }, [])

  // The first request can still be buffering when the hint appears.
  useEffect(() => {
    const v = video.current
    if (!v) return
    let active = true
    const prompt = () => {
      if (active && !startedRef.current && !finished.current) setNeedsTap(true)
    }
    v.muted = true
    const t = window.setTimeout(prompt, START_HINT_MS)
    v.play().catch(prompt)
    return () => {
      active = false
      clearTimeout(t)
    }
  }, [])

  // a video that stops loading halfway doesn't keep you waiting
  const stall = useRef(0)
  const clearStall = () => window.clearTimeout(stall.current)
  useEffect(() => clearStall, [])

  useEffect(() => {
    if (!started) return
    const t = window.setTimeout(() => setSkippable(true), SKIP_AFTER_MS)
    return () => clearTimeout(t)
  }, [started])

  useEffect(() => {
    if (!leaving) return
    const t = window.setTimeout(() => finishRef.current(true), FADE_MS)
    return () => clearTimeout(t)
  }, [leaving])

  const skip = () => {
    if (!startedRef.current) {
      if (!preview) markSeen(clip)
      return finish(false)
    }
    setLeaving(true)
  }

  return (
    <div className={`screen opening${leaving ? ' opening--leaving' : ending ? ' opening--ending' : ''}`} onClick={skip}>
      <video
        ref={video}
        className="opening__video"
        src={`${import.meta.env.BASE_URL}video/${clips[clip].file}`}
        muted
        playsInline
        autoPlay
        preload="auto"
        disablePictureInPicture
        aria-label={clips[clip].label}
        onPlaying={() => {
          if (finished.current) return
          clearStall()
          if (startedRef.current) return
          startedRef.current = true
          setStarted(true)
          if (!preview) markSeen(clip)
        }}
        onTimeUpdate={(e) => {
          clearStall()
          const v = e.currentTarget
          if (!ending && v.duration && v.duration - v.currentTime < 1) setEnding(true)
        }}
        onWaiting={() => {
          if (!startedRef.current) return
          clearStall()
          stall.current = window.setTimeout(() => finishRef.current(true), STALL_MS)
        }}
        onEnded={() => finish(true)}
        onError={() => finish(startedRef.current)}
      />
      {!started && needsTap && (
        <div className="opening__prompt">
          <button type="button" className="btn btn--primary" onClick={(e) => {
            e.stopPropagation()
            const v = video.current
            if (v) void v.play().catch(() => {
              if (!startedRef.current) finish(false)
            })
          }}>Ver la intro</button>
          <button type="button" className="btn btn--light">Saltar</button>
        </div>
      )}
      {started && (
        <button
          type="button"
          className="opening__sound"
          aria-label={muted ? 'Activar el sonido' : 'Silenciar'}
          onClick={(e) => {
            e.stopPropagation()
            const v = video.current
            if (!v) return
            v.muted = !v.muted
            setMuted(v.muted)
          }}
        >
          {muted ? '🔇' : '🔊'}
        </button>
      )}
      {skippable && <small className="opening__skip">Saltar</small>}
    </div>
  )
}
