<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import CarnetFiches from './CarnetFiches.vue';
import IsolationStatistics from './IsolationStatistics.vue';
import IsolationVisits from './IsolationVisits.vue';
import { dateComplete, wideScreen, type Ligne } from './agenda-jour';
import { visitStatus } from './isolation-visit-display';
const props = defineProps<{
  portal: (path: string, body?: any) => Promise<any>;
  request: (path: string, body?: any, method?: string) => Promise<any>;
}>();
const rows = ref<any[]>([]),
  page = ref(1),
  count = ref(0),
  search = ref(''),
  busy = ref(false),
  error = ref(''),
  showStatistics = ref(false);
const selected = ref<number | null>(null),
  visits = ref<any[]>([]),
  visit = ref<number | null>(null),
  visitsBusy = ref(false),
  visitsError = ref(''),
  detail = ref<InstanceType<typeof IsolationVisits> | null>(null);
const lines = computed<Ligne[]>(() =>
  rows.value.map((row) => ({
    id: row.id,
    name: row.name || 'Prospect sans nom',
    detail: [row.raw_phone, row.reference].filter(Boolean).join(' · '),
  })),
);
let version = 0;
async function load() {
  busy.value = true;
  error.value = '';
  try {
    const data = await props.request(
      `client-prospects/?page=${page.value}&search=${encodeURIComponent(search.value)}`,
    );
    rows.value = data.results;
    count.value = data.count;
    if (selected.value === null && rows.value.length && wideScreen()) await open(rows.value[0].id);
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
async function loadVisits(id: number) {
  const own = ++version;
  visitsBusy.value = true;
  visitsError.value = '';
  try {
    const data = await props.request(`visits/?prospect_id=${id}`);
    if (own !== version) return;
    visits.value = [...data.results].reverse();
    if (visit.value === null) visit.value = visits.value[0]?.id ?? null;
  } catch (e: any) {
    if (own === version) visitsError.value = e.message;
  } finally {
    if (own === version) visitsBusy.value = false;
  }
}
async function open(id: number) {
  selected.value = id;
  visits.value = [];
  visit.value = null;
  await loadVisits(id);
}
async function leave() {
  await detail.value?.close();
  return !detail.value || visit.value === null;
}
async function choose(id: number) {
  if (id !== selected.value && (await leave())) void open(id);
}
async function chooseVisit(id: number) {
  if (id !== visit.value && (await leave())) visit.value = id;
}
async function back() {
  if (!(await leave())) return;
  version++;
  selected.value = null;
}
function find() {
  page.value = 1;
  void load();
}
function turn(step: number) {
  page.value += step;
  void load();
}
onMounted(load);
</script>
<template>
  <CarnetFiches
    :rows="lines"
    :selected="selected"
    back="Tous les clients"
    @select="choose"
    @back="back"
  >
    <template #head>
      <h1>Mes clients</h1>
      <form class="carnet-recherche" @submit.prevent="find">
        <input
          v-model="search"
          aria-label="Rechercher un dossier par nom"
          placeholder="Nom du client"
        /><button class="secondary" :disabled="busy">Chercher</button>
      </form>
      <p v-if="error" role="alert">{{ error }}</p>
      <p v-else-if="!rows.length" role="status">
        {{
          busy
            ? 'Chargement des dossiers…'
            : search
              ? 'Aucun client ne porte ce nom.'
              : 'Les clients qui vous sont confiés apparaîtront ici.'
        }}
      </p>
    </template>
    <template #foot>
      <div v-if="count > 25" class="carnet-pages">
        <button class="secondary" :disabled="busy || page === 1" @click="turn(-1)">Précédent</button
        ><span>{{ count }} clients · page {{ page }}</span
        ><button class="secondary" :disabled="busy || page * 25 >= count" @click="turn(1)">
          Suivant
        </button>
      </div>
      <nav class="carnet-liens">
        <button :aria-expanded="showStatistics" @click="showStatistics = !showStatistics">
          {{ showStatistics ? 'Fermer mes chiffres' : 'Mes chiffres' }}
        </button>
      </nav>
      <IsolationStatistics v-if="showStatistics" role="client" :request="request" />
    </template>
    <p v-if="visitsError" role="alert">{{ visitsError }}</p>
    <p v-else-if="visitsBusy && !visits.length" role="status">Chargement de la fiche…</p>
    <IsolationVisits
      v-if="visit !== null"
      ref="detail"
      :key="visit"
      :visit-id="visit"
      role="client"
      :portal="portal"
      :request="request"
      @close="visit = null"
      @changed="loadVisits(selected!)"
    />
    <section v-if="visits.length > 1" class="fiche-bloc">
      <h3>Son histoire</h3>
      <ul class="fiche-histoire">
        <li v-for="row in visits" :key="row.id">
          <button
            :aria-current="row.id === visit ? 'true' : undefined"
            @click="chooseVisit(row.id)"
          >
            <b>{{ dateComplete(row.starts_at, 'America/Toronto') }}</b
            ><span>{{ visitStatus(row) }}</span>
          </button>
        </li>
      </ul>
    </section>
  </CarnetFiches>
</template>
