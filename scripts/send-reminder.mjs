// Sends one of Gauchito's daily notifications now, to test them by hand
// (.github/workflows/reminder.yml). The scheduled ones come from push-worker/src/daily.js.
// Secrets (env):
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY  - the app's push keys
//   PUSH_SUBSCRIPTION                    - JSON copied from the app (Ajustes > Notificaciones)
// KIND is which one: morning, reminder or night.
// The push only says which one it is: the phone writes the text (app/public/sw.js).
import webpush from 'web-push'

const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, PUSH_SUBSCRIPTION, KIND: kind = 'reminder' } = process.env

/** Used by the phone only if it has no snapshot of the app yet. */
const FALLBACK = {
  morning: { title: 'Gauchito ☀️', body: '¡Arriba, que hoy va a ser un gran día!' },
  reminder: { title: 'Gauchito 🧉', body: '¿Cómo vienen los hábitos de hoy? Gauchito ya ensilló el caballo.' },
  night: { title: 'Gauchito 🌙', body: '¡Qué sueño! Fue un día duro, ¿vamos a descansar?' },
}
/** How long the push service keeps trying if the phone is offline (a 9:00 "buen día" at noon is no use). */
const TTL_HOURS = { morning: 3, reminder: 4, night: 2 }

if (!FALLBACK[kind]) {
  console.error(`Unknown notification kind: ${kind}`)
  process.exit(1)
}
if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY || !PUSH_SUBSCRIPTION) {
  console.error('Missing VAPID keys or PUSH_SUBSCRIPTION secret.')
  process.exit(1)
}

webpush.setVapidDetails('mailto:guachito@users.noreply.github.com', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY)
try {
  const payload = JSON.stringify({ kind, ...FALLBACK[kind] })
  const res = await webpush.sendNotification(JSON.parse(PUSH_SUBSCRIPTION), payload, { TTL: TTL_HOURS[kind] * 3600 })
  console.log(`Sent the ${kind} notification, status`, res.statusCode)
} catch (err) {
  // 404/410: the phone dropped the subscription; turn notifications on again in the app.
  console.error('Push failed:', err.statusCode, err.body)
  process.exit(1)
}
