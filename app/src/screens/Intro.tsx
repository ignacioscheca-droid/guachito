import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { holdMusic } from '../game/sound'

// The opening video (docs/intro-animada.md): 10 s, no words, before the onboarding and only
// on the first open. Gauchito rides into his campito, looks at the photo with his abuelo,
// smiles, and it dissolves to cream; the onboarding's name screen comes up on that same cream
// (--intro-cream), so the cut can't be seen. Muted by default (iPhone won't autoplay sound):
// the 🔇 button unmutes it, a tap anywhere else skips it. If it can't play, or isn't playing
// within ~1.5 s, the onboarding opens as before, with the mate scene, and nothing is marked.

const SEEN_KEY = 'gauchito.introSeen'
const START_TIMEOUT_MS = 1500
const STALL_MS = 2500
const SKIP_AFTER_MS = 1000
const FADE_MS = 350

const VIDEO = `${import.meta.env.BASE_URL}video/intro.mp4`

function seen() {
  try {
    return localStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

function markSeen() {
  try {
    localStorage.setItem(SEEN_KEY, '1')
  } catch {
    /* blocked storage: it may show once more, that's all */
  }
}

/** First open only, and never for someone who asked the phone for less motion. */
export function shouldPlayIntro() {
  if (seen()) return false
  return !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)
}

/** `played`: it got to play (to the end, or skipped by a tap); false if it never started. */
export function Intro({ onDone }: { onDone: (played: boolean) => void }) {
  const video = useRef<HTMLVideoElement>(null)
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

  // muted autoplay; if it can't start, or takes too long, straight to the onboarding
  useEffect(() => {
    const v = video.current
    if (!v) return
    v.muted = true
    const t = window.setTimeout(() => {
      if (!startedRef.current) finishRef.current(false)
    }, START_TIMEOUT_MS)
    v.play().catch(() => finishRef.current(false))
    return () => clearTimeout(t)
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
    if (!startedRef.current) return finish(false)
    setLeaving(true)
  }

  return (
    <div className={`screen opening${leaving ? ' opening--leaving' : ending ? ' opening--ending' : ''}`} onClick={skip}>
      <video
        ref={video}
        className="opening__video"
        src={VIDEO}
        muted
        playsInline
        autoPlay
        preload="auto"
        disablePictureInPicture
        aria-label="Intro: Gauchito llega a su campito"
        onPlaying={() => {
          clearStall()
          if (startedRef.current) return
          startedRef.current = true
          setStarted(true)
          markSeen()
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
