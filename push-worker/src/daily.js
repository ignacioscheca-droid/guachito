// Gauchito's daily notifications, Madrid time: buen día 9:00, reminder 16:00, buenas noches
// 21:00. The cron in wrangler.toml fires at every UTC hour that can be one of those (summer
// and winter time); the ones that don't land on a Madrid slot do nothing.
// The push only says which one it is: the phone writes the text (app/public/sw.js).
import { sendPush } from './webpush.js'

/** Madrid hour -> notification. */
const SLOTS = { 9: 'morning', 16: 'reminder', 21: 'night' }
/** Used by the phone only if it has no snapshot of the app yet. */
const FALLBACK = {
  morning: { title: 'Gauchito ☀️', body: '¡Arriba, que hoy va a ser un gran día!' },
  reminder: { title: 'Gauchito 🧉', body: '¿Cómo vienen los hábitos de hoy? Gauchito ya ensilló el caballo.' },
  night: { title: 'Gauchito 🌙', body: '¡Qué sueño! Fue un día duro, ¿vamos a descansar?' },
}
/** How long the push service keeps trying if the phone is offline (a 9:00 "buen día" at noon is no use). */
const TTL_HOURS = { morning: 3, reminder: 4, night: 2 }

/** The notification for a time (ms), or undefined if that hour has none in Madrid. */
export function kindAt(time) {
  const hour = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: 'numeric', hourCycle: 'h23' }).format(new Date(time))
  return SLOTS[Number(hour)]
}

export async function sendDaily(time, env) {
  const kind = kindAt(time)
  if (!kind) return
  if (!env.PUSH_SUBSCRIPTION) throw new Error('Missing the PUSH_SUBSCRIPTION secret')
  const status = await sendPush(JSON.parse(env.PUSH_SUBSCRIPTION), env, {
    payload: JSON.stringify({ kind, ...FALLBACK[kind] }),
    ttl: TTL_HOURS[kind] * 3600,
  })
  // 404/410: the phone dropped the subscription; turn notifications on again in the app.
  // Throwing marks the cron run as failed in Cloudflare's dashboard.
  if (status >= 300) throw new Error(`The ${kind} notification failed: ${status}`)
}
