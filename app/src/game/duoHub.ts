// Rachas de a dos (doc 09, first update): the rules, in one place.
//
// This file is the whole "server": a plain object (`HubData`) and the operations on it. The
// app runs it locally in demo mode (test menu), and push-worker/ (on main) runs the same code
// in a Cloudflare Durable Object, compiled to push-worker/src/duoHub.js (see the top of that file).
// No imports, no clock: every operation gets the caller's local day (YYYY-MM-DD) and the time.
//
// A day of a racha de a dos counts when both cebaron their morning mate that day. A missed day
// leaves it "fría": either of the two can recalentar it until the next day ends (the app
// charges herraduras, the first time free); after that it is back to 0.

export type Note = { to: string; title: string; body: string }

/** `mate`: the last day they cebó, so a duo made later that day counts it. */
export type Player = { key: string; name: string; sub: unknown | null; mate: string | null }

export type Invite = {
  code: string
  from: string
  /** Who opened the link (it waits in their «Te invitaron» until they accept). */
  to: string | null
  created: number
  used: boolean
}

export type Duo = {
  id: string
  a: string
  b: string
  /** Each one's last mate day. */
  last: Record<string, string | null>
  streak: number
  best: number
  /** The last day both cebaron. */
  lastBoth: string | null
  /** A streak gone cold that can still be recalentada, until the end of `until`. */
  cold: { streak: number; until: string } | null
  /** The day each one last sent an «Avisale», and which message it was. */
  nudged: Record<string, string>
  lastMsg: Record<string, number>
}

export type HubData = {
  players: Record<string, Player>
  invites: Record<string, Invite>
  duos: Record<string, Duo>
  inbox: Record<string, { title: string; body: string }[]>
}

export const emptyHub = (): HubData => ({ players: {}, invites: {}, duos: {}, inbox: {} })

/** What the app shows of one racha de a dos. */
export type DuoView = {
  id: string
  friend: string
  streak: number
  best: number
  meToday: boolean
  themToday: boolean
  /** Gone cold: the streak it had, and whether it can still be recalentada. */
  cold: number | null
  nudgedToday: boolean
}

export type HubView = {
  duos: DuoView[]
  /** Invitations to me, waiting for «Aceptar». */
  invitesIn: { code: string; from: string }[]
  /** Mine, waiting for the other to accept (the name once they opened the link). */
  invitesOut: { code: string; to: string | null }[]
}

/** The five messages «Avisale» sends, one at a time (never the same twice in a row). */
export const NUDGES = [
  'Te espero con el mate 🧉',
  'La pava ya está caliente, falta tu mate 🧉',
  '¿Un hábito y seguimos de a dos?',
  'Yo ya cebé, ¡te toca!',
  'Sin vos el mate no sabe igual',
]

export const INVITE_DAYS = 7
const DAY_MS = 86_400_000
/** Codes without letters that look alike (no 0/O, 1/I/L). */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

export class HubError extends Error {}

// ---- days -------------------------------------------------------------------------------

export function addDays(day: string, n: number) {
  const d = new Date(`${day}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / DAY_MS)

// ---- players ----------------------------------------------------------------------------

/** Registers a player the first time; afterwards checks the key and keeps name and push up to date. */
export function hello(h: HubData, id: string, key: string, name: string, sub: unknown | null) {
  const p = h.players[id]
  if (p && p.key !== key) throw new HubError('auth')
  h.players[id] = { key, name: cleanName(name), sub: sub ?? p?.sub ?? null, mate: p?.mate ?? null }
}

function auth(h: HubData, id: string, key: string) {
  const p = h.players[id]
  if (!p || p.key !== key) throw new HubError('auth')
  return p
}

const cleanName = (n: string) => (n || '').replace(/\s+/g, ' ').trim().slice(0, 24) || 'Alguien'
const nameOf = (h: HubData, id: string) => h.players[id]?.name ?? 'Alguien'

// ---- the streak of two ------------------------------------------------------------------

/** Works out a break on `day`: a missed day goes cold (recalentable today), more is lost. */
export function settle(d: Duo, day: string) {
  if (d.cold && d.cold.until < day) d.cold = null
  if (d.streak > 0 && d.lastBoth && d.lastBoth < addDays(day, -1)) {
    const missed = daysBetween(d.lastBoth, day) - 1
    d.cold = missed === 1 ? { streak: d.streak, until: day } : null
    d.streak = 0
  }
}

/** One of them cebó their mate on `day`: when the other did too, the day counts. True when it just did. */
export function markDuo(d: Duo, who: string, day: string) {
  settle(d, day)
  d.last[who] = day
  const other = who === d.a ? d.b : d.a
  if (d.last[other] !== day || d.lastBoth === day) return false
  d.streak = d.lastBoth === addDays(day, -1) ? d.streak + 1 : 1
  d.lastBoth = day
  d.best = Math.max(d.best, d.streak)
  return true
}

/** Brings a cold streak back for both, adding whatever they kept since. */
export function reheatDuo(d: Duo, day: string) {
  settle(d, day)
  if (!d.cold) return false
  d.streak = d.cold.streak + d.streak
  d.cold = null
  if (d.lastBoth !== day) d.lastBoth = addDays(day, -1)
  d.best = Math.max(d.best, d.streak)
  return true
}

export function viewDuo(h: HubData, d: Duo, me: string, day: string): DuoView {
  settle(d, day)
  const other = me === d.a ? d.b : d.a
  const meToday = d.last[me] === day
  const themToday = d.last[other] === day
  // a streak still going shows yesterday's number until today's mates are in
  return {
    id: d.id,
    friend: nameOf(h, other),
    streak: d.streak,
    best: d.best,
    meToday,
    themToday,
    cold: d.cold ? d.cold.streak : null,
    nudgedToday: d.nudged[me] === day,
  }
}

const myDuos = (h: HubData, me: string) => Object.values(h.duos).filter((d) => d.a === me || d.b === me)

function duoOf(h: HubData, me: string, id: string) {
  const d = h.duos[id]
  if (!d || (d.a !== me && d.b !== me)) throw new HubError('duo')
  return d
}

// ---- operations (what the app calls) ----------------------------------------------------

export type Op =
  | { op: 'state'; day: string }
  | { op: 'invite'; day: string }
  | { op: 'peek'; code: string }
  | { op: 'see'; code: string }
  | { op: 'accept'; code: string; day: string }
  | { op: 'cancel'; code: string; day: string }
  | { op: 'mate'; day: string }
  | { op: 'nudge'; duo: string; day: string }
  | { op: 'reheat'; duo: string; day: string }
  | { op: 'leave'; duo: string }

export type OpResult = { view?: HubView; code?: string; from?: string; message?: string }

export function view(h: HubData, me: string, day: string, now: number): HubView {
  const fresh = (i: Invite) => !i.used && now - i.created < INVITE_DAYS * DAY_MS
  const invites = Object.values(h.invites).filter(fresh)
  return {
    duos: myDuos(h, me)
      .map((d) => viewDuo(h, d, me, day))
      .sort((x, y) => y.streak - x.streak),
    invitesIn: invites.filter((i) => i.to === me).map((i) => ({ code: i.code, from: nameOf(h, i.from) })),
    invitesOut: invites.filter((i) => i.from === me).map((i) => ({ code: i.code, to: i.to ? nameOf(h, i.to) : null })),
  }
}

/**
 * Runs one operation for player `me` (already registered with `hello`). `rand` gives random
 * numbers in [0, 1) (codes, ids, messages); `notes` collects the notifications to send.
 */
export function run(h: HubData, me: string, key: string, o: Op, now: number, rand: () => number, notes: Note[]): OpResult {
  auth(h, me, key)
  const notify = (to: string, body: string) => notes.push({ to, title: 'Gauchito', body })
  const liveInvite = (code: string) => {
    const i = h.invites[(code || '').toUpperCase()]
    if (!i || i.used || now - i.created >= INVITE_DAYS * DAY_MS) throw new HubError('invite')
    return i
  }
  switch (o.op) {
    case 'state':
      return { view: view(h, me, o.day, now) }
    case 'invite': {
      let code = ''
      do code = Array.from({ length: 6 }, () => ALPHABET[Math.floor(rand() * ALPHABET.length)]).join('')
      while (h.invites[code])
      h.invites[code] = { code, from: me, to: null, created: now, used: false }
      return { code, view: view(h, me, o.day, now) }
    }
    case 'peek':
      return { from: nameOf(h, liveInvite(o.code).from) }
    case 'see': {
      const i = liveInvite(o.code)
      if (i.from !== me && !i.to) i.to = me
      return { from: nameOf(h, i.from) }
    }
    case 'accept': {
      const i = liveInvite(o.code)
      if (i.from === me) throw new HubError('self')
      const already = myDuos(h, me).find((d) => d.a === i.from || d.b === i.from)
      i.used = true
      i.to = me
      if (!already) {
        const id = `d${now.toString(36)}${Math.floor(rand() * 1e6).toString(36)}`
        h.duos[id] = { id, a: i.from, b: me, last: { [i.from]: null, [me]: null }, streak: 0, best: 0, lastBoth: null, cold: null, nudged: {}, lastMsg: {} }
        // the mates already cebados today count for the new streak
        for (const who of [i.from, me]) if (h.players[who]?.mate === o.day) markDuo(h.duos[id], who, o.day)
        notify(i.from, `¡${nameOf(h, me)} aceptó! Ya van de a dos 🧉`)
      }
      return { view: view(h, me, o.day, now) }
    }
    case 'cancel': {
      const i = h.invites[(o.code || '').toUpperCase()]
      if (i && (i.from === me || i.to === me)) {
        if (i.from === me) delete h.invites[i.code]
        else i.to = null
      }
      return { view: view(h, me, o.day, now) }
    }
    case 'mate': {
      h.players[me].mate = o.day
      for (const d of myDuos(h, me)) {
        if (markDuo(d, me, o.day)) {
          const other = d.a === me ? d.b : d.a
          notify(other, `${nameOf(h, me)} cebó su mate. ¡Ya van ${d.streak} ${d.streak === 1 ? 'día' : 'días'} de a dos!`)
        }
      }
      return { view: view(h, me, o.day, now) }
    }
    case 'nudge': {
      const d = duoOf(h, me, o.duo)
      settle(d, o.day)
      const other = d.a === me ? d.b : d.a
      if (d.last[me] !== o.day || d.last[other] === o.day || d.nudged[me] === o.day) throw new HubError('nudge')
      const prev = d.lastMsg[me] ?? -1
      let n = Math.floor(rand() * NUDGES.length)
      if (n === prev) n = (n + 1) % NUDGES.length
      d.nudged[me] = o.day
      d.lastMsg[me] = n
      notify(other, `${nameOf(h, me)}: ${NUDGES[n]}`)
      return { message: NUDGES[n], view: view(h, me, o.day, now) }
    }
    case 'reheat': {
      const d = duoOf(h, me, o.duo)
      if (!reheatDuo(d, o.day)) throw new HubError('reheat')
      const other = d.a === me ? d.b : d.a
      notify(other, `${nameOf(h, me)} recalentó la racha de a dos: siguen los ${d.streak} días 🧉`)
      return { view: view(h, me, o.day, now) }
    }
    case 'leave': {
      duoOf(h, me, o.duo)
      delete h.duos[o.duo]
      return {}
    }
  }
}
