import { useEffect, useState, type ReactNode } from 'react'
import { art } from '../game/content'
import { optionArt, roomOption } from '../game/room'
import type { GameState } from '../game/store'
import { Paucho } from './Paucho'
import './casita.css'

export type PauchoRoomPose = 'parado' | 'festeja' | 'senala'
type Props = {
  placed: GameState['placed']
  outfit: GameState['outfit']
  dressing: boolean
  fresh?: string | null
  pose: PauchoRoomPose
  dog: boolean
  onTap: (slot: string) => void
  say?: string | null
  sayAction?: ReactNode
  onSayTap?: () => void
  children?: ReactNode
}

// Percentage boxes on the clean plate, painted from the wall towards the viewer.
type Box = [left: number, top: number, width: number, height: number]
const layout: Record<string, Box> = {
  cuadro: [18, 15, 17, 17],
  reloj: [38, 17, 12, 14],
  pared: [2, 15, 14, 25],
  accesorio: [18, 34, 10, 11],
  perchero: [31, 32, 18, 11],
  planta: [61, 26, 12, 12],
  estante: [31, 43, 20, 20],
  guardado: [3, 47, 24, 21],
  adorno: [6, 39, 10, 11],
  cama: [52, 39, 45, 37],
  asiento: [23, 55, 22, 23],
  pie: [77, 65, 22, 17],
  mesa: [1, 62, 25, 23],
  mesa_top: [14, 59, 9, 8],
  mate: [9, 60, 6, 8],
  termo: [3, 53, 7, 14],
}
const bedParts = ['ropa', 'manta', 'almohada']
const tableParts = ['mesa_top', 'mate', 'termo']

function Pet({ cat = false }: { cat?: boolean }) {
  const [nap, setNap] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setNap(!nap), nap ? 16000 : 26000)
    return () => clearTimeout(timer)
  }, [nap])
  const sprite = cat ? (nap ? 'michi_duerme' : 'michi_sentado') : nap ? 'perro_room_duerme' : 'perro_room_a'
  return (
    <img
      className={cat ? 'casita-cat' : 'casita-dog'}
      src={art(sprite)}
      alt={cat ? 'Michi' : 'Perro'}
      onClick={() => setNap(false)}
    />
  )
}

export function RoomScene({ placed, outfit, dressing, fresh, pose, dog, onTap, say, sayAction, onSayTap, children }: Props) {
  const bed = roomOption(placed.cama)
  const table = roomOption(placed.mesa)
  const [tapped, setTapped] = useState('')
  function piece(slot: string, box?: Box) {
    const o = roomOption(placed[slot])
    if (!o || o.slot !== slot) return null
    const style = box && { left: box[0] + '%', top: box[1] + '%', width: box[2] + '%', height: box[3] + '%' }
    return (
      <button
        key={o.id}
        aria-label={o.name}
        className={
          'rpiece campo-' +
          slot +
          (o.id === 'mesa_top_1' ? ' radio' : '') +
          (tapped === slot ? ' rpiece--tap0' : fresh === o.id ? ' rpiece--fresh' : '')
        }
        style={style}
        onClick={() => {
          setTapped(slot)
          onTap(slot)
        }}
        onAnimationEnd={() => setTapped('')}
      >
        <img src={art(optionArt(o))} alt="" />
      </button>
    )
  }
  return (
    <div className={'rscene' + (dressing ? ' fitting' : '')}>
      <div className="rscene__stage">
        <div className="campo" inert={dressing}>
          <img className="rscene__base" src={art('casita/campo')} alt="" />
          {placed.alfombra && <img className="campo-rug" src={art('room_' + placed.alfombra)} alt="" />}
          {Object.entries(layout).map(([slot, box]) => {
            if (slot === 'cama' && bed)
              return (
                <div key="bed" className={'campo-bed bed-' + bed.k}>
                  {piece('cama')}
                  {bedParts.map((part) => piece(part))}
                </div>
              )
            if (tableParts.includes(slot)) {
              if (!table) return null
              return piece(slot, [box[0], box[1] + (table.k === 3 ? 1 : 2) + (slot === 'mesa_top' ? 1.5 : 0), box[2], box[3]])
            }
            if (slot === 'adorno' && !placed.guardado) return piece(slot, [84, 28, 10, 11])
            if (placed.estante === 'estante_1' && slot === 'estante') return piece(slot, [31, 44, 19, 12])
            return piece(slot, box)
          })}
          {placed.alfeizar === 'alfeizar_3' && <Pet cat />}
          {dog && <Pet />}
          {dog && placed.plato && <img className="campo-dish" src={art('room_' + placed.plato)} alt="" />}
        </div>
        <div className={'campo-person ' + (pose === 'festeja' ? 'paucho--hop' : '')}>
          <Paucho outfit={outfit} />
        </div>
        {say && (
          <span key={say} className={'rscene__say' + (onSayTap ? ' rscene__say--tap' : '')} onClick={onSayTap}>
            {say}
            {sayAction}
          </span>
        )}
      </div>
      {children}
    </div>
  )
}
