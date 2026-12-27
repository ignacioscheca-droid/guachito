// The daily notifications are composed on the phone, by the service worker (public/sw.js),
// from what you have done today. The SW can't read localStorage, so the app keeps a
// small copy of the relevant state in IndexedDB. Nothing leaves the phone.
import { amountText } from './plans'
import { ENERGY_PER_HABIT, jobInfo, WORK_MS } from './journey'
import { findHabit, finishedOn, getState, goalOf, habitsToday, nextJob, planOf, skippedToday, subscribe, type GameState } from './store'

/** Emoji for catalog habits, which use artist icons in the app. */
const CATALOG_EMOJI: Record<string, string> = {
  agua: '💧',
  ejercicio: '🏋️',
  fruta: '🍎',
  dormir: '😴',
  meditar: '🧘',
  foco: '💻',
  leer: '📚',
  mate: '🧉',
  plantas: '🌱',
  sol: '☀️',
  cocinar: '🍳',
  pantallas: '📵',
}

export type ReminderSnapshot = {
  v: 3
  name: string
  playerName: string
  habits: { id: string; name: string; emoji: string }[]
  /** Completed habit ids per local day (last 14 days). */
  completions: Record<string, string[]>
  /** The job under way or next, as said in a sentence ("la casa"), and when it ends. */
  work: { status: GameState['work']['status']; doneAt: number | null; job: string | null; trip: boolean }
  /** Today's bar is already full (one a day): habits now give herraduras. */
  resting: boolean
  /** Habits still needed today for the day's job (0 once the bar is full). */
  toGo: number
  /** Every habit of the list, for the ones with a warning (the server only knows their ids). */
  all: { id: string; name: string; emoji: string; amount: string }[]
  /** Set aside per day («Hoy no puedo»), the last days. */
  skips: Record<string, string[]>
}

const named = (s: GameState, id: string) => {
  const h = findHabit(s, id)
  return { id, name: h.name, emoji: h.emoji ?? CATALOG_EMOJI[id] ?? '⭐' }
}

function build(s: GameState): ReminderSnapshot {
  const days = Object.keys(s.completions).sort().slice(-14)
  const job = nextJob(s)
  return {
    v: 3,
    name: s.name,
    playerName: s.playerName,
    habits: habitsToday(s).filter((id) => !skippedToday(s).includes(id)).map((id) => named(s, id)),
    // a habit counts as done once all its times are
    completions: Object.fromEntries(days.map((d) => [d, finishedOn(s, d)])),
    work: { status: s.work.status, doneAt: s.work.startedAt != null ? s.work.startedAt + WORK_MS : null, job: job ? jobInfo(job).the : null, trip: job?.kind === 'trip' },
    resting: false,
    toGo: s.work.status === 'charging' ? Math.ceil((goalOf(s) - s.energy) / ENERGY_PER_HABIT) : 0,
    all: s.habits.map((id) => ({ ...named(s, id), amount: amountText(planOf(s, id)) })),
    skips: Object.fromEntries(Object.entries(s.skips).sort().slice(-3)),
  }
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('gauchito-v2', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('kv')
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export const saveReminderSnapshot = () => saveKv('reminder', build(getState()))

/** Keeps a value in the "gauchito-v2" database, where the service worker can read it. */
export async function saveKv(key: string, value: unknown) {
  if (!('indexedDB' in window)) return
  try {
    const db = await openDb()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('kv', 'readwrite')
      tx.objectStore('kv').put(value, key)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
    db.close()
  } catch {
    /* private mode or storage blocked: the reminder falls back to a generic text */
  }
}

/** Keeps the snapshot current: now, and shortly after every change. */
export function startReminderSnapshots() {
  let timer = 0
  saveReminderSnapshot()
  subscribe(() => {
    clearTimeout(timer)
    timer = window.setTimeout(saveReminderSnapshot, 300)
  })
}
