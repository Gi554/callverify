<script setup lang="ts">
// Advisor home: today's meetings first, then the results still expected.
import { computed, onMounted, ref, watch } from 'vue';
import CarnetFiches from './CarnetFiches.vue';
import AssuranceAdvisorAppointment from './AssuranceAdvisorAppointment.vue';
import AssuranceAppointmentNotifications from './AssuranceAppointmentNotifications.vue';
import CrmAppointmentsCalendar from './CrmAppointmentsCalendar.vue';
import { jourOuHeure, loadAgenda, wideScreen, type Ligne } from './agenda-jour';
import { loadQuotas, type AdvisorQuota } from './advisor-quota';
const props = defineProps<{
  appointmentId?: number | null;
  username: string;
  request: (path: string, body?: any, method?: string) => Promise<any>;
  portal: (path: string, body?: any) => Promise<any>;
}>();
const zone = 'America/Toronto';
const agenda = ref<Awaited<ReturnType<typeof loadAgenda>> | null>(null),
  selected = ref<number | null>(props.appointmentId ?? null),
  detail = ref<InstanceType<typeof AssuranceAdvisorAppointment> | null>(null),
  quota = ref<AdvisorQuota | null>(null),
  calendar = ref(false),
  loading = ref(false),
  error = ref('');
const title = computed(() => {
  if (!agenda.value) return 'Mes rendez-vous';
  const count = agenda.value.today;
  return count ? `${count} rendez-vous aujourd’hui` : 'Aucun rendez-vous aujourd’hui';
});
const lines = computed<Ligne[]>(() =>
  (agenda.value?.rows || []).map((row) => {
    const due = agenda.value!.due.has(row.id);
    return {
      id: row.id,
      time: jourOuHeure(row.starts_at, zone),
      name: row.contact?.name || 'Prospect sans nom',
      detail: due
        ? 'Résultat à compléter'
        : row.meeting_type
          ? row.meeting_type === 'video'
            ? 'Vidéoconférence'
            : 'Appel téléphonique'
          : row.contact?.phone,
      alert: due,
      first: row.id === agenda.value!.nextId,
    };
  }),
);
async function load() {
  if (loading.value) return;
  loading.value = true;
  error.value = '';
  const [rows, quotas] = await Promise.allSettled([
    loadAgenda(props.request, 'appointments', zone),
    loadQuotas(props.portal, props.request),
  ]);
  if (rows.status === 'fulfilled') {
    agenda.value = rows.value;
    if (selected.value === null && wideScreen())
      selected.value = rows.value.nextId ?? rows.value.rows[0]?.id ?? null;
  } else error.value = rows.reason?.message || 'Les rendez-vous ne sont pas disponibles.';
  quota.value =
    quotas.status === 'fulfilled'
      ? [...quotas.value.values()].find((row) => row.name === props.username) || null
      : null;
  loading.value = false;
}
const leave = async () => !detail.value || (await detail.value.close());
async function choose(id: number) {
  if (id !== selected.value && (await leave())) selected.value = id;
}
async function back() {
  if (await leave()) selected.value = null;
}
async function showCalendar() {
  if (!(await leave())) return;
  selected.value = null;
  calendar.value = true;
}
function hideCalendar() {
  calendar.value = false;
  void load();
}
watch(
  () => props.appointmentId,
  async (id) => {
    if (!id || !(await leave())) return;
    calendar.value = false;
    selected.value = id;
  },
);
onMounted(load);
</script>
<template>
  <section v-if="calendar">
    <button class="secondary retour-jour" @click="hideCalendar">Revenir à mes rendez-vous</button>
    <CrmAppointmentsCalendar
      workspace="assurance"
      role="advisor"
      :username="username"
      :request="request"
      :portal="portal"
    />
  </section>
  <CarnetFiches
    v-else
    :rows="lines"
    :selected="selected"
    back="Tous les rendez-vous"
    @select="choose"
    @back="back"
  >
    <template #head>
      <h1>{{ title }}</h1>
      <p v-if="quota?.remaining != null" class="carnet-reste">
        {{ quota.remaining }} prospect(s) à rencontrer sur votre objectif de {{ quota.quota }}.
      </p>
      <AssuranceAppointmentNotifications :request="request" @open="choose" />
      <p v-if="error" role="alert">{{ error }}</p>
      <p v-else-if="loading && !agenda" role="status">Chargement de vos rendez-vous…</p>
      <p v-else-if="agenda && !lines.length">
        Les rendez-vous pris par vos setters apparaîtront ici.
      </p>
    </template>
    <template #foot>
      <nav class="carnet-liens">
        <button @click="showCalendar">Calendrier, agenda et export</button
        ><button :disabled="loading" @click="load">Actualiser</button>
      </nav>
    </template>
    <AssuranceAdvisorAppointment
      v-if="selected !== null"
      ref="detail"
      :key="selected"
      :appointment-id="selected"
      :request="request"
      @open="choose"
      @updated="load"
    />
  </CarnetFiches>
</template>
