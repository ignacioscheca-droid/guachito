// The game's only clock: store.ts reads the time here, so tests can move it.
let override: (() => number) | null = null

/** Milliseconds since the epoch (the real clock unless a test set its own). */
export const now = () => (override ? override() : Date.now())

/** Test-only: a fixed time (ms), a function, or null to go back to the real clock. */
export function setClock(t: number | (() => number) | null) {
  override = t == null ? null : typeof t === 'number' ? () => t : t
}

/** Countdown: "1:42:05", or "4:05" under an hour. */
export const formatClock = (ms: number) => {
  const s = Math.ceil(ms / 1000)
  const h = Math.floor(s / 3600)
  const mm = Math.floor((s % 3600) / 60)
  const ss = String(s % 60).padStart(2, '0')
  return h > 0 ? `${h}:${String(mm).padStart(2, '0')}:${ss}` : `${mm}:${ss}`
}

/** Wall-clock time he is back, e.g. "18:40". */
export const returnTime = (remainingMs: number) =>
  new Date(now() + remainingMs).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
