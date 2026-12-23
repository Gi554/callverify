<script setup lang="ts">
import { inject, computed, onMounted, onBeforeUnmount, nextTick, ref } from 'vue';
import { Search, Users, CalendarCheck, RefreshCw, Phone, ListChecks } from 'lucide-vue-next';
import SidePanel from './SidePanel.vue';
import ClientCallHistory from './ClientCallHistory.vue';
import ProspectExport from './ProspectExport.vue';
import AssuranceContactEditor from './AssuranceContactEditor.vue';
import AssuranceAppointments from './AssuranceAppointments.vue';
import IsolationProspectActivity from './IsolationProspectActivity.vue';
import IsolationVisits from './IsolationVisits.vue';
import { actorNames } from './actor-names';
import type { Confirmer } from './confirmation';
const confirmer = inject<Confirmer>('confirmer', async (message) => window.confirm(message));
const props = defineProps<{
  workspace: 'assurance' | 'isolation';
  request: (path: string, body?: any, method?: string) => Promise<any>;
  portal: (path: string, body?: any) => Promise<any>;
}>();
const exporting = ref(false),
  exportChoice = ref('section');
const applied = ref({ section: 'prospects', search: '', status: '' });
const exportSection = computed(() =>
  exportChoice.value === 'summary' ? 'summary' : section.value,
);
const exportFilters = computed(() =>
  exportSection.value === 'summary'
    ? { section: 'summary' }
    : {
        section: applied.value.section,
        search: applied.value.search,
        ...(['prospects', 'appointments'].includes(applied.value.section)
          ? { status: applied.value.status }
          : {}),
      },
);
const folders = ref<any[]>([]),
  selected = ref<any>(null),
  metrics = ref<any>(null);
const rows = ref<any[]>([]),
  page = ref(1),
  count = ref(0),
  search = ref('');
const section = ref('prospects'),
  status = ref(''),
  busy = ref(false),
  error = ref('');
const names = ref<Record<number, string>>({});
const heading = ref<HTMLElement | null>(null);
let directory = { search: '', page: 1 };
async function revealHeading() {
  await nextTick();
  heading.value?.scrollIntoView?.({ block: 'start' });
  heading.value?.focus?.({ preventScroll: true });
}
const callContact = ref<any>(null);
const appointment = ref<any>(null),
  appointmentBusy = ref(false),
  appointmentDirty = ref(false);
function openAppointment(row: any) {
  if (busy.value || exporting.value || appointment.value) return;
  appointmentDirty.value = false;
  appointment.value = row;
}
async function closeAppointment() {
  if (appointmentBusy.value) return;
  if (
    appointmentDirty.value &&
    !(await confirmer(
      'Quitter sans enregistrer les modifications du rendez-vous ?',
      'Quitter sans enregistrer',
      'Continuer la saisie',
    ))
  )
    return;
  appointment.value = null;
  appointmentDirty.value = false;
  void load();
}
const prospect = ref<any>(null),
  panelBusy = ref(false),
  visitProspect = ref<number | undefined>();
const editor = ref<InstanceType<typeof AssuranceContactEditor> | null>(null);
const activity = ref<InstanceType<typeof IsolationProspectActivity> | null>(null);
const visits = ref<InstanceType<typeof IsolationVisits> | null>(null);
const baseLabels: Record<string, string> = {
  scheduled: 'Planifié',
  rescheduled: 'Reprogrammé',
  performed: 'Rendez-vous tenu',
  absent: 'Absent',
  not_performed: 'Non tenu · autre motif',
  report_due: 'Compte rendu attendu',
  cancelled: 'Annulé',
  to_contact: 'À contacter',
  in_progress: 'En cours',
  callback: 'À rappeler',
  interested: 'Intéressé',
  not_interested: 'Pas intéressé',
  non_eligible: 'Non éligible',
  unreachable: 'Injoignable',
  appointment_booked: 'Rendez-vous pris',
  voicemail: 'Répondeur',
  invalid_number: 'Numéro invalide',
  disconnected: 'Appel coupé',
  open: 'À faire',
  overdue: 'En retard',
  closed: 'Terminé',
  booked: 'RDV réservé',
};
const labels = computed<Record<string, string>>(() => ({
  ...baseLabels,
  ...(props.workspace === 'assurance'
    ? {
        performed: 'Rendez-vous validé',
        absent: 'Non honoré',
        invalid_number: 'Numéro non attribué',
        other: 'Autre résultat',
      }
    : {}),
}));
const appointmentStates = [
  'scheduled',
  'rescheduled',
  'performed',
  'absent',
  'not_performed',
  'report_due',
  'cancelled',
];
const tabs = [
  { id: 'prospects', label: 'Prospects', icon: Users },
  { id: 'appointments', label: 'Rendez-vous', icon: CalendarCheck },
  { id: 'calls', label: 'Résultats d’appel', icon: Phone },
  { id: 'tasks', label: 'Tâches et rappels', icon: ListChecks },
];
const remaining = computed(() =>
  selected.value?.quota == null || !metrics.value
    ? null
    : Math.max(0, selected.value.quota - (metrics.value.statuses.performed || 0)),
);
function date(value: string, zone = 'America/Toronto') {
  return new Intl.DateTimeFormat('fr-CA', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: zone,
  }).format(new Date(value));
}
async function load() {
  if (exporting.value) return;
  const version = ++generation;
  busy.value = true;
  error.value = '';
  rows.value = [];
  metrics.value = null;
  try {
    const query = new URLSearchParams({ page: String(page.value), search: search.value });
    if (!selected.value) {
      folders.value = [];
      const data = await props.portal(`${props.workspace}/client-folders/?${query}`);
      if (version !== generation) return;
      count.value = data.count;
      directory = { search: query.get('search') || '', page: Number(query.get('page')) };
      // Keep accounts visible if business statistics are temporarily unavailable; never invent zeros.
      folders.value = data.results;
      if (data.results.length) {
        const statistics = await props.request(
          `client-folders/?ids=${data.results.map((row: any) => row.id).join(',')}`,
        );
        if (version !== generation) return;
        folders.value = data.results.map((row: any) => ({
          ...row,
          metrics: statistics.results.find((value: any) => value.id === row.id),
        }));
      }
    } else {
      query.set('section', section.value);
      if (['appointments', 'prospects'].includes(section.value) && status.value)
        query.set('status', status.value);
      const data = await props.request(`client-folders/${selected.value.id}/?${query}`);
      if (version !== generation) return;
      rows.value = data.results;
      count.value = data.count;
      metrics.value = data.summary;
      applied.value = {
        section: query.get('section') || 'prospects',
        search: query.get('search') || '',
        status: query.get('status') || '',
      };
      const actors = await actorNames(
        props.portal,
        props.workspace,
        data.results.flatMap((row: any) => [row.actor_id || row.booked_by_id, row.report_by_id]),
      );
      if (version === generation) names.value = actors;
    }
  } catch (e: any) {
    if (version === generation) error.value = e.message || 'Chargement impossible. Réessayez.';
  } finally {
    if (version === generation) busy.value = false;
  }
}
function reset() {
  if (exporting.value) return;
  page.value = 1;
  void load();
}
function open(row: any) {
  selected.value = row;
  search.value = '';
  section.value = 'prospects';
  status.value = '';
  reset();
  void revealHeading();
}
function back() {
  selected.value = null;
  search.value = directory.search;
  page.value = directory.page;
  void load();
  void revealHeading();
}
function tab(id: string) {
  section.value = id;
  search.value = '';
  status.value = '';
  reset();
}
async function openProspect(id: number) {
  busy.value = true;
  error.value = '';
  try {
    prospect.value = await props.request(
      `${props.workspace === 'assurance' ? 'contacts' : 'work-queue'}/${id}/`,
    );
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
function closeProspect() {
  if (panelBusy.value) return;
  if (props.workspace === 'assurance') editor.value?.close();
  else activity.value?.close();
}
function closed() {
  prospect.value = null;
  void load();
}
let generation = 0;
onBeforeUnmount(() => {
  generation++;
});
onMounted(load);
</script>

<template>
  <section class="client-folders" :aria-busy="busy">
    <header class="page-tete">
      <button v-if="selected" class="lien" :disabled="busy || exporting" @click="back">
        Tous les dossiers
      </button>
      <h1 ref="heading" tabindex="-1">{{ selected ? selected.name : 'Dossiers clients' }}</h1>
      <button class="lien" :disabled="busy || exporting" @click="load">
        <RefreshCw :size="16" />Actualiser
      </button>
    </header>
    <p v-if="error" class="folder-error" role="alert">
      {{ error }} <button :disabled="busy || exporting" @click="load">Réessayer</button>
    </p>
    <p v-if="busy" role="status">Chargement des dossiers…</p>
    <template v-if="!selected">
      <form class="folder-search" @submit.prevent="reset">
        <Search :size="18" /><input
          v-model="search"
          placeholder="Rechercher un client…"
          aria-label="Rechercher un client"
        /><button :disabled="busy || exporting">Rechercher</button
        ><span>{{ count }} dossier(s)</span>
      </form>
      <div class="dossiers">
        <button
          v-for="folder in folders"
          :key="folder.id"
          :class="{ inactif: !folder.active }"
          :disabled="busy || exporting"
          @click="open(folder)"
        >
          <span
            >{{ workspace === 'assurance' ? 'Conseiller · Assurance' : 'Client unique · Isolation'
            }}{{ folder.active ? '' : ' · Compte inactif' }}</span
          >
          <strong>{{ folder.name }}</strong>
          <template v-if="folder.metrics"
            ><b>{{ folder.metrics.statuses.performed || 0 }}</b
            ><span
              >rendez-vous tenus<br />{{ folder.metrics.prospects }} prospects ·
              {{ folder.metrics.sales }} ventes</span
            ></template
          >
          <span v-else>Statistiques indisponibles</span>
        </button>
      </div>
      <p v-if="!busy && !error && !folders.length" class="folder-empty">
        {{
          search
            ? 'Aucun client ne correspond à cette recherche.'
            : 'Aucun compte client dans cet espace. Ajoutez-le dans Utilisateurs et accès.'
        }}
      </p>
    </template>
    <template v-else>
      <div v-if="metrics" class="dossier-chiffres">
        <div class="dossier-reste">
          <strong>{{ workspace === 'assurance' ? (remaining ?? '—') : metrics.open_tasks }}</strong
          ><span
            ><b>{{ workspace === 'assurance' ? 'prospects à lui fournir' : 'suivis ouverts' }}</b
            >{{
              workspace === 'assurance'
                ? selected.quota == null
                  ? 'Objectif non défini'
                  : `Objectif : ${selected.quota} · Présences seules décomptées`
                : `${metrics.overdue_tasks} suivi(s) en retard`
            }}</span
          >
        </div>
        <p>
          <b>{{ metrics.prospects }}</b
          >prospects confiés
        </p>
        <p>
          <b>{{ metrics.appointments }}</b
          >rendez-vous attribués
        </p>
        <p>
          <b>{{ metrics.statuses.performed || 0 }}</b
          >rendez-vous tenus
        </p>
        <p>
          <b>{{ metrics.sales }}</b
          >ventes
        </p>
      </div>
      <h2 v-if="metrics" class="status-group-title">Résultats des rendez-vous</h2>
      <div
        v-if="metrics"
        class="folder-statuses"
        role="group"
        aria-label="Filtrer les rendez-vous par résultat"
      >
        <button
          v-for="state in appointmentStates.filter(
            (key) => workspace === 'assurance' || !['absent', 'rescheduled'].includes(key),
          )"
          :key="state"
          :disabled="busy || exporting"
          :class="['status-pill', state]"
          :aria-pressed="section === 'appointments' && status === state"
          @click="
            section = 'appointments';
            status = state;
            search = '';
            reset();
          "
        >
          {{ labels[state] }} <b>{{ metrics.statuses[state] || 0 }}</b>
        </button>
      </div>
      <h2 v-if="metrics && section === 'prospects'" class="status-group-title">
        Étapes commerciales des prospects
      </h2>
      <div
        v-if="metrics && section === 'prospects'"
        class="folder-statuses"
        role="group"
        aria-label="Filtrer les prospects par étape commerciale"
      >
        <button
          v-for="stage in metrics.prospect_statuses"
          :key="stage.status"
          :disabled="busy || exporting"
          class="status-pill"
          :aria-pressed="status === stage.status"
          @click="
            status = stage.status;
            reset();
          "
        >
          {{ stage.label }} <b>{{ stage.total }}</b></button
        ><button
          v-if="status"
          class="status-pill"
          :disabled="busy || exporting"
          @click="
            status = '';
            reset();
          "
        >
          Tous les statuts
        </button>
      </div>
      <nav class="folder-tabs" aria-label="Contenu du dossier">
        <button
          v-for="item in tabs"
          :key="item.id"
          :disabled="busy || exporting"
          :aria-current="section === item.id ? 'page' : undefined"
          @click="tab(item.id)"
        >
          <component :is="item.icon" :size="17" />{{ item.label
          }}<span v-if="metrics">{{
            item.id === 'prospects'
              ? metrics.prospects
              : item.id === 'appointments'
                ? metrics.appointments
                : item.id === 'calls'
                  ? metrics.call_results
                  : metrics.tasks
          }}</span>
        </button>
      </nav>
      <form class="folder-search" @submit.prevent="reset">
        <Search :size="18" /><input
          v-model="search"
          placeholder="Rechercher un prospect dans ce dossier…"
          aria-label="Rechercher un prospect dans le dossier"
        /><label v-if="section === 'appointments'"
          >Statut<select v-model="status" :disabled="busy || exporting" @change="reset">
            <option value="">Tous les statuts</option>
            <option v-for="state in appointmentStates" :key="state" :value="state">
              {{ labels[state] }}
            </option>
          </select></label
        ><button :disabled="busy || exporting">Rechercher</button>
      </form>
      <p v-if="section === 'calls'" class="folder-rule">
        Résultats saisis par les agents sur les fiches de ce dossier. Ce total ne représente pas le
        nombre d’appels téléphoniques effectivement connectés.
      </p>
      <p v-if="section === 'tasks' && metrics" class="folder-rule">
        {{ metrics.open_tasks }} tâche(s) ouverte(s), dont {{ metrics.overdue_tasks }} en retard. La
        liste inclut aussi les tâches terminées.
      </p>
      <div class="lignes">
        <table>
          <thead>
            <tr>
              <th>Prospect</th>
              <th>
                {{
                  section === 'prospects'
                    ? 'Téléphone'
                    : section === 'tasks'
                      ? 'Échéance · Montréal'
                      : 'Date'
                }}
              </th>
              <th>Statut</th>
              <th v-if="section !== 'prospects'">
                {{ section === 'appointments' ? 'Setter / réservation' : 'Agent responsable' }}
              </th>
              <th v-if="section !== 'prospects'">Notes</th>
              <th>Dossier</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.id">
              <td>
                <strong>{{ row.name || 'Sans nom' }}</strong
                ><small v-if="row.closer_name">Ancien représentant : {{ row.closer_name }}</small>
              </td>
              <td>
                {{
                  section === 'prospects'
                    ? row.phone
                    : date(row.starts_at || row.due_at || row.created_at, row.timezone)
                }}
              </td>
              <td>
                <span :class="['status-pill', row.status]">{{
                  section === 'prospects'
                    ? metrics?.prospect_statuses.find((stage: any) => stage.status === row.status)
                        ?.label || row.status
                    : labels[row.status] || row.status
                }}</span>
              </td>
              <td v-if="section !== 'prospects'">
                <span v-if="section === 'appointments'"
                  >{{ row.setter_name || `Compte #${row.setter_id}`
                  }}<small
                    >Réservé par
                    {{ names[row.booked_by_id] || `compte #${row.booked_by_id}` }}</small
                  ></span
                ><span v-else>{{
                  names[row.actor_id] ||
                  (row.actor_id ? `Compte #${row.actor_id}` : 'Non renseigné')
                }}</span>
              </td>
              <td v-if="section !== 'prospects'" class="folder-note">
                {{ row.note || '—'
                }}<small v-if="row.resolution">Résolution : {{ row.resolution }}</small>
                <small v-if="row.reported_at"
                  >Compte rendu par
                  {{
                    names[row.report_by_id] ||
                    (row.report_by_id ? `compte #${row.report_by_id}` : 'Auteur non renseigné')
                  }}
                  · {{ date(row.reported_at, row.timezone) }}</small
                >
              </td>
              <td>
                <button
                  v-if="section === 'appointments'"
                  class="primary"
                  :disabled="busy || exporting"
                  @click="openAppointment(row)"
                >
                  Voir le rendez-vous
                </button>
                <button
                  :class="section === 'appointments' ? 'secondary' : 'primary'"
                  :disabled="busy || exporting"
                  @click="openProspect(row.contact_id || row.id)"
                >
                  Ouvrir la fiche</button
                ><button
                  class="secondary"
                  :disabled="busy || exporting"
                  @click="callContact = { id: row.contact_id || row.id, name: row.name }"
                >
                  Appels CRM
                </button>
              </td>
            </tr>
            <tr v-if="!busy && !error && !rows.length">
              <td :colspan="section === 'prospects' ? 4 : 6" class="folder-empty">
                Aucun élément pour ces critères.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <details class="replie">
        <summary>Télécharger ce dossier</summary>
        <div class="folder-export">
          <label
            >Contenu à exporter<select v-model="exportChoice" :disabled="busy || exporting">
              <option value="section">Cet onglet · tous les résultats filtrés</option>
              <option value="summary">Synthèse générale · indicateurs métier</option>
            </select></label
          >
          <ProspectExport
            :request="request"
            :path="`client-folders/${selected.id}/export/`"
            :filters="exportFilters"
            :filename="`dossier-${workspace}-${selected.id}-${exportSection}`"
            label="Télécharger"
            :blocked="busy || exporting || !!error || !metrics"
            @busy="exporting = $event"
          />
          <small>{{
            exportChoice === 'summary'
              ? 'Indicateurs de tout le dossier, hors objectif administratif et quota restant.'
              : 'Toutes les pages correspondant à la dernière liste chargée. Les modifications de recherche doivent être appliquées avant un nouvel export.'
          }}</small>
        </div>
      </details>
      <details class="replie">
        <summary>Comment ces chiffres sont comptés</summary>
        <p>
          {{
            workspace === 'assurance'
              ? 'Le décompte repose uniquement sur les présences confirmées, toutes périodes confondues. Une absence ou une annulation ne diminue pas l’objectif.'
              : 'Les visites non tenues restent distinctes des comptes rendus manquants. Aucun compte rendu manquant n’est compté comme une absence.'
          }}
        </p>
        <p>
          Les fiches restent accessibles après un changement d’affectation. Les appels et tâches
          reprennent leur historique complet ; les rendez-vous sont limités à ce client.
        </p>
      </details>
    </template>
    <footer class="folder-pagination">
      <span>{{ count }} {{ selected ? 'résultat(s)' : 'dossier(s)' }} · page {{ page }}</span
      ><button
        :disabled="busy || exporting || page === 1"
        @click="
          page--;
          load();
        "
      >
        Précédent</button
      ><button
        :disabled="busy || exporting || page * (selected ? 25 : 12) >= count"
        @click="
          page++;
          load();
        "
      >
        Suivant
      </button>
    </footer>
    <SidePanel
      :open="!!appointment"
      :title="appointment ? `Rendez-vous · ${appointment.name || 'Sans nom'}` : 'Rendez-vous'"
      eyebrow="DOSSIER CLIENT · RENDEZ-VOUS"
      :close-disabled="appointmentBusy"
      @request-close="closeAppointment"
    >
      <div @input="appointmentDirty = true" @change="appointmentDirty = true">
        <AssuranceAppointments
          v-if="appointment && workspace === 'assurance'"
          :key="appointment.id"
          :appointment-id="appointment.id"
          role="administrator"
          :request="request"
          :portal="portal"
          @busy="appointmentBusy = $event"
          @updated="appointmentDirty = false"
        />
        <IsolationVisits
          v-else-if="appointment"
          :key="appointment.id"
          :visit-id="appointment.id"
          role="administrator"
          :request="request"
          :portal="portal"
          @busy="appointmentBusy = $event"
          @updated="appointmentDirty = false"
          @close="closeAppointment"
        />
      </div>
    </SidePanel>
    <SidePanel
      :open="!!callContact"
      :title="callContact?.name || 'Appels CRM'"
      eyebrow="HISTORIQUE DES AGENTS"
      @request-close="callContact = null"
      ><ClientCallHistory
        v-if="callContact"
        :key="callContact.id"
        :contact-id="callContact.id"
        :workspace="workspace"
        :portal="portal"
    /></SidePanel>
    <SidePanel
      :open="!!prospect"
      :scrollable="workspace !== 'assurance'"
      :title="prospect?.name || 'Fiche prospect'"
      eyebrow="DOSSIER CLIENT · ADMINISTRATION"
      :close-disabled="panelBusy"
      @request-close="closeProspect"
    >
      <AssuranceContactEditor
        v-if="prospect && workspace === 'assurance'"
        ref="editor"
        :key="prospect.id"
        :contact="prospect"
        role="administrator"
        workflow="edit"
        :request="request"
        :portal="portal"
        @busy="panelBusy = $event"
        @close="closed"
      />
      <IsolationProspectActivity
        v-else-if="prospect"
        ref="activity"
        :key="prospect.id"
        :prospect-id="prospect.id"
        role="administrator"
        :request="request"
        :portal="portal"
        @busy="panelBusy = $event"
        @close="closed"
        @book="visitProspect = prospect.id"
      />
    </SidePanel>
    <SidePanel
      :open="visitProspect != null"
      title="Visites et formulaire C2"
      :close-disabled="panelBusy"
      @request-close="visits?.close()"
      ><IsolationVisits
        v-if="visitProspect != null"
        ref="visits"
        :prospect-id="visitProspect"
        role="administrator"
        :request="request"
        :portal="portal"
        @busy="panelBusy = $event"
        @close="
          visitProspect = undefined;
          load();
        "
    /></SidePanel>
  </section>
</template>
