// node --test push-worker/test/*.test.mjs (the «Push worker» workflow runs it before deploying)
import assert from 'node:assert/strict'
import { createDecipheriv, createECDH, hkdfSync, randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { kindAt, sendDaily } from '../src/daily.js'

const HOUR = 3600e3
const cronHours = readFileSync(new URL('../wrangler.toml', import.meta.url), 'utf8').match(/"0 ([\d,]+) \* \* \*"/)[1].split(',').map(Number)

test('the cron gives each notification once a day, every day of the year', () => {
  for (let day = Date.UTC(2026, 0, 1); day < Date.UTC(2027, 0, 1); day += 24 * HOUR) {
    const kinds = cronHours.map((h) => kindAt(day + h * HOUR)).filter(Boolean)
    assert.deepEqual(kinds, ['morning', 'reminder', 'night'], new Date(day).toISOString())
  }
})

/** What the phone does with the push (RFC 8291). */
function decrypt(body, phone, auth) {
  const salt = body.subarray(0, 16)
  const server = body.subarray(21, 21 + body[20])
  const sealed = body.subarray(21 + body[20])
  const info = Buffer.concat([Buffer.from('WebPush: info\0'), phone.getPublicKey(), server])
  const secret = Buffer.from(hkdfSync('sha256', phone.computeSecret(server), auth, info, 32))
  const key = Buffer.from(hkdfSync('sha256', secret, salt, 'Content-Encoding: aes128gcm\0', 16))
  const nonce = Buffer.from(hkdfSync('sha256', secret, salt, 'Content-Encoding: nonce\0', 12))
  const aes = createDecipheriv('aes-128-gcm', key, nonce)
  aes.setAuthTag(sealed.subarray(-16))
  const plain = Buffer.concat([aes.update(sealed.subarray(0, -16)), aes.final()])
  assert.equal(plain.at(-1), 2)
  return plain.subarray(0, -1).toString()
}

function setUp(t, status) {
  const phone = createECDH('prime256v1')
  phone.generateKeys()
  const vapid = createECDH('prime256v1')
  vapid.generateKeys()
  const auth = randomBytes(16)
  const sent = []
  t.mock.method(console, 'log', () => {})
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    sent.push({ url, ...init })
    return new Response(null, { status })
  })
  const env = {
    VAPID_PUBLIC_KEY: vapid.getPublicKey('base64url'),
    VAPID_PRIVATE_KEY: vapid.getPrivateKey('base64url'),
    PUSH_SUBSCRIPTION: JSON.stringify({ endpoint: 'https://push.example/abc', keys: { p256dh: phone.getPublicKey('base64url'), auth: auth.toString('base64url') } }),
  }
  return { env, sent, read: (body) => JSON.parse(decrypt(Buffer.from(body), phone, auth)) }
}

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
