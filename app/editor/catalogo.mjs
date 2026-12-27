// Every text the app can show, read from its source with TypeScript's own parser:
// JSX text, strings and templates, each with where it is and a stable key for the Editor.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const SKIP_ATTR = /^(className|key|id|src|type|role|style|d|viewBox|fill|stroke|variant|href|rel|target|mode|preload|aria-hidden|aria-live|inputMode|autoComplete|enterKeyHint|name|value|to|kind|icon|pose|anim)$/
const SKIP_PROP = /^(id|s|sup|pose|kind|key|icon|img|src|art|slot|emoji|file|className|type|method|status|tag|state|unit_)$/
const NOMBRE = /(^|\.)(playerName|player|nombre|you)$/
const GAUCHITO = /(^|\.)(companion|gauchito)$|^(s|g|state|p|snapshot)\.name$/

export const slug = (t) =>
  t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const skeleton = (t) => t.replace(/\{\w+\}/g, '{}')

function files(app) {
  const out = []
  for (const dir of ['src/components', 'src/screens', 'src/game', 'src/game/lines'])
    for (const f of fs.readdirSync(path.join(app, dir)))
      if (/\.tsx?$/.test(f) && !/\.test\.|TestMenu|RiveGauchito|errorLog|duoHub\.ts$/.test(f)) out.push(`${dir}/${f}`)
  if (fs.existsSync(path.join(app, 'src/game/duoHub.ts'))) out.push('src/game/duoHub.ts')
  return [...out, 'src/App.tsx', 'public/sw.js']
}

/** All the texts: [{ base, src, line, group, kind, voz?, id? }] */
export function readTexts(app) {
  const ts = createRequire(path.join(app, 'package.json'))('typescript')
  const K = ts.SyntaxKind
  const out = []
  const codes = new Map(files(app).map((f) => [f, fs.readFileSync(path.join(app, f), 'utf8')]))
  // numbers with a name (HABITS_TO_PICK) read as the number
  const nums = new Map([...codes.values()].flatMap((c) => [...c.matchAll(/^(?:export )?const ([A-Z][A-Z_\d]+) = (\d+)\s*(?:\/\/.*)?$/gm)].map((m) => [m[1], m[2]])))
  for (const [file, code] of codes) {
    // `const you = (name) => (name ? `, ${name}` : '')`: the text around you(…) reads with the name or without
    const conNombre = new Set([...code.matchAll(/const (\w+) = \(\w+(?:: string)?\) => \(?\w+ \? `, \$\{\w+\}` : ''\)?/g)].map((m) => m[1]))
    const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : file.endsWith('js') ? ts.ScriptKind.JS : ts.ScriptKind.TS)
    const comaNombre = new Set([...code.matchAll(/const (\w+) = [\w.]+ \? `, \$\{[\w.]+\}` : ''/g)].map((m) => m[1]))
    const strip = (n) => {
      while (n && (ts.isParenthesizedExpression(n) || ts.isAsExpression(n) || ts.isNonNullExpression(n))) n = n.expression
      return n
    }
    const varName = (e) => {
      const t = strip(e).getText(sf).replace(/\.trim\(\)$/, '')
      if (NOMBRE.test(t)) return 'nombre'
      if (GAUCHITO.test(t)) return 'gauchito'
      const m = /^(?:\w+[.!?]*)*?(\w+)$/.exec(t)
      return m && !/^\d/.test(m[1]) ? m[1] : 'dato'
    }
    // the ways an expression can read, each a list of words and {var}s, or null when it isn't
    // text: `n === 1 ? 'día' : 'días'` reads two ways, so the text around it does too
    const cross = (lists) => lists.reduce((acc, l) => acc.flatMap((x) => l.map((y) => [...x, ...y])).slice(0, 16), [[]])
    const part = (e) => {
      e = strip(e)
      if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) return [[e.text]]
      if (ts.isConditionalExpression(e)) {
        const a = part(e.whenTrue), b = part(e.whenFalse)
        const words = [...a, ...b].flat().some((x) => typeof x === 'string' && /\p{L}|[,.]/u.test(x))
        if (words) return [...a, ...b].slice(0, 6)
      }
      if (ts.isTemplateExpression(e)) return flat(e)
      if (ts.isIdentifier(e) && nums.has(e.text)) return [[nums.get(e.text)]]
      if (ts.isCallExpression(e) && conNombre.has(e.expression.getText(sf))) return [[', ', { v: 'nombre' }], ['']]
      if (ts.isIdentifier(e) && comaNombre.has(e.text)) return [[', ', { v: 'nombre' }], ['']]
      return [[{ v: varName(e) }]]
    }
    const flat = (e) => {
      e = strip(e)
      if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) return [[e.text]]
      if (ts.isTemplateExpression(e)) return cross([[[e.head.text]], ...e.templateSpans.flatMap((s) => [part(s.expression), [[s.literal.text]]])])
      if (ts.isBinaryExpression(e) && e.operatorToken.kind === K.PlusToken && (flat(e.left) || flat(e.right))) return cross([part(e.left), part(e.right)])
      return null
    }
    const join = (parts) => {
      const used = {}
      return parts.map((p) => (typeof p === 'string' ? p : `{${p.v}${(used[p.v] = (used[p.v] ?? 0) + 1) > 1 ? used[p.v] : ''}}`)).join('').replace(/\s+/g, ' ').trim()
    }
    const group = (n) => {
      let prop = '', top = ''
      for (let p = n; p; p = p.parent) {
        if (!prop && ts.isPropertyAssignment(p)) prop = p.name.getText(sf)
        if ((ts.isVariableDeclaration(p) || ts.isFunctionDeclaration(p)) && p.name) top = p.name.getText(sf)
      }
      return `${file}:${top}.${prop}`
    }
    const add = (n, base, kind = 'texto', more = {}) => {
      if (!/\p{L}{2}/u.test(base.replace(/\{\w+\}/g, ''))) return
      out.push({ base, src: `app/${file}`, line: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1, group: group(n), kind, ...more })
    }
    const hasJsx = (n) => ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n) || ts.isJsxFragment(n) || !!ts.forEachChild(n, (c) => hasJsx(c) || undefined)
    // what JSX leaves of its own text: lines trimmed and joined by one space
    const jsxText = (t) => {
      const l = t.split('\n')
      return l.map((x, i) => (i ? x.replace(/^\s+/, '') : x)).map((x, i) => (i < l.length - 1 ? x.replace(/\s+$/, '') : x)).filter(Boolean).join(' ')
    }
    const children = (n) => {
      const tag = n.openingElement?.tagName.getText(sf) ?? ''
      let run = [], at = null, words = false
      const end = () => {
        if (words) for (const r of cross(run)) add(at, join(r), /button/i.test(tag) ? 'boton' : 'texto', { tag })
        run = []; at = null; words = false
      }
      for (const c of n.children) {
        if (ts.isJsxText(c)) {
          const t = jsxText(c.text)
          if (!t) continue
          run.push([[t]]); at ??= c
          if (/\p{L}/u.test(t)) words = true
        } else if (ts.isJsxExpression(c) && c.expression && !hasJsx(c.expression)) {
          run.push(part(c.expression)); at ??= c
        } else if (!(ts.isJsxExpression(c) && !c.expression)) end()
      }
      end()
    }
    const visit = (n) => {
      if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n) || ts.isTypeNode(n) || ts.isTypeAliasDeclaration(n)) return
      if (ts.isJsxAttribute(n)) {
        const name = n.name.getText(sf)
        if (SKIP_ATTR.test(name) || /^(data-|on)/.test(name) && !/^on/.test(name)) return
        if (name === 'aria-label' || name === 'alt') return
        if (name === 'placeholder' && n.initializer) {
          const t = flat(ts.isJsxExpression(n.initializer) ? n.initializer.expression : n.initializer)
          for (const r of t ?? []) add(n, join(r), 'placeholder')
          return
        }
      }
      if (ts.isPropertyAssignment(n)) {
        if (SKIP_PROP.test(n.name.getText(sf)) && !flat(n.initializer)?.flat().some((x) => /\s/.test(x))) return
      }
      if (ts.isObjectLiteralExpression(n) && /\/lines\//.test(file)) {
        const get = (k) => n.properties.find((p) => p.name?.getText(sf) === k)?.initializer
        const id = get('id'), t = get('t'), s = get('s')
        if (id && t && s) return add(t, t.text, 'texto', { id: id.text, voz: s.text, cerca: get('sup')?.text === 'cerca', opt: true })
      }
      if (ts.isJsxElement(n) || ts.isJsxFragment(n)) children(n)
      const t = ts.isExpression(n) ? flat(n) : null
      if (t && !ts.isJsxText(n)) {
        const p = n.parent
        const cmp = p && ts.isBinaryExpression(p) && [K.EqualsEqualsEqualsToken, K.ExclamationEqualsEqualsToken].includes(p.operatorToken.kind)
        if (!cmp && !(p && (ts.isCaseClause(p) || ts.isElementAccessExpression(p) || ts.isLiteralTypeNode(p)))) for (const r of t) add(n, join(r))
        if (ts.isTemplateExpression(n)) n.templateSpans.forEach((s) => part(s.expression).some((p) => p.some((x) => typeof x === 'string')) || visit(s.expression))
        return
      }
      ts.forEachChild(n, visit)
    }
    visit(sf)
  }
  return out
}

/**
 * The texts as the Editor's fields: same key as before when the text (or its shape) was already
 * there in that file, a new one from the file and the words otherwise.
 */
export function readFields(app, before = []) {
  const byFile = new Map(), byText = new Map()
  const put = (m, k, f) => (m.get(k) ?? m.set(k, []).get(k)).push(f)
  for (const f of before) {
    put(byFile, f.src.split(':')[0] + '|' + skeleton(f.base), f)
    put(byText, skeleton(f.base), f)
  }
  const fields = new Map()
  const eran = new Map(before.map((f) => [f.key, f]))
  // two texts can make the same key («calzado», «Calzado»): the one that had it keeps it
  const libre = (key, base) => {
    for (let i = 1, k = key; ; k = `${key}-${++i}`) {
      const f = fields.get(k)
      if (f ? f.base === base : !eran.has(k)) return k
    }
  }
  const textos = readTexts(app)
  const siguen = new Set(textos.map((t) => t.src + '|' + skeleton(t.base)))
  // a text whose code moved to another file keeps its key, and with it the owner's edit
  const mudado = (sk) => (byText.get(sk) ?? []).filter((o) => !o.voz && !siguen.has(o.src.split(':')[0] + '|' + sk))
  for (const t of textos) {
    const sk = skeleton(t.base)
    // the same words in one file can be several keys (a dog's name, a title): they all stay
    const olds = t.id ? [before.find((f) => f.key === t.id)].filter(Boolean) : byFile.get(t.src + '|' + sk) ?? mudado(sk)
    const vars = (b) => (b.match(/\{\w+\}/g) ?? [])
    const list = olds.length ? olds.map((o) => ({ ...o, base: new Set(vars(o.base)).size === vars(o.base).length ? o.base : t.base })) : [{
      key: t.id ?? libre(`${slug(path.basename(t.src).replace(/\.\w+$/, ''))}-${slug(t.base)}`.slice(0, 70), t.base),
      label: t.voz ? 'Frase' : t.kind === 'boton' ? 'Botón' : t.kind === 'placeholder' ? 'Campo vacío' : /^h\d$/.test(t.tag ?? '') ? 'Título' : 'Texto',
      base: t.base, kind: t.kind, opt: !!t.opt, vars: {}, nuevo: true,
    }]
    for (const f of list) {
      if (t.id) f.base = t.base
      const was = fields.get(f.key)
      if (was) { if (!was.groups.includes(t.group)) was.groups.push(t.group); if (was.kind !== 'boton' && t.kind === 'boton' && was.nuevo) was.kind = 'boton', was.label = 'Botón'; continue }
      fields.set(f.key, { ...f, src: `${t.src}:${t.line}`, groups: [t.group], ...(t.voz ? { voz: t.voz, enFrases: 'frase-' + t.voz, cerca: t.cerca } : {}) })
    }
  }
  return fields
}
