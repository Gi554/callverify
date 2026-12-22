<script setup lang="ts">
import { ref, onMounted } from 'vue';
import AssuranceContactEditor from './AssuranceContactEditor.vue';
import ProspectExport from './ProspectExport.vue';
import {
  Upload,
  Search,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  CheckCircle2,
  X,
  SlidersHorizontal,
  RefreshCw,
  Trash2,
} from 'lucide-vue-next';
const props = defineProps<{
  request: (path: string, body?: any, method?: string) => Promise<any>;
  role: string;
  portal: (path: string, body?: any) => Promise<any>;
  // Open the import screen on arrival (administrators, from « Importer des contacts »).
  autoImport?: boolean;
}>();
const emit = defineEmits<{ imported: [count: number] }>();
const rows = ref<any[]>([]),
  count = ref(0),
  page = ref(1),
  search = ref(''),
  status = ref(''),
  stages = ref<any[]>([]),
  loading = ref(false),
  working = ref(false),
  error = ref('');
const importing = ref(false),
  file = ref<File | null>(null),
  hasHeader = ref(true),
  preview = ref<any>(null),
  report = ref<any>(null),
  history = ref<any[]>([]),
  historyPage = ref(1),
  historyCount = ref(0),
  selected = ref<any>(null),
  selectedListId = ref('');
const mapping = ref<Record<string, string>>({ name: '', phone: '', email: '' });
const customMapping = ref<Record<string, string>>({});
const filterDialog = ref<HTMLDialogElement | null>(null),
  draftStatus = ref('');
function openFilters() {
  draftStatus.value = status.value;
  filterDialog.value?.showModal();
}
function applyFilters() {
  status.value = draftStatus.value;
  page.value = 1;
  filterDialog.value?.close();
  load();
}
let requestId = '';
async function load() {
  loading.value = true;
  try {
    const data = await props.request(
      `contacts/?search=${encodeURIComponent(search.value)}&status=${encodeURIComponent(status.value)}&page=${page.value}`,
    );
    rows.value = data.results;
    count.value = data.count;
  } catch (e: any) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}
async function loadHistory() {
  const data = await props.request('lists/?page=' + historyPage.value);
  history.value = data.results;
  historyCount.value = data.count;
}
async function createList() {
  const name = globalThis.prompt?.('Nom de la nouvelle liste Assurance :', 'Nouvelle liste');
  if (!name?.trim()) return;
  working.value = true;
  error.value = '';
  try {
    const list = await props.request('lists/', { name: name.trim() }, 'POST');
    selectedListId.value = String(list.id);
    await loadHistory();
  } catch (e: any) {
    error.value = e.message;
  } finally {
    working.value = false;
  }
}
async function deleteImport(batch: any) {
  if (
    !globalThis.confirm?.(
      `Supprimer définitivement la liste « ${batch.filename} » et ses contacts ?`,
    )
  )
    return;
  working.value = true;
  error.value = '';
  try {
    await props.request(`imports/${batch.id}/`, undefined, 'DELETE');
    await Promise.all([load(), loadHistory()]);
    report.value = null;
  } catch (e: any) {
    error.value = e.message;
  } finally {
    working.value = false;
  }
}
async function clearList(batch: any) {
  if (!globalThis.confirm?.(`Vider définitivement la liste « ${batch.filename} » ?`)) return;
  working.value = true;
  error.value = '';
  try {
    await props.request(`lists/${batch.id}/clear/`, {}, 'POST');
    await Promise.all([load(), loadHistory()]);
    report.value = null;
  } catch (e: any) {
    error.value = e.message;
  } finally {
    working.value = false;
  }
}
async function openImport() {
  importing.value = true;
  error.value = '';
  try {
    await loadHistory();
  } catch (e: any) {
    error.value = e.message;
  }
}
function resetPreview() {
  customMapping.value = {};
  preview.value = null;
  report.value = null;
  requestId = '';
  mapping.value = { name: '', phone: '', email: '' };
}
function choose(event: Event) {
  file.value = (event.target as HTMLInputElement).files?.[0] || null;
  resetPreview();
}
async function inspect() {
  if (!file.value) return;
  working.value = true;
  error.value = '';
  resetPreview();
  try {
    const body = new FormData();
    body.append('file', file.value);
    body.append('has_header', String(hasHeader.value));
    preview.value = await props.request('imports/', body);
    customMapping.value = Object.fromEntries(
      preview.value.custom_schema.fields.map((f: any) => [f.key, '']),
    );
    requestId = crypto.randomUUID();
  } catch (e: any) {
    error.value = e.message;
  } finally {
    working.value = false;
  }
}
async function confirm() {
  if (!file.value || !preview.value || mapping.value.phone === '') return;
  working.value = true;
  error.value = '';
  try {
    const body = new FormData();
    body.append('file', file.value);
    body.append('has_header', String(hasHeader.value));
    body.append('mode', 'confirm');
    body.append(
      'custom_mapping',
      JSON.stringify(
        Object.fromEntries(
          Object.entries(customMapping.value)
            .filter(([, v]) => v !== '' && v !== undefined)
            .map(([k, v]) => [k, Number(v)]),
        ),
      ),
    );
    body.append('schema_revision', String(preview.value.custom_schema.revision));
    body.append('request_id', requestId);
    if (selectedListId.value) body.append('list_id', selectedListId.value);
    body.append(
      'mapping',
      JSON.stringify(
        Object.fromEntries(
          Object.entries(mapping.value)
            .filter(([, v]) => v !== '')
            .map(([k, v]) => [k, Number(v)]),
        ),
      ),
    );
    report.value = await props.request('imports/', body);
    preview.value = null;
    historyPage.value = 1;
    page.value = 1;
    search.value = '';
    await load();
    emit('imported', count.value);
    await loadHistory();
  } catch (e: any) {
    error.value = e.message;
  } finally {
    working.value = false;
  }
}
function downloadReport(batch: any) {
  const content =
    '\uFEFFLigne;Résultat\r\n' +
    batch.report.map((row: any) => `${row.line};${row.reason.replaceAll(';', ',')}`).join('\r\n');
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `rapport-import-${batch.id}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
async function inspectContact(row: any) {
  error.value = '';
  try {
    selected.value = await props.request('contacts/' + row.id + '/');
  } catch (e: any) {
    error.value = e.message;
  }
}
onMounted(async () => {
  await load();
  if (props.autoImport && props.role === 'administrator') await openImport();
  try {
    stages.value = (await props.request('pipeline/')).stages;
  } catch (e: any) {
    error.value = e.message;
  }
});
const mappingLabels: Record<string, string> = {
  phone: 'Téléphone (requis)',
  name: 'Nom',
  email: 'E-mail',
};
</script>
<template>
  <div class="assurance-contacts">
    <p v-if="error" role="alert" class="error">{{ error }}</p>
    <template v-if="!selected">
      <header class="contact-navigation">
        <h2>Contacts</h2>
        <span class="active-tab">Liste des contacts</span
        ><button v-if="role === 'administrator'" @click="openImport">Imports et historique</button>
        ><ProspectExport
          v-if="role === 'administrator'"
          :request="request"
          path="contacts/export/"
          :filters="{ search, status }"
        />
      </header>
      <div class="contact-list-tabs">
        <button
          :class="{ active: !status }"
          @click="
            status = '';
            page = 1;
            load();
          "
        >
          Tous les contacts</button
        ><span v-if="status" class="filter-chip"
          >{{ stages.find((stage) => stage.key === status)?.label || status
          }}<button
            aria-label="Retirer le filtre de statut"
            @click="
              status = '';
              page = 1;
              load();
            "
          >
            <X :size="13" /></button
        ></span>
      </div>
      <div class="contact-actions">
        <button v-if="role === 'administrator'" class="primary" @click="openImport">
          <Upload :size="16" />Importer
        </button>
        <button
          class="secondary"
          aria-label="Actualiser les contacts"
          :disabled="loading"
          @click="load"
        >
          <RefreshCw :size="16" />
        </button>
        <form
          class="contact-search"
          @submit.prevent="
            page = 1;
            load();
          "
        >
          <Search :size="16" /><input
            v-model="search"
            aria-label="Rechercher un contact"
            placeholder="Nom, téléphone ou e-mail"
          /><button :disabled="loading" aria-label="Lancer la recherche">
            <ChevronRight :size="16" />
          </button>
        </form>
        <button class="secondary" @click="openFilters">
          <SlidersHorizontal :size="16" />Filtres<span v-if="status" class="filter-count">1</span>
        </button>
      </div>
      <div class="contact-list-summary">
        <span>{{ loading ? 'Chargement…' : 'Liste des contacts de votre espace' }}</span
        ><span
          >{{ count }} contacts · Page {{ page }} / {{ Math.max(1, Math.ceil(count / 25)) }}</span
        >
      </div>
    </template>
    <dialog ref="filterDialog" class="contact-filter-drawer" aria-labelledby="contact-filter-title">
      <form @submit.prevent="applyFilters">
        <header>
          <div>
            <h3 id="contact-filter-title">Filtres</h3>
            <p>Affiner la liste des contacts</p>
          </div>
          <button
            type="button"
            class="secondary"
            aria-label="Fermer les filtres"
            @click="filterDialog?.close()"
          >
            <X :size="18" />
          </button>
        </header>
        <label
          >Statut commercial<select v-model="draftStatus">
            <option value="">Tous les statuts</option>
            <option v-for="stage in stages" :key="stage.key" :value="stage.key">
              {{ stage.label }}{{ stage.active ? '' : ' (archivé)' }}
            </option>
          </select></label
        >
        <footer>
          <button type="button" class="secondary" @click="draftStatus = ''">Réinitialiser</button
          ><button class="primary">Appliquer</button>
        </footer>
      </form>
    </dialog>
    <section
      v-if="importing"
      class="import-panel"
      aria-label="Import des contacts Assurance"
      :aria-busy="working"
    >
      <div class="contacts-toolbar">
        <h3><FileSpreadsheet :size="20" />Import Assurance</h3>
        <span v-if="working" class="busy-indicator" role="status">Traitement en cours…</span>
        <button
          v-if="role === 'administrator'"
          class="secondary"
          :disabled="working"
          @click="createList"
        >
          Nouvelle liste
        </button>
        <button
          class="secondary"
          :disabled="working"
          @click="
            importing = false;
            resetPreview();
          "
        >
          <X :size="16" />Fermer
        </button>
      </div>
      <p class="subtle">
        Les valeurs sont conservées telles que lues. Les doublons de numéro sont rejetés avant la
        création des fiches, y compris ceux déjà présents dans le CRM. Aucun contrôle téléphonique
        n’est lancé.
      </p>
      <div class="import-options">
        <label v-if="role === 'administrator'"
          >Liste cible<select v-model="selectedListId" :disabled="working">
            <option value="">Créer une liste automatiquement</option>
            <option v-for="batch in history" :key="batch.id" :value="String(batch.id)">
              {{ batch.filename }}
            </option>
          </select></label
        >
        <label
          >Fichier CSV ou Excel<input
            type="file"
            accept=".csv,.xlsx"
            :disabled="working"
            @change="choose" /></label
        ><label class="checkbox-label"
          ><input
            v-model="hasHeader"
            type="checkbox"
            :disabled="working"
            @change="resetPreview"
          />La première ligne contient les titres</label
        ><button class="secondary" :disabled="!file || working" @click="inspect">
          {{ working ? 'Traitement…' : 'Prévisualiser' }}
        </button>
      </div>
      <small
        >5 Mo, 10 000 lignes et 100 colonnes maximum. Excel : première feuille uniquement. Les
        cellules sont lues, sans reprise de la mise en forme.</small
      >
      <template v-if="preview"
        ><h4>Associer les colonnes · {{ preview.total }} ligne(s)</h4>
        <p v-if="preview.sheet" class="subtle">{{ preview.sheet }}</p>
        <div class="import-mapping">
          <label v-for="field in ['phone', 'name', 'email']" :key="field"
            >{{ mappingLabels[field]
            }}<select v-model="mapping[field]" :disabled="working">
              <option value="">
                {{ field === 'phone' ? 'Choisir une colonne' : 'Ne pas importer ce champ' }}
              </option>
              <option
                v-for="column in preview.columns"
                :key="column.index"
                :value="String(column.index)"
              >
                {{ column.index + 1 }} · {{ column.label }}
              </option>
            </select></label
          >
        </div>
        <p>
          Champs métier facultatifs à importer : dès qu’un champ est associé, les obligations de
          tous les champs actifs s’appliquent. Sans association métier, l’import brut reste
          inchangé. Booléens : oui/non, true/false ou 1/0 ; dates : AAAA-MM-JJ (cellules Excel date
          à minuit acceptées). Aucun partage conseiller supplémentaire n’est activé par l’import.
        </p>
        <div class="import-mapping">
          <label
            v-for="field in preview.custom_schema.fields.filter((f: any) => f.active)"
            :key="field.key"
            >{{ field.label }} · {{ field.type }}{{ field.required ? ' · obligatoire' : ''
            }}{{ field.advisor_visible ? ' · visible au conseiller' : ''
            }}<select v-model="customMapping[field.key]" :disabled="working">
              <option value="">Ne pas importer ce champ</option>
              <option
                v-for="column in preview.columns"
                :key="column.index"
                :value="String(column.index)"
              >
                {{ column.index + 1 }} · {{ column.label }}
              </option>
            </select></label
          >
        </div>
        <div class="table-scroll preview-table">
          <table>
            <thead>
              <tr>
                <th>Ligne</th>
                <th v-for="column in preview.columns" :key="column.index">{{ column.label }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in preview.rows" :key="row.line">
                <td>{{ row.line }}</td>
                <td v-for="(value, index) in row.values" :key="index">{{ value }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="subtle">
          Aperçu des cinq premières lignes. Les lignes sans téléphone ou dont un champ dépasse la
          taille acceptée seront signalées dans le rapport.
        </p>
        <button class="primary" :disabled="working || mapping.phone === ''" @click="confirm">
          <CheckCircle2 :size="17" />{{ working ? 'Import en cours…' : 'Confirmer l’import' }}
        </button></template
      >
      <div v-if="report" role="status" class="import-result">
        <h4>Import terminé</h4>
        <p>
          {{ report.imported }} contact(s) importé(s) · {{ report.rejected }} ligne(s) rejetée(s)
          sur {{ report.total }}
        </p>
        <button v-if="report.rejected" class="secondary" @click="downloadReport(report)">
          Télécharger les lignes à corriger
        </button>
        <ul v-if="report.rejected">
          <li v-for="row in report.report.slice(0, 10)" :key="row.line">
            Ligne {{ row.line }} : {{ row.reason }}
          </li>
        </ul>
        <small v-if="report.rejected > 10"
          >Le rapport téléchargé contient toutes les lignes rejetées.</small
        >
      </div>
      <h4>Historique des imports</h4>
      <p v-if="!history.length" class="subtle">Aucun import enregistré.</p>
      <div v-else class="import-history">
        <div v-for="batch in history" :key="batch.id" class="history-item">
          <button class="history-item-main" @click="report = batch">
            <span
              >{{ batch.filename
              }}<small>{{ new Date(batch.created_at).toLocaleString('fr-FR') }}</small></span
            ><span>{{ batch.imported }} importé(s) · {{ batch.rejected }} rejetée(s)</span>
          </button>
          <button
            v-if="role === 'administrator'"
            class="secondary history-item-delete"
            :disabled="working"
            @click="clearList(batch)"
          >
            Vider
          </button>
          <button
            v-if="role === 'administrator'"
            class="secondary history-item-delete"
            :disabled="working"
            :aria-label="`Supprimer ${batch.filename}`"
            @click="deleteImport(batch)"
          >
            <Trash2 :size="15" />Supprimer
          </button>
        </div>
      </div>
      <div v-if="historyCount > 20" class="contacts-pagination">
        <button
          class="secondary"
          :disabled="historyPage === 1"
          @click="
            historyPage--;
            loadHistory().catch((e) => (error = e.message));
          "
        >
          Précédent</button
        ><span>Page {{ historyPage }}</span
        ><button
          class="secondary"
          :disabled="historyPage * 20 >= historyCount"
          @click="
            historyPage++;
            loadHistory().catch((e) => (error = e.message));
          "
        >
          Suivant
        </button>
      </div>
    </section>
    <AssuranceContactEditor
      v-if="selected"
      :key="selected.id"
      :contact="selected"
      :portal="portal"
      :request="request"
      :role="role"
      @close="selected = null"
      @changed="load"
    />
    <div v-show="!selected" class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Contact</th>
            <th>Téléphone fourni</th>
            <th>E-mail</th>
            <th>Statut</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.id">
            <td>
              <button class="crm-contact-link" :disabled="!!selected" @click="inspectContact(row)">
                <span class="crm-contact-avatar">{{
                  (row.name || '?').slice(0, 1).toUpperCase()
                }}</span
                ><strong>{{ row.name || 'Sans nom' }}</strong>
              </button>
            </td>
            <td>{{ row.phone }}</td>
            <td>{{ row.email || '—' }}</td>
            <td>
              <span class="contact-status">{{ row.status_label || row.status }}</span>
            </td>
            <td>
              <button class="secondary" :disabled="!!selected" @click="inspectContact(row)">
                Voir la fiche
              </button>
            </td>
          </tr>
          <tr v-if="!rows.length">
            <td colspan="5">
              {{ loading ? 'Chargement…' : 'Aucun contact dans votre périmètre.' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-show="!selected" class="contacts-pagination">
      <span>{{ count }} contact(s) · page {{ page }}</span
      ><button
        class="secondary"
        :disabled="loading || page === 1"
        @click="
          page--;
          load();
        "
      >
        <ChevronLeft :size="16" />Précédent</button
      ><button
        class="secondary"
        :disabled="loading || page * 25 >= count"
        @click="
          page++;
          load();
        "
      >
        Suivant<ChevronRight :size="16" />
      </button>
    </div>
  </div>
</template>
<style scoped>
.assurance-contacts {
  margin-top: 30px;
}
.contacts-toolbar,
.contacts-toolbar form,
.contacts-pagination {
  display: flex;
  align-items: end;
  gap: 12px;
  flex-wrap: wrap;
}
.contacts-toolbar {
  justify-content: space-between;
  margin-bottom: 24px;
}
.contacts-toolbar form label {
  min-width: 240px;
}
.contacts-toolbar h3 {
  display: flex;
  gap: 10px;
  align-items: center;
  margin: 0;
}
.import-panel,
.contact-detail {
  border: 1px solid var(--trait);
  border-radius: 16px;
  background: var(--fond);
  padding: 24px;
  margin-bottom: 28px;
}
.import-options,
.import-mapping {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  align-items: end;
  margin: 24px 0;
}
.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 400;
}
.checkbox-label input {
  width: auto;
}
.import-panel select {
  padding: 12px;
  border: 1px solid var(--trait);
  border-radius: 10px;
  background: white;
  max-width: 100%;
}
.preview-table {
  max-height: 300px;
  margin: 20px 0;
}
.preview-table td {
  min-width: 130px;
  max-width: 260px;
  overflow-wrap: anywhere;
}
.import-result {
  background: var(--fond-fonce);
  border-radius: 12px;
  padding: 18px;
  margin: 24px 0;
}
.import-result li {
  margin: 8px 0;
}
.import-history {
  display: grid;
  gap: 8px;
}
.history-item {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  padding: 16px;
  background: #fff;
  border: 1px solid var(--trait);
  border-radius: 10px;
}
.history-item-main {
  flex: 1;
  display: flex;
  justify-content: space-between;
  gap: 15px;
  text-align: left;
  border: 0;
  background: none;
  color: inherit;
  cursor: pointer;
  padding: 0;
}
.history-item-main small {
  display: block;
  margin-top: 4px;
  color: var(--encre-claire);
}
.history-item-delete {
  flex: 0 0 auto;
}
.contacts-pagination {
  align-items: center;
  justify-content: end;
  margin-top: 20px;
}
.contacts-pagination > span:first-child {
  margin-right: auto;
  color: var(--encre-claire);
}
.contact-status {
  background: var(--fond-fonce);
  color: var(--encre);
  border-radius: 7px;
  padding: 5px 9px;
  white-space: nowrap;
}
.contact-detail dl {
  display: grid;
  grid-template-columns: 150px 1fr;
  gap: 16px;
}
.contact-detail dd {
  margin: 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.assurance-contacts td {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.assurance-contacts button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
@media (max-width: 750px) {
  .import-options,
  .import-mapping {
    grid-template-columns: 1fr;
  }
  .import-panel,
  .contact-detail {
    padding: 16px;
  }
  .history-item {
    flex-direction: column;
  }
  .contact-detail dl {
    grid-template-columns: 1fr;
    gap: 8px;
  }
}
.crm-contact-link {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 0;
  background: none;
  padding: 0;
  color: var(--encre);
  text-align: left;
  cursor: pointer;
}
.crm-contact-link strong {
  font-size: 12px;
  font-weight: 600;
}
.crm-contact-avatar {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--rose-pale);
  color: var(--encre);
  flex-shrink: 0;
}
.crm-contact-link:hover strong {
  text-decoration: underline;
}
</style>
<style scoped>
.assurance-contacts {
  margin: 0 !important;
}
.contact-navigation {
  display: flex;
  align-items: center;
  gap: 28px;
  background: #fff;
  padding: 0 24px;
  border-bottom: 1px solid var(--trait);
  min-height: 64px;
}
.contact-navigation h2 {
  font-size: 19px;
  margin: 0;
  color: var(--encre);
}
.contact-navigation button {
  border: 0;
  background: none;
  color: var(--encre-claire);
  cursor: pointer;
  font-size: 13px;
  padding: 23px 0;
}
.active-tab {
  font-size: 13px;
  color: var(--encre);
  border-bottom: 2px solid var(--encre);
  align-self: stretch;
  display: flex;
  align-items: center;
}
.contact-list-tabs {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 0 24px;
  min-height: 54px;
  border-bottom: 1px solid var(--trait);
  background: var(--fond);
}
.contact-list-tabs > button {
  border: 0;
  background: none;
  padding: 17px 0;
  cursor: pointer;
  color: var(--encre-claire);
  font-size: 12px;
}
.contact-list-tabs > button.active {
  border-bottom: 3px solid var(--encre);
  color: var(--encre);
}
.contact-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 24px;
  background: var(--fond);
}
.contact-search {
  margin-left: auto;
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
  background: white;
  border: 1px solid var(--trait);
  border-radius: 5px;
  padding: 0 10px;
  min-width: 280px;
}
.contact-search input {
  border: 0 !important;
  padding: 9px 0 !important;
  outline-offset: 2px;
  font-size: 12px !important;
  min-width: 0;
}
.contact-search button {
  background: none;
  border: 0;
  color: var(--encre-claire);
  cursor: pointer;
}
.contact-list-summary {
  display: flex;
  justify-content: space-between;
  padding: 10px 24px;
  background: var(--rose-pale);
  color: var(--encre-claire);
  font-size: 11px;
}
.filter-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--encre);
  background: var(--rose-pale);
  border-radius: 14px;
  padding: 5px 10px;
}
.filter-chip button {
  border: 0;
  background: none;
  display: flex;
  color: inherit;
  cursor: pointer;
}
.filter-count {
  background: var(--encre);
  color: white;
  border-radius: 50%;
  padding: 1px 5px;
  font-size: 10px;
}
.contact-filter-drawer {
  position: fixed;
  inset: 0 0 0 auto;
  margin: 0;
  width: min(370px, 100vw);
  max-width: 100vw;
  height: 100dvh;
  max-height: 100dvh;
  border: 0;
  padding: 0;
  box-shadow: -8px 0 35px #24364e24;
  color: var(--encre);
}
.contact-filter-drawer::backdrop {
  background: #182b4255;
}
.contact-filter-drawer form {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  gap: 24px;
}
.contact-filter-drawer header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22px;
  border-bottom: 1px solid var(--trait);
}
.contact-filter-drawer h3 {
  margin: 0;
  font-size: 17px;
}
.contact-filter-drawer p {
  font-size: 12px;
  color: var(--encre-claire);
  margin: 6px 0 0;
}
.contact-filter-drawer label {
  margin: 0 22px;
  display: grid;
  gap: 10px;
  font-size: 13px;
}
.contact-filter-drawer select {
  width: 100%;
  padding: 12px;
  border: 1px solid var(--trait);
  border-radius: 5px;
  background: var(--fond);
}
.contact-filter-drawer footer {
  margin-top: auto;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 22px;
  border-top: 1px solid var(--trait);
}
.contacts-pagination {
  padding: 16px 24px;
  margin: 0;
  background: white;
}
.assurance-contacts > .table-scroll {
  border: 0;
  border-radius: 0;
  background: white;
}
.assurance-contacts > .table-scroll td {
  height: 54px;
  padding: 10px 24px !important;
  font-size: 12px;
}
.assurance-contacts > .table-scroll th {
  padding: 12px 24px !important;
  background: #fff !important;
  font-size: 11px;
}
.assurance-contacts > .table-scroll tr:hover td {
  background: var(--fond);
}
.contact-status {
  background: var(--rose-pale);
  color: var(--encre);
  border-radius: 14px;
  font-size: 11px;
}
.import-panel {
  margin: 20px;
}
.busy-indicator {
  color: var(--encre);
  font-weight: 600;
  animation: crm-pulse 1.2s ease-in-out infinite;
}
@keyframes crm-pulse {
  50% {
    opacity: 0.45;
  }
}
@media (max-width: 800px) {
  .contact-actions {
    flex-wrap: wrap;
    padding: 12px;
  }
  .contact-search {
    order: 3;
    width: 100%;
    min-width: 0;
  }
  .contact-navigation {
    gap: 16px;
    padding: 0 12px;
  }
  .contact-navigation button {
    font-size: 11px;
  }
  .contact-list-summary {
    padding: 10px 12px;
  }
}
</style>
