// Builds the «Editor de Gauchito» from the app: every screen as it is in the code now.
//   node app/editor/generar.mjs --previo DIR --salida DIR [--app DIR] [--solo id,id] [--foto DIR]
// --previo: the Editor's files as published (to keep the keys and say what changed)
// --app: another checkout of the app (main's), by default this one
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { execSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { readFields } from './catalogo.mjs'
import { buscador, navegador } from './capturar.mjs'
import { AVISO, AVISOS, FRASES, RECETAS } from './recetas.mjs'

const aqui = path.dirname(fileURLToPath(import.meta.url))
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1] }
const app = path.resolve(arg('app', path.join(aqui, '..')))
const previo = arg('previo'), salida = path.resolve(arg('salida', 'editor-salida')), solo = arg('solo')?.split(','), foto = arg('foto')
const lee = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(previo, f), 'utf8')) } catch { return d } }
if (!previo || !fs.existsSync(path.join(previo, 'fields.json'))) throw new Error('--previo: falta la carpeta con los archivos publicados del Editor (fields.json, screens.json, tabs.json)')
const antesF = lee('fields.json', []), antesS = lee('screens.json', []), antesT = lee('tabs.json', {})
const defs = JSON.parse(fs.readFileSync(path.join(aqui, 'pantallas.json'), 'utf8'))

const fields = readFields(app, antesF)
const busca = buscador(fields)
const baseAntes = new Map(antesF.map((f) => [f.key, f.base]))
const conocidosF = path.join(aqui, 'sin-pantalla.json')
const conocidos = new Set(fs.existsSync(conocidosF) ? JSON.parse(fs.readFileSync(conocidosF, 'utf8')) : [])
const prevKeys = new Map(antesS.map((s) => [s.id, new Set([...s.states.flatMap((x) => x.keys), ...s.extra])]))

// ── the app, from its source
const vite = await import(pathToFileURL(createRequire(path.join(app, 'package.json')).resolve('vite')).href.replace(/index\.cjs$/, 'dist/node/index.js'))
const server = await vite.createServer({ root: app, configFile: path.join(app, 'vite.config.ts'), logLevel: 'error', server: { port: 0, host: '127.0.0.1', hmr: false, watch: null, fs: { strict: false } } })
await server.listen()
const url = `http://127.0.0.1:${server.httpServer.address().port}/`
const { browser, abrir } = await navegador(url)

const fallas = [], sinClave = new Map()
async function captura(id, label, receta) {
  for (let intento = 1; ; intento++) {
    const t = abrir(busca)
    try {
      await receta(t)
      const errores = await t.hay('.crash, .errorscreen')
      if (errores) throw new Error('la app mostró un error')
      const c = await t.copia({ keys: prevKeys.get(id) })
      if (foto) { fs.mkdirSync(foto, { recursive: true }); await t.page.screenshot({ path: path.join(foto, `${id}-${label}.png`.replace(/[^\w.-]+/g, '_')) }) }
      for (const x of c.sin) sinClave.set(x, `${id} · ${label}`)
      return c
    } catch (e) {
      if (intento === 2) { fallas.push({ id, label, error: String(e.message).split('\n')[0] }); return null }
    } finally { await t.cerrar() }
  }
}
async function enParalelo(tareas, n = 6) {
  const out = []
  let i = 0
  await Promise.all(Array.from({ length: n }, async () => { while (i < tareas.length) { const k = i++; out[k] = await tareas[k]() } }))
  return out
}

async function respuestas() {
  const { AREAS, planForAnswer, SIMPLE_WINS } = await server.ssrLoadModule('/src/game/aboutYou.ts')
  if (!planForAnswer) return null // an app from before the table
  const { HABITS, STARTER_GOALS } = await server.ssrLoadModule('/src/game/content.ts')
  const todos = [...HABITS, ...STARTER_GOALS]
  const fila = (id, habit, plan, mas = {}) => {
    const h = todos.find((x) => x.id === habit), p = planForAnswer(habit, plan)
    return { id, ...mas, habito: h.name, dias: p.days, cantidad: p.goal?.n ?? p.times, unidad: p.goal?.unit ?? 'veces' }
  }
  return {
    habitos: [...new Set(todos.map((h) => h.name))].sort((a, b) => a.localeCompare(b, 'es')),
    areas: AREAS.map((a) => ({
      id: a.id, emoji: a.emoji, nombre: a.label, pregunta: a.question,
      filas: [
        ...a.answers.map((x) => fila(`${a.id}-${x.id}`, x.habit, x.plan, { tipo: 'respuesta', emoji: x.emoji, respuesta: x.label })),
        fila(`${a.id}--extra`, a.extra, undefined, { tipo: 'extra' }),
        ...a.more.map((h, i) => fila(`${a.id}--mas-${i + 1}`, h, undefined, { tipo: 'mas' })),
      ],
    })),
    siempre: SIMPLE_WINS.map((h, i) => fila(`siempre-${i + 1}`, h, undefined, { tipo: 'siempre' })),
  }
}

const pantallas = defs.pantallas.filter((p) => !solo || solo.includes(p.id))
const tareas = pantallas.flatMap((p) => (RECETAS[p.id] ?? []).map(([label, receta, focus]) => async () => ({ p, label, focus, c: await captura(p.id, label, receta) })))
const tplTareas = Object.entries(FRASES).map(([k, r]) => async () => ({ k, c: await captura('frase', k, r) }))
const hechas = await enParalelo(tareas)
// the table of the questionnaire, for the «Hábitos por respuesta» tab: each answer and the habit it proposes
const tabla = await respuestas()
const tpls = solo ? [] : await enParalelo(tplTareas)
await browser.close(); await server.close()

// ── screens
const screens = [], htmls = {}
const vistos = new Set()
for (const p of pantallas) {
  const { extra = [], flow, ...meta } = p
  let states
  if (AVISOS[p.id]) { states = [{ label: 'Pantalla', keys: [] }]; (htmls[flow] ??= []).push({ id: p.id, states: [{ label: 'Pantalla', keys: [], html: AVISO(AVISOS[p.id]) }] }) }
  else {
    const ok = hechas.filter((h) => h.p === p && h.c)
    if (!ok.length) continue // no state can be reached: the screen is gone
    states = ok.map((h) => ({ label: h.label, keys: h.c.keys, ...(h.focus ? { focus: h.focus } : {}) }))
    ;(htmls[flow] ??= []).push({ id: p.id, states: ok.map((h) => ({ label: h.label, keys: h.c.keys, html: h.c.html })) })
  }
  states.forEach((s) => s.keys.forEach((k) => vistos.add(k)))
  screens.push({ when: '', removed: '', extraTitle: '', removable: false, ...meta, extra: extra.filter((k) => fields.has(k)), flow, states })
}
// a new item of a list the Editor already shows (a dice name, a review, a goal) joins its list
const enExtra = new Set(screens.flatMap((s) => s.extra))
const deLista = new Map()
for (const s of screens) for (const k of s.extra) for (const g of fields.get(k).groups) if (!/\.$/.test(g)) deLista.set(g, s)
if (!solo) for (const f of fields.values()) {
  if (!f.nuevo || vistos.has(f.key) || enExtra.has(f.key) || f.voz) continue
  const s = f.groups.map((g) => deLista.get(g)).find(Boolean)
  if (s) { s.extra.push(f.key); enExtra.add(f.key); f.opt = true }
}
// Paucho's lines: one screen per situation, new situations included
if (!solo) {
  const porVoz = Map.groupBy([...fields.values()].filter((f) => f.voz), (f) => f.voz)
  const orden = [...defs.frases.map((f) => f.id), ...[...porVoz.keys()].map((v) => 'frase-' + v)]
  htmls.frases = []
  for (const id of new Set(orden)) {
    const l = porVoz.get(id.slice(6))
    if (!l) continue
    const d = defs.frases.find((f) => f.id === id) ?? { id, title: id.slice(6).replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()) }
    const n = `Sale una de estas ${l.length} al azar.`
    screens.push({ removed: '', removable: false, extraTitle: '', ...d, when: d.when ? `${d.when} ${n}` : n, extra: l.map((f) => f.key), slot: true, flow: 'frases', states: [{ label: 'Pantalla', keys: [], tpl: l[0].cerca ? 'cerca' : 'campo' }] })
    l.forEach((f) => enExtra.add(f.key))
  }
}
// the lines' two backdrops: the same capture with his bubble left open for each line
const tpl = {}
for (const { k, c } of tpls) if (c) {
  const re = k === 'cerca' ? /(<div class="ptalk__bubble[^>]*>)[\s\S]*?(<\/div>)/ : /(<(?:div|p|span) class="[^"]*(?:fsay|say)[^"]*"[^>]*>)<x-t[\s\S]*?<\/x-t>/
  if (!re.test(c.html)) fallas.push({ id: 'frases', label: k, error: 'no encontré el globo de Paucho' })
  tpl[k] = c.html.replace(re, (m, a, b = '') => `${a}<span data-slot="1"></span>${b}`)
}

// ── texts no capture shows (an error, a rare case): they join the screen where they belong, which
// is where they were before, or where the rest of their part of the code shows up
const humano = (f) => /\p{L}{3}/u.test(f.base) && (/[¡¿áéíóúñ…]/i.test(f.base) || (/^\p{Lu}\p{Ll}/u.test(f.base) && !/^[A-Z]\w*[A-Z]/.test(f.base)) || /\p{L}{2,} \p{L}+ \p{L}/u.test(f.base)) && !/^\p{Ll}+$/u.test(f.base) && !/^[\w-]+\(|[{;]\w+:|=>|--|px|^gauchito|^\w+-[A-Z]/.test(f.base)
const nuevos = []
if (!solo) {
  const votos = new Map()
  for (const s of screens) if (s.flow !== 'frases') for (const k of [...s.states.flatMap((x) => x.keys), ...s.extra]) for (const g of fields.get(k).groups) {
    const de = g.replace(/\.[^.]*$/, ''), m = votos.get(de) ?? votos.set(de, new Map()).get(de)
    m.set(s, (m.get(s) ?? 0) + 1)
  }
  const dueño = (f) => screens.find((s) => prevKeys.get(s.id)?.has(f.key)) ?? f.groups.map((g) => votos.get(g.replace(/\.[^.]*$/, ''))).filter(Boolean).flatMap((m) => [...m]).sort((a, b) => b[1] - a[1])[0]?.[0] ?? screens.find((s) => s.id === defs.archivos[f.src.replace(/^app\/|:\d+$/g, '')])
  const bases = new Set([...vistos, ...enExtra].map((k) => fields.get(k).base))
  for (const f of fields.values()) {
    if (vistos.has(f.key) || enExtra.has(f.key) || f.voz || conocidos.has(f.base) || !(humano(f) || baseAntes.has(f.key))) continue
    if (f.nuevo && bases.has(f.base)) continue
    const s = dueño(f)
    if (s) { s.extra.push(f.key); s.extraTitle ||= 'Otros textos que pueden salir acá' } else nuevos.push(f)
  }
}
if (process.argv.includes('--conocidos')) { fs.writeFileSync(conocidosF, JSON.stringify([...new Set([...conocidos, ...nuevos.map((f) => f.base)])].sort(), null, 1) + '\n'); nuevos.length = 0 }
if (nuevos.length) {
  const casa = htmls.inicio?.find((s) => s.id === 'inicio')?.states[0]
  screens.push({ id: 'textos-nuevos', title: 'Textos nuevos, sin su pantalla', when: 'Están en el código de la app, pero el Editor todavía no sabe llegar a la pantalla donde salen.', removed: '', removable: false, extraTitle: 'Textos', extra: nuevos.map((f) => f.key), flow: 'novedades', states: [{ label: 'Pantalla', keys: [] }] })
  htmls.novedades = [{ id: 'textos-nuevos', states: [{ label: 'Pantalla', keys: [], html: casa?.html ?? '' }] }]
}
const orden = defs.flujos.map((f) => f.id)
screens.sort((a, b) => orden.indexOf(a.flow) - orden.indexOf(b.flow))

// ── what changed since the published Editor
const git = (c) => { try { return execSync(`git -C "${app}" ${c}`, { encoding: 'utf8' }).trim() } catch { return '' } }
const usados = new Set(screens.flatMap((s) => [...s.extra, ...s.states.flatMap((x) => x.keys)]))
const eran = new Map(antesS.map((s) => [s.id, s])), son = new Map(screens.map((s) => [s.id, s]))
const textosDe = (s, base) => [...new Set([...s.extra, ...s.states.flatMap((x) => x.keys)])].map(base).filter(Boolean)
const yaEstaban = new Set(baseAntes.values())
const novedades = {
  nuevas: screens.filter((s) => !eran.has(s.id)).map((s) => s.id),
  quitadas: [...eran.values()].filter((s) => !son.has(s.id) && !(solo && !solo.includes(s.id))).map((s) => s.title),
  cambiadas: screens.filter((s) => { const e = eran.get(s.id); if (!e || s.flow === 'frases' && e.extra.length === s.extra.length && s.extra.every((k) => baseAntes.get(k) === fields.get(k).base)) return false
    const a = new Set(textosDe(e, (k) => baseAntes.get(k))); return textosDe(s, (k) => fields.get(k).base).some((x) => !a.has(x) && !yaEstaban.has(x)) }).map((s) => s.id),
}
if (process.argv.includes('--sin-novedades')) for (const k in novedades) novedades[k] = []
const antes = { ...defs.antes, ...antesT.antes }
for (const s of eran.values()) if (!son.has(s.id)) antes[s.id] = s.title

// ── write
fs.rmSync(salida, { recursive: true, force: true })
fs.mkdirSync(path.join(salida, 'flujos'), { recursive: true })
const json = (f, d) => fs.writeFileSync(path.join(salida, f), '[\n' + d.map((x) => JSON.stringify(x)).join(',\n') + '\n]')
for (const f of orden) if (htmls[f] || f === 'frases') json(`flujos/${f}.json`, htmls[f] ?? [])
json('screens.json', screens)
json('fields.json', [...fields.values()].filter((f) => usados.has(f.key)).map(({ groups, nuevo, usado, tag, cerca, ...f }) => ({ ...f, vars: Object.keys(f.vars ?? {}).length ? f.vars : usado ?? Object.fromEntries((f.base.match(/\{(\w+)\}/g) ?? []).map((v) => v.slice(1, -1)).filter((v) => !['nombre', 'gauchito'].includes(v)).map((v) => [v, '…'])) })))
const commit = git('rev-parse HEAD'), fecha = git('log -1 --format=%cI')
const texto = new Date(fecha || Date.now()).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' })
if (tabla) fs.writeFileSync(path.join(salida, 'respuestas.json'), JSON.stringify(tabla))
fs.writeFileSync(path.join(salida, 'tabs.json'), JSON.stringify({ tabs: defs.flujos, tpl, antes, base: texto, commit, fecha, novedades }))

// styles: the app's own, written for the page (:root → :host, the phone's size)
await vite.build({ root: app, configFile: path.join(app, 'vite.config.ts'), logLevel: 'error', build: { outDir: path.join(salida, '.css'), emptyOutDir: true, copyPublicDir: false } })
let css = fs.readdirSync(path.join(salida, '.css/assets')).filter((f) => f.endsWith('.css')).map((f) => fs.readFileSync(path.join(salida, '.css/assets', f), 'utf8')).join('')
css = css.replace(/@font-face\{[^}]*\}/g, '').replace(/:root/g, ':host').replace(/([\d.]+)[sdl]?vh\b/g, (m, n) => `${+(n * 8.44).toFixed(2)}px`).replace(/([\d.]+)[sdl]?vw\b/g, (m, n) => `${+(n * 3.9).toFixed(2)}px`).replace(/url\((["']?)\/(?=a\/)/g, 'url($1')
fs.writeFileSync(path.join(salida, 'app.css'), css)
fs.rmSync(path.join(salida, '.css'), { recursive: true })

// the pictures the screens and the styles use
const todo = [css, JSON.stringify(tpl), ...fs.readdirSync(path.join(salida, 'flujos')).map((f) => fs.readFileSync(path.join(salida, 'flujos', f), 'utf8'))].join('\n')
let peso = 0
const imgs = new Set([...todo.matchAll(/(?:src=\\?"|url\(["']?|data-video=\\?")((?:a|video)\/[\w./-]+)/g)].map((m) => m[1]))
for (const i of imgs) {
  const de = i.startsWith('a/video_') ? path.join(aqui, i.slice(2)) : path.join(app, 'public', i) // the videos' stills live here
  if (!fs.existsSync(de)) { fallas.push({ id: 'imágenes', label: i, error: 'no está en public/' }); continue }
  fs.mkdirSync(path.dirname(path.join(salida, i)), { recursive: true }); fs.copyFileSync(de, path.join(salida, i)); peso += fs.statSync(de).size
}
fs.copyFileSync(path.join(aqui, 'pagina.html'), path.join(salida, 'index.html'))
const lista = (d, r = '') => fs.readdirSync(path.join(d, r), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? lista(d, path.join(r, e.name)) : [path.join(r, e.name)]))
const sha = Object.fromEntries(lista(salida).map((f) => [f, crypto.createHash('sha256').update(fs.readFileSync(path.join(salida, f))).digest('hex')]))

fs.writeFileSync(path.join(salida, 'archivos.json'), JSON.stringify(sha))
// what to send: only what is not published like this already
const publicados = lee('archivos.json', {})
const publicar = [...Object.keys(sha).filter((f) => sha[f] !== publicados[f]), 'archivos.json']
const sacar = Object.keys(publicados).filter((f) => !sha[f])
const informe = { commit, fecha, pantallas: screens.length, estados: tareas.length, textos: usados.size, imagenes: imgs.size, MB: +(peso / 1e6).toFixed(1), novedades, fallas,
  'textos en pantalla que no encontré en el código': Object.fromEntries(sinClave), 'textos nuevos sin pantalla': nuevos.map((f) => `${f.src} · ${f.base}`) }
fs.writeFileSync(salida + '.informe.json', JSON.stringify({ ...informe, sha }, null, 1))
console.log(JSON.stringify({ ...informe, 'archivos para publicar': publicar.length, 'archivos para sacar': sacar }, null, 1))
fs.writeFileSync(salida + '.publicar.json', JSON.stringify(publicar.map((f) => ({ as: f, path: path.join(salida, f) }))))
