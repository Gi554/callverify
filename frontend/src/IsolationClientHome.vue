<script setup lang="ts">
// Representative home: today's visits first, then the results still expected.
import { computed, onMounted, ref } from 'vue';
import { RefreshCw } from 'lucide-vue-next';
import CarnetFiches from './CarnetFiches.vue';
import IsolationVisits from './IsolationVisits.vue';
import { jourOuHeure, loadAgenda, wideScreen, type Ligne } from './agenda-jour';
import { visitName, visitStatus } from './isolation-visit-display';
const props = defineProps<{
  summary: any;
  username: string;
  request: (path: string, body?: any, method?: string) => Promise<any>;
  portal: (path: string, body?: any) => Promise<any>;
}>();
const emit = defineEmits<{ navigate: [id: string]; refresh: [] }>();
const zone = 'America/Toronto';
const agenda = ref<Awaited<ReturnType<typeof loadAgenda>> | null>(null),
  selected = ref<number | null>(null),
  detail = ref<InstanceType<typeof IsolationVisits> | null>(null),
  loading = ref(false),
  error = ref(''),
  personalCount = ref<number | null>(null);
const title = computed(() => {
  if (!agenda.value) return 'Mes visites';
  const count = agenda.value.today;
  return count ? `${count} visite${count > 1 ? 's' : ''} aujourd’hui` : 'Aucune visite aujourd’hui';
});
const lines = computed<Ligne[]>(() =>
  (agenda.value?.rows || []).map((row) => {
    const due = agenda.value!.due.has(row.id),
      fields = row.c2_snapshot?.fields;
    return {
      id: row.id,
      time: jourOuHeure(row.starts_at, zone),
      name: visitName(row),
      detail: due
        ? 'Résultat à compléter'
        : row.result
          ? visitStatus(row)
          : [fields?.address, fields?.city].filter(Boolean).join(', ') || row.prospect?.phone,
      alert: due,
      first: row.id === agenda.value!.nextId,
    };
  }),
);
async function load() {
  if (loading.value) return;
  loading.value = true;
  error.value = '';
  const [visits, personal] = await Promise.allSettled([
    loadAgenda(props.request, 'visits', zone),
    props.request('client-follow-ups/?page=1'),
  ]);
  if (visits.status === 'fulfilled') {
    agenda.value = visits.value;
    if (selected.value === null && wideScreen())
      selected.value = visits.value.nextId ?? visits.value.rows[0]?.id ?? null;
  } else error.value = visits.reason?.message || 'Les rendez-vous ne sont pas disponibles.';
  personalCount.value = personal.status === 'fulfilled' ? personal.value.count : null;
  loading.value = false;
}
// The record protects unsaved work: it only closes when nothing is lost.
async function leave() {
  await detail.value?.close();
  return !detail.value || selected.value === null;
}
async function choose(id: number) {
  if (id !== selected.value && (await leave())) selected.value = id;
}
async function back() {
  if (await leave()) selected.value = null;
}
function changed() {
  emit('refresh');
  void load();
}
onMounted(load);
</script>
<template>
  <CarnetFiches
    :rows="lines"
    :selected="selected"
    back="Toutes les visites"
    @select="choose"
    @back="back"
  >
    <template #head>
      <h1>{{ title }}</h1>
      <p v-if="error" role="alert">{{ error }}</p>
      <p v-else-if="loading && !agenda" role="status">Chargement de vos rendez-vous…</p>
      <p v-else-if="agenda && !lines.length">
        Les rendez-vous transmis par vos setters apparaîtront ici.
      </p>
    </template>
    <template #foot>
      <nav class="carnet-liens" aria-label="Autres rubriques">
        <button @click="emit('navigate', 'visit-history')">Visites passées</button
        ><button @click="emit('navigate', 'personal-followups')">
          Mes relances{{ personalCount === null ? '' : ` (${personalCount})` }}</button
        ><button v-if="summary.missing_updates" @click="emit('navigate', 'missing-updates')">
          Résultats en retard ({{ summary.missing_updates }})</button
        ><button @click="emit('navigate', 'isolation-agenda')">Mon agenda</button
        ><button :disabled="loading" @click="changed"><RefreshCw :size="15" />Actualiser</button>
      </nav>
    </template>
    <IsolationVisits
      v-if="selected !== null"
      ref="detail"
      :key="selected"
      :visit-id="selected"
      role="client"
      :portal="portal"
      :request="request"
      @close="selected = null"
      @changed="changed"
    />
  </CarnetFiches>
</template>
