import assert from 'node:assert/strict'
import { createDecipheriv, createECDH, hkdfSync, randomBytes } from 'node:crypto'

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

export function setUp(t, status) {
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

