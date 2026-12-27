// The app posts { sub, at } when Paucho sets off: `sub` is the phone's push subscription,
// `at` when the job ends (ms). One Durable Object per phone keeps it and sets an alarm; the
// alarm sends an empty Web Push (no payload, so nothing to encrypt). The phone's service
// worker writes the text itself from what it knows ("¡Paucho terminó la cucha!").
// It also sends the three daily notifications, from a cron (daily.js).
// Secrets: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, and PUSH_SUBSCRIPTION (the phone that gets the daily ones).
//
// Each habit's own warnings: POST /habits (habits.js).
//
// Rachas de a dos (Gauchito 2, doc 09): POST /f { id, key, name, sub, o } runs one operation
// of duoHub.js (the rules, compiled from the app) on a single Durable Object, `Hub`, that keeps
// every player, invite and racha. What the friend should hear goes to their inbox and an empty
// push wakes their phone; its service worker asks POST /f/inbox { id, key } for the text.

import { sendDaily } from './daily.js'
import { Habits, readClock } from './habits.js'
import { emptyHub, hello, HubError, run } from './duoHub.js'
import { sendPush } from './webpush.js'

export { Habits }

const ALLOWED = ['https://ignacioscheca-droid.github.io', 'http://localhost:5173']
const DAY = 86_400_000

export class Timer {
  constructor(state, env) {
    this.state = state
    this.env = env
  }
  async fetch(req) {
    const job = await req.json()
    await this.state.storage.put('job', job)
    await this.state.storage.setAlarm(job.at)
    return new Response('ok')
  }
  async alarm() {
    const job = await this.state.storage.get('job')
    await this.state.storage.delete('job')
    if (job) await sendPush(job.sub, this.env)
  }
}

export class Hub {
  constructor(state, env) {
    this.state = state
    this.env = env
  }
  async fetch(req) {
    const url = new URL(req.url)
    const body = await req.json()
    const h = (await this.state.storage.get('hub')) ?? emptyHub()
    try {
      if (url.pathname === '/inbox') {
        const p = h.players[body.id]
        if (!p || p.key !== body.key) throw new HubError('auth')
        const inbox = h.inbox[body.id] ?? []
        delete h.inbox[body.id]
        await this.state.storage.put('hub', h)
        return Response.json({ inbox })
      }
      const sub = body.sub?.endpoint?.startsWith('https://') ? { endpoint: body.sub.endpoint } : null
      hello(h, String(body.id), String(body.key), String(body.name ?? ''), sub)
      const notes = []
      const r = run(h, body.id, body.key, body.o, Date.now(), Math.random, notes)
      for (const n of notes) h.inbox[n.to] = [...(h.inbox[n.to] ?? []), { title: n.title, body: n.body }].slice(-10)
      await this.state.storage.put('hub', h)
      const subs = [...new Set(notes.map((n) => n.to))].map((to) => h.players[to]?.sub).filter(Boolean)
      await Promise.all(subs.map((s) => sendPush(s, this.env).catch((e) => console.log('push failed', e))))
      return Response.json(r)
    } catch (e) {
      if (e instanceof HubError) return Response.json({ error: e.message }, { status: 400 })
      throw e
    }
  }
}

export default {
  // the daily notifications (daily.js)
  async scheduled(event, env) {
    await sendDaily(event.scheduledTime, env)
  },
  async fetch(req, env) {
    const origin = req.headers.get('Origin') ?? ''
    const cors = {
      'Access-Control-Allow-Origin': ALLOWED.includes(origin) ? origin : ALLOWED[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    }
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
    const url = new URL(req.url)
    if (req.method === 'POST' && (url.pathname === '/f' || url.pathname === '/f/inbox')) {
      const hub = env.HUB.get(env.HUB.idFromName('hub'))
      const res = await hub.fetch(`https://hub${url.pathname === '/f' ? '/op' : '/inbox'}`, { method: 'POST', body: await req.text() })
      return new Response(res.body, { status: res.status, headers: { ...cors, 'Content-Type': 'application/json' } })
    }
    if (req.method === 'POST' && url.pathname === '/habits') {
      const clock = readClock(await req.json().catch(() => null))
      if (!clock) return new Response('bad request', { status: 400, headers: cors })
      const stub = env.HABITS.get(env.HABITS.idFromName(clock.sub.endpoint))
      await stub.fetch('https://habits/set', { method: 'POST', body: JSON.stringify(clock) })
      return new Response('ok', { headers: cors })
    }
    if (req.method !== 'POST' || url.pathname !== '/done') return new Response('Gauchito', { status: 404, headers: cors })
    let body
    try {
      body = await req.json()
    } catch {
      return new Response('bad json', { status: 400, headers: cors })
    }
    const { sub, at } = body ?? {}
    const now = Date.now()
    if (!sub?.endpoint?.startsWith('https://') || typeof at !== 'number' || at < now - 60_000 || at > now + 2 * DAY) {
      return new Response('bad request', { status: 400, headers: cors })
    }
    const stub = env.TIMER.get(env.TIMER.idFromName(sub.endpoint))
    await stub.fetch('https://timer/set', { method: 'POST', body: JSON.stringify({ sub: { endpoint: sub.endpoint }, at: Math.max(at, now + 1000) }) })
    return new Response('ok', { headers: cors })
  },
}
