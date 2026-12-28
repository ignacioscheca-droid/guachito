import { useState } from 'react'
import { Marks } from '../components/Marks'
import { PauchoFace } from '../components/Paucho'
import { Icon } from '../components/ui'
import { dayNames, dayOfAll, lastDays } from '../game/history'
import { bestStreak, daysTogether, friendship, LEVELS } from '../game/friendship'
import { keptDays, streakNow, useGame } from '../game/store'
import type { DuoView } from '../game/duoHub'
import { DuoSection } from './Duo'
import { DayLetters, HistorySheet } from './Historial'

/** Paucho's page (Finch's bird profile): your friendship, your streak, your habits' history, your friends. */
export function PauchoTab({ onReheat }: { onReheat: (d: DuoView) => void }) {
  const s = useGame((g) => g)
  const days = daysTogether(s.completions)
  const f = friendship(days)
  const now = streakNow(s)
  const best = Math.max(now, bestStreak(keptDays(s)))
  const [history, setHistory] = useState(false)
  const week = lastDays(s)

  return (
    <div className="prof">
      <section className="prof__card">
        <div className="prof__head">
          <PauchoFace outfit={s.outfit} className="prof__face" />
          <div>
            <h1>{s.name}</h1>
            <p>
              {days} {days === 1 ? 'día' : 'días'} juntos
            </p>
          </div>
        </div>
        <dl className="prof__facts">
          <dt>Amistad</dt>
          <dd>
            {f.level.name}
            <span className="prof__hearts" aria-label={`Nivel ${f.index + 1} de ${LEVELS.length}`}>
              {LEVELS.map((l, i) => (
                <i key={l.name} className={i <= f.index ? 'on' : ''}>
                  ♥
                </i>
              ))}
            </span>
          </dd>
        </dl>
        {f.next && (
          <p className="prof__next">
            {f.toNext === 1 ? 'Falta 1 día' : `Faltan ${f.toNext} días`} con algún hábito para ser <b>{f.next.name.toLowerCase()}</b>.
          </p>
        )}
      </section>

      <section className="prof__streak">
        <span className="prof__sun">🔥</span>
        <div>
          <strong>
            {now} {now === 1 ? 'día' : 'días'} de racha
          </strong>
          <small>
            {best > now ? `Tu mejor racha: ${best} días` : now > 1 ? '¡Tu mejor racha!' : 'Volvé mañana para sumar otro día'}
            {s.streakGoal ? ` · Tu meta: ${s.streakGoal}` : ''}
          </small>
        </div>
      </section>

      {s.habits.length > 0 && (
        <button className="prof__block prof__habits" onClick={() => setHistory(true)}>
          <span className="prof__habits-head">
            <strong>Tus hábitos</strong>
            <small>
              Ver historial
              <Icon name="right" size={16} />
            </small>
          </span>
          <DayLetters days={week} />
          <Marks marks={week.map((d) => dayOfAll(s, d))} days={dayNames(week)} />
        </button>
      )}

      <DuoSection onReheat={onReheat} />

      {history && <HistorySheet onClose={() => setHistory(false)} />}
    </div>
  )
}
