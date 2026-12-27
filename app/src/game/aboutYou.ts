// "Contame un poco de vos": the onboarding questionnaire. You choose three areas, answer one
// question about each, and every answer proposes a habit: that is the whole plan (buildPlan).
// Wellness wording only, nothing about symptoms. The answers stay on the phone.
// The owner edits this table in the «Editor de Gauchito» (tab «Hábitos por respuesta»); what he
// changes there is brought here when he asks.
import { FIRST_HABIT_GIFT, PROPOSED } from './content'
import { DEFAULT_PLAN, tidy, type HabitPlan } from './plans'

/** `areas` → the three chosen, in order; an area's id → its answer's id. (Saves from before keep other questions too.) */
export type AboutYou = Record<string, string[]>

export type Answer = { id: string; emoji: string; label: string; /** The habit it proposes… */ habit: string; /** …when it isn't with its usual plan. */ plan?: Partial<HabitPlan> }
export type Area = {
  id: string
  emoji: string
  label: string
  /** The heading of its habits in the plan. */
  goal: string
  /** «También son para…», in the sheets that offer others. */
  short: string
  question: string
  answers: Answer[]
  /** The one that joins the answer's when this is the first area. */
  extra: string
  /** More to offer when you swap or add one. */
  more: string[]
}

export const AREAS_TO_PICK = 3
export const AREAS: Area[] = [
  {
    id: 'dormir',
    emoji: '😴',
    label: 'Dormir mejor',
    goal: 'Para dormir mejor',
    short: 'Dormir',
    question: '¿Qué te corre la hora de dormir?',
    answers: [
      { id: 'celular', emoji: '📱', label: 'Me quedo con el celular', habit: 'mate' },
      { id: 'hora', emoji: '🕐', label: 'Se me pasa la hora', habit: 'mi-hora' },
      { id: 'cena', emoji: '🍝', label: 'Ceno tarde', habit: 'cenar' },
      { id: 'cosas', emoji: '🧺', label: 'Sigo con cosas hasta tarde', habit: 'lo-que-falta' },
    ],
    extra: 'ultimo-mate',
    more: ['cargar-lejos'],
  },
  {
    id: 'cuerpo',
    emoji: '💪',
    label: 'Moverme más',
    goal: 'Para moverte más',
    short: 'Moverme',
    question: '¿Cuánto te movés en un día común?',
    answers: [
      { id: 'poco', emoji: '🪑', label: 'Poco, casi siempre en la silla', habit: 'ejercicio' },
      { id: 'algo', emoji: '🚶', label: 'Camino un poco, nada más', habit: 'caminar' },
      { id: 'bastante', emoji: '🧹', label: 'Bastante, de acá para allá', habit: 'estirarme' },
      { id: 'mucho', emoji: '🏃', label: 'Mucho, ya entreno', habit: 'ejercicio', plan: { goal: { n: 20, unit: 'min' }, days: [1, 3, 5] } },
    ],
    extra: 'escalera',
    more: ['bailar', 'sol'],
  },
  {
    id: 'calma',
    emoji: '🍃',
    label: 'Andar más tranqui',
    goal: 'Para andar más tranqui',
    short: 'Tranqui',
    question: '¿Qué te ayuda a bajar un cambio?',
    answers: [
      { id: 'aire', emoji: '🌳', label: 'Salir a tomar aire', habit: 'aire' },
      { id: 'silencio', emoji: '🤫', label: 'Un rato de silencio', habit: 'silencio' },
      { id: 'musica', emoji: '🎶', label: 'La música', habit: 'cancion' },
      { id: 'mate', emoji: '🧉', label: 'Un mate a solas', habit: 'mate-tranqui' },
    ],
    extra: 'ducha',
    more: ['respirar', 'meditar'],
  },
  {
    id: 'foco',
    emoji: '🎯',
    label: 'Ganar foco',
    goal: 'Para ganar foco',
    short: 'Foco',
    question: '¿Qué te cuesta más hoy?',
    answers: [
      { id: 'celular', emoji: '📱', label: 'Soltar el celular', habit: 'sin-celular' },
      { id: 'ordenar', emoji: '🌀', label: 'Ordenar tantas cosas juntas', habit: 'tres-cosas' },
      { id: 'arrancar', emoji: '🐢', label: 'Arrancar lo que dejo para después', habit: 'pendiente' },
      { id: 'leer', emoji: '📚', label: 'Hacerme un rato para leer', habit: 'leer' },
    ],
    extra: 'silenciar-grupo',
    more: ['foco'],
  },
  {
    id: 'rutina',
    emoji: '🌱',
    label: 'Armar una rutina',
    goal: 'Para armar tu rutina',
    short: 'Rutina',
    question: '¿Qué querés ordenar primero?',
    answers: [
      { id: 'manana', emoji: '🌅', label: 'La mañana', habit: 'tender-cama' },
      { id: 'noche', emoji: '🌙', label: 'La noche', habit: 'ropa-manana' },
      { id: 'comidas', emoji: '🍳', label: 'Las comidas', habit: 'cocinar' },
      { id: 'casa', emoji: '🏠', label: 'La casa', habit: 'platos' },
    ],
    extra: 'fruta',
    more: ['agua', 'plantas'],
  },
  {
    id: 'familia',
    emoji: '🏡',
    label: 'Estar más en familia',
    goal: 'Para estar con los tuyos',
    short: 'Familia',
    question: '¿Qué te gustaría más con los tuyos?',
    answers: [
      { id: 'charlar', emoji: '💬', label: 'Charlar sin apuro', habit: 'sobremesa' },
      { id: 'presente', emoji: '👀', label: 'Estar más presente', habit: 'los-mios' },
      { id: 'lejos', emoji: '📞', label: 'Hablar más, los tengo lejos', habit: 'llamar-familia' },
      { id: 'chicos', emoji: '🧸', label: 'Jugar más con los chicos', habit: 'jugar-chicos' },
    ],
    extra: 'foto-grupo',
    more: [],
  },
  {
    id: 'vinculos',
    emoji: '🤝',
    label: 'Ver más a mis amigos',
    goal: 'Para ver más a tus amigos',
    short: 'Amigos',
    question: '¿Qué te gustaría hacer más?',
    answers: [
      { id: 'persona', emoji: '📅', label: 'Verme en persona', habit: 'juntada' },
      { id: 'escribir', emoji: '💌', label: 'Escribirles', habit: 'escribirle' },
      { id: 'contestar', emoji: '💬', label: 'Contestar los mensajes', habit: 'mensaje' },
      { id: 'nueva', emoji: '👋', label: 'Conocer gente nueva', habit: 'vecino' },
    ],
    extra: 'audio',
    more: [],
  },
  {
    id: 'confianza',
    emoji: '🌻',
    label: 'Confiar más en mí',
    goal: 'Para confiar más en vos',
    short: 'Confianza',
    question: '¿Por dónde te gustaría arrancar?',
    answers: [
      { id: 'bien', emoji: '🏅', label: 'Ver lo que hago bien', habit: 'algo-bien' },
      { id: 'tiempo', emoji: '🎸', label: 'Tener tiempo para mí', habit: 'gusto' },
      { id: 'no', emoji: '🙅', label: 'Decir que no más seguido', habit: 'decir-no' },
      { id: 'agradecer', emoji: '🙏', label: 'Agradecer más', habit: 'agradecer' },
    ],
    extra: 'ponerme-algo',
    more: ['feliz'],
  },
]
export const areaById = (id: string) => AREAS.find((a) => a.id === id)

/** The two everyday ones that close every plan, so there's always something easy to tick. */
export const SIMPLE = 'simples'
export const SIMPLE_WINS = [FIRST_HABIT_GIFT, 'dientes']
const MORE_WINS = ['cara', 'agua', 'tender-cama', 'feliz', 'fruta']
/** The heading for a group of the plan. */
export const groupTitle = (group: string) => areaById(group)?.goal ?? 'Victorias simples'

/** One habit of the plan being put together; `group` = an area's id or SIMPLE. */
export type PlanItem = { id: string; group: string; plan: HabitPlan }

/** How a habit is proposed: its usual plan, with what the answer changes. */
export const planForAnswer = (id: string, over?: Partial<HabitPlan>) => tidy({ ...DEFAULT_PLAN, ...PROPOSED[id], ...over })

/** The areas chosen, in order. */
export const areasOf = (a: AboutYou) => (a.areas ?? []).map(areaById).filter((x): x is Area => !!x)

/**
 * The starter plan, always six: the first area gives two (its answer's habit and its extra), the
 * other two give one each, and the simple wins close it.
 */
export function buildPlan(a: AboutYou): PlanItem[] {
  const plan: PlanItem[] = []
  const add = (id: string, group: string, over?: Partial<HabitPlan>) => {
    if (!plan.some((p) => p.id === id)) plan.push({ id, group, plan: planForAnswer(id, over) })
  }
  areasOf(a).forEach((area, i) => {
    const answer = area.answers.find((x) => x.id === a[area.id]?.[0]) ?? area.answers[0]
    add(answer.habit, area.id, answer.plan)
    if (i === 0) add(area.extra, area.id)
  })
  SIMPLE_WINS.forEach((id) => add(id, SIMPLE))
  return plan
}

/** Up to four others of the same kind that aren't in the plan, to swap or to add. */
export function othersOf(group: string, taken: string[]): PlanItem[] {
  const area = areaById(group)
  const from = area ? [...area.answers, { habit: area.extra, plan: undefined }, ...area.more.map((habit) => ({ habit, plan: undefined }))] : MORE_WINS.map((habit) => ({ habit, plan: undefined }))
  const seen = new Set(taken)
  return from
    .filter(({ habit }) => !seen.has(habit) && seen.add(habit))
    .slice(0, 4)
    .map(({ habit, plan }) => ({ id: habit, group, plan: habit === 'agua' && !area ? planForAnswer(habit, { times: 1 }) : planForAnswer(habit, plan) }))
}

/** (for the tests) every habit the table can propose. */
export const proposable = () => [...new Set([...AREAS.flatMap((a) => [...a.answers.map((x) => x.habit), a.extra, ...a.more]), ...SIMPLE_WINS, ...MORE_WINS])]
