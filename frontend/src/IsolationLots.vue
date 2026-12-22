<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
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
  if (!confirm('Reprendre les prospects non travaillés de ' + label + ' ?')) return;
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
onMounted(load);
</script>
<template>
  <section class="lots-panel" aria-label="Lot de la semaine">
    <h2>Lot de la semaine</h2>
    <button class="secondary" :disabled="reading || busy" @click="load">
      Actualiser les compteurs
    </button>
    <p v-if="checkedAt">Dernière lecture à {{ checkedAt }}</p>
    <p v-if="reading" role="status">Chargement des lots…</p>
    <p v-if="checkedAt" class="lots-help">
      Semaine du {{ day(week) }}. Chaque setter ne voit que les prospects de son lot.
      <strong>{{ available }}</strong> prospect(s) non attribué(s) et à traiter.
    </p>
    <p v-if="checkedAt && !people.length && !error" class="lots-help">
      Aucun setter Isolation actif.
    </p>
    <ul v-if="people.length" class="lots-setters">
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
        Des prospects restent attribués à des comptes qui ne sont plus des setters actifs. Reprenez
        les non travaillés pour les remettre à disposition.
      </p>
      <ul class="lots-setters">
        <li v-for="lot in orphans" :key="lot.id">
          <span>{{ lot.name || 'Compte #' + lot.id }} · compte inactif</span>
          <span class="lots-count"
            >{{ lot.assigned }} attribués · {{ lot.callable }} appelables<template v-if="lot.week">
              · lot du {{ day(lot.week) }}</template
            ></span
          >
          <button class="secondary" :disabled="busy || reading" @click="takeBack(lot, true)">
            Reprendre
          </button>
        </li>
      </ul>
    </template>
    <form v-if="people.length" class="lots-form" @submit.prevent="give">
      <label
        >Setter
        <select v-model="setterId">
          <option v-for="person in people" :key="person.id" :value="String(person.id)">
            {{ person.name }}
          </option>
        </select></label
      >
      <label
        >Nombre de prospects
        <input v-model.number="count" type="number" min="1" max="10000" inputmode="numeric"
      /></label>
      <button class="primary" type="submit" :disabled="!canGive">Attribuer le lot</button>
    </form>
    <p v-if="notice" class="lots-notice" role="status">{{ notice }}</p>
    <p v-if="error" class="lots-error" role="alert">{{ error }}</p>
  </section>
</template>
<style scoped>
.lots-panel {
  background: #fff;
  border: 1px solid var(--trait);
  border-radius: 14px;
  padding: 18px;
  margin-bottom: 18px;
  display: grid;
  gap: 12px;
}
.lots-panel h2 {
  margin: 0;
  font-size: 16px;
}
.lots-help {
  margin: 0;
  font-size: 13px;
  color: var(--encre-claire);
}
.lots-orphans {
  color: #8a5a00;
}
.lots-setters {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 8px;
}
.lots-setters li {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.lots-setters li > span:first-child {
  flex: 1 1 140px;
  font-weight: 600;
}
.lots-count {
  font-size: 13px;
  color: var(--encre-claire);
}
.lots-form {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 12px;
}
.lots-form label {
  display: grid;
  gap: 4px;
  font-size: 12px;
  color: var(--encre-claire);
  flex: 1 1 160px;
}
.lots-notice {
  margin: 0;
  color: #1c7a4a;
  font-size: 13px;
}
.lots-error {
  margin: 0;
  color: #b3261e;
  font-size: 13px;
}
</style>
