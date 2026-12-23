// One question at a time, in the Orvia style instead of the browser's own box.
// Components receive it through inject('confirmer'); without it they fall back to the browser.
export type Confirmer = (message: string, action?: string, stay?: string) => Promise<boolean>

let open = false

export const askConfirmation: Confirmer = (message, action = 'Confirmer', stay = 'Annuler') => {
  if (open) return Promise.resolve(false)
  open = true
  const origin = document.activeElement as HTMLElement | null
  // The question is the title; what follows it is the explanation.
  const cut = message.indexOf('? ')
  const element = (tag: string, text: string) => {
    const node = document.createElement(tag)
    node.textContent = text
    return node
  }
  const dialog = document.createElement('dialog')
  dialog.className = 'confirmation'
  const title = element('h2', cut < 0 ? message : message.slice(0, cut + 1))
  title.id = 'confirmation-question'
  dialog.setAttribute('role', 'alertdialog')
  dialog.setAttribute('aria-labelledby', title.id)
  dialog.append(title)
  if (cut >= 0) {
    const detail = element('p', message.slice(cut + 2))
    detail.id = 'confirmation-detail'
    dialog.setAttribute('aria-describedby', detail.id)
    dialog.append(detail)
  }
  const buttons = document.createElement('div')
  const no = element('button', stay) as HTMLButtonElement
  const yes = element('button', action) as HTMLButtonElement
  no.type = yes.type = 'button'
  no.className = 'confirmation-non'
  yes.className = 'confirmation-oui'
  buttons.append(no, yes)
  dialog.append(buttons)
  document.body.append(dialog)
  return new Promise((resolve) => {
    let answer = false
    no.onclick = () => dialog.close()
    yes.onclick = () => {
      answer = true
      dialog.close()
    }
    // Escape closes the dialog too, and always means "no".
    dialog.addEventListener('close', () => {
      open = false
      dialog.remove()
      if (origin?.isConnected) origin.focus()
      resolve(answer)
    })
    dialog.showModal()
    no.focus()
  })
}
