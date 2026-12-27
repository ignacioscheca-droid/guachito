// node --test push-worker/test/*.test.mjs (the «Push worker» workflow runs it before deploying)
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { kindAt, sendDaily } from '../src/daily.js'
import { setUp } from './helpers.mjs'

const HOUR = 3600e3
const cronHours = readFileSync(new URL('../wrangler.toml', import.meta.url), 'utf8').match(/"0 ([\d,]+) \* \* \*"/)[1].split(',').map(Number)

test('the cron gives each notification once a day, every day of the year', () => {
  for (let day = Date.UTC(2026, 0, 1); day < Date.UTC(2027, 0, 1); day += 24 * HOUR) {
    const kinds = cronHours.map((h) => kindAt(day + h * HOUR)).filter(Boolean)
    assert.deepEqual(kinds, ['morning', 'reminder', 'night'], new Date(day).toISOString())
  }
})

test('9:00 in Madrid sends a buen día the phone can read', async (t) => {
  const { env, sent, read } = setUp(t, 201)
  await sendDaily(Date.UTC(2026, 11, 24, 8), env)
  assert.equal(sent.length, 1)
  assert.equal(sent[0].url, 'https://push.example/abc')
  assert.equal(sent[0].headers.TTL, String(3 * 3600))
  assert.equal(read(sent[0].body).kind, 'morning')
})

test('an hour that is not a slot sends nothing', async (t) => {
  const { env, sent } = setUp(t, 201)
  await sendDaily(Date.UTC(2026, 11, 24, 7), env)
  assert.equal(sent.length, 0)
})

test('a dropped subscription fails the run instead of passing unseen', async (t) => {
  const { env } = setUp(t, 410)
  await assert.rejects(sendDaily(Date.UTC(2026, 11, 24, 8), env), /410/)
})
