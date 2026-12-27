import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { art, type HabitDef } from '../game/content'
import type { TabId } from '../game/store'

export function Button({
  variant = 'primary',
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'light' | 'ghost' | 'gold' }) {
  return <button className={`btn btn--${variant} ${className}`} {...rest} />
}

export function CoinPill({ coins, bump }: { coins: number; bump?: boolean }) {
  return (
    <div className={`coins${bump ? ' coins--bump' : ''}`}>
      <img src={art('ui_herradura')} alt="Herraduras" />
      <span>{coins}</span>
    </div>
  )
}

export function Check({ on }: { on: boolean }) {
  return (
    <span className={`check${on ? ' check--on' : ''}`} aria-hidden>
      <svg viewBox="0 0 24 24">
        <path d="M6 12.5l4 4 8-9" />
      </svg>
    </span>
  )
}

/**
 * Royal Match's bar: icons only; the chosen tab is wider and lit, its icon raised over its
 * name. Inicio sits in the middle; the rest open as the game goes on. Mapa holds Áreas and
 * Aventuras (mockups M1–M2), which made room for Encargos next to Inicio.
 */
const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: 'mapa', label: 'Mapa', icon: 'nav_aventura' },
  // stand-in until the tab's own icon arrives: the libreta from Paucho's room
  { id: 'encargos', label: 'Encargos', icon: 'room_top_libreta' },
  { id: 'inicio', label: 'Inicio', icon: 'habit_mate' },
  { id: 'paucho', label: 'Paucho', icon: 'g_avatar' },
  { id: 'casita', label: 'Casita', icon: 'nav_inicio' },
]

export function BottomNav({
  tab,
  open,
  name,
  face,
  badges,
  onTab,
  onLocked,
}: {
  tab: TabId
  open: TabId[]
  /** Paucho's tab is labelled with his name, and shows his (dressed) face. */
  name: string
  face: ReactNode
  /** A red dot, or a number (Encargos: how many to cobrar). */
  badges?: Partial<Record<TabId, boolean | number>>
  onTab: (t: TabId) => void
  onLocked: (t: TabId) => void
}) {
  return (
    <nav className="nav nav5">
      {TABS.map((t) => {
        const unlocked = open.includes(t.id)
        return (
          <button
            key={t.id}
            className={`nav__tab${tab === t.id ? ' nav__tab--on' : ''}${unlocked ? '' : ' nav5__locked'}`}
            onClick={() => (unlocked ? onTab(t.id) : onLocked(t.id))}
            aria-label={unlocked ? undefined : 'Se desbloquea más adelante'}
          >
            <span className="nav__icon">
              {t.id === 'paucho' && unlocked ? face : <img src={art(t.icon)} alt="" />}
              {typeof badges?.[t.id] === 'number' && badges[t.id] ? (
                // keyed by the number: it pops each time one more is cumplido
                <i key={String(badges[t.id])} className="nav__badge nav__badge--count">
                  {badges[t.id]}
                </i>
              ) : (
                badges?.[t.id] === true && <i className="nav__badge" />
              )}
            </span>
            {tab === t.id && <b className="nav5__label">{t.id === 'paucho' ? name : t.label}</b>}
          </button>
        )
      })}
    </nav>
  )
}

/** A sheet that comes up from the bottom over a dimmed screen: editing, lists, choices. `head` stands in for the title. */
export function Sheet({ title, head, onClose, children }: { title: string; head?: ReactNode; onClose: () => void; children: ReactNode }) {
  return (
    <div className="bsheet-back" onClick={onClose}>
      <div className="bsheet" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <i className="bsheet__grip" aria-hidden />
        {head ?? <h2 className="bsheet__title">{title}</h2>}
        {children}
      </div>
    </div>
  )
}

/** One choice out of a few, side by side. */
export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="seg" role="radiogroup">
      {options.map(([v, label]) => (
        <button key={v} className={v === value ? 'on' : ''} role="radio" aria-checked={v === value} onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  )
}

/** On or off. */
export function Switch({ on, label, onChange }: { on: boolean; label: string; onChange: (on: boolean) => void }) {
  return (
    <button className="switch" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}>
      <span className={`toggle${on ? ' toggle--on' : ''}`}>
        <i />
      </span>
    </button>
  )
}

/** The system's line icons. */
const PATHS = { pencil: 'M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM13.5 7l3.5 3.5', down: 'M6 9.5l6 6 6-6', right: 'M9 5.5l6.5 6.5L9 18.5', back: 'M15 5l-7 7 7 7', close: 'M7 7l10 10M17 7L7 17', check: 'M5.5 12.5l4.2 4.2L18.5 7.5' }
export function Icon({ name, size = 20 }: { name: keyof typeof PATHS; size?: number }) {
  return (
    <svg className="line-icon" viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  )
}

/** A field that opens a choice in a sheet. */
export function SelectField({ value, label, icon = 'down', onClick }: { value: string; label: string; icon?: 'down' | 'right'; onClick: () => void }) {
  return (
    <button className="selectfield" aria-label={`${label}: ${value}`} onClick={onClick}>
      {value}
      <Icon name={icon} />
    </button>
  )
}

/** One of a list of choices in a sheet. */
export function ChoiceRow({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button className={`choice${on ? ' choice--on' : ''}`} role="radio" aria-checked={on} onClick={onClick}>
      {children}
      {on && <Icon name="check" />}
    </button>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`card ${className}`}>{children}</div>
}

/** A habit's icon: the artist's art for catalog habits, an emoji for the player's own. */
export function HabitIcon({ habit, className = '' }: { habit: HabitDef; className?: string }) {
  if (habit.icon) return <img className={`habit-icon ${className}`} src={art(habit.icon)} alt="" />
  return (
    <span className={`habit-icon habit-icon--emoji ${className}`} aria-hidden>
      {habit.emoji ?? '⭐'}
    </span>
  )
}
