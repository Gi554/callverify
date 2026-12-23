import { createApp } from 'vue'
import Portal from './Portal.vue'
import { crmEntryRedirect } from './entrypoint'
import { askConfirmation } from './confirmation'
import './brand.css'
import './style.css'
import './workspace.css'
import './crm-theme.css'
import './compact-type.css'
import './isolation-ui.css'
import './pages.css'
import './supervision.css'
const redirect = crmEntryRedirect(new URL(window.location.href))
if (redirect) window.history.replaceState(null, '', redirect)

document.title = 'Orvia — Portail CRM'
if (import.meta.env.VITE_CRM_DEMO === 'true') document.title = 'Orvia — DÉMO FICTIVE'
const app = createApp(Portal)
app.provide('confirmer', askConfirmation)
app.mount('#app')
