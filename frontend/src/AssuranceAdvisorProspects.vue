<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import CarnetFiches from './CarnetFiches.vue';
import { wideScreen, type Ligne } from './agenda-jour';
import AssuranceAdvisorAppointment from './AssuranceAdvisorAppointment.vue';
import { loadQuotas, type AdvisorQuota } from './advisor-quota';
const props = defineProps<{
  request: (path: string, body?: any, method?: string) => Promise<any>;
  portal: (path: string, body?: any) => Promise<any>;
  username: string;
}>();
const rows = ref<any[]>([]),
  totals = ref({ assigned: 0, attended: 0, absent: 0 });
const quota = ref<AdvisorQuota | null>(null),
  quotaError = ref('');
const page = ref(1),
  count = ref(0),
  search = ref(''),
  busy = ref(false),
  error = ref('');
const selected = ref<number | null>(null),
  appointment = ref<number | null>(null);
const detail = ref<InstanceType<typeof AssuranceAdvisorAppointment> | null>(null);
const lines = computed<Ligne[]>(() =>
  rows.value.map((row) => ({
    id: row.id,
    name: row.name,
    detail: row.appointment_id
      ? `${row.phone} · ${row.attended} rendez-vous tenu(s)`
      : `${row.phone} · Aucun rendez-vous attribué`,
  })),
);
async function load() {
  busy.value = true;
  error.value = '';
  quotaError.value = '';
  try {
    const data = await props.request(
      `advisor-prospects/?page=${page.value}&search=${encodeURIComponent(search.value)}`,
    );
    rows.value = data.results;
    count.value = data.count;
    totals.value = data.totals;
    if (selected.value === null && rows.value.length && wideScreen()) open(rows.value[0].id);
    try {
      const quotas = await loadQuotas(props.portal, props.request);
      quota.value = [...quotas.values()].find((row) => row.name === props.username) || null;
    } catch (e: any) {
      quota.value = null;
      quotaError.value = e.message;
    }
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
function open(id: number) {
  selected.value = id;
  appointment.value = rows.value.find((row) => row.id === id)?.appointment_id ?? null;
}
const leave = async () => !detail.value || (await detail.value.close());
async function choose(id: number) {
  if (id !== selected.value && (await leave())) open(id);
}
async function back() {
  if (await leave()) selected.value = null;
}
async function openPrevious(id: number) {
  if (await leave()) appointment.value = id;
}
function searchRows() {
  page.value = 1;
  void load();
}
function move(offset: number) {
  page.value += offset;
  void load();
}
onMounted(load);
</script>
<template>
  <CarnetFiches
    :rows="lines"
    :selected="selected"
    back="Tous les prospects"
    @select="choose"
    @back="back"
  >
    <template #head>
      <h1>Mes prospects</h1>
      <p v-if="error" role="alert">{{ error }}</p>
      <div v-if="quota?.remaining != null" class="carnet-objectif">
        <strong>{{ quota.remaining }}</strong>
        <p>
          <b>prospects à rencontrer</b> sur votre objectif de {{ quota.quota }}. Seuls les
          rendez-vous tenus comptent.
        </p>
      </div>
      <p v-else-if="quotaError" role="status">
        Votre objectif n’est pas disponible pour le moment.
      </p>
      <p class="carnet-reste">
        {{ totals.assigned }} attribués, {{ totals.attended }} rendez-vous tenus,
        {{ totals.absent }} absences.
      </p>
      <form class="carnet-recherche" @submit.prevent="searchRows">
        <input
          v-model="search"
          aria-label="Rechercher mes prospects"
          placeholder="Nom, téléphone ou courriel"
        /><button class="secondary" :disabled="busy">Chercher</button>
      </form>
      <p v-if="!rows.length && !busy && !error">
        {{
          search
            ? 'Aucun prospect ne correspond à cette recherche.'
            : 'Aucun prospect ne vous est encore attribué.'
        }}
      </p>
    </template>
    <template #foot>
      <div v-if="count > 25" class="carnet-pages">
        <button class="secondary" :disabled="busy || page === 1" @click="move(-1)">Précédent</button
        ><span>{{ count }} prospects · page {{ page }}</span
        ><button class="secondary" :disabled="busy || page * 25 >= count" @click="move(1)">
          Suivant
        </button>
      </div>
      <nav class="carnet-liens">
        <button :disabled="busy" @click="load">Actualiser</button>
      </nav>
    </template>
    <AssuranceAdvisorAppointment
      v-if="appointment !== null"
      ref="detail"
      :key="appointment"
      :appointment-id="appointment"
      :request="request"
      @open="openPrevious"
      @updated="load"
    />
    <p v-else>Aucun rendez-vous attribué avec ce prospect.</p>
  </CarnetFiches>
</template>
