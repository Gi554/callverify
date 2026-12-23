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
  parse(readFileSync(new URL('../src/IsolationVisits.vue', import.meta.url), 'utf8')).descriptor,
  { id: 'qualification', inlineTemplate: true },
).content
code = code
  .replace(/import \{([^}]+)\} from 'lucide-vue-next'/g, (_, names) =>
    names
      .split(',')
      .filter((name) => name.trim())
      .map((name) => `const ${name.trim()}={render:()=>null}`)
      .join(';'),
  )
  .replace(/from ['"]vue['"]/g, `from '${pathToFileURL(require.resolve('vue')).href}'`)
  .replace(
    "'./booking-time'",
    JSON.stringify(url(readFileSync(new URL('../src/booking-time.ts', import.meta.url), 'utf8'))),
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
code = code
  .replace(
    "'./isolation-visit-display'",
    JSON.stringify(
      url(readFileSync(new URL('../src/isolation-visit-display.ts', import.meta.url), 'utf8')),
    ),
  )
  .replace(/import (\w+) from ['"]\.\/[^'"]+\.vue['"]/g, (_, name) =>
    name === 'IsolationC2'
      ? `const IsolationC2={setup(props,{expose,emit}){expose({focusEmail(){globalThis.c2Booking.events.push('focus-email')},getEmail(){return globalThis.c2Booking.email},async ensureSaved(){globalThis.c2Booking.events.push('c2');if(globalThis.c2Booking.fail)throw new Error('Conflit C2');emit('saved',7)}});return ()=>null}}`
      : name === 'SidePanel'
        ? `const ${name}={inheritAttrs:false,props:['open','title'],setup(props,{slots,emit}){return ()=>{if(props.title==='Renseigner le résultat de la visite'){globalThis.resultPanel={open:props.open,close:()=>emit('request-close')};return props.open?slots.default?.():null}return slots.default?.()}}}`
        : name === 'IsolationVisitResult'
          ? `const ${name}={props:['visit'],setup(props,{emit}){globalThis.resultForm={visit:props.visit,emit};return ()=>null}}`
          : `const ${name}={render:()=>null}`,
  )
  .replace(/vShow as _vShow,?/g, '')
code =
  code
    .replace(/vModelText as _vModelText,?/g, '')
    .replace(/vModelSelect as _vModelSelect,?/g, '')
    .replace(/vModelDynamic as _vModelDynamic,?/g, '') +
  ';const _vModelText={},_vModelSelect={},_vModelDynamic={},_vShow={};'
code = code.replace("'./agenda-jour'", JSON.stringify(agendaJour))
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
  parentNode: (n) => n.parent,
  nextSibling: (n) => n.parent?.children[n.parent.children.indexOf(n) + 1] || null,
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
function fixture({
  fail = false,
  google = false,
  publicationFail = false,
  email = 'prospect@example.test',
  absent = false,
  reactivation = false,
  representatives = [],
  directoryFail = false,
  clientResults = false,
  coming = false,
} = {}) {
  const root = { children: [] },
    writes = [],
    events = [],
    proofs = [],
    changes = []
  globalThis.c2Booking = { fail, events, email }
  const app = renderer.createApp(component, {
    prospectId: 7,
    role: clientResults ? 'client' : reactivation ? 'client' : 'setter',
    reactivationId: reactivation ? 99 : undefined,
    onChanged: () => changes.push(true),
    portal: async (path, body) => {
      if (path.startsWith('isolation/closers/')) {
        if (directoryFail) throw new Error('Annuaire indisponible')
        return { results: representatives, count: representatives.length }
      }
      if (path === 'internal/isolation/publish-visit/') {
        events.push('publication')
        if (publicationFail) throw new Error('Indisponible')
        return { state: 'synced' }
      }
      events.push('proof')
      proofs.push(body)
      return { proof: 'signed-proof' }
    },
    request: async (path, body) => {
      if (body) {
        events.push('booking')
        writes.push({ path, body })
        return { id: 42, ...(google ? { publication_proof: 'signed-publication' } : {}) }
      }
      if (
        reactivation &&
        path === 'isolation-unqualified/99/prospect/' &&
        writes.some((row) => row.path === 'visits/')
      )
        throw new Error('Fiche déjà programmée')
      if (
        path.startsWith('client-prospects/') ||
        path.startsWith('work-queue/') ||
        path === 'isolation-unqualified/99/prospect/'
      )
        return { id: 7, name: 'Client', revision: 3, assigned_setter: { id: 21 } }
      if (clientResults)
        return {
          results: [
            {
              id: 19,
              client: { id: 72, name: 'Client Isolation' },
              original_setter: { id: 21, name: 'Agent' },
              prospect: { id: 7, name: 'Client attendu' },
              status: 'scheduled',
              result_due: true,
              starts_at: '2026-01-01T10:00:00Z',
              ends_at: '2026-01-01T11:00:00Z',
              timezone: 'America/Toronto',
            },
          ],
          count: 1,
        }
      if (coming)
        return {
          results: [
            {
              id: 12,
              revision: 4,
              client: { id: 72, name: 'Client Isolation' },
              original_setter: { id: 21, name: 'Agent' },
              prospect: { id: 7, name: 'Client attendu' },
              status: 'scheduled',
              starts_at: '2030-11-30T20:00:00Z',
              ends_at: '2030-11-30T21:30:00Z',
              timezone: 'America/Toronto',
            },
          ],
          count: 1,
        }
      return {
        results: absent
          ? [
              {
                id: 12,
                status: 'scheduled',
                prospect: { id: 7, name: 'Client' },
                original_setter: { id: 21, name: 'Setter' },
                client: { id: 72, name: 'Client' },
                starts_at: '2026-01-01T10:00:00Z',
                ends_at: '2026-01-01T11:00:00Z',
                timezone: 'America/Toronto',
                result: {
                  performed: false,
                  closed: false,
                  outcome: 'not_performed',
                  created_at: '2026-01-01T12:00:00Z',
                },
              },
            ]
          : [],
        count: absent ? 1 : 0,
      }
    },
  })
  const view = app.mount(root)
  return { root, view, writes, events, app, proofs, changes }
}
async function submit(f) {
  const input = all(f.root).find((n) => n.tag === 'input' && n.props.type === 'datetime-local')
  input.props['onUpdate:modelValue']('2030-12-01T10:00')
  await flush()
  const form = all(f.root).find((n) => n.tag === 'form' && all(n).includes(input))
  await form.props.onSubmit({ preventDefault() {} })
  await flush()
}

test('a no-show starts a new visit linked to the previous occurrence, without modifying it', async () => {
  const f = fixture({ absent: true })
  try {
    await flush()
    const action = all(f.root).find(
      (n) => n.tag === 'button' && n.text?.includes('après cette absence'),
    )
    assert.ok(action)
    action.props.onClick()
    await flush()
    await submit(f)
    assert.equal(f.writes.length, 1)
    assert.equal(f.writes[0].path, 'visits/')
    assert.equal(f.writes[0].body.previous_visit_id, 12)
    assert.equal(f.writes[0].body.prospect_id, 7)
  } finally {
    f.app.unmount()
  }
})

test('rescheduling starts from the current Québec date and length, never a typed ISO value', async () => {
  const f = fixture({ coming: true })
  try {
    await flush()
    all(f.root)
      .find((n) => n.tag === 'button' && n.text?.trim() === 'Reporter')
      .props.onClick()
    await flush()
    const input = all(f.root).find((n) => n.tag === 'input' && n.props.type === 'datetime-local')
    const form = all(f.root).find((n) => n.tag === 'form' && all(n).includes(input))
    await form.props.onSubmit({ preventDefault() {} })
    await flush()
    assert.equal(f.writes[0].path, 'visits/12/reschedule/')
    assert.equal(f.writes[0].body.starts_at, '2030-11-30T15:00:00-05:00')
    assert.equal(f.writes[0].body.ends_at, '2030-11-30T16:30:00-05:00')
    assert.equal(f.writes[0].body.revision, 4)
  } finally {
    f.app.unmount()
  }
})

test('client requalification uses a bound entry proof and creates a Google visit on the same prospect', async () => {
  const f = fixture({ reactivation: true, google: true })
  try {
    await flush()
    await submit(f)
    assert.equal(f.writes.length, 1)
    assert.deepEqual(f.proofs, [{ prospect_id: 7, setter_id: 21, unqualified_id: 99 }])
    assert.equal(f.writes[0].body.unqualified_id, 99)
    assert.equal(f.writes[0].body.prospect_id, 7)
    assert.equal(f.writes[0].body.publication, 'google')
    assert.equal(f.changes.length, 1)
    assert.deepEqual(f.events, ['c2', 'proof', 'booking', 'publication'])
  } finally {
    f.app.unmount()
  }
})

test('client and setter book using the client calendar without calling the retired closer directory', async () => {
  for (const reactivation of [false, true]) {
    const f = fixture({
      reactivation,
      directoryFail: true,
      representatives: [{ id: 88, name: 'Ancien représentant' }],
    })
    try {
      await flush()
      await submit(f)
      assert.equal(f.writes.length, 1)
      assert.equal(f.proofs[0].closer_id, undefined)
      assert.equal(f.writes[0].body.timezone, 'America/Toronto')
      assert.equal(
        all(f.root).some((n) => n.tag === 'select' && all(n).some((c) => c.props?.value === '88')),
        false,
      )
    } finally {
      f.app.unmount()
    }
  }
})

test('Isolation booking awaits C2 saving and sends its new revision with an explicit Canadian instant', async () => {
  const f = fixture()
  try {
    await flush()
    await submit(f)
    assert.deepEqual(f.events, ['c2', 'proof', 'booking'])
    assert.equal(f.writes[0].path, 'visits/')
    assert.equal(f.writes[0].body.revision, 7)
    assert.equal(f.writes[0].body.prospect_id, 7)
    assert.equal(f.writes[0].body.starts_at, '2030-12-01T10:00:00-05:00')
    assert.equal(f.writes[0].body.ends_at, '2030-12-01T11:00:00-05:00')
    assert.equal(f.writes[0].body.proof, 'signed-proof')
  } finally {
    f.app.unmount()
  }
})

test('a failed C2 save stops booking before any proof or visit request', async () => {
  const f = fixture({ fail: true })
  try {
    await flush()
    await submit(f)
    assert.deepEqual(f.events, ['c2'])
    assert.equal(f.writes.length, 0)
    assert.ok(all(f.root).some((n) => n.props?.role === 'alert' && n.text === 'Conflit C2'))
  } finally {
    f.app.unmount()
  }
})

test('an interested prospect can be saved as unqualified with a reason and optional note, without booking', async () => {
  for (const fail of [false, true]) {
    const f = fixture({ fail })
    try {
      await flush()
      const action = all(f.root).find(
        (n) => n.tag === 'button' && n.text?.includes('Enregistrer un rendez-vous non qualifié'),
      )
      action.props.onClick()
      await flush()
      const form = all(f.root).find(
        (n) =>
          n.tag === 'form' &&
          all(n).some((child) => child.tag === 'option' && child.props.value === 'distance'),
      )
      const select = all(form).find((n) => n.tag === 'select')
      select.props['onUpdate:modelValue']('distance')
      await flush()
      await form.props.onSubmit({ preventDefault() {} })
      await flush()
      assert.equal(f.writes.length, fail ? 0 : 1)
      if (!fail) {
        assert.equal(f.writes[0].path, 'isolation-unqualified/')
        assert.equal(f.writes[0].body.reason, 'distance')
        assert.equal(f.writes[0].body.note, '')
        assert.equal(f.writes[0].body.revision, 7)
        assert.equal(f.writes[0].body.prospect_id, 7)
      }
    } finally {
      f.app.unmount()
    }
  }
})

test('Google publication follows the committed booking and a failure never posts a second visit', async () => {
  for (const publicationFail of [false, true]) {
    const f = fixture({ google: true, publicationFail })
    try {
      await flush()
      await submit(f)
      assert.deepEqual(f.events, ['c2', 'proof', 'booking', 'publication'])
      assert.equal(f.writes.length, 1)
      assert.equal(f.writes[0].body.publication, 'google')
      if (publicationFail)
        assert.ok(
          all(f.root).some(
            (n) => n.props?.role === 'status' && String(n.text).includes('conservée dans Orvia'),
          ),
        )
    } finally {
      f.app.unmount()
    }
  }
})

test('a new Google booking accepts an empty prospect email and preserves a provided email', async () => {
  const missing = fixture({ email: '' })
  try {
    await flush()
    await submit(missing)
    assert.equal(missing.writes[0].body.prospect_email, '')
    assert.equal(missing.writes[0].body.publication, 'google')
    assert.ok(missing.proofs.length)
    assert.ok(!missing.events.includes('focus-email'))
  } finally {
    missing.app.unmount()
  }
  const valid = fixture()
  try {
    await flush()
    await submit(valid)
    assert.equal(valid.writes[0].body.prospect_email, 'prospect@example.test')
  } finally {
    valid.app.unmount()
  }
})

test('client answers a due visit in the record itself and unsaved edits block closing', async () => {
  const f = fixture({ clientResults: true })
  try {
    await flush()
    assert.equal(globalThis.resultPanel.open, false)
    assert.equal(globalThis.resultForm.visit.id, 19)
    globalThis.resultForm.emit('dirty', true)
    await flush()
    let asked = 0
    const confirm = globalThis.window.confirm
    globalThis.window.confirm = () => {
      asked++
      return false
    }
    f.view.close()
    globalThis.window.confirm = confirm
    assert.equal(asked, 1)
    globalThis.resultForm.emit('saved')
    await flush()
    assert.equal(f.changes.length, 1)
  } finally {
    f.app.unmount()
  }
})
