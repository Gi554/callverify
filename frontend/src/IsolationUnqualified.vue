<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import CarnetFiches from './CarnetFiches.vue';
import FicheTete from './FicheTete.vue';
import type { Ligne } from './agenda-jour';
import IsolationC2Snapshot from './IsolationC2Snapshot.vue';
import IsolationVisits from './IsolationVisits.vue';
const props = defineProps<{
  request: (path: string, body?: any) => Promise<any>;
  portal: (path: string, body?: any) => Promise<any>;
  role: string;
}>();
const requalifying = ref(false),
  bookingBusy = ref(false),
  booking = ref<any>(null);
function closeDetail() {
  if (busy.value || bookingBusy.value) return;
  if (requalifying.value) booking.value?.close();
  else selected.value = null;
}
async function programmed() {
  requalifying.value = false;
  selected.value = null;
  await run(load);
}
const rows = ref<any[]>([]),
  count = ref(0),
  page = ref(1),
  busy = ref(false),
  error = ref('');
const city = ref(''),
  postal = ref(''),
  reason = ref(''),
  sort = ref('-date');
const selected = ref<any>(null),
  history = ref<any[]>([]),
  historyCount = ref(0),
  historyPage = ref(1);
const callbacks = ref<any[]>([]),
  callbackCount = ref(0),
  callbackPage = ref(1);
const reasons: Record<string, string> = {
  out_of_area: 'Hors zone d’intervention',
  city_not_served: 'Ville non desservie actuellement',
  distance: 'Distance trop importante',
  other: 'Autre',
};
const labels: Record<string, string> = {
  note: 'Note',
  qualification: 'Qualification',
  call_result: 'Résultat d’appel',
  callback_created: 'Rappel créé',
  callback_updated: 'Rappel modifié',
  callback_closed: 'Rappel terminé',
  unqualified: 'Rendez-vous non qualifié',
  visit_programmed: 'Visite programmée par le client',
};
const results: Record<string, string> = {
  appointment_booked: 'Rendez-vous pris',
  voicemail: 'Répondeur',
  invalid_number: 'Numéro non attribué',
  disconnected: 'Appel coupé',
  not_interested: 'Pas intéressé',
  non_eligible: 'Non éligible',
  callback: 'Rappel demandé',
  other: 'Autre résultat',
  unreachable: 'Injoignable',
};
const when = (value: string) =>
  new Intl.DateTimeFormat('fr-CA', {
    timeZone: 'America/Toronto',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
async function run(action: () => Promise<void>) {
  if (busy.value) return;
  busy.value = true;
  error.value = '';
  try {
    await action();
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
async function load() {
  const query = new URLSearchParams({
    page: String(page.value),
    city: city.value,
    postal_code: postal.value,
    reason: reason.value,
    sort: sort.value,
  });
  const data = await props.request(`isolation-unqualified/?${query}`);
  rows.value = data.results;
  count.value = data.count;
}
async function loadHistory() {
  const data = await props.request(
    `isolation-unqualified/${selected.value.id}/history/?page=${historyPage.value}`,
  );
  history.value = data.results;
  historyCount.value = data.count;
}
async function loadCallbacks() {
  const data = await props.request(
    `isolation-unqualified/${selected.value.id}/callbacks/?page=${callbackPage.value}`,
  );
  callbacks.value = data.results;
  callbackCount.value = data.count;
}
async function open(row: any) {
  requalifying.value = false;
  await run(async () => {
    selected.value = await props.request(`isolation-unqualified/${row.id}/`);
    historyPage.value = 1;
    callbackPage.value = 1;
    history.value = [];
    callbacks.value = [];
    await loadHistory();
    await loadCallbacks();
  });
}
const lines = computed<Ligne[]>(() =>
  rows.value.map((row) => ({
    id: row.id,
    name: row.name,
    detail: [row.reason_label, row.city].filter(Boolean).join(' · '),
  })),
);
const filters = computed(() => [city.value, postal.value, reason.value].filter(Boolean).length);
// A booking being prepared must agree to close before another record opens.
async function choose(id: number) {
  if (id === selected.value?.id || busy.value || bookingBusy.value) return;
  if (requalifying.value) await booking.value?.close();
  if (!requalifying.value) open(rows.value.find((row) => row.id === id));
}
onMounted(() => run(load));
</script>
<template>
  <CarnetFiches
    :rows="lines"
    :selected="selected?.id ?? null"
    back="Tous les dossiers"
    hint="Choisissez un dossier pour voir pourquoi il n’a pas été qualifié."
    @select="choose"
    @back="closeDetail"
  >
    <template #head>
      <h1>Non qualifiés</h1>
      <p v-if="error && !selected" role="alert">{{ error }}</p>
      <p v-if="rows.length">{{ count }} dossier(s) à reprendre au bon moment.</p>
      <p v-else role="status">
        {{ busy ? 'Chargement des dossiers…' : 'Aucun dossier avec ces critères.' }}
      </p>
      <details class="replie">
        <summary>Filtrer et trier{{ filters ? ` (${filters})` : '' }}</summary>
        <form
          class="criteres"
          @submit.prevent="
            run(async () => {
              page = 1;
              await load();
            })
          "
        >
          <label>Ville<input v-model="city" maxlength="150" /></label>
          <label>Code postal<input v-model="postal" maxlength="10" /></label>
          <label
            >Motif<select v-model="reason">
              <option value="">Tous les motifs</option>
              <option v-for="(label, key) in reasons" :key="key" :value="key">{{ label }}</option>
            </select></label
          >
          <label
            >Trier par<select v-model="sort">
              <option value="-date">Plus récents</option>
              <option value="date">Plus anciens</option>
              <option value="setter">Setter responsable</option>
            </select></label
          >
          <button class="primary" :disabled="busy">Rechercher</button>
        </form>
      </details>
    </template>
    <template #foot>
      <div v-if="count > 25" class="carnet-pages">
        <button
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
        ><span>Page {{ page }}</span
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
      </div>
      <nav class="carnet-liens">
        <button :disabled="busy" @click="run(load)">Actualiser</button>
      </nav>
    </template>
    <template v-if="selected">
      <FicheTete :when="selected.reason_label" :name="selected.name" :phone="selected.phone">
        <p>
          {{ [selected.city, selected.postal_code].filter(Boolean).join(', ') }}
        </p>
        <p>Enregistré par {{ selected.setter.name }}, le {{ when(selected.created_at) }}</p>
      </FicheTete>
      <p v-if="error" role="alert">{{ error }}</p>
      <p v-if="selected.note" class="note">{{ selected.note }}</p>
      <IsolationC2Snapshot :snapshot="selected.qualification" unqualified />
      <button
        v-if="role === 'client' && selected.active && !requalifying"
        class="primary"
        :disabled="busy"
        @click="requalifying = true"
      >
        Requalifier et programmer une visite
      </button>
      <IsolationVisits
        v-if="requalifying"
        ref="booking"
        :key="selected.id"
        :prospect-id="selected.prospect_id"
        :reactivation-id="selected.id"
        :role="role"
        :request="request"
        :portal="portal"
        @busy="bookingBusy = $event"
        @close="requalifying = false"
        @changed="programmed"
      />
      <section class="fiche-bloc">
        <h3>Son histoire</h3>
        <article class="histoire" v-for="entry in history" :key="entry.id">
          <small>{{ when(entry.created_at) }} · {{ labels[entry.kind] || entry.kind }}</small>
          <p v-if="entry.changes?.result">
            {{ results[entry.changes.result] || entry.changes.result }}
          </p>
          <p class="note">{{ entry.body }}</p>
        </article>
        <p v-if="!history.length">Aucune interaction enregistrée.</p>
        <div v-if="historyCount > 25" class="carnet-pages">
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
      </section>
      <section class="fiche-bloc">
        <h3>Rappels et suivis</h3>
        <article class="histoire" v-for="task in callbacks" :key="task.id">
          <p>{{ when(task.due_at) }} · {{ task.closed_at ? 'Terminé' : 'À effectuer' }}</p>
          <p class="note">{{ task.note }}</p>
          <p v-if="task.closed_at" class="note">{{ task.resolution }}</p>
        </article>
        <p v-if="!callbacks.length">Aucun suivi enregistré.</p>
        <div v-if="callbackCount > 25" class="carnet-pages">
          <button
            class="secondary"
            :disabled="busy || callbackPage === 1"
            @click="
              run(async () => {
                callbackPage--;
                await loadCallbacks();
              })
            "
          >
            Précédent</button
          ><span>Page {{ callbackPage }}</span
          ><button
            class="secondary"
            :disabled="busy || callbackPage * 25 >= callbackCount"
            @click="
              run(async () => {
                callbackPage++;
                await loadCallbacks();
              })
            "
          >
            Suivant
          </button>
        </div>
      </section>
    </template>
  </CarnetFiches>
</template>
