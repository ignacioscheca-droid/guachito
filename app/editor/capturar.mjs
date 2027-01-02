// Opens the app in a phone-sized browser with its clock and its luck fixed, gets to a screen
// with its recipe and copies what it shows, each text tied to its key.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { skeleton } from './catalogo.mjs'
import { HOY } from './recetas.mjs'

const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Finds which text (key and data) a piece of screen text is. */
export function buscador(fields) {
  const fijos = new Map(), formas = []
  for (const f of fields.values()) {
    if (!/\{\w+\}/.test(f.base)) (fijos.get(f.base) ?? fijos.set(f.base, []).get(f.base)).push(f)
    else {
      const letras = skeleton(f.base).replace(/\{\}/g, '')
      if ((letras.match(/\p{L}/gu) ?? []).length < 3) continue
      const names = []
      const re = f.base.split(/(\{\w+\})/).map((p) => (/^\{\w+\}$/.test(p) ? (names.push(p.slice(1, -1)), '(.*?)') : esc(p))).join('')
      formas.push({ f, names, peso: letras.length, re: new RegExp(`^${re}$`, 'su') })
    }
  }
  formas.sort((a, b) => b.peso - a.peso)
  const mejor = (list, prefs) => list.find((f) => prefs.keys?.has(f.key)) ?? list.find((f) => prefs.files?.some((x) => f.src.includes(x))) ?? list.find((f) => !f.nuevo) ?? list[0]
  const uno = (t, prefs) => {
    const s = fijos.get(t)
    if (s) return { f: mejor(s, prefs) }
    const hits = []
    for (const x of formas) {
      if (hits.length && x.peso < hits[0].x.peso) break
      const m = x.re.exec(t)
      if (m) hits.push({ x, v: Object.fromEntries(x.names.map((n, i) => [n, m[i + 1]])) })
    }
    if (!hits.length) return null
    const f = mejor(hits.map((h) => h.x.f), prefs)
    return { f, v: hits.find((h) => h.x.f === f).v }
  }
  // Paucho can say two lines in one go: each part is its own text
  const junto = (t, prefs) => {
    const all = uno(t, prefs)
    const cuts = [...t.matchAll(/[.!?…⚡🔨🧉✨] /gu)].map((m) => m.index + m[0].length - 1)
    if (!all || (all.v && Object.values(all.v).some((v) => v.length > 40)))
      for (const c of cuts) {
        const a = uno(t.slice(0, c), prefs), b = a && uno(t.slice(c + 1), prefs)
        if (b) return [{ ...a, t: t.slice(0, c) }, { ...b, t: t.slice(c + 1) }]
      }
    return all ? [{ ...all, t }] : null
  }
  // an emoji, quotes or a dot around a text are not part of it: they stay outside
  return (t, prefs = {}) => {
    const r = junto(t, prefs)
    if (r) return r
    const m = /^([^\p{L}\d¡¿]*)(.*?)([”"»\s·→›]*)$/su.exec(t)
    const dentro = m && (m[1] || m[3]) && m[2] && junto(m[2], prefs)
    return dentro ? dentro.map((x, i) => ({ ...x, antes: i ? '' : m[1], luego: i === dentro.length - 1 ? m[3] : '' })) : null
  }
}

export async function navegador(url) {
  let pw
  try { pw = createRequire(import.meta.url)('playwright') } catch { pw = createRequire(path.join(process.execPath, '../../lib/node_modules/x.js'))('playwright') }
  const browser = await pw.chromium.launch()
  return { browser, abrir: (busca) => fase(browser, url, busca) }
}

function fase(browser, url, busca) {
  let page, ctx
  const t = {
    ahora: new Date(`${HOY}T10:12:00+01:00`).getTime(),
    async abrir(save, { intro = false, hora = null } = {}) {
      ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-AR', timezoneId: 'Europe/Madrid', serviceWorkers: 'block' })
      page = await ctx.newPage()
      page.setDefaultTimeout(4000)
      t.page = page
      await page.route((u) => u.origin !== new URL(url).origin, (r) => r.abort())
      await page.route('**/video/*', () => {}) // never answers: the intro waits
      await page.route('**/audio/*', (r) => r.abort())
      await page.clock.install({ time: hora ?? t.ahora })
      await page.addInitScript(({ save, intro }) => {
        let n = 7
        Math.random = () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646
        const put = (k, v) => localStorage.getItem(k) ?? localStorage.setItem(k, v)
        if (save) put('gauchito.v2', JSON.stringify(save))
        if (!intro) put('gauchito.introSeen', '1')
        put('gauchito.areasPanned', '1')
        if (window.Notification) Notification.requestPermission = async () => 'denied'
      }, { save, intro })
      await page.goto(url)
      await page.waitForSelector('.app *')
    },
    /** Lets the app's clock run, a bit at a time so that React keeps up. */
    async pasa(ms) {
      for (let i = 0; i < ms; i += 100) {
        await page.clock.runFor(Math.min(100, ms - i))
        await page.evaluate(() => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0) }))
      }
    },
    espera: (ms) => new Promise((r) => setTimeout(r, ms)),
    hay: (sel) => page.evaluate((s) => !!document.querySelector(s), sel),
    async toca(sel, n = 0) {
      const ok = await page.evaluate(([s, n]) => { const e = document.querySelectorAll(s)[n]; if (e) e.click(); return !!e }, [sel, n])
      if (!ok) throw new Error(`no encuentro «${sel}»${n ? ` (${n + 1}.º)` : ''}`)
    },
    /** The screen's main button. */
    async boton() {
      if (!(await page.evaluate(() => { const l = [...document.querySelectorAll('.app .btn:not(:disabled)')]; const e = l.find((b) => /gold|primary/.test(b.className)) ?? l[0]; e?.click(); return !!e }))) throw new Error('no hay un botón para seguir')
    },
    async dice(sel, texto) {
      if (!(await page.evaluate(([s, x]) => { const e = [...document.querySelectorAll(s)].find((b) => b.textContent.includes(x)); e?.click(); return !!e }, [sel, texto]))) throw new Error(`no encuentro «${texto}»`)
    },
    escribe: (sel, v) => page.fill(sel, v),
    envia: (sel) => page.evaluate((s) => document.querySelector(s).requestSubmit(), sel),
    /** The morning mate: a tap on it, and the whole show. */
    async ceba() {
      await page.evaluate(() => { const e = document.querySelector('.sk-sleep'); for (const x of ['pointerdown', 'pointerup']) e.dispatchEvent(new PointerEvent(x, { bubbles: true, clientX: 195, clientY: 400 })) })
      await t.pasa(9000)
      if (!(await t.hay('.sk--ready'))) throw new Error('el mate no se cebó')
    },
    js: (f, a) => page.evaluate(f, a),
    /** What the screen shows, as HTML with <x-t data-t="key">, and the keys in it. */
    async copia(prefs) {
      const textos = await page.evaluate(() => {
        const app = document.querySelector('.app')
        // with something open on top, only its texts are the screen's
        const llena = (e) => { const r = e.getBoundingClientRect(), p = getComputedStyle(e).position; return (p === 'fixed' || p === 'absolute') && r.left <= 1 && r.top <= 1 && r.right >= 389 && r.bottom >= 843 && /\p{L}/u.test(e.textContent) }
        const arriba = [[8, 836], [195, 836], [382, 8]].map(([x, y]) => document.elementFromPoint(x, y))
        const capa = [...app.querySelectorAll('*')].filter((e) => llena(e) && arriba.every((a) => a && e.contains(a))).pop()
        for (const e of app.querySelectorAll('*')) if ((capa && !capa.contains(e) && !e.contains(capa)) || !e.checkVisibility({ visibilityProperty: true })) e.setAttribute('data-tapado', '')
        for (const i of app.querySelectorAll('input')) i.setAttribute('value', i.value)
        const c = (window.__copia = app.cloneNode(true))
        for (const e of c.querySelectorAll('.testfab, .arrive-veil, script')) e.remove()
        // a video is its still, and the file the Editor plays over it in the phone
        for (const v of c.querySelectorAll('video')) { const i = document.createElement('img'), n = v.getAttribute('src').match(/([\w-]+)\.mp4$/)[1]; i.className = v.className; i.src = `a/video_${n}.webp`; i.dataset.video = `video/${n}.mp4`; i.alt = ''; v.replaceWith(i) }
        // a line that is still typing itself, and the rest of it, are one text
        for (const e of c.querySelectorAll('.sk-bubble')) e.textContent = e.textContent
        c.normalize()
        const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), l = (window.__nodos = [])
        while (w.nextNode()) if (w.currentNode.data.trim()) l.push(w.currentNode)
        const v = l.map((n) => (n.parentElement.closest('.sk') ? !!n.parentElement.closest('.sk-sleep') === !app.querySelector('.sk--ready') : !n.parentElement.closest('[data-tapado]')))
        for (const e of [...app.querySelectorAll('[data-tapado]'), ...c.querySelectorAll('[data-tapado]')]) e.removeAttribute('data-tapado')
        return { v, t: l.map((n) => n.data.replace(/\s+/g, ' ').trim()), p: [...c.querySelectorAll('[placeholder]')].map((e) => e.placeholder) }
      })
      const keys = new Set(), sin = []
      const datos = textos.t.map((x, i) => {
        const r = busca(x, prefs)
        if (!r) { if (textos.v[i] && /\p{L}{3}/u.test(x)) sin.push(x); return null }
        return r.map(({ f, v, t, antes = '', luego = '' }) => (textos.v[i] && keys.add(f.key), (f.usado ??= v ?? {}), { k: f.key, v, t, antes, luego }))
      })
      const campos = textos.p.map((x) => { const r = busca(x, prefs); if (r) { keys.add(r[0].f.key); return r[0].f.key } })
      const html = await page.evaluate(({ datos, campos }) => {
        window.__nodos.forEach((n, i) => {
          if (!datos[i]) return
          const pre = /^\s/.test(n.data) ? ' ' : '', post = /\s$/.test(n.data) ? ' ' : ''
          const out = [pre]
          datos[i].forEach((d, j) => { const e = document.createElement('x-t'); e.dataset.t = d.k; if (d.v) e.dataset.v = JSON.stringify(d.v); e.textContent = d.t; out.push(...(j ? [' '] : []), d.antes, e, d.luego) })
          n.replaceWith(...out, post)
        })
        window.__copia.querySelectorAll('[placeholder]').forEach((e, i) => { if (campos[i]) e.dataset.p = campos[i] })
        return window.__copia.innerHTML
      }, { datos, campos })
      return { html: html.replace(/(src="|url\((?:&quot;|")?)\/(?=[a-z])/g, '$1').replace(/url\(&quot;([^&]*)&quot;\)/g, 'url($1)'), keys: [...keys], sin }
    },
    cerrar: () => ctx?.close(),
  }
  return t
}
