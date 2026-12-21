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
  onTap?: () => void
}

const url = (src: string) => art('estancia/' + src)

// Preload only the next changes. Keep the same DOM nodes for common layers
// so the clouds, swing and windmill don't restart when a job finishes.
export function Estancia({ scene, built, reveal, idle, onTap }: Props) {
  useEffect(() => {
    for (const layer of scene.layers) {
      if (!layer.stages.includes(built) && layer.stages.includes(built + 1)) {
        new Image().src = url(layer.src)
      }
    }
  }, [scene, built])

  return <>
    {scene.layers.map(({ id, src, stages, x, y, w, h, pivot, anim }) => {
      const paucho = id.includes('_g_')
      if (!idle && (paucho || id.endsWith('_sombra_paucho'))) return null
      const before = stages.includes(built)
      const after = reveal ? stages.includes(built + 1) : before
      if (!before && !after) return null
      const change = before === after ? '' : before ? ' estancia--out' : ' estancia--in'
      return (
        <div key={id} className={'estancia' + change}
          style={{ left: x / 10.24 + '%', top: y / 15.36 + '%', width: w / 10.24 + '%', height: h / 15.36 + '%' }}>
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
