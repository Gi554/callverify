<script setup lang="ts">
import { isDialableNumber } from './phone-number';
import { watch, ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue';
import {
  Search,
  RefreshCw,
  Pencil,
  Phone,
  Mail,
  ChevronDown,
  Upload,
  Users,
  PhoneForwarded,
} from 'lucide-vue-next';
import AssuranceContactEditor from './AssuranceContactEditor.vue';
import AssuranceContacts from './AssuranceContacts.vue';
import SidePanel from './SidePanel.vue';
import ProspectsSuivants from './ProspectsSuivants.vue';
import CallCountdownModal from './CallCountdownModal.vue';
import ProspectExport from './ProspectExport.vue';
import AssuranceLots from './AssuranceLots.vue';
const props = defineProps<{
  request: (path: string, body?: any, method?: string) => Promise<any>;
  portal: (path: string, body?: any) => Promise<any>;
  role: string;
  sessionOwner?: string;
  navigationStart?: number;
  observeNavigation?: (operation: string, started: number) => void;
  observeBoard?: (started: number, failed: boolean) => void;
  preview?: { revision: number; read: () => Column[]; store: (columns: Column[]) => void };
  // Prospect to open on arrival, e.g. from the calls module.
  focus?: { id: number; mode: 'edit' | 'call' } | null;
}>();
const emit = defineEmits<{ imported: [count: number] }>();
const admin = computed(() => props.role === 'administrator');
// Administrator only: the existing list keeps imports, filters and history.
const listView = ref(false);
// « Importer des contacts » opens the list view directly on the import screen.
const importFirst = ref(false);
// On phones each column starts with five prospects; the rest opens on demand.
const unfolded = ref<Record<string, boolean>>({});
const includeProcessed = ref(false);
// Administrator only: hand out lots of prospects to setters.
const lotsOpen = ref(props.role === 'administrator');
function showBoard() {
  importFirst.value = false;
  if (!listView.value) return;
  listView.value = false;
  void load();
}
function showImport() {
  importFirst.value = true;
  listView.value = true;
}
function showList() {
  importFirst.value = false;
  listView.value = true;
}
type Column = {
  key: string;
  label: string;
  active: boolean;
  rows: any[];
  count: number;
  page: number;
  next: boolean;
  busy: boolean;
  error: string;
};
const columns = ref<Column[]>([]),
  search = ref(''),
  applied = ref(''),
  stage = ref(''),
  busy = ref(false),
  error = ref(''),
  opening = ref(false);
const selected = ref<any>(null),
  workflow = ref<'edit' | 'call'>('edit'),
  panelBusy = ref(false),
  editor = ref<InstanceType<typeof AssuranceContactEditor> | null>(null);
const visible = computed(() =>
  columns.value.filter(
    (column) =>
      (!stage.value || column.key === stage.value) && (column.count > 0 || !!column.error),
  ),
);
// With processed files shown, callbacks also sit in their own status column: count them once.
const total = computed(() => {
  const everything = includeProcessed.value;
  return visible.value.reduce(
    (n, c) =>
      everything && c.key === 'callback_queue' && visible.value.length > 1 ? n : n + c.count,
    0,
  );
});
// Call session (setters): prospects are called one after the other. Finishing a file starts a
// countdown that the setter can stop; at zero the next prospect is opened and called.
const COUNTDOWN = 5;
const session = ref(false),
  countdown = ref<number | null>(null),
  sessionNote = ref(''),
  resumeAvailable = ref(false),
  recovering = ref(false),
  currentSessionId = ref<number | null>(null);
const visited = new Set<number>();
async function sessionAction(action: string, contactId?: number) {
  return props.request(
    'call-session/',
    { action, ...(contactId ? { contact_id: contactId } : {}) },
    'POST',
  );
}
async function loadSessionState() {
  const saved = await props.request('call-session/');
  visited.clear();
  for (const id of saved.visited_ids || []) visited.add(Number(id));
  currentSessionId.value = saved.current_id == null ? null : Number(saved.current_id);
  resumeAvailable.value = !!saved.active;
  return saved;
}
const nextRow = ref<any>(null);
const preparing = ref(false);
const starting = ref(false);
const restoring = ref(true);
let turn = 0;
let timer: ReturnType<typeof setInterval> | null = null;

async function prepareNext(withCountdown: boolean) {
  const version = ++turn;
  nextRow.value = null;
  preparing.value = true;
  if (withCountdown) startCountdown();
  try {
    for (let page = 1; ; page++) {
      const data = await props.request(`contacts/?mine=true&queue=active&page=${page}`);
      if (version !== turn || disposed) return;
      const row = data.results.find(
        (item: any) =>
          !visited.has(Number(item.id)) && !item.queue_reason && String(item.phone || '').trim(),
      );
      if (row) {
        nextRow.value = row;
        preparing.value = false;
        if (!withCountdown || countdown.value === 0) await advance();
        return;
      }
      if (!data.next) break;
    }
    stopTimer();
    await sessionAction('finish');
    visited.clear();
    currentSessionId.value = null;
    resumeAvailable.value = false;
    session.value = false;
    sessionNote.value =
      admin.value && !withCountdown
        ? 'Aucun prospect dans votre lot : attribuez-vous un lot avec « Attribuer des lots ».'
        : 'Session terminée : plus aucun prospect à appeler.';
    if (!disposed) void load();
  } catch (e: any) {
    if (version !== turn || disposed) return;
    stopSession();
    sessionNote.value = e.message || 'Impossible de préparer la prochaine fiche.';
  } finally {
    if (version === turn) preparing.value = false;
  }
}
function stopTimer() {
  if (timer) clearInterval(timer);
  timer = null;
  countdown.value = null;
}
async function advance() {
  if (!session.value || disposed) return;
  if (preparing.value) {
    countdown.value = 0;
    return;
  }
  const row = nextRow.value;
  if (!row) return;
  nextRow.value = null;
  stopTimer();
  try {
    await sessionAction('begin', Number(row.id));
    currentSessionId.value = Number(row.id);
    recovering.value = false;
  } catch (e: any) {
    session.value = false;
    sessionNote.value = e.message || 'Impossible de préparer cette fiche.';
    resumeAvailable.value = true;
    return;
  }
  await open(row, 'call');
  if (!selected.value) {
    session.value = false;
    sessionNote.value = error.value || 'Session interrompue.';
    resumeAvailable.value = true;
  }
}
async function startSession() {
  if (starting.value || restoring.value || session.value) return;
  starting.value = true;
  try {
    await resumeOrStart();
  } finally {
    starting.value = false;
  }
}
async function resumeOrStart() {
  sessionNote.value = '';
  try {
    const saved = await loadSessionState();
    if (saved.active && saved.current_id) {
      session.value = true;
      recovering.value = true;
      const detail = await props.request(`contacts/${saved.current_id}/`);
      workflow.value = 'call';
      selected.value = detail;
      sessionNote.value =
        'Fiche interrompue : vérifiez son historique avant toute nouvelle tentative d’appel.';
      resumeAvailable.value = false;
      return;
    }
    if (!saved.active) {
      visited.clear();
      await sessionAction('start');
    }
  } catch (e: any) {
    sessionNote.value = e.message || 'Impossible de charger la progression de la session.';
    resumeAvailable.value = true;
    return;
  }
  resumeAvailable.value = false;
  session.value = true;
  await prepareNext(false);
}
function stopSession() {
  turn++;
  preparing.value = false;
  nextRow.value = null;
  if (!disposed) void load();
  stopTimer();
  session.value = false;
  sessionNote.value = 'Session mise en pause. Votre progression est enregistrée sur le serveur.';
  resumeAvailable.value = true;
}
function startCountdown() {
  stopTimer();
  countdown.value = COUNTDOWN;
  timer = setInterval(() => {
    if (countdown.value === null) return;
    if (countdown.value <= 1) void advance();
    else countdown.value -= 1;
  }, 1000);
}
let generation = 0,
  disposed = false;
async function loadColumn(column: Column, version: number, append = false) {
  if (append && column.busy) return;
  column.busy = true;
  column.error = '';
  try {
    const callbackQueue = column.key === 'callback_queue';
    const data = await props.request(
      `contacts/?${callbackQueue ? '' : `status=${encodeURIComponent(column.key)}&`}search=${encodeURIComponent(applied.value)}&page=${append ? column.page + 1 : 1}&queue=${callbackQueue ? 'callbacks' : includeProcessed.value ? 'all' : 'active'}${props.role === 'setter' ? '&mine=true' : ''}`,
    );
    if (version !== generation || disposed) return;
    column.rows = append ? [...column.rows, ...data.results] : data.results;
    column.count = data.count;
    column.page = append ? column.page + 1 : 1;
    column.next = !!data.next;
  } catch (e: any) {
    if (version === generation) {
      column.rows = [];
      column.count = 0;
      column.error = e.message;
    }
  } finally {
    if (version === generation) column.busy = false;
  }
}
async function load(restorePreview: unknown = false) {
  const started = performance.now();
  const revision = props.preview?.revision;
  const preview = restorePreview === true ? props.preview?.read() || [] : [];
  if (preview.length)
    columns.value = preview.map((column) => ({ ...column, rows: [...column.rows] }));
  const version = ++generation;
  busy.value = true;
  error.value = '';
  const term = search.value.trim();
  if (term !== applied.value && isDialableNumber(term)) includeProcessed.value = true;
  applied.value = term;
  try {
    const data = await props.request('pipeline/');
    if (version !== generation || disposed) return;
    columns.value = [{ key: 'callback_queue', label: 'Rappels', active: true }, ...data.stages].map(
      (s: any) => ({
        ...s,
        rows: preview.find((column) => column.key === s.key)?.rows || [],
        count: preview.find((column) => column.key === s.key)?.count || 0,
        page: 0,
        next: false,
        busy: true,
        error: '',
      }),
    );
    const queue = [...columns.value];
    await Promise.all(
      Array.from({ length: 3 }, async () => {
        while (queue.length && version === generation && !disposed)
          await loadColumn(queue.shift()!, version);
      }),
    );
    if (
      props.preview &&
      props.preview.revision === revision &&
      !disposed &&
      version === generation &&
      !term &&
      !includeProcessed.value &&
      columns.value.every((column) => !column.error)
    ) {
      props.preview.store(
        columns.value.map((column) => ({
          ...column,
          rows: [...column.rows],
        })),
      );
    }
  } catch (e: any) {
    if (version === generation) error.value = e.message;
  } finally {
    if (version === generation) {
      busy.value = false;
      if (!disposed)
        props.observeBoard?.(
          started,
          !!error.value || columns.value.some((column) => !!column.error),
        );
    }
  }
}
async function open(row: any, mode: 'edit' | 'call') {
  if (opening.value || selected.value) return;
  opening.value = true;
  error.value = '';
  try {
    const detail = await props.request(`contacts/${row.id}/`);
    if (disposed) return;
    workflow.value = mode;
    selected.value = detail;
  } catch (e: any) {
    selected.value = null;
    error.value = e.message;
  } finally {
    opening.value = false;
  }
}
async function closed() {
  const id = selected.value?.id;
  if (Number.isSafeInteger(Number(id)) && Number(id) > 0 && currentSessionId.value === Number(id)) {
    panelBusy.value = true;
    try {
      await sessionAction('complete', Number(id));
      visited.add(Number(id));
      currentSessionId.value = null;
      recovering.value = false;
    } catch (e: any) {
      error.value = `Progression non enregistrée : ${e.message}. La fiche reste ouverte.`;
      panelBusy.value = false;
      return;
    }
  }
  selected.value = null;
  panelBusy.value = false;
  if (session.value && !disposed) {
    void prepareNext(true);
    return;
  }
  void load().then(async () => {
    await nextTick();
    if (!selected.value && !disposed)
      document.querySelector<HTMLButtonElement>(`[data-prospect-id="${Number(id)}"]`)?.focus();
  });
}
let navigationMeasured = false;
watch(
  () => (props.focus ? !!selected.value : visible.value.some((column) => column.rows.length > 0)),
  (shown) => {
    if (!shown || navigationMeasured || props.navigationStart === undefined) return;
    navigationMeasured = true;
    props.observeNavigation?.(props.focus ? 'open' : 'first', props.navigationStart);
  },
  { flush: 'post' },
);
onMounted(async () => {
  if (!props.focus) void load(true);
  try {
    await loadSessionState();
  } catch {
    sessionNote.value = 'La progression de session ne peut pas être chargée pour le moment.';
  } finally {
    restoring.value = false;
  }
  if (!disposed && props.focus) {
    await open({ id: props.focus.id }, props.focus.mode);
    if (!selected.value && !disposed) {
      const openingError = error.value;
      await load();
      error.value = openingError || error.value;
    }
  }
});
onBeforeUnmount(() => {
  stopTimer();
  disposed = true;
  generation++;
});
</script>
<template>
  <section class="prospects-board">
    <header class="prospects-heading">
      <div>
        <span>{{ admin ? 'ÉQUIPE ASSURANCE' : 'MON ESPACE ASSURANCE' }}</span>
        <h1>Prospects</h1>
        <p>
          {{
            admin
              ? 'Tous les prospects de l’équipe, par statut.'
              : 'Retrouvez vos prospects, appelez et préparez leurs rendez-vous.'
          }}
        </p>
      </div>
      <div class="prospects-heading-actions">
        <div v-if="admin" class="prospects-view-switch" role="group" aria-label="Affichage">
          <button :class="{ 'is-active': !listView }" :aria-pressed="!listView" @click="showBoard">
            Tableau</button
          ><button :class="{ 'is-active': listView }" :aria-pressed="listView" @click="showList">
            Liste et imports
          </button>
        </div>
        <button v-if="admin && !listView" class="primary prospects-import" @click="showImport">
          <Upload :size="16" />Importer des contacts
        </button>
        <button
          v-if="admin && !listView"
          class="secondary prospects-import"
          :aria-expanded="lotsOpen"
          @click="lotsOpen = !lotsOpen"
        >
          <Users :size="16" />Attribuer des lots
        </button>
        <button
          v-if="['setter', 'administrator'].includes(role) && !listView && !session"
          class="primary bouton-appel prospects-import"
          :disabled="starting || restoring || (!busy && !total && !resumeAvailable)"
          @click="startSession"
        >
          <PhoneForwarded :size="16" />{{
            resumeAvailable ? 'Reprendre la session' : 'Lancer une session d’appels'
          }}
        </button>

        <ProspectExport
          v-if="!listView && role !== 'setter'"
          :request="request"
          path="contacts/export/"
          :filters="{ search: applied, queue: includeProcessed ? 'all' : 'active' }"
        />
        <button v-if="!listView" class="secondary" :disabled="busy" @click="load">
          <RefreshCw :size="16" />Actualiser
        </button>
      </div>
    </header>
    <AssuranceLots
      v-if="admin && lotsOpen && !session"
      :request="request"
      :portal="portal"
      @changed="load"
    />
    <AssuranceContacts
      v-if="admin && listView"
      :portal="portal"
      :request="request"
      :role="role"
      :auto-import="importFirst"
      @imported="emit('imported', $event)"
    />
    <template v-else>
      <CallCountdownModal
        v-if="session && countdown !== null"
        :seconds="countdown"
        :prospect="nextRow?.name"
        @stop="stopSession"
      >
        <span class="session-countdown-status" role="status"
          >Prochain appel dans {{ countdown }} s</span
        >
        <button class="primary" @click="advance">Appeler maintenant</button>
        <button class="secondary" @click="stopSession">Mettre en pause</button>
      </CallCountdownModal>
      <p v-else-if="sessionNote" class="call-session" role="status">{{ sessionNote }}</p>
      <div class="prospects-toolbar">
        <label class="processed-toggle"
          ><input type="checkbox" v-model="includeProcessed" @change="load" />Afficher aussi les
          fiches traitées</label
        >
        <label class="stage-filter"
          ><select v-model="stage" aria-label="Filtrer les prospects par statut">
            <option value="">Tous les statuts</option>
            <option v-for="column in columns" :key="column.key" :value="column.key">
              {{ column.label }}{{ column.active ? '' : ' (archivé)' }}
            </option></select
          ><ChevronDown :size="15" /></label
        ><span class="prospects-count" role="status"
          >{{ busy ? 'Chargement…' : `${total} prospect(s)`
          }}{{ columns.some((c) => c.error) ? ' · résultat partiel' : '' }}</span
        >
        <form @submit.prevent="load">
          <Search :size="17" /><input
            v-model="search"
            aria-label="Rechercher un prospect"
            placeholder="Nom, téléphone ou e-mail"
          /><button :disabled="busy">Rechercher</button>
        </form>
      </div>
      <p v-if="error" role="alert" class="error">{{ error }}</p>
      <p v-if="!busy && !error && !columns.length" class="board-empty">
        Aucun statut configuré. Contactez votre administrateur.
      </p>
      <div
        v-else-if="admin && !busy && !error && !total && !applied && !stage"
        class="board-empty board-empty-import"
        role="status"
      >
        <strong>Aucun prospect à afficher pour l’instant.</strong>
        <span>Importez une liste (CSV ou Excel) pour commencer à travailler.</span>
        <button class="primary" @click="showImport">
          <Upload :size="16" />Importer des contacts
        </button>
      </div>
      <p v-else-if="!busy && !error && !visible.length" class="board-empty" role="status">
        {{
          stage
            ? 'Aucun prospect pour ce statut et cette recherche.'
            : 'Aucun prospect ne correspond à votre recherche.'
        }}
      </p>
      <div
        class="prospects-columns"
        :class="{ 'single-status': visible.length === 1 }"
        role="region"
        tabindex="0"
        aria-label="Prospects par statut"
      >
        <section
          v-for="column in visible"
          :key="column.key"
          class="prospect-column"
          :style="{
            '--stage-tone': ['#f1ad54', '#5b8def', '#a18be2', '#48b3be', '#69b694'][
              columns.indexOf(column) % 5
            ],
          }"
        >
          <header>
            <span class="stage-dot"></span>
            <h2>{{ column.label }}<small v-if="!column.active">Archivé</small></h2>
            <span class="column-count">{{ column.busy && !column.page ? '…' : column.count }}</span>
          </header>
          <div class="prospect-stack">
            <p v-if="column.error" role="alert">
              {{ column.error
              }}<button class="secondary" @click="loadColumn(column, generation, column.page > 0)">
                Réessayer
              </button>
            </p>
            <article
              v-for="(row, index) in column.rows"
              :key="row.id"
              class="prospect-card"
              :class="{ 'au-dela': index > 4 && !unfolded[column.key] }"
            >
              <button
                class="prospect-title"
                :data-prospect-id="row.id"
                :disabled="opening"
                @click="open(row, 'edit')"
              >
                {{ row.name || 'Prospect sans nom' }}
              </button>
              <small class="prospect-updated"
                >Mis à jour {{ new Date(row.updated_at).toLocaleDateString('fr-FR') }}</small
              >
              <div class="prospect-phone">
                <Phone :size="14" /><span>{{ row.phone || 'Non renseigné' }}</span>
                <div class="number-actions">
                  <button
                    :disabled="opening"
                    :aria-label="'Modifier le numéro de ' + (row.name || 'ce prospect')"
                    title="Modifier la fiche et le numéro"
                    @click="open(row, 'edit')"
                  >
                    <Pencil :size="15" /></button
                  ><button
                    class="phone-button"
                    :disabled="opening || !row.phone"
                    :aria-label="'Préparer l’appel vers ' + row.phone"
                    title="Appeler et qualifier le prospect"
                    @click="open(row, 'call')"
                  >
                    <Phone :size="15" />
                  </button>
                </div>
              </div>
              <p class="prospect-email">
                <Mail :size="14" /><span>{{ row.email || 'E-mail non renseigné' }}</span>
              </p>
              <footer>
                <span class="prospect-stage">{{
                  row.queue_reason === 'appointment_booked'
                    ? 'RDV pris'
                    : row.queue_reason === 'not_interested'
                      ? 'Pas intéressé'
                      : row.status_label || column.label
                }}</span>
              </footer>
            </article>
            <p v-if="!column.busy && !column.error && !column.count" class="board-empty">
              Aucun prospect
            </p>
            <button
              v-if="column.rows.length > 5 && !unfolded[column.key]"
              type="button"
              class="secondary more-prospects suite-telephone"
              @click="unfolded[column.key] = true"
            >
              Voir les {{ column.rows.length - 5 }} autres
            </button>
            <button
              v-if="column.next"
              class="secondary more-prospects"
              :disabled="column.busy"
              @click="loadColumn(column, generation, true)"
            >
              {{ column.busy ? 'Chargement…' : 'Afficher plus' }} · {{ column.rows.length }} /
              {{ column.count }}
            </button>
          </div>
        </section>
      </div>
    </template>
    <SidePanel
      full
      :scrollable="false"
      :open="!!selected"
      :title="selected?.name || 'Prospect sans nom'"
      :subtitle="[selected?.phone, selected?.email].filter(Boolean).join(', ')"
      :eyebrow="selected?.status_label || 'Prospect'"
      :close-disabled="panelBusy"
      @request-close="editor?.close()"
      ><ProspectsSuivants
        v-if="selected"
        :current="selected"
        :rows="visible.flatMap((column) => column.rows)" /><AssuranceContactEditor
        v-if="selected"
        call-target="#fiche-appel"
        ref="editor"
        :key="selected.id"
        :contact="selected"
        :portal="portal"
        :request="request"
        :role="role"
        :workflow="workflow"
        :auto-call="!recovering && (session || workflow === 'call')"
        @busy="panelBusy = $event"
        @summary="selected = { ...selected, ...$event }"
        @close="closed"
    /></SidePanel>
  </section>
</template>
<style scoped>
.prospects-board {
  padding: 28px;
  background: var(--fond);
  min-height: calc(100dvh - 78px);
  box-sizing: border-box;
  color: var(--encre);
}
.prospects-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 24px;
}
.call-session {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin: 0 0 16px;
  padding: 12px 16px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid var(--trait);
}
.call-session > span {
  flex: 1 1 200px;
}
.prospects-heading-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.prospects-import,
.board-empty-import button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.board-empty-import {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.prospects-view-switch {
  display: inline-flex;
  padding: 3px;
  border-radius: 10px;
  background: var(--fond-fonce);
}
.prospects-view-switch button {
  border: 0;
  border-radius: 8px;
  background: none;
  color: var(--encre-claire);
  padding: 9px 15px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.prospects-view-switch button.is-active {
  background: white;
  color: var(--encre);
  box-shadow: 0 1px 4px #26364d18;
}
.prospects-heading span {
  font-size: 10px;
  letter-spacing: 1.3px;
  color: var(--encre-claire);
  font-weight: 700;
}
.prospects-heading h1 {
  font-size: 26px;
  letter-spacing: -0.7px;
  margin: 8px 0;
  color: var(--encre);
}
.prospects-heading p {
  font-size: 13px;
  color: var(--encre-claire);
  margin: 0;
  line-height: 1.6;
}
.prospects-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}
.stage-filter {
  display: flex !important;
  align-items: center;
  background: white;
  border: 1px solid var(--trait);
  border-radius: 7px;
  padding-right: 12px;
}
.stage-filter select {
  appearance: none;
  background: none;
  border: 0;
  padding: 12px 30px 12px 13px;
  color: var(--encre-claire);
  min-width: 170px;
  font-size: 12px;
}
.prospects-count {
  font-size: 11px;
  color: var(--encre-claire);
}
.prospects-toolbar form {
  display: flex;
  align-items: center;
  gap: 10px;
  background: white;
  border: 1px solid var(--trait);
  border-radius: 7px;
  padding: 0 10px;
  margin-left: auto;
  color: var(--encre-claire);
}
.prospects-toolbar input {
  border: 0 !important;
  background: none !important;
  padding: 11px 0 !important;
  font-size: 12px;
  min-width: 0;
}
.prospects-toolbar form button {
  background: none;
  border: 0;
  border-left: 1px solid var(--trait);
  padding: 8px 0 8px 10px;
  font-size: 11px;
  color: var(--encre);
  cursor: pointer;
}
.prospects-columns {
  display: flex;
  align-items: stretch;
  gap: 16px;
  overflow-x: auto;
  height: calc(100dvh - 290px);
  min-height: 360px;
  padding-bottom: 12px;
  overscroll-behavior-x: contain;
}
.prospect-column {
  flex: 0 0 267px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  max-height: 100%;
}
.prospect-column > header {
  display: flex;
  align-items: center;
  gap: 9px;
  background: white;
  padding: 13px 12px;
  border-radius: 7px;
  margin-bottom: 12px;
  flex-shrink: 0;
}
.stage-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--stage-tone);
  flex-shrink: 0;
}
.prospect-column h2 {
  font-size: 12px !important;
  font-weight: 600;
  margin: 0;
  flex: 1;
  color: var(--encre-claire);
}
.prospect-column h2 small {
  display: block;
  color: var(--encre-claire);
  font-size: 10px;
  margin-top: 3px;
}
.column-count {
  font-size: 10px;
  padding: 4px 7px;
  background: var(--rose-pale);
  border-radius: 4px;
  color: var(--encre-claire);
}
.prospect-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
  scrollbar-width: thin;
  padding-right: 2px;
  min-height: 0;
}
.prospects-board .prospect-column .prospect-card {
  margin: 0 !important;
  border: 1px solid var(--trait) !important;
  border-radius: 8px !important;
  background: #fff;
  padding: 17px !important;
  flex-shrink: 0;
  box-shadow: 0 2px 5px #34476c02;
}
.prospect-title {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--encre);
  text-align: left;
  border: 0;
  background: none;
  padding: 0;
  cursor: pointer;
  width: 100%;
  overflow-wrap: anywhere;
}
.prospect-title:hover {
  color: var(--encre);
}
.prospect-updated {
  display: block;
  color: var(--encre-claire);
  font-size: 10px !important;
  margin: 7px 0 14px !important;
}
.prospect-phone {
  border-top: 1px solid var(--trait);
  padding-top: 12px;
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--encre-claire);
  font-size: 11px;
}
.prospect-phone > svg {
  flex-shrink: 0;
}
.prospect-phone > span {
  min-width: 0;
  overflow-wrap: anywhere;
  flex: 1;
}
.number-actions {
  display: flex;
  gap: 4px;
  flex-shrink: 0;
}
.number-actions button {
  display: grid;
  place-items: center;
  width: 27px;
  height: 27px;
  border: 0;
  border-radius: 6px;
  background: var(--rose-pale);
  color: var(--encre-claire);
  cursor: pointer;
}
.number-actions button.phone-button {
  background: #eaf7f0;
  color: #4ca77e;
}
.number-actions button:hover {
  box-shadow: 0 0 0 2px #dce6f8;
}
.prospect-email {
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--encre-claire);
  font-size: 11px;
  margin: 9px 0 14px !important;
}
.prospect-email svg {
  flex-shrink: 0;
}
.prospect-email span {
  overflow-wrap: anywhere;
  min-width: 0;
}
.prospect-stage {
  display: inline-block;
  border-radius: 4px;
  background: color-mix(in srgb, var(--stage-tone) 14%, white);
  color: var(--encre-claire);
  padding: 5px 8px;
  font-size: 10px;
}
.board-empty {
  font-size: 12px;
  color: var(--encre-claire);
  text-align: center;
  padding: 24px 10px;
}
.more-prospects {
  width: 100%;
  font-size: 11px;
}
.prospects-board button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.prospect-dialog {
  width: min(1200px, 95vw);
  max-width: 95vw;
  max-height: 92dvh;
  padding: 0;
  border: 0;
  border-radius: 15px;
  box-shadow: 0 22px 100px #15274244;
  color: var(--encre);
  overflow: auto;
}
.prospect-dialog::backdrop {
  background: #14243975;
  backdrop-filter: blur(3px);
}
.prospect-dialog:deep(.contact-editor) {
  border: 0;
  border-radius: 0;
}
.prospects-board button:focus-visible {
  outline: 3px solid var(--trait);
  outline-offset: 2px;
}
@media (max-width: 720px) {
  .prospects-board {
    padding: 20px 14px;
  }
  .prospects-toolbar {
    flex-wrap: wrap;
  }
  .prospects-toolbar form {
    width: 100%;
    margin: 0;
  }
  .prospects-toolbar input {
    flex: 1;
  }
  .prospects-heading h1 {
    font-size: 23px;
  }
  .prospects-heading p {
    font-size: 12px;
  }
  .prospect-column {
    flex-basis: 260px;
  }
  .prospects-columns {
    height: 65dvh;
  }
  .prospect-dialog {
    width: 96vw;
    max-width: 96vw;
    max-height: 95dvh;
  }
}
.processed-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--encre-claire);
}
</style>
<style scoped>
/* Let the remaining stages fill the board instead of keeping fixed narrow lanes. */
.prospects-board .prospects-toolbar .stage-filter {
  position: relative;
  display: block !important;
  min-width: 180px;
  height: 42px;
  padding: 0;
  gap: 0;
}
.prospects-board .prospects-toolbar .stage-filter select {
  display: block;
  appearance: none;
  width: 100%;
  height: 100%;
  min-width: 0;
  max-width: 100%;
  border: 0;
  border-radius: inherit;
  background: transparent;
  box-shadow: none;
  padding: 10px 36px 10px 13px;
  cursor: pointer;
  font-size: 12px;
  line-height: 20px;
}
.prospects-board .stage-filter > svg {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  color: var(--encre-claire);
}
.prospects-board .stage-filter:focus-within {
  outline: 3px solid var(--encre);
  outline-offset: 2px;
}
.prospects-board .prospects-toolbar .stage-filter select:focus-visible {
  outline: none;
}
.prospects-columns .prospect-column {
  flex: 1 0 280px;
}
.prospects-columns.single-status .prospect-column {
  flex: 1 1 100%;
}
.single-status .prospect-stack {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-content: start;
  align-items: start;
  gap: 16px;
}
.single-status .prospect-stack > p,
.single-status .more-prospects {
  grid-column: 1/-1;
}
.single-status .prospect-card {
  min-width: 0;
  box-sizing: border-box;
}
@media (max-width: 1200px) {
  .single-status .prospect-stack {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (max-width: 1000px) {
  .single-status .prospect-stack {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 600px) {
  .prospects-columns .prospect-column {
    flex-basis: 260px;
  }
  .single-status .prospect-stack {
    grid-template-columns: 1fr;
  }
}
.processed-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--encre-claire);
}
</style>

<style scoped>
.session-countdown-status {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
</style>
