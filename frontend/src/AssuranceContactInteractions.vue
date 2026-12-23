<script setup lang="ts">
import { bookingInterval } from './booking-time';
import { ref, onMounted } from 'vue';
import { actorNames } from './actor-names';
const names = ref<Record<number, string>>({});
const props = defineProps<{
  contactId: number;
  portal?: (path: string) => Promise<any>;
  request: (path: string, body?: any, method?: string) => Promise<any>;
}>();
const rows = ref<any[]>([]),
  page = ref(1),
  count = ref(0),
  kind = ref(''),
  after = ref(''),
  before = ref(''),
  busy = ref(false),
  error = ref('');
const labels: Record<string, string> = {
  call_result: 'Résultat d’appel déclaré',
  task: 'Rappel ou suivi',
  note: 'Note ajoutée',
  document: 'Document ajouté',
  appointment: 'Rendez-vous enregistré',
  report: 'Compte rendu enregistré',
  incident: 'Signalement ajouté',
};
const states: Record<string, string> = {
  appointment_booked: 'Rendez-vous pris',
  voicemail: 'Répondeur',
  invalid_number: 'Numéro invalide déclaré',
  disconnected: 'Appel coupé',
  not_interested: 'Pas intéressé',
  callback: 'Rappel demandé',
  unreachable: 'Injoignable',
  open: 'Ouvert',
  closed: 'Clôturé',
  shared: 'Partagé avec le conseiller',
  internal: 'Interne',
  advisor: 'Personnel conseiller',
  scheduled: 'Planifié',
  cancelled: 'Annulé',
  performed: 'Rendez-vous fait',
  absent: 'Absent',
  not_performed: 'Non effectué — autre motif',
  reported: 'Signalé',
};
async function load(reset = false) {
  if (reset) page.value = 1;
  busy.value = true;
  error.value = '';
  rows.value = [];
  try {
    const query = new URLSearchParams({ page: String(page.value) });
    if (kind.value) query.set('type', kind.value);
    if (after.value)
      query.set('after', bookingInterval(after.value, 'America/Toronto', 30).starts_at);
    if (before.value)
      query.set('before', bookingInterval(before.value, 'America/Toronto', 30).starts_at);
    const data = await props.request(`contacts/${props.contactId}/interactions/?${query}`);
    rows.value = data.results;
    names.value = await actorNames(
      props.portal,
      'assurance',
      data.results.map((row: any) => row.actor_id),
    );
    count.value = data.count;
  } catch (e: any) {
    error.value = e.message;
    count.value = 0;
  } finally {
    busy.value = false;
  }
}
onMounted(() => load());
</script>
<template>
  <section>
    <h3>Historique des interactions</h3>
    <p>
      Ajouts enregistrés, du plus récent au plus ancien, limités à vos droits. L’état des
      rendez-vous est leur état actuel. Les reports, annulations et changements commerciaux
      détaillés restent dans leurs journaux ; les appels Phonetico ne sont pas encore intégrés.
    </p>
    <form @submit.prevent="load(true)">
      <fieldset :disabled="busy">
        <label
          >Type<select v-model="kind">
            <option value="">Tous</option>
            <option v-for="(label, key) in labels" :key="key" :value="key">{{ label }}</option>
          </select></label
        ><label>Depuis · Québec<input v-model="after" type="datetime-local" /></label
        ><label>Jusqu’au · Québec<input v-model="before" type="datetime-local" /></label
        ><button class="secondary">Filtrer / actualiser</button>
      </fieldset>
    </form>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="!busy && !error && !rows.length">Aucune interaction accessible pour ces filtres.</p>
    <article v-for="entry in rows" :key="entry.event_type + ':' + entry.event_id">
      <strong>{{ labels[entry.event_type] }}</strong> ·
      {{ new Date(entry.occurred_at).toLocaleString('fr-FR') }}
      <p v-if="entry.actor_id">
        Auteur : {{ names[entry.actor_id] || 'Compte' }} · n° {{ entry.actor_id }}
      </p>
      <p>Référence {{ entry.reference_id }} · {{ states[entry.state] || entry.state }}</p>
      <p style="white-space: pre-wrap; overflow-wrap: anywhere">{{ entry.detail }}</p>
    </article>
    <button
      class="secondary"
      :disabled="busy || page === 1"
      @click="
        page--;
        load();
      "
    >
      Précédent
    </button>
    Page {{ page }} · {{ count }} résultat(s)
    <button
      class="secondary"
      :disabled="busy || page * 25 >= count"
      @click="
        page++;
        load();
      "
    >
      Suivant
    </button>
  </section>
</template>
