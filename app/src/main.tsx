import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/nunito/600.css'
import '@fontsource/nunito/700.css'
import '@fontsource/nunito/800.css'
import '@fontsource/nunito/900.css'
import './index.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary'
import { installErrorLog } from './game/errorLog'
import { captureInviteFromUrl, shareIdentityWithServiceWorker } from './game/duo'
import { startHabitPush } from './game/habitPush'
import { registerServiceWorker } from './game/push'
import { startReminderSnapshots } from './game/reminderSnapshot'
import { followScreenEdges } from './game/screenEdges'
import { installTouchFeedback } from './game/sound'

// The daily notifications: the service worker shows them, from a snapshot of today kept
// in IndexedDB (src/game/push.ts, src/game/reminderSnapshot.ts).
// failures are kept on the phone for testing (Ajustes → Errores, src/game/errorLog.ts)
installErrorLog()
registerServiceWorker()
startReminderSnapshots()
// the warnings of each habit («Avisarme» in its ficha): the server is told when, never what
startHabitPush()
// a racha de a dos invite (?m=CODE) waits until the player sees it, even past the onboarding
captureInviteFromUrl()
shareIdentityWithServiceWorker()

// every touch ticks (sound and haptic); the first one also starts the music
installTouchFeedback()

// the strips behind the clock and under the tab bar take the screen's own colors
followScreenEdges()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
