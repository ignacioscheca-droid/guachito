import { useEffect } from 'react'
import { art } from '../game/content'
import type { Area } from '../game/journey'
import './estancia.css'

type Scene = NonNullable<Area['scene']>
type Props = {
  scene: Scene
  built: number
  reveal: boolean
  idle: boolean
  adopting?: boolean
  onTap?: () => void
}

const url = (src: string) => art('estancia/' + src)

// Preload only the next changes. Keep the same DOM nodes for common layers
// so the clouds, swing and windmill don't restart when a job finishes.
export function Estancia({ scene, built, reveal, idle, adopting, onTap }: Props) {
  useEffect(() => {
    for (const layer of scene.layers) {
      if (!layer.stages.includes(built) && layer.stages.includes(built + 1)) {
        new Image().src = url(layer.src)
      }
    }
  }, [scene, built])

  // Attached parts scale around the same point as their parent, even though
  // each sprite still has its own local pivot for the idle animation.
  const attachments: Record<string, string> = {
    spin: 'a3_molino1', front: 'a2_taller1', side: 'a2_taller1',
    fire1: 'a1_fogon1', fire2: 'a1_fogon1', fire3: 'a1_fogon1',
  }
  return <>
    {scene.layers.map(({ id, src, stages, x, y, w, h, pivot, anim }) => {
      const paucho = id.includes('_g_')
      if (!idle && (paucho || id.endsWith('_sombra_paucho'))) return null
      // The close-up supplies its own kennel and puppy during adoption.
      if (adopting && (anim === 'puppy' || id.startsWith('a2_cucha') || id === 'a2_sombra_cucha' || id === 'a2_sombra_perro')) return null
      const before = stages.includes(built)
      const after = reveal ? stages.includes(built + 1) : before
      if (!before && !after) return null
      const entrance = anim === 'train' ? ' estancia--arrive' : ' estancia--in'
      const change = before === after ? '' : before ? ' estancia--out' : entrance
      const parent = attachments[anim] && scene.layers.find(layer => layer.id === attachments[anim])
      const origin = parent
        ? `${100 * (parent.x + parent.w / 2 - x) / w}% ${100 * (parent.y + parent.h - y) / h}%`
        : anim === 'swing' ? '50% 4%' : undefined
      const still = paucho || anim === 'horse' || anim === 'puppy' || anim === 'bucket' || id.includes('_sombra_')
      return (
        <div key={id} className={'estancia' + change + (still ? ' estancia--still' : '')}
          style={{ transformOrigin: origin, left: x / 10.24 + '%', top: y / 15.36 + '%', width: w / 10.24 + '%', height: h / 15.36 + '%' }}>
          <img alt="" draggable={false} src={url(src)}
            className={anim ? 'estancia-' + anim : undefined}
            style={{ transformOrigin: pivot[0] * 100 + '% ' + pivot[1] * 100 + '%' }}
          />
          {paucho && onTap && <button aria-label="Saludar a Paucho" onClick={onTap} />}
        </div>
      )
    })}
  </>
}
