<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue';
const props = defineProps<{ request: (path: string, body?: any) => Promise<any> }>();
const emit = defineEmits<{ tasks: []; personal: []; open: [id: number] }>();
const rows = ref<any[]>([]),
  error = ref(''),
  busy = ref(false);
let timer: ReturnType<typeof setInterval> | undefined;
async function load() {
  if (busy.value) return;
  busy.value = true;
  try {
    rows.value = (await props.request('isolation-notices/?unread=true')).results;
    error.value = '';
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
async function open(row: any) {
  if (row.has_callback) emit('tasks');
  else if (row.kind === 'personal_followup') emit('personal');
  else if (
    ['booked', 'result_due', 'result_ready', 'held', 'closed', 'unqualified'].includes(row.kind)
  )
    emit('open', row.visit_id);
  try {
    await props.request(`isolation-notices/${row.id}/read/`, {});
    row.read_at = new Date().toISOString();
  } catch (e: any) {
    error.value = e.message;
  }
}
onMounted(() => {
  load();
  timer = setInterval(() => {
    if (!document.hidden) load();
  }, 60000);
});
onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});
</script>
<template>
  <section
    v-if="rows.some((row) => !row.read_at) || error"
    class="appointment-alerts"
    aria-label="Notifications de visites"
  >
    <h3>Notifications de visites</h3>
    <p v-if="error" role="alert">{{ error }}</p>
    <button
      v-for="row in rows.filter((row) => !row.read_at)"
      :key="row.id"
      class="secondary"
      @click="open(row)"
    >
      {{ row.label }}{{ row.absence_reason ? ' — ' + row.absence_reason : '' }} ·
      {{ row.prospect_name }} ·
      {{ new Date(row.starts_at).toLocaleString('fr-CA', { timeZone: 'America/Toronto' }) }} —
      {{
        row.has_callback
          ? 'Consulter mes rappels'
          : row.kind === 'personal_followup'
            ? 'Ouvrir mes relances'
            : ['booked', 'result_due', 'result_ready', 'held', 'closed', 'unqualified'].includes(
                  row.kind,
                )
              ? 'Ouvrir la visite'
              : 'Marquer comme lu'
      }}
    </button>
  </section>
</template>
<style scoped>
.appointment-alerts {
  padding: 16px;
  margin: 16px 0;
  border: 1px solid var(--trait);
  border-radius: 16px;
  background: var(--rose-pale);
}
.appointment-alerts button {
  display: block;
  margin: 8px 0;
}
</style>
