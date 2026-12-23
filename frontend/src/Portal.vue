<script setup lang="ts">
import { ref, computed, onMounted, onErrorCaptured, provide } from 'vue';
import PortalLogin from './PortalLogin.vue';
import PortalMfaSetup from './PortalMfaSetup.vue';
import PortalWorkspaceChooser from './PortalWorkspaceChooser.vue';
import PlatformOverview from './PlatformOverview.vue';
import ClientFolders from './ClientFolders.vue';
import CrmShell from './CrmShell.vue';
import CrmOverview from './CrmOverview.vue';
import PayableAppointments from './PayableAppointments.vue';
import AdminJournal from './AdminJournal.vue';
import AdminAlerts from './AdminAlerts.vue';
import SetterPerformance from './SetterPerformance.vue';
import GeneratedReports from './GeneratedReports.vue';
import AdminSearch from './AdminSearch.vue';
import IsolationStatistics from './IsolationStatistics.vue';
import IsolationAgenda from './IsolationAgenda.vue';
import IsolationNotices from './IsolationNotices.vue';
import IsolationUnqualified from './IsolationUnqualified.vue';
import PortalAccess from './PortalAccess.vue';
import PortalPassword from './PortalPassword.vue';
import PortalRecovery from './PortalRecovery.vue';
import PortalInvitationAccept from './PortalInvitationAccept.vue';
import IsolationWorkQueue from './IsolationWorkQueue.vue';
import IsolationClient from './IsolationClient.vue';
import IsolationClientHome from './IsolationClientHome.vue';
import IsolationClientFollowUps from './IsolationClientFollowUps.vue';
import AssuranceContacts from './AssuranceContacts.vue';
import AssuranceProspects from './AssuranceProspects.vue';
import AssuranceAgreementRegistry from './AssuranceAgreementRegistry.vue';
import AssuranceAgreementAlerts from './AssuranceAgreementAlerts.vue';
import AssuranceAssignments from './AssuranceAssignments.vue';
import CrmAppointmentsCalendar from './CrmAppointmentsCalendar.vue';
import AssuranceAppointments from './AssuranceAppointments.vue';
import AssuranceAdvisorDay from './AssuranceAdvisorDay.vue';
import AssuranceAdvisorProspects from './AssuranceAdvisorProspects.vue';
import IsolationVisits from './IsolationVisits.vue';
import IsolationTasksBoard from './IsolationTasksBoard.vue';
import AssuranceFollowUps from './AssuranceFollowUps.vue';
import AssuranceSetterTasks from './AssuranceSetterTasks.vue';
import AssuranceNotifications from './AssuranceNotifications.vue';
import AssuranceAppointmentNotifications from './AssuranceAppointmentNotifications.vue';
import TaskAlerts from './TaskAlerts.vue';
import CallsCenter from './CallsCenter.vue';
import AssuranceReminders from './AssuranceReminders.vue';
import AssuranceStatistics from './AssuranceStatistics.vue';
import AssuranceFieldSettings from './AssuranceFieldSettings.vue';
import { RefreshCw } from 'lucide-vue-next';
import { appointmentLink, isolationVisitLink } from './appointment-link';
const pendingAppointment = ref(appointmentLink(new URL(location.href)));
const pendingIsolationVisit = ref(isolationVisitLink(new URL(location.href)));
const appointmentFocus = ref<number | null>(null);
type Membership = { workspace: string; role: string };
const user = ref<{
  username: string;
  superadmin?: boolean;
  workspaces: Membership[];
  admin_workspaces: string[];
  landing: string | null;
  mfa_enabled: boolean;
  mfa_required: boolean;
  support?: { expires: number };
} | null>(null);
const workspace = ref(''),
  error = ref(''),
  busy = ref(false),
  ready = ref(false);
const supportError = ref('');
const stoppingSupport = ref(false);
const supportSwitchOpen = ref(false);
const supportRoles: Record<string, string> = {
  administrator: 'Administrateur',
  setter: 'Setter',
  advisor: 'Conseiller',
  client: 'Client',
};
const supportSwitchBusy = ref(false);
const supportTargetSearch = ref('');
const supportTargets = ref<any[]>([]);
const supportTargetId = ref('');
const supportTargetWorkspace = ref('');
const supportSwitchReason = ref('');
const supportTargetPage = ref(1);
const supportTargetsNext = ref(false);
const activeSupportTarget = computed(
  () => supportTargets.value.find((target) => String(target.id) === supportTargetId.value) || null,
);
const activeSupportGrants = computed(
  () => activeSupportTarget.value?.memberships.filter((grant: any) => grant.active) || [],
);
const recoveryOpen = ref(false),
  resetUid = ref(''),
  resetToken = ref('');
const inviteId = ref(''),
  inviteToken = ref('');
const mfaPrompt = ref(false),
  authVersion = ref(0);
function closeRecovery() {
  recoveryOpen.value = false;
  resetUid.value = '';
  resetToken.value = '';
}
const passwordOpen = ref(false),
  calendarNotice = ref('');
const managing = ref(false),
  showPlatform = ref(true),
  accessSection = ref('users'),
  assuranceModule = ref('overview'),
  isolationModule = ref('overview');
const summary = ref<any>(null);
const notificationVersion = ref(0),
  contentVersion = ref(0),
  agreementDeadline = ref('');
async function refreshAssurance() {
  try {
    const data = await assurance('dashboard/');
    if (workspace.value === 'assurance') {
      summary.value = data;
      notificationVersion.value++;
    }
  } catch (e: any) {
    if (workspace.value === 'assurance') error.value = e.message;
  }
}
let csrf = '',
  workspaceVersion = 0;
const lastIncident = new Map<string, number>();
function reportIncident(area: string, kind: 'http' | 'network' | 'interface', status?: number) {
  if (!user.value || !['portal', 'assurance', 'isolation'].includes(area)) return;
  const key = `${area}:${kind}:${status ?? ''}`;
  const now = Date.now();
  if (now - (lastIncident.get(key) || 0) < 300_000) return;
  lastIncident.set(key, now);
  void portal('platform/incidents/', { area, kind, ...(status ? { status } : {}) }).catch(() => {});
}
onErrorCaptured(() => {
  reportIncident(workspace.value || 'portal', 'interface');
});

async function monitoredFetch(url: string, options: Parameters<typeof fetch>[1], area: string) {
  try {
    const response = await fetch(url, options);
    if (response.status >= 500) reportIncident(area, 'http', response.status);
    return response;
  } catch (error) {
    if (!(error instanceof DOMException && error.name === 'AbortError'))
      reportIncident(area, 'network');
    throw error;
  }
}
async function portal(path: string, body?: any, method?: string) {
  if (body !== undefined && !csrf) {
    const response = await fetch('/api/portal/csrf/', { credentials: 'include' });
    csrf = (await response.json()).csrfToken;
  }
  const options = {
    method: method || (body !== undefined ? 'POST' : 'GET'),
    credentials: 'include' as const,
    headers: { 'Content-Type': 'application/json', ...(csrf ? { 'X-CSRFToken': csrf } : {}) },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  };
  const url = '/api/portal/' + path;
  const response =
    path === 'platform/incidents/'
      ? await fetch(url, options)
      : await monitoredFetch(url, options, 'portal');
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    const failure = new Error(
      result.detail || fieldErrors(result) || 'Accès indisponible',
    ) as Error & { payload?: any; status?: number };
    failure.payload = result;
    failure.status = response.status;
    throw failure;
  }
  if (response.headers.get('Content-Disposition')?.includes('attachment')) return response.blob();
  return response.status === 204 ? null : response.json();
}
// Account forms: name the field in French when the message alone is ambiguous.
const fieldNames: Record<string, string> = {
  username: 'Identifiant',
  email: 'Adresse e-mail',
  mobile: 'Téléphone',
  role: 'Rôle',
  workspace: 'Espace',
};
function fieldErrors(result: Record<string, unknown>) {
  return Object.entries(result)
    .map(([key, value]) => {
      const message = errorMessages(value).join(' ');
      return message && fieldNames[key] ? `${fieldNames[key]} : ${message}` : message;
    })
    .filter(Boolean)
    .join(' · ');
}
function errorMessages(value: unknown): string[] {
  if (typeof value === 'string') return value.trim() ? [value] : [];
  if (Array.isArray(value)) return value.flatMap(errorMessages);
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([field, detail]) =>
    errorMessages(detail).map((message) =>
      ['c2', 'detail', 'non_field_errors'].includes(field) ? message : `${field} — ${message}`,
    ),
  );
}
// Display-only snapshots, scoped to this portal login and workspace.
function newProspectPreview() {
  let rows: any[] = [];
  let expires = 0;
  return {
    revision: 0,
    read() {
      return expires > Date.now() ? rows : [];
    },
    store(columns: any[]) {
      rows = columns;
      expires = Date.now() + 30000;
    },
    clear() {
      this.revision++;
      rows = [];
      expires = 0;
    },
  };
}
let prospectPreview = newProspectPreview();
function resetProspectPreview() {
  clearTimeout(flushTimer);
  flushTimer = undefined;
  samples.length = 0;
  prospectPreview.clear();
  prospectPreview = newProspectPreview();
}
const pendingBoardGrants = new Map<string, Promise<any>>();
function boardGrant(target: string) {
  const key = JSON.stringify([authVersion.value, workspaceVersion, user.value?.username, target]);
  const pending = pendingBoardGrants.get(key);
  if (pending) return pending;
  const grant = portal('access/' + target + '/', {}).finally(() => pendingBoardGrants.delete(key));
  pendingBoardGrants.set(key, grant);
  return grant;
}
type Sample = {
  area: string;
  operation: string;
  elapsed_ms: number;
  failed: boolean;
  server_ms: number | null;
  sql_ms: number | null;
};
const samples: Sample[] = [];
let flushTimer: ReturnType<typeof setTimeout> | undefined;
function recordSample(
  area: string,
  operation: string,
  started: number,
  failed: boolean,
  server: number | null = null,
  sql: number | null = null,
) {
  if (
    !user.value ||
    role.value !== 'setter' ||
    user.value.support ||
    workspace.value !== area ||
    samples.length >= 40
  )
    return;
  samples.push({
    area,
    operation,
    elapsed_ms: Math.min(600000, Math.round(performance.now() - started)),
    failed,
    server_ms: server,
    sql_ms: sql,
  });
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = undefined;
    const batch = samples.splice(0);
    if (batch.length) void portal('performance/', batch).catch(() => {});
  }, 2000);
}
provide('observeSetterJourney', recordSample);
async function business(path: string, body?: any, method?: string, target = workspace.value) {
  if ((method && method !== 'GET') || body !== undefined) prospectPreview.clear();
  const boardRead =
    body === undefined &&
    (!method || method === 'GET') &&
    (path === 'pipeline/' ||
      path === 'call-session/' ||
      path === 'workspace-dashboard/' ||
      path.startsWith('work-queue/?') ||
      path.startsWith('contacts/?'));
  const operation =
    boardRead && /^(contacts|work-queue)\/\?/.test(path)
      ? 'column'
      : /^(contacts|work-queue)\/\d+\/$/.test(path) && body === undefined
        ? 'contact'
        : body !== undefined && (path === 'appointments/transmit/' || path === 'visits/')
          ? 'booking'
          : body !== undefined && /\/(qualification|c2)\/$/.test(path)
            ? 'qualification'
            : '';
  const measured = operation && role.value === 'setter' && !user.value?.support;
  const started = performance.now();
  const identity = user.value;
  let server: number | null = null,
    sql: number | null = null,
    failed = true;
  try {
    const grant = await (boardRead ? boardGrant(target) : portal('access/' + target + '/', {}));
    // A leading slash would give `/api/assurance//…`, which the services answer with a 404.
    const response = await monitoredFetch(
      '/api/' + target + '/' + path.replace(/^\/+/, ''),
      {
        method: method || (body !== undefined ? 'POST' : 'GET'),
        headers: {
          ...(measured ? { 'X-Orvia-Timing': '1' } : {}),
          Authorization: 'Bearer ' + grant.token,
          ...(body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
        },
        ...(body !== undefined
          ? { body: body instanceof FormData ? body : JSON.stringify(body) }
          : {}),
      },
      target,
    );
    if (measured) {
      const timings = response.headers.get('Server-Timing') || '';
      const milliseconds = (name: string) => {
        const match = timings.match(new RegExp(name + ';dur=([0-9.]+)'));
        return match ? Math.round(Number(match[1])) : null;
      };
      server = milliseconds('app');
      sql = milliseconds('db');
    }
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      const failure = new Error(
        errorMessages(result?.detail ?? result).join(' · ') || 'Service métier indisponible',
      ) as Error & { status: number };
      failure.status = response.status;
      throw failure;
    }
    const data = response.headers.get('Content-Disposition')?.includes('attachment')
      ? await response.blob()
      : response.status === 204
        ? null
        : await response.json();
    failed = false;
    return data;
  } finally {
    if (measured && identity === user.value)
      recordSample(target, operation, started, failed, server, sql);
  }
}
function assurance(path: string, body?: any, method?: string) {
  return business(path, body, method, 'assurance');
}
function isolationDashboard(role: string) {
  return role === 'client' ? 'client-dashboard/' : 'workspace-dashboard/';
}
function isolation(path: string, body?: any, method?: string) {
  return business(path, body, method, 'isolation');
}
// Restore the last workspace for users who do not need the administrator chooser.
const LAST_WORKSPACE = 'amx-workspace';
function rememberedWorkspace() {
  try {
    return localStorage.getItem(LAST_WORKSPACE) || '';
  } catch {
    return '';
  }
}
async function enter(value: string) {
  if (!user.value?.workspaces.some((item) => item.workspace === value)) return;
  try {
    localStorage.setItem(LAST_WORKSPACE, value);
  } catch {
    /* Storage unavailable: the profile menu still switches spaces. */
  }
  resetProspectPreview();
  const version = ++workspaceVersion;
  error.value = '';
  busy.value = true;
  workspace.value = value;
  summary.value = null;
  // Advisors start in their agenda, with their own prospects and availability settings.
  assuranceModule.value = role.value === 'advisor' ? 'appointments' : 'overview';
  appointmentFocus.value = null;
  if (value === 'assurance' && pendingAppointment.value && role.value === 'advisor') {
    appointmentFocus.value = pendingAppointment.value;
    pendingAppointment.value = null;
    const url = new URL(location.href);
    url.searchParams.delete('appointment');
    url.searchParams.delete('workspace');
    history.replaceState(null, '', url.pathname + url.search + url.hash);
  }
  isolationModule.value = 'overview';
  if (value === 'isolation' && pendingIsolationVisit.value && role.value === 'client') {
    isolationModule.value = 'appointments';
    appointmentFocus.value = pendingIsolationVisit.value;
    pendingIsolationVisit.value = null;
    const url = new URL(location.href);
    url.searchParams.delete('visit');
    url.searchParams.delete('workspace');
    history.replaceState(null, '', url.pathname + url.search + url.hash);
  }
  managing.value = false;
  passwordOpen.value = false;
  try {
    const data = await business(
      value === 'isolation'
        ? isolationDashboard(
            user.value?.workspaces.find((m) => m.workspace === 'isolation')?.role || '',
          )
        : 'dashboard/',
      undefined,
      undefined,
      value,
    );
    if (version === workspaceVersion) summary.value = data;
  } catch (e: any) {
    if (version === workspaceVersion) {
      error.value = e.message;
      summary.value = null;
    }
  } finally {
    if (version === workspaceVersion) busy.value = false;
  }
}
async function login(credentials: { username: string; password: string; code: string }) {
  busy.value = true;
  error.value = '';
  try {
    const authenticated = await portal('login/', {
      username: credentials.username,
      password: credentials.password,
      code: credentials.code,
    });
    csrf = '';
    mfaPrompt.value = false;
    authVersion.value++;
    user.value = authenticated;
    showPlatform.value = true;
    if (authenticated.mfa_required) return;
    // A single authorised space opens directly; several are listed in « Mes espaces ».
    if (
      pendingIsolationVisit.value &&
      authenticated.workspaces.some(
        (m: Membership) => m.workspace === 'isolation' && m.role === 'client',
      )
    )
      await enter('isolation');
    else if (
      pendingAppointment.value &&
      authenticated.workspaces.some(
        (m: Membership) => m.workspace === 'assurance' && m.role === 'advisor',
      )
    )
      await enter('assurance');
    else if (!authenticated.superadmin && authenticated.workspaces.length === 1)
      await enter(authenticated.workspaces[0].workspace);
  } catch (e: any) {
    error.value = e.message;
    mfaPrompt.value = !!e.payload?.mfa_required;
  } finally {
    credentials.password = '';
    busy.value = false;
  }
}
async function completeMfa() {
  busy.value = true;
  error.value = '';
  try {
    const authenticated = await portal('session/');
    user.value = authenticated;
    if (!authenticated.superadmin && authenticated.workspaces.length === 1)
      await enter(authenticated.workspaces[0].workspace);
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
async function refreshWorkspace() {
  const target = workspace.value,
    version = ++workspaceVersion;
  error.value = '';
  busy.value = true;
  try {
    const data = await business(
      target === 'assurance' ? 'dashboard/' : isolationDashboard(role.value),
      undefined,
      undefined,
      target,
    );
    if (version === workspaceVersion) {
      summary.value = data;
      notificationVersion.value++;
      contentVersion.value++;
    }
  } catch (e: any) {
    if (version === workspaceVersion) error.value = e.message;
  } finally {
    if (version === workspaceVersion) busy.value = false;
  }
}
async function refreshIsolation() {
  try {
    const data = await isolation(isolationDashboard(role.value));
    if (workspace.value === 'isolation') summary.value = data;
  } catch (e: any) {
    if (workspace.value === 'isolation') error.value = e.message;
  }
}
async function logout() {
  if (user.value?.support) return stopSupport();
  await portal('session/', {});
  workspaceVersion++;
  try {
    for (const key of Object.keys(sessionStorage))
      if (key.startsWith('amx-call:')) sessionStorage.removeItem(key);
  } catch {}
  resetProspectPreview();
  user.value = null;
  workspace.value = '';
  summary.value = null;
  passwordOpen.value = false;
  csrf = '';
}

async function stopSupport() {
  if (stoppingSupport.value) return;
  stoppingSupport.value = true;
  supportError.value = '';
  try {
    await portal('platform/support/stop/', {});
    window.location.assign('/crm');
  } catch (cause) {
    supportError.value = cause instanceof Error ? cause.message : 'Retour indisponible.';
    stoppingSupport.value = false;
  }
}

async function loadSupportTargets(page = 1) {
  supportSwitchBusy.value = true;
  supportError.value = '';
  try {
    const query = encodeURIComponent(supportTargetSearch.value.trim());
    const data = await portal(`platform/accounts/?page=${page}&search=${query}`);
    supportTargets.value = data.results.filter(
      (target: any) =>
        target.active && !target.protected && target.memberships.some((grant: any) => grant.active),
    );
    supportTargetPage.value = page;
    supportTargetsNext.value = !!data.next;
    if (!supportTargets.value.some((target: any) => String(target.id) === supportTargetId.value)) {
      supportTargetId.value = '';
      supportTargetWorkspace.value = '';
    }
  } catch (cause) {
    supportError.value = cause instanceof Error ? cause.message : 'Liste des comptes indisponible.';
  } finally {
    supportSwitchBusy.value = false;
  }
}

async function toggleSupportSwitcher() {
  supportSwitchOpen.value = !supportSwitchOpen.value;
  supportError.value = '';
  if (supportSwitchOpen.value) await loadSupportTargets();
}

function chooseSupportTarget() {
  supportTargetWorkspace.value = activeSupportGrants.value[0]?.workspace || '';
}

async function switchSupportAccount() {
  if (!activeSupportTarget.value || !supportTargetWorkspace.value || supportSwitchBusy.value)
    return;
  supportSwitchBusy.value = true;
  supportError.value = '';
  try {
    await portal('platform/support/switch/', {
      user_id: activeSupportTarget.value.id,
      workspace: supportTargetWorkspace.value,
      reason: supportSwitchReason.value.trim(),
    });
    window.location.assign('/crm');
  } catch (cause) {
    supportError.value =
      cause instanceof Error ? cause.message : 'Changement de compte indisponible.';
    supportSwitchBusy.value = false;
  }
}

const role = computed(
  () =>
    summary.value?.role ||
    user.value?.workspaces.find((item) => item.workspace === workspace.value)?.role ||
    '',
);
const activeModule = computed(() =>
  workspace.value === 'assurance' ? assuranceModule.value : isolationModule.value,
);
const navigation = computed(() => {
  if (!workspace.value) return [];
  if (workspace.value === 'assurance' && role.value === 'advisor')
    return [
      { id: 'appointments', label: 'Mes rendez-vous', icon: 'appointments' },
      { id: 'contacts', label: 'Mes prospects', icon: 'contacts' },
    ];
  if (workspace.value === 'isolation' && role.value === 'client')
    return [
      { id: 'overview', label: 'Vue d’ensemble', icon: 'overview' },
      { id: 'appointments', label: 'Rendez-vous à venir', icon: 'appointments' },
      { id: 'visit-history', label: 'Rendez-vous passés', icon: 'appointments' },
      { id: 'personal-followups', label: 'À recontacter par moi-même', icon: 'followups' },
      { id: 'missing-updates', label: 'Rendez-vous sans mise à jour', icon: 'appointments' },
      { id: 'contacts', label: 'Mes fiches clients', icon: 'contacts' },
      { id: 'unqualified', label: 'Rendez-vous non qualifiés', icon: 'contacts' },
      { id: 'isolation-agenda', label: 'Agenda et disponibilités', icon: 'appointments' },
    ];
  const items = [
    { id: 'overview', label: 'Vue d’ensemble', icon: 'overview' },
    {
      id: 'contacts',
      label: role.value === 'client' ? 'Mes dossiers' : 'Contacts',
      icon: 'contacts',
    },
    {
      id: 'appointments',
      label: workspace.value === 'assurance' ? 'Rendez-vous' : 'Visites',
      icon: 'appointments',
    },
  ];
  if (workspace.value === 'assurance') {
    if (role.value !== 'advisor')
      items.push(
        { id: 'followups', label: 'Tâches de suivi', icon: 'followups' },
        { id: 'statistics', label: 'Statistiques', icon: 'statistics' },
        {
          id: 'assignments',
          label: role.value === 'administrator' ? 'Affectations' : 'Mes conseillers',
          icon: 'assignments',
        },
      );
    if (role.value === 'administrator')
      items.push(
        { id: 'compensation', label: 'Suivi et rémunération', icon: 'statistics' },
        { id: 'agreements', label: 'Mandats et contrats', icon: 'agreements' },
        { id: 'fields', label: 'Paramètres métier', icon: 'fields' },
      );
  } else {
    if (role.value === 'administrator')
      items.push({ id: 'unqualified', label: 'Rendez-vous non qualifiés', icon: 'contacts' });
    if (role.value === 'administrator')
      items.push({
        id: 'personal-followups',
        label: 'Relances personnelles du client',
        icon: 'followups',
      });
    if (role.value === 'administrator')
      items.push({
        id: 'missing-updates',
        label: 'Rendez-vous sans mise à jour',
        icon: 'appointments',
      });
    if (role.value === 'administrator')
      items.push({ id: 'compensation', label: 'Suivi et rémunération', icon: 'statistics' });
    if (['client', 'administrator'].includes(role.value))
      items.push({
        id: 'isolation-agenda',
        label: 'Agenda et disponibilités',
        icon: 'appointments',
      });
    if (['setter', 'administrator'].includes(role.value))
      items.push({ id: 'followups', label: 'Tâches de rappel', icon: 'followups' });
    items.push({ id: 'statistics', label: 'Statistiques', icon: 'statistics' });
  }
  // Setters and administrators call from a prospect card; administrators keep team history.
  if (role.value === 'administrator')
    items.splice(1, 0, { id: 'client-folders', label: 'Dossiers clients', icon: 'agreements' });
  if (['setter', 'administrator'].includes(role.value))
    items.push({ id: 'calls', label: 'Appels', icon: 'calls' });
  if (['administrator', 'setter'].includes(role.value))
    items.push({
      id: 'setter-performance',
      label: role.value === 'setter' ? 'Ma performance' : 'Performance des setters',
      icon: 'statistics',
    });
  if (role.value === 'administrator')
    items.push({ id: 'admin-search', label: 'Recherche avancée', icon: 'contacts' });
  if (role.value === 'administrator')
    items.push({ id: 'generated-reports', label: 'Rapports', icon: 'statistics' });
  if (role.value === 'administrator')
    items.push({ id: 'admin-alerts', label: 'Centre d’alertes', icon: 'followups' });
  if (role.value === 'administrator')
    items.push({ id: 'admin-journal', label: 'Journal d’activité', icon: 'followups' });
  if (role.value === 'setter')
    items.push({ id: 'earnings', label: 'Mes gains et mon objectif', icon: 'statistics' });
  return items;
});
// Prospect card to open on arrival in Prospects.
const prospectFocus = ref<{ id: number; mode: 'edit' | 'call' } | null>(null);
function openProspect(value: { id: number; mode: 'edit' | 'call' }) {
  prospectFocus.value = value;
  selectModule('contacts');
}
function openIsolationVisit(id: number) {
  selectModule('appointments');
  appointmentFocus.value = id;
}
function openAssuranceAppointment(id: number) {
  selectModule('appointments');
  appointmentFocus.value = id;
}
const pageTitle = computed(
  () => navigation.value.find((item) => item.id === activeModule.value)?.label || 'Mes espaces',
);
const prospectNavigationStart = ref<number>();
function recordNavigation(operation: string, started: number) {
  if (started !== prospectNavigationStart.value) return;
  prospectNavigationStart.value = undefined;
  recordSample(workspace.value, operation, started, false);
}
function selectModule(id: string) {
  if (!navigation.value.some((item) => item.id === id)) return;
  prospectNavigationStart.value = id === 'contacts' ? performance.now() : undefined;
  if (id !== 'contacts') prospectFocus.value = null;
  if (id !== 'appointments') appointmentFocus.value = null;
  managing.value = false;
  passwordOpen.value = false;
  if (workspace.value === 'assurance') assuranceModule.value = id;
  else isolationModule.value = id;
  window.scrollTo({ top: 0, behavior: 'auto' });
}
function openAccount() {
  passwordOpen.value = !passwordOpen.value;
  managing.value = false;
}
function openAccess() {
  if (!ready.value || !workspace.value || !user.value?.admin_workspaces?.length) return;
  accessSection.value = 'users';
  managing.value = !managing.value;
  passwordOpen.value = false;
}
async function openPlatformAction(target: string, section: string) {
  if (!user.value?.admin_workspaces.includes(target)) return;
  await enter(target);
  if (workspace.value !== target) return;
  accessSection.value = section;
  managing.value = true;
}
async function openPlatformProspect(target: string, id: number) {
  if (!user.value?.admin_workspaces.includes(target)) return;
  await enter(target);
  if (workspace.value === target) openProspect({ id, mode: 'edit' });
}
const title = (value: string) => (value === 'assurance' ? 'Assurance' : 'Isolation');
onMounted(async () => {
  const oauth = location.pathname.match(/^\/crm\/oauth\/(google|microsoft|calendly)$/);
  if (oauth) {
    const query = new URLSearchParams(location.search);
    const body: any = { state: query.get('state') || '' };
    if (query.has('error')) body.error = query.get('error');
    else body.code = query.get('code') || '';
    history.replaceState(null, '', '/crm');
    try {
      await portal(
        oauth[1] === 'calendly' ? 'calendly/callback/' : 'calendar/callback/' + oauth[1] + '/',
        body,
      );
      passwordOpen.value = true;
      calendarNotice.value =
        oauth[1] === 'calendly'
          ? 'Calendly connecté. Ouvrez Mon agenda ou Mon compte pour choisir votre page de réservation.'
          : 'Agenda connecté. Consultez Mon compte et mes sessions pour vérifier les disponibilités.';
    } catch (e: any) {
      calendarNotice.value = e.message;
    }
  }
  const invitation = location.hash.match(/^#invite=([a-f0-9-]{36}):([A-Za-z0-9_-]+)$/);
  if (invitation) {
    inviteId.value = invitation[1]!;
    inviteToken.value = invitation[2]!;
    history.replaceState(null, '', location.pathname + location.search);
    ready.value = true;
    return;
  }
  const recovery = location.hash.match(/^#reset=([A-Za-z0-9_-]+):([A-Za-z0-9_-]+)$/);
  if (recovery) {
    resetUid.value = recovery[1]!;
    resetToken.value = recovery[2]!;
    recoveryOpen.value = true;
    history.replaceState(null, '', location.pathname + location.search);
    ready.value = true;
    return;
  }
  try {
    user.value = await portal('session/');
    const allowed = user.value?.workspaces.map((item) => item.workspace) || [];
    const chooseWorkspace =
      !!user.value?.superadmin || (allowed.length > 1 && !!user.value?.admin_workspaces?.length);
    const target = [
      pendingIsolationVisit.value ? 'isolation' : '',
      pendingAppointment.value ? 'assurance' : '',
      chooseWorkspace ? '' : rememberedWorkspace(),
      chooseWorkspace ? '' : user.value?.landing || '',
      chooseWorkspace ? '' : allowed[0] || '',
    ].find((value) => value && allowed.includes(value));
    if (target && !user.value?.mfa_required) await enter(target);
  } catch {
  } finally {
    ready.value = true;
  }
});
</script>
<template>
  <aside v-if="user?.support" class="portal-support-banner" aria-label="Session d’assistance">
    <strong>Assistance · {{ user.username }}</strong>
    <button
      type="button"
      class="secondary"
      :disabled="stoppingSupport || supportSwitchBusy"
      @click="toggleSupportSwitcher"
    >
      {{ supportSwitchOpen ? 'Fermer le changement de compte' : 'Changer de compte' }}
    </button>
    <button type="button" class="secondary" :disabled="stoppingSupport" @click="stopSupport">
      Terminer l’assistance
    </button>
    <span v-if="supportError" role="alert">{{ supportError }}</span>
    <form
      v-if="supportSwitchOpen"
      class="portal-support-switch"
      @submit.prevent="switchSupportAccount"
    >
      <label>
        <span>Rechercher un compte</span>
        <span class="portal-support-search">
          <input v-model="supportTargetSearch" type="search" placeholder="Nom ou adresse e-mail" />
          <button
            type="button"
            class="secondary"
            :disabled="supportSwitchBusy"
            @click="loadSupportTargets(1)"
          >
            Rechercher
          </button>
        </span>
      </label>
      <label>
        <span>Compte actif</span>
        <select v-model="supportTargetId" required @change="chooseSupportTarget">
          <option disabled value="">Sélectionner un compte</option>
          <option v-for="target in supportTargets" :key="target.id" :value="String(target.id)">
            {{ target.username }}{{ target.email ? ` · ${target.email}` : '' }}
          </option>
        </select>
      </label>
      <label v-if="activeSupportGrants.length">
        <span>Espace</span>
        <select v-model="supportTargetWorkspace" required>
          <option
            v-for="grant in activeSupportGrants"
            :key="grant.workspace"
            :value="grant.workspace"
          >
            {{ grant.workspace === 'assurance' ? 'Assurance' : 'Isolation' }} ·
            {{ supportRoles[grant.role] || grant.role }}
          </option>
        </select>
      </label>
      <label>
        <span>Motif (journalisé)</span>
        <input
          v-model="supportSwitchReason"
          required
          minlength="3"
          maxlength="500"
          placeholder="Ex. Diagnostic d’un bug signalé"
        />
      </label>
      <div class="portal-support-switch-actions">
        <button
          type="submit"
          class="primary"
          :disabled="supportSwitchBusy || !activeSupportTarget || !supportTargetWorkspace"
        >
          {{ supportSwitchBusy ? 'Changement…' : 'Ouvrir ce compte' }}
        </button>
        <button
          type="button"
          class="secondary"
          :disabled="supportSwitchBusy || supportTargetPage <= 1"
          @click="loadSupportTargets(supportTargetPage - 1)"
        >
          Précédents
        </button>
        <button
          type="button"
          class="secondary"
          :disabled="supportSwitchBusy || !supportTargetsNext"
          @click="loadSupportTargets(supportTargetPage + 1)"
        >
          Suivants
        </button>
      </div>
      <small
        >Seuls les comptes actifs ayant un accès actif à l’espace sont proposés. Chaque changement
        est journalisé.</small
      >
    </form>
  </aside>
  <div
    class="amx-root"
    :class="{
      'is-authenticated': !!user,
      'isolation-layout':
        !!user &&
        workspace === 'isolation' &&
        !passwordOpen &&
        !managing &&
        (role === 'client' ||
          ['personal-followups', 'missing-updates', 'unqualified'].includes(activeModule)),
      'setter-home':
        !!user &&
        ['setter', 'administrator'].includes(role) &&
        activeModule === 'overview' &&
        !passwordOpen &&
        !managing,
      'advisors-page-layout':
        !!user && activeModule === 'assignments' && role === 'setter' && !passwordOpen && !managing,
      'folders-page-layout':
        !!user && activeModule === 'client-folders' && !passwordOpen && !managing,
      'calls-page-layout': !!user && activeModule === 'calls' && !passwordOpen && !managing,
      'tasks-page-layout':
        !!user &&
        ['setter', 'administrator'].includes(role) &&
        activeModule === 'followups' &&
        !passwordOpen &&
        !managing,
      'calendar-layout':
        !!user &&
        ['setter', 'administrator', 'advisor'].includes(role) &&
        activeModule === 'appointments' &&
        !passwordOpen &&
        !managing,
      'contacts-layout': !!user && activeModule === 'contacts' && !passwordOpen && !managing,
    }"
  >
    <p v-if="!ready" class="subtle" role="status">Chargement de votre espace…</p>
    <PortalLogin
      v-else-if="!user && !recoveryOpen && !inviteId"
      :busy="busy"
      :error="error"
      :mfa-required="mfaPrompt"
      :auth-version="authVersion"
      @submit="login"
      @recover="
        recoveryOpen = true;
        error = '';
      "
    />
    <PortalInvitationAccept
      v-else-if="inviteId"
      :id="inviteId"
      :token="inviteToken"
      :request="portal"
      @close="
        inviteId = '';
        inviteToken = '';
      "
    />
    <PortalRecovery
      v-else-if="recoveryOpen"
      :uid="resetUid"
      :token="resetToken"
      :request="portal"
      @close="closeRecovery"
    />
    <PortalMfaSetup
      v-else-if="ready && user?.mfa_required && !user?.mfa_enabled"
      :portal="portal"
      @complete="completeMfa"
    />
    <PlatformOverview
      v-else-if="user?.superadmin && !workspace && !passwordOpen && showPlatform"
      :username="user.username"
      :admin-spaces="user.admin_workspaces"
      :request="portal"
      @spaces="showPlatform = false"
      @action="openPlatformAction"
      @prospect="openPlatformProspect"
      @logout="logout"
    />
    <PortalWorkspaceChooser
      v-else-if="ready && user && !workspace && !passwordOpen"
      :username="user.username"
      :spaces="user.workspaces"
      :busy="busy"
      :error="error"
      @enter="enter"
      @logout="logout"
    />
    <CrmShell
      v-else
      :username="user?.username || ''"
      :workspace="workspace"
      :role="role"
      :spaces="user?.workspaces || []"
      :items="navigation"
      :active="activeModule"
      :page-title="pageTitle"
      :account-open="passwordOpen"
      :access-open="managing"
      :can-manage="!!workspace && !!user?.admin_workspaces?.length"
      @workspace="enter"
      @navigate="selectModule"
      @account="openAccount"
      @access="openAccess"
      @logout="logout"
    >
      <template v-if="user && workspace && ['setter', 'administrator'].includes(role)" #alerts>
        <TaskAlerts
          :key="workspace + user.username"
          :workspace="workspace"
          :role="role"
          :username="user.username"
          :request="workspace === 'assurance' ? assurance : isolation"
          @navigate="selectModule"
        />
      </template>
      <main class="amx-main">
        <IsolationNotices
          v-if="workspace === 'isolation' && ['client', 'setter'].includes(role) && ready"
          :request="isolation"
          @open="openIsolationVisit"
          @personal="selectModule('personal-followups')"
          @tasks="selectModule('followups')"
        />
        <p v-if="calendarNotice" role="status">{{ calendarNotice }}</p>
        <p v-if="error" role="alert" class="error">{{ error }}</p>
        <template v-if="user">
          <div
            v-if="
              !['agenda-settings', 'client-folders'].includes(activeModule) ||
              passwordOpen ||
              managing
            "
            class="amx-heading"
          >
            <div>
              <p class="amx-eyebrow">{{ workspace ? title(workspace) : 'Orvia CRM' }}</p>
              <h1>
                {{ passwordOpen ? 'Mon compte' : managing ? 'Utilisateurs et accès' : pageTitle }}
              </h1>
              <p class="subtle">
                {{
                  passwordOpen
                    ? 'Gérez votre compte, vos sessions et vos agendas.'
                    : managing
                      ? 'Organisez les accès de votre équipe.'
                      : workspace
                        ? 'Votre activité, vos dossiers et vos prochaines actions.'
                        : 'Choisissez votre espace pour commencer.'
                }}
              </p>
            </div>
            <button
              v-if="workspace && !passwordOpen && !managing"
              class="secondary"
              :disabled="busy"
              @click="refreshWorkspace"
            >
              <RefreshCw :size="16" />Actualiser
            </button>
          </div>
          <div v-if="passwordOpen" class="crm-settings-page">
            <PortalPassword :request="portal" />
          </div>
          <PortalAccess
            class="crm-settings-page"
            v-else-if="managing"
            :spaces="user.admin_workspaces"
            :initial-space="workspace"
            :initial-section="accessSection"
            :username="user.username"
            :request="portal"
          />
          <template v-else>
            <p v-if="busy" role="status">Chargement de votre espace…</p>
            <template v-if="workspace && summary">
              <IsolationAgenda
                v-if="
                  workspace === 'isolation' &&
                  activeModule === 'isolation-agenda' &&
                  ['client', 'administrator'].includes(role)
                "
                :request="isolation"
                :portal="portal"
                :role="role"
              />
              <IsolationClientHome
                v-else-if="
                  workspace === 'isolation' && role === 'client' && activeModule === 'overview'
                "
                :summary="summary"
                :username="user.username"
                :request="isolation"
                :portal="portal"
                @navigate="selectModule"
                @refresh="refreshIsolation"
              />
              <CrmOverview
                v-else-if="activeModule === 'overview'"
                :workspace="workspace"
                :role="role"
                :summary="summary"
                :username="user.username"
                :request="workspace === 'assurance' ? assurance : isolation"
                :portal="portal"
                @navigate="selectModule"
                @refresh="refreshWorkspace"
              >
                <template v-if="workspace === 'assurance'"
                  ><AssuranceAgreementAlerts
                    v-if="role === 'administrator'"
                    :request="assurance"
                    :refresh-version="notificationVersion"
                    @open="
                      agreementDeadline = $event;
                      assuranceModule = 'agreements';
                    " /><AssuranceReminders
                    v-if="role === 'administrator'"
                    :role="role"
                    :request="assurance" /><AssuranceNotifications
                    v-if="role !== 'advisor'"
                    :request="assurance"
                    :refresh-version="notificationVersion"
                    @open-tasks="selectModule('followups')" /><AssuranceAppointmentNotifications
                    v-if="role === 'setter'"
                    :request="assurance"
                    @open="openAssuranceAppointment"
                /></template>
              </CrmOverview>
              <section
                v-else
                :key="workspace + activeModule + contentVersion"
                class="card amx-workspace"
              >
                <div class="amx-content">
                  <AdminSearch
                    v-if="activeModule === 'admin-search' && role === 'administrator'"
                    :workspace="workspace"
                    :request="workspace === 'assurance' ? assurance : isolation"
                    @open="openProspect"
                  />
                  <GeneratedReports
                    v-else-if="activeModule === 'generated-reports' && role === 'administrator'"
                    :workspace="workspace"
                    :request="portal"
                  />
                  <SetterPerformance
                    v-else-if="
                      activeModule === 'setter-performance' &&
                      ['administrator', 'setter'].includes(role)
                    "
                    :workspace="workspace"
                    :role="role"
                    :request="workspace === 'assurance' ? assurance : isolation"
                    :portal="portal"
                  />
                  <AdminAlerts
                    v-else-if="activeModule === 'admin-alerts' && role === 'administrator'"
                    :workspace="workspace"
                    :request="workspace === 'assurance' ? assurance : isolation"
                  />
                  <AdminJournal
                    v-else-if="activeModule === 'admin-journal' && role === 'administrator'"
                    :workspace="workspace"
                    :portal="portal"
                    :request="workspace === 'assurance' ? assurance : isolation"
                  />
                  <PayableAppointments
                    v-else-if="activeModule === 'earnings' && role === 'setter'"
                    :workspace="workspace"
                    :role="role"
                    :request="workspace === 'assurance' ? assurance : isolation"
                  />
                  <ClientFolders
                    v-else-if="activeModule === 'client-folders' && role === 'administrator'"
                    :workspace="workspace === 'assurance' ? 'assurance' : 'isolation'"
                    :request="workspace === 'assurance' ? assurance : isolation"
                    :portal="portal"
                  />
                  <CallsCenter
                    v-else-if="activeModule === 'calls'"
                    :key="'calls-' + workspace"
                    :workspace="workspace"
                    :role="role"
                    :request="workspace === 'assurance' ? assurance : isolation"
                    :portal="portal"
                    @open-prospect="openProspect"
                  />
                  <template v-else-if="workspace === 'assurance'">
                    <AssuranceProspects
                      v-if="
                        assuranceModule === 'contacts' && ['setter', 'administrator'].includes(role)
                      "
                      :key="prospectFocus ? 'focus-' + prospectFocus.id : 'board'"
                      :focus="prospectFocus"
                      :portal="portal"
                      :request="assurance"
                      :role="role"
                      :session-owner="user.username"
                      :navigation-start="prospectNavigationStart"
                      :observe-navigation="recordNavigation"
                      :observe-board="
                        (started, failed) => recordSample(workspace, 'board', started, failed)
                      "
                      :preview="role === 'setter' ? prospectPreview : undefined"
                      @imported="summary.contacts = $event"
                    />
                    <AssuranceAdvisorProspects
                      v-else-if="assuranceModule === 'contacts' && role === 'advisor'"
                      :portal="portal"
                      :request="assurance"
                      :username="user.username"
                    />
                    <AssuranceContacts
                      v-else-if="assuranceModule === 'contacts'"
                      :portal="portal"
                      :request="assurance"
                      :role="role"
                      @imported="summary.contacts = $event"
                    />
                    <AssuranceAgreementRegistry
                      v-else-if="assuranceModule === 'agreements' && role === 'administrator'"
                      :key="agreementDeadline"
                      :initial-deadline="agreementDeadline"
                      :request="assurance"
                      :portal="portal"
                      @changed="refreshAssurance"
                    />
                    <AssuranceAssignments
                      v-else-if="assuranceModule === 'assignments' && role !== 'advisor'"
                      @navigate="selectModule"
                      :request="assurance"
                      :portal="portal"
                      :role="role"
                    />
                    <AssuranceSetterTasks
                      v-else-if="
                        assuranceModule === 'followups' &&
                        ['setter', 'administrator'].includes(role)
                      "
                      :role="role"
                      :portal="portal"
                      :request="assurance"
                      @changed="refreshAssurance"
                      @navigate="selectModule"
                    />
                    <AssuranceFollowUps
                      v-else-if="assuranceModule === 'followups' && role !== 'advisor'"
                      :portal="portal"
                      :role="role"
                      :request="assurance"
                      @changed="refreshAssurance"
                    />
                    <PayableAppointments
                      v-else-if="assuranceModule === 'compensation' && role === 'administrator'"
                      workspace="assurance"
                      :role="role"
                      :request="assurance"
                    />
                    <AssuranceStatistics
                      v-else-if="assuranceModule === 'statistics' && role !== 'advisor'"
                      :role="role"
                      :request="assurance"
                      :username="user?.username || ''"
                    />
                    <AssuranceFieldSettings
                      v-else-if="assuranceModule === 'fields' && role === 'administrator'"
                      :request="assurance"
                    />
                    <AssuranceAdvisorDay
                      v-else-if="role === 'advisor'"
                      :appointment-id="appointmentFocus"
                      :request="assurance"
                      :portal="portal"
                      :username="user.username"
                    />
                    <CrmAppointmentsCalendar
                      v-else-if="['setter', 'administrator'].includes(role)"
                      workspace="assurance"
                      :appointment-id="appointmentFocus"
                      :request="assurance"
                      :portal="portal"
                      :role="role"
                      :username="user?.username || ''"
                      @navigate="selectModule"
                    />
                    <AssuranceAppointments
                      v-else
                      :request="assurance"
                      :portal="portal"
                      :role="role"
                    />
                  </template>
                  <template v-else>
                    <IsolationStatistics
                      v-if="isolationModule === 'statistics'"
                      :role="role"
                      :request="isolation"
                      :username="user?.username || ''"
                    />
                    <IsolationTasksBoard
                      v-else-if="
                        isolationModule === 'followups' &&
                        ['setter', 'administrator'].includes(role)
                      "
                      :role="role"
                      :portal="portal"
                      :request="isolation"
                      @navigate="selectModule"
                      @saved="refreshIsolation"
                    />
                    <CrmAppointmentsCalendar
                      v-else-if="
                        isolationModule === 'appointments' &&
                        !appointmentFocus &&
                        ['setter', 'administrator'].includes(role)
                      "
                      workspace="isolation"
                      :role="role"
                      :portal="portal"
                      :request="isolation"
                      @navigate="selectModule"
                      @changed="refreshIsolation"
                    />
                    <PayableAppointments
                      v-else-if="isolationModule === 'compensation' && role === 'administrator'"
                      workspace="isolation"
                      :role="role"
                      :request="isolation"
                    />
                    <IsolationUnqualified
                      v-else-if="isolationModule === 'unqualified'"
                      :request="isolation"
                      :portal="portal"
                      :role="role"
                    />
                    <IsolationClientFollowUps
                      v-else-if="
                        isolationModule === 'personal-followups' &&
                        ['client', 'administrator'].includes(role)
                      "
                      :role="role"
                      :portal="portal"
                      :request="isolation"
                    />
                    <IsolationVisits
                      v-else-if="
                        ['appointments', 'visit-history', 'missing-updates'].includes(
                          isolationModule,
                        )
                      "
                      :key="`${isolationModule}-${appointmentFocus || 0}`"
                      :period="
                        appointmentFocus
                          ? undefined
                          : isolationModule === 'missing-updates'
                            ? 'missing_updates'
                            : isolationModule === 'visit-history'
                              ? 'history'
                              : 'upcoming'
                      "
                      :visit-id="appointmentFocus || undefined"
                      :role="role"
                      :portal="portal"
                      :request="isolation"
                      @close="selectModule('overview')"
                      @changed="refreshIsolation"
                    />
                    <IsolationClient
                      v-else-if="role === 'client'"
                      :portal="portal"
                      :request="isolation"
                    />
                    <IsolationWorkQueue
                      v-else
                      :key="prospectFocus ? 'focus-' + prospectFocus.id : 'board'"
                      :focus="prospectFocus"
                      :role="role"
                      :session-owner="user.username"
                      :navigation-start="prospectNavigationStart"
                      :observe-navigation="recordNavigation"
                      :observe-transition="
                        (started) => recordSample(workspace, 'session_next', started, false)
                      "
                      :observe-board="
                        (started, failed) => recordSample(workspace, 'board', started, failed)
                      "
                      :preview="role === 'setter' ? prospectPreview : undefined"
                      :portal="portal"
                      :request="isolation"
                    />
                  </template>
                </div>
              </section>
            </template>
          </template>
        </template></main
    ></CrmShell>
  </div>
</template>
<style>
.portal-support-banner {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
  padding: 0.5rem 1rem;
  background: #fff1cc;
  color: #563b00;
}
.portal-support-switch {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr));
  align-items: end;
  gap: 0.75rem;
  width: min(100%, 1100px);
  padding: 0.85rem;
  border: 1px solid #ead59d;
  border-radius: 12px;
  background: #fffaf0;
}
.portal-support-switch label {
  display: grid;
  gap: 0.3rem;
  font-size: 0.85rem;
}
.portal-support-switch input,
.portal-support-switch select {
  min-width: 0;
  width: 100%;
  min-height: 40px;
  padding: 0.5rem 0.65rem;
  border: 1px solid var(--trait);
  border-radius: 8px;
  background: #fff;
  color: var(--encre);
}
.portal-support-search,
.portal-support-switch-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
}
.portal-support-search input {
  flex: 1 1 140px;
}
.portal-support-switch small {
  grid-column: 1 / -1;
  color: #685d43;
}
.amx-root {
  min-height: 100vh;
  background: var(--fond-fonce);
  color: var(--encre);
}
.amx-header {
  height: 86px;
  display: flex;
  align-items: center;
  gap: 25px;
  border-bottom: 1px solid var(--trait);
  padding: 0 6vw;
}
.amx-brand {
  display: flex;
  gap: 10px;
  align-items: center;
  font-size: 26px;
  font-weight: 800;
  color: var(--encre);
  text-decoration: none;
}
.amx-brand span {
  font-size: 12px;
  letter-spacing: 2px;
  color: var(--encre-claire);
}
.amx-header-note {
  color: var(--encre-claire);
  font-size: 13px;
  flex: 1;
}
.amx-main {
  max-width: 1100px;
  margin: auto;
  padding: 64px 28px;
  min-height: calc(100vh - 150px);
}
.amx-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 40px;
}
.amx-heading h1,
.amx-eyebrow {
  color: var(--encre-claire);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.8px;
}
.crm-legacy-link {
  margin-top: 26px;
  padding: 16px;
  border-top: 1px solid var(--trait);
  font-size: 12px;
  color: var(--encre-claire);
}
.crm-legacy-link summary {
  cursor: pointer;
  font-weight: 600;
}
.amx-root label {
  display: grid;
  gap: 9px;
  font-size: 13px;
  font-weight: 600;
}
.amx-root input {
  padding: 13px 15px;
  border: 1px solid var(--trait);
  border-radius: 11px;
  background: #fff;
  width: 100%;
  color: var(--encre);
}
.amx-footnote,
.amx-footnote {
  margin-top: 25px;
}
.amx-content {
  padding: 28px;
}
.amx-count {
  display: flex;
  gap: 15px;
  align-items: center;
}
.amx-count strong {
  font-size: 32px;
}
.amx-count span {
  color: var(--encre-claire);
}
.amx-contact-form {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 18px;
  align-items: end;
  margin: 30px 0;
}
.amx-content small {
  display: block;
  margin-top: 12px;
}
@media (max-width: 650px) {
  .amx-header-note {
    display: none;
  }
  .amx-header {
    justify-content: space-between;
    padding: 0 20px;
  }
  .amx-heading {
    align-items: start;
    flex-direction: column;
  }
  .amx-main {
    padding: 35px 20px;
  }
  .amx-contact-form {
    grid-template-columns: 1fr;
  }
}
</style>
