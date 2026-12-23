<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue';
import { RefreshCw } from 'lucide-vue-next';
import StatBars from './StatBars.vue';
import StatDonut from './StatDonut.vue';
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
  { key: 'assurance', label: 'Assurance', color: 'var(--rouge)' },
  { key: 'isolation', label: 'Isolation', color: 'var(--encre)' },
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
const incidentTotal = computed(() =>
  incidentRows.value.reduce((total, row) => total + row.count, 0),
);
const spaceName = (key: string) => spaces.find((space) => space.key === key)?.label || 'Portail';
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
  { key: 'accueil', label: 'Supervision' },
  { key: 'comptes', label: 'Comptes et accès' },
  { key: 'performances', label: 'Performances' },
  { key: 'journal', label: 'Journal' },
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
  <div class="supervision">
    <header class="supervision-barre">
      <a href="/crm"><img src="/marque/orvia-petit-blanc.svg" alt="Orvia" /></a>
      <nav aria-label="Super administration">
        <a
          v-for="item in sections"
          :key="item.key"
          :href="'#superadmin-' + item.key"
          :aria-current="section.key === item.key ? 'page' : undefined"
          >{{ item.label }}</a
        >
      </nav>
      <div>
        <span :title="username">{{ username }}</span>
        <button type="button" @click="emit('logout')">Se déconnecter</button>
      </div>
    </header>
    <main :aria-busy="busy">
      <div class="supervision-tete">
        <h1 v-if="section.key === 'accueil' && data">
          <template v-if="incidentTotal"
            ><strong>{{ incidentTotal }}</strong>
            {{ incidentTotal > 1 ? 'incidents' : 'incident' }} en 24 heures</template
          ><template v-else>Aucun incident en 24 heures</template>
        </h1>
        <h1 v-else>{{ section.label }}</h1>
        <div>
          <button type="button" class="supervision-lien" :disabled="busy" @click="load">
            <RefreshCw :size="16" /> Actualiser
          </button>
          <button type="button" class="primary" @click="emit('spaces')">Mes espaces</button>
        </div>
      </div>
      <p v-if="error" class="supervision-alerte" role="alert">{{ error }}</p>
      <p v-else-if="busy && !data" role="status">Chargement des indicateurs…</p>
      <template v-if="section.key === 'accueil'">
        <PlatformAccounts key="lookup" :request="request" lookup-only @changed="load" />
        <section v-if="incidentRows.length" class="incidents">
          <div>
            <h2>À regarder</h2>
            <ul>
              <li v-for="row in incidentRows" :key="row.key">
                <button
                  type="button"
                  :aria-current="selectedIncident?.key === row.key ? 'true' : undefined"
                  @click="openIncident(row)"
                >
                  <b>{{ row.count }}</b
                  ><span
                    ><strong>{{ row.label }}</strong
                    ><small
                      >{{ spaceName(row.area)
                      }}{{
                        row.lastSeen
                          ? ' · dernier le ' + auditDate.format(new Date(row.lastSeen))
                          : ''
                      }}</small
                    ></span
                  >
                </button>
              </li>
            </ul>
          </div>
          <section v-if="selectedIncident" class="incident-details" :aria-busy="detailBusy">
            <h2>{{ selectedIncident.label }}</h2>
            <p>{{ spaceName(selectedIncident.area) }} · heure du Québec</p>
            <p v-if="detailBusy" role="status">Chargement des événements…</p>
            <p v-else-if="detailError" role="alert">{{ detailError }}</p>
            <p v-else-if="!incidentDetails.length">Aucun événement sur cette page.</p>
            <ol v-else class="supervision-journal">
              <li v-for="item in incidentDetails" :key="item.request_id ?? item.id">
                <time :datetime="item.observed_at">{{
                  auditDate.format(new Date(item.observed_at))
                }}</time>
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
                    class="supervision-lien"
                    @click="emit('prospect', selectedIncident.area, item.contact_id)"
                  >
                    Ouvrir la fiche
                  </button>
                </div>
              </li>
            </ol>
            <nav
              v-if="detailPage > 1 || moreDetails"
              class="supervision-pages"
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
            <button type="button" class="supervision-lien" @click="selectedIncident = undefined">
              Fermer le détail
            </button>
          </section>
          <p v-else class="incident-details">Choisissez une ligne pour voir quand c’est arrivé.</p>
        </section>
      </template>
      <template v-else-if="section.key === 'comptes'">
        <div class="supervision-espaces">
          <section v-for="space in spaces" :key="space.key" :class="space.key">
            <h2>{{ space.label }}</h2>
            <dl v-if="data">
              <div
                v-for="row in data.memberships.filter((item) => item.workspace === space.key)"
                :key="row.role"
              >
                <dd>{{ row.count }}</dd>
                <dt>{{ roles[row.role] || row.role }}</dt>
              </div>
            </dl>
            <div v-if="adminSpaces.includes(space.key)">
              <button
                v-for="action in actions"
                :key="action.key"
                type="button"
                @click="emit('action', space.key, action.key)"
              >
                {{ action.label }}
              </button>
            </div>
          </section>
        </div>
        <PlatformAccounts key="directory" :request="request" @changed="load" />
      </template>
      <template v-else-if="section.key === 'performances'">
        <template v-if="data">
          <dl class="supervision-chiffres">
            <div>
              <dd>{{ calls }}</dd>
              <dt>tentatives d’appel en 30 jours</dt>
            </div>
            <div>
              <dd>{{ memberships }}</dd>
              <dt>accès actifs, un compte peut en avoir plusieurs</dt>
            </div>
          </dl>
          <div class="supervision-graphiques">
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
          <section>
            <h2>Orvia répond-il vite ?</h2>
            <p>
              Temps mesurés chez les setters depuis 24 heures, sur les opérations réussies (5 000
              mesures au plus). Le chiffre en grand est le temps habituel.
            </p>
            <ul v-if="data.performance?.length" class="supervision-temps">
              <li v-for="row in data.performance" :key="row.area + row.operation">
                <b>{{ milliseconds(row.median_ms) }}</b>
                <div>
                  <strong>{{ operations[row.operation] }}</strong>
                  <span>{{ spaceName(row.area) }} · {{ row.total }} mesure(s)</span>
                </div>
                <dl>
                  <div :class="{ rouge: row.errors }">
                    <dt>Erreurs</dt>
                    <dd>{{ row.errors }}</dd>
                  </div>
                  <div title="95 % des opérations sont plus rapides">
                    <dt>Cas lents</dt>
                    <dd>{{ milliseconds(row.p95_ms) }}</dd>
                  </div>
                  <div>
                    <dt>Serveur</dt>
                    <dd>{{ milliseconds(row.server_ms) }}</dd>
                  </div>
                  <div>
                    <dt>SQL</dt>
                    <dd>{{ milliseconds(row.sql_ms) }}</dd>
                  </div>
                </dl>
              </li>
            </ul>
            <p v-else>Aucune mesure reçue sur cette période.</p>
          </section>
        </template>
      </template>
      <template v-else>
        <PlatformSupportJournal :request="request" />
        <section v-if="data">
          <h2>Actions sur les comptes</h2>
          <p>Les 20 dernières actions du superadministrateur, à l’heure du Québec.</p>
          <p v-if="!data.recent_actions.length">
            Les actions apparaîtront ici après leur confirmation.
          </p>
          <ol v-else class="supervision-journal">
            <li v-for="row in data.recent_actions" :key="row.id">
              <time :datetime="row.created_at">{{
                auditDate.format(new Date(row.created_at))
              }}</time>
              <div>
                <strong>{{ auditLabels[row.action] || row.action }}</strong>
                <span>Compte n° {{ row.target }} · par {{ row.actor }}</span>
                <p>{{ row.reason }}</p>
              </div>
            </li>
          </ol>
        </section>
      </template>
    </main>
  </div>
</template>
