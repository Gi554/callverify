<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue';
const props = defineProps<{ request: (path: string, body?: any) => Promise<any> }>();
const emit = defineEmits<{ open: [id: number] }>();
const rows = ref<any[]>([]),
  error = ref(''),
  busy = ref(false);
let timer: ReturnType<typeof setInterval> | undefined;
async function load() {
  if (busy.value) return;
  busy.value = true;
  try {
    rows.value = (await props.request('appointment-notifications/?unread=true')).results;
    error.value = '';
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
async function open(row: any) {
  emit('open', row.appointment_id);
  try {
    await props.request(`appointment-notifications/${row.id}/read/`, {});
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
    aria-label="Notifications de rendez-vous"
  >
    <h3>Notifications de rendez-vous</h3>
    <p v-if="error" role="alert">{{ error }}</p>
    <button
      v-for="row in rows.filter((row) => !row.read_at)"
      :key="row.id"
      class="secondary"
      @click="open(row)"
    >
      <span>
        <strong>{{ row.label }} · {{ row.contact_name }}</strong>
        {{
          new Date(row.starts_at).toLocaleString('fr-CA', {
            timeZone: 'America/Toronto',
            dateStyle: 'long',
            timeStyle: 'short',
          })
        }}
      </span>
      <span class="appointment-alerts-voir">Consulter</span>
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
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  height: auto;
  margin: 8px 0;
  padding: 12px 16px;
  text-align: left;
  white-space: normal;
}
.appointment-alerts button strong {
  display: block;
  overflow-wrap: anywhere;
}
.appointment-alerts button > span:first-child {
  flex: 1;
}
.appointment-alerts-voir {
  flex: none;
  text-decoration: underline;
}
</style>
