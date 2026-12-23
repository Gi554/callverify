<script setup lang="ts">
import { inject, ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import type { Confirmer } from './confirmation';
const confirmer = inject<Confirmer>('confirmer', async (message) => window.confirm(message));
const props = defineProps<{
  prospectId: number;
  request: (path: string, body?: any) => Promise<any>;
  blocked?: boolean;
}>();
const emit = defineEmits<{
  saved: [revision: number];
  dirty: [value: boolean];
  busy: [value: boolean];
  place: [value: string];
}>();
const labels: Record<string, string> = {
  full_name: 'Nom et prénom',
  phone: 'Téléphone',
  email: 'Courriel du prospect',
  address: 'Adresse complète',
  city: 'Ville',
  postal_code: 'Code postal',
  attic_accessible: 'Grenier accessible',
  monthly_electricity: 'Électricité mensuelle ($)',
  construction_year: 'Année de construction',
  age: 'Âge du client',
  advisor_note: 'Note utile au conseiller',
};
const emailInput = ref<HTMLInputElement | null>(null);
function focusEmail() {
  emailInput.value?.scrollIntoView?.({ block: 'center' });
  emailInput.value?.focus();
}
const values = ref<any>({}),
  revision = ref(0),
  loaded = ref(false),
  busy = ref(false),
  error = ref(''),
  message = ref(''),
  baseline = ref(''),
  hasUnsavedDefaults = ref(false);
const dirty = computed(() => loaded.value && JSON.stringify(values.value) !== baseline.value);
watch(dirty, (value) => emit('dirty', value), { flush: 'sync' });
watch(busy, (value) => emit('busy', value), { flush: 'sync' });
async function load() {
  busy.value = true;
  error.value = '';
  try {
    const row = await props.request(`work-queue/${props.prospectId}/c2/`);
    values.value = {
      full_name: row.defaults.full_name || '',
      phone: row.defaults.phone || '',
      email: '',
      address: '',
      city: '',
      postal_code: '',
      attic_accessible: null,
      monthly_electricity: null,
      construction_year: null,
      age: null,
      advisor_note: '',
      ...row.defaults,
      ...row.c2,
    };
    revision.value = row.revision;
    hasUnsavedDefaults.value = Object.keys(row.defaults).some(
      (key) => values.value[key] !== row.c2[key],
    );
    baseline.value = JSON.stringify(values.value);
    emit('place', [values.value.address, values.value.city].filter(Boolean).join(', '));
    loaded.value = true;
    emit('saved', row.revision);
  } catch (e: any) {
    error.value = e.message;
    throw e;
  } finally {
    busy.value = false;
  }
}
async function ensureSaved(includeDefaults = false) {
  if (!loaded.value) throw new Error('Chargez la qualification avant de réserver.');
  if (busy.value) throw new Error('Enregistrement de qualification en cours.');
  if (!dirty.value && !(includeDefaults && hasUnsavedDefaults.value)) return;
  busy.value = true;
  error.value = '';
  message.value = '';
  try {
    const row = await props.request(`work-queue/${props.prospectId}/c2/`, {
      revision: revision.value,
      c2: values.value,
    });
    values.value = row.c2;
    hasUnsavedDefaults.value = false;
    revision.value = row.revision;
    baseline.value = JSON.stringify(values.value);
    emit('place', [values.value.address, values.value.city].filter(Boolean).join(', '));
    emit('saved', row.revision);
    message.value = 'Réponses enregistrées.';
  } catch (e: any) {
    error.value = e.message;
    throw e;
  } finally {
    busy.value = false;
  }
}
async function reload() {
  if (
    dirty.value &&
    !(await confirmer(
      'Recharger et abandonner les modifications de qualification ?',
      'Recharger',
      'Garder ma saisie',
    ))
  )
    return;
  try {
    await load();
  } catch {}
}
async function save() {
  try {
    await ensureSaved(true);
  } catch {}
}
function unload(event: BeforeUnloadEvent) {
  if (dirty.value) {
    event.preventDefault();
    event.returnValue = '';
  }
}
onMounted(() => {
  window.addEventListener('beforeunload', unload);
  load().catch(() => {});
});
onBeforeUnmount(() => window.removeEventListener('beforeunload', unload));
// The file was just changed by this same sheet: keep the typed answers on its new revision.
function acceptRevision(value: number) {
  revision.value = value;
}
defineExpose({
  acceptRevision,
  ensureSaved,
  dirty,
  focusEmail,
  getEmail: () => values.value.email || '',
});
</script>
<template>
  <section class="c2-form">
    <h3>Ses réponses</h3>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="message" role="status">{{ message }}</p>
    <fieldset v-if="loaded" :disabled="busy || blocked">
      <div class="c2-grid">
        <div class="c2-choice" role="group" aria-label="Grenier accessible">
          <span>Grenier accessible</span>
          <div>
            <button
              v-for="choice in [
                { value: true, label: 'Oui' },
                { value: false, label: 'Non' },
              ]"
              :key="choice.label"
              type="button"
              :class="{ choisi: values.attic_accessible === choice.value }"
              :aria-pressed="values.attic_accessible === choice.value"
              @click="
                values.attic_accessible =
                  values.attic_accessible === choice.value ? null : choice.value
              "
            >
              {{ choice.label }}
            </button>
          </div>
        </div>
        <label
          >Âge du client<input
            v-model.number="values.age"
            type="number"
            min="0"
            max="120"
            step="1"
            placeholder="En années"
            @change="values.age = values.age === '' ? null : values.age" /></label
        ><label
          >Coût mensuel d’électricité<input
            v-model="values.monthly_electricity"
            type="number"
            min="0"
            max="9999999.99"
            step="0.01"
            placeholder="En dollars"
            @change="
              values.monthly_electricity =
                values.monthly_electricity === '' ? null : values.monthly_electricity
            " /></label
        ><label
          >Année de construction<input
            v-model.number="values.construction_year"
            type="number"
            min="1600"
            :max="new Date().getFullYear()"
            step="1"
            placeholder="Par exemple 1987"
            @change="
              values.construction_year =
                values.construction_year === '' ? null : values.construction_year
            "
        /></label>
      </div>
      <label class="c2-note"
        >Note pour le représentant<textarea
          v-model="values.advisor_note"
          maxlength="3000"
          rows="3"
          placeholder="Ce qu’il faut retenir de l’appel"
        ></textarea>
      </label>
      <h4>Ses coordonnées</h4>
      <p>
        Pour réserver une visite, il faut le nom, le téléphone, l’adresse, la ville et le code
        postal.
      </p>
      <div class="c2-grid">
        <label v-for="key in ['full_name', 'phone', 'address', 'city', 'postal_code']" :key="key"
          >{{ labels[key]
          }}<input
            v-model="values[key]"
            :type="key === 'phone' ? 'tel' : 'text'"
            :maxlength="
              key === 'address'
                ? 500
                : key === 'phone'
                  ? 40
                  : key === 'city'
                    ? 150
                    : key === 'postal_code'
                      ? 10
                      : 250
            " /></label
        ><label
          >Courriel, facultatif<input
            ref="emailInput"
            v-model="values.email"
            type="email"
            autocomplete="email"
            maxlength="254"
            placeholder="nom@exemple.com"
        /></label>
      </div>
      <button
        type="button"
        class="secondary"
        :disabled="!dirty && !hasUnsavedDefaults"
        @click="save"
      >
        {{ busy ? 'Enregistrement…' : 'Enregistrer les réponses' }}</button
      ><small v-if="dirty">Modifications à enregistrer</small
      ><button type="button" class="secondary" @click="reload">Recharger</button>
    </fieldset>
    <button v-else type="button" class="secondary" :disabled="busy" @click="load().catch(() => {})">
      Charger la qualification
    </button>
  </section>
</template>
<style scoped>
.crm-connected .crm-stage .c2-form fieldset {
  display: block;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}
.c2-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}
.c2-grid label,
.c2-choice,
.c2-note {
  display: grid;
  align-content: start;
  gap: 7px;
}
.c2-note {
  margin: 20px 0;
}
.c2-choice > div {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.c2-form :is(input, textarea) {
  box-sizing: border-box;
  width: 100%;
}
.c2-form textarea {
  min-height: 86px;
  resize: vertical;
}
.c2-form fieldset > button {
  margin: 20px 8px 0 0;
}
@media (max-width: 650px) {
  .c2-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
