import { LEVELS } from './friendship'

export const ROOM_TABS = [
  { id: 'cama', name: 'Descanso', icon: 'ui_tab_cama' },
  { id: 'mesa', name: 'Mobiliario', icon: 'ui_tab_mesa' },
  { id: 'personal', name: 'Objetos personales', icon: 'casita/mate_1' },
  { id: 'pared', name: 'Decoración', icon: 'ui_tab_pared' },
] as const

export type RoomTab = typeof ROOM_TABS[number]['id']

export type RoomSource =
  | { kind: 'coins'; price: number }
  | { kind: 'premium'; price: number }
  | { kind: 'friend'; level: string }

export type RoomOption = { id: string; slot: string; k: 1 | 2 | 3; name: string; source: RoomSource }

export type RoomSlot = { id: string; name: string; tab: RoomTab; options: RoomOption[]; needsDog?: boolean }

const coins = (price: number): RoomSource => ({ kind: 'coins', price })
const premium = (price: number): RoomSource => ({ kind: 'premium', price })
const friend = (level: string): RoomSource => ({ kind: 'friend', level })

function slot(id: string, name: string, tab: RoomTab, opts: [string, RoomSource][], needsDog = false): RoomSlot {
  return { id, name, tab, needsDog, options: opts.map(([n, source], i) => ({ id: `${id}_${i + 1}`, slot: id, k: (i + 1) as 1 | 2 | 3, name: n, source })) }
}

export const ROOM_SLOTS: RoomSlot[] = [
  slot('cama', 'Cama', 'cama', [['Catre', coins(30)], ['Con cajones', coins(140)], ['Estancia', premium(260)]]),
  slot('ropa', 'Ropa de cama', 'cama', [['Sábanas', coins(25)], ['Acolchado', coins(85)], ['Lino bordado', premium(200)]]),
  slot('almohada', 'Almohadas', 'cama', [['Algodón', coins(15)], ['Terracota', coins(45)], ['Borlas', premium(110)]]),
  slot('manta', 'Manta', 'cama', [['Lana', coins(35)], ['Matra', coins(95)], ['Alpaca', premium(210)]]),
  slot('pie', 'Pie de cama', 'cama', [['Cajón', coins(40)], ['Baúl', coins(100)], ['Baúl de cuero', coins(180)]]),
  slot('mesa', 'Mesa', 'mesa', [['Tablones', coins(50)], ['Mantel', coins(120)], ['Truco', premium(250)]]),
  slot('asiento', 'Asiento', 'mesa', [['Banquito', coins(30)], ['Silla de paja', coins(90)], ['Mecedora', premium(220)]]),
  slot('estante', 'Estantería', 'mesa', [['Repisa', coins(40)], ['Biblioteca', coins(110)], ['Tallada', premium(240)]]),
  slot('guardado', 'Almacenamiento', 'mesa', [['Cajonera', coins(65)], ['Cómoda', coins(135)], ['Aparador', premium(270)]]),
  slot('mate', 'Mate', 'personal', [['Calabaza', coins(15)], ['Madera', coins(50)], ['Plata', premium(160)]]),
  slot('termo', 'Termo', 'personal', [['Clásico', coins(15)], ['Acero', coins(65)], ['Cuero', premium(180)]]),
  slot('mesa_top', 'Objeto de mesa', 'personal', [['Radio', coins(95)], ['Cartas', coins(50)], ['Libreta', friend('Compañeros')]]),
  slot('pared', 'Instrumento', 'personal', [['Guitarra', coins(80)], ['Bombo', coins(120)], ['Acordeón', coins(180)]]),
  slot('accesorio', 'Accesorio gauchesco', 'personal', [['Lazo', coins(25)], ['Boleadoras', coins(70)], ['Rebenque', coins(110)]]),
  slot('cuadro', 'Cuadros', 'pared', [['Molino', coins(50)], ['Tejido', coins(80)], ['Caballos', coins(130)]]),
  slot('reloj', 'Reloj', 'pared', [['Almanaque', coins(30)], ['Redondo', coins(100)], ['Péndulo', premium(240)]]),
  slot('planta', 'Plantas', 'pared', [['Potus', coins(40)], ['Cactus', coins(40)], ['Malvón', coins(30)]]),
  slot('adorno', 'Adornos', 'pared', [['Vasija', coins(35)], ['Caballito', coins(60)], ['Gramófono', premium(240)]]),
  slot('perchero', 'Perchero', 'pared', [['Sombrero', coins(20)], ['Ganchos', coins(80)], ['Tallado', friend('Compadres')]]),
]

export const roomOption = (id: string) => ROOM_SLOTS.flatMap((s) => s.options).find((o) => o.id === id)

/** The first purchase, forced the day the casita opens. */
export const FIRST_BED = 'cama_1'

/** What an option costs in herraduras (0: it is given, once its friendship arrives). */
export const priceOf = (o: RoomOption) => (o.source.kind === 'coins' || o.source.kind === 'premium' ? o.source.price : 0)

export const friendDays = (level: string) => LEVELS.find((l) => l.name === level)?.days ?? Infinity

export const optionArt = (o: RoomOption) => 'casita/' + o.id

/** The old build's six things, refunded when a save from it loads (the bed is kept as the catre). */
export const LEGACY_ROOM: Record<string, number> = { matra: 40, mesita: 50, baul: 60, cuadro: 70, estante: 80 }
