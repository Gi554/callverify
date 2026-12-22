import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import test from 'node:test'
import assert from 'node:assert/strict'
import { parse, compileScript } from 'vue/compiler-sfc'
import { createRenderer, nextTick, h } from 'vue'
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
let code = compileScript(
  parse(readFileSync(new URL('../src/AssuranceProspects.vue', import.meta.url), 'utf8')).descriptor,
  {
    id: 'assurance-prospects',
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
  .replace(/from ['"]vue['"]/g, `from '${vue}'`)
  .replace(
    /import (\w+) from ['"]\.\/[^'"]+\.vue['"]/g,
    (_, name) =>
      `const ${name}={props:['open','title','role'],setup(p,{slots}){return()=>(${JSON.stringify(name)}==='SidePanel'&&!p.open)?null:stubH('div',{'data-component':${JSON.stringify(name)}},[slots.actions?.(),slots.default?.()])}}`,
  )
code =
  `import {h as stubH} from '${vue}';` +
  code
    .replace(/vModelText as _vModelText,?/g, '')
    .replace(/vModelSelect as _vModelSelect,?/g, '')
    .replace(/vModelCheckbox as _vModelCheckbox,?/g, '') +
  ';const _vModelText={},_vModelSelect={},_vModelCheckbox={};'
const component = (await import(url(code))).default
const renderer = createRenderer({
  createElement: (tag) => ({ tag, children: [], props: {} }),
  createText: (text) => ({ text }),
  createComment: () => ({}),
  setText: (n, t) => (n.text = t),
  setElementText: (n, t) => {
    n.children = []
    n.text = t
  },
  patchProp: (n, k, o, v) => (n.props[k] = v),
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
const text = (n) => (n.text || '') + (n.children || []).map(text).join('')
async function flush() {
  for (let i = 0; i < 5; i++) {
    await nextTick()
    await new Promise((resolve) => setImmediate(resolve))
  }
}
function fixture(
  role = 'administrator',
  second = false,
  ownLot = false,
  withCallback = false,
  serverState = null,
  beforeRequest = null,
  focus = null,
) {
  const root = { children: [] },
    requests = [],
    imported = [],
    state = serverState || { active: false, visited_ids: [], current_id: null }
  const request = async (path, body, method) => {
    requests.push({ path, body, method })
    if (beforeRequest) await beforeRequest(path, body)
    if (path === 'call-session/') {
      if (method !== 'POST') return structuredClone(state)
      if (body.action === 'start')
        Object.assign(state, { active: true, visited_ids: [], current_id: null })
      if (body.action === 'begin') state.current_id = body.contact_id
      if (body.action === 'complete') {
        state.visited_ids = [...new Set([...state.visited_ids, body.contact_id])]
        state.current_id = null
      }
      if (body.action === 'finish')
        Object.assign(state, { active: false, visited_ids: [], current_id: null })
      return structuredClone(state)
    }
    if (path === 'pipeline/')
      return {
        stages: [
          { key: 'new', label: 'Nouveau', active: true },
          { key: 'won', label: 'Gagné', active: true },
        ],
      }
    if (withCallback && path.includes('queue=callbacks'))
      return {
        count: 1,
        next: null,
        results: [
          {
            id: 10,
            name: 'Rappel existant',
            phone: '+15145559999',
            email: '',
            status: 'new',
            queue_reason: 'callback',
            updated_at: '2026-10-20T12:00:00Z',
          },
        ],
      }
    const detail = path.match(/^contacts\/(\d+)\/$/)
    if (detail)
      return { id: Number(detail[1]), name: 'Dossier ' + detail[1], phone: '+15145550000' }
    if (
      path.startsWith('contacts/?status=new') ||
      ((ownLot || role === 'setter') && path.startsWith('contacts/?mine=true'))
    )
      return {
        count: second ? 2 : 1,
        next: null,
        results: [
          {
            id: 11,
            name: 'Dossier Alpha',
            phone: '+15145550000',
            email: '',
            status: 'new',
            updated_at: '2026-10-20T12:00:00Z',
          },
          ...(second
            ? [
                {
                  id: 12,
                  name: 'Dossier Bravo',
                  phone: '+15145551111',
                  email: '',
                  status: 'new',
                  updated_at: '2026-10-20T12:00:00Z',
                },
              ]
            : []),
        ],
      }
    return { count: 0, next: null, results: [] }
  }
  const app = renderer.createApp({
    render: () =>
      h(component, {
        role,
        focus,
        request,
        portal: async () => ({}),
        onImported: (count) => imported.push(count),
      }),
  })
  app.mount(root)
  return { root, requests, state, imported, close: () => app.unmount() }
}
const button = (f, label) => all(f.root).find((n) => n.tag === 'button' && text(n).trim() === label)
const component_ = (f, name) => all(f.root).find((n) => n.props?.['data-component'] === name)
const callButtons = (f) =>
  all(f.root).filter((n) => String(n.props?.['aria-label'] || '').startsWith('Préparer l’appel'))

// Closing a file restores focus to the prospect card.
globalThis.document ??= { querySelector: () => null }

test('administrator sees the team board with call preparation', async () => {
  const f = fixture()
  try {
    await flush()
    assert.match(text(f.root), /ÉQUIPE ASSURANCE/)
    assert.match(text(f.root), /Tous les prospects de l’équipe/)
    assert.match(text(f.root), /Dossier Alpha/)
    assert.equal(callButtons(f).length, 1)
    assert.ok(f.requests.some(({ path }) => path.includes('queue=active')))
    const processed = all(f.root).find((n) => n.tag === 'input' && n.props.type === 'checkbox')
    processed.props['onUpdate:modelValue'](true)
    processed.props.onChange()
    await flush()
    assert.ok(f.requests.some(({ path }) => path.includes('queue=all')))
    assert.ok(all(f.root).some((n) => /Modifier le numéro/.test(n.props?.['aria-label'] || '')))
    assert.equal(component_(f, 'AssuranceContacts'), undefined)
  } finally {
    f.close()
  }
})

test('administrator switches to the list with imports and back to a refreshed board', async () => {
  const f = fixture()
  try {
    await flush()
    button(f, 'Liste et imports').props.onClick()
    await flush()
    const list = component_(f, 'AssuranceContacts')
    assert.ok(list)
    assert.doesNotMatch(text(f.root), /Dossier Alpha/)
    assert.equal(button(f, 'Actualiser'), undefined)
    list.props.onImported(42)
    assert.deepEqual(f.imported, [42])
    const before = f.requests.filter(({ path }) => path === 'pipeline/').length
    button(f, 'Tableau').props.onClick()
    await flush()
    assert.equal(f.requests.filter(({ path }) => path === 'pipeline/').length, before + 1)
    assert.match(text(f.root), /Dossier Alpha/)
  } finally {
    f.close()
  }
})

test('administrator opens the import screen directly from the board', async () => {
  const f = fixture()
  try {
    await flush()
    button(f, 'Importer des contacts').props.onClick()
    await flush()
    const list = component_(f, 'AssuranceContacts')
    assert.ok(list)
    assert.equal(list.props.autoImport ?? list.props['auto-import'], true)
    button(f, 'Tableau').props.onClick()
    await flush()
    assert.ok(button(f, 'Importer des contacts'))
  } finally {
    f.close()
  }
})

test('administrator opens and closes the lots panel from the board', async () => {
  const f = fixture()
  try {
    await flush()
    assert.equal(component_(f, 'AssuranceLots'), undefined)
    button(f, 'Attribuer des lots').props.onClick()
    await flush()
    assert.ok(component_(f, 'AssuranceLots'))
    button(f, 'Attribuer des lots').props.onClick()
    await flush()
    assert.equal(component_(f, 'AssuranceLots'), undefined)
  } finally {
    f.close()
  }
})

test('setter has no lots button', async () => {
  const f = fixture('setter')
  try {
    await flush()
    assert.equal(button(f, 'Attribuer des lots'), undefined)
  } finally {
    f.close()
  }
})

test('setter runs a call session with a countdown between prospects', async () => {
  const f = fixture('setter', true)
  try {
    await flush()
    assert.equal(button(f, 'Lancer une session d’appels') !== undefined, true)
    button(f, 'Lancer une session d’appels').props.onClick()
    await flush()
    const first = component_(f, 'AssuranceContactEditor')
    assert.equal(first.props.workflow, 'call')
    assert.equal(first.props['auto-call'], true)
    first.props.onClose()
    await flush()
    assert.match(text(f.root), /Prochain appel dans 5 s/)
    button(f, 'Appeler maintenant').props.onClick()
    await flush()
    assert.ok(component_(f, 'AssuranceContactEditor'))
    component_(f, 'AssuranceContactEditor').props.onClose()
    await flush()
    assert.match(text(f.root), /Session terminée/)
    assert.equal(button(f, 'Appeler maintenant'), undefined)
  } finally {
    f.close()
  }
})

test('slow next-contact lookup starts the countdown and pause cancels the pending call', async () => {
  let release
  let searches = 0
  const f = fixture('setter', true, false, false, null, (path) => {
    if (path.startsWith('contacts/?mine=true') && ++searches === 2)
      return new Promise((resolve) => {
        release = resolve
      })
  })
  try {
    await flush()
    button(f, 'Lancer une session d’appels').props.onClick()
    await flush()
    component_(f, 'AssuranceContactEditor').props.onClose()
    await flush()
    assert.match(text(f.root), /Prochain appel dans 5 s/)
    assert.equal(f.requests.filter(({ path }) => path === 'pipeline/').length, 1)
    button(f, 'Appeler maintenant').props.onClick()
    button(f, 'Mettre en pause').props.onClick()
    release()
    await flush()
    assert.deepEqual(f.state.visited_ids, [11])
    assert.equal(f.requests.filter(({ body }) => body?.action === 'begin').length, 1)
  } finally {
    f.close()
  }
})

test('the automatic transition starts exactly once after five seconds', async (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] })
  const f = fixture('setter', true)
  try {
    await flush()
    button(f, 'Lancer une session d’appels').props.onClick()
    await flush()
    component_(f, 'AssuranceContactEditor').props.onClose()
    await flush()
    const begins = () => f.requests.filter(({ body }) => body?.action === 'begin')
    t.mock.timers.tick(4000)
    assert.equal(begins().length, 1)
    t.mock.timers.tick(1000)
    await flush()
    assert.deepEqual(
      begins().map(({ body }) => body.contact_id),
      [11, 12],
    )
  } finally {
    f.close()
  }
})

test('setter call session does not pull prospects from the separate callbacks queue', async () => {
  const f = fixture('setter', false, false, true)
  try {
    await flush()
    button(f, 'Lancer une session d’appels').props.onClick()
    await flush()
    assert.ok(f.requests.some(({ path }) => path.includes('queue=callbacks')))
    assert.ok(f.requests.some(({ path }) => path === 'contacts/11/'))
    assert.ok(f.requests.every(({ path }) => path !== 'contacts/10/'))
  } finally {
    f.close()
  }
})

test('Assurance resumes the interrupted prospect without automatically redialing', async () => {
  const state = { active: true, visited_ids: [9], current_id: 11 }
  const f = fixture('setter', true, false, false, state)
  try {
    await flush()
    button(f, 'Reprendre la session').props.onClick()
    await flush()
    const editor = component_(f, 'AssuranceContactEditor')
    assert.equal(editor.props.contact.id, 11)
    assert.equal(editor.props['auto-call'], false)
    assert.match(text(f.root), /vérifiez son historique/)
    editor.props.onClose()
    await flush()
    assert.deepEqual(state.visited_ids, [9, 11])
    assert.equal(state.current_id, null)
    assert.ok(button(f, 'Appeler maintenant'))
  } finally {
    f.close()
  }
})

test('setter can stop the countdown', async () => {
  const f = fixture('setter', true)
  try {
    await flush()
    button(f, 'Lancer une session d’appels').props.onClick()
    await flush()
    component_(f, 'AssuranceContactEditor').props.onClose()
    await flush()
    button(f, 'Mettre en pause').props.onClick()
    await flush()
    assert.match(text(f.root), /progression est enregistrée sur le serveur/)
    assert.ok(button(f, 'Reprendre la session'))
    assert.equal(component_(f, 'AssuranceContactEditor'), undefined)
  } finally {
    f.close()
  }
})

test('administrator without a lot is told to take one before calling', async () => {
  const f = fixture()
  try {
    await flush()
    button(f, 'Lancer une session d’appels').props.onClick()
    await flush()
    assert.match(text(f.root), /Aucun prospect dans votre lot/)
    assert.equal(component_(f, 'AssuranceContactEditor'), undefined)
  } finally {
    f.close()
  }
})

test('administrator calls the prospects of their own lot', async () => {
  const f = fixture('administrator', true, true)
  try {
    await flush()
    button(f, 'Lancer une session d’appels').props.onClick()
    await flush()
    assert.ok(f.requests.some(({ path }) => path.startsWith('contacts/?mine=true')))
    const first = component_(f, 'AssuranceContactEditor')
    assert.equal(first.props.workflow, 'call')
    first.props.onClose()
    await flush()
    assert.match(text(f.root), /Prochain appel dans 5 s/)
  } finally {
    f.close()
  }
})

test('setter has no import button', async () => {
  const f = fixture('setter')
  try {
    await flush()
    assert.equal(button(f, 'Importer des contacts'), undefined)
  } finally {
    f.close()
  }
})

test('setter keeps call commands and has no list switch', async () => {
  const f = fixture('setter')
  try {
    await flush()
    assert.match(text(f.root), /MON ESPACE ASSURANCE/)
    assert.equal(callButtons(f).length, 1)
    assert.equal(button(f, 'Liste et imports'), undefined)
  } finally {
    f.close()
  }
})

test('dismissing the countdown modal stops the session without opening another prospect', async () => {
  const f = fixture('setter', true)
  try {
    await flush()
    button(f, 'Lancer une session d’appels').props.onClick()
    await flush()
    component_(f, 'AssuranceContactEditor').props.onClose()
    await flush()
    component_(f, 'CallCountdownModal').props.onStop()
    await flush()
    assert.match(text(f.root), /Session mise en pause/)
    assert.equal(component_(f, 'CallCountdownModal'), undefined)
    assert.equal(component_(f, 'AssuranceContactEditor'), undefined)
  } finally {
    f.close()
  }
})

test('Assurance opens a prospect from Calls before loading any board columns', async () => {
  const f = fixture('setter', false, false, false, null, null, { id: 42, mode: 'edit' })
  try {
    await flush()
    assert.ok(component_(f, 'AssuranceContactEditor'))
    assert.ok(f.requests.some((r) => r.path === 'contacts/42/'))
    assert.ok(!f.requests.some((r) => r.path.startsWith('contacts/?')))
    component_(f, 'AssuranceContactEditor').props.onClose()
    await flush()
    assert.ok(f.requests.some((r) => r.path.startsWith('contacts/?')))
  } finally {
    f.close()
  }
})
