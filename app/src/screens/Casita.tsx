import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { PauchoFace } from '../components/Paucho'
import { RoomScene, type PauchoRoomPose } from '../components/RoomScene'
import { Button, CoinPill } from '../components/ui'
import { art } from '../game/content'
import { daysTogether } from '../game/friendship'
import {
  FIRST_BED,
  friendDays,
  optionArt,
  priceOf,
  roomOption,
  ROOM_SLOTS,
  ROOM_TABS,
  type RoomOption,
  type RoomTab,
} from '../game/room'
import { CLOTHES, SLOTS, type Clothes } from '../game/shop'
import { feel, sfx } from '../game/sound'
import { say as voiceSay } from '../game/voice'
import { actions, roomLock, TERMO_PRICE, TERMOS_MAX, useGame, type GameState } from '../game/store'

type Tab = RoomTab | 'paucho'

function ClothesIcon({ c }: { c: Clothes }) {
  return c.swatch ? (
    <span className="scarf-icon">
      <img src={art('wear_' + c.id.replace('-', '_') + '_idle')} alt="" />
    </span>
  ) : (
    <img src={art('casita/' + c.id)} alt="" />
  )
}

/** What Paucho says from the room: a bubble over his head. `then` is what he says once this one is done. */
type Say = {
  text: string
  pose?: PauchoRoomPose
  ttl?: number
  action?: { label: string; onClick: () => void }
  then?: Say | null
}

/** Not enough herraduras: how many are missing, and where they come from. */
const missing = (n: number) =>
  `¡Te ${n === 1 ? 'falta 1 herradura' : `faltan ${n} herraduras`}! Seguí completando hábitos para conseguirlas.`

/** Why a locked thing isn't his yet, and how far away it is. */
function lockSay(s: GameState, o: RoomOption, why: 'premium' | 'friend' | 'dog'): string {
  if (why === 'premium') return 'Esa es de Gauchito Premium: cuando te suscribas, la comprás con tus herraduras.'
  if (why === 'dog') return 'Primero tiene que llegar el perro, y ahí le armamos su rincón.'
  if (o.source.kind !== 'friend') return ''
  const left = friendDays(o.source.level) - daysTogether(s.completions)
  return `Te lo doy cuando seamos ${o.source.level}, en ${left === 1 ? 'un día' : `${left} días`} de venir a verme. ¡Vos seguí así!`
}

/** The cheapest thing he could still buy, wherever it is: a room option or clothes. */
type Want = { name: string; price: number; tab: Tab; id: string }
function cheapestWant(s: GameState): Want | null {
  const room: Want[] = ROOM_SLOTS.flatMap((sl) => sl.options)
    .filter((o) => !s.room.includes(o.id) && !roomLock(s, o) && priceOf(o) > 0)
    .map((o) => ({ name: o.name, price: priceOf(o), tab: ROOM_SLOTS.find((x) => x.id === o.slot)!.tab, id: o.id }))
  const clothes: Want[] = CLOTHES.filter((c) => !s.clothes.includes(c.id)).map((c) => ({
    name: c.name,
    price: c.price,
    tab: 'paucho',
    id: c.id,
  }))
  return [...room, ...clothes].sort((x, y) => x.price - y.price)[0] ?? null
}

/** What a room card says at its foot. */
function RoomPrice({ s, o }: { s: GameState; o: RoomOption }) {
  if (
    s.placed[o.slot] === o.id &&
    ((!s.placed.cama && ['manta', 'almohada', 'ropa'].includes(o.slot)) ||
      (!s.placed.mesa && ['mate', 'termo', 'mesa_top'].includes(o.slot)))
  )
    return <>Guardado</>
  if (s.placed[o.slot] === o.id)
    return (
      <>
        <img src={art('ui_puesto')} alt="" />
        En uso
      </>
    )
  if (s.room.includes(o.id)) return <>Poner</>
  const lock = roomLock(s, o)
  if (lock === 'friend' && o.source.kind === 'friend')
    return (
      <>
        <img src={art('ui_amistad')} alt="" />
        en {friendDays(o.source.level) - daysTogether(s.completions)}{' '}
        {friendDays(o.source.level) - daysTogether(s.completions) === 1 ? 'día' : 'días'}
      </>
    )
  if (lock === 'dog') return <>Con el perro</>
  if (priceOf(o) === 0) return <>¡Es tuyo!</>
  return (
    <>
      <img src={art('ui_herradura')} alt="" />
      {priceOf(o)}
    </>
  )
}

/**
 * Paucho's room, with its shop below (the owner's call: one screen). The room has 19
 * places with three options each; what you buy goes straight to its place, and tapping a
 * thing in the room opens its place in the shop. Everything he has to say, he says from the
 * room in a bubble over his head: the ask the first time, the thanks for the bed, what a
 * locked thing waits for, how many herraduras you're short. With none, the shop leads to the
 * cheapest thing and he tells you how to earn them.
 */
export function Casita() {
  const s = useGame((g) => g)
  const [tab, setTab] = useState<Tab>('cama')
  const [clothesSlot, setClothesSlot] = useState('cuello')
  const [fresh, setFresh] = useState<string | null>(null)
  const [cheer, setCheer] = useState(0)
  const [pose, setPose] = useState<PauchoRoomPose>('parado')
  const [active, setActive] = useState('cama')
  const [flash, setFlash] = useState<string | null>(null)
  const screen = useRef<HTMLDivElement>(null)
  const cards = useRef<HTMLDivElement>(null)
  const bedCard = useRef<HTMLButtonElement>(null)
  const [spot, setSpot] = useState<DOMRect | null>(null)
  const tutorial = !s.room.includes(FIRST_BED)
  const you = s.playerName ? `, ${s.playerName}` : ''
  // the first visit opens with his ask (the shop waits); then he points at the bed
  const [asked, setAsked] = useState(false)
  const [say, setSay] = useState<Say | null>(null)
  const want = cheapestWant(s)
  const broke = !tutorial && !!want && s.coins < want.price
  const nudged = useRef(false)

  const speak = (next: Say | null) => setSay(next)
  const nudge = (w: Want): Say => ({ text: missing(w.price - s.coins), pose: 'senala', ttl: 10_000 })

  // a bubble with a time to live goes away by itself (and gives way to its `then`)
  useEffect(() => {
    if (!say?.ttl) return
    const t = window.setTimeout(() => setSay(say.then ?? null), say.ttl)
    return () => clearTimeout(t)
  }, [say])

  // the first visit: everything waits for the bed
  useLayoutEffect(() => {
    if (!tutorial || !asked) return setSpot(null)
    const place = () => {
      const a = bedCard.current?.getBoundingClientRect()
      const b = screen.current?.getBoundingClientRect()
      if (a && b) setSpot(new DOMRect(a.left - b.left, a.top - b.top, a.width, a.height))
    }
    place()
    const t = window.setTimeout(place, 300)
    window.addEventListener('resize', place)
    return () => {
      clearTimeout(t)
      window.removeEventListener('resize', place)
    }
  }, [tutorial, asked, tab])

  // with nothing he can pay for, the shop opens where the cheapest thing is, and he says so
  useEffect(() => {
    if (!broke || !want || nudged.current || say) return
    nudged.current = true
    if (want.tab !== 'paucho') setActive(roomOption(want.id)?.slot ?? 'cama')
    setTab(want.tab)
    if (want.tab === 'paucho') setClothesSlot(CLOTHES.find((c) => c.id === want.id)?.slot ?? 'cuello')
    setSay(nudge(want))
    window.setTimeout(() => {
      const el = cards.current?.querySelector<HTMLElement>(`[data-want="${want.id}"]`)
      if (el && cards.current)
        cards.current.scrollTo({
          left: el.getBoundingClientRect().left - cards.current.getBoundingClientRect().left + cards.current.scrollLeft - 16,
          behavior: 'smooth',
        })
    }, 60)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [broke, want?.id, say])

  const celebrate = () => {
    setCheer((c) => c + 1)
    setPose('festeja')
    window.setTimeout(() => setPose('parado'), 2200)
  }

  const short = (price: number): Say => ({ text: missing(price - s.coins), pose: 'senala', ttl: 9000 })

  const pickRoom = (o: RoomOption, confirmed = false) => {
    speak(null)
    const parent = ['mate', 'termo', 'mesa_top'].includes(o.slot)
      ? 'mesa'
      : ['manta', 'ropa', 'almohada'].includes(o.slot)
        ? 'cama'
        : null
    if (parent && !s.placed[parent] && s.placed[o.slot] !== o.id) {
      openSlot(parent)
      return speak({ text: parent === 'mesa' ? '¡Primero pongamos una mesa!' : '¡Primero pongamos la cama!', ttl: 4500 })
    }
    if (s.placed[o.slot] === o.id) {
      if (o.slot === 'cama' || o.slot === 'mesa') {
        speak({
          text:
            o.slot === 'cama'
              ? 'Te guardo los textiles hasta que vuelvas a poner la cama.'
              : 'Te guardo lo que estaba encima hasta que vuelvas a poner la mesa.',
          ttl: 4000,
        })
      }
      sfx('unplace')
      return actions.placeRoom(o.slot, null)
    }
    if (s.room.includes(o.id)) {
      sfx('place')
      return actions.placeRoom(o.slot, o.id)
    }
    const why = roomLock(s, o)
    if (why) {
      feel('locked', 'warning')
      return speak({ text: lockSay(s, o, why), pose: 'senala', ttl: 8000 })
    }
    if (s.coins < priceOf(o)) {
      feel('locked', 'warning')
      return speak(short(priceOf(o)))
    }
    if (!confirmed && priceOf(o) && !tutorial) {
      return speak({
        text: '¿Compramos «' + o.name + '» por ' + priceOf(o) + ' herraduras?',
        action: { label: 'Comprar', onClick: () => pickRoom(o, true) },
      })
    }
    if (!actions.buyRoom(o.id)) return
    feel('buy', 'success')
    sfx('place', 0, 250)
    setFresh(o.id)
    celebrate()
    if (o.id === FIRST_BED) {
      sfx('unlock', 0, 300)
      return speak({ text: `¡Gracias${you}! Esta noche duermo como un rey.`, ttl: 7000 })
    }
    speak({ text: voiceSay('casita'), ttl: 3200 })
  }
  // a termo keeps a missed day in the streak; he holds up to TERMOS_MAX
  const buyTermo = () => {
    if (s.termos >= TERMOS_MAX) {
      feel('locked', 'warning')
      return speak({
        text: `Ya tengo ${TERMOS_MAX} termos llenos${you}: con eso cubrimos ${TERMOS_MAX} días. ¡Más no me entran en la alforja!`,
        ttl: 6000,
      })
    }
    if (s.coins < TERMO_PRICE) {
      feel('locked', 'warning')
      return speak(short(TERMO_PRICE))
    }
    if (!actions.buyTermo()) return
    feel('buy', 'success')
    celebrate()
    speak({ text: `¡Termo lleno${you}! Si un día no podés venir, con esto no se nos enfría el mate.`, ttl: 5000 })
  }
  const buyClothes = (c: Clothes) => {
    if (!actions.buyClothes(c.id)) return
    feel('buy', 'success')
    celebrate()
    speak({ text: voiceSay('ropa'), ttl: 3200 })
  }

  // a thing tapped in the room: its place opens in the shop
  const openSlot = (slotId: string) => {
    if (tutorial) return
    setSay(null)
    const sl = ROOM_SLOTS.find((x) => x.id === slotId)
    if (!sl) return
    setTab(sl.tab)
    setActive(slotId)
    setFlash(slotId)
    window.setTimeout(() => {
      const el = cards.current?.querySelector<HTMLElement>(`[data-slot="${slotId}"]`)
      if (el && cards.current)
        cards.current.scrollTo({
          left: el.getBoundingClientRect().left - cards.current.getBoundingClientRect().left + cards.current.scrollLeft - 16,
          behavior: 'smooth',
        })
    }, 30)
    window.setTimeout(() => setFlash(null), 1400)
  }

  useEffect(() => {
    const selected = screen.current?.querySelector<HTMLElement>('.shopstrip__tabs .on')
    if (selected) selected.parentElement?.scrollTo({ left: selected.offsetLeft - 16, behavior: 'smooth' })
  }, [tab, clothesSlot])

  const slots = ROOM_SLOTS.filter((sl) => sl.tab === tab && (!sl.needsDog || s.dog.arrived))

  // Keep the two carousels in sync without scrolling the page.
  const followCards = () => {
    const row = cards.current
    if (!row || tab === 'paucho') return
    const edge = row.getBoundingClientRect().left + row.clientWidth / 3
    const group = Array.from(row.querySelectorAll<HTMLElement>('[data-slot]')).find(
      (el) => el.getBoundingClientRect().right > edge,
    )
    if (group?.dataset.slot) setActive(group.dataset.slot)
  }
  useEffect(() => {
    const selected = screen.current?.querySelector<HTMLElement>('.room-slots .on')
    if (selected) selected.parentElement?.scrollTo({ left: selected.offsetLeft - 16, behavior: 'smooth' })
  }, [active, tab])

  // what he says now: the first visit's ask, then pointing at the bed, or whatever he's saying
  const ask = tutorial && !asked
  const bedPrice = priceOf(roomOption(FIRST_BED)!)
  const bubble: Say | null = ask
    ? {
        text: `¡Te doy la bienvenida a mi casita${you}! Me falta una cama. ¿Me ayudás a armarla?`,
        action: { label: '¡Dale!', onClick: () => setAsked(true) },
      }
    : tutorial && !say
      ? { text: s.coins >= bedPrice ? `¡Con tus ${s.coins} herraduras te alcanza!` : 'Arranquemos por la cama.', pose: 'senala' }
      : say
  const talkPose = bubble?.pose ?? pose

  const priceTag = (id: string, price: number) => (broke && want?.id === id ? <>Te faltan {price - s.coins}</> : null)

  return (
    <div className="casita" ref={screen}>
      <RoomScene
        placed={s.placed}
        outfit={s.outfit}
        dressing={tab === 'paucho'}
        fresh={fresh}
        pose={talkPose}
        dog={s.dog.arrived}
        onTap={openSlot}
        say={bubble?.text}
        sayAction={
          bubble?.action && (
            <>
              <Button variant="gold" onClick={() => bubble.action?.onClick()}>
                {bubble.action.label}
              </Button>
              {!ask && (
                <button className="room-cancel" onClick={() => speak(null)}>
                  Ahora no
                </button>
              )}
            </>
          )
        }
        onSayTap={bubble && !bubble.action ? () => setSay(bubble.then ?? null) : undefined}
      >
        <div className="casita__top">
          <CoinPill coins={s.coins} bump={cheer > 0} key={cheer} />
        </div>
      </RoomScene>

      <section className="shopstrip" inert={ask}>
        <div className="seg room-switch">
          <button
            className={tab !== 'paucho' ? 'on' : ''}
            onClick={() => {
              setTab('cama')
              setActive('cama')
              speak(null)
            }}
          >
            <img src={art('nav_inicio')} alt="" /> Casa
          </button>
          <button
            disabled={tutorial}
            className={tab === 'paucho' ? 'on' : ''}
            onClick={() => {
              setTab('paucho')
              speak(null)
            }}
          >
            <PauchoFace outfit={s.outfit} className="shopstrip__face" /> Gauchito
          </button>
        </div>
        <div className="shopstrip__tabs">
          {tab === 'paucho'
            ? [...SLOTS, { id: 'racha', name: 'Racha' }].map((t) => (
                <button
                  key={t.id}
                  className={clothesSlot === t.id ? 'on' : ''}
                  onClick={() => {
                    setClothesSlot(t.id)
                    speak(null)
                  }}
                >
                  {t.name}
                </button>
              ))
            : ROOM_TABS.map((t) => (
                <button
                  key={t.id}
                  className={tab === t.id ? 'on' : ''}
                  disabled={tutorial && t.id !== 'cama'}
                  onClick={() => {
                    setTab(t.id)
                    setActive(ROOM_SLOTS.find((sl) => sl.tab === t.id)!.id)
                    speak(null)
                  }}
                >
                  <img src={art(t.icon)} alt="" />
                  {t.name}
                </button>
              ))}
        </div>
        {tab !== 'paucho' && !tutorial && (
          <div key={tab} className="shopstrip__tabs room-slots">
            {slots.map((sl) => (
              <button key={sl.id} className={active === sl.id ? 'on' : ''} onClick={() => openSlot(sl.id)}>
                {sl.name}
              </button>
            ))}
          </div>
        )}
        <div key={tab + clothesSlot} className="shopstrip__cards" ref={cards} onScroll={followCards}>
          {tab !== 'paucho' &&
            slots.map((sl) => (
              <div key={sl.id} className={`sgroup${flash === sl.id ? ' sgroup--flash' : ''}`} data-slot={sl.id}>
                <div className="sgroup__cards">
                  {sl.options.map((o) => {
                    const placed = s.placed[o.slot] === o.id
                    const have = s.room.includes(o.id)
                    const lock = have ? null : roomLock(s, o)
                    const poor = !have && !lock && s.coins < priceOf(o)
                    const glow = broke && want?.id === o.id
                    return (
                      <button
                        key={o.id}
                        ref={o.id === FIRST_BED ? bedCard : undefined}
                        data-want={o.id}
                        className={`scard${have ? ' scard--have' : ''}${placed ? ' scard--on' : ''}${lock ? ' scard--locked' : ''}${poor ? ' scard--short' : ''}${glow ? ' scard--glow' : ''}${o.source.kind === 'premium' ? ' scard--premium' : ''}`}
                        disabled={tutorial && o.id !== FIRST_BED}
                        onClick={() => pickRoom(o)}
                      >
                        {o.source.kind === 'premium' && (
                          <span className="premium-mark" role="img" aria-label="Premium">
                            ♛
                          </span>
                        )}
                        <span className="scard__pic">
                          <img src={art(optionArt(o))} alt="" />
                          {lock && lock !== 'premium' && <img className="scard__lock" src={art('ui_candado')} alt="" />}
                        </span>
                        <b>{o.name}</b>
                        <span className="scard__price">{glow ? priceTag(o.id, priceOf(o)) : <RoomPrice s={s} o={o} />}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          {tab === 'paucho' && clothesSlot === 'racha' && (
            <button
              className={`scard scard--termo${s.termos >= TERMOS_MAX ? ' scard--have' : s.coins < TERMO_PRICE ? ' scard--short' : ''}`}
              onClick={buyTermo}
            >
              <span className="scard__pic">
                <img src={art('casita/termo_1')} alt="" />
                <span className="scard__count">
                  {s.termos}/{TERMOS_MAX}
                </span>
              </span>
              <b>Termo</b>
              <span className="scard__price">
                {s.termos >= TERMOS_MAX ? (
                  'Lleno'
                ) : (
                  <>
                    <img src={art('ui_herradura')} alt="" />
                    {TERMO_PRICE}
                  </>
                )}
              </span>
            </button>
          )}
          {tab === 'paucho' &&
            CLOTHES.filter((c) => c.slot === clothesSlot).map((c) => {
              const have = s.clothes.includes(c.id)
              const wearing = s.outfit[c.slot] === c.id
              const poor = !have && s.coins < c.price
              const glow = broke && want?.id === c.id
              return (
                <button
                  key={c.id}
                  data-want={c.id}
                  className={`scard${have ? ' scard--have' : ''}${wearing ? ' scard--on' : ''}${poor ? ' scard--short' : ''}${glow ? ' scard--glow' : ''}`}
                  onClick={() => {
                    if (!have && poor) {
                      feel('locked', 'warning')
                      return speak(short(c.price))
                    }
                    if (!have)
                      return speak({
                        text: '¿Compramos «' + c.name + '» por ' + c.price + ' herraduras?',
                        action: { label: 'Comprar', onClick: () => buyClothes(c) },
                      })
                    speak(null)
                    sfx(wearing ? 'unplace' : 'place')
                    actions.wear(c.slot, wearing ? null : c.id)
                  }}
                >
                  <span className="scard__pic">
                    <ClothesIcon c={c} />
                  </span>
                  <b>{c.name}</b>
                  <span className="scard__price">
                    {have ? (
                      wearing ? (
                        'En uso'
                      ) : (
                        'Ponérselo'
                      )
                    ) : glow ? (
                      priceTag(c.id, c.price)
                    ) : (
                      <>
                        <img src={art('ui_herradura')} alt="" />
                        {c.price}
                      </>
                    )}
                  </span>
                </button>
              )
            })}
        </div>
      </section>

      {tutorial && asked && spot && (
        <>
          <div
            className="tspot"
            style={{ left: spot.x - 5, top: spot.y - 5, width: spot.width + 10, height: spot.height + 10 }}
          />
          <span className="thand" style={{ left: spot.x + spot.width - 30, top: spot.y + spot.height - 58 }}>
            👆
          </span>
        </>
      )}
    </div>
  )
}
