import { useEffect, useRef, useState } from 'react'
import { PauchoFace, preloadPaucho } from './components/Paucho'
import { BottomNav } from './components/ui'
import { actions, canBuySomething, encargosToCobrar, finished, getState, habitsToday, keptDays, skippedToday, mateDue, navOpen, nextJob, todayKey, useGame, workRemainingMs, type TabId, type Unlock } from './game/store'
import { streak } from './game/friendship'
import { areaView, WORK_MS } from './game/journey'
import { now } from './game/clock'
import * as voice from './game/voice'
import { FIRST_BED } from './game/room'
import { feel, sfx } from './game/sound'
import { Casita } from './screens/Casita'
import { Encargos } from './screens/Encargos'
import { FullTalk } from './screens/FullTalk'
import { Home } from './screens/Home'
import { MapaTab, type MapaView } from './screens/MapaTab'
import { Onboarding } from './screens/Onboarding'
import { Intro, shouldPlayIntro } from './screens/Intro'
import { PauchoTab } from './screens/PauchoTab'
import { AreaDone, Reveal } from './screens/Reveal'
import { Settings } from './screens/Settings'
import { StreakDay } from './screens/DayOne'
import { GoalDone, Rescue, WelcomeBack } from './screens/Racha'
import { TestMenu } from './screens/TestMenu'
import { TripRun } from './screens/TripRun'
import { TripStory } from './screens/TripStory'
import { DogArrival, LockedTab, NotifAsk, UnlockWelcome } from './screens/Welcomes'
import { AcceptInvite, ReheatTalk } from './screens/Duo'
import { duoMate, refreshDuo, useDuo } from './game/duo'
import type { DuoView } from './game/duoHub'
import { setErrorScreen } from './game/errorLog'
import { shouldAskPush } from './game/push'
import { setOff } from './game/setOff'

type View = 'tabs' | 'reveal' | 'story' | 'trip'

/** Ticks while Paucho works and marks the job finished when the eight hours are up. */
function useWorkClock() {
  const working = useGame((s) => s.work.status === 'working')
  const skip = useGame((s) => s.workSkipMs)
  const [remaining, setRemaining] = useState(workRemainingMs())
  useEffect(() => {
    if (!working) return
    const tick = () => {
      const ms = workRemainingMs()
      setRemaining(ms)
      if (ms <= 0) {
        // the moment the obra was ready, for his «cansado de la obra» mood
        const g = getState()
        if (g.work.startedAt != null) voice.noteObraDone(g.work.startedAt + WORK_MS - g.workSkipMs)
        actions.finishWork()
        sfx('ready')
      }
    }
    tick()
    const id = window.setInterval(tick, 250)
    return () => clearInterval(id)
  }, [working, skip])
  return remaining
}

export default function App() {
  const s = useGame((g) => g)
  const [tab, setTabState] = useState<TabId>('inicio')
  const [mapaView, setMapaView] = useState<MapaView>('estancia')
  const setTab = (t: TabId) => {
    setTabState(t)
    actions.visited(t)
  }
  /** A welcome's button: Áreas and Aventuras are the Mapa tab's two views. */
  const goTo = (u: Unlock) => {
    if (u === 'areas' || u === 'aventuras') {
      setMapaView(u === 'areas' ? 'estancia' : 'viajes')
      setTab('mapa')
    } else setTab(u)
  }
  const [view, setView] = useState<View>('tabs')
  // Paucho up close when the bar is full: thanks (and the herraduras), then the trip's goodbye
  const [talk, setTalk] = useState<'thanks' | 'trip' | null>(null)
  // what Paucho says in the field for a moment
  const [fieldSay, setFieldSay] = useState<string | null>(null)
  // a finished obra seen from Home that also closed its area: the area's celebration
  const [revealAt, setRevealAt] = useState<'obra' | 'area'>('obra')
  const [celebrateKey, setCelebrateKey] = useState(0)
  const [testMenu, setTestMenu] = useState(false)
  const [settings, setSettings] = useState(false)
  const [replayOnboarding, setReplayOnboarding] = useState(false)
  // the opening video, before the onboarding on the first open (docs/intro-animada.md):
  // 'playing', then 'played' (the name screen comes next) or 'off' (it didn't play: mate scene)
  const [intro, setIntro] = useState<'playing' | 'played' | 'off'>(() => (!getState().onboarded && shouldPlayIntro() ? 'playing' : 'off'))
  const introDone = (played: boolean) => setIntro(played ? 'played' : 'off')
  const [replayStreak, setReplayStreak] = useState(false)
  const [replayArea, setReplayArea] = useState(false)
  const [replayRescue, setReplayRescue] = useState(false)
  const [arriving, setArriving] = useState(false)
  const [lockedTap, setLockedTap] = useState<TabId | null>(null)
  // rachas de a dos: an invite from a link, and a racha gone cold being recalentada
  const pendingInvite = useDuo((d) => d.pending)
  const [reheating, setReheating] = useState<DuoView | null>(null)
  const today = todayKey(s)
  const [askPush, setAskPush] = useState(false)
  const [fullPending, setFullPending] = useState(false)
  const remaining = useWorkClock()
  const testMode = new URLSearchParams(location.search).has('test')
  // the session's greeting: said once; a session that lasts after an hour away starts again
  const greeted = useRef(false)
  const [greetTick, setGreetTick] = useState(0)
  useEffect(() => {
    let hiddenAt: number | null = null
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') hiddenAt = now()
      else if (hiddenAt != null && now() - hiddenAt >= 60 * 60 * 1000) {
        hiddenAt = null
        voice.startSession()
        greeted.current = false
        setGreetTick((n) => n + 1)
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])
  const morning = mateDue(s) && view === 'tabs' && !replayOnboarding
  // a streak goal reached this morning: its celebration comes after the mate
  const [goalDone, setGoalDone] = useState<number | null>(null)
  // the morning works out the streak first: termos for the days missed, or a rescue
  useEffect(() => {
    if (morning) actions.openDay()
  }, [morning])

  useEffect(preloadPaucho, [])

  // today's mate counts for every racha de a dos; coming back to the app gets the list again
  const mateToday = s.mates.includes(today)
  useEffect(() => {
    if (mateToday) duoMate()
  }, [mateToday, today])
  useEffect(() => {
    const onVisible = () => document.visibilityState === 'visible' && void refreshDuo()
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])

  // from day 1, each day brings its encargos (and Mondays, the week's)
  useEffect(() => {
    if (s.onboarded) actions.openEncargos()
  }, [s.onboarded, today, tab])

  // what is on screen, for the error log (Ajustes → Errores)
  const where = !s.onboarded || replayOnboarding ? 'onboarding' : morning ? 'racha' : view !== 'tabs' ? view : tab
  useEffect(() => setErrorScreen(settings ? `${where}+ajustes` : testMenu ? `${where}+prueba` : where), [where, settings, testMenu])

  // Out of the onboarding into Home: the blue of the last screen fades away, the panel
  // comes up like Finch's, and Paucho celebrates as he lands.
  const arrive = () => {
    setTab('inicio')
    setView('tabs')
    setArriving(true)
    window.setTimeout(() => setCelebrateKey((k) => k + 1), 450)
    window.setTimeout(() => setArriving(false), 1200)
  }
  const wasOnboarded = useRef(s.onboarded)
  useEffect(() => {
    if (s.onboarded && !wasOnboarded.current) arrive()
    wasOnboarded.current = s.onboarded
  }, [s.onboarded]) // eslint-disable-line react-hooks/exhaustive-deps

  // Every screen starts at the top (the story screen is long and scrolls).
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [view, tab, s.onboarded])


  // Watching the trip when he gets back: straight to his story.
  useEffect(() => {
    if (s.work.status === 'done' && view === 'trip') setView('story')
  }, [s.work.status, view])

  const reveal = () => {
    setRevealAt('obra')
    setView(nextJob(getState())?.kind === 'trip' ? 'story' : 'reveal')
  }
  const say = (line: string, ms = 5000) => {
    setFieldSay(line)
    window.setTimeout(() => setFieldSay((l) => (l === line ? null : l)), ms)
  }
  // the mate recalentado by the habit that also filled the bar: said after the full bar's talk
  const laterSay = useRef<string | null>(null)
  const talkDone = (started: boolean) => {
    setTalk(null)
    setFullPending(false)
    setTab('inicio')
    const warm = laterSay.current
    laterSay.current = null
    const sendOff = started && nextJob(getState())?.kind !== 'trip'
    // first he says he's off, then what was waiting (the mate recalentado, an encargo)
    if (sendOff) say(voice.say('sale_campo'), warm ? 2500 : 5000)
    if (warm) {
      if (sendOff) window.setTimeout(() => say(warm, 4000), 2600)
      else say(warm, 6000)
    }
    if (!started) return
    // he just set off for eight hours: the moment to offer to let you know
    if (shouldAskPush(getState())) window.setTimeout(() => setAskPush(true), warm ? 6800 : 5200)
  }

  // Home's bar, already full: an obra starts right there, the trip has its goodbye up close
  const startJob = () => {
    if (nextJob(getState())?.kind === 'trip') return setTalk('trip')
    setOff()
    talkDone(true)
  }

  // Like Finch: a cheer for each habit, and when the bar fills, the full-energy sequence.
  const completeHabit = (id: string) => {
    const before = encargosToCobrar(getState())
    const r = actions.completeHabit(id)
    // (not when this habit closed the day: Paucho is already saying so up close, the badge is enough)
    const g = getState()
    const dayDone = habitsToday(g).every((h) => finished(g, h) || skippedToday(g).includes(h))
    const encargo = encargosToCobrar(g) > before && !dayDone ? voice.say('encargo_cumplido') : null
    setCelebrateKey((k) => k + 1)
    const warm = r.recalentado ? voice.say('recalentado', { dias: r.recalentado }) : null
    if (r.full) {
      voice.endMood()
      laterSay.current = warm ?? encargo
      // Home counts the bar up to the top (the herraduras held back), Paucho cheers in the
      // field, then he comes up close to thank you and hand them over
      setFullPending(true)
      say(voice.say('barra_llena'), 1300)
      window.setTimeout(() => setTalk('thanks'), 1400)
      return
    }
    if (warm) {
      voice.endMood()
      return say(warm, 6000)
    }
    // his low mood lifts with the first habit: that line comes before the encargo's
    if (encargo && !voice.sessionMood()) return say(encargo, 3000)
    // Paucho cheers in the field (the energy or herraduras already flew to where they add up)
    say(voice.praise(id, r.firstTime), 2200)
  }

  const backHome = () => {
    setTab('inicio')
    setView('tabs')
  }

  let content
  if ((!s.onboarded || replayOnboarding) && intro === 'playing') {
    content = <Intro onDone={introDone} />
  } else if (!s.onboarded) {
    content = <Onboarding afterIntro={intro === 'played'} />
  } else if (replayOnboarding) {
    content = (
      <Onboarding
        afterIntro={intro === 'played'}
        onPreviewDone={() => {
          setReplayOnboarding(false)
          setIntro('off')
          arrive()
        }}
      />
    )
  } else if (replayStreak) {
    content = <StreakDay onNext={() => setReplayStreak(false)} />
  } else if (replayRescue) {
    content = <Rescue days={2} preview onDone={() => setReplayRescue(false)} />
  } else if (replayArea) {
    content = <AreaDone area={areaView(s.jobsDone).area} onDone={() => setReplayArea(false)} />
  } else if (goalDone != null) {
    content = <GoalDone goal={goalDone} onDone={() => setGoalDone(null)} />
  } else if (morning) {
    // each new day opens with its mate, and the streak counts one more; a streak gone cold
    // is offered a rescue first
    const ds = s.dayStart?.day === todayKey(s) ? s.dayStart : null
    const days = streak({ ...keptDays(s), [todayKey(s)]: ['mate'] }, todayKey(s))
    content = !ds ? null : ds.away ? (
      <WelcomeBack days={ds.away} onDone={() => setTab('inicio')} />
    ) : ds.rescue && !ds.rescue.offered ? (
      <Rescue days={ds.rescue.days} onDone={() => setTab('inicio')} />
    ) : (
      <StreakDay
        key={ds.day}
        first={false}
        days={days}
        goal={s.streakGoal}
        saved={s.savedDays}
        termo={ds.termo.length}
        termos={s.termos}
        today={todayKey(s)}
        rescue={ds.rescue?.days ?? 0}
        onNext={() => {
          actions.cebarMate()
          setTab('inicio')
          if (s.streakGoal && days >= s.streakGoal) setGoalDone(s.streakGoal)
        }}
      />
    )
  } else if (view === 'reveal') {
    content = <Reveal startAt={revealAt} onDone={backHome} />
  } else if (view === 'story') {
    content = <TripStory onDone={backHome} />
  } else if (view === 'trip') {
    content = <TripRun remainingMs={remaining} onHome={() => setView('tabs')} />
  } else {
    const status = s.work.status
    content = (
      <>
        <main className={`tabs${arriving ? ' tabs--arriving' : ''}`} key={tab}>
          {tab === 'inicio' && (
            <Home
              celebrateKey={celebrateKey}
              remainingMs={remaining}
              onCompleteHabit={completeHabit}
              fullPending={fullPending}
              hidePaucho={talk != null}
              say={fieldSay}
              onAreaDone={() => {
                setRevealAt('area')
                setView('reveal')
              }}
              onStartJob={startJob}
              onReveal={reveal}
              onWatchTrip={() => setView('trip')}
              onTapPaucho={() => {
                sfx('cheer')
                setCelebrateKey((k) => k + 1)
                say(voice.tapLine(), 3000)
              }}
              onSettings={() => setSettings(true)}
            />
          )}
          {tab === 'casita' && <Casita />}
          {tab === 'paucho' && <PauchoTab onShop={() => setTab('casita')} onReheat={setReheating} />}
          {tab === 'encargos' && <Encargos onGoHome={() => setTab('inicio')} />}
          {tab === 'mapa' && (
            <MapaTab
              view={mapaView}
              onView={setMapaView}
              remainingMs={remaining}
              onGoHome={() => setTab('inicio')}
              onStart={startJob}
              onWatch={() => setView('trip')}
              onStory={() => setView('story')}
            />
          )}
        </main>
        <BottomNav
          tab={tab}
          open={navOpen(s)}
          name={s.name}
          face={<PauchoFace outfit={s.outfit} className="nav5__face" />}
          badges={{
            inicio: tab !== 'inicio' && (status === 'ready' || status === 'done'),
            casita: tab !== 'casita' && (s.unlocked.includes('casita') && !s.room.includes(FIRST_BED) || canBuySomething(s)),
            encargos: encargosToCobrar(s),
          }}
          onTab={setTab}
          onLocked={(t) => {
            feel('locked', 'warning')
            setLockedTap(t)
          }}
        />
      </>
    )
  }

  const welcome = view === 'tabs' && s.onboarded && !replayOnboarding && !replayStreak && !replayArea && !replayRescue && !morning

  // Paucho greets you once per session, in the field, when you land on Home with nothing else
  // going on (a finished obra has its own up-close greeting, so that session skips this one).
  const welcomeShowing = (s.dog.arrived && !s.dog.name) || s.unlockQueue.length > 0 || askPush
  const homeFree = welcome && tab === 'inicio' && !talk && !welcomeShowing && !lockedTap && !settings && !testMenu && !arriving && goalDone == null
  useEffect(() => {
    if (!homeFree || greeted.current) return
    greeted.current = true
    if (s.work.status === 'done') return
    const g = voice.greeting()
    if (g?.text) say(g.text, 5000)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [homeFree, greetTick])
  return (
    <div className="app">
      {content}
      {arriving && <div className="arrive-veil" aria-hidden />}
      {talk && <FullTalk start={talk} onCoinsLanded={() => setFullPending(false)} onDone={talkDone} />}
      {welcome && s.dog.arrived && !s.dog.name && <DogArrival />}
      {welcome && !(s.dog.arrived && !s.dog.name) && s.unlockQueue.length > 0 && <UnlockWelcome tab={s.unlockQueue[0]} onGo={goTo} />}
      {welcome && askPush && !(s.dog.arrived && !s.dog.name) && s.unlockQueue.length === 0 && <NotifAsk onClose={() => setAskPush(false)} />}
      {welcome && pendingInvite && !talk && <AcceptInvite code={pendingInvite} onDone={(ok) => ok && setTab('paucho')} />}
      {reheating && (
        <ReheatTalk
          duo={reheating}
          onDone={() => {
            setReheating(null)
            void refreshDuo()
          }}
        />
      )}
      {lockedTap && <LockedTab tab={lockedTap} onClose={() => setLockedTap(null)} />}
      {settings && (
        <Settings
          onClose={() => setSettings(false)}
          onTestMenu={() => {
            setSettings(false)
            setTestMenu(true)
          }}
        />
      )}
      {testMenu && (
        <TestMenu
          onClose={() => setTestMenu(false)}
          onOnboarding={() => {
            // the replay opens with the intro too, seen or not
            setIntro('playing')
            setReplayOnboarding(true)
          }}
          onAskPush={() => setAskPush(true)}
          onStreak={() => setReplayStreak(true)}
          onArea={() => setReplayArea(true)}
          onRescue={() => setReplayRescue(true)}
          onGreet={() => {
            // the menu closes and Paucho greets again, in the mood just forced
            setTestMenu(false)
            setTab('inicio')
            greeted.current = false
            setGreetTick((n) => n + 1)
          }}
        />
      )}
      {testMode && s.onboarded && !testMenu && !replayOnboarding && !replayStreak && !replayArea && !replayRescue && view === 'tabs' && (
        <button className="testfab" onClick={() => setTestMenu(true)} aria-label="Menú de prueba">
          🛠
        </button>
      )}
    </div>
  )
}
