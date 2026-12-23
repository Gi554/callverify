<script setup lang="ts">
import { inject, ref, computed, onMounted } from 'vue';
import SidePanel from './SidePanel.vue';
import CrmAppointmentsCalendar from './CrmAppointmentsCalendar.vue';
import { RefreshCw } from 'lucide-vue-next';
import PortalCalendars from './PortalCalendars.vue';
import IsolationReminderPolicy from './IsolationReminderPolicy.vue';
import type { Confirmer } from './confirmation';
const confirmer = inject<Confirmer>('confirmer', async (message) => window.confirm(message));
const props = defineProps<{
  role: string;
  request: (path: string, body?: any) => Promise<any>;
  portal: (path: string, body?: any) => Promise<any>;
}>();
const value = ref<any>(null),
  draft = ref<any>(null),
  busy = ref(false),
  error = ref(''),
  message = ref(''),
  tab = ref('calendar');
const base = ref('');
const calendarVersion = ref(0);
function refresh() {
  calendarVersion.value++;
  void load();
}
const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const dirty = computed(() => draft.value && JSON.stringify(draft.value) !== base.value);
async function load() {
  busy.value = true;
  error.value = '';
  try {
    value.value = await props.request('isolation-working-hours/');
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
function edit() {
  draft.value = JSON.parse(JSON.stringify(value.value));
  base.value = JSON.stringify(draft.value);
}
async function close() {
  if (
    !busy.value &&
    (!dirty.value ||
      (await confirmer(
        'Abandonner les horaires non enregistrés ?',
        'Abandonner',
        'Continuer la saisie',
      )))
  )
    draft.value = null;
}
async function save() {
  busy.value = true;
  error.value = '';
  try {
    value.value = await props.request('isolation-working-hours/', {
      revision: draft.value.revision,
      enabled: draft.value.enabled,
      windows: draft.value.windows,
    });
    draft.value = null;
    message.value = 'Horaires enregistrés. Les prochaines réservations seront contrôlées.';
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
onMounted(load);
</script>
<template>
  <section class="mon-agenda">
    <header class="page-tete">
      <h1>Mon agenda</h1>
      <button class="lien" :disabled="busy" @click="refresh">
        <RefreshCw :size="16" />Actualiser
      </button>
    </header>
    <p>Vos visites et vos horaires, à l’heure du Québec.</p>
    <nav class="segmented" aria-label="Réglages de l’agenda">
      <button
        :class="{ 'is-active': tab === 'calendar' }"
        :aria-pressed="tab === 'calendar'"
        @click="tab = 'calendar'"
      >
        Mon calendrier
      </button>
      <button
        :class="{ 'is-active': tab === 'hours' }"
        :aria-pressed="tab === 'hours'"
        @click="tab = 'hours'"
      >
        Mes disponibilités</button
      ><button
        v-if="role === 'client'"
        :class="{ 'is-active': tab === 'connection' }"
        :aria-pressed="tab === 'connection'"
        @click="tab = 'connection'"
      >
        Connexion de mon agenda
      </button>
    </nav>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="message" role="status">{{ message }}</p>
    <template v-if="tab === 'hours' && value">
      <p>
        {{
          value.enabled
            ? 'Seules les plages ci-dessous sont ouvertes à la programmation.'
            : 'Les restrictions horaires ne sont pas encore activées. Activez-les pour limiter les réservations à vos disponibilités.'
        }}
      </p>
      <ol class="plages">
        <li
          v-for="(day, index) in days"
          :key="day"
          :class="{ ferme: !value.windows.some((row: any) => row.weekday === index) }"
        >
          <strong>{{ day }}</strong
          ><b v-for="(row, n) in value.windows.filter((row: any) => row.weekday === index)" :key="n"
            >{{ row.start }} – {{ row.end }}</b
          ><span v-if="!value.windows.some((row: any) => row.weekday === index)">{{
            value.enabled ? 'Fermé' : 'Aucune plage configurée'
          }}</span>
        </li>
      </ol>
      <div class="iso-form-actions">
        <button class="primary" :disabled="busy" @click="edit">Modifier mes horaires</button>
      </div>
      <p>
        L’agenda connecté reste consulté pour les événements déjà occupés. Les titres privés de cet
        agenda ne sont pas affichés aux setters.
      </p>
    </template>
    <CrmAppointmentsCalendar
      :key="calendarVersion"
      v-if="tab === 'calendar'"
      workspace="isolation"
      :role="role"
      :request="request"
      :portal="portal"
      :connected-agenda="role === 'client'"
    />
    <PortalCalendars
      v-if="tab === 'connection' && role === 'client'"
      workspace="isolation"
      :request="portal"
    />
    <IsolationReminderPolicy v-if="role === 'administrator'" :request="request" />
    <SidePanel
      :open="!!draft"
      title="Horaires de visite"
      eyebrow="ISOLATION · QUÉBEC"
      :close-disabled="busy"
      @request-close="close"
    >
      <form v-if="draft" class="hours iso-detail iso-form" @submit.prevent="save">
        <p v-if="error" role="alert">{{ error }}</p>
        <label
          ><input v-model="draft.enabled" type="checkbox" :disabled="busy" />Limiter la
          programmation aux plages définies</label
        >
        <p>
          America/Toronto · Les jours sans plage sont fermés lorsque la restriction est activée.
        </p>
        <article v-for="(day, index) in days" :key="day">
          <h3>{{ day }}</h3>
          <template v-for="(row, i) in draft.windows" :key="i"
            ><div v-if="row.weekday === index" class="window">
              <label>Début<input v-model="row.start" type="time" required :disabled="busy" /></label
              ><label>Fin<input v-model="row.end" type="time" required :disabled="busy" /></label
              ><button
                class="secondary"
                type="button"
                :disabled="busy"
                @click="draft.windows.splice(i, 1)"
              >
                Retirer
              </button>
            </div></template
          ><button
            class="secondary"
            type="button"
            :disabled="busy || draft.windows.length >= 28"
            @click="draft.windows.push({ weekday: index, start: '09:00', end: '17:00' })"
          >
            Ajouter une plage
          </button>
        </article>
        <button class="primary" :disabled="busy">Enregistrer les horaires</button>
      </form>
    </SidePanel>
  </section>
</template>
