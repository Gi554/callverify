<script setup lang="ts">
import { inject, ref, computed, onMounted } from 'vue';
import type { Confirmer } from './confirmation';
const confirmer = inject<Confirmer>('confirmer', async (message) => confirm(message));
const props = defineProps<{
  request: (path: string, body?: any) => Promise<any>;
  portal: (path: string, body?: any) => Promise<any>;
}>();
const emit = defineEmits<{ changed: [] }>();
type Person = { id: number; name: string };
type Lot = {
  id: number;
  name: string;
  assigned: number;
  callable: number;
  remaining: number | null;
  week: string | null;
};
const available = ref(0),
  week = ref(''),
  lots = ref<Lot[]>([]),
  reading = ref(false),
  checkedAt = ref(''),
  people = ref<Person[]>([]),
  setterId = ref(''),
  count = ref(50),
  busy = ref(false),
  error = ref(''),
  notice = ref('');
let requestId = crypto.randomUUID();
const canGive = computed(
  () =>
    !busy.value && !reading.value && !!setterId.value && count.value >= 1 && available.value > 0,
);
function day(value: string | null) {
  return value ? value.split('-').reverse().join('/') : '';
}
const assigned = (id: number) => lots.value.find((lot) => lot.id === id);
// Lots still held by an account that is no longer an active setter (deleted, suspended).
const orphans = computed(() =>
  lots.value.filter((lot) => !people.value.some((person) => person.id === lot.id)),
);
async function load() {
  if (reading.value) return;
  reading.value = true;
  error.value = '';
  try {
    const data = await props.request('work-queue/lots/');
    const found: Person[] = [];
    for (let page = 1; ; page++) {
      const part = await props.portal(`isolation/setters/?with_admins=1&page=${page}`);
      found.push(...part.results);
      if (!part.next) break;
    }
    // Published together so a lot is never shown as orphaned while accounts are loading.
    available.value = data.available;
    week.value = data.week;
    checkedAt.value = new Date().toLocaleTimeString('fr-FR');
    lots.value = data.setters;
    people.value = found;
    if (!setterId.value && found.length) setterId.value = String(found[0].id);
  } catch (e: any) {
    error.value = e.message || 'Impossible de charger les lots.';
  } finally {
    reading.value = false;
  }
}
async function give() {
  if (!canGive.value) return;
  busy.value = true;
  error.value = notice.value = '';
  try {
    const attested = await props.portal('isolation/lot-proof/', {
      setter_id: Number(setterId.value),
    });
    const data = await props.request('work-queue/lots/assign/', {
      request_id: requestId,
      proof: attested.proof,
      count: Math.floor(count.value),
    });
    requestId = crypto.randomUUID();
    notice.value = data.assigned + ' prospect(s) attribué(s).';
    emit('changed');
    await load();
  } catch (e: any) {
    error.value = e.message || 'Attribution impossible.';
  } finally {
    busy.value = false;
  }
}
async function takeBack(person: Person, former = false) {
  if (busy.value || reading.value) return;
  const label = (person.name || 'Compte #' + person.id) + (former ? ' (compte inactif)' : '');
  if (!(await confirmer('Reprendre les prospects non travaillés de ' + label + ' ?', 'Reprendre')))
    return;
  busy.value = true;
  error.value = notice.value = '';
  try {
    const data = await props.request('work-queue/lots/release/', {
      request_id: crypto.randomUUID(),
      setter_id: person.id,
    });
    notice.value = data.released + ' prospect(s) repris.';
    emit('changed');
    await load();
  } catch (e: any) {
    error.value = e.message || 'Reprise impossible.';
  } finally {
    busy.value = false;
  }
}
const most = computed(() => Math.max(1, Math.min(500, available.value)));
const chosen = computed(() => people.value.find((person) => String(person.id) === setterId.value));
onMounted(load);
</script>
<template>
  <section class="lots" aria-label="Lot de la semaine">
    <div class="lots-tete">
      <div>
        <strong class="lots-grand">{{ checkedAt ? available : '–' }}</strong>
        <h2>{{ available > 1 ? 'Prospects attendent' : 'Prospect attend' }} un setter</h2>
        <p>
          Chaque setter ne voit que les prospects de son lot.
          <template v-if="checkedAt">Semaine du {{ day(week) }}, lu à {{ checkedAt }}.</template>
        </p>
        <p v-if="reading" role="status">Chargement des lots…</p>
        <button v-else class="secondary" :disabled="busy" @click="load">
          Actualiser les compteurs
        </button>
      </div>
      <form v-if="people.length" @submit.prevent="give">
        <h3>Attribuer un lot</h3>
        <div class="lots-equipe" role="group" aria-label="Setter">
          <button
            v-for="person in people"
            :key="person.id"
            type="button"
            :class="{ choisi: setterId === String(person.id) }"
            :aria-pressed="setterId === String(person.id)"
            @click="setterId = String(person.id)"
          >
            <span class="pastille" aria-hidden="true">{{
              (person.name || '?').slice(0, 2).toUpperCase()
            }}</span
            >{{ person.name }}
          </button>
        </div>
        <div class="lots-nombre">
          <label
            >Nombre de prospects
            <input
              v-model.number="count"
              type="range"
              min="1"
              :max="most"
              aria-label="Nombre de prospects, curseur" /></label
          ><input
            v-model.number="count"
            type="number"
            min="1"
            max="10000"
            inputmode="numeric"
            aria-label="Nombre de prospects"
          />
        </div>
        <button class="primary" type="submit" :disabled="!canGive">
          Donner {{ Math.min(count || 0, available) }}
          {{ Math.min(count || 0, available) > 1 ? 'prospects' : 'prospect' }} à {{ chosen?.name }}
        </button>
        <p v-if="notice" class="lots-notice" role="status">{{ notice }}</p>
        <p v-if="error" class="lots-error" role="alert">{{ error }}</p>
      </form>
      <p v-else-if="error" class="lots-error" role="alert">{{ error }}</p>
      <p v-else-if="checkedAt">Aucun setter Isolation actif.</p>
    </div>
    <details v-if="people.length" class="lots-suivi">
      <summary>Voir et reprendre les lots en cours</summary>
      <ul class="lots-setters">
        <li v-for="person in people" :key="person.id">
          <span>{{ person.name }}</span>
          <span class="lots-count"
            >{{ assigned(person.id)?.assigned || 0 }} attribués ·
            <strong>{{ assigned(person.id)?.callable || 0 }} appelables en nouvelle session</strong>
            <template v-if="assigned(person.id)?.remaining != null">
              · {{ assigned(person.id)?.remaining }} à venir dans la session </template
            ><template v-if="assigned(person.id)?.week">
              · lot du {{ day(assigned(person.id)?.week || null) }}</template
            ></span
          >
          <button
            class="secondary"
            :disabled="busy || reading || !assigned(person.id)"
            @click="takeBack(person)"
          >
            Reprendre
          </button>
        </li>
      </ul>
      <template v-if="orphans.length">
        <p class="lots-help lots-orphans" role="status">
          Des prospects restent attribués à des comptes qui ne sont plus des setters actifs.
          Reprenez les non travaillés pour les remettre à disposition.
        </p>
        <ul class="lots-setters">
          <li v-for="lot in orphans" :key="lot.id">
            <span>{{ lot.name || 'Compte #' + lot.id }} · compte inactif</span>
            <span class="lots-count"
              >{{ lot.assigned }} attribués · {{ lot.callable }} appelables<template
                v-if="lot.week"
              >
                · lot du {{ day(lot.week) }}</template
              ></span
            >
            <button class="secondary" :disabled="busy || reading" @click="takeBack(lot, true)">
              Reprendre
            </button>
          </li>
        </ul>
      </template>
    </details>
  </section>
</template>
