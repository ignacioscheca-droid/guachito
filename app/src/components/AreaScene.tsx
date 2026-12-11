import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { art, type Spot } from '../game/content'
import { AREAS, type Area, type Box, type Obra } from '../game/journey'
import type { Slot } from '../game/shop'
import { Paucho, PAUCHO_ASPECT, PAUCHO_FILL, type PauchoPose } from './Paucho'

/**
 * How the obra under way looks: `plan` = not started; `charging` = the bar filling
 * (`progress` 0..1); `working` = Paucho building it (`progress` = the eight hours gone by);
 * `reveal` = the build transition (the pile shakes, dust, the obra pops up).
 */
export type ObraLook = { mode: 'plan' | 'charging' | 'working' | 'reveal'; progress?: number }

type Props = {
  area: number
  /** Obras of the area standing (0..all). */
  built: number
  /** The next obra, drawn as `look` (none when the area is done or Paucho travels). */
  current?: ObraLook | null
  pose?: PauchoPose | null
  outfit?: Partial<Record<Slot, string>>
  celebrateKey?: number
  dog?: boolean
  /**
   * Px from the top of the scene where Home's habit cards begin: the art's `cardsAt` lands
   * there. Defaults to the scene's own bottom.
   */
  cardsTop?: number
  /** Show the art cropped around its obras (Áreas cards) instead of Home's camera. */
  whole?: boolean
  className?: string
  onTapPaucho?: () => void
  /** What Paucho says in the field: a speech bubble over his head. */
  say?: string | null
  /** The next obra's materials, marked: `ready` = finished, waiting for your tap (glow and a
   * "¡Listo!" chip); `next` = what comes next (a soft glow). */
  mark?: 'ready' | 'next' | null
  onTapObra?: () => void
  children?: ReactNode
}

const place = (s: Spot): CSSProperties => ({
  left: `${s.x}%`,
  bottom: `${100 - s.y}%`,
  height: `${s.h}%`,
  zIndex: s.z ?? Math.round(s.y),
})
const boxStyle = (b: Box): CSSProperties => ({ left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%` })

const DOG_BOX = 720 / 630
const DOG_FILL = 0.875

/**
 * A soft shadow on the ground under someone's feet, so the characters stand on the art
 * instead of floating over it like stickers. `x`, `y`: the feet, in % of the stage;
 * `w`: the shadow's width, in % of the stage's width. It sits just under them (z).
 */
function GroundShadow({ x, y, w, z }: { x: number; y: number; w: number; z?: number }) {
  return <i className="ashadow" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, zIndex: z ?? Math.round(y) - 1 }} aria-hidden />
}

/** A fixed pseudo-random sequence, so the dust and sparkles land in the same places each time. */
function seeded(n: number) {
  let s = 7
  return Array.from({ length: n }, () => (s = (s * 9301 + 49297) % 233280) / 233280)
}

/**
 * The obra of a staged area while it is being built, and its build transition: the pile
 * (already in the stage) shakes, dust covers it, the obra pops up from the ground, then
 * sparkles, a gold ring and confetti. Positions in % of the art.
 */
function StagedObra({ piece, look }: { piece: { obra: string; pile: string; box: Box }; look: ObraLook }) {
  const b = piece.box
  if (look.mode === 'working') {
    // Paucho at work: a little dust now and then from the pile
    const r = seeded(6)
    return (
      <div className="sobra" aria-hidden>
        {r.map((v, i) => (
          <i
            key={i}
            className="sobra__work"
            style={{ left: `${b.left + b.width * (0.2 + 0.6 * v)}%`, top: `${b.top + (b.height ?? b.width / 3) * 0.8}%`, animationDelay: `${-i * 0.9}s` }}
          />
        ))}
      </div>
    )
  }
  if (look.mode !== 'reveal') return null
  const r = seeded(60)
  const n = 9
  // heights in % of the art's height: the dust rises from the obra's ground line
  const h = b.height ?? (b.width * 0.5) / 1.5
  const at = (f: number) => `${b.top + h * f}%`
  return (
    <div className="sobra" aria-hidden>
      <img className="sobra__pile" src={art(piece.pile)} style={boxStyle(b)} alt="" />
      <img className="sobra__obra" src={art(piece.obra)} style={boxStyle(b)} alt="" />
      {Array.from({ length: n * 2 }, (_, i) => {
        const along = (i % n) / (n - 1)
        const low = i < n
        const size = b.width * (0.16 + 0.08 * r[i])
        return (
          <i
            key={i}
            className="sobra__dust"
            style={
              {
                left: `${b.left + along * b.width - size / 2}%`,
                top: `calc(${at(low ? 0.88 : 0.5 + 0.25 * r[i + 20])} - ${size / 2}cqw)`,
                width: `${size}%`,
                '--dx': `${(along - 0.5) * 22}cqw`,
                '--dy': `${-5 - 6 * r[i + 30]}cqw`,
                animationDelay: `${(r[i + 40] * 0.12).toFixed(2)}s`,
              } as CSSProperties
            }
          />
        )
      })}
      <i className="sobra__ring" style={{ left: `${b.left + b.width * 0.15}%`, top: `calc(${at(0.95)} - ${(b.width * 0.7) / 5.6}cqw)`, width: `${b.width * 0.7}%` }} />
      {r.slice(0, 9).map((v, i) => (
        <svg
          key={i}
          className="sobra__spark"
          viewBox="0 0 24 24"
          style={{ left: `${b.left + v * b.width}%`, top: at(0.1 + 0.75 * r[i + 10]), animationDelay: `${(r[i + 50] * 0.5).toFixed(2)}s` }}
        >
          <path d="M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z" />
        </svg>
      ))}
    </div>
  )
}

/** Wooden signs and cut-outs for areas still on stand-ins. */
function PieceArt({ obra, look }: { obra: Obra; look?: ObraLook }) {
  const p = obra.piece
  if ('obra' in p) return look ? <StagedObra piece={p} look={look} /> : null
  const cls = look ? `apiece apiece--${look.mode}` : 'apiece'
  if ('sign' in p) {
    return (
      <div className={`asign ${cls}`} style={place(p.sign)}>
        <div className="asign__board">
          <b>{obra.emoji}</b>
          {look?.mode === 'charging' && <i style={{ width: `${(look.progress ?? 0) * 100}%` }} />}
        </div>
        <div className="asign__post" />
      </div>
    )
  }
  const style: CSSProperties = 'box' in p ? { ...boxStyle(p.box), zIndex: 40 } : { ...place(p.spot), translate: '-50% 0' }
  if (!look || look.mode === 'reveal') return <img className={cls} src={art(p.image)} style={style} alt="" />
  const cut = look.mode === 'working' ? 0 : look.mode === 'plan' ? 100 : (1 - (look.progress ?? 0)) * 100
  return (
    <>
      <img className="apiece apiece--ghost" src={art(p.image)} style={style} alt="" />
      <img className="apiece apiece--raw" src={art(p.image)} style={{ ...style, clipPath: `inset(${cut}% 0 0 0)` }} alt="" />
    </>
  )
}

/** Paucho cebando mate (the onboarding's mate scene), on a 10-second loop. */
const MATE_FRAMES = ['mate_a1_base', 'mate_a2_cebando_1', 'mate_a2_cebando_2', 'mate_a3_sorbo', 'mate_a4_ahh']
function PauchoMate({ spot, onTap }: { spot: Spot; onTap?: () => void }) {
  return (
    <div className="pmate" style={{ ...place(spot), aspectRatio: 640 / 990 }} onClick={onTap}>
      {MATE_FRAMES.map((n, k) => (
        <img key={n} src={art(n)} alt="" className={`pmate__f${k}`} draggable={false} />
      ))}
      <div className="pmate__steam" aria-hidden>
        <i />
        <i />
        <i />
      </div>
    </div>
  )
}

/** Paucho throwing maize to the hens (Área 2): the pose breathing, grains falling from his hand. */
function PauchoMaiz({ spot, onTap }: { spot: Spot; onTap?: () => void }) {
  return (
    <div className="pmaiz" style={{ ...place(spot), aspectRatio: 0.855 }} onClick={onTap}>
      <img src={art('paucho_maiz')} alt="" draggable={false} />
      <div className="pmaiz__grains" aria-hidden>
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <i key={k} style={{ animationDelay: `${-k * 0.27}s`, left: `${(k % 3) * 4}%` }} />
        ))}
      </div>
    </div>
  )
}

/** Paucho's own pose in an area (paucho_pan, paucho_pesca, paucho_saluda), breathing. */
function PauchoPose({ image, aspect, spot, onTap }: { image: string; aspect: number; spot: Spot; onTap?: () => void }) {
  return (
    <div className="pmaiz" style={{ ...place(spot), aspectRatio: aspect }} onClick={onTap}>
      <img src={art(image)} alt="" draggable={false} />
    </div>
  )
}

/** Paucho at his caballete while he builds (trabaja_*.webp, from design/tools/import_trabajando.py). */
const WORK_POSES = ['base', 'arriba', 'golpe', 'parpadeo', 'seca', 'mira', 'mate', 'mide'] as const
type WorkPose = (typeof WORK_POSES)[number]
/** The art's box, and in it his feet (centre, ground) and his height from hat to feet. */
const WORK_BOX = { w: 420, h: 530, feetX: 125, feetY: 497, tall: 456 }
type WorkSteps = [WorkPose, number][]

const pickOne = <T,>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)]
const between = (a: number, b: number) => a + Math.random() * (b - a)

/** What he does next: a run of hammer blows (most of the time), a blink, or a pause. */
function workIdle(): WorkSteps {
  const r = Math.random()
  if (r < 0.6) {
    const blows: WorkSteps = []
    for (let k = 2 + Math.floor(Math.random() * 3); k > 0; k--) blows.push(['arriba', 170], ['golpe', 130], ['base', 200])
    return [...blows, ['base', between(500, 1000)]]
  }
  if (r < 0.8)
    return [
      ['parpadeo', 140],
      ['base', between(600, 1100)],
    ]
  return [
    [pickOne(['seca', 'mate', 'mide'] as const), between(1400, 2000)],
    ['base', between(400, 700)],
  ]
}

/** He hammers, blinks and rests on his own; each blow raises a puff of sawdust; tapped, he looks at you. */
function PauchoTrabaja({ hero, aspect, onTap }: { hero: Spot; aspect: number; onTap?: () => void }) {
  const [pose, setPose] = useState<WorkPose>('base')
  const [hits, setHits] = useState(0)
  const [looking, setLooking] = useState(0)
  useEffect(() => {
    let t = 0
    let steps: WorkSteps = looking
      ? [
          ['mira', 1600],
          ['base', 500],
        ]
      : []
    const play = () => {
      if (steps.length === 0) steps = workIdle()
      const [p, ms] = steps.shift()!
      setPose(p)
      if (p === 'golpe') setHits((h) => h + 1)
      t = window.setTimeout(play, ms)
    }
    play()
    return () => clearTimeout(t)
  }, [looking])

  const h = (hero.h * WORK_BOX.h) / WORK_BOX.tall
  const style: CSSProperties = {
    left: `${hero.x - ((hero.h * WORK_BOX.feetX) / WORK_BOX.tall) * aspect}%`,
    bottom: `${100 - hero.y - ((WORK_BOX.h - WORK_BOX.feetY) / WORK_BOX.tall) * hero.h}%`,
    height: `${h}%`,
    aspectRatio: WORK_BOX.w / WORK_BOX.h,
    zIndex: Math.round(hero.y),
  }
  return (
    <>
      <GroundShadow
        x={hero.x + ((WORK_BOX.w / 2 - WORK_BOX.feetX) / WORK_BOX.tall) * hero.h * aspect}
        y={hero.y}
        w={((WORK_BOX.w * 0.8) / WORK_BOX.tall) * hero.h * aspect}
      />
    <div
      className="pwork"
      style={style}
      onClick={() => {
        setLooking((k) => k + 1)
        onTap?.()
      }}
    >
      {WORK_POSES.map((p) => (
        <img key={p} src={art(`trabaja_${p}`)} alt="" style={{ opacity: p === pose ? 1 : 0 }} draggable={false} />
      ))}
      {hits > 0 && <i key={hits} className="pwork__dust" aria-hidden />}
    </div>
    </>
  )
}

/** Puffs of smoke or steam rising from a point (x, y in % of the art; size, dx, dy in % of its width). */
function Puffs({ x, y, n, size, dx, dy, seconds }: { x: number; y: number; n: number; size: number; dx: number; dy: number; seconds: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, k) => (
        <i
          key={k}
          className="alife__puff"
          style={
            {
              left: `${x}%`,
              top: `${y}%`,
              width: `${size}%`,
              '--dx': `${dx}cqw`,
              '--dy': `${dy}cqw`,
              animationDuration: `${seconds}s`,
              animationDelay: `${(-seconds * k) / n}s`,
            } as CSSProperties
          }
        />
      ))}
    </>
  )
}

/** A soft warm light breathing at (x, y), r in % of the art's width. */
const Glow = ({ x, y, r, delay = 0, fire }: { x: number; y: number; r: number; delay?: number; fire?: boolean }) => (
  <i className={`alife__glow${fire ? ' alife__glow--fire' : ''}`} style={{ left: `${x - r}%`, top: `calc(${y}% - ${r}cqw)`, width: `${2 * r}%`, animationDelay: `${delay}s` }} />
)

/**
 * Área 1 alive, over its stage: once the casa stands, chimney smoke and the lanterns'
 * light; once the fogón does, its fire (three flame frames) and the pava's steam.
 */
function CasaLife({ built }: { built: number }) {
  const casa = built >= 1
  const fogon = built >= 2
  return (
    <div className="alife">
      {casa && (
        <>
          <Puffs x={29} y={14.4} n={5} size={4.2} dx={3.5} dy={-18} seconds={4.2} />
          <Glow x={36.4} y={33.5} r={5.4} />
          <Glow x={62.8} y={33.5} r={5.4} delay={-0.8} />
          <Glow x={54.4} y={37.6} r={3.4} delay={-1.5} />
        </>
      )}
      {fogon && (
        <>
          <Glow x={22.6} y={57.4} r={7} fire />
          <div className="alife__flame" style={{ left: '19.6%', top: '54.6%', width: '6.2%' }}>
            {[1, 2, 3].map((k) => (
              <img key={k} src={art(`area1_flame_${k}`)} alt="" />
            ))}
          </div>
          <Puffs x={23.2} y={52.1} n={3} size={2.2} dx={1.2} dy={-6} seconds={2.2} />
        </>
      )}
    </div>
  )
}

/** A hen standing, and now and then pecking the ground (sprites from area2_animados). */
function Hen({ color, box, flip, delay }: { color: 'blanca' | 'colorada'; box: [number, number, number, number]; flip?: boolean; delay: number }) {
  const [left, top, w, h] = box
  return (
    <>
      <GroundShadow x={left + w / 2} y={top + h * 0.97} w={w * 1.05} z={1} />
      <div className={`ahen${flip ? ' ahen--flip' : ''}`} style={{ left: `${left}%`, top: `${top}%`, width: `${w}%`, height: `${h}%` }}>
      <img className="ahen__stand" src={art(`area2_gallina_${color}_parada`)} style={{ animationDelay: `${delay}s` }} alt="" />
      <img className="ahen__peck" src={art(`area2_gallina_${color}_pica`)} style={{ animationDelay: `${delay}s` }} alt="" />
      </div>
    </>
  )
}

/**
 * Área 2 alive: the clothes swinging on the line, and once built, the galpón's veleta
 * turning with the wind and its lantern's light, the two hens pecking by the gallinero.
 */
function GalponLife({ built }: { built: number }) {
  return (
    <div className="alife">
      <img className="aropa" src={art('area2_ropa_1')} style={{ left: '71.97%', top: '30.27%', width: '11.82%' }} alt="" />
      <img className="aropa" src={art('area2_ropa_2')} style={{ left: '83.59%', top: '30.6%', width: '8.79%', animationDelay: '-1.3s' }} alt="" />
      {built >= 2 && (
        <>
          <div className="aveleta" style={{ left: '55.27%', top: '6.97%', width: '9.28%', height: '7.36%' }}>
            <img className="aveleta__side" src={art('area2_veleta_side')} alt="" />
            <img className="aveleta__front" src={art('area2_veleta_front')} alt="" />
          </div>
          <Glow x={48.8} y={31.3} r={4.2} />
        </>
      )}
      {built >= 3 && (
        <>
          <Hen color="blanca" box={[60.55, 52.47, 11.43, 8.14]} delay={0} />
          <Hen color="colorada" box={[77.93, 53.12, 15.43, 8.46]} flip delay={-1.7} />
        </>
      )}
    </div>
  )
}

/** Área 4 alive: once the horno stands, its fire (three flame frames), its glow and smoke. */
function CocinaLife({ built }: { built: number }) {
  if (built < 1) return null
  return (
    <div className="alife">
      <Glow x={31.8} y={37.5} r={8} fire />
      <div className="alife__flame" style={{ left: '27.6%', top: '32.6%', width: '8.4%' }}>
        {[1, 2, 3].map((k) => (
          <img key={k} src={art(`area4_flame_${k}`)} alt="" />
        ))}
      </div>
      <Puffs x={29.6} y={15.6} n={5} size={4.2} dx={3.5} dy={-14} seconds={4.2} />
    </div>
  )
}

/** Área 5 alive: a duck paddling (and dipping now and then), and once built, the bote bobbing. */
function LagunaLife({ built }: { built: number }) {
  return (
    <div className="alife">
      <div className="apato" style={{ left: '6%', top: '31.4%', width: '7.5%', height: '3%' }}>
        <img className="ahen__stand" src={art('area5_pato_nada')} alt="" />
        <img className="ahen__peck" src={art('area5_pato_pica')} alt="" />
      </div>
      {built >= 2 && <img className="abote" src={art('area5_bote')} style={{ left: '14.65%', top: '34.9%', width: '40.33%' }} alt="" />}
    </div>
  )
}

/** Área 6 alive: once the andén stands, its lanterns; once the tanque does, the train puffing at the platform. */
function EstacionLife({ built }: { built: number }) {
  return (
    <div className="alife">
      {built >= 2 && (
        <>
          <Glow x={48.8} y={35.6} r={3.6} />
          <Glow x={72.9} y={35.6} r={3.6} delay={-1.2} />
        </>
      )}
      {built >= 3 && (
        <>
          <img className="atren" src={art('area6_tren')} style={{ left: '78.91%', top: '35.29%', width: '21.09%' }} alt="" />
          <Puffs x={91.5} y={37} n={4} size={3.6} dx={-4} dy={-10} seconds={3.2} />
        </>
      )}
    </div>
  )
}

/** The next obra's materials, marked in the field: glowing, and (ready) a chip you tap. */
function ObraMark({ area: b, kind, heroX, onTap }: { area: { left: number; top: number; width: number; height: number }; kind: 'ready' | 'next'; heroX: number; onTap?: () => void }) {
  // the chip sits on the materials, on the side away from Paucho (he stands in front of them)
  const mid = b.left + b.width / 2
  const chipLeft = Math.abs(mid - heroX) > 14 ? 50 : heroX > mid ? 22 : 78
  return (
    <>
      <i className={`amark__glow amark__glow--${kind}`} style={{ left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%` }} />
      {kind === 'ready' && (
        <button className="amark__hit" style={{ left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%` }} onClick={onTap} aria-label="Ver la obra terminada">
          <span className="amark__chip" style={{ left: `${chipLeft}%` }}>
            ✓ ¡Listo!
          </span>
          <span className="amark__hand">👆</span>
        </button>
      )}
    </>
  )
}

/** True for a moment after `key` changes (Paucho jumps up to celebrate, then sits again). */
function useCheer(key: number | undefined) {
  const [on, setOn] = useState(false)
  const last = useRef(key)
  useEffect(() => {
    if (key === last.current) return
    last.current = key
    setOn(true)
    const t = window.setTimeout(() => setOn(false), 1100)
    return () => clearTimeout(t)
  }, [key])
  return on
}

/** The art's layers: sky, clouds crossing it, the stage (or base), and the trees swaying. */
function Layers({ a, built }: { a: Area; built: number }) {
  const l = a.layers
  if (!l) return <img className="scene__bg" src={art(a.base)} alt="" />
  return (
    <>
      <img className="ascene__sky" src={art(l.sky)} style={{ height: `${l.skyHeight}%` }} alt="" />
      {l.clouds.map((c, k) => (
        <img
          key={c.image}
          className="ascene__cloud"
          src={art(c.image)}
          style={{ top: `${c.top}%`, width: `${c.width}%`, animationDuration: `${c.seconds}s`, animationDelay: `${-c.seconds * (0.25 + 0.3 * k)}s` }}
          alt=""
        />
      ))}
      <img className="scene__bg" src={art(l.stages[Math.min(built, l.stages.length - 1)])} alt="" />
      {l.trees.map((t, k) => (
        <img key={t.image} className="ascene__tree" src={art(t.image)} style={{ ...boxStyle(t.box), animationDelay: `${-k * 2.1}s` }} alt="" />
      ))}
    </>
  )
}

/** Where an obra's pile (or sign) stands, in % of the art: left, top, width, height. */
function obraArea(o: Obra, aspect: number): { left: number; top: number; width: number; height: number } {
  const p = o.piece
  // a staged obra's box holds the whole building; its pile of materials is the bottom of it
  if ('obra' in p) {
    const h = p.box.height ?? p.box.width / aspect
    return { left: p.box.left, top: p.box.top + h * 0.58, width: p.box.width, height: h * 0.42 }
  }
  const s = 'sign' in p ? p.sign : 'spot' in p ? p.spot : null
  if (s) return { left: s.x - s.h / aspect / 2, top: s.y - s.h, width: s.h / aspect, height: s.h }
  const b = (p as { box: Box }).box
  return { left: b.left, top: b.top, width: b.width, height: b.width / aspect }
}

/** One of the areas: its art (in layers if it has them), the obras, Paucho and the dog. */
export function AreaScene({ area, built, current, pose = 'idle', outfit, celebrateKey, dog, cardsTop, whole, className = '', onTapPaucho, say, mark, onTapObra, children }: Props) {
  const a = AREAS[area]
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 390, h: 340 })
  const cheering = useCheer(celebrateKey)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Camera: as wide as the scene, the art's `cardsAt` on the habit cards (or the bottom).
  let width: number
  let top: number
  if (whole) {
    width = Math.max(size.w, size.h / a.aspect)
    top = Math.min(0, Math.max(size.h - width * a.aspect, size.h / 2 - a.focusY * width * a.aspect))
  } else {
    width = size.w
    top = (cardsTop ?? size.h) - a.cardsAt * width * a.aspect
  }
  const left = (size.w - width) / 2
  const cur = current && a.obras[built] ? current : null
  const acting = !!a.act && pose === 'idle' && !cheering
  const hero = a.hero
  // past the art, above and below: its sky and its ground
  const seam = Math.max(0, Math.min(size.h, top + (width * a.aspect) / 2))

  return (
    <div className={`scene ascene ${className}`} ref={box} style={{ background: `linear-gradient(${a.skyTop} ${seam}px, ${a.ground} ${seam}px)` }}>
      <div className="scene__stage ascene__stage" style={{ width, height: width * a.aspect, aspectRatio: 'auto', transform: `translate(${left}px, ${top}px)` }}>
        <Layers a={a} built={built} />
        {a.life === 'casa' && <CasaLife built={built} />}
        {a.life === 'galpon' && <GalponLife built={built} />}
        {a.life === 'cocina' && <CocinaLife built={built} />}
        {a.life === 'laguna' && <LagunaLife built={built} />}
        {a.life === 'estacion' && <EstacionLife built={built} />}
        {!a.layers && a.obras.slice(0, built).map((o) => <PieceArt key={o.id} obra={o} />)}
        {cur && <PieceArt obra={a.obras[built]} look={cur} />}
        {dog && <GroundShadow x={a.dog.x} y={a.dog.y} w={a.dog.h * a.aspect * 1.15} />}
        {dog && (
          <div className="scene__dog" style={{ ...place({ ...a.dog, h: a.dog.h / DOG_FILL }), aspectRatio: DOG_BOX }}>
            <img src={art(a.life === 'casa' ? 'dog_sleep' : 'dog_sit')} alt="" />
          </div>
        )}
        {pose && acting && a.act && (
          <GroundShadow x={a.act.spot.x} y={a.act.spot.y} w={a.act.spot.h * a.aspect * (a.act.kind === 'mate' ? 0.62 : 0.6)} />
        )}
        {pose && !acting && !(pose === 'build' && !cheering) && <GroundShadow x={hero.x} y={hero.y} w={hero.h * a.aspect * 0.72} />}
        {pose && acting && a.act?.kind === 'mate' && <PauchoMate spot={a.act.spot} onTap={onTapPaucho} />}
        {pose && acting && a.act?.kind === 'maiz' && <PauchoMaiz spot={a.act.spot} onTap={onTapPaucho} />}
        {pose && acting && a.act?.kind === 'pose' && <PauchoPose image={a.act.image} aspect={a.act.aspect} spot={a.act.spot} onTap={onTapPaucho} />}
        {mark && a.obras[built] && (
          <ObraMark area={obraArea(a.obras[built], a.aspect)} kind={mark} heroX={hero.x} onTap={onTapObra} />
        )}
        {say && (
          <span key={say} className="ascene__say" style={{ left: `${hero.x}%`, bottom: `${100 - hero.y + hero.h + 1}%` }}>
            {say}
          </span>
        )}
        {pose === 'build' && !cheering && <PauchoTrabaja hero={hero} aspect={a.aspect} onTap={onTapPaucho} />}
        {pose && !acting && !(pose === 'build' && !cheering) && (
          <Paucho
            pose={cheering && a.act ? 'celebrate' : pose}
            outfit={outfit}
            celebrateKey={a.act ? undefined : celebrateKey}
            className="ascene__paucho"
            style={{ ...place({ ...hero, y: hero.y + 0.2, h: hero.h / PAUCHO_FILL }), aspectRatio: PAUCHO_ASPECT }}
            onTap={onTapPaucho}
          />
        )}
      </div>
      {children}
    </div>
  )
}
