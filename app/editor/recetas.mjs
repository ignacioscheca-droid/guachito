// How to get to each screen in the real app: a save to open with, and what to tap. One list
// per screen of pantallas.json, one entry per state: [label, async (t) => …, focus?].
// `t` is in capturar.mjs. A step that finds nothing fails, and the Editor then says that the
// screen can't be reached any more.
export const HOY = '2026-12-22' // a Tuesday, always the same: only the app changes the captures
const TODO = ['inicio', 'encargos', 'paucho', 'casita', 'areas', 'aventuras']
const HABITOS = ['levantarme', 'agua', 'ejercicio', 'leer', 'c1', 'dormir', 'dientes']
const semana = (n) => ({ kind: 'week', times: n })
const plan = (p) => ({ times: 1, when: { kind: 'daily' }, moment: 'any', ...p })

export const dia = (n) => {
  const d = new Date(`${HOY}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** A save with `dias` days together (today counts), today's first habit done. */
export function partida({ dias = 1, hechos = ['levantarme'], ...mas } = {}) {
  const pasados = Array.from({ length: dias - 1 }, (_, i) => dia(i - dias + 1))
  return {
    version: 2, onboarded: true, name: 'Paucho', playerName: 'Sofi', aboutYou: { areas: ['rutina', 'calma'] }, streakGoal: 14,
    habits: HABITOS, customHabits: [{ id: 'c1', name: 'Un rato sin pantallas con los míos', emoji: '🏡' }],
    habitPlans: { agua: plan({ times: 4 }) },
    mates: [...pasados, HOY],
    completions: { ...Object.fromEntries(pasados.map((d) => [d, ['levantarme']])), ...(hechos.length ? { [HOY]: hechos } : {}) },
    energy: 10 * hechos.length, coins: 85, ...mas,
  }
}
const avanzada = (mas) => partida({ dias: 12, jobsDone: 1, unlocked: TODO, room: ['cama_1'], placed: { cama: 'cama_1' }, ...mas })
const taller = (mas) => avanzada({ jobsDone: 4, dog: { arrived: true, name: 'Lucero' }, ...mas })
const viaje = (mas) => taller({ jobsDone: 6, ...mas })
const HORA = 3_600_000
/** Working since 3 hours ago (`t.ahora` is the game's clock when it opens). */
const trabajando = (t, horas = 3) => ({ status: 'working', startedAt: t.ahora - horas * HORA })

// ── onboarding: each step goes on from the one before
const intro = async (t) => { await t.abrir(null, { intro: true }); await t.js(() => document.querySelector('.opening__video').dispatchEvent(new Event('playing'))); await t.pasa(1500) }
const nombre = async (t) => { await t.abrir(null); await t.pasa(3000) }
const presentacion = async (t) => { await nombre(t); await t.boton(); await t.pasa(6000) }
const jugador = async (t) => { await presentacion(t); await t.boton(); await t.pasa(3000) }
const mate = async (t) => { await jugador(t); await t.escribe('.mi--player input', 'Sofi'); await t.boton(); await t.pasa(1500) }
const cebado = async (t) => { await mate(t); await t.ceba() }
const contame = async (t) => { await cebado(t); await t.boton(); await t.pasa(5000) }
const areas = async (t) => { await contame(t); await t.boton(); await t.pasa(2000) }
const sueno = async (t) => { await areas(t); await t.toca('.mq-opt', 3); await t.toca('.mq-opt', 6); await t.boton(); await t.pasa(2000) }
const actividad = async (t) => { await sueno(t); await t.toca('.mq-opt', 1); await t.pasa(2500) }
const postergar = async (t) => { await actividad(t); await t.toca('.mq-opt', 1); await t.pasa(2500) }
const elegir = async (t) => { await postergar(t); await t.toca('.mq-opt', 3); await t.boton(); await t.pasa(6000) }
const agua = async (t) => { await elegir(t); await t.toca('.pick', 0); await t.pasa(600) }
const guardar = async (t) => { await t.toca('.bsheet .btn--gold'); await t.pasa(600) }
const ejercicio = async (t) => { await agua(t); await guardar(t); await t.toca('.pick', 1); await t.pasa(600) }
const queDias = async (t) => {
  await ejercicio(t)
  await t.toca('.bsheet .seg button', 1)
  await t.pasa(300)
}
const propio = async (t) => { await queDias(t); await guardar(t); await t.toca('.pick--new'); await t.pasa(600) }
const elegidos = async (t) => { await queDias(t); await guardar(t) }
const armando = async (t) => { await elegidos(t); await t.boton(); await t.pasa(1200) }
const elPlan = async (t) => { await armando(t); await t.pasa(6000) }
const meta = async (t) => { await elPlan(t); await t.boton(); await t.pasa(3000) }

// ── Home
const inicio = (save, ms = 3500) => async (t) => { await t.abrir(typeof save === 'function' ? save(t) : save); await t.pasa(ms) }
const editar = async (t) => { await inicio(avanzada())(t); await t.toca('.hchip[aria-label="Editar hábitos"]'); await t.pasa(600) }
const editarUno = (n) => async (t) => { await editar(t); await t.toca('.hrowlist', 2); await t.pasa(600); if (n != null) { await t.toca('.bsheet .seg button', n); await t.pasa(300) } }
const saltar = async (t) => { await inicio(avanzada())(t); await t.toca('.hrow__skip', 1); await t.pasa(1500) }
const bloqueada = (n) => async (t) => { await inicio(partida())(t); await t.toca('.nav5 button', n); await t.pasa(8000) }
const llena = async (t) => { await inicio(partida({ dias: 3, jobsDone: 1, hechos: ['levantarme', 'ejercicio'], unlocked: ['inicio', 'encargos', 'casita'], room: ['cama_1'], pushAsk: { times: 3, last: null } }))(t); await t.toca('.hrow .hcard', 0); await t.pasa(9000) }
const vaAConstruir = async (t) => { await llena(t); await t.toca('.ptalk'); await t.pasa(9000) }
const lista = (jobsDone, mas) => inicio(avanzada({ jobsDone, work: { status: 'done', startedAt: null }, ...mas }), 9000)
const muestra = (j, mas) => async (t) => { await lista(j, mas)(t); await t.boton(); await t.pasa(12000) }
const sigue = async (t) => { await muestra(1)(t); await t.toca('.ptalk'); await t.pasa(1500) }
const areaLista = async (t) => { await muestra(2)(t); await t.toca('.ptalk'); await t.pasa(4000) }

// ── racha
const manana = (mas) => { const s = avanzada({ dias: 5, hechos: [], ...mas }); s.mates = s.mates.filter((d) => d !== HOY); return s }
const conTermo = () => { const s = manana({ dias: 7, termos: 1, streakGoal: null }); s.mates = s.mates.filter((d) => d !== dia(-1)); delete s.completions[dia(-1)]; return s }
const sinDias = (dias, faltan) => { const s = manana({ dias: dias + faltan + 1 }); for (let i = 1; i <= faltan; i++) { s.mates = s.mates.filter((d) => d !== dia(-i)); delete s.completions[dia(-i)] } return s }
const premio = async (t) => { await inicio(manana({ dias: 7, streakGoal: 7 }), 1500)(t); await t.ceba(); await t.boton(); await t.pasa(8000) }

// ── tabs
const tab = (n, save, ms = 3500) => async (t) => { await inicio(save)(t); await t.toca('.nav5 button', n); await t.pasa(ms) }
const [MAPA, ENCARGOS, , PAUCHO, CASITA] = [0, 1, 2, 3, 4]
const encargos = tab(ENCARGOS, avanzada({ dias: 2, unlocked: ['inicio', 'encargos'] , jobsDone: 0, hechos: [], room: [], placed: {} }))
const cobrar = async (t) => { await inicio(avanzada({ dias: 2, unlocked: ['inicio', 'encargos'], jobsDone: 0, hechos: ['levantarme', 'leer', 'dormir', 'dientes'], energy: 10, room: [], placed: {} }))(t); await t.toca('.nav5 button', ENCARGOS); await t.pasa(3500) }
const viajes = (mas) => async (t) => { await inicio(typeof mas === 'function' ? viaje(mas(t)) : viaje(mas))(t); await t.toca('.nav5 button', MAPA); await t.pasa(1500); await t.toca('.mapa .seg button', 1); await t.pasa(1500) }
const volvio = async (t) => { await viajes({ work: { status: 'done', startedAt: null } })(t); await t.toca('.mapa--viajes .btn--gold'); await t.pasa(2500) }
const duo = async (t) => { await tab(PAUCHO, avanzada())(t); await t.js(async () => (await import('/src/game/duo.ts')).setDemo(true)); await t.pasa(800) }
const invitado = async (t) => { await inicio(avanzada())(t); await t.js(async () => { const d = await import('/src/game/duo.ts'); await d.setDemo(true); d.demoIncomingInvite() }); await t.pasa(9000) }
const recalentar = async (t) => { await duo(t); await t.toca('.duo-chunk--gold'); await t.pasa(9000) }
const casitaNueva = tab(CASITA, avanzada({ room: [], placed: {}, coins: 30 }), 6000)
const senala = async (t) => { await casitaNueva(t); await t.boton(); await t.pasa(6000) }
const tienda = (n, mas) => async (t) => { await tab(CASITA, taller({ dias: 20, coins: 400, ...mas }), 2500)(t); await t.toca('.shopstrip__tabs button', n); await t.pasa(600) }
const seAbre = (u, mas) => inicio(avanzada({ dias: 9, jobsDone: 5, dog: { arrived: true, name: 'Lucero' }, unlockQueue: [u], ...mas }), 2500)
const perro = (ms) => inicio(avanzada({ jobsDone: 4, dog: { arrived: true, name: '' } }), ms)
const avisar = async (t) => {
  await inicio(avanzada())(t)
  await t.toca('.home__gear'); await t.pasa(400)
  await t.toca('.settings .btn--ghost'); await t.pasa(400)
  await t.dice('.testmenu button', '¿Te aviso?'); await t.pasa(1500)
}
const ajustes = (mas) => async (t) => { await inicio(avanzada(mas))(t); await t.toca('.home__gear'); await t.pasa(600) }

export const RECETAS = {
  intro: [['El video', intro], ['Si el video no arranca solo', async (t) => { await t.abrir(null, { intro: true }); await t.pasa(2000) }]],
  nombre: [['Pantalla', nombre]],
  presentacion: [['Pantalla', presentacion]],
  jugador: [['Pantalla', jugador]],
  mate: [['Antes de deslizar', mate], ['Mate cebado', cebado]],
  contame: [['Pantalla', contame]],
  'pregunta-areas': [['Pantalla', areas]],
  'pregunta-sueno': [['Pantalla', sueno]],
  'pregunta-actividad': [['Pantalla', actividad]],
  'pregunta-postergar': [['Pantalla', postergar]],
  habitos: [['Sin elegir', elegir], ['Cuánta agua', agua], ['Cuánto ejercicio', ejercicio], ['Qué días', queDias], ['Crear uno propio', propio], ['Con hábitos elegidos', elegidos]],
  armando: [['Pantalla', armando]],
  plan: [['Ejemplo de plan', elPlan]],
  meta: [['Pantalla', meta]],

  inicio: [
    ['Primer día', inicio(partida())],
    ['Por momentos del día', inicio(avanzada({
      habitPlans: { agua: plan({ times: 4 }), ejercicio: plan({ when: semana(3) }), leer: plan({ when: { kind: 'days', days: [2, 4] } }), dormir: plan({ moment: 'night' }), levantarme: plan({ moment: 'morning' }), dientes: plan({ moment: 'morning' }) },
      completions: { [dia(-1)]: ['levantarme', 'ejercicio'], [HOY]: ['levantarme'] },
    }))],
  ],
  'hoy-no': [['Dejás uno para otro día', saltar], ['La lista de los de hoy no', async (t) => { await saltar(t); await t.toca('.hchip[aria-label="Hoy no"]'); await t.pasa(600) }]],
  editar: [['Tus hábitos', editar], ['Editar uno', editarUno()], ['Veces por semana', editarUno(2)], ['Algunos días', editarUno(1)], ['Elegir de la lista', async (t) => { await editar(t); await t.toca('.bsheet .btn--light'); await t.pasa(600) }]],
  agregar: [['Pantalla', async (t) => { await inicio(avanzada())(t); await t.toca('.hcard--add'); await t.pasa(600) }]],
  hechos: [['Pantalla', async (t) => { await inicio(avanzada({ hechos: ['levantarme', 'ejercicio'] }))(t); await t.toca('.hchip[aria-label="Hechos hoy"]'); await t.pasa(600) }]],
  'todo-hecho': [['Pantalla', inicio((t) => avanzada({ hechos: [...HABITOS, 'agua', 'agua', 'agua'], energy: 0, work: trabajando(t) }), 7000)]],
  bloqueada: [['Mapa', bloqueada(MAPA)], ['Encargos', bloqueada(ENCARGOS)], ['Paucho', bloqueada(PAUCHO)], ['Casita', bloqueada(CASITA)]],

  barra: [['Te agradece', llena], ['Qué va a construir', vaAConstruir], ['Sale a trabajar', async (t) => { await vaAConstruir(t); await t.toca('.ptalk .btn'); await t.pasa(1500) }]],
  trabajando: [['Lista para empezar', inicio(avanzada({ energy: 30, work: { status: 'ready', startedAt: null } }))], ['Trabajando', inicio((t) => avanzada({ energy: 0, work: trabajando(t) }))]],
  'obra-lista': [['Te recibe', lista(1)], ['Te la muestra', muestra(1)], ['Lo que sigue', sigue]],
  'area-lista': [['El título', areaLista], ['Qué viene ahora', async (t) => { await areaLista(t); await t.pasa(14000) }]],
  'nombres-obras': [['Pantalla', inicio(avanzada())]],

  'mate-diario': [
    ['Cebado', async (t) => { await inicio(manana(), 1500)(t); await t.ceba() }],
    ['Antes de cebar', inicio(manana(), 1500)],
    ['Con un día cubierto por el termo', async (t) => { await inicio(conTermo(), 1500)(t); await t.ceba() }],
  ],
  'meta-racha': [['El premio', premio], ['La próxima meta', async (t) => { await premio(t); await t.boton(); await t.pasa(8000) }]],
  recalentar: [['Pantalla', inicio(sinDias(6, 2), 8000)]],
  vuelta: [['Pantalla', inicio(sinDias(6, 9), 8000)]],

  encargos: [['Un día cualquiera', encargos], ['Con encargos para cobrar', cobrar], ['Recién cobrado', async (t) => { await cobrar(t); await t.toca('.ecard__cobrar'); await t.pasa(2500) }]],
  'encargos-dia': [['Un día cualquiera', encargos]],
  'encargos-semana': [['Un día cualquiera', encargos]],

  estancia: [
    ['El camino', tab(MAPA, taller()), '.atile--now,[class*=--now],[class*=--current]'],
    ['Mirar un área terminada', async (t) => { await tab(MAPA, taller())(t); await t.toca('.mapa--estancia .btn--light'); await t.pasa(600) }],
  ],
  viajes: [
    ['Juntando energía', viajes()],
    ['Listo para salir', viajes({ work: { status: 'ready', startedAt: null }, energy: 50 })],
    ['De viaje', viajes((t) => ({ energy: 0, work: trabajando(t) }))],
    ['Ya volvió', viajes({ jobsDone: 7 })],
  ],
  'en-viaje': [
    ['El viaje', async (t) => { await inicio(viaje({ energy: 0, work: trabajando(t) }))(t); await t.toca('.pbar'); await t.pasa(1500) }],
    ['Inicio, mientras viaja', inicio((t) => viaje({ energy: 0, work: trabajando(t) }))],
  ],
  'vuelta-viaje': [['Te cuenta', volvio], ['Le contestás', async (t) => { await volvio(t); await t.toca('.story .chip'); await t.pasa(3000) }]],

  paucho: [['Con varios días', tab(PAUCHO, avanzada())], ['Recién abierta', tab(PAUCHO, avanzada({ dias: 3 }))]],
  'de-a-dos': [['Con amigos', duo, '.duo'], ['Le avisaste', async (t) => { await duo(t); await t.dice('.duo-chunk', 'Avisale'); await t.pasa(600) }, '.duo']],
  invitar: [['Invitar', async (t) => { await duo(t); await t.toca('.duo-row--inv'); await t.pasa(600) }]],
  aceptar: [['La invitación', invitado], ['Aceptada', async (t) => { await invitado(t); await t.toca('.duo-full .btn--gold'); await t.pasa(8000) }]],
  'recalentar-dos': [['Se enfrió', recalentar], ['Recalentada', async (t) => { await recalentar(t); await t.toca('.duo-full .btn--gold'); await t.pasa(8000) }]],

  'casita-primera': [['Te pide ayuda', casitaNueva], ['Señala la cama', senala], ['Te agradece', async (t) => { await senala(t); await t.toca('.scard'); await t.pasa(5000) }]],
  tienda: [['Cama', tienda(0)], ['Mesa', tienda(1)], ['Paredes', tienda(2)], ['Ventana', tienda(3)], ['Piso', tienda(4)], ['Paucho', tienda(5)]],
  'tienda-no': [
    ['No alcanzan las herraduras', tab(CASITA, taller({ coins: 5 }), 5000)],
    ['Algo que todavía no se puede', async (t) => { await tienda(0, { dias: 12 })(t); await t.toca('.scard:has(.scard__star)'); await t.pasa(5000) }],
  ],

  desbloqueo: [['Encargos', seAbre('encargos')], ['Casita', seAbre('casita')], ['Paucho', seAbre('paucho')], ['Mapa', seAbre('areas')], ['Viajes', seAbre('aventuras', { jobsDone: 6 })]],
  perro: [
    ['El nombre', async (t) => { await perro(1500)(t); await t.toca('.perro'); await t.pasa(8000) }],
    ['Bienvenido', async (t) => { await perro(1500)(t); await t.toca('.perro'); await t.pasa(8000); await t.escribe('.perro__form input', 'Lucero'); await t.envia('.perro__form'); await t.pasa(1500) }],
    ['Asoma', async (t) => { await perro(1000)(t); for (let i = 0; i < 40 && !(await t.hay('.perro--mira')); i++) await t.pasa(100) }],
  ],
  avisar: [['Pregunta', avisar], ['Si no se pudo', async (t) => { await avisar(t); await t.toca('.unlock__box .btn--gold'); await t.espera(400); await t.pasa(600) }]],
  ajustes: [['Sin avisos activados', ajustes()], ['Con avisos activados', ajustes({ pushSubscription: '{"endpoint":"…"}' })]],
}

/** Notifications aren't a screen of the app: a drawn one, whose text is each of its lines. */
export const AVISO = (icono) =>
  `<div class="screen" style="height:844px;background:linear-gradient(#8cc6f2,#f7dfae);padding:250px 14px 0"><div style="display:flex;gap:12px;align-items:center;background:#fffdf8;border-radius:22px;padding:14px;text-align:left"><img src="a/g_avatar.webp" style="width:44px;height:44px;border-radius:11px;object-fit:cover;background:#f2b33d" alt=""><div><b style="display:block">Paucho ${icono}</b><span data-slot="1"></span></div></div></div>`
export const AVISOS = { 'aviso-dia': '☀️', 'aviso-tarde': '🧉', 'aviso-noche': '🌙' }
/** Where Paucho's lines show: in the field, or up close. */
export const FRASES = { campo: inicio(avanzada()), cerca: lista(1) }
