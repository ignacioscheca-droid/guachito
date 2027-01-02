# Gauchito — notes for Claude

Habit app MVP (spec: `GUACHITO_MVP_BUILD_SPEC.docx`). Completing daily habits gives
energy to Gauchito, a chibi gaucho; a full bar sends him on a 2-hour adventure that
brings back a story and a ranch item. The owner uses it for a real one-week test.

## Gauchito 2 on main

The main build at `/guachito/` now runs Gauchito 2. It reads `gauchito.v2` in localStorage
and leaves the legacy `guachito.v1` save untouched. `/guachito/areas/` is built from the
same main commit (deploy.yml, for the phones that installed it there); the `areas` branch is no longer published. Both URLs share storage in the same browser profile. Since 2026-10-23 it takes the daily notifications: its own `sw.js` (reads the
"gauchito-v2" IndexedDB snapshot, talks about the obras), and `PUSH_SUBSCRIPTION` holds
this build's subscription. When a job starts, the app asks `push-worker/` (on main, a Cloudflare Worker with a Durable Object alarm) for a push when it ends: `PUSH_WORKER_URL` in push.ts (https://gauchito-push.ignacioscheca.workers.dev, live since 2026-12-10). Paucho asks first with his own pop-up (`NotifAsk` in
Welcomes.tsx, after a job starts; `shouldAskPush` in push.ts: up to 3 times, 2 days apart),
and only "¡Sí, avisame!" opens the phone's dialog. Its design is the owner's, from his Royal Match references:
- **Day loop:** each habit gives 10 energy. The bar asks 30, and one more habit at each of
  Finch's stages (`energyGoal` in `src/game/journey.ts`). A full bar starts the
  next job for 8 hours, and there is no daily limit (owner, 2026-12-11: no «Sigue mañana»; once the
  job is seen the bar fills again the same day); while he works, habits give herraduras (the currency, +30 for filling the
  bar, +5 each). Seeing a finished job is what counts it (`actions.completeJob`). Paucho
  gathers energy whenever he isn't working (`chargeTarget`): also while a finished job waits
  to be seen, for the one after it.
- **Habits of your own:** "Agregar un hábito" ends the list (Finch's), for today only
  (`extras`, by day) or every day; 5 themes of 5 suggestions (`HABIT_SUGGESTIONS` in
  content.ts). With nothing left, Paucho congratulates you over the same button.
- **The journey (`JOURNEY`):** Área 1 "El rancho de Paucho" (casa, fogón, aljibe),
  Área 2 "El galpón" (the cucha brings the dog, then galpón, gallinero), then Área 3 "Los corrales" (corral, molino,
  bebedero; still stand-ins until its art arrives: doc "Gauchito — Área 3: todo el arte"). Area
  order agreed with the owner: casa, galpón, corrales, cocina, laguna, estación. Áreas 4–6 (since 2026-12-11):
  Área 4 "La cocina" (horno, mesa, parra), Área 5 "La laguna" (muelle, bote, rincón de pesca), Área 6 "La estación"
  (estación, andén, tanque de agua), right after Los corrales in `JOURNEY` (18 jobs in all). ChatGPT's art in
  `arte_build/area{4,5,6}_assets/` (local only), imported by `design/tools/import_areas456.py` (one script, a config per
  area): stages, clean plate, trees cut from the final art, the area's moving thing cut too (fuego, bote, tren).
  What moves (`CocinaLife`, `LagunaLife`, `EstacionLife` in AreaScene.tsx): fire frames, glow and smoke in the horno; a
  duck paddling and the bote bobbing; the andén's lanterns and the train puffing. Paucho's thing to do there is a single
  pose (`act.kind: 'pose'`: paucho_pan, paucho_pesca, paucho_saluda). The bell sprite came but isn't used (the plate keeps
  the bell). Art brief: doc "Gauchito — Áreas 4 a 6: todo el arte", https://claude.ai/artifact/M5wgmn96xQEmWfwn6DL6ho;
  references in `kit_areas_nuevas.zip` (local only).
- **Tab bar (since 2026-11-08):** Mapa · Encargos · Inicio · Paucho · Casita (`TabId`; what opens is
  `Unlock` in store.ts, `navOpen`). On day 0 only Inicio is open:
  - day 1 opens Encargos;
  - the casita opens Casita, where the room and its shop share one screen and the first
    purchase, the bed, is forced;
  - the third day with habits opens Paucho (friendship by days together, streak, «Tus hábitos» → the history, rachas de a dos;
    his clothes are changed in the Casita, and the memories are gone: owner, 2026-12-28);
  - the first finished area opens the Mapa tab (`AreasTab`, the road of areas).
- **No trips for now (owner, 2026-12-28):** the trip to the south and everything around it left the app in one commit;
  `docs/viajes.md` says how to bring it back. Saves from before are moved over by `migrateTrip` (store.ts, `noTrip`).
- **Encargos** (`game/encargos.ts`, `screens/Encargos.tsx`, `EncargoCard`; doc "Gauchito — Encargos",
  https://claude.ai/artifact/HfYbAujJBdP27ibwCHhqi9): Paucho's notes in his libreta, so every habit moves
  something, also after the bar is full.
  - **Diarios:** 4 a day from day 1, in fixed places: arranque (the mate, the first habit), la barra (fill
    it, or see the obra finished today), con Paucho trabajando (habits after the full bar, never more than
    are left in today's plan), variado. Days 1–7 are written by hand (`FIRST_WEEK`).
  - **Semanales:** 6 lines in steps (`LINES`: hábitos 5 → 12 → 20 → 30…), week 1 = days 1–7, then weeks end
    on Sunday; from week 2 the top step is 110 % of last week's. No line asks 7 of 7 days (that's the streak).
  - **Herraduras only,** by level (`LEVEL_COINS`: toque 5, chico 10, medio 15, grande 20, especial 25; weekly
    steps 10–25), times `ENCARGO_SCALE` (1 for the owner's test). No bonus for the 4 dailies (owner's call).
  - **Cobrar by hand,** like Finch: each card's light «Cobrar», one gold «¡Cobrar todo!»; the tab's badge
    counts them; Paucho says «¡Encargo cumplido!» in the field. Cumplidos not cobrados are paid when the
    tanda renews (`kept`, «Te guardé…»).
  - **«Conocé a tu perro»** reads «Construí la cucha: ahí llega tu perro» (then «Ponele nombre…») with a hint
    of how (`hint` in `LINES`); a card with a hint takes you to Inicio.
  - **Progress is never stored:** it comes from completions, mates, `coinGains` (30 = the bar filled, 5 = a
    habit after it) and `log` (per day: obra seen, buy, place, wear, plan, habit added, paucho tab visited).
- **Racha:** each new day opens with the morning mate (`StreakDay` in DayOne.tsx, `mateDue`
  in store.ts): you swipe to cebar it, the number rolls from yesterday's streak, kept days
  show their check, and "¡Dale!" saves the day in `mates`. A day counts if its mate was
  cebado, a habit was done, or it was saved (`savedDays`; `keptDays`, `streakNow`); it lives in the Paucho tab, not on Home (owner, 2026-12-11).
  The screen (since 2026-12-14) copies the start of Duolingo's «swipe to ignite»: at night the mate sleeps with an
  ember; the swipe sends it up, it bursts into a sunrise, yerba swirls into the mouth, the gourd drops and squashes,
  yerba and bombilla go in («clinc», 0 → N), Paucho pops out hugging it, the week's coin flips to a check. Timings are
  `BEATS` in DayOne.tsx (CSS `--t-*`), a tap skips to the end. Art from Nano Banana 3 (brief: Claude Doc «Gauchito —
  Racha diaria: brief para Nano Banana 3», https://claude.ai/artifact/Mo79f1ZwN1HuGtBXsAV7Ny) in `escena_racha/`
  (local only), imported by `design/tools/import_racha.py` (`racha_*`: the P4 poses and the 3 mate layers share one
  crop). The night mate is another drawing, hidden by the burst; the day-common short version (C-2) is still open.
  Duolingo's system with mate (owner-approved 2026-10-29), worked out each morning by `actions.openDay`:
  - **Goals:** ladder `STREAK_GOALS` 7 → 14 → 30 → 50 → 100 → 365; the morning mate shows a bar to the goal.
    Reaching it plays `GoalDone` (screens/Racha.tsx): `goalCoins` herraduras and a termo, then Paucho proposes
    the next goal (or the one after). Still to come: the 14/30/50/100 extras (a recuerdo, the mate de plata,
    the poncho de la racha, a cuadro), which need art.
  - **Termo:** up to `TERMOS_MAX` (2); each one covers a missed day by itself, and the day shows frosted.
    One comes with each goal; sold in the Casita's Paucho tab for `TERMO_PRICE` (60), first card (🧉 stand-in until its art arrives).
  - **Recalentar:** more days missed than termos, but at most 3: `Rescue` (Racha.tsx) offers to recalentar
    it with `RESCUE_HABITS` (3) habits today (Home's chip shows "🔥 N / 3"). Otherwise it starts over.
    Its frozen mate (`racha_mate_congelado`, a stand-in made by `design/tools/freeze_mate.py` from the streak's own mate) sits in `PauchoTalk`'s `above` slot, the free space over his head, so his hat never covers it;
    the test menu replays it («Ver "Se nos enfrió el mate"», no cambia nada).
  - **Back after longer:** `WelcomeBack` (Racha.tsx): Paucho is glad to see you, no streak talk, asks for one habit.
- **Rachas de a dos (since 2026-12-10, doc 09's first update; mockups `design/mockups/racha_de_a_dos/update1`,
  option B1):** Duolingo's Friend Streak with mate, a «De a dos» section in the Paucho tab (`DuoSection` in
  screens/Duo.tsx): a hero card («N de M ya cebaron hoy»), «Te invitaron», one row per friend (gold when both
  cebaron today, «Avisale» when only you did, cold blue with «Recalentar»), and always an «Invitar a alguien» row;
  no limit on friends. A day counts when both cebaron their morning mate. The rules are `game/duoHub.ts` (tests in
  duoHub.test.ts), compiled into main's `push-worker/src/duoHub.js` (a `Hub` Durable Object; `/f`, `/f/inbox`).
  - **Invite by link** `?m=CODE` (6 letters, single use, 7 days), kept across the onboarding; `AcceptInvite` is Paucho
    up close («…Arrancamos tomando un mate»), and accepting opens the Paucho tab.
  - **«Avisale»** sends one of `NUDGES` (5, never the same twice in a row), once a day per friend, only after your
    mate and before theirs. Pushes are empty; the service worker reads the text from the hub's inbox.
  - **A missed day goes cold:** either one can recalentar it until the next day ends (`ReheatTalk`), the first time
    free, then `REHEAT_PRICE` (50); otherwise it is back to 0.
  - Live since 2026-12-10 through the worker; the test menu's «Rachas de a dos de prueba» runs the same hub
    in the phone with 4 made-up friends (`gauchito.v2.duo`, `gauchito.v2.duoDemo`).
- **Each habit has a plan** (`habitPlans`, `HabitPlan` in game/plans.ts), and ONE sheet edits or creates any habit, everywhere
  (`Ficha`, `NewFicha` in components/Ficha.tsx; approved 2026-12-27, canvas https://claude.ai/artifact/32jVdDuVd8KjJDGkbVZh3E):
  - **Days:** 7 round buttons, at least one on (no «N veces por semana»).
  - **How much:** «veces» (up to `MAX_TIMES`, 10: each one is a whole habit, 10 energy or +5 herraduras) or a goal ticked once
    (`UNITS`: minutos, horas, páginas, pasos, kilómetros, mililitros). No «vasos»: veces is universal.
  - **Hours:** optional, up to 3 when there are several veces. The hour gives Home's groups (A la mañana / A la tarde / A la noche / Cuando sea).
  - **Avisarme:** at the hour, or 10 / 30 / 60 minutes before (`remind`).
  - Old saves come over in `migratePlans` (store.ts) with `fromOld`: N a week → fixed days, morning → 9:00, night → 21:00.
  Sliding a card left shows «Hoy no puedo» (`skips`): no energy, no harm to the streak, back from the "💤 N" chip.
  Lists and editing are bottom sheets (`Sheet` in ui.tsx); Paucho cheers each habit in the field (no toasts).
- **A habit's own warnings** (since 2026-12-27): `game/habitPush.ts` sends the worker (`POST /habits`) only ids, days, hours and what
  is done or skipped today, when it changes. `push-worker/src/habits.js` keeps one `Habits` Durable Object per phone with an alarm for
  the next one (its timezone, clock changes included; tests in push-worker/test/habits.test.mjs). The push carries ids; `composeHabits`
  in sw.js writes the text from the snapshot. They need notifications on, from the installed app.
- **The weekly review (`screens/Review.tsx`, rules in `game/review.ts`, since 2026-12-27):** once a week, on the first
  open of a new week (Monday on), right after the mate and `GoalDone`; it needs 3 days with habits last week. Paucho
  invites you up close, shows the week in his libreta (habits × L–D) and proposes ONE change at most, from the last two
  weeks: under 40 % → easier (`aflojar`); misses always on the same days → only the good ones (`dias`); 85 % both weeks →
  a step more (`subir`), never while another habit struggles; still stuck after loosening → another of `HABIT_FAMILIES`
  (`cambiar`) or off the list (`pausar`). `BASICS` are never touched; what you turn down waits 4 weeks. No guilt, no red.
  - **The save:** `planSince` (the day each habit began as it is now; kept in step by `withSince` in store.ts, and a
    changed plan starts over, so it is only judged two weeks later) and `review` (`week`, `log` of answers).
  - **Sizes:** a goal moves along its unit's `rungs` (`UNITS` in plans.ts); `FIRST_SIZE` in content.ts is the first one for a habit without. The test menu shows three made-up reviews without saving.
- **The history per habit (`screens/Historial.tsx`, `game/history.ts`, since 2026-12-28;** design https://claude.ai/artifact/KV1Ae3FYvhvLcqbNkU3tR6):
  the «Tus hábitos» card in the Paucho tab (all your habits' last 7 days) opens the list, and each habit its page: Paucho with his libreta,
  times, total of its goal (counted since the goal is what it is now: `planSince`), best run (or best week), and its months.
  Everything is read from `completions`; «Hoy no puedo» never cuts a run.
- **Ceremonies in order:** obra → Paucho's comment → what it unlocked (no «Más tarde») → the next obra's
  invite (Home holds it while `unlockQueue` or the dog's name waits). A locked tab makes Paucho say what it
  waits for and how far you are (`LockedTab` in Welcomes.tsx).
- **Home, laid out like Royal Match's:**
  - The area fills the screen. Above it sit the herraduras, the gear and a progress bar: the day's energy, then the 8-hour countdown, with the obra at its end; it becomes a button when ready or done.
  - Habits are Finch-sized cards (3½ in view, the last cut by the tab bar). "✓ N" and ✏️ chips sit above them. No text floats over the scene.
  - The tab bar is Royal Match's: icons only, and the chosen tab is wider, lit, with its icon raised over its name.
  - Characters stand on the art: a soft ground shadow (`.ashadow`, token `--ground-shadow`) sits under Paucho, the dog and the hens (`GroundShadow` in AreaScene.tsx) and under Paucho and the dog in the Casita (`FloorShadow` in RoomScene.tsx); the owner said they looked like stickers without it (2026-10-31).
- **Paucho talks to you (the owner's rule, for everything):** up close, like the onboarding's mate (`PauchoTalk`, with the `mate_b*` close-ups, mouth moving while the line types out; a tap while it types puts the whole line out, the next one goes on), or in a bubble over his head in the field (`AreaScene` `say`). When he is up close, the Paucho in the field steps out.
  - **The bar fills** (`FullTalk`): Home counts to the top while he says "¡Yujuuu!" in the field. Then he comes up close to thank you, and the day's herraduras fly from his hand to the counter. A tap sets him off (`setOff` in game/setOff.ts) and he says "¡Toc, toc! Te aviso cuando esté" in the field: no message about when the obra ends (owner, 2026-12-28; the bar's countdown says it). From Home's full bar it starts right there.
  - **Back with an obra finished,** all in Home: Paucho greets you up close ("¿La vemos?", the obra still under its pile behind him). "¡A ver!" builds it in place; a dot fills on the area's progress (●●○), and he shows it to you up close. Then the next obra's materials glow and he invites you to it. Its icon is at the end of the bar. The last obra of an area goes on to `Reveal`'s area celebration.
  - **The area celebration (`AreaDone` in Reveal.tsx),** told in beats, never as one poster: the camera opens on the whole area, the title and the area's chip drop, Paucho jumps in big with confetti, `AREA_COINS` (50) fly from his hand to the counter (granted in `completeJob`), then he comes up close (`PauchoTalk`, Claude Design board "6b · Paucho invita a seguir") to say what's next. A tap skips to him; the test menu plays it without saving. Mockup: `design/mockups/area_completada/`.
- **Paucho's voice (doc 06 «Memoria y voz», since 2026-12-06):** everything he says by chance goes through
  `game/voice.ts` (`say`, `speak`, `greeting`, `tapLine`, `praise`); no loose `pick([...])` of text. Lines are in
  `game/lines/{core,day,ui}.ts` by situation (`Situacion` in lines.ts), ~470 of them, with `{nombre}`, `{habito}`,
  `{perro}`, `{meta}` (from `aboutYou.areas`, `META`)… A line never comes back within 7 days while 70 % of its bag
  is unused; `{nombre}` at most 1 line in 4; `needs` hides lines about things not built yet (hens, aljibe).
  He greets once per session on Home, answers every tap, and some days is sleepy, cold or tired from the obra
  (`moodNow`: never days 1–3 or a day back, 1 a day, 2 days a week; it lifts with the first habit). The test menu
  forces each mood. What he said is kept in `gauchito.v2.voice`. `voice.test.ts` checks every line (length, one «¡»,
  voseo, banned words, no guilt) and the selector. Left out on purpose: the diary notes and the day's mate levels
  (doc 05 doesn't exist yet), the five new poses and their sounds (no new art), and tying `{meta}` to the habit's area.
- **Paucho at work (every area, while an obra is under way):** he stands at a caballete and hammers (`PauchoTrabaja` in AreaScene.tsx): 2–4 blows with a puff of sawdust on each, then a blink or a pause (wipes his brow, sips mate, checks the plank); tapped, he looks at you. Eight pixel-aligned poses from ChatGPT in `escena_trabajando/` (local only), imported by `design/tools/import_trabajando.py`, which prints `WORK_BOX`. Brief: Claude Doc "Gauchito — Paucho trabajando en la obra". Shop neckerchiefs have no overlay for these poses yet.
- **Área 1:** ChatGPT's art in `arte_build/` (area1_etapa0..3 and area1_assets/), imported by `design/tools/import_area1.py`.
  - **One scene per stage:** each obra not built yet shows as a pile of its materials.
  - **Layers, so things move:** the cloudless sky, three clouds crossing it, the stage (no sky, no trees, fire out), and two tree sprites swaying.
  - **Once built:** chimney smoke, lantern glow, three flame frames in the fogón, pava steam.
  - **While Paucho builds:** dust rises from the pile.
  - **The build transition, in Reveal:** the pile shakes, dust covers it, the obra (cut out of the next stage) pops up, then sparkles, a gold ring and confetti.
  - **Paucho idles sitting:** he cebas mate using the mate-scene frames.
  - **The onboarding's mate scene** happens on stage 0.
  - **Animation rule:** anything that moves needs a "plano limpio" (the area without it) and the thing alone on a transparent background. Doc: "Gauchito — Área 1: arte para animar".
- **Área 2 (El galpón):** ChatGPT's art in `arte_build/area2_assets/`, imported by `design/tools/import_area2.py` (shared helpers in `design/tools/area_layers.py`).
  - Built the same way as Área 1: stages, a clean plate, and a sprite sheet. Doc: "Gauchito — Área 2: todo el arte".
  - **What moves:** the clothes swing on the line; the veleta wobbles and turns with the wind (side and front frames); the lantern glows; the two hens peck (standing and pecking frames).
  - **Paucho idles** throwing maize to the hens (`paucho_maiz`), with grains falling. The dog sits by his cucha.
  - **The dog's arrival** (`DogArrival` in Welcomes.tsx, over Home once the cucha is seen): the cucha up close
    shakes, the puppy peeks out and looks at you, runs off; up close he blinks, tilts his head and barks «¡Guau!";
    Paucho holds him (`PauchoTalk` pose `b9_perro`) and asks his name, with a dice of criollo names; the puppy
    loves it (hearts) and «¡Bienvenido, {name}!» saves it. A tap before the naming skips to it. Art from ChatGPT
    in `escena_perro/` (local only), imported by `design/tools/import_perro.py` (cucha_*, perro_b*,
    mate_b9_perro_*; `cucha_asoma_mira.png` came truncated and the importer rebuilds it on `cucha_vacia`).
    Brief: Claude Doc "Gauchito — Llega el perro", https://claude.ai/artifact/V7xEYzFAQEViq42e35sJSA.
- **Paucho's room (Casita):** 16 places with 3 options each (`ROOM_SLOTS` in `src/game/room.ts`):
  - **Option k** is cut from ChatGPT's `cuarto_k`, in `arte_build/cuarto/`. Doc: "Gauchito — El cuarto de Paucho: todo el arte".
  - **The importer:** `design/tools/import_room.py` compares each room with `cuarto_vacio` inside each place's region (`REGIONS`). It writes the cut-outs, the shop thumbnails and the loose sprites, plus their boxes in `src/game/roomArt.ts`. `design/tools/room_map.py` drew the map that was sent with the brief.
  - **The cleaner:** `design/tools/clean_room_pieces.py` (2026-12-12, after QA + Juez found floor/wall
    chunks, straight cuts, the trunk lids stuck to the beds and neighbours in the thumbnails) works on the
    webp cut-outs, always from the importer's output in git (`ORIGIN`): smooth shades of the base become a
    soft shadow or nothing, see-through parts are filled, the lids move to the trunks, per-piece erasures,
    and the thumbnails are the clean piece on the empty room. Re-running import_room.py needs this after it.
    Wall pieces have fixed layers (`WALL_Z` in RoomScene.tsx); the catre-side candle of ventana_bajo_1 is CSS
    (`.rcandle`), because the cutter lost it.
  - **How you get each option:**
    - Most cost herraduras.
    - Three come with friendship.
    - Six are Gauchito Premium. They still cost herraduras, and the test menu turns premium on.
  - **The save:** `room` is what you own and `placed` is what sits in each place. A save with the old six things keeps the bed as the catre and refunds the rest.
  - **`RoomScene` brings the room to life:**
    - Paucho stands, blinks, celebrates each purchase and points to the bed the first time.
    - The dog wags its tail and dozes.
    - Michi sits on the sill and naps.
    - The pendulum swings, notes come out of the gramophone, the mate steams, the candle flickers and the curtains sway.
    - The mecedora rocks when you tap it.
  - **Tapping a thing** in the room opens its place in the shop.
- **Art:** the brief is the Claude Doc "Gauchito — Arte para la build",
  https://claude.ai/code/artifact/0d52723f-435d-4f8a-a172-92b8d327966b. References are in
  `kit_build/` and ChatGPT's results go in `arte_build/` (both local only).
  - Until that art arrives, the build runs on stand-ins made by
    `design/tools/build_placeholders.py` (Área 3's lot and recoloured neckerchiefs). Obras
    without art show as wooden signs.
  - Areas are a base image plus one piece per obra (`Piece` in journey.ts). Clothes are
    overlays per pose (`WEAR` in `src/game/shop.ts`).
- **Screen edges (`src/game/screenEdges.ts`, 2026-12-28):** the strips iPhone leaves outside an installed page (behind
  the clock, and on some iOS versions under the tab bar, WebKit bug 313800) take the color of the screen's own edges:
  theme-color and body = top, html = bottom. The status bar style (`default`) is fixed when the icon is added, so changing
  that meta would need reinstalling the app (and its save goes with it).
- **Sound and touch (`src/game/sound.ts`):**
  - **Music:** the owner's "At Peace With the Plains", with its silences trimmed, is `public/audio/musica.m4a`. It loops through a Web Audio gain, because iPhone ignores an audio element's volume. It starts with the first touch and stops while the app is hidden.
  - **Effects:** synthesized, with no files, and relaxed (owner, 2026-12-11: the old ones sounded like
    a casino): soft kalimba notes, low and warm, no bright shimmer or «ka-ching»: tap, a habit done or undone, the bar ticking up, the full bar, herraduras landing, leaving to work, the build (rumble, then the pop), the area fanfare, buy, place, locked and unlock.
  - **Haptics:** Android uses `navigator.vibrate`. iPhone has no vibrate, so they click a hidden `<input switch>`; Safari 18 gives a tick each time.
  - **Every touch** on a button ticks with sound and haptic (`installTouchFeedback` in main.tsx).
  - **Ajustes → Sonido y vibración** turns each one on or off and sets the volumes. The settings are kept per device in `gauchito.sound`.
- **Publishing:** pushing main deploys the root app and rebuilds the separate areas branch at `/areas/`.

## Name

The app and character are **Gauchito**. The spec and first builds said "Guachito";
lowercase ids keep that spelling on purpose, because renaming them would lose saved
data or break links: the `guachito.v1` localStorage key, the `guachito` IndexedDB,
the repo and its Pages URL, `guachito.riv` and its `Guachito` artboard, CSS classes,
and the `guachito_assets/` folder. Everything people read says Gauchito.

## Design system (always use it, always keep it current)

The owner's rule (2026-10-27), for every session: UI follows the **Gauchito Design System**,
https://claude.ai/artifact/AjubNPcvbjovmSoMKry4t3 (a Design System artifact; its files are under
`project/`: README.md, tokens.json, components/<Name>/README.md + preview.html, components/bundle.css).
- Before building or changing UI, read its `project/README.md` (Artifact `read` with `path`) and
  build with its tokens and components (Button, HabitCard, Chip, ProgressBar, AreaDots, TabBar,
  PauchoTalk, FieldBubble, HabitPick, Modal, Card).
- In code the tokens are the custom properties in `:root` of `app/src/index.css`, same names.
  No new loose hex colors, radii or one-off buttons: add a token in both places instead.
- When a change adds or alters a token or component, republish the changed files of the system in
  the same task and tell the owner.
- Miro (https://miro.com/app/board/uXjVEVFHpys=/) holds the as-is screens by flow; new or
  improved screens are designed in Claude Design on top of this system.

## Quality standards (in use since 2026-10-31, still a draft)

The owner's rule: every change is measured against the Claude Doc **"Gauchito — Estándares de calidad
(borrador)"**, https://claude.ai/artifact/52h8Pp6DsJfe6VruGepYQq. Rules have IDs (V voz, A arte,
C ceremonias, U interfaz, P ritmo, T técnica), each marked "Automático", "Juez" or "Vos". Read the doc
(docs tools) at the start of any task that touches what the player sees or the numbers.
- **Builder:** before "listo", run `npm run verify` (T-1) and check the rules the change touches yourself.
  Most "Automático" checks are not built yet: until they are, check them by hand (voseo, banned words,
  tokens, 390×844 layout, 44 pt targets, one primary button).
- **Juez:** for any visual change (screen, ceremony, art, copy), spawn a separate agent that did not build
  it. Give it the 390×844 screenshots (and a short recording for motion), the doc's link and
  `referencias/` (fichas + frames; local only, WIP: compare against it where a ficha exists). It acts as an
  experienced art director, returns one note per screen citing the rule IDs that fail, and, when quality needs
  art, writes the art request with a ready-to-paste prompt and its references. What fails goes back to building.
- **Report:** the closing message to the owner lists the rule IDs checked and any that still fail.
- **Scope:** rules about Paucho up close apply only where the screen has him; the P ranges are a first
  proposal, to be tuned with the simulation's numbers. A rule the owner adds after a rejection goes in the doc.

## Working with the owner

- **Editor de Gauchito** (https://claude.ai/artifact/7rXwqykYcuKpaXBkJSfi9m): every flow with a tab, on phone and computer, where he
  edits texts, removes screens and leaves notes (its db: `textos`, `pantallas`, `respuestas`; never overwrite them). Apply them only when he asks:
  here, or with its button «Aplicar los cambios» (a scheduled task that implements them, pushes main and marks them done; README, «Aplicar los cambios»).
  It is generated from the code by `app/editor/` (README there). Any change that adds, removes or changes a screen or its
  texts rebuilds and republishes it in the same task (a new screen needs its entry in `pantallas.json` and its recipe in
  `recetas.mjs`). Opening it also fires a scheduled task that compares it with `origin/main` and republishes it if it is behind.
- Write to him in Rioplatense Spanish (voseo). App copy is also voseo.
- He tests on his iPhone; the app is installed from the Home Screen (PWA).
- He judges by looking: after a visual change, check it at 390×844 and show it.

## How it's built

- `app/` — Vite + React + TypeScript, no backend. State lives in `localStorage`
  (`app/src/game/store.ts`), with export/import backup in Ajustes.
- Deploy: push to `main` → `.github/workflows/deploy.yml` → GitHub Pages at
  `https://ignacioscheca-droid.github.io/guachito/` (base path from `BASE_PATH`).
- Daily notifications, Europe/Madrid: buen día 9:00 (`morning`), reminder 16:00
  (`reminder`), buenas noches 21:00 (`night`). Since 2026-12-23 the Cloudflare worker's cron sends
  them (`push-worker/src/daily.js`, tests in `push-worker/test/`): it fires at the summer and winter
  UTC hours and skips the ones that aren't a Madrid slot. GitHub's crons ran 3 to 10 hours late, so
  nothing arrived. Manual test: `gh workflow run reminder.yml -f kind=night`. After changing a secret
  (`PUSH_SUBSCRIPTION` too), run the «Push worker» workflow: the worker keeps its last deploy's values.
  Secrets: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `PUSH_SUBSCRIPTION` (copied from the
  app's Ajustes on the phone; set 2026-10-08). The public key is also in
  `app/src/game/push.ts`. iPhone push only works from the installed Home Screen app.
  The push carries only its kind; `app/public/sw.js` writes the text on the phone.
  Morning and night are plain greetings from Gauchito, never about the habits (the owner's
  call): one per day from `GREETINGS` in sw.js. The 16:00 reminder reads a snapshot of
  today's state that the app keeps in IndexedDB (`src/game/reminderSnapshot.ts`) — what's
  done, what's missing, where Gauchito is. Ajustes → 9:00 / 16:00 / 21:00 shows them.
- Content and tuning: `app/src/game/content.ts` — habit catalog, energy and coins
  (ENERGY_PER_HABIT, ENERGY_GOAL, ADVENTURE_MS…), 7 episodes, ranch items and their
  patio spots.

## Decisions already made

- (Main's build, Gauchito 1; this branch's numbers are in "Day loop" above and in the tests.)
  Day loop copies Finch's day 0 (owner's call, from his Finch recording): each habit gives
  5 energy and 15 (three habits) fills the bar; later habits give 3 coins. A full bar runs
  `EnergyFull.tsx`: the bar counts to "¡Al máximo!", "¡Yujuuu!" + 30 coins flying to the
  counter, then "El rancho de Paucho está creciendo" (Finch's bird grows up; Paucho can't,
  so the ranch does: Ranchito → Puesto at 7 full-energy days → Estancia at 21,
  `RANCH_STAGES` in content.ts; the Rancho tab is titled with the stage; art per stage is
  being tried: mockup brief in the Claude Doc "Gauchito — Etapas del rancho (mockups)",
  https://claude.ai/code/artifact/708b4a2d-1ce9-4692-a086-c4dc5e2bbda6, kit in
  `kit_rancho_etapas/`, results go to `rancho_etapas/`, both local only), then
  "¡Salir de aventura!" → 8-hour adventure; Home shows him riding the pampas with a
  "vuelve en…" track. Habits leave the list with confetti and a toast ("¡Primera vez que
  lo completás!"); done ones fold into "Hechos hoy". One episode per adventure, 7 in all.
- His habits: Jugar con Oli 🧸, Darle un abrazo a Pau 🤗, Entrenar 🏋️ (custom habits).
- Ranch layout follows his reference image `rancho_completo_unlocked.png` (local only);
  `design/tools/ranch_preview.py` renders the layout for review.
- Out of scope: weekly history view, offline caching, usage logging.
- Intro animada (`app/src/screens/Intro.tsx`, spec `docs/intro-animada.md`, 2026-12-21): the 10 s
  `public/video/intro.mp4` plays before the onboarding on the first open only (`gauchito.introSeen`
  in localStorage, set once it starts playing). Muted autoplay; 🔇 unmutes, a tap anywhere else skips
  ("Saltar" after 1 s). The music is held while it plays (`holdMusic` in sound.ts) and goes on from
  where the video's soundtrack stopped. Played → the name screen fades in over `--intro-cream`
  (#fef4de, the video's last frame as browsers decode it) (it does without the fade if the video never played: error or prefers-reduced-motion).
  "Ver el onboarding" in the test menu replays it too.
- Videos between areas (2026-12-31): closing each of the first five areas plays a 10 s memory of Paucho as a boy with his
  abuelo in the place that comes next, so the player wants to restore it: `taller`, `lucero`, `quincho`, `laguna`, `estacion`
  (`public/video/`, the owner made them with ChatGPT). It goes after `AreaDone`'s «¡Arranquemos!» and before Home
  (`memories` and `afterJob` in App.tsx; the player is `Intro` with its `clip`), once each (`gauchito.<clip>Seen`), skippable;
  the test menu replays them. In the Editor they are «Videos entre área y área» (tab «Barra y obras»), and they really play.
- Onboarding (`app/src/screens/Onboarding.tsx`), shortened 2026-10-29 (owner's call after reviewing
  every flow), and again 2026-12-22 from the owner's edits in the «Editor» artifact
  (https://claude.ai/artifact/7rXwqykYcuKpaXBkJSfi9m): the mate scene and `FirstGift` are gone. There is ONE mate.
  2) "¡Hola! Soy el Gauchito ___" (the
  player names him) → "Soy tu compañero para mejorar
  tus hábitos. ¿Nos ponemos a trabajar?" · 3) "¿Cómo te llamás?" · 4) the morning mate
  (`StreakDay` in `DayOne.tsx`, with its `hint` prop: "¡Un gusto, {nombre}! Deslizá para arriba y empezamos"): cebarlo there IS streak day 1, so `finishOnboarding` already puts
  today in `mates` and the day-1 streak screen does not play again. Night → dawn as the yerba
  pours, Gauchito sips; test menu → "Ver la racha del día 1" replays it · 5) "Bueno, y ahora
  contame un poco de vos." → questionnaire (`src/screens/Questionnaire.tsx`, the table is `AREAS` in
  `src/game/aboutYou.ts`), 4 questions: choose three of 8 areas, in order, then one question about each with 4 answers.
  Every answer proposes a habit with its own plan (`PROPOSED` in content.ts). Wording is wellness only: never "ansiedad", "tratar",
  "curar" or "diagnóstico", and no question about symptoms or health conditions (a legal decision, not a design one). The owner edits
  the table in the Editor's «Hábitos por respuesta» tab (its db: `respuestas`). Gauchito sits above each question taking notes in a libreta,
  like Duo (`components/Libreta.tsx`: 13 pixel-aligned poses from ChatGPT, brief in the Claude Doc
  "Gauchito — Anotando en la libreta", https://claude.ai/code/artifact/5807fe3f-04b8-4d94-9e80-43c50d447058;
  originals in `escena_libreta/`, local only, imported by `design/tools/import_libreta.py`): he writes,
  looks and blinks on his own and reacts to each answer. Answers are saved as
  `aboutYou` · 6) "Armando tus metas…" (Finch 25, with placeholder 5-star reviews instead of "45 million people", left as is on
  purpose) · 7) the plan (`src/screens/StarterPlan.tsx`, `buildPlan`): always six habits, two from the first area (its answer's and
  `extra`), one from each other area, plus «Levantarme de la cama» (`FIRST_HABIT_GIFT`) and «Lavarme los dientes». Any row opens the
  ficha: change it, swap it for another of its area, take it out; one more can be added (MAX_HABITS = 7). «¡Me gusta, arranquemos!».
  He is called Paucho unless renamed · 8) the first habit is still a gift without its screen (the owner wants it for a tutorial
  later): `finishOnboarding` ticks it (`actions.completeHabit`), so Home
  opens with its energy already in the bar · 9) `StreakGoal` (mockup R1 in design/mockups/ronda2):
  Paucho asks "¿Cuántos días seguidos nos tomamos un mate?" over the casita lot, 7 / 14 / 30 days,
  nothing preselected, «¡Me comprometo!» → `streakGoal` (the goal ladder is in "Racha" above).
  The old blue "¡Jueves genial!" Día 1 card is gone.
  Naming the dog comes later, not in onboarding. Art brief: Claude Doc "Gauchito — Escena del mate (onboarding)"
  (https://claude.ai/code/artifact/a95a438f-5c51-43af-8984-69abcb3ff50b, tab "Para pegar en
  ChatGPT" is the brief); the owner generates the art with ChatGPT from `kit_escena_mate/`.
  The 25 poses arrived 2026-10-08 in `escena_mate/` (local only): A = plano general
  1024×1536 (cebando, sorbo, "ahh", te mira), B = plano medio 1254×1254 with
  `_cerrada`/`_abierta` (+ `_parpadeo` for b2/b3); variants are pixel-aligned.
  `design/tools/import_mate_scene.py` cleans the halos. The A poses no longer play in the onboarding (the scene
  was removed 2026-12-22); the B ones are `Medio` and `PauchoTalk`.

## Art

- Web-ready art is in `app/public/a/*.webp`, generated by `design/tools/import_assets.py`
  from the artist's delivery `guachito_assets/` — **which is not in git** (local on
  the owner's Mac, as are `design/source/` and the reference image). In a cloud
  session you can use the existing webp files but cannot regenerate them.
- The artist's full-body poses, items, icons and illustrations are good. Their modular
  rig parts don't rebuild the character, so the Rive file is pose-swap + eyelids.
- Rive: `app/public/rive/guachito.riv`, built in the Rive desktop app ("Gauchito v1")
  through its local MCP server — only available on the owner's Mac. Free-plan exports
  drop view models, so the app plays the animations by name (`RiveGauchito.tsx`).
  See `design/rive/README.md`.

## Checks

- Before calling work done: `cd app && npm run verify` (tsc -b, lint, tests, build; fails on any failure).
- `cd app && npx tsc -b && npm run build`
- Hidden test menu: tap the Home greeting 5 times, or open with `?test`. "Ver el onboarding"
  replays it without saving anything.
- Tests (`npm test`, Vitest, TZ pinned to Europe/Madrid): `src/game/rules.test.ts` (the rules), `simulation.test.ts`
  (seeded players over 60 days + the pacing report, tunable ranges at its top), `errorLog.test.ts`. The game reads
  time only through `src/game/clock.ts` (`now()`; tests move it with `setClock`).
- Error log for iPhone testing: `src/game/errorLog.ts` keeps the last 30 failures in `gauchito.v2.errors`; see it in
  Ajustes → Errores (copy / borrar); the test menu's «Algo se ve mal» adds a note. `postErrorLogToWorker` is not wired.
