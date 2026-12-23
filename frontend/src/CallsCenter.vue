<script setup lang="ts">
import { isDialableNumber } from './phone-number';
// Calls module: setters and administrators dial through a prospect card; everyone in
// charge reads the call history. Real dialing stays governed by the telephony settings.
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { Phone, Search, Delete, History, Info, ArrowUpRight, RefreshCw } from 'lucide-vue-next';
const props = defineProps<{
  workspace: string;
  role: string;
  request: (path: string, body?: any, method?: string) => Promise<any>;
  portal: (path: string, body?: any) => Promise<any>;
}>();
const emit = defineEmits<{ openProspect: [value: { id: number; mode: 'edit' | 'call' }] }>();
const admin = computed(() => props.role === 'administrator');
const tab = ref<'compose' | 'history'>(admin.value ? 'history' : 'compose');
const options = ref<{ enabled: boolean; post_associated: boolean } | null>(null);
const query = ref(''),
  matches = ref<any[] | null>(null),
  searching = ref(false),
  error = ref('');
// A typed number is dialed directly; the CRM finds or creates the file behind it.
const canDial = computed(() => isDialableNumber(query.value));
const dialing = ref(false);
const history = ref<any[]>([]),
  count = ref(0),
  page = ref(1),
  state = ref(''),
  caller = ref(''),
  callers = ref<any[]>([]),
  loading = ref(false);
const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '+', '0', '#'];
const states: Record<string, string> = {
  dispatching: 'Envoi en cours',
  accepted: 'Poste joint',
  rejected: 'Échec du poste',
  blocked: 'Bloqué par les contrôles',
  unknown: 'Indéterminé',
};
function when(value: string) {
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(value),
  );
}
const phoneOf = (row: any) => row.phone || row.raw_phone || '';
// Duration reported by the NEWT 541 recording journal once the call line is reconciled.
const journalLabels: Record<string, string> = {
  pending: 'En attente du journal',
  not_found: 'Absent du journal',
  ambiguous: 'À vérifier',
};
function duration(row: any) {
  if (!['accepted', 'unknown'].includes(row.state) || row.journal_status === 'unavailable')
    return '—';
  if (row.journal_status !== 'matched') return journalLabels[row.journal_status] || '—';
  const seconds = row.journal_duration;
  if (seconds == null) return 'Durée non lisible';
  if (seconds < 60) return `${seconds} s`;
  return `${Math.floor(seconds / 60)} min ${String(seconds % 60).padStart(2, '0')} s`;
}
// Counts only, shown when some calls stay unmatched, to tell which matching step loses them.
function diagnosis(result: any) {
  const d = result.diagnostic;
  if (!d || result.matched >= result.checked) return '';
  const gap = d.median_gap_seconds_outside_window;
  return (
    ` Diagnostic : ${d.lines} ligne(s) au journal, ${d.lines_dated_with_number} avec date et numéro lisibles, ` +
    `${d.lines_with_extension} avec un poste. Appels retrouvés par poste : ${d.attempts_same_extension}, ` +
    `par numéro : ${d.attempts_same_number}, par poste et numéro : ${d.attempts_same_extension_and_number}, ` +
    `dans la fenêtre horaire : ${d.attempts_in_time_window}` +
    (gap == null ? '.' : `. Écart médian hors fenêtre : ${gap} s.`)
  );
}
const reconciling = ref(false),
  reconciled = ref('');
const recordingBusy = ref(''),
  recordingRequestId = ref(''),
  recordingUrl = ref(''),
  recordingMessage = ref('');
const recordingAudio = ref<HTMLAudioElement | null>(null);
function setRecordingAudio(element: any) {
  recordingAudio.value = element instanceof HTMLAudioElement ? element : null;
}
async function playRecording(row: any) {
  if (!admin.value || !row.journal_uid || recordingBusy.value) return;
  recordingBusy.value = row.request_id;
  recordingMessage.value = '';
  try {
    if (recordingUrl.value) URL.revokeObjectURL(recordingUrl.value);
    recordingUrl.value = '';
    recordingRequestId.value = row.request_id;
    const blob = await props.portal(`${props.workspace}/call-history/${row.request_id}/recording/`);
    if (!(blob instanceof Blob) || !blob.size)
      throw new Error('Le fournisseur a renvoyé un enregistrement vide.');
    recordingUrl.value = URL.createObjectURL(blob);
    await nextTick();
    try {
      await recordingAudio.value?.play();
      recordingMessage.value = 'Lecture de l’enregistrement en cours.';
    } catch {
      recordingMessage.value =
        'Enregistrement chargé. Appuyez sur Lecture dans le lecteur ci-dessous.';
    }
  } catch (e: any) {
    recordingMessage.value = e?.message || 'Impossible de charger cet enregistrement.';
  } finally {
    recordingBusy.value = '';
  }
}
async function reconcile() {
  reconciling.value = true;
  error.value = '';
  reconciled.value = '';
  try {
    const result = await props.portal(`${props.workspace}/call-history/reconcile/`, {});
    reconciled.value = result.checked
      ? `${result.matched} durée(s) récupérée(s) sur ${result.checked} appel(s) vérifié(s)` +
        (result.ambiguous ? `, ${result.ambiguous} à vérifier` : '') +
        (result.not_found ? `, ${result.not_found} absent(s) du journal` : '') +
        '.' +
        diagnosis(result)
      : 'Aucun appel récent à rapprocher.';
    await loadHistory();
  } catch (e: any) {
    error.value = e.message;
  } finally {
    reconciling.value = false;
  }
}
async function loadOptions() {
  try {
    options.value = await props.portal(`${props.workspace}/calls/options/`);
  } catch {
    options.value = null;
  }
}
async function search() {
  const term = query.value.trim();
  if (!term) return;
  searching.value = true;
  error.value = '';
  try {
    const path = props.workspace === 'assurance' ? 'contacts' : 'work-queue';
    const data = await props.request(`${path}/?search=${encodeURIComponent(term)}`);
    matches.value = data.results.slice(0, 10);
  } catch (e: any) {
    error.value = e.message;
    matches.value = null;
  } finally {
    searching.value = false;
  }
}
async function dial() {
  if (!canDial.value || dialing.value) return;
  dialing.value = true;
  error.value = '';
  try {
    const path = props.workspace === 'assurance' ? 'contacts' : 'work-queue';
    const result = await props.request(`${path}/quick-call/`, { phone: query.value.trim() });
    emit('openProspect', { id: result.id, mode: 'call' });
  } catch (e: any) {
    error.value = e.message;
  } finally {
    dialing.value = false;
  }
}
function submit() {
  if (canDial.value) void dial();
  else void search();
}
function press(key: string) {
  query.value += key;
}
async function loadHistory() {
  loading.value = true;
  error.value = '';
  try {
    const params = new URLSearchParams({ page: String(page.value) });
    if (state.value) params.set('state', state.value);
    if (caller.value) params.set('user_id', caller.value);
    const data = await props.portal(`${props.workspace}/call-history/?${params}`);
    history.value = data.results;
    count.value = data.count;
  } catch (e: any) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}
async function loadCallers() {
  if (!admin.value) return;
  try {
    const data = await props.portal(
      props.workspace === 'assurance'
        ? 'assurance/participants/?role=setter&page=1'
        : 'isolation/setters/?page=1',
    );
    callers.value = data.results;
  } catch {
    callers.value = [];
  }
}
function filter() {
  page.value = 1;
  void loadHistory();
}
function show(next: 'compose' | 'history') {
  tab.value = next;
  if (next === 'history') void loadHistory();
}
onMounted(() => {
  void loadOptions();
  void loadCallers();
  if (tab.value === 'history') void loadHistory();
});
onBeforeUnmount(() => {
  if (recordingUrl.value) URL.revokeObjectURL(recordingUrl.value);
});
</script>

<template>
  <section class="calls">
    <header class="calls-heading">
      <div>
        <h1>Appels</h1>
      </div>
      <button
        class="secondary"
        :disabled="loading"
        @click="
          loadOptions();
          tab === 'history' && loadHistory();
        "
      >
        <RefreshCw :size="16" />Actualiser
      </button>
    </header>
    <div class="calls-topline">
      <div class="calls-tabs" role="tablist" aria-label="Appels">
        <button
          type="button"
          role="tab"
          :aria-selected="tab === 'compose'"
          :class="{ 'is-active': tab === 'compose' }"
          @click="show('compose')"
        >
          <Phone :size="15" />Composer
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="tab === 'history'"
          :class="{ 'is-active': tab === 'history' }"
          @click="show('history')"
        >
          <History :size="15" />{{ admin ? 'Historique de l’équipe' : 'Mon historique' }}
        </button>
      </div>
      <span class="phone-status"
        ><i :class="{ ready: options?.enabled && options?.post_associated }"></i
        >{{
          admin && tab === 'history'
            ? 'Historique de l’équipe'
            : !options
              ? 'Téléphonie à vérifier'
              : options.enabled && options.post_associated
                ? 'Poste associé'
                : 'Préparation des appels'
        }}</span
      >
    </div>
    <p
      v-if="options && (!options.enabled || !options.post_associated)"
      class="calls-notice"
      role="status"
    >
      <Info :size="16" />
      <span v-if="!options.enabled"
        >Les appels réels ne sont pas encore activés pour cet espace. Vous pouvez retrouver vos
        prospects et préparer l’appel depuis leur fiche ; la commande sera refusée tant que la
        téléphonie n’est pas activée.</span
      >
      <span v-else
        >Aucun poste téléphonique n’est associé à votre compte : demandez-le à un
        administrateur.</span
      >
    </p>
    <p v-if="error" role="alert" class="calls-error">{{ error }}</p>
    <p v-if="reconciled" role="status" class="calls-reconciled">{{ reconciled }}</p>
    <div v-if="tab === 'compose'" class="compose-layout">
      <div class="dialer">
        <h2>Quel numéro appeler ?</h2>
        <form class="dialer-input" @submit.prevent="submit">
          <Search :size="18" />
          <input
            v-model="query"
            aria-label="Numéro ou nom du prospect"
            placeholder="Numéro ou nom"
            autocomplete="off"
          />
          <button
            v-if="query"
            type="button"
            class="dialer-erase"
            aria-label="Effacer le dernier caractère"
            @click="query = query.slice(0, -1)"
          >
            <Delete :size="18" />
          </button>
        </form>
        <div class="dialer-pad" aria-label="Pavé numérique">
          <button v-for="key in keys" :key="key" type="button" @click="press(key)">
            {{ key }}
          </button>
        </div>
        <button class="primary dialer-search" :disabled="dialing || !canDial" @click="dial">
          <Phone :size="16" />{{ dialing ? 'Ouverture…' : 'Appeler ce numéro' }}
        </button>
        <button
          class="secondary dialer-search"
          :disabled="searching || !query.trim()"
          @click="search"
        >
          <Search :size="16" />{{ searching ? 'Recherche…' : 'Trouver la fiche' }}
        </button>
        <p class="dialer-hint">
          {{
            workspace === 'assurance'
              ? 'L’appel part dès que vous cliquez.'
              : 'Orvia vous demande de confirmer avant d’appeler.'
          }}
          La fiche de ce numéro s’ouvre, ou elle est créée.
        </p>
      </div>
      <aside
        class="contact-results"
        :class="{ accueil: matches === null }"
        aria-live="polite"
        :aria-busy="searching"
      >
        <h2 v-if="matches">Fiches trouvées</h2>
        <ul v-if="matches" class="dialer-results">
          <li v-for="row in matches" :key="row.id">
            <div>
              <strong>{{ row.name || 'Prospect sans nom' }}</strong>
              <span>{{ phoneOf(row) || 'Numéro non renseigné' }}</span>
            </div>
            <button
              class="primary"
              :disabled="!phoneOf(row)"
              @click="emit('openProspect', { id: row.id, mode: 'call' })"
            >
              <Phone :size="15" />Appeler
            </button>
          </li>
          <li v-if="!matches.length" class="dialer-empty">
            Aucune fiche ne correspond. Les prospects s’ajoutent par import depuis l’écran Prospects
            ; vérifiez le numéro ou cherchez par nom.
          </li>
        </ul>

        <div v-if="matches === null" class="contact-placeholder">
          <p>Vous n’avez que son nom ? Tapez-le, Orvia retrouve sa fiche.</p>
        </div>
      </aside>
    </div>
    <div v-else class="calls-history">
      <header class="history-toolbar">
        <h3>{{ admin ? 'Appels de l’équipe' : 'Mes appels' }}</h3>
        <label
          >Résultat<select v-model="state" @change="filter">
            <option value="">Tous</option>
            <option v-for="(label, key) in states" :key="key" :value="key">{{ label }}</option>
          </select></label
        >
        <button
          v-if="admin"
          type="button"
          class="secondary"
          :disabled="reconciling || loading"
          title="Récupère les durées et identifiants des appels des sept derniers jours dans le journal NEWT 541"
          @click="reconcile"
        >
          <RefreshCw :size="15" />{{
            reconciling ? 'Rapprochement…' : 'Rapprocher le journal NEWT'
          }}
        </button>
        <label v-if="admin"
          >Appelant<select v-model="caller" @change="filter">
            <option value="">Toute l’équipe</option>
            <option v-for="person in callers" :key="person.id" :value="String(person.id)">
              {{ person.name }}
            </option>
          </select></label
        >
      </header>
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Prospect</th>
              <th>Date</th>
              <th v-if="admin">Appelant</th>
              <th>Résultat</th>
              <th>Durée</th>
              <th><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in history" :key="row.request_id">
              <td>{{ row.contact_label || `Fiche n° ${row.contact_id}` }}</td>
              <td data-label="Date">{{ when(row.created_at) }}</td>
              <td v-if="admin" data-label="Appelant">
                {{ row.caller.username }}<small> · poste {{ row.extension }}</small>
              </td>
              <td data-label="Résultat">
                <span :class="['call-state', row.state]">{{ states[row.state] || row.state }}</span>
              </td>
              <td data-label="Durée" :class="['call-duration', row.journal_status]">
                {{ duration(row) }}
              </td>
              <td class="row-action">
                <button
                  v-if="admin && row.journal_uid"
                  class="secondary"
                  :disabled="recordingBusy === row.request_id"
                  @click="playRecording(row)"
                >
                  {{ recordingBusy === row.request_id ? 'Chargement…' : 'Écouter' }}
                </button>
                <button
                  class="secondary"
                  @click="emit('openProspect', { id: row.contact_id, mode: 'edit' })"
                >
                  Ouvrir la fiche<ArrowUpRight :size="14" />
                </button>
                <div
                  v-if="admin && recordingRequestId === row.request_id && recordingMessage"
                  class="recording-inline"
                >
                  <p role="status">{{ recordingMessage }}</p>
                  <audio
                    v-if="recordingUrl"
                    :ref="setRecordingAudio"
                    class="recording-player"
                    controls
                    :src="recordingUrl"
                  />
                </div>
              </td>
            </tr>
            <tr v-if="!history.length">
              <td :colspan="admin ? 6 : 5" class="calls-empty">
                <History :size="28" />
                {{
                  loading
                    ? 'Chargement…'
                    : admin
                      ? 'Aucun appel enregistré pour ces critères.'
                      : 'Aucun appel pour le moment : vos appels lancés depuis une fiche apparaîtront ici.'
                }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <footer class="history-pages">
        <span>{{ count }} appel(s) · page {{ page }}</span
        ><button
          class="secondary"
          :disabled="loading || page === 1"
          @click="
            page--;
            loadHistory();
          "
        >
          Précédent</button
        ><button
          class="secondary"
          :disabled="loading || page * 25 >= count"
          @click="
            page++;
            loadHistory();
          "
        >
          Suivant
        </button>
      </footer>
      <p class="dialer-hint">
        « Poste joint » signifie que votre poste a décroché et que la composition a démarré. La
        durée provient du journal NEWT (heure de Montréal), rapproché par poste, numéro et heure ;
        une durée de quelques secondes signale en général un appel sans conversation.
      </p>
    </div>
  </section>
</template>

<style scoped>
.calls {
  display: grid;
  gap: 24px;
  color: var(--encre);
}
.calls-heading,
.calls-topline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.calls-heading h1 {
  margin: 0;
}
.calls-heading button,
.dialer-search,
.dialer-results button,
.row-action button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.calls-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.calls-tabs button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 9px 18px;
  border: 1px solid var(--trait-champ);
  border-radius: 4px;
  background: #fff;
  color: var(--encre);
  font-size: 15px;
  font-weight: 650;
  cursor: pointer;
}
.calls-tabs button.is-active {
  border-color: var(--encre);
  background: var(--encre);
  color: #fff;
}
.phone-status {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
}
.phone-status i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--corail);
}
.phone-status i.ready {
  background: #23784a;
}
.calls-notice span {
  color: var(--encre);
  font-size: 15px;
}
.calls-notice {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin: 0;
  padding: 14px 16px;
  border-left: 5px solid var(--corail);
  background: var(--rose-pale);
  font-size: 15px;
  line-height: 1.5;
}
.calls-notice svg {
  flex: none;
  margin-top: 3px;
}
.calls-error {
  margin: 0;
  color: var(--rouge-fonce);
  font-weight: 600;
}
.calls-reconciled {
  margin: 0;
  color: #054f31;
}
.compose-layout {
  display: grid;
  grid-template-columns: minmax(340px, 1fr) minmax(0, 1.25fr);
  min-height: 600px;
}
.dialer {
  display: grid;
  gap: 14px;
  align-content: start;
  min-width: 0;
  padding: 32px;
  background: var(--rose);
}
.crm-shell.crm-connected
  .crm-stage
  .amx-main
  .calls
  :is(.dialer h2, .contact-results h2, .history-toolbar h3) {
  margin: 0;
  color: var(--encre);
  font: 800 34px/1 var(--police-titre) !important;
  text-transform: uppercase;
}
.dialer-input {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  border-bottom: 4px solid var(--encre);
}
.dialer-input > svg {
  display: none;
}
.crm-shell.crm-connected .crm-stage .calls .dialer-input input {
  flex: 1;
  width: 100%;
  min-width: 0;
  min-height: 76px;
  padding: 6px 0;
  border: 0;
  border-radius: 0;
  outline: 0;
  background: none !important;
  box-shadow: none;
  color: var(--encre);
  font: 800 54px/1 var(--police-titre) !important;
}
.crm-connected .calls .dialer-input input::placeholder {
  color: var(--encre);
  font: inherit;
  opacity: 0.55;
}
.dialer-input:focus-within {
  border-color: var(--rouge);
}
.dialer-erase {
  display: grid;
  flex: none;
  place-items: center;
  width: 48px;
  height: 48px;
  border: 0;
  background: none;
  color: var(--encre);
  cursor: pointer;
}
.dialer-pad {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.crm-connected .crm-stage .dialer-pad button {
  height: 62px;
  border: 0;
  border-radius: 4px;
  background: #fff;
  color: var(--encre);
  cursor: pointer;
}
.crm-connected .crm-stage .dialer-pad button:is(:hover, :active) {
  background: var(--encre);
  color: #fff;
}
.crm-connected .crm-stage .dialer-search {
  min-height: 48px;
  font-size: 16px;
}
.crm-connected .crm-stage .dialer-search.primary {
  min-height: 62px;
  border-color: var(--rouge);
  background: var(--rouge);
  font: 800 26px/1 var(--police-titre) !important;
  text-transform: uppercase;
}
.crm-connected .crm-stage .dialer-search.primary:hover:not(:disabled) {
  border-color: var(--rouge-fonce);
  background: var(--rouge-fonce);
}
.crm-connected .crm-stage .dialer-search.secondary {
  border-color: var(--encre);
  background: none;
}
.calls button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.dialer-hint {
  max-width: 75ch;
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
}
.contact-results {
  min-width: 0;
  padding: 32px;
  background: var(--rose-pale);
}
.contact-results.accueil {
  display: flex;
  align-items: flex-end;
  padding: 0;
  background: url('./assets/brand/prochain-appel.webp') center 20% / cover no-repeat;
}
.crm-connected .crm-stage .contact-placeholder p {
  max-width: 330px;
  margin: 0;
  padding: 18px 22px;
  background: var(--encre);
  color: #fff;
  font: 800 30px/1.05 var(--police-titre) !important;
  text-transform: uppercase;
}
.dialer-results {
  margin: 20px 0 0;
  padding: 0;
  border-top: 2px solid var(--encre);
  list-style: none;
}
.dialer-results li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 16px 0;
  border-bottom: 1px solid var(--rose);
}
.dialer-results li div {
  display: grid;
  gap: 4px;
  min-width: 0;
}
.dialer-results li strong {
  font: 800 25px/1 var(--police-titre);
  text-transform: uppercase;
  overflow-wrap: anywhere;
}
.dialer-results li span {
  font-size: 15px;
}
.dialer-results li.dialer-empty {
  display: block;
  font-size: 16px;
  line-height: 1.6;
}
.calls-history {
  display: grid;
  gap: 20px;
  min-width: 0;
}
.history-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: 12px;
}
.crm-shell.crm-connected .crm-stage .amx-main .calls .history-toolbar h3 {
  flex: 1;
  align-self: center;
}
.history-toolbar label {
  display: grid;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
}
.calls .history-toolbar select {
  min-width: 175px;
  min-height: 44px;
}
.calls table {
  width: 100%;
  border-collapse: collapse;
}
.crm-connected .crm-stage .calls .table-scroll {
  border: 0;
  border-radius: 0;
}
.crm-connected .crm-stage .calls table th {
  padding: 10px 12px 10px 0;
  border-bottom: 2px solid var(--encre);
  background: none;
  color: var(--encre);
  font-size: 14px !important;
  text-align: left;
}
.crm-connected .crm-stage .calls table td {
  padding: 14px 12px 14px 0;
  border-bottom: 1px solid var(--trait);
  color: var(--encre);
  font-size: 15px !important;
}
.calls table td:first-child:not(.calls-empty) {
  font-weight: 700;
}
.call-state {
  font-weight: 700;
}
.call-state:is(.rejected, .blocked) {
  color: var(--rouge-fonce);
}
.call-state:is(.unknown, .dispatching) {
  color: var(--encre-claire);
}
.call-duration {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.call-duration:is(.pending, .not_found, .ambiguous) {
  color: var(--encre-claire);
}
.row-action {
  text-align: right;
}
.calls td.calls-empty {
  padding: 56px 0;
  font-size: 17px;
  text-align: center;
}
.calls-empty svg {
  display: block;
  margin: 0 auto 14px;
}
.history-pages {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 15px;
}
.history-pages span {
  margin-right: auto;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}
@media (max-width: 860px) {
  .compose-layout {
    grid-template-columns: minmax(0, 1fr);
    min-height: 0;
  }
  .dialer {
    padding: 22px 18px;
  }
  .crm-shell.crm-connected .crm-stage .calls .dialer-input input {
    font-size: 42px !important;
  }
  .contact-results {
    padding: 22px 18px;
  }
  .contact-results.accueil {
    min-height: 300px;
  }
  .crm-shell.crm-connected .crm-stage .amx-main .calls .history-toolbar h3 {
    flex: 1 0 100%;
  }
  .calls thead {
    display: none;
  }
  .calls :is(table, tbody, tr, td) {
    display: block;
    width: 100%;
    min-width: 0 !important;
  }
  .calls tbody tr {
    padding: 16px 0;
    border-bottom: 1px solid var(--trait);
  }
  .crm-connected .crm-stage .calls table td:not(.calls-empty) {
    padding: 3px 0;
    border: 0;
    white-space: normal;
  }
  .crm-connected .crm-stage .calls table td:first-child:not(.calls-empty) {
    font: 800 24px/1.1 var(--police-titre) !important;
    text-transform: uppercase;
  }
  .calls td[data-label]::before {
    content: attr(data-label) ' : ';
    color: var(--encre-claire);
  }
  .calls td.row-action {
    text-align: left;
  }
  .calls .row-action button {
    margin-top: 8px;
  }
  .history-toolbar :is(label, button, select) {
    width: 100%;
  }
}
</style>
