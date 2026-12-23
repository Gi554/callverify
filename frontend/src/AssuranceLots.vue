<script setup lang="ts">
import { inject, ref, computed, onMounted } from 'vue';
import type { Confirmer } from './confirmation';
const confirmer = inject<Confirmer>('confirmer', async (message) => confirm(message));
const props = defineProps<{
  request: (path: string, body?: any, method?: string) => Promise<any>;
  portal: (path: string, body?: any) => Promise<any>;
}>();
const emit = defineEmits<{ changed: [] }>();
type Person = { id: number; name: string; role?: string };
type Setter = { id: number; name: string; assigned: number };
type Source = { id: number; filename: string; available: number };
const available = ref(0),
  setters = ref<Setter[]>([]),
  people = ref<Person[]>([]),
  sources = ref<Source[]>([]),
  setterId = ref(''),
  sourceId = ref(''),
  count = ref(100),
  busy = ref(false),
  error = ref(''),
  notice = ref('');
let requestId = crypto.randomUUID();
const free = computed(() => {
  const source = sources.value.find((row) => String(row.id) === sourceId.value);
  return source ? source.available : available.value;
});
const canGive = computed(
  () => !busy.value && !!setterId.value && count.value >= 1 && free.value > 0,
);
async function load() {
  error.value = '';
  try {
    const data = await props.request('lots/');
    available.value = data.available;
    setters.value = data.setters;
    sources.value = data.imports;
    // Administrators can take a lot too, to call it themselves.
    const found: Person[] = [];
    for (const role of ['setter', 'administrator']) {
      for (let page = 1; page <= 8; page++) {
        const part = await props.portal(`assurance/participants/?role=${role}&page=${page}`);
        found.push(...part.results.map((row: any) => ({ id: row.id, name: row.name, role })));
        if (!part.next) break;
      }
    }
    people.value = found;
    if (!setterId.value && found.length) setterId.value = String(found[0].id);
  } catch (e: any) {
    error.value = e.message || 'Impossible de charger les lots.';
  }
}
async function give() {
  if (!canGive.value) return;
  busy.value = true;
  error.value = notice.value = '';
  try {
    const attested = await props.portal('assurance/lot-proof/', {
      setter_id: Number(setterId.value),
    });
    const body: any = {
      request_id: requestId,
      proof: attested.proof,
      count: Math.floor(count.value),
    };
    if (sourceId.value) body.import_id = Number(sourceId.value);
    const data = await props.request('lots/', body);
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
const assigned = (id: number) => setters.value.find((row) => row.id === id);
async function takeBack(setter: Person) {
  if (busy.value) return;
  if (
    !(await confirmer(
      'Reprendre les prospects non travaillés de ' + setter.name + ' ?',
      'Reprendre',
    ))
  )
    return;
  busy.value = true;
  error.value = notice.value = '';
  try {
    const data = await props.request('lots/release/', {
      request_id: crypto.randomUUID(),
      setter_id: setter.id,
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
const most = computed(() => Math.max(1, Math.min(500, free.value)));
const chosen = computed(() => people.value.find((person) => String(person.id) === setterId.value));
onMounted(load);
</script>
<template>
  <section class="lots" aria-label="Lots de prospects">
    <div class="lots-tete">
      <div>
        <strong class="lots-grand">{{ available }}</strong>
        <h2>{{ available > 1 ? 'Prospects attendent' : 'Prospect attend' }} un setter</h2>
        <p>Dès le premier lot attribué, chaque setter ne voit plus que les prospects de son lot.</p>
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
            >{{ person.name }}<small v-if="person.role === 'administrator'">administrateur</small>
          </button>
        </div>
        <label
          >Provenance
          <select v-model="sourceId">
            <option value="">Tous les imports</option>
            <option v-for="source in sources" :key="source.id" :value="String(source.id)">
              {{ source.filename }} ({{ source.available }})
            </option>
          </select></label
        >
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
          Donner {{ Math.min(count || 0, free) }}
          {{ Math.min(count || 0, free) > 1 ? 'prospects' : 'prospect' }} à {{ chosen?.name }}
        </button>
        <p v-if="notice" class="lots-notice" role="status">{{ notice }}</p>
        <p v-if="error" class="lots-error" role="alert">{{ error }}</p>
      </form>
      <p v-else-if="error" class="lots-error" role="alert">{{ error }}</p>
      <p v-else>Aucun setter Assurance actif.</p>
    </div>
    <details v-if="people.length" class="lots-suivi">
      <summary>Voir et reprendre les lots en cours</summary>
      <ul class="lots-setters">
        <li v-for="person in people" :key="person.id">
          <span
            >{{ person.name
            }}<small v-if="person.role === 'administrator'"> · administrateur</small></span
          >
          <span class="lots-count">{{ assigned(person.id)?.assigned || 0 }} en cours</span>
          <button
            class="secondary"
            :disabled="busy || !assigned(person.id)"
            @click="takeBack(person)"
          >
            Reprendre
          </button>
        </li>
      </ul>
    </details>
  </section>
</template>
