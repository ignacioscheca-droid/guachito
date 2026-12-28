import { WORK_MS } from './journey'
import { scheduleDonePush } from './push'
import { haptic, sfx } from './sound'
import { actions, getState } from './store'

/** Paucho sets off on the next job, and the phone gets a notification when he's done. */
export function setOff() {
  actions.startWork()
  const g = getState()
  if (g.work.startedAt != null) scheduleDonePush(g.pushSubscription, g.work.startedAt + WORK_MS)
  sfx('start')
  haptic('heavy')
}
