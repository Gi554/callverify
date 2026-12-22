<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue';
import {
  Activity,
  ArrowRight,
  ClipboardList,
  LogOut,
  RefreshCw,
  Home,
  UsersRound,
  ChartColumn,
} from 'lucide-vue-next';
import StatBars from './StatBars.vue';
import StatDonut from './StatDonut.vue';
import StatKpi from './StatKpi.vue';
import PlatformAccounts from './PlatformAccounts.vue';
import PlatformSupportJournal from './PlatformSupportJournal.vue';

const props = defineProps<{
  username: string;
  adminSpaces: string[];
  request: (path: string, body?: unknown) => Promise<any>;
}>();
const emit = defineEmits<{
  spaces: [];
  action: [space: string, section: string];
  prospect: [space: string, id: number];
  logout: [];
}>();
const operations: Record<string, string> = {
  open: 'Du clic à la fiche affichée',
  session_next: 'De la fermeture à la fiche suivante (décompte inclus)',
  first: 'Du clic aux premières fiches affichées',
  board: 'Tableau Prospects complet',
  send: 'Envoi complet du rendez-vous',
  column: 'Lecture d’une colonne',
  contact: 'Lecture d’une fiche',
  qualification: 'Enregistrement de qualification',
  booking: 'Transmission du rendez-vous',
};
const milliseconds = (value: number | null) => (value === null ? '—' : value + ' ms');
type Overview = {
  performance?: {
    area: string;
    operation: string;
    total: number;
    errors: number;
    median_ms: number | null;
    p95_ms: number | null;
    server_ms: number | null;
    sql_ms: number | null;
  }[];
  memberships: { workspace: string; role: string; count: number }[];
  days: { day: string; assurance: number; isolation: number }[];
  incidents: {
    calls: { workspace: string; state: string; count: number }[];
    mail: { workspace: string; status: string; count: number }[];
    technical?: {
      area: string;
      kind: string;
      status: number | null;
      count: number;
      last_seen: string;
    }[];
  };
  recent_actions: {
    id: number;
    action: string;
    workspace: string;
    actor: string;
    target: number;
    reason: string;
    created_at: string;
  }[];
};
const data = ref<Overview>();
const busy = ref(false);
const error = ref('');
const spaces = [
  { key: 'assurance', label: 'Assurance', color: '#267664' },
  { key: 'isolation', label: 'Isolation', color: '#6b59b7' },
] as const;
const roles: Record<string, string> = {
  administrator: 'Administrateurs',
  setter: 'Setters',
  advisor: 'Conseillers',
  client: 'Clients',
};
const actions = [
  { key: 'users', label: 'Gérer les utilisateurs' },
  { key: 'invitations', label: 'Gérer les invitations' },
  { key: 'phone', label: 'Gérer les postes' },
  { key: 'rules', label: 'Ouvrir les règles d’appel' },
  { key: 'history', label: 'Consulter le journal des accès' },
];
const calls = computed(() =>
  (data.value?.days || []).reduce((total, day) => total + day.assurance + day.isolation, 0),
);
const memberships = computed(() =>
  (data.value?.memberships || []).reduce((total, row) => total + row.count, 0),
);
const accessSegments = computed(() =>
  spaces.map((space) => ({
    label: space.label,
    color: space.color,
    value: (data.value?.memberships || [])
      .filter((row) => row.workspace === space.key)
      .reduce((total, row) => total + row.count, 0),
  })),
);
const incidentLabels: Record<string, string> = {
  rejected: 'Appels refusés par le fournisseur',
  unknown: 'Appels au résultat technique inconnu',
  blocked: 'Appels bloqués par les règles',
  failed: 'Courriels en échec',
  expired: 'Courriels expirés',
};
const auditLabels: Record<string, string> = {
  'platform.support_started': 'Session d’assistance ouverte',
  'platform.support_ended': 'Session d’assistance terminée',
  'platform.support_action': 'Action tentée en assistance',
  'platform.suspend': 'Compte suspendu',
  'platform.reactivate': 'Compte réactivé',
  'platform.revoke_sessions': 'Sessions révoquées',
  'platform.grant_admin': 'Accès administrateur accordé',
  'platform.suspend_admin': 'Accès administrateur suspendu',
};
const auditDate = new Intl.DateTimeFormat('fr-CA', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'America/Toronto',
});
const incidentRows = computed(() => {
  const incidents = data.value?.incidents;
  if (!incidents) return [];
  return [
    ...incidents.calls.map((row) => ({
      key: `call-${row.workspace}-${row.state}`,
      area: row.workspace,
      category: 'call',
      kind: row.state,
      status: null,
      label: incidentLabels[row.state],
      count: row.count,
      lastSeen: '',
    })),
    ...incidents.mail.map((row) => ({
      key: `mail-${row.workspace}-${row.status}`,
      area: row.workspace,
      category: 'mail',
      kind: row.status,
      status: null,
      label: incidentLabels[row.status],
      count: row.count,
      lastSeen: '',
    })),
    ...(incidents.technical || []).map((row) => ({
      key: `technical-${row.area}-${row.kind}-${row.status}`,
      area: row.area,
      category: 'technical',
      kind: row.kind,
      status: row.status,
      label: row.status
        ? `HTTP ${row.status}`
        : row.kind === 'network'
          ? 'Connexion réseau'
          : 'Erreur d’interface',
      count: row.count,
      lastSeen: row.last_seen,
    })),
  ].sort((first, second) => second.count - first.count);
});
type IncidentGroup = (typeof incidentRows.value)[number];
type IncidentDetail = {
  id?: string | number;
  request_id?: string;
  observed_at: string;
  contact_id?: number;
  extension?: string;
  journal_status?: string;
  attempts?: number;
};
const selectedIncident = ref<IncidentGroup>();
const incidentDetails = ref<IncidentDetail[]>([]);
const detailPage = ref(1);
const moreDetails = ref(false);
const detailBusy = ref(false);
const detailError = ref('');
let detailRequest = 0;

async function openIncident(group: IncidentGroup, page = 1) {
  const currentRequest = ++detailRequest;
  selectedIncident.value = group;
  detailPage.value = page;
  incidentDetails.value = [];
  moreDetails.value = false;
  detailError.value = '';
  detailBusy.value = true;
  const query = new URLSearchParams({
    area: group.area,
    category: group.category,
    kind: group.kind,
    page: String(page),
  });
  if (group.status !== null) query.set('status', String(group.status));
  try {
    const result = await props.request(`platform-overview/incidents/?${query}`);
    if (currentRequest !== detailRequest) return;
    incidentDetails.value = result.results;
    moreDetails.value = Boolean(result.next);
  } catch (cause) {
    if (currentRequest !== detailRequest) return;
    detailError.value = cause instanceof Error ? cause.message : 'Détail indisponible.';
  } finally {
    if (currentRequest === detailRequest) detailBusy.value = false;
  }
}
async function load() {
  if (busy.value) return;
  busy.value = true;
  error.value = '';
  try {
    data.value = await props.request('platform-overview/');
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'La supervision est indisponible.';
  } finally {
    busy.value = false;
  }
}
const sections = [
  { key: 'accueil', label: 'Accueil', icon: Home },
  { key: 'comptes', label: 'Comptes et accès', icon: UsersRound },
  { key: 'performances', label: 'Performances', icon: ChartColumn },
  { key: 'journal', label: 'Journal d’assistance', icon: ClipboardList },
] as const;
function currentSection() {
  return sections.find((item) => location.hash === '#superadmin-' + item.key) || sections[0];
}
const section = ref(currentSection());
function navigate() {
  section.value = currentSection();
}
onMounted(() => {
  window.addEventListener('hashchange', navigate);
  void load();
});
onBeforeUnmount(() => window.removeEventListener('hashchange', navigate));
</script>

<template>
  <div class="login-shell workspace-welcome">
    <header class="login-header">
      <a href="/crm" class="brand">Orvia<span class="brand-dot">.</span></a>
      <button type="button" class="workspace-signout" @click="emit('logout')">
        <LogOut :size="16" /> Se déconnecter
      </button>
    </header>
    <main class="platform-overview" :aria-busy="busy">
      <div class="platform-heading">
        <div>
          <small>SUPER ADMINISTRATION</small>
          <h1>{{ section.label }}</h1>
          <p>{{ username }} · Assurance et Isolation</p>
        </div>
        <div class="platform-actions">
          <button type="button" class="secondary" :disabled="busy" @click="load">
            <RefreshCw :size="16" /> Actualiser
          </button>
          <button type="button" class="primary" @click="emit('spaces')">
            Mes espaces <ArrowRight :size="16" />
          </button>
        </div>
      </div>
      <nav class="platform-nav" aria-label="Super administration">
        <a
          v-for="item in sections"
          :key="item.key"
          :href="'#superadmin-' + item.key"
          :aria-current="section.key === item.key ? 'page' : undefined"
        >
          <component :is="item.icon" :size="18" aria-hidden="true" /> {{ item.label }}
        </a>
      </nav>
      <p v-if="error" role="alert">{{ error }}</p>
      <p v-else-if="busy && !data" role="status">Chargement des indicateurs…</p>
      <template v-if="section.key === 'accueil'">
        <PlatformAccounts key="lookup" :request="request" lookup-only @changed="load" />
        <section v-if="data" class="platform-card">
          <header class="section-heading">
            <span class="section-icon warning"><Activity :size="20" /></span>
            <div>
              <h2>Incidents observés</h2>
              <p>Appels, courriels et signalements techniques.</p>
            </div>
            <span class="area period">Dernières 24 h</span>
          </header>
          <ul v-if="incidentRows.length" class="incident-grid">
            <li v-for="row in incidentRows" :key="row.key">
              <span class="area" :class="row.area">{{
                spaces.find((space) => space.key === row.area)?.label || 'Portail'
              }}</span>
              <strong class="incident-count">{{ row.count }}</strong>
              <span>{{ row.label }}</span>
              <small v-if="row.lastSeen"
                >Dernier signalement {{ auditDate.format(new Date(row.lastSeen)) }}</small
              >
              <button type="button" class="secondary" @click="openIncident(row)">
                Voir le détail
              </button>
            </li>
          </ul>
          <p v-else class="panel-empty">Aucun incident enregistré sur la période.</p>
          <section v-if="selectedIncident" class="incident-details" :aria-busy="detailBusy">
            <header class="section-heading">
              <div>
                <h3>{{ selectedIncident.label }}</h3>
                <p>
                  Heure du Québec ·
                  {{
                    spaces.find((space) => space.key === selectedIncident?.area)?.label || 'Portail'
                  }}
                </p>
              </div>
              <button type="button" class="secondary" @click="selectedIncident = undefined">
                Fermer
              </button>
            </header>
            <p v-if="detailBusy" role="status">Chargement des événements…</p>
            <p v-else-if="detailError" role="alert">{{ detailError }}</p>
            <p v-else-if="!incidentDetails.length" class="panel-empty">
              Aucun événement sur cette page.
            </p>
            <ol v-else class="audit-list">
              <li v-for="item in incidentDetails" :key="item.request_id ?? item.id">
                <div>
                  <strong v-if="item.contact_id"
                    >Fiche n° {{ item.contact_id }} · Poste {{ item.extension }}</strong
                  >
                  <strong v-else>{{ selectedIncident.label }}</strong>
                  <span v-if="item.attempts !== undefined">{{ item.attempts }} tentative(s)</span>
                  <span v-if="item.request_id">Référence d’appel {{ item.request_id }}</span>
                  <button
                    v-if="item.contact_id && adminSpaces.includes(selectedIncident.area)"
                    type="button"
                    class="secondary"
                    @click="emit('prospect', selectedIncident.area, item.contact_id)"
                  >
                    Ouvrir la fiche
                  </button>
                </div>
                <time :datetime="item.observed_at">{{
                  auditDate.format(new Date(item.observed_at))
                }}</time>
              </li>
            </ol>
            <nav
              v-if="detailPage > 1 || moreDetails"
              class="incident-pagination"
              aria-label="Pages du journal technique"
            >
              <button
                type="button"
                class="secondary"
                :disabled="detailBusy || detailPage === 1"
                @click="openIncident(selectedIncident, detailPage - 1)"
              >
                Précédent
              </button>
              <span>Page {{ detailPage }}</span>
              <button
                type="button"
                class="secondary"
                :disabled="detailBusy || !moreDetails"
                @click="openIncident(selectedIncident, detailPage + 1)"
              >
                Suivant
              </button>
            </nav>
          </section>
        </section>
      </template>
      <template v-else-if="section.key === 'comptes'">
        <PlatformAccounts key="directory" :request="request" @changed="load" />
        <div class="platform-grid">
          <section v-for="space in spaces" :key="space.key" class="platform-card">
            <h2>{{ space.label }}</h2>
            <dl v-if="data" class="platform-roles">
              <div
                v-for="row in data.memberships.filter((item) => item.workspace === space.key)"
                :key="row.role"
              >
                <dt>{{ roles[row.role] || row.role }}</dt>
                <dd>{{ row.count }}</dd>
              </div>
            </dl>
            <div v-if="adminSpaces.includes(space.key)" class="platform-actions">
              <button
                v-for="action in actions"
                :key="action.key"
                type="button"
                class="secondary"
                @click="emit('action', space.key, action.key)"
              >
                {{ action.label }} <ArrowRight :size="14" />
              </button>
            </div>
          </section>
        </div>
      </template>
      <template v-else-if="section.key === 'performances'">
        <section v-if="data" class="platform-card performance">
          <h2>Temps de réponse des setters</h2>
          <p>
            Dernières 24 heures · jusqu’aux 5 000 dernières mesures reçues. Les durées portent sur
            les opérations réussies. Le serveur et SQL correspondent à la requête métier.
          </p>
          <div v-if="data?.performance?.length" style="overflow-x: auto">
            <table>
              <thead>
                <tr>
                  <th>Espace</th>
                  <th>Opération</th>
                  <th>Mesures</th>
                  <th>Erreurs</th>
                  <th>Médiane</th>
                  <th>95e percentile</th>
                  <th>Serveur médian</th>
                  <th>SQL médian</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in data.performance" :key="row.area + row.operation">
                  <td>{{ row.area === 'assurance' ? 'Assurance' : 'Isolation' }}</td>
                  <td>{{ operations[row.operation] }}</td>
                  <td>{{ row.total }}</td>
                  <td>{{ row.errors }}</td>
                  <td>{{ milliseconds(row.median_ms) }}</td>
                  <td>{{ milliseconds(row.p95_ms) }}</td>
                  <td>{{ milliseconds(row.server_ms) }}</td>
                  <td>{{ milliseconds(row.sql_ms) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-else>Aucune mesure reçue sur cette période.</p>
        </section>
        <template v-if="data">
          <div class="platform-grid">
            <StatKpi
              label="Accès actifs"
              :value="memberships"
              hint="Un compte peut avoir plusieurs accès."
            />
            <StatKpi
              label="Tentatives d’appel"
              :value="calls"
              hint="Sur les 30 derniers jours, heure du Québec."
            />
          </div>
          <div class="platform-charts">
            <StatBars
              title="Tentatives d’appel par espace"
              :days="data.days"
              :series="[...spaces]"
            />
            <StatDonut
              title="Répartition des accès actifs"
              :center="String(memberships)"
              caption="Accès actifs"
              :segments="accessSegments"
            />
          </div>
        </template>
      </template>
      <template v-else>
        <PlatformSupportJournal class="platform-card" :request="request" />
        <section v-if="data" class="platform-card">
          <header class="section-heading">
            <span class="section-icon"><ClipboardList :size="20" /></span>
            <div>
              <h2>Journal du superadmin</h2>
              <p>Les 20 dernières actions sur les comptes et les accès. Heure du Québec.</p>
            </div>
          </header>
          <p v-if="!data.recent_actions.length" class="panel-empty">
            Les actions apparaîtront ici après leur confirmation.
          </p>
          <ol v-else class="audit-list">
            <li v-for="row in data.recent_actions" :key="row.id">
              <div>
                <strong>{{ auditLabels[row.action] || row.action }}</strong>
                <span>Compte #{{ row.target }} · Par {{ row.actor }}</span>
                <p>{{ row.reason }}</p>
              </div>
              <time :datetime="row.created_at">{{
                auditDate.format(new Date(row.created_at))
              }}</time>
            </li>
          </ol>
        </section>
      </template>
    </main>
  </div>
</template>

<style scoped>
.platform-nav {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  padding: 5px;
  gap: 4px;
  border: 1px solid var(--trait);
  border-radius: 14px;
  background: white;
}
.platform-nav a {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  text-decoration: none;
  color: var(--encre);
  font-weight: 600;
  border-radius: 9px;
}
.platform-nav a:hover {
  background: var(--rose-pale);
}
.platform-nav a[aria-current='page'] {
  background: var(--encre);
  color: white;
}
.platform-nav a:focus-visible {
  outline: 3px solid var(--encre);
  outline-offset: 1px;
}
.platform-card {
  min-width: 0;
}
.performance table {
  width: 100%;
  border-collapse: collapse;
  font-variant-numeric: tabular-nums;
}
.performance th,
.performance td {
  padding: 10px;
  border-bottom: 1px solid var(--trait);
  text-align: right;
  white-space: nowrap;
}
.performance th:first-child,
.performance td:first-child,
.performance th:nth-child(2),
.performance td:nth-child(2) {
  text-align: left;
}
@media (max-width: 640px) {
  .platform-nav {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.incident-details {
  margin-top: 1.25rem;
  padding-top: 1rem;
  border-top: 1px solid var(--trait);
}
.incident-pagination {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1rem;
}
.platform-overview {
  width: min(1120px, calc(100% - 32px));
  margin: 36px auto;
  display: grid;
  gap: 20px;
}
.platform-heading,
.platform-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.platform-heading {
  justify-content: space-between;
}
.platform-heading h1,
.platform-card h2 {
  margin: 0.3em 0;
}
.platform-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  gap: 16px;
}
.platform-charts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 430px), 1fr));
  gap: 16px;
}
.platform-card {
  padding: 20px;
  background: #fff;
  border: 1px solid var(--trait);
  border-radius: 16px;
}
.platform-roles > div {
  display: flex;
  justify-content: space-between;
  padding: 7px 0;
}
.platform-actions button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.section-heading {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.section-heading h2,
.section-heading p,
.audit-list p {
  margin: 0;
}
.section-heading p,
.audit-list span,
.audit-list time,
.incident-grid small {
  color: var(--encre-claire);
  font-size: 0.85rem;
}
.section-icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  color: var(--encre-claire);
  background: var(--fond-fonce);
}
.section-icon.warning {
  color: #8a4218;
  background: #fff1e5;
}
.area {
  width: fit-content;
  padding: 4px 9px;
  border-radius: 999px;
  background: var(--fond-fonce);
  color: var(--encre-claire);
  font-size: 0.78rem;
  font-weight: 650;
}
.area.assurance {
  color: #195746;
  background: #e7f3ed;
}
.area.isolation {
  color: var(--encre-claire);
  background: var(--fond-fonce);
}
.period {
  margin-left: auto;
}
.incident-grid,
.audit-list {
  list-style: none;
  padding: 0;
  margin: 18px 0 0;
}
.incident-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr));
  gap: 12px;
}
.incident-grid li,
.panel-empty {
  border-radius: 12px;
  background: var(--fond);
  padding: 14px;
}
.incident-grid li,
.audit-list li > div {
  display: grid;
  gap: 5px;
}
.incident-count {
  color: #8a4218;
  font-size: 1.9rem;
  line-height: 1.15;
}
.audit-list li {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 16px;
  padding: 12px 0;
  border-top: 1px solid var(--trait);
  overflow-wrap: anywhere;
}
.panel-empty {
  color: var(--encre-claire);
  margin: 16px 0 0;
}
</style>
