// Rachas de a dos (doc 09, first update; mockups in design/mockups/racha_de_a_dos/update1,
// option B1): the «De a dos» section of the Paucho tab, the invite sheet, accepting an invite
// and recalentar a racha gone cold.
import { useEffect, useState } from 'react'
import { PauchoFace } from '../components/Paucho'
import { PauchoTalk } from '../components/PauchoTalk'
import { Button, CoinPill, Sheet } from '../components/ui'
import { art } from '../game/content'
import {
  acceptInvite,
  cancelInvite,
  DuoOffline,
  duoAvailable,
  newInvite,
  nudge,
  openInvite,
  putOffInvite,
  refreshDuo,
  reheat,
  reheatPrice,
  SHARE_TEXT,
  useDuo,
} from '../game/duo'
import type { DuoView } from '../game/duoHub'
import { feel, sfx } from '../game/sound'
import { actions, useGame } from '../game/store'

/** A made-up face for a friend: their initial on a colour of the palette. */
const FRIEND_COLORS = ['--brown', '--green', '--sky', '--red', '--gold-deep', '--earth']
function FriendFace({ name }: { name: string }) {
  let h = 0
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return (
    <span className="duo-av" style={{ background: `var(${FRIEND_COLORS[h % FRIEND_COLORS.length]})` }}>
      {name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  )
}

function Pair({ name }: { name: string }) {
  const outfit = useGame((g) => g.outfit)
  return (
    <span className="duo-pair">
      <PauchoFace outfit={outfit} className="duo-me" />
      <FriendFace name={name} />
    </span>
  )
}

/** The mate with the streak under it, like Duolingo's flame: steaming once both cebaron today. */
function MateCount({ n, on }: { n: number; on: boolean }) {
  return (
    <span className={`duo-mate${on ? ' duo-mate--on' : ''}`}>
      <img src={art(on ? 'habit_mate' : 'mate_empty')} alt="" />
      <b>{n}</b>
    </span>
  )
}

/** The «De a dos» section of the Paucho tab. */
export function DuoSection({ onReheat }: { onReheat: (d: DuoView) => void }) {
  const view = useDuo((d) => d.view)
  const demo = useDuo((d) => d.demo)
  const [inviting, setInviting] = useState(false)
  const [said, setSaid] = useState<{ id: string; text: string } | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  useEffect(() => {
    void refreshDuo()
  }, [demo])

  const duos = view?.duos ?? []
  const both = duos.filter((d) => d.meToday && d.themToday).length
  const sayFor = (id: string, text: string) => {
    setSaid({ id, text })
    window.setTimeout(() => setSaid((x) => (x?.id === id && x.text === text ? null : x)), 3500)
  }
  const avisale = async (d: DuoView) => {
    setBusy(d.id)
    try {
      await nudge(d.id)
      sfx('check')
      sayFor(d.id, `¡Listo! Le avisé a ${d.friend} 🧉`)
    } catch (e) {
      feel('locked', 'warning')
      sayFor(d.id, e instanceof DuoOffline ? 'Necesito señal para avisarle.' : 'Hoy ya le avisamos.')
    }
    setBusy(null)
  }
  const aceptar = async (code: string, from: string) => {
    setBusy(code)
    try {
      await acceptInvite(code)
      sfx('unlock')
      feel('tap', 'success')
    } catch {
      sayFor(code, `Esa invitación ya no sirve. Pedile otra a ${from}.`)
    }
    setBusy(null)
  }

  return (
    <section className="prof__block duo">
      <h2>De a dos</h2>
      <div className="duo-hero">
        <img src={art('mate_b5_ofrece_cerrada')} alt="" />
        <div>
          <b>De a dos sale mejor</b>
          <small>{duos.length ? `${both} de ${duos.length} ya cebaron hoy` : 'Invitá a alguien y cuídense juntos'}</small>
        </div>
      </div>

      {!!view?.invitesIn.length && <p className="duo-sub">TE INVITARON</p>}
      {view?.invitesIn.map((i) => (
        <div key={i.code}>
          <div className="duo-row duo-row--req">
            <Pair name={i.from} />
            <div className="duo-row__who">
              <b>{i.from}</b>
              <small>Te invitó a una racha de a dos</small>
            </div>
            <button className="duo-chunk" disabled={busy === i.code} onClick={() => aceptar(i.code, i.from)}>
              Aceptar
            </button>
          </div>
          {said?.id === i.code && <p className="duo-said">{said.text}</p>}
        </div>
      ))}

      {(duos.length > 0 || !!view?.invitesOut.length) && <p className="duo-sub">RACHAS DE A DOS</p>}
      {duos.map((d) => {
        const on = d.meToday && d.themToday
        let sub = '¡Cebaron los dos hoy!'
        if (d.cold != null) sub = `Se enfrió: ${d.cold} ${d.cold === 1 ? 'día' : 'días'}`
        else if (!on) sub = d.themToday ? 'Ya cebó, falta el tuyo' : 'Falta su mate'
        return (
          <div key={d.id}>
            <div className={`duo-row${on ? ' duo-row--on' : ''}${d.cold != null ? ' duo-row--cold' : ''}`}>
              <Pair name={d.friend} />
              <div className="duo-row__who">
                <b>{d.friend}</b>
                <small>{sub}</small>
              </div>
              {d.cold != null ? (
                <button className="duo-chunk duo-chunk--gold" onClick={() => onReheat(d)}>
                  Recalentar
                </button>
              ) : (
                d.meToday &&
                !d.themToday && (
                  <button className="duo-chunk" disabled={d.nudgedToday || busy === d.id} onClick={() => avisale(d)}>
                    {d.nudgedToday ? 'Avisado' : 'Avisale'}
                  </button>
                )
              )}
              {d.cold == null && <MateCount n={d.streak} on={on} />}
            </div>
            {said?.id === d.id && <p className="duo-said">{said.text}</p>}
          </div>
        )
      })}

      {view?.invitesOut.map((i) => (
        <div key={i.code} className="duo-row duo-row--wait">
          <span className="duo-plus" aria-hidden>
            🧉
          </span>
          <div className="duo-row__who">
            <b>{i.to ?? 'Invitación enviada'}</b>
            <small>Esperando a que acepte…</small>
          </div>
          <button className="duo-chunk" onClick={() => void cancelInvite(i.code)}>
            Cancelar
          </button>
        </div>
      ))}

      <button className="duo-row duo-row--inv" onClick={() => setInviting(true)}>
        <span className="duo-plus" aria-hidden>
          +
        </span>
        <span className="duo-row__who">
          <b>Invitar a alguien</b>
          <small>Con un enlace</small>
        </span>
      </button>

      {inviting && <InviteSheet onClose={() => setInviting(false)} />}
    </section>
  )
}

/** Paucho offers the mate: «Compartir enlace» opens the phone's share sheet. */
function InviteSheet({ onClose }: { onClose: () => void }) {
  const [line, setLine] = useState('Los hábitos salen mejor de a dos. Cada uno hace lo suyo y la racha es de los dos.')
  const [busy, setBusy] = useState(false)
  const share = async () => {
    if (!duoAvailable()) return setLine('Todavía no puedo mandar invitaciones: me falta el servidor. ¡Muy pronto!')
    setBusy(true)
    try {
      const url = await newInvite()
      if (navigator.share) {
        await navigator.share({ text: `${SHARE_TEXT} ${url}` }).catch(() => undefined)
        onClose()
      } else {
        await navigator.clipboard?.writeText(`${SHARE_TEXT} ${url}`)
        setLine('Copié el enlace. Pegalo donde quieras: WhatsApp, un mensaje, un mail.')
      }
    } catch (e) {
      setLine(e instanceof DuoOffline ? 'Necesito señal para invitar a alguien.' : 'Algo falló. ¿Probamos de nuevo?')
    }
    setBusy(false)
  }
  return (
    <Sheet title="Invitar a alguien" onClose={onClose}>
      <div className="duo-offer">
        <p className="duo-offer__bubble">{line}</p>
        <img src={art('mate_b5_ofrece_abierta')} alt="" />
      </div>
      <Button variant="gold" onClick={share} disabled={busy}>
        Compartir enlace
      </Button>
      <p className="duo-offer__small">La otra persona solo ve tu nombre y la racha de los dos, nunca tus hábitos.</p>
    </Sheet>
  )
}

/** Someone's link opened the app: Paucho asks if you start a racha de a dos with them. */
export function AcceptInvite({ code, onDone }: { code: string; onDone: (accepted: boolean) => void }) {
  const [from, setFrom] = useState<string | null>(null)
  const [step, setStep] = useState<'ask' | 'done' | 'bad' | 'offline'>('ask')
  const you = useGame((g) => g.playerName.trim() || 'Vos')
  useEffect(() => {
    openInvite(code)
      .then(setFrom)
      .catch((e) => setStep(e instanceof DuoOffline ? 'offline' : 'bad'))
  }, [code])
  const yes = async () => {
    try {
      await acceptInvite(code)
      sfx('unlock')
      feel('tap', 'success')
      actions.openPauchoTab()
      setStep('done')
    } catch (e) {
      setStep(e instanceof DuoOffline ? 'offline' : 'bad')
    }
  }
  const finish = (ok: boolean) => {
    putOffInvite()
    onDone(ok)
  }
  const later = () => finish(false)
  if (step === 'ask' && from == null) return <div className="duo-full screen racha racha--gold" />
  const text =
    step === 'done'
      ? `¡Listo! Ya van de a dos con ${from}. Los encontrás en mi pestaña.`
      : step === 'bad'
        ? 'Ese enlace ya no sirve. Pedile otro a quien te lo mandó.'
        : step === 'offline'
          ? 'Necesito señal para ver esta invitación. Probemos en un rato.'
          : `${from} te invitó: los hábitos salen mejor de a dos. ¿Arrancamos con un mate?`
  return (
    <div className="duo-full screen racha racha--gold">
      <PauchoTalk
        key={step}
        pose={step === 'ask' ? 'b5_ofrece' : step === 'done' ? 'b4_contento' : 'b2_habla'}
        text={text}
        above={
          from && (
            <span className="duo-meet">
              <FriendFace name={you} />
              <img src={art(step === 'done' ? 'habit_mate' : 'mate_empty')} alt="" />
              <FriendFace name={from} />
            </span>
          )
        }
      >
        {step === 'ask' ? (
          <>
            <Button variant="gold" onClick={yes}>
              ¡Dale!
            </Button>
            <Button variant="light" onClick={later}>
              Ahora no
            </Button>
          </>
        ) : (
          <Button variant="gold" onClick={() => finish(step === 'done')}>
            {step === 'done' ? '¡Vamos!' : 'Dale'}
          </Button>
        )}
      </PauchoTalk>
    </div>
  )
}

/** A racha de a dos gone cold: Paucho offers to recalentar it (the first time free). */
export function ReheatTalk({ duo, onDone }: { duo: DuoView; onDone: () => void }) {
  const coins = useGame((g) => g.coins)
  const price = reheatPrice()
  const [step, setStep] = useState<'ask' | 'done' | 'fail'>('ask')
  const short = price > coins
  const go = async () => {
    if (short) return
    try {
      if (price && !actions.spendCoins(price)) return
      await reheat(duo.id)
      sfx('unlock')
      feel('tap', 'success')
      setStep('done')
    } catch {
      if (price) actions.spendCoins(-price)
      setStep('fail')
    }
  }
  const text =
    step === 'done'
      ? `¡Recalentado! Siguen los ${duo.cold} días con ${duo.friend}. Ya le avisé.`
      : step === 'fail'
        ? 'No pude recalentarlo: necesito señal, o ya pasó su día. Probemos en un rato.'
        : price === 0
          ? `Se nos enfrió el mate con ${duo.friend}. Esta primera vez te lo recaliento yo, de regalo.`
          : `Se nos enfrió el mate con ${duo.friend}. ¿Lo recalentamos? Así siguen los ${duo.cold} días.`
  return (
    <div className="duo-full screen racha racha--cold">
      <div className="racha__top">
        <CoinPill coins={coins} />
      </div>
      <PauchoTalk
        key={step}
        pose={step === 'done' || price === 0 ? 'b4_contento' : 'b2_habla'}
        text={text}
        above={
          <span className="duo-cold">
            <span className="duo-pair">
              <img src={art('mate_empty')} alt="" />
              <img src={art(step === 'done' ? 'habit_mate' : 'mate_empty')} alt="" />
            </span>
            <span className="duo-pill">
              {duo.friend} y vos · {duo.cold} días
            </span>
          </span>
        }
      >
        {step === 'ask' ? (
          <>
            <Button variant="gold" onClick={go} disabled={short}>
              {price === 0 ? (
                '¡Recalentar gratis!'
              ) : short ? (
                `Te faltan ${price - coins} herraduras`
              ) : (
                <>
                  Recalentar · <img className="duo-coin" src={art('ui_herradura')} alt="herraduras" /> {price}
                </>
              )}
            </Button>
            <Button variant="light" onClick={onDone}>
              {short ? 'Más tarde' : 'Empezar de nuevo'}
            </Button>
          </>
        ) : (
          <Button variant="gold" onClick={onDone}>
            Dale
          </Button>
        )}
      </PauchoTalk>
    </div>
  )
}
