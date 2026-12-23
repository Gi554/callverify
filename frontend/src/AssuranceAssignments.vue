<script setup lang="ts">
import AdvisorBookingLink from './AdvisorBookingLink.vue';
import { ref, reactive, onMounted } from 'vue';
import {
  Plus,
  Search,
  ArrowRight,
  History,
  PauseCircle,
  PlayCircle,
  RefreshCw,
} from 'lucide-vue-next';
import SidePanel from './SidePanel.vue';
import { loadQuotas, type AdvisorQuota } from './advisor-quota';
const props = defineProps<{
  role: string;
  request: (path: string, body?: any, method?: string) => Promise<any>;
  portal: (path: string, body?: any) => Promise<any>;
}>();
const emit = defineEmits<{ navigate: [value: string] }>();
const quotas = ref(new Map<number, AdvisorQuota>());
const quotaLoading = ref(true),
  quotaError = ref(false);
async function loadQuotaBoard() {
  quotaLoading.value = true;
  quotaError.value = false;
  try {
    quotas.value = await loadQuotas(props.portal, props.request);
  } catch {
    quotas.value = new Map();
    quotaError.value = true;
  } finally {
    quotaLoading.value = false;
  }
}
const rows = ref<any[]>([]),
  count = ref(0),
  page = ref(1),
  search = ref(''),
  state = ref(''),
  busy = ref(false),
  error = ref(''),
  message = ref('');
const directory = reactive<
  Record<string, { rows: any[]; page: number; count: number; search: string; selected: string }>
>({
  setter: { rows: [], page: 1, count: 0, search: '', selected: '' },
  advisor: { rows: [], page: 1, count: 0, search: '', selected: '' },
});
const creating = ref(false);
const linkAssignment = ref<any>(null);
const history = ref<any[]>([]),
  historyPage = ref(1),
  historyCount = ref(0),
  historyRow = ref<any>(null);
const states = [
  { value: '', label: 'Toutes' },
  { value: 'true', label: 'Actives' },
  { value: 'false', label: 'Suspendues' },
];
const pickers = [
  { kind: 'setter', label: 'Setter', placeholder: 'Rechercher un setter' },
  { kind: 'advisor', label: 'Conseiller', placeholder: 'Rechercher un conseiller' },
];
const initials = (name: string) =>
  String(name || '?')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
async function load() {
  const result = await props.request(
    `assignments/?page=${page.value}&search=${encodeURIComponent(search.value)}&active=${state.value}`,
  );
  rows.value = result.results;
  count.value = result.count;
}
async function loadPeople(role: string) {
  const group = directory[role];
  const result = await props.portal(
    `assurance/participants/?role=${role}&search=${encodeURIComponent(group.search)}&page=${group.page}`,
  );
  group.rows = result.results;
  group.count = result.count;
}
async function run(action: () => Promise<void>) {
  busy.value = true;
  error.value = '';
  message.value = '';
  try {
    await action();
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
async function people(role: string, step = 0) {
  await run(async () => {
    const group = directory[role];
    group.page = step ? group.page + step : 1;
    group.selected = '';
    await loadPeople(role);
  });
}
function filter(value = state.value) {
  state.value = value;
  void run(async () => {
    page.value = 1;
    await load();
  });
}
async function attest(setterId: number, advisorId: number) {
  return (
    await props.portal('assurance/participants/', { setter_id: setterId, advisor_id: advisorId })
  ).proof;
}
async function create() {
  await run(async () => {
    const proof = await attest(
      Number(directory.setter.selected),
      Number(directory.advisor.selected),
    );
    await props.request('assignments/', { proof });
    directory.setter.selected = '';
    directory.advisor.selected = '';
    page.value = 1;
    search.value = '';
    state.value = '';
    await load();
    creating.value = false;
    message.value = 'Conseiller associé au setter.';
  });
}
async function toggle(row: any) {
  await run(async () => {
    const body: any = { active: !row.active, revision: row.revision };
    if (body.active) body.proof = await attest(row.setter.id, row.advisor.id);
    await props.request(`assignments/${row.id}/`, body, 'PATCH');
    await load();
    message.value = body.active
      ? 'Association réactivée.'
      : 'Association suspendue. Les historiques sont conservés.';
  });
}
async function loadHistory() {
  const result = await props.request(
    `assignments/${historyRow.value.id}/history/?page=${historyPage.value}`,
  );
  history.value = result.results;
  historyCount.value = result.count;
}
function openHistory(row: any) {
  void run(async () => {
    historyRow.value = row;
    historyPage.value = 1;
    await loadHistory();
  });
}
function describe(entry: any) {
  if (entry.action === 'assignment.created') return 'Association créée';
  if (entry.action === 'assignment.updated')
    return entry.metadata?.after?.active ? 'Association réactivée' : 'Association suspendue';
  return entry.action;
}
onMounted(() =>
  run(async () => {
    await load();
    void loadQuotaBoard();
    if (props.role === 'administrator') {
      await loadPeople('setter');
      await loadPeople('advisor');
    }
  }),
);
</script>

<template>
  <section class="assignments" :class="{ 'setter-advisors': role !== 'administrator' }">
    <template v-if="role !== 'administrator'">
      <header class="page-tete">
        <h1>Mes conseillers</h1>
        <button
          class="lien"
          :disabled="busy"
          @click="
            run(async () => {
              await load();
              await loadQuotaBoard();
            })
          "
        >
          <RefreshCw :size="16" />Actualiser
        </button>
      </header>
      <p>
        Les conseillers avec lesquels vous pouvez réserver. Seuls les rendez-vous tenus comptent
        dans leur objectif.
      </p>
      <form class="folder-search" @submit.prevent="filter()">
        <input
          v-model="search"
          aria-label="Rechercher un conseiller"
          placeholder="Nom du conseiller"
        /><select
          v-model="state"
          aria-label="Filtrer les conseillers par association"
          @change="filter()"
        >
          <option value="">Toutes les associations</option>
          <option value="true">Actives</option>
          <option value="false">Suspendues</option></select
        ><button class="secondary" :disabled="busy">Rechercher</button>
      </form>
    </template>
    <p v-if="error" role="alert" class="assignments-error">{{ error }}</p>
    <p v-if="message" role="status" class="assignments-message">{{ message }}</p>
    <div v-if="role === 'administrator' && linkAssignment">
      <h3>Lien de réservation · {{ linkAssignment.advisor.name }}</h3>
      <AdvisorBookingLink
        :key="linkAssignment.id"
        :assignment-id="linkAssignment.id"
        :request="request"
        @changed="run(load)"
      />
      <button class="secondary" @click="linkAssignment = null">Fermer le réglage du lien</button>
    </div>
    <template v-if="role === 'administrator'">
      <header class="assignments-toolbar">
        <form class="assignments-search" @submit.prevent="filter()">
          <Search :size="16" />
          <input
            v-model="search"
            aria-label="Rechercher une association"
            placeholder="Nom du setter ou du conseiller"
          />
        </form>
        <div class="assignments-states" role="group" aria-label="État">
          <button
            v-for="option in states"
            :key="option.value"
            type="button"
            :class="{ 'is-active': state === option.value }"
            :aria-pressed="state === option.value"
            :disabled="busy"
            @click="filter(option.value)"
          >
            {{ option.label }}
          </button>
        </div>
        <button class="primary assignments-new" :disabled="busy" @click="creating = true">
          <Plus :size="16" />Nouvelle association
        </button>
      </header>
      <p class="assignments-hint">
        Un setter peut travailler avec plusieurs conseillers ; il ne réserve qu’avec ses
        associations actives. Suspendre une association conserve les rendez-vous déjà pris.
      </p>
    </template>
    <div v-if="role !== 'administrator'" class="dossiers conseillers" :aria-busy="busy">
      <article v-for="row in rows" :key="row.id" :class="{ inactif: !row.active }">
        <span>{{ row.active ? 'Association active' : 'Association suspendue' }}</span>
        <strong>{{ row.advisor.name }}</strong>
        <span v-if="quotaLoading">Chargement de l’objectif…</span>
        <span v-else-if="quotaError">Objectif indisponible</span>
        <template v-else-if="quotas.get(row.advisor.id)?.quota != null"
          ><b>{{ quotas.get(row.advisor.id)?.remaining }}</b
          ><span
            >restant(s) sur {{ quotas.get(row.advisor.id)?.quota }}<br />{{
              quotas.get(row.advisor.id)?.attended
            }}
            rendez-vous tenu(s)</span
          ></template
        >
        <span v-else>Aucun objectif défini pour ce conseiller.</span>
        <footer>
          <button :disabled="!row.active || busy" @click="emit('navigate', 'contacts')">
            Préparer un rendez-vous</button
          ><a
            v-if="row.active && row.booking_url"
            :href="row.booking_url"
            target="_blank"
            rel="noopener noreferrer"
            >Ouvrir la réservation</a
          >
        </footer>
      </article>
      <p v-if="!rows.length">
        {{
          busy
            ? 'Chargement des conseillers…'
            : search
              ? 'Aucun conseiller ne porte ce nom.'
              : 'Les conseillers associés à votre compte apparaîtront ici.'
        }}
      </p>
    </div>
    <div v-else class="lignes">
      <table class="assignments-table">
        <thead>
          <tr>
            <th v-if="role === 'administrator'">Setter</th>
            <th>Conseiller</th>
            <th>Prospects à fournir</th>
            <th>État</th>
            <th v-if="role === 'administrator'"><span class="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.id" :class="{ inactive: !row.active }">
            <td v-if="role === 'administrator'">
              <span class="person"
                ><span class="pastille">{{ initials(row.setter.name) }}</span
                >{{ row.setter.name }}</span
              >
            </td>
            <td data-label="Conseiller">
              <span class="person"
                ><ArrowRight v-if="role === 'administrator'" class="link-arrow" :size="15" /><span
                  class="pastille"
                  >{{ initials(row.advisor.name) }}</span
                >{{ row.advisor.name }}</span
              >
            </td>
            <td data-label="Prospects à fournir">
              <span
                v-if="quotas.get(row.advisor.id)?.quota != null"
                :class="['quota', { done: !quotas.get(row.advisor.id)?.remaining }]"
                ><b>{{ quotas.get(row.advisor.id)?.remaining }}</b> restant(s) sur
                {{ quotas.get(row.advisor.id)?.quota }}</span
              ><span v-else class="quota unset">Non défini</span>
            </td>
            <td data-label="État">
              <span :class="['state', row.active ? 'active' : 'suspended']">{{
                row.active ? 'Active' : 'Suspendue'
              }}</span>
            </td>
            <td v-if="role === 'administrator'" class="row-actions">
              <button class="secondary" :disabled="busy" @click="linkAssignment = row">
                Lien de réservation
              </button>
              <button
                class="secondary"
                :disabled="busy"
                :title="row.active ? 'Suspendre l’association' : 'Réactiver l’association'"
                @click="toggle(row)"
              >
                <PauseCircle v-if="row.active" :size="15" /><PlayCircle v-else :size="15" />{{
                  row.active ? 'Suspendre' : 'Réactiver'
                }}</button
              ><button class="secondary" :disabled="busy" @click="openHistory(row)">
                <History :size="15" />Historique
              </button>
            </td>
          </tr>
          <tr v-if="!rows.length">
            <td :colspan="role === 'administrator' ? 5 : 3" class="empty">
              {{ busy ? 'Chargement…' : 'Aucune association pour ces critères.' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <footer class="assignments-pages">
      <span>{{ count }} association(s) · page {{ page }}</span
      ><button
        class="secondary"
        :disabled="busy || page === 1"
        @click="
          run(async () => {
            page--;
            await load();
          })
        "
      >
        Précédent</button
      ><button
        class="secondary"
        :disabled="busy || page * 25 >= count"
        @click="
          run(async () => {
            page++;
            await load();
          })
        "
      >
        Suivant
      </button>
    </footer>
    <SidePanel
      v-if="role === 'administrator'"
      :open="creating"
      title="Nouvelle association"
      eyebrow="AFFECTATIONS"
      subtitle="Choisissez un setter actif et le conseiller avec lequel il pourra réserver."
      :close-disabled="busy"
      @request-close="creating = false"
    >
      <form class="assignment-create" @submit.prevent="create">
        <fieldset v-for="picker in pickers" :key="picker.kind" :disabled="busy">
          <legend>{{ picker.label }}</legend>
          <div class="picker-search">
            <input
              v-model="directory[picker.kind].search"
              :placeholder="picker.placeholder"
              @keydown.enter.prevent="people(picker.kind)"
            /><button type="button" class="secondary" @click="people(picker.kind)">
              <Search :size="15" />
            </button>
          </div>
          <select v-model="directory[picker.kind].selected" required :aria-label="picker.label">
            <option value="">Sélectionner…</option>
            <option
              v-for="person in directory[picker.kind].rows"
              :key="person.id"
              :value="String(person.id)"
            >
              {{ person.name }}
            </option>
          </select>
          <div class="picker-pages">
            <button
              type="button"
              class="secondary"
              :disabled="directory[picker.kind].page === 1"
              @click="people(picker.kind, -1)"
            >
              Précédent</button
            ><span>{{ directory[picker.kind].count }} compte(s)</span
            ><button
              type="button"
              class="secondary"
              :disabled="directory[picker.kind].page * 25 >= directory[picker.kind].count"
              @click="people(picker.kind, 1)"
            >
              Suivant
            </button>
          </div>
        </fieldset>
        <button
          class="primary"
          :disabled="busy || !directory.setter.selected || !directory.advisor.selected"
        >
          Associer ce conseiller au setter
        </button>
      </form>
    </SidePanel>
    <SidePanel
      v-if="role === 'administrator'"
      :open="!!historyRow"
      title="Historique de l’association"
      eyebrow="AFFECTATIONS"
      :subtitle="historyRow ? `${historyRow.setter.name} → ${historyRow.advisor.name}` : ''"
      :close-disabled="busy"
      @request-close="historyRow = null"
    >
      <ol class="history">
        <li v-for="entry in history" :key="entry.id">
          <strong>{{ describe(entry) }}</strong>
          <small
            >{{ new Date(entry.created_at).toLocaleString('fr-FR') }} · par l’utilisateur n°
            {{ entry.actor_id }}</small
          >
        </li>
        <li v-if="!history.length && !busy" class="empty">Aucun événement enregistré.</li>
      </ol>
      <div v-if="historyCount > 25" class="picker-pages">
        <button
          class="secondary"
          :disabled="busy || historyPage === 1"
          @click="
            run(async () => {
              historyPage--;
              await loadHistory();
            })
          "
        >
          Précédent</button
        ><span>Page {{ historyPage }}</span
        ><button
          class="secondary"
          :disabled="busy || historyPage * 25 >= historyCount"
          @click="
            run(async () => {
              historyPage++;
              await loadHistory();
            })
          "
        >
          Suivant
        </button>
      </div>
    </SidePanel>
  </section>
</template>
