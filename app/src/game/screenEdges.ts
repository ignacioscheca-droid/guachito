/**
 * The strips iPhone leaves around an installed app (behind the clock, and on some versions
 * under the tab bar) are outside the page: only the page's own colors reach them. So they
 * follow what is on screen: the color at its top edge goes to the theme-color and the body,
 * the one at its bottom edge to the html. Tablets and computers keep the plain backdrop.
 */
type RGBA = [number, number, number, number]

const PHONE = '(max-width: 430px)'

function parse(css: string): RGBA | null {
  const m = css.match(/^(rgba?|color)\((.*)\)$/)
  if (!m) return null
  const n = (m[2].match(/-?[\d.]+(e-?\d+)?/g) ?? []).map(Number)
  if (n.length < 3) return null
  const k = m[1] === 'color' ? 255 : 1
  return [n[0] * k, n[1] * k, n[2] * k, n[3] ?? 1]
}

const pixels = new Map<string, RGBA>()
/** The image's color where it meets the edge (object-fit: cover crops it around its object-position). */
function imageColor(img: HTMLImageElement, top: boolean): RGBA | null {
  if (!img.complete || !img.naturalWidth) return null
  const box = img.getBoundingClientRect()
  const { objectFit, objectPosition } = getComputedStyle(img)
  const cover = objectFit === 'cover'
  const at = cover && objectPosition.split(' ')[1]?.endsWith('%') ? parseFloat(objectPosition.split(' ')[1]) / 100 : 0.5
  const scale = cover ? Math.max(box.width / img.naturalWidth, box.height / img.naturalHeight) : box.height / img.naturalHeight
  const y0 = box.top + (box.height - img.naturalHeight * scale) * at
  const y = Math.round(((top ? 0 : window.innerHeight - 1) - y0) / scale)
  const row = Math.max(0, Math.min(img.naturalHeight - 1, y))
  const key = `${img.currentSrc}|${row}`
  const known = pixels.get(key)
  if (known) return known
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.drawImage(img, 0, row, img.naturalWidth, 1, 0, 0, 1, 1)
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
  const color: RGBA = [r, g, b, a / 255]
  pixels.set(key, color)
  return color
}

/** An element's own colors at that edge, the one in front first. */
function layers(el: Element, top: boolean): RGBA[] {
  const style = getComputedStyle(el)
  const out: (RGBA | null)[] = []
  if (el instanceof HTMLImageElement) out.push(imageColor(el, top))
  if (style.backgroundImage.includes('gradient(')) {
    const stops = style.backgroundImage.match(/(rgba?|color)\([^()]*\)/g) ?? []
    const stop = top && !style.backgroundImage.startsWith('radial') ? stops[0] : stops[stops.length - 1]
    if (stop) out.push(parse(stop))
  }
  out.push(parse(style.backgroundColor))
  const opacity = Number(style.opacity)
  return out.filter((c) => c != null).map(([r, g, b, a]) => [r, g, b, a * opacity])
}

function edgeColor(top: boolean): string | null {
  const y = top ? 1 : window.innerHeight - 2
  let [r, g, b, left] = [0, 0, 0, 1]
  const stack = document.elementsFromPoint(3, y)
  // the tab bar takes no touches while Paucho talks, so it isn't in the stack: put it back over the screen
  const nav = document.querySelector('.nav')
  if (nav && !top && !stack.includes(nav)) {
    const under = stack.findIndex((el) => el.closest('.tabs'))
    stack.splice(under < 0 ? stack.length : under, 0, nav)
  }
  for (const el of stack) {
    if (el === document.body || el === document.documentElement) break
    if (el.closest('.nav__tab')) continue // the chosen tab is lit: the bar's color is behind it
    for (const c of layers(el, top)) {
      r += c[0] * c[3] * left
      g += c[1] * c[3] * left
      b += c[2] * c[3] * left
      left *= 1 - c[3]
    }
    if (left < 0.02) return `rgb(${[r, g, b].map((v) => Math.round(v / (1 - left))).join(', ')})`
  }
  return null
}

/** The theme-color index.html came with. */
let plain: string | undefined

function paint() {
  const root = document.documentElement
  const phone = window.matchMedia(PHONE).matches
  const top = phone ? edgeColor(true) : null
  const bottom = phone ? edgeColor(false) : null
  if (phone && (!top || !bottom)) return // mid-change: keep the last ones
  if (root.style.backgroundColor === (bottom ?? '') && document.body.style.backgroundColor === (top ?? '')) return
  root.style.backgroundColor = bottom ?? ''
  document.body.style.backgroundColor = top ?? ''
  const meta = document.querySelector('meta[name="theme-color"]')
  plain ??= meta?.getAttribute('content') ?? ''
  meta?.setAttribute('content', top ?? plain)
}

export function followScreenEdges() {
  let timer = 0
  // at most a few times a second, however much the screen changes
  const soon = () => {
    if (!timer)
      timer = window.setTimeout(() => {
        timer = 0
        paint()
      }, 120)
  }
  new MutationObserver(soon).observe(document.getElementById('root')!, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'src'] })
  // fades that end, art that finishes loading, the window changing
  document.addEventListener('animationend', soon)
  document.addEventListener('transitionend', soon)
  document.addEventListener('load', soon, true)
  window.addEventListener('scroll', soon, { passive: true })
  window.addEventListener('resize', soon)
  soon()
}
