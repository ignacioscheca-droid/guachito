import { useState } from 'react'
import { resetIntro } from './Intro'
import { logNote } from '../game/errorLog'
import { nextJob, actions, todayKey, useGame } from '../game/store'
import { jobInfo } from '../game/journey'
import type { DemoKind } from '../game/review'
import { forceMood, resetVoice, type Mood } from '../game/voice'
import { demoAcceptMine, demoFriendMate, demoIncomingInvite, setDemo, useDuo } from '../game/duo'

/** Playtest helpers. Open by tapping the Home greeting 5 times, or with ?test in the URL. */
export function TestMenu({
  onClose,
  onIntro,
  onWorkshop,
  onLucero,
  onQuincho,
  onLaguna,
  onEstacion,
  onReset,
  onOnboarding,
  onAskPush,
  onStreak,
  onArea,
  onRescue,
  onReview,
  onGreet,
}: {
  onClose: () => void
  onIntro: () => void
  onWorkshop: () => void
  onLucero: () => void
  onQuincho: () => void
  onLaguna: () => void
  onEstacion: () => void
  onReset: () => void
  onOnboarding: () => void
  onAskPush: () => void
  onStreak: () => void
  onArea: () => void
  onRescue: () => void
  onReview: (kind: DemoKind) => void
  /** Close the menu and have Paucho greet again (in the mood just forced). */
  onGreet: () => void
}) {
  const s = useGame((g) => g)
  const job = nextJob(s)
  const [note, setNote] = useState('')
  const [noted, setNoted] = useState(false)
  const demo = useDuo((d) => d.demo)
  const run = (fn: () => void) => () => {
    fn()
    onClose()
  }
  // his low moods, whatever the clock says: he greets right after
  const mood = (m: Mood | null) => () => {
    forceMood(m)
    onGreet()
  }
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal testmenu" onClick={(e) => e.stopPropagation()}>
        <h2>Menú de prueba</h2>
        <p>
          Día: {todayKey(s)} · Trabajo {s.jobsDone + 1}: {job ? jobInfo(job).name : 'nada'} ({s.work.status}) · Energía {s.energy} · Herraduras{' '}
          {s.coins}
        </p>
        <button onClick={run(actions.debugNextDay)}>Pasar al día siguiente</button>
        <button onClick={run(actions.debugMissDay)}>Faltar un día (pasa a pasado mañana)</button>
        <button onClick={run(actions.debugTermo)}>+1 termo (tenés {s.termos})</button>
        <button onClick={run(actions.debugGoalTomorrow)}>Que mañana se cumpla la meta (hoy {s.streakGoal ?? '—'})</button>
        <button onClick={run(actions.debugFillEnergy)}>Llenar la energía</button>
        <button onClick={run(actions.debugFinishWork)}>Terminar el trabajo ya</button>
        <button onClick={run(actions.debugSkipJob)}>Saltar a la obra terminada</button>
        <button onClick={run(actions.debugCoins)}>+100 herraduras</button>
        <button onClick={run(actions.debugPremium)}>Gauchito Premium: {s.premium ? 'sí (sacarlo)' : 'no (activarlo)'}</button>
        <button onClick={run(onIntro)}>Ver la intro (10 s)</button>
        <button onClick={run(onWorkshop)}>Ver el taller del abuelo (área 2, 10 s)</button>
        <button onClick={run(onLucero)}>Ver el hogar de Lucero (área 3, 10 s)</button>
        <button onClick={run(onQuincho)}>Ver el quincho (área 4, 10 s)</button>
        <button onClick={run(onLaguna)}>Ver la laguna (área 5, 10 s)</button>
        <button onClick={run(onEstacion)}>Ver la estación (área 6, 10 s)</button>
        <button onClick={run(onOnboarding)}>Ver el onboarding (no borra nada)</button>
        <button onClick={run(onStreak)}>Ver la racha del día 1</button>
        <button onClick={run(onArea)}>Ver «¡Área completada!» (no suma nada)</button>
        <button onClick={run(onRescue)}>Ver «Se nos enfrió el mate» (no cambia nada)</button>
        <button onClick={run(() => onReview('aflojar'))}>Ver el repaso semanal: aflojar (no cambia nada)</button>
        <button onClick={run(() => onReview('dias'))}>Ver el repaso semanal: cambiar los días</button>
        <button onClick={run(() => onReview('subir'))}>Ver el repaso semanal: subir</button>
        <button onClick={run(onAskPush)}>Ver el «¿Te aviso?» de Paucho</button>
        <button onClick={run(() => void setDemo(!demo))}>Rachas de a dos de prueba: {demo ? 'sí (sacarlas)' : 'no (con 4 amigos inventados)'}</button>
        {demo && (
          <>
            <button onClick={run(() => void demoFriendMate())}>De a dos: que ceba un amigo</button>
            <button onClick={run(demoIncomingInvite)}>De a dos: me llega una invitación de Ana</button>
            <button onClick={run(() => void demoAcceptMine())}>De a dos: aceptan mi invitación</button>
          </>
        )}
        <button onClick={mood('sueno')}>Paucho con sueño</button>
        <button onClick={mood('frio')}>Paucho con frío</button>
        <button onClick={mood('cansado')}>Paucho cansado</button>
        <button onClick={mood(null)}>Paucho sin estado</button>
        <div className="testmenu__note">
          <input
            value={note}
            maxLength={200}
            placeholder="Algo se ve mal: ¿qué viste?"
            aria-label="Algo se ve mal"
            onChange={(e) => {
              setNote(e.target.value)
              setNoted(false)
            }}
          />
          <button
            disabled={!note.trim()}
            onClick={() => {
              logNote(note)
              setNote('')
              setNoted(true)
            }}
          >
            Anotar
          </button>
        </div>
        {noted && <p>Anotado en Ajustes → Errores, con cómo estaba el juego.</p>}
        <button
          className="testmenu__danger"
          onClick={run(() => {
            if (confirm('¿Borrar todo y empezar de cero?')) {
              actions.debugReset()
              resetVoice()
              resetIntro()
              onReset()
            }
          })}
        >
          Empezar de cero
        </button>
        <button className="testmenu__close" onClick={onClose}>
          Cerrar
        </button>
      </div>
    </div>
  )
}
