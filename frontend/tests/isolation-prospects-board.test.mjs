import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import test from 'node:test'
import assert from 'node:assert/strict'
import { parse, compileScript } from 'vue/compiler-sfc'
import { createRenderer, nextTick } from 'vue'
import ts from 'typescript'
const require = createRequire(import.meta.url)
const url = (code) =>
  'data:text/javascript;base64,' +
  Buffer.from(
    ts.transpileModule(code, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
    }).outputText,
  ).toString('base64')
let code = compileScript(
  parse(readFileSync(new URL('../src/IsolationWorkQueue.vue', import.meta.url), 'utf8')).descriptor,
  {
    id: 'qualification',
    inlineTemplate: true,
    templateOptions: { compilerOptions: { hoistStatic: false } },
  },
).content
code = code
  .replace(
    "from './phone-number'",
    `from '${new URL('../src/phone-number.ts', import.meta.url).href}'`,
  )
  .replace(/import \{([^}]+)\} from 'lucide-vue-next'/g, (_, names) =>
    names
      .split(',')
      .filter((name) => name.trim())
      .map((name) => `const ${name.trim()}={render:()=>null}`)
      .join(';'),
  )
  .replace(/from ['"]vue['"]/g, `from '${pathToFileURL(require.resolve('vue')).href}'`)
code =
  code
    .replace(/vModelText as _vModelText,?/g, '')
    .replace(/vModelSelect as _vModelSelect,?/g, '')
    .replace(/vModelCheckbox as _vModelCheckbox,?/g, '')
    .replace(/vModelDynamic as _vModelDynamic,?/g, '') +
  ';const _vModelText={},_vModelSelect={},_vModelDynamic={},_vModelCheckbox={};'
code = code.replace(
  /import (\w+) from ['"]\.\/[^'"]+\.vue['"]/g,
  (_, name) =>
    `const ${name}={props:['open','title','autoOpen','autoCall','autoSend','session','role'],setup(p,{slots}){return()=>(${JSON.stringify(name)}==='SidePanel'&&!p.open)?null:stubH('div',{'data-component':${JSON.stringify(name)},'data-title':p.title,'data-auto-open':p.autoOpen,'data-auto-call':p.autoCall,'data-auto-send':p.autoSend,'data-session':p.session},[slots.actions?.(),slots.default?.()])}}`,
)
code = "import {h as stubH} from '" + pathToFileURL(require.resolve('vue')).href + "';" + code
const component = (await import(url(code))).default
globalThis.document = { activeElement: null }
globalThis.window = {
  addEventListener() {},
  removeEventListener() {},
  confirm() {
    return false
  },
}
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
function fixture(
  role = 'setter',
  ownLot = false,
  serverState = null,
  focus = null,
  boardGate = null,
) {
  const root = { children: [] },
    requests = [],
    portalCalls = [],
    state = serverState || { active: false, visited_ids: [], current_id: null }
  const row = (id, status) => ({
    id,
    name: 'Prospect ' + id,
    phone: '+10000000001',
    raw_phone: '+10000000001',
    campaign: { name: 'Campagne Démo' },
    commercial_status: status,
    commercial_label: status,
    assigned_setter: { id: 1, name: 'Setter' },
    revision: 2,
  })
  const app = renderer.createApp(component, {
    role,
    focus,
    request: async (path, body, method) => {
      requests.push({ path, body })
      if (boardGate && path.startsWith('work-queue/?')) await boardGate
      if (path === 'work-queue/session-plan/') {
        return {
          prospects: (role === 'setter' || ownLot ? [1, 2] : [])
            .filter((id) => !state.visited_ids.includes(id) && id !== state.current_id)
            .map((id) => row(id, 'to_contact')),
        }
      }
      if (path === 'call-session/') {
        if (method !== 'POST') return structuredClone(state)
        if (body.action === 'start')
          Object.assign(state, { active: true, visited_ids: [], current_id: null })
        if (body.action === 'begin') state.current_id = body.prospect_id
        if (body.action === 'complete') {
          state.visited_ids = [...new Set([...state.visited_ids, body.prospect_id])]
          state.current_id = null
        }
        if (body.action === 'finish')
          Object.assign(state, { active: false, visited_ids: [], current_id: null })
        return structuredClone(state)
      }
      if (path === 'workspace-dashboard/') return { callbacks_due: 2 }
      if (path.startsWith('work-queue/?')) {
        const q = new URLSearchParams(path.split('?')[1]),
          status = q.get('commercial_status'),
          page = Number(q.get('page'))
        if (q.get('owner') === 'me')
          return {
            count: 2,
            next: page === 1 ? 'next' : null,
            results: role === 'setter' || ownLot ? [row(page, 'to_contact')] : [],
          }
        if (q.get('due') === 'true') return { count: 0, next: null, results: [] }
        if (q.get('call_result')) {
          const result = q.get('call_result')
          const label = result === 'invalid_number' ? 'Numéro non attribué' : 'Appel coupé'
          return {
            count: 27,
            next: page === 1 ? 'next' : null,
            results: (page === 1 ? [1, 2] : [3]).map((id) => ({
              ...row(id, 'to_contact'),
              commercial_label: 'À contacter',
              last_call_result: result,
              last_call_result_label: label,
            })),
          }
        }
        return status === 'to_contact'
          ? {
              count: 27,
              next: page === 1 ? 'next' : null,
              results: page === 1 ? [row(1, status), row(2, status)] : [row(3, status)],
            }
          : status === 'interested'
            ? { count: 1, next: null, results: [row(4, status)] }
            : { count: 0, next: null, results: [] }
      }
      return row(Number(path.split('/')[1]), 'to_contact')
    },
    portal: async (path) => {
      portalCalls.push(path)
      return { results: [{ id: 1, name: 'Setter' }], count: 1 }
    },
  })
  app.mount(root)
  return { root, requests, portalCalls, state, app }
}
async function click(f, label) {
  const button = all(f.root).find((n) => n.tag === 'button' && text(n).trim() === label)
  assert.ok(button, label)
  await button.props.onClick()
  await flush()
}

test('admin result filter includes processed prospects and follows exports and pagination', async () => {
  const f = fixture('administrator')
  try {
    await flush()
    const field = all(f.root).find(
      (n) => n.props?.['aria-label'] === 'Filtrer par résultat d’appel',
    )
    assert.ok(field)
    field.props['onUpdate:modelValue']('invalid_number')
    await flush()
    f.requests.length = 0
    await field.props.onChange()
    await flush()
    const queries = f.requests
      .filter((r) => r.path.startsWith('work-queue/?'))
      .map((r) => new URLSearchParams(r.path.split('?')[1]))
    assert.equal(queries.length, 1)
    assert.ok(queries.every((q) => q.get('call_result') === 'invalid_number'))
    assert.ok(queries.every((q) => q.get('queue') === 'all' && !q.has('commercial_status')))
    const exporter = () => all(f.root).find((n) => n.props?.['data-component'] === 'ProspectExport')
    assert.equal(exporter().props.filters.call_result, 'invalid_number')
    assert.equal(exporter().props.filters.queue, 'all')
    assert.equal(exporter().props.blocked, false)
    await click(f, 'Afficher plus · 2 / 27')
    const more = f.requests.filter((r) => r.path.includes('page=2')).at(-1)
    assert.equal(new URLSearchParams(more.path.split('?')[1]).get('call_result'), 'invalid_number')
    const status = all(f.root).find(
      (n) => n.props?.['aria-label'] === 'Filtrer les prospects par statut',
    )
    status.props['onUpdate:modelValue']('callback_queue')
    await flush()
    await status.props.onChange()
    await flush()
    const callbackQuery = new URLSearchParams(
      f.requests
        .filter((r) => r.path.startsWith('work-queue/?'))
        .at(-1)
        .path.split('?')[1],
    )
    assert.equal(callbackQuery.get('queue'), 'callbacks')
    assert.equal(callbackQuery.has('commercial_status'), false)
    assert.equal(exporter().props.filters.queue, 'callbacks')
    assert.equal(exporter().props.filters.commercial_status, '')
    field.props['onUpdate:modelValue']('')
    await flush()
    await field.props.onChange()
    await flush()
    assert.equal(exporter().props.filters.call_result, '')
    assert.equal(
      f.requests.some((r) => r.body !== undefined),
      false,
    )
  } finally {
    f.app.unmount()
  }
})

for (const [result, label] of [
  ['invalid_number', 'Numéro non attribué'],
  ['disconnected', 'Appel coupé'],
]) {
  test(`${result} shows its true title and card labels instead of to contact`, async () => {
    const f = fixture('administrator')
    try {
      await flush()
      const filter = all(f.root).find(
        (n) => n.props?.['aria-label'] === 'Filtrer par résultat d’appel',
      )
      filter.props['onUpdate:modelValue'](result)
      await flush()
      await filter.props.onChange()
      await flush()
      const groups = all(f.root).filter((n) => n.props?.class === 'prospect-column')
      assert.equal(groups.length, 1)
      assert.equal(text(all(groups[0]).find((n) => n.tag === 'h2')), label)
      const badges = all(groups[0]).filter((n) => n.props?.class === 'prospect-stage')
      assert.equal(badges.length, 2)
      assert.ok(badges.every((n) => text(n) === label))
      assert.equal(text(groups[0]).includes('À contacter'), false)
      await click(f, 'Afficher plus · 2 / 27')
      assert.equal(all(groups[0]).filter((n) => n.props?.class === 'prospect-stage').length, 3)
    } finally {
      f.app.unmount()
    }
  })
}

test('setter does not see admin export result selector', async () => {
  const f = fixture()
  try {
    await flush()
    assert.equal(
      all(f.root).some((n) => n.props?.['aria-label'] === 'Filtrer par résultat d’appel'),
      false,
    )
    assert.equal(
      all(f.root).some((n) => n.props?.type === 'date'),
      false,
    )
  } finally {
    f.app.unmount()
  }
})

test('admin result dates follow the list, export and pagination and can be cleared', async () => {
  const f = fixture('administrator')
  try {
    await flush()
    const start = all(f.root).find(
      (n) => n.props?.['aria-label'] === 'Date de début du résultat d’appel',
    )
    const end = all(f.root).find(
      (n) => n.props?.['aria-label'] === 'Date de fin du résultat d’appel',
    )
    start.props['onUpdate:modelValue']('2026-11-01')
    end.props['onUpdate:modelValue']('2026-11-23')
    await flush()
    f.requests.length = 0
    await end.props.onChange()
    await flush()
    const queries = f.requests
      .filter((r) => r.path.startsWith('work-queue/?'))
      .map((r) => new URLSearchParams(r.path.split('?')[1]))
    assert.equal(queries.length, 8)
    assert.ok(
      queries.every(
        (q) =>
          q.get('call_result_from') === '2026-11-01' && q.get('call_result_to') === '2026-11-23',
      ),
    )
    const exporter = () => all(f.root).find((n) => n.props?.['data-component'] === 'ProspectExport')
    assert.equal(exporter().props.filters.call_result_from, '2026-11-01')
    assert.equal(exporter().props.filters.call_result_to, '2026-11-23')
    assert.equal(exporter().props.filters.queue, 'all')
    await click(f, 'Afficher plus · 2 / 27')
    const more = new URLSearchParams(
      f.requests
        .filter((r) => r.path.includes('page=2'))
        .at(-1)
        .path.split('?')[1],
    )
    assert.equal(more.get('call_result_from'), '2026-11-01')
    assert.equal(more.get('call_result_to'), '2026-11-23')
    start.props['onUpdate:modelValue']('')
    end.props['onUpdate:modelValue']('')
    await flush()
    await end.props.onChange()
    await flush()
    assert.equal(exporter().props.filters.call_result_from, '')
    assert.equal(exporter().props.filters.call_result_to, '')
    assert.equal(exporter().props.filters.queue, 'active')
  } finally {
    f.app.unmount()
  }
})
test('Isolation cards hide empty stages, paginate per stage and keep applied search', async () => {
  const f = fixture()
  try {
    await flush()
    const columns = () =>
      all(f.root).filter((n) => n.tag === 'section' && n.props.class === 'prospect-column')
    assert.equal(columns().length, 2)
    assert.equal(
      all(f.root).some((n) => n.tag === 'table'),
      false,
    )
    assert.equal(f.portalCalls.length, 0)
    const search = all(f.root).find((n) => n.props?.placeholder === 'Nom, téléphone ou référence')
    search.props['onUpdate:modelValue']('non appliqué')
    await flush()
    await click(f, 'Afficher plus · 2 / 27')
    assert.ok(text(f.root).includes('Prospect 3'))
    const more = f.requests.filter((r) => r.path.includes('page=2')).at(-1)
    assert.equal(new URLSearchParams(more.path.split('?')[1]).get('search'), '')
    assert.equal(
      f.requests.some((r) => r.body !== undefined),
      false,
    )
  } finally {
    f.app.unmount()
  }
})
test('phone opens the prospect drawer in preparation mode without posting a call', async () => {
  const f = fixture()
  try {
    await flush()
    const phone = all(f.root).find((n) => n.props?.title === 'Préparer l’appel')
    assert.ok(phone)
    await phone.props.onClick()
    await flush()
    assert.ok(
      all(f.root).some(
        (n) => n.props?.['data-component'] === 'CallAction' && n.props['data-auto-open'] === true,
      ),
    )
    assert.ok(f.requests.some((r) => r.path === 'work-queue/1/'))
    assert.equal(
      f.requests.some((r) => r.body !== undefined),
      false,
    )
    assert.equal(
      all(f.root).some((n) => n.props?.title === 'Affecter ou réattribuer'),
      false,
    )
  } finally {
    f.app.unmount()
  }
})
test('administrator retains assignment drawer and can prepare calls', async () => {
  const f = fixture('administrator')
  try {
    await flush()
    assert.equal(f.portalCalls.length, 1)
    assert.equal(
      all(f.root).some((n) => n.props?.title === 'Préparer l’appel'),
      true,
    )
    await all(f.root)
      .find((n) => n.props?.title === 'Affecter ou réattribuer')
      .props.onClick()
    await flush()
    assert.ok(all(f.root).some((n) => n.props?.['data-title'] === 'Affecter le prospect'))
    assert.ok(text(f.root).includes('Confirmer l’affectation'))
  } finally {
    f.app.unmount()
  }
})
test('administrator sees the weekly lot panel and can fold it; setter does not get it', async () => {
  const f = fixture('administrator')
  try {
    await flush()
    const open = all(f.root).find(
      (n) => n.tag === 'button' && text(n).trim() === 'Lot de la semaine',
    )
    assert.ok(open)
    assert.equal(
      all(f.root).some((n) => n.props?.['data-component'] === 'IsolationLots'),
      true,
    )
    open.props.onClick()
    await flush()
    assert.equal(
      all(f.root).some((n) => n.props?.['data-component'] === 'IsolationLots'),
      false,
    )
  } finally {
    f.app.unmount()
  }
  const g = fixture('setter')
  try {
    await flush()
    assert.equal(
      all(g.root).some((n) => n.tag === 'button' && text(n).trim() === 'Lot de la semaine'),
      false,
    )
  } finally {
    g.app.unmount()
  }
})
const component_ = (f, name) => all(f.root).find((n) => n.props?.['data-component'] === name)
const labelled = (f, label) =>
  all(f.root).find((n) => n.tag === 'button' && text(n).trim() === label)
test('setter calls from the paginated active lot even when the reminders filter is empty', async (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] })
  const f = fixture('setter')
  try {
    await flush()
    const reminders = all(f.root).find(
      (n) => n.tag === 'label' && text(n).includes('Rappels à traiter'),
    )
    const checkbox = all(reminders).find((n) => n.tag === 'input')
    checkbox.props['onUpdate:modelValue'](true)
    await checkbox.props.onChange()
    await flush()
    assert.match(text(f.root), /0 prospect\(s\)/)
    const start = labelled(f, 'Lancer une session d’appels')
    assert.equal(start.props.disabled, false)
    await start.props.onClick()
    await flush()
    const first = component_(f, 'IsolationProspectActivity')
    assert.equal(first.props['data-session'], true)
    assert.equal(component_(f, 'CallAction').props['data-auto-send'], true)
    first.props.onClose()
    await flush()
    assert.match(text(f.root), /Prochain appel dans 5 s/)
    const begins = () => f.requests.filter((r) => r.body?.action === 'begin')
    t.mock.timers.tick(4000)
    assert.equal(begins().length, 1)
    t.mock.timers.tick(1000)
    await flush()
    assert.equal(begins().length, 2)
    assert.equal(begins()[1].body.prospect_id, 2)
    assert.equal(component_(f, 'CallAction').props['data-auto-send'], true)
    assert.ok(component_(f, 'IsolationProspectActivity'))
    assert.equal(f.requests.filter((r) => r.path === 'work-queue/2/').length > 0, true)
    assert.equal(f.requests.filter((r) => r.path === 'work-queue/session-plan/').length, 1)
    assert.match(text(f.root), /0 prospect\(s\)/)
  } finally {
    f.app.unmount()
  }
})
test('setter can stop the countdown and the session ends after the last prospect', async () => {
  const f = fixture('setter')
  try {
    await flush()
    labelled(f, 'Lancer une session d’appels').props.onClick()
    await flush()
    component_(f, 'IsolationProspectActivity').props.onClose()
    await flush()
    labelled(f, 'Mettre en pause').props.onClick()
    await flush()
    assert.match(text(f.root), /progression est enregistrée sur le serveur/)
    assert.ok(labelled(f, 'Reprendre la session'))
    assert.equal(component_(f, 'IsolationProspectActivity'), undefined)
  } finally {
    f.app.unmount()
  }
})

test('a setter opens the first session prospect while board columns are still pending', async () => {
  let release
  const gate = new Promise((resolve) => {
    release = resolve
  })
  const f = fixture('setter', false, null, null, gate)
  try {
    await flush()
    const button = labelled(f, 'Lancer une session d’appels')
    assert.equal(button.props.disabled, false)
    await button.props.onClick()
    await flush()
    assert.ok(component_(f, 'IsolationProspectActivity'))
    assert.equal(f.requests.filter((r) => r.body?.action === 'begin').length, 1)
  } finally {
    release()
    f.app.unmount()
    await flush()
  }
})

test('Isolation resumes an interrupted prospect without automatically redialing', async () => {
  const state = { active: true, visited_ids: [9], current_id: 5 }
  const f = fixture('setter', false, state)
  try {
    await flush()
    await click(f, 'Reprendre la session')
    const activity = component_(f, 'IsolationProspectActivity')
    assert.equal(
      f.requests.some((r) => r.path === 'work-queue/session-plan/'),
      false,
    )
    assert.equal(activity.props['data-auto-call'], false)
    assert.equal(component_(f, 'CallAction').props['data-auto-send'], false)
    assert.match(text(f.root), /vérifiez son historique/)
    activity.props.onClose()
    await flush()
    assert.deepEqual(state.visited_ids, [9, 5])
    assert.equal(state.current_id, null)
    assert.ok(labelled(f, 'Appeler maintenant'))
  } finally {
    f.app.unmount()
  }
})
test('administrator without a lot is told to take one before calling', async () => {
  const f = fixture('administrator')
  try {
    await flush()
    labelled(f, 'Lancer une session d’appels').props.onClick()
    await flush()
    assert.match(text(f.root), /Aucun prospect dans votre lot/)
  } finally {
    f.app.unmount()
  }
})
test('administrator calls the prospects of their own lot', async () => {
  const f = fixture('administrator', true)
  try {
    await flush()
    labelled(f, 'Lancer une session d’appels').props.onClick()
    await flush()
    assert.ok(f.requests.some((r) => r.path === 'work-queue/session-plan/'))
    const first = component_(f, 'IsolationProspectActivity')
    assert.equal(first.props['data-session'], true)
    first.props.onClose()
    await flush()
    assert.match(text(f.root), /Prochain appel dans 5 s/)
  } finally {
    f.app.unmount()
  }
})

test('dismissing the countdown modal stops the session without opening another prospect', async () => {
  const f = fixture('setter')
  try {
    await flush()
    labelled(f, 'Lancer une session d’appels').props.onClick()
    await flush()
    component_(f, 'IsolationProspectActivity').props.onClose()
    await flush()
    component_(f, 'CallCountdownModal').props.onStop()
    await flush()
    assert.match(text(f.root), /Session arrêtée|Session mise en pause/)
    assert.equal(component_(f, 'CallCountdownModal'), undefined)
    assert.equal(component_(f, 'IsolationProspectActivity'), undefined)
  } finally {
    f.app.unmount()
  }
})

test('Isolation opens a prospect from Calls before loading any board columns', async () => {
  const f = fixture('setter', false, null, { id: 42, mode: 'edit' })
  try {
    await flush()
    assert.ok(component_(f, 'IsolationProspectActivity'))
    assert.ok(f.requests.some((r) => r.path === 'work-queue/42/'))
    assert.ok(!f.requests.some((r) => r.path.startsWith('work-queue/?')))
    component_(f, 'IsolationProspectActivity').props.onClose()
    await flush()
    assert.ok(f.requests.some((r) => r.path.startsWith('work-queue/?')))
  } finally {
    f.app.unmount()
  }
})
