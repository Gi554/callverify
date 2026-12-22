import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import test from 'node:test'
import assert from 'node:assert/strict'
import { parse, compileScript } from 'vue/compiler-sfc'
import { createRenderer, nextTick, h } from 'vue'
import ts from 'typescript'
const require = createRequire(import.meta.url)
const url = (code) =>
  'data:text/javascript;base64,' +
  Buffer.from(
    ts.transpileModule(code, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
    }).outputText,
  ).toString('base64')
function compile(file) {
  return compileScript(
    parse(readFileSync(new URL('../src/' + file, import.meta.url), 'utf8')).descriptor,
    {
      id: 'admin-home',
      inlineTemplate: true,
      templateOptions: { compilerOptions: { hoistStatic: false } },
    },
  )
    .content.replace(/import \{([^}]+)\} from 'lucide-vue-next'/g, (_, names) =>
      names
        .split(',')
        .filter((name) => name.trim())
        .map((name) => `const ${name.trim()}={render:()=>null}`)
        .join(';'),
    )
    .replace(/from ['"]vue['"]/g, `from '${pathToFileURL(require.resolve('vue')).href}'`)
    .replace(
      /import CrmAdminActivity from ['"]\.\/CrmAdminActivity\.vue['"]/g,
      `const CrmAdminActivity={render:()=>null}`,
    )
}
const home = url(compile('AdminHome.vue'))
const component = (
  await import(url(compile('CrmOverview.vue').replace("'./AdminHome.vue'", `'${home}'`)))
).default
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
  parentNode: (n) => n?.parent || null,
  nextSibling: (n) => {
    const siblings = n?.parent?.children || []
    return siblings[siblings.indexOf(n) + 1] || null
  },
  insert(n, p, a) {
    if (n.parent) {
      const old = n.parent.children.indexOf(n)
      if (old >= 0) n.parent.children.splice(old, 1)
    }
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
const text = (n) => (n.text || '') + (n.children || []).map(text).join('')
const today = new Date(Date.now() + 86400000).toISOString()
function fixture({
  workspace = 'assurance',
  role = 'administrator',
  summary = {},
  fail = '',
  agents = [
    { id: 5, name: 'Awa' },
    { id: 6, name: 'Koffi' },
  ],
} = {}) {
  const root = { children: [] },
    requests = [],
    navigations = []
  const request = async (path) => {
    requests.push(path)
    if (fail && path.startsWith(fail)) throw new Error('Service indisponible')
    if (path === 'setter-performance/') return { agents }
    if (path.startsWith('setter-performance/'))
      return { totals: { booked: path.includes('/5/') ? 4 : 2 } }
    if (path === 'lots/')
      return { available: 12, setters: [{ id: 5, name: 'Awa', assigned: 80 }], imports: [] }
    if (path === 'work-queue/lots/')
      return { available: 3, setters: [{ id: 5, name: 'Awa', assigned: 100, callable: 25 }] }
    if (path === 'visits/?period=missing_updates') return { count: 1, results: [] }
    if (path === 'follow-ups/summary/') return { open: 7, overdue: 2, closed: 4, total: 11 }
    if (path.startsWith('follow-ups/?state=overdue')) return { count: 4, results: [] }
    if (path === 'statistics/')
      return {
        from: '2026-09-22',
        to: '2026-10-22',
        totals: { performed: 0, not_performed: 0, cancelled: 0, upcoming: 0 },
      }
    return {
      results: [
        {
          id: 1,
          status: 'scheduled',
          starts_at: today,
          timezone: 'America/Toronto',
          contact: { name: 'Dossier Alpha' },
          prospect: { name: 'Dossier Alpha' },
        },
      ],
    }
  }
  const app = renderer.createApp({
    render: () =>
      h(
        component,
        {
          workspace,
          role,
          username: 'Admin de recette',
          summary: { contacts: 40, prospects: 40, ...summary },
          request,
          portal: async (path) => {
            requests.push(path)
            return {
              team: [
                { user_id: 5, user__username: 'awa', attempts: 96, calls: 90 },
                { user_id: 6, user__username: 'koffi', attempts: 30, calls: 28 },
              ],
            }
          },
          onNavigate: (value) => navigations.push(value),
        },
        { default: () => h('div', 'Alertes des mandats') },
      ),
  })
  app.mount(root)
  return { root, requests, navigations, close: () => app.unmount() }
}
const button = (f, label) => all(f.root).find((n) => n.tag === 'button' && text(n).includes(label))

test('Isolation client home opens its scheduled visits instead of the removed contact menu', async () => {
  const f = fixture({ workspace: 'isolation', role: 'client', summary: { upcoming: 3 } })
  try {
    await flush()
    button(f, 'Consulter mes visites programmées').props.onClick()
    assert.deepEqual(f.navigations, ['appointments'])
    assert.ok(f.requests.includes('visits/?period=upcoming'))
    assert.ok(!f.requests.includes('statistics/'))
    assert.doesNotMatch(text(f.root), /Consulter mes dossiers/)
  } finally {
    f.close()
  }
})

test('Assurance administrator home shows team counters, agenda and alerts without writing', async () => {
  const f = fixture()
  try {
    await flush()
    const page = text(f.root)
    assert.match(page, /^6Rendez-vous pris aujourd’hui/)
    assert.match(page, /126appels lancés/)
    assert.match(page, /40prospects/)
    assert.match(page, /7tâches ouvertes/)
    assert.match(page, /2 tâches en retard/)
    assert.match(page, /12 prospects sans setter/)
    assert.match(page, /AWAwa96480/)
    assert.match(page, /Prochains rendez-vous de l’équipe/)
    assert.match(page, /Dossier Alpha/)
    assert.match(page, /Alertes des mandats/)
    assert.ok(f.requests.includes('follow-ups/summary/'))
    assert.ok(!f.requests.includes('statistics/'))
    all(f.root)
      .find((n) => n.props?.['aria-label'] === 'Voir : tâches en retard')
      .props.onClick()
    button(f, 'Attribuer un lot').props.onClick()
    assert.deepEqual(f.navigations, ['followups', 'contacts'])
  } finally {
    f.close()
  }
})

test('Isolation administrator home counts overdue reminders and unassigned prospects', async () => {
  const f = fixture({ workspace: 'isolation', summary: { open_follow_ups: 5, unassigned: 3 } })
  try {
    await flush()
    const page = text(f.root)
    assert.match(page, /5tâches ouvertes/)
    assert.match(page, /4 tâches en retard/)
    assert.match(page, /1 visite sans résultat/)
    assert.match(page, /3 prospects sans setter/)
    assert.match(page, /75 %25 à appeler sur 100/)
    assert.match(page, /Prochaines visites de l’équipe/)
    assert.doesNotMatch(page, /Alertes des mandats/)
    assert.ok(f.requests.includes('follow-ups/?state=overdue'))
    assert.ok(!f.requests.includes('follow-ups/summary/'))
  } finally {
    f.close()
  }
})

test('failed task counters are shown as unavailable rather than zero', async () => {
  const f = fixture({ fail: 'follow-ups/' })
  try {
    await flush()
    const page = text(f.root)
    assert.match(page, /–tâches ouvertes/)
    assert.doesNotMatch(page, /tâches? en retard|Rien à régler/)
    assert.match(page, /Tâches indisponibles : Service indisponible/)
    assert.match(page, /Dossier Alpha/)
  } finally {
    f.close()
  }
})

test('today’s bookings stay unknown when one setter cannot be read', async () => {
  const f = fixture({ fail: 'setter-performance/6/' })
  try {
    await flush()
    assert.match(text(f.root), /^–Rendez-vous pris aujourd’hui/)
    assert.match(text(f.root), /KOKoffi30–/)
  } finally {
    f.close()
  }
})

test('setter home keeps its own view and loads no team counters', async () => {
  const f = fixture({ role: 'setter' })
  try {
    await flush()
    assert.doesNotMatch(text(f.root), /L’équipe/)
    assert.ok(!f.requests.some((path) => path.startsWith('follow-ups/')))
  } finally {
    f.close()
  }
})
