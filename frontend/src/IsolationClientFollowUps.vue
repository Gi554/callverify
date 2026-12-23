<script setup lang="ts">
import { inject, computed, ref, onMounted } from 'vue';
import CarnetFiches from './CarnetFiches.vue';
import FicheTete from './FicheTete.vue';
import { dateComplete, jourOuHeure, type Ligne } from './agenda-jour';
import IsolationVisits from './IsolationVisits.vue';
import { bookingInterval } from './booking-time';
import type { Confirmer } from './confirmation';
const confirmer = inject<Confirmer>('confirmer', async (message) => window.confirm(message));
const props = defineProps<{
  role: string;
  request: (path: string, body?: any) => Promise<any>;
  portal: (path: string, body?: any) => Promise<any>;
}>();
const rows = ref<any[]>([]),
  count = ref(0),
  page = ref(1),
  busy = ref(false),
  error = ref('');
const bookingNotice = ref('');
const selected = ref<any>(null),
  due = ref(''),
  note = ref(''),
  dirty = ref(false),
  visitBusy = ref(false);
const visits = ref<InstanceType<typeof IsolationVisits> | null>(null);
const historyRows = ref<any[]>([]),
  historyPage = ref(1),
  historyCount = ref(0),
  historyBusy = ref(false);
async function loadHistory() {
  if (!selected.value || historyBusy.value) return;
  const id = selected.value.id;
  historyBusy.value = true;
  try {
    const data = await props.request(`client-follow-ups/${id}/history/?page=${historyPage.value}`);
    if (selected.value?.id === id) {
      historyRows.value = data.results;
      historyCount.value = data.count;
    }
  } catch (e: any) {
    error.value = e.message;
  } finally {
    historyBusy.value = false;
  }
}
function date(value: string) {
  return new Intl.DateTimeFormat('fr-CA', {
    timeZone: 'America/Toronto',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}
function local(value: string) {
  if (!value) return '';
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Toronto',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(new Date(value))
      .map((part) => [part.type, part.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
async function load() {
  if (busy.value) return;
  busy.value = true;
  error.value = '';
  try {
    const data = await props.request(`client-follow-ups/?page=${page.value}`);
    rows.value = data.results;
    count.value = data.count;
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
function open(row: any) {
  selected.value = row;
  due.value = local(row.due_at);
  note.value = row.note;
  dirty.value = false;
  historyRows.value = [];
  historyPage.value = 1;
  historyCount.value = 0;
  loadHistory();
}
async function close() {
  if (busy.value || visitBusy.value) return;
  if (
    dirty.value &&
    !(await confirmer(
      'Quitter sans enregistrer la date et la note de relance ?',
      'Quitter sans enregistrer',
      'Continuer la saisie',
    ))
  )
    return;
  visits.value?.close();
}
const zone = 'America/Toronto';
const late = (row: any) => !!row.due_at && Date.parse(row.due_at) <= Date.now();
const lines = computed<Ligne[]>(() => {
  const first = rows.value.find(late)?.id;
  return rows.value.map((row) => ({
    id: row.id,
    time: row.due_at ? jourOuHeure(row.due_at, zone) : undefined,
    name: row.name,
    detail: late(row) ? 'À recontacter' : row.due_at ? row.reason : 'Date à choisir',
    alert: late(row),
    first: row.id === first,
  }));
});
// Another record only opens once the current one agrees to close.
let next: any = null;
function choose(id: number) {
  if (id === selected.value?.id) return;
  const row = rows.value.find((entry) => entry.id === id);
  if (!selected.value) return open(row);
  next = row;
  close();
  next = null;
}
function closed() {
  if (next) open(next);
  else {
    selected.value = null;
    dirty.value = false;
  }
}
async function save() {
  if (busy.value || visitBusy.value) return;
  busy.value = true;
  error.value = '';
  try {
    selected.value = await props.request(`client-follow-ups/${selected.value.id}/update_plan/`, {
      revision: selected.value.revision,
      note: note.value,
      due_at: due.value
        ? due.value === local(selected.value.due_at)
          ? selected.value.due_at
          : bookingInterval(due.value, 'America/Toronto', 30).starts_at
        : null,
    });
    dirty.value = false;
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
  if (!dirty.value) await load();
  if (!dirty.value) await loadHistory();
}
async function changed() {
  if (selected.value) {
    try {
      const current = await props.request(`client-follow-ups/${selected.value.id}/`);
      if (current.programmed_visit_id) {
        bookingNotice.value =
          'Nouvelle visite enregistrée dans Orvia. Consultez « Rendez-vous à venir » pour vérifier sa publication dans Google.';
      }
      if (current.closed_at) {
        selected.value = null;
        dirty.value = false;
      }
    } catch (e: any) {
      error.value = e.message;
    }
  }
  await load();
}
onMounted(load);
</script>
<template>
  <CarnetFiches
    :rows="lines"
    :selected="selected?.id ?? null"
    back="Toutes les relances"
    hint="Choisissez une personne pour préparer votre appel."
    @select="choose"
    @back="close"
  >
    <template #head>
      <h1>{{ role === 'client' ? 'Mes relances' : 'Relances du client' }}</h1>
      <p v-if="error && !selected" role="alert">{{ error }}</p>
      <p v-if="bookingNotice" role="status">{{ bookingNotice }}</p>
      <p v-if="rows.length">
        {{ count }} personne(s) à recontacter vous-même. Le setter garde ses propres rappels.
      </p>
      <p v-else role="status">
        {{ busy ? 'Chargement des relances…' : 'Personne à recontacter pour le moment.' }}
      </p>
    </template>
    <template #foot>
      <div v-if="count > 25" class="carnet-pages">
        <button
          class="secondary"
          :disabled="busy || page === 1"
          @click="
            page--;
            load();
          "
        >
          Précédent</button
        ><span>Page {{ page }}</span
        ><button
          class="secondary"
          :disabled="busy || page * 25 >= count"
          @click="
            page++;
            load();
          "
        >
          Suivant
        </button>
      </div>
      <nav class="carnet-liens"><button :disabled="busy" @click="load">Actualiser</button></nav>
    </template>
    <template v-if="selected">
      <FicheTete
        :when="selected.due_at ? dateComplete(selected.due_at, zone) : 'Date à choisir'"
        :name="selected.name"
        :phone="selected.phone"
      >
        <p>
          {{ selected.reason
          }}{{ role === 'administrator' ? ` · Client : ${selected.client.name}` : '' }}
        </p>
      </FicheTete>
      <p v-if="error" role="alert">{{ error }}</p>
      <section class="fiche-bloc">
        <h3>{{ role === 'client' ? 'Quand le rappeler ?' : 'Note de relance' }}</h3>
        <form
          class="iso-form"
          v-if="role === 'client'"
          @submit.prevent="save"
          @input="dirty = true"
        >
          <fieldset :disabled="busy || visitBusy">
            <label
              >Date et heure de rappel · Québec<input v-model="due" type="datetime-local"
            /></label>
            <label>Note de relance<textarea v-model="note" maxlength="3000"></textarea></label>
            <button class="primary">Enregistrer la relance</button>
          </fieldset>
        </form>
        <p v-else>{{ selected.note || 'Aucune note.' }}</p>
      </section>
      <details class="replie">
        <summary>Historique des dates et notes de relance</summary>
        <article v-for="entry in historyRows" :key="entry.id">
          <small>{{ date(entry.created_at) }} · Québec</small>
          <p>Rappel : {{ entry.due_at ? date(entry.due_at) : 'Date non définie' }}</p>
          <p style="white-space: pre-wrap">{{ entry.note || 'Aucune note.' }}</p>
        </article>
        <p v-if="!historyRows.length">
          {{ historyBusy ? 'Chargement…' : 'Aucune modification de relance enregistrée.' }}
        </p>
        <button
          class="secondary"
          :disabled="historyBusy || historyPage === 1"
          @click="
            historyPage--;
            loadHistory();
          "
        >
          Précédent
        </button>
        <button
          class="secondary"
          :disabled="historyBusy || historyPage * 25 >= historyCount"
          @click="
            historyPage++;
            loadHistory();
          "
        >
          Suivant
        </button>
      </details>
      <IsolationVisits
        ref="visits"
        :key="selected.id"
        :role="role"
        :prospect-id="selected.prospect_id"
        :client-followup-id="role === 'client' ? selected.id : undefined"
        :portal="portal"
        :request="request"
        @busy="visitBusy = $event"
        @close="closed"
        @changed="changed"
      />
    </template>
  </CarnetFiches>
</template>
