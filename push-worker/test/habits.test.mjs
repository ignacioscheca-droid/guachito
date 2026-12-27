import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'
import { Habits, nextWarning, readClock } from '../src/habits.js'
import worker from '../src/index.js'
import { setUp } from './helpers.mjs'

const MADRID = 'Europe/Madrid'
const at = (iso) => Date.parse(iso)
const gym = { id: 'ejercicio', days: [2, 4], at: [18 * 60 + 30], lead: 0 }

test('the next warning falls on its days, at the hour of the phone', () => {
  // Monday 2026-12-28 → Tuesday 18:30 in Madrid
  const a = nextWarning({ tz: MADRID, items: [gym] }, at('2026-12-28T12:00:00+01:00'))
  assert.equal(a.time, at('2026-12-29T18:30:00+01:00'))
  // that one gone, Thursday's; and after it, next week's
  const b = nextWarning({ tz: MADRID, items: [gym] }, a.time)
  assert.equal(b.time, at('2026-12-31T18:30:00+01:00'))
  assert.equal(nextWarning({ tz: MADRID, items: [gym] }, b.time).time, at('2027-01-05T18:30:00+01:00'))
  assert.equal(nextWarning({ tz: 'America/Argentina/Buenos_Aires', items: [gym] }, at('2026-12-28T12:00:00Z')).time, at('2026-12-29T18:30:00-03:00'))
  assert.equal(nextWarning({ tz: MADRID, items: [] }, 0), null)
})

test('one habit on one day only comes back a week later', () => {
  const it = { id: 'x', days: [0], at: [600], lead: 0 }
  const a = nextWarning({ tz: MADRID, items: [it] }, at('2026-12-27T10:00:00+01:00'))
  assert.equal(a.time, at('2027-01-03T10:00:00+01:00'))
})

test('it keeps the hour when the clocks change, and warns before midnight for what starts just after', () => {
  const every = [0, 1, 2, 3, 4, 5, 6]
  for (const [day, off] of [['2026-03-28', '+01:00'], ['2026-03-29', '+02:00'], ['2026-10-24', '+02:00'], ['2026-10-25', '+01:00']])
    assert.equal(nextWarning({ tz: MADRID, items: [{ id: 'x', days: every, at: [540], lead: 0 }] }, at(`${day}T04:00:00${off}`)).time, at(`${day}T09:00:00${off}`), day)
  const late = nextWarning({ tz: MADRID, items: [{ id: 'x', days: [2], at: [10], lead: 30 }] }, at('2026-12-28T12:00:00+01:00'))
  assert.equal(late.time, at('2026-12-28T23:40:00+01:00'))
})

test('habits due at the same minute go together', () => {
  const items = [{ id: 'a', days: [1], at: [540], lead: 0 }, { id: 'b', days: [1], at: [570], lead: 30 }, { id: 'c', days: [1], at: [600], lead: 0 }]
  assert.deepEqual(nextWarning({ tz: MADRID, items }, at('2026-12-28T00:00:00+01:00')).items.map((i) => i.id), ['a', 'b'])
})

function phone(env) {
  const kept = new Map()
  let alarm = null
  const storage = {
    get: async (k) => kept.get(k),
    put: async (k, v) => void kept.set(k, structuredClone(v)),
    delete: async (k) => kept.delete(k),
    deleteAll: async () => kept.clear(),
    setAlarm: async (t) => void (alarm = t),
    deleteAlarm: async () => void (alarm = null),
  }
  return { object: new Habits({ storage }, env), alarm: () => alarm, kept }
}
const post = (object, body) => object.fetch(new Request('https://habits/set', { method: 'POST', body: JSON.stringify(readClock(body)) }))

test('the alarm sends what the phone needs to write it, and sets the next one', async (t) => {
  const { env, sent, read } = setUp(t, 201)
  t.mock.timers.enable({ apis: ['Date'], now: at('2026-12-29T12:00:00+01:00') })
  const p = phone(env)
  const sub = JSON.parse(env.PUSH_SUBSCRIPTION)
  await post(p.object, { sub, tz: MADRID, items: [gym] })
  assert.equal(p.alarm(), at('2026-12-29T18:30:00+01:00'))
  t.mock.timers.setTime(p.alarm() + 200)
  await p.object.alarm()
  assert.deepEqual(read(sent[0].body), { kind: 'habit', items: [{ id: 'ejercicio', at: '18:30', lead: 0 }] })
  assert.equal(p.alarm(), at('2026-12-31T18:30:00+01:00'))
  // already done on Thursday: nothing is sent, and next week's is set
  await post(p.object, { sub, tz: MADRID, items: [gym], off: { day: '2026-12-31', ids: ['ejercicio'] } })
  t.mock.timers.setTime(p.alarm())
  await p.object.alarm()
  assert.equal(sent.length, 1)
  assert.equal(p.alarm(), at('2027-01-05T18:30:00+01:00'))
  // all turned off
  await post(p.object, { sub, tz: MADRID, items: [] })
  assert.equal(p.alarm(), null)
  assert.equal(p.kept.size, 0)
})

test('a phone that dropped its subscription is forgotten', async (t) => {
  const { env } = setUp(t, 410)
  t.mock.timers.enable({ apis: ['Date'], now: at('2026-12-29T12:00:00+01:00') })
  const p = phone(env)
  await post(p.object, { sub: JSON.parse(env.PUSH_SUBSCRIPTION), tz: MADRID, items: [gym] })
  t.mock.timers.setTime(p.alarm())
  await p.object.alarm()
  assert.equal(p.alarm(), null)
  assert.equal(p.kept.size, 0)
})

test('/habits refuses what it does not understand', async (t) => {
  const { env } = setUp(t, 201)
  const seen = []
  env.HABITS = { idFromName: (n) => n, get: () => ({ fetch: async (_, o) => seen.push(JSON.parse(o.body)) }) }
  const sub = JSON.parse(env.PUSH_SUBSCRIPTION)
  const send = async (body) => (await worker.fetch(new Request('https://w/habits', { method: 'POST', body: JSON.stringify(body) }), env)).status
  assert.equal(await send({ sub, tz: MADRID, items: [gym] }), 200)
  assert.equal(await send({ sub, tz: 'Luna/Mar', items: [gym] }), 400)
  assert.equal(await send({ sub: { endpoint: 'http://x' }, tz: MADRID, items: [gym] }), 400)
  assert.equal(await send({ sub, tz: MADRID, items: [{ ...gym, at: [9999] }] }), 400)
  assert.equal(await send(null), 400)
  assert.equal(seen.length, 1)
})

test('the phone writes the text: its name, its hour, and nothing to do if it is done', () => {
  const self = { addEventListener() {} }
  vm.runInNewContext(readFileSync(new URL('../../app/public/sw.js', import.meta.url), 'utf8'), { self, Date, console })
  const s = { name: 'Paucho', playerName: 'Lu', completions: {}, skips: {}, all: [{ id: 'ejercicio', name: 'Hacer ejercicio', emoji: '🏋️', amount: '10 minutos' }, { id: 'leer', name: 'Leer', emoji: '📚', amount: '' }] }
  const now = new Date(2026, 11, 29, 18, 30)
  const one = [{ id: 'ejercicio', at: '18:30', lead: 0 }]
  assert.equal(self.composeHabits(one, s, now).title, '🏋️ Hacer ejercicio')
  for (let d = 0; d < 3; d++) assert.match(self.composeHabits([{ ...one[0], lead: 10 }], s, new Date(2026, 11, 29 + d, 18, 20)).body, /18:30/)
  assert.match(self.composeHabits([...one, { id: 'leer', at: '18:30', lead: 0 }], s, now).body, /Hacer ejercicio y 📚 Leer/)
  assert.match(self.composeHabits(one, { ...s, completions: { '2026-12-29': ['ejercicio'] } }, now).body, /ya está/)
  assert.ok(self.composeHabits(one, null, now).body)
})
