// Rachas de a dos, the app's side: who you are for the server, the last list it gave, the
// invite from a link, and the recalentadas you used (the first is free). The rules live in
// duoHub.ts; here they run on the worker (PUSH_WORKER_URL) or, in demo mode (test menu), on
// a hub kept in this phone with made-up friends.
import { useSyncExternalStore } from 'react'
import { now } from './clock'
import { emptyHub, hello, HubError, run, type HubData, type HubView, type Op, type OpResult } from './duoHub'
import { PUSH_WORKER_URL } from './push'
import { saveKv } from './reminderSnapshot'
import { getState, todayKey } from './store'

/** Herraduras to recalentar a racha de a dos after the first time (doc 04 may tune it). */
export const REHEAT_PRICE = 50

export type DuoLocal = {
  id: string
  key: string
  view: HubView | null
  /** Recalentadas so far: the first one is free. */
  reheats: number
  /** An invite code from a link, not accepted or put off yet. */
  pending: string | null
  /** Demo mode: the hub lives in this phone, with made-up friends. */
  demo: boolean
}

const KEY = 'gauchito.v2.duo'
const DEMO_KEY = 'gauchito.v2.duoDemo'

const rid = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(36).padStart(2, '0')).join('').slice(0, n * 2)

function load(): DuoLocal {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { reheats: 0, pending: null, demo: false, view: null, ...JSON.parse(raw) }
  } catch {
    /* fresh */
  }
  return { id: `p${rid(8)}`, key: rid(16), view: null, reheats: 0, pending: null, demo: false }
}

let local = load()
const listeners = new Set<() => void>()
function set(next: Partial<DuoLocal>) {
  local = { ...local, ...next }
  try {
    localStorage.setItem(KEY, JSON.stringify(local))
  } catch {
    /* keep it in memory */
  }
  listeners.forEach((l) => l())
}

export function useDuo<T>(select: (d: DuoLocal) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => select(local),
  )
}
export const getDuo = () => local

/** There is a server to talk to (or the demo stands in for it). */
export const duoAvailable = () => local.demo || !!PUSH_WORKER_URL

// ---- talking to the hub ----------------------------------------------------------------

const today = () => todayKey(getState())
const myName = () => getState().playerName.trim() || 'Alguien'
const mySub = () => {
  try {
    return getState().pushSubscription ? JSON.parse(getState().pushSubscription!) : null
  } catch {
    return null
  }
}

export class DuoOffline extends Error {}

async function call(o: Op): Promise<OpResult> {
  let r: OpResult
  if (local.demo) r = demoRun(o)
  else if (PUSH_WORKER_URL) {
    let res: Response
    try {
      res = await fetch(`${PUSH_WORKER_URL}/f`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: local.id, key: local.key, name: myName(), sub: mySub(), o }),
      })
    } catch {
      throw new DuoOffline()
    }
    const body = await res.json().catch(() => ({}))
    if (!res.ok) throw new HubError(body.error ?? 'server')
    r = body
  } else throw new DuoOffline()
  if (r.view) set({ view: r.view })
  return r
}

/** Gets the list again (opening the Paucho tab, coming back to the app). */
export const refreshDuo = () => (duoAvailable() ? call({ op: 'state', day: today() }).catch(() => undefined) : Promise.resolve(undefined))

/** A new invite link to share. */
export async function newInvite() {
  const { code } = await call({ op: 'invite', day: today() })
  return inviteUrl(code!)
}
export const inviteUrl = (code: string) => `${location.origin}${import.meta.env.BASE_URL}?m=${code}`
export const SHARE_TEXT = 'Los hábitos se trabajan mejor de a dos. ¿Lo hacemos juntos? 🧉'

/** Who sent the pending invite; it also leaves the invite in my «Te invitaron». */
export async function openInvite(code: string) {
  const { from } = await call({ op: 'see', code })
  await refreshDuo()
  return from ?? 'Alguien'
}
export async function acceptInvite(code: string) {
  // (the up-close question clears `pending` itself, after Paucho's «¡Listo!»)
  await call({ op: 'accept', code, day: today() })
}
export const cancelInvite = (code: string) => call({ op: 'cancel', code, day: today() })
/** «Ahora no»: the invite stays in the list, the up-close question doesn't come back. */
export const putOffInvite = () => set({ pending: null })

/** Today's mate counts for every racha de a dos. */
export const duoMate = () => {
  if (duoAvailable()) void call({ op: 'mate', day: today() }).catch(() => undefined)
}
export const nudge = (duo: string) => call({ op: 'nudge', duo, day: today() })
export async function reheat(duo: string) {
  await call({ op: 'reheat', duo, day: today() })
  set({ reheats: local.reheats + 1 })
}
export const leaveDuo = async (duo: string) => {
  await call({ op: 'leave', duo })
  await refreshDuo()
}

/** The next recalentada costs this (0: free). */
export const reheatPrice = () => (local.reheats === 0 ? 0 : REHEAT_PRICE)

/** ?m=CODE in the address: kept until the player accepts or puts it off (also across onboarding). */
export function captureInviteFromUrl() {
  const params = new URLSearchParams(location.search)
  const code = params.get('m')
  if (!code) return
  set({ pending: code.toUpperCase().slice(0, 12) })
  params.delete('m')
  const q = params.toString()
  history.replaceState(null, '', `${location.pathname}${q ? `?${q}` : ''}${location.hash}`)
}

/** Where the service worker finds the server and who to ask for (the push carries nothing). */
export function shareIdentityWithServiceWorker() {
  void saveKv('duo', PUSH_WORKER_URL && !local.demo ? { url: PUSH_WORKER_URL, id: local.id, key: local.key } : null)
}

// ---- demo mode: a hub in this phone, with made-up friends ------------------------------

let demoHub: HubData | null = null
const demoNow = () => now()
function hub(): HubData {
  if (!demoHub) {
    try {
      demoHub = JSON.parse(localStorage.getItem(DEMO_KEY) ?? 'null')
    } catch {
      demoHub = null
    }
  }
  return (demoHub ??= emptyHub())
}
function saveHub() {
  try {
    localStorage.setItem(DEMO_KEY, JSON.stringify(hub()))
  } catch {
    /* memory only */
  }
}
function demoRun(o: Op): OpResult {
  const h = hub()
  hello(h, local.id, local.key, myName(), null)
  const r = run(h, local.id, local.key, o, demoNow(), Math.random, [])
  saveHub()
  return r
}
const friendOp = (id: string, o: Op) => {
  const h = hub()
  const r = run(h, id, 'demo', o, demoNow(), Math.random, [])
  saveHub()
  return r
}
const FRIENDS: [string, string][] = [
  ['demo_caro', 'Caro'],
  ['demo_mati', 'Mati'],
  ['demo_juli', 'Juli'],
  ['demo_pau', 'Pau'],
]

/** Turns the demo on with four friends (Caro and Juli already cebaron today, Mati's racha went cold) or off. */
export async function setDemo(on: boolean) {
  demoHub = emptyHub()
  saveHub()
  set({ demo: on, view: null, pending: null, reheats: 0 })
  if (!on) return
  const h = hub()
  hello(h, local.id, local.key, myName(), null)
  const day = today()
  const back = (n: number) => {
    const d = new Date(`${day}T12:00:00`)
    d.setDate(d.getDate() - n)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }
  const streaks: Record<string, { days: number; gap: number; today: boolean }> = {
    demo_caro: { days: 6, gap: 0, today: true },
    demo_mati: { days: 21, gap: 1, today: false },
    demo_juli: { days: 12, gap: 0, today: true },
    demo_pau: { days: 3, gap: 0, today: false },
  }
  for (const [id, name] of FRIENDS) {
    hello(h, id, 'demo', name, null)
    const { code } = run(h, local.id, local.key, { op: 'invite', day: back(30) }, demoNow(), Math.random, [])
    run(h, id, 'demo', { op: 'accept', code: code!, day: back(30) }, demoNow(), Math.random, [])
    const st = streaks[id]
    // the days they kept together, ending yesterday (or before the gap)
    for (let i = st.days + st.gap; i > st.gap; i--) {
      run(h, local.id, local.key, { op: 'mate', day: back(i) }, demoNow(), Math.random, [])
      run(h, id, 'demo', { op: 'mate', day: back(i) }, demoNow(), Math.random, [])
    }
    if (st.today) run(h, id, 'demo', { op: 'mate', day }, demoNow(), Math.random, [])
  }
  // and Lu's invitation, opened but not accepted yet
  hello(h, 'demo_lu', 'demo', 'Lu', null)
  const { code } = run(h, 'demo_lu', 'demo', { op: 'invite', day }, demoNow(), Math.random, [])
  run(h, local.id, local.key, { op: 'see', code: code! }, demoNow(), Math.random, [])
  saveHub()
  if (getState().mates.includes(day)) demoRun({ op: 'mate', day })
  await refreshDuo()
}

/** Demo: the next friend who hasn't cebado yet does. */
export async function demoFriendMate() {
  const v = local.view
  const d = v?.duos.find((x) => !x.themToday && x.cold == null)
  const id = FRIENDS.find(([, n]) => n === d?.friend)?.[0]
  if (id) friendOp(id, { op: 'mate', day: today() })
  await refreshDuo()
}

/** Demo: a friend sends you an invite link (the up-close question comes up). */
export function demoIncomingInvite() {
  const h = hub()
  hello(h, 'demo_ana', 'demo', 'Ana', null)
  const { code } = run(h, 'demo_ana', 'demo', { op: 'invite', day: today() }, demoNow(), Math.random, [])
  saveHub()
  set({ pending: code! })
}

/** Demo: whoever has your last invite link accepts it. */
export async function demoAcceptMine() {
  const out = local.view?.invitesOut[0]
  if (!out) return
  const h = hub()
  hello(h, 'demo_tomi', 'demo', 'Tomi', null)
  run(h, 'demo_tomi', 'demo', { op: 'accept', code: out.code, day: today() }, demoNow(), Math.random, [])
  saveHub()
  await refreshDuo()
}
