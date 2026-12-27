// The warnings of each habit («Avisarme» in the app). The app posts to /habits
//   { sub, tz, items: [{ id, days, at, lead }], off: { day, ids } }
// every time they change: the days (0 = Sunday) and minutes of the day of each habit, how many
// minutes before to warn, and the ones that need nothing today (done or set aside). One
// Durable Object per phone (`Habits`) keeps it, with an alarm for the next one. The push only
// carries ids and hours: the phone knows the names and writes the text (app/public/sw.js).
import { sendPush } from './webpush.js'

const MIN = 60_000
const DAY = 86_400_000
const LEADS = [0, 10, 30, 60]

/** The wall clock in `tz` at `time`, as if it were UTC. */
function wall(time, tz) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })
  const p = Object.fromEntries(f.formatToParts(new Date(time)).map((x) => [x.type, Number(x.value)]))
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second)
}
/** When the clock in `tz` says `local` (a wall time as UTC). Around a clock change, the nearest there is. */
function when(local, tz) {
  const guess = local - (wall(local, tz) - local)
  return guess - (wall(guess, tz) - local)
}
const key = (local) => new Date(local).toISOString().slice(0, 10)
const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

/** The next warning after `after`: its time, and every habit due at that same minute. */
export function nextWarning({ tz, items }, after) {
  let best = null
  const today = Math.floor(wall(after, tz) / DAY) * DAY
  // from today to the same day next week, and tomorrow's that warn before midnight
  for (let d = 0; d <= 8; d++) {
    const day = today + d * DAY
    for (const it of items) {
      if (!it.days.includes(new Date(day).getUTCDay())) continue
      for (const at of it.at) {
        const time = when(day + at * MIN, tz) - it.lead * MIN
        if (time <= after || (best && time > best.time)) continue
        if (!best || time < best.time) best = { time, items: [] }
        best.items.push({ id: it.id, at: hhmm(at), lead: it.lead, day: key(day) })
      }
    }
  }
  return best
}

/** What came from the app, or null if it isn't what it should be. */
export function readClock(body) {
  const { sub, tz, items, off } = body ?? {}
  if (typeof sub?.endpoint !== 'string' || !sub.endpoint.startsWith('https://') || typeof sub.keys?.p256dh !== 'string' || typeof sub.keys?.auth !== 'string') return null
  try {
    new Intl.DateTimeFormat('en', { timeZone: String(tz) })
  } catch {
    return null
  }
  const whole = (n, max) => Number.isInteger(n) && n >= 0 && n <= max
  const ok =
    Array.isArray(items) &&
    items.length <= 20 &&
    items.every(
      (i) =>
        typeof i?.id === 'string' &&
        i.id.length <= 40 &&
        Array.isArray(i.days) &&
        i.days.every((d) => whole(d, 6)) &&
        Array.isArray(i.at) &&
        i.at.length <= 3 &&
        i.at.every((m) => whole(m, 1439)) &&
        LEADS.includes(i.lead),
    )
  if (!ok) return null
  return {
    sub: { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } },
    tz: String(tz),
    items: items.map(({ id, days, at, lead }) => ({ id, days, at, lead })),
    off: { day: String(off?.day ?? '').slice(0, 10), ids: (Array.isArray(off?.ids) ? off.ids : []).slice(0, 20).map((id) => String(id).slice(0, 40)) },
  }
}

export class Habits {
  constructor(state, env) {
    this.state = state
    this.env = env
  }
  async plan(clock, after) {
    const next = nextWarning(clock, after)
    if (!next) {
      await this.state.storage.delete('next')
      return this.state.storage.deleteAlarm()
    }
    await this.state.storage.put('next', next)
    await this.state.storage.setAlarm(next.time)
  }
  async fetch(req) {
    const clock = await req.json()
    if (clock.items.length) {
      await this.state.storage.put('clock', clock)
      await this.plan(clock, Date.now())
    } else {
      await this.state.storage.deleteAlarm()
      await this.state.storage.deleteAll()
    }
    return new Response('ok')
  }
  async alarm() {
    const clock = await this.state.storage.get('clock')
    const now = await this.state.storage.get('next')
    if (!clock || !now) return
    // the one after is set before sending: a push that fails doesn't stop the rest
    await this.plan(clock, Math.max(now.time, Date.now() - 5 * MIN))
    const items = now.items.filter((i) => !(clock.off.day === i.day && clock.off.ids.includes(i.id)))
    // too late to be of use (the service was down)
    if (!items.length || Date.now() - now.time > 30 * MIN) return
    const payload = JSON.stringify({ kind: 'habit', items: items.map(({ id, at, lead }) => ({ id, at, lead })) })
    const status = await sendPush(clock.sub, this.env, { payload, ttl: 3600 })
    // the phone dropped the subscription: nothing more to send until the app comes back with another
    if (status === 404 || status === 410) {
      await this.state.storage.deleteAlarm()
      await this.state.storage.deleteAll()
    }
  }
}
