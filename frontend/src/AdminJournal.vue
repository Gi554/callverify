<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { RefreshCw, Search } from 'lucide-vue-next';
import SidePanel from './SidePanel.vue';
import { actorNames } from './actor-names';
import { actionLabel } from './journal-actions';
const props = defineProps<{
  workspace: string;
  request: (path: string) => Promise<any>;
  portal?: (path: string) => Promise<any>;
}>();
const names = ref<Record<number, string>>({});
const actorLabel = (row: any) =>
  names.value[row.actor_id] ? `${names.value[row.actor_id]} · #${row.actor_id}` : row.actor_label;
const changes = (row: any) =>
  row.metadata.changes?.before !== undefined || row.metadata.changes?.after !== undefined
    ? row.metadata.changes
    : row.metadata;
const day = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Toronto',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date());
const from = ref(day.slice(0, 8) + '01'),
  to = ref(day),
  actor = ref(''),
  objectId = ref(''),
  action = ref(''),
  page = ref(1),
  data = ref<any>(null),
  busy = ref(false),
  error = ref(''),
  selected = ref<any>(null);
// The chosen action stays selectable even when the new period has none of it.
const actionOptions = computed(() =>
  [...new Set<string>([...(data.value?.actions || []), ...(action.value ? [action.value] : [])])]
    .map((code) => ({ code, label: actionLabel(code) }))
    .sort((a, b) => a.label.localeCompare(b.label, 'fr')),
);
let version = 0;
const date = (s: string) =>
  new Intl.DateTimeFormat('fr-CA', {
    dateStyle: 'medium',
    timeStyle: 'medium',
    timeZone: 'America/Toronto',
  }).format(new Date(s));
function parameters() {
  const q = new URLSearchParams({ from: from.value, to: to.value, page: String(page.value) });
  if (actor.value) q.set('actor_id', actor.value);
  if (objectId.value) q.set('object_id', objectId.value);
  if (action.value) q.set('action', action.value);
  return q;
}
async function load(reset = false) {
  if (reset) page.value = 1;
  const current = ++version;
  busy.value = true;
  error.value = '';
  selected.value = null;
  try {
    const result = await props.request('admin-journal/?' + parameters());
    if (current === version) data.value = result;
    const resolved = await actorNames(
      props.portal,
      props.workspace,
      result.results.map((row: any) => row.actor_id),
    );
    if (current === version) names.value = resolved;
  } catch (e: any) {
    if (current === version) {
      data.value = null;
      error.value = e.message || 'Journal indisponible.';
    }
  } finally {
    if (current === version) busy.value = false;
  }
}
function turn(delta: number) {
  page.value += delta;
  load();
}
onMounted(() => load());
onBeforeUnmount(() => version++);
</script>
<template>
  <div class="admin-journal">
    <header class="page-tete">
      <h1>Journal d’activité</h1>
      <button class="lien" :disabled="busy" @click="load()">
        <RefreshCw :size="16" />Actualiser
      </button>
    </header>
    <p>Qui a fait quoi, quand et sur quel dossier. Heure du Québec.</p>
    <form class="criteres" @submit.prevent="load(true)">
      <label>Du<input v-model="from" type="date" required :disabled="busy" /></label
      ><label>Au<input v-model="to" type="date" required :disabled="busy" /></label>
      <label
        >Compte auteur<input
          v-model="actor"
          type="number"
          min="1"
          placeholder="Identifiant du compte"
          :disabled="busy"
      /></label>
      <label
        >Référence du dossier<input
          v-model="objectId"
          maxlength="100"
          placeholder="Identifiant de l’objet"
          :disabled="busy"
      /></label>
      <label
        >Type d’action<select v-model="action" :disabled="busy">
          <option value="">Toutes les actions</option>
          <option v-for="item in actionOptions" :key="item.code" :value="item.code">
            {{ item.label }}
          </option>
        </select></label
      >
      <button class="primary" :disabled="busy"><Search :size="16" />Rechercher</button>
    </form>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <section v-if="data">
      <h2>{{ data.count }} événement(s)</h2>
      <div class="lignes">
        <table>
          <thead>
            <tr>
              <th>Auteur</th>
              <th>Action</th>
              <th>Date au Québec</th>
              <th>Référence</th>
              <th>Détails</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in data.results" :key="row.id">
              <td>
                <strong>{{ actorLabel(row) }}</strong>
              </td>
              <td data-label="Action">{{ actionLabel(row.action) }}</td>
              <td data-label="Date">{{ date(row.created_at) }}</td>
              <td data-label="Référence">{{ row.object_id || '—' }}</td>
              <td><button class="secondary" @click="selected = row">Consulter</button></td>
            </tr>
            <tr v-if="!data.results.length">
              <td colspan="5">Aucun événement sur ces critères.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <footer class="carnet-pages">
        <span>Page {{ page }}</span
        ><button class="secondary" :disabled="busy || page === 1" @click="turn(-1)">
          Précédent</button
        ><button class="secondary" :disabled="busy || page * 25 >= data.count" @click="turn(1)">
          Suivant
        </button>
      </footer>
    </section>
    <SidePanel
      :open="!!selected"
      title="Détail de l’événement"
      :eyebrow="'JOURNAL · ' + workspace.toUpperCase()"
      @request-close="selected = null"
    >
      <template v-if="selected"
        ><section class="iso-panel">
          <h3>{{ actionLabel(selected.action) }}</h3>
          <p>{{ actorLabel(selected) }} · {{ date(selected.created_at) }}</p>
          <p>Référence : {{ selected.object_id || '—' }} · Code : {{ selected.action }}</p>
        </section>
        <section
          v-if="changes(selected).before !== undefined || changes(selected).after !== undefined"
          class="journal-comparison"
        >
          <article>
            <h3>Avant</h3>
            <pre>{{ JSON.stringify(changes(selected).before ?? null, null, 2) }}</pre>
          </article>
          <article>
            <h3>Après</h3>
            <pre>{{ JSON.stringify(changes(selected).after ?? null, null, 2) }}</pre>
          </article>
        </section>
        <h3>Informations enregistrées</h3>
        <pre>{{ JSON.stringify(selected.metadata, null, 2) }}</pre>
        <p class="muted">
          Les secrets sont masqués. Certains événements historiques n’ont pas enregistré d’auteur ou
          d’état avant/après ; aucune information n’est reconstituée.
        </p></template
      >
    </SidePanel>
  </div>
</template>
