// The warnings of each habit («Avisarme» in its ficha). The phone can't wake itself up, so the
// push worker (push-worker/src/habits.js) keeps the hours and sends a push at each one. It gets
// ids, days and hours, never the habits' names: the service worker writes the text here.
import { PUSH_WORKER_URL } from './push'
import { minutesOf } from './plans'
import { finished, getState, planOf, skippedToday, subscribe, todayKey, type GameState } from './store'

export type HabitClock = {
  tz: string
  /** `at` in minutes of the day; `lead` minutes before. */
  items: { id: string; days: number[]; at: number[]; lead: number }[]
  /** What needs no warning today: done, or set aside. */
  off: { day: string; ids: string[] }
}
const SENT = 'gauchito.v2.habitPush'

export function habitClock(s: GameState): HabitClock {
  const items = s.habits.flatMap((id) => {
    const p = planOf(s, id)
    return p.remind != null && p.hours?.length ? [{ id, days: p.days, at: p.hours.map(minutesOf), lead: p.remind }] : []
  })
  const ids = items.map((i) => i.id).filter((id) => finished(s, id) || skippedToday(s).includes(id))
  return { tz: Intl.DateTimeFormat().resolvedOptions().timeZone, items, off: { day: todayKey(s), ids } }
}

let sending = false
/** Tells the worker, if something changed since the last time it heard. */
async function sync() {
  const s = getState()
  if (!PUSH_WORKER_URL || !s.pushSubscription || sending) return
  const clock = habitClock(s)
  // (which day it is only matters with something to leave out)
  const said = JSON.stringify([s.pushSubscription, clock.tz, clock.items, clock.off.ids.length ? clock.off : null])
  const last = localStorage.getItem(SENT)
  if (said === last || (!clock.items.length && !last)) return
  sending = true
  try {
    const res = await fetch(`${PUSH_WORKER_URL}/habits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sub: JSON.parse(s.pushSubscription), ...clock }),
    })
    if (res.ok) localStorage.setItem(SENT, said)
  } catch {
    /* offline: it goes with the next change, or when the app is back */
  } finally {
    sending = false
  }
}

export function startHabitPush() {
  let timer = 0
  const soon = () => {
    clearTimeout(timer)
    timer = window.setTimeout(() => void sync(), 1500)
  }
  soon()
  subscribe(soon)
  window.addEventListener('online', soon)
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && soon())
}
