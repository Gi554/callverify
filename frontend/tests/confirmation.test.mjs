import { readFileSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import ts from 'typescript'
const { askConfirmation } = await import(
  'data:text/javascript;base64,' +
    Buffer.from(
      ts.transpileModule(readFileSync(new URL('../src/confirmation.ts', import.meta.url), 'utf8'), {
        compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
      }).outputText,
    ).toString('base64')
)
function page() {
  const shown = []
  const make = (tag) => ({
    tag,
    children: [],
    attributes: {},
    listeners: {},
    append(...nodes) {
      this.children.push(...nodes)
    },
    setAttribute(name, value) {
      this.attributes[name] = value
    },
    addEventListener(name, run) {
      this.listeners[name] = run
    },
    remove() {
      shown.splice(shown.indexOf(this), 1)
    },
    showModal() {
      this.open = true
    },
    close() {
      this.open = false
      this.listeners.close()
    },
    focus() {
      globalThis.document.activeElement = this
    },
    isConnected: true,
  })
  const origin = make('button')
  globalThis.document = {
    activeElement: origin,
    createElement: make,
    body: { append: (node) => shown.push(node) },
  }
  return { shown, origin }
}
const buttons = (dialog) => dialog.children.at(-1).children
test('confirmation splits question and explanation, starts on the safe button and returns focus', async () => {
  const { shown, origin } = page()
  const reply = askConfirmation('Vider la liste « A » ? Les fiches traitées restent.', 'Vider')
  const [dialog] = shown
  assert.equal(dialog.children[0].textContent, 'Vider la liste « A » ?')
  assert.equal(dialog.children[1].textContent, 'Les fiches traitées restent.')
  const [no, yes] = buttons(dialog)
  assert.equal(document.activeElement, no)
  assert.equal(yes.textContent, 'Vider')
  yes.onclick()
  assert.equal(await reply, true)
  assert.equal(shown.length, 0)
  assert.equal(document.activeElement, origin)
})
test('confirmation treats Escape as no and never stacks two questions', async () => {
  const { shown } = page()
  const first = askConfirmation('Quitter ?')
  assert.equal(await askConfirmation('Supprimer ?'), false)
  assert.equal(shown.length, 1)
  shown[0].close()
  assert.equal(await first, false)
  const next = askConfirmation('Quitter ?')
  buttons(shown[0])[0].onclick()
  assert.equal(await next, false)
})
test('no component calls the browser question directly', async () => {
  const { readdirSync } = await import('node:fs')
  const base = new URL('../src/', import.meta.url)
  const direct = readdirSync(base)
    .filter((name) => name.endsWith('.vue'))
    .filter((name) =>
      /(?:if \(|!|\|\| |&& )(?:window\.)?confirm\(/.test(readFileSync(new URL(name, base), 'utf8')),
    )
  assert.deepEqual(direct, [])
})
