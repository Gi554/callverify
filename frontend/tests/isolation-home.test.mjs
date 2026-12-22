import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import test from 'node:test'
import assert from 'node:assert/strict'
import { parse, compileScript } from 'vue/compiler-sfc'
import { createRenderer, nextTick } from 'vue'
import ts from 'typescript'
const require = createRequire(import.meta.url)
const vue = pathToFileURL(require.resolve('vue')).href
const url = (code) =>
  'data:text/javascript;base64,' +
  Buffer.from(
    ts.transpileModule(code, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
    }).outputText,
  ).toString('base64')
const display = await import(
  url(readFileSync(new URL('../src/isolation-visit-display.ts', import.meta.url), 'utf8'))
)
const jour = (name) => readFileSync(new URL(`../src/${name}.ts`, import.meta.url), 'utf8')
const grille = url(
  jour('calendar-grid').replace("'./booking-time'", JSON.stringify(url(jour('booking-time')))),
)
const agendaJour = url(
  readFileSync(new URL('../src/agenda-jour.ts', import.meta.url), 'utf8').replace(
    "'./calendar-grid'",
    JSON.stringify(grille),
  ),
)
let code = compileScript(
  parse(readFileSync(new URL('../src/IsolationClientHome.vue', import.meta.url), 'utf8'))
    .descriptor,
  { id: 'home', inlineTemplate: true },
).content
code = code
  .replace(/from ['"]vue['"]/g, `from '${vue}'`)
  .replace("'./agenda-jour'", JSON.stringify(agendaJour))
  .replace("'./isolation-visit-display'", JSON.stringify(url(jour('isolation-visit-display'))))
  .replace(/import \{([^}]+)\} from 'lucide-vue-next'/g, (_, names) =>
    names
      .split(',')
      .filter((n) => n.trim())
      .map((n) => `const ${n.trim()}={render:()=>null}`)
      .join(';'),
  )
  .replace(/import (\w+) from ['"]\.\/[^'"]+\.vue['"]/g, (_, name) =>
    name === 'CarnetFiches'
      ? "const CarnetFiches={props:['rows','selected'],emits:['select','back'],setup(p,{slots,emit}){return()=>stubH('div',{},[slots.head?.(),...p.rows.map((r)=>stubH('button',{onClick:()=>emit('select',r.id)},[r.time,r.name,r.detail].filter(Boolean).join(' '))),slots.foot?.(),p.selected==null?null:slots.default?.()])}}"
      : name === 'IsolationVisits'
        ? `const ${name}={props:['visitId','role'],setup(p){globalThis.openedVisit=p;return()=>null}}`
        : `const ${name}={render:()=>null}`,
  )
const component = (await import(url(`import {h as stubH} from '${vue}';` + code))).default
const renderer = createRenderer({
  createElement: (tag) => ({
    tag,
    tagName: tag.toUpperCase(),
    children: [],
    props: {},
    addEventListener() {},
    get options() {
      return this.children.filter((n) => n.tag === 'option')
    },
  }),
  createText: (text) => ({ text }),
  createComment: () => ({}),
  setText: (n, t) => (n.text = t),
  setElementText: (n, t) => {
    n.children = []
    n.text = t
  },
  patchProp: (n, k, o, v) => {
    n.props[k] = v
    if (k === 'value') {
      n.value = v
      n._value = v
    }
  },
  parentNode: (n) => n.parent,
  nextSibling: () => null,
  insert(n, p, a) {
    n.parent = p
    const i = p.children.indexOf(a)
    p.children.splice(i < 0 ? p.children.length : i, 0, n)
  },
  remove(n) {
    const i = n.parent?.children.indexOf(n)
    if (i >= 0) n.parent.children.splice(i, 1)
  },
})
const all = (n) => [n, ...(n.children || []).flatMap(all)]
async function flush() {
  for (let i = 0; i < 5; i++) {
    await nextTick()
    await new Promise((resolve) => setImmediate(resolve))
  }
}

const words = (node) =>
  all(node)
    .map((n) => n.text || '')
    .join(' ')
test('home lists today first, then expected results, and opens the exact visit', async () => {
  const paths = [],
    navigated = [],
    root = { children: [] },
    start = new Date(),
    visit = (id, name, starts, extra = {}) => ({
      id,
      status: 'scheduled',
      prospect: { name },
      starts_at: starts.toISOString(),
      ends_at: new Date(+starts + 3600000).toISOString(),
      ...extra,
    })
  const today = visit(42, 'Jade', start),
    due = visit(7, 'Noé', new Date(+start - 3 * 86400000), { result_due: true })
  const app = renderer.createApp(component, {
    summary: { missing_updates: 1 },
    username: 'Test',
    portal: async () => ({}),
    request: async (path) => {
      paths.push(path)
      if (path.startsWith('client-follow-ups/')) return { count: 4 }
      if (path.includes('result_due=true')) return { results: [due] }
      return { results: [today] }
    },
    onNavigate: (id) => navigated.push(id),
  })
  app.mount(root)
  try {
    await flush()
    assert.equal(paths.length, 4)
    assert.ok(paths.includes('visits/?result_due=true'))
    assert.ok(paths.includes('visits/?period=upcoming&status=scheduled'))
    assert.match(words(root), /1 visite aujourd’hui/)
    assert.match(words(root), /Mes relances \(4\)/)
    assert.match(words(root), /Jade.*Noé.*Résultat à compléter/)
    const button = (label) => all(root).find((n) => n.tag === 'button' && words(n).includes(label))
    button('Noé').props.onClick()
    await flush()
    assert.equal(globalThis.openedVisit.visitId, 7)
    assert.equal(globalThis.openedVisit.role, 'client')
    button('Résultats en retard').props.onClick()
    assert.deepEqual(navigated, ['missing-updates'])
  } finally {
    app.unmount()
  }
})
test('home exposes an unavailable visits service and never invents a zero count', async () => {
  const root = { children: [] }
  const app = renderer.createApp(component, {
    summary: {},
    username: 'Test',
    portal: async () => ({}),
    request: async () => {
      throw new Error('Indisponible')
    },
  })
  app.mount(root)
  try {
    await flush()
    assert.ok(all(root).some((n) => n.props?.role === 'alert' && n.text === 'Indisponible'))
    assert.doesNotMatch(words(root), /Mes relances \(|Aucune visite/)
  } finally {
    app.unmount()
  }
})
test('visit states preserve cancellations, absence, missing sale and explicit unqualification', () => {
  assert.equal(
    display.visitStatus({
      status: 'cancelled',
      next_visit_id: 2,
      result: { performed: true, closed: true },
    }),
    'Reprogrammé',
  )
  assert.equal(
    display.visitStatus({ result: { outcome: 'unqualified', performed: false } }),
    'Non qualifié',
  )
  assert.equal(display.visitStatus({ result: { performed: false } }), 'Non présenté')
  assert.equal(
    display.visitStatus({ result: { performed: true, closed: null } }),
    'Vente à préciser',
  )
  assert.equal(display.visitTone({ result_due: true }), 'amber')
})
test('visit tiles use the Quebec date across midnight and daylight saving changes', () => {
  assert.equal(display.visitDay('2026-11-02T02:30:00Z'), '01')
  assert.match(display.visitTime('2026-11-01T05:30:00Z'), /01.*30/)
  assert.match(display.visitTime('2026-11-01T06:30:00Z'), /01.*30/)
})
