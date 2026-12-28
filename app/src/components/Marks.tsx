import { MARK_LABEL, type Mark } from '../game/review'

/** A row of days: a check, half a check, 💤, an empty ring, or a dot when it isn't its day. */
export function Marks({ marks, days }: { marks: (Mark | 'today')[]; /** What each day is called, for screen readers. */ days: string[] }) {
  return (
    <span className="wmarks">
      {marks.map((m, i) => (
        <i key={i} className={`wmark wmark--${m}`} role="img" aria-label={`${days[i]}: ${m === 'today' ? 'hoy, todavía podés' : MARK_LABEL[m]}`}>
          {m === 'done' ? (
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M5.5 12.5l4.2 4.2L18.5 7.5" />
            </svg>
          ) : m === 'skip' ? (
            '💤'
          ) : null}
        </i>
      ))}
    </span>
  )
}
