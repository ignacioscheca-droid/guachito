// Web Push from a Worker: a VAPID-signed POST to the subscription's endpoint, empty or with
// a payload encrypted for that phone (RFC 8291, aes128gcm).

const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const unb64url = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0))
const text = (s) => new TextEncoder().encode(s)
const join = (...parts) => new Uint8Array(parts.flatMap((p) => [...new Uint8Array(p)]))

async function vapidJwt(audience, env) {
  const pub = unb64url(env.VAPID_PUBLIC_KEY)
  const key = await crypto.subtle.importKey(
    'jwk',
    { kty: 'EC', crv: 'P-256', d: env.VAPID_PRIVATE_KEY, x: b64url(pub.slice(1, 33)), y: b64url(pub.slice(33, 65)), ext: true },
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign'],
  )
  const head = b64url(text(JSON.stringify({ typ: 'JWT', alg: 'ES256' })))
  const claims = b64url(text(JSON.stringify({ aud: audience, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'mailto:guachito@users.noreply.github.com' })))
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, text(`${head}.${claims}`))
  return `${head}.${claims}.${b64url(sig)}`
}

async function hkdf(salt, secret, info, length) {
  const key = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits'])
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, length * 8))
}

/** Encrypts `payload` (a short string: one record) with the phone's keys. */
export async function encrypt(payload, keys) {
  const phonePublic = unb64url(keys.p256dh)
  const ours = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'])
  const ourPublic = new Uint8Array(await crypto.subtle.exportKey('raw', ours.publicKey))
  const phoneKey = await crypto.subtle.importKey('raw', phonePublic, { name: 'ECDH', namedCurve: 'P-256' }, false, [])
  const shared = await crypto.subtle.deriveBits({ name: 'ECDH', public: phoneKey }, ours.privateKey, 256)

  const salt = crypto.getRandomValues(new Uint8Array(16))
  const secret = await hkdf(unb64url(keys.auth), shared, join(text('WebPush: info\0'), phonePublic, ourPublic), 32)
  const contentKey = await hkdf(salt, secret, text('Content-Encoding: aes128gcm\0'), 16)
  const nonce = await hkdf(salt, secret, text('Content-Encoding: nonce\0'), 12)

  const aes = await crypto.subtle.importKey('raw', contentKey, 'AES-GCM', false, ['encrypt'])
  // 2 marks the last record
  const sealed = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aes, join(text(payload), [2]))
  // header: salt, record size (4096), length of our public key, our public key
  return join(salt, [0, 0, 16, 0], [ourPublic.length], ourPublic, sealed)
}

/** Sends a push; without `payload` it is empty. Returns the push service's status. */
export async function sendPush(sub, env, { payload, ttl = 6 * 3600 } = {}) {
  const jwt = await vapidJwt(new URL(sub.endpoint).origin, env)
  const headers = { TTL: String(ttl), Urgency: 'high', Authorization: `vapid t=${jwt}, k=${env.VAPID_PUBLIC_KEY}` }
  let body
  if (payload) {
    body = await encrypt(payload, sub.keys)
    headers['Content-Encoding'] = 'aes128gcm'
    headers['Content-Type'] = 'application/octet-stream'
  }
  const res = await fetch(sub.endpoint, { method: 'POST', headers, body })
  console.log('push', res.status, await res.text())
  return res.status
}
