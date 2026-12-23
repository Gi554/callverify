<script setup lang="ts">
import { inject, computed, onMounted, ref } from 'vue';
import { Download, FileUp, Plus, RefreshCw, Search, ShieldCheck } from 'lucide-vue-next';
import type { Confirmer } from './confirmation';
const confirmer = inject<Confirmer>('confirmer', async (message) => window.confirm(message));

const props = defineProps<{
  request: (path: string, body?: any, method?: string) => Promise<any>;
}>();
const tab = ref<'lists' | 'import' | 'results' | 'exports'>('lists'),
  loading = ref(false),
  error = ref(''),
  clearResult = ref('');
const campaigns = ref<any[]>([]),
  imports = ref<any[]>([]),
  results = ref<any[]>([]),
  exportsList = ref<any[]>([]);
const selected = ref(''),
  search = ref(''),
  file = ref<File | null>(null),
  preview = ref<any>(null);
const draft = ref({ name: '', purpose: '', source: '', budget: 0 }),
  mapping = ref({
    phone: '',
    name: '',
    first_name: '',
    last_name: '',
    address: '',
    city: '',
    postal_code: '',
    email: '',
    reference: '',
  });
const importFields = [
  ['phone', 'Téléphone'],
  ['name', 'Nom complet'],
  ['first_name', 'Prénom'],
  ['last_name', 'Nom de famille'],
  ['address', 'Adresse complète'],
  ['city', 'Ville'],
  ['postal_code', 'Code postal'],
  ['email', 'Courriel'],
  ['reference', 'Référence'],
] as const;
const previewFields = computed(() => importFields.filter(([key]) => mapping.value[key]));
function changeMapping(key: (typeof importFields)[number][0]) {
  if (key === 'name' && mapping.value.name) {
    mapping.value.first_name = '';
    mapping.value.last_name = '';
  } else if ((key === 'first_name' || key === 'last_name') && mapping.value[key]) {
    mapping.value.name = '';
  }
}
const lineLabel = (value: string) =>
  (
    ({ reachable: 'Joignable', unreachable: 'Non joignable', unknown: 'Indéterminée' }) as Record<
      string,
      string
    >
  )[value] || 'Indéterminée';
function message(value: any) {
  return value?.message || String(value || 'Une erreur est survenue');
}
async function run(work: () => Promise<void>) {
  loading.value = true;
  error.value = '';
  try {
    await work();
  } catch (err: any) {
    error.value = message(err);
  } finally {
    loading.value = false;
  }
}
async function load() {
  await run(async () => {
    const [campaignData, importData, resultData, exportData] = await Promise.all([
      props.request('qualification/'),
      props.request('qualification/imports/'),
      props.request('qualification/results/'),
      props.request('qualification/exports/'),
    ]);
    campaigns.value = campaignData.results || campaignData;
    imports.value = importData.results || importData;
    results.value = resultData.results || resultData;
    exportsList.value = exportData.results || exportData;
    if (!selected.value && campaigns.value[0]) selected.value = String(campaigns.value[0].id);
  });
}
async function createCampaign() {
  await run(async () => {
    await props.request('qualification/', draft.value);
    draft.value = { name: '', purpose: '', source: '', budget: 0 };
    await load();
  });
}
async function upload() {
  await run(async () => {
    if (!selected.value || !file.value)
      throw new Error('Choisissez une liste et un fichier CSV ou XLSX');
    const body = new FormData();
    body.append('campaign', selected.value);
    body.append('file', file.value);
    preview.value = await props.request('qualification/imports/', body);
    for (const [key] of importFields) {
      mapping.value[key] = preview.value.suggested_mapping?.[key] || '';
    }
  });
}
async function confirm() {
  await run(async () => {
    if (!preview.value) throw new Error('Importez un fichier avant de confirmer');
    await props.request(`qualification/imports/${preview.value.id}/confirm/`, {
      mapping: { ...mapping.value },
    });
    resetImport();
    tab.value = 'lists';
    await load();
  });
}
function resetImport() {
  preview.value = null;
  file.value = null;
}
async function lookup(id: number) {
  await run(async () => {
    await props.request(`qualification/${id}/lookup/`, {});
    await load();
  });
}
async function deleteCampaign(campaign: any) {
  if (
    !(await confirmer(
      `Supprimer définitivement la liste « ${campaign.name} » et ses prospects ?`,
      'Supprimer',
    ))
  )
    return;
  await run(async () => {
    await props.request(`qualification/${campaign.id}/`, undefined, 'DELETE');
    if (selected.value === String(campaign.id)) selected.value = '';
    await load();
  });
}
async function clearCampaign(campaign: any) {
  if (
    !(await confirmer(
      `Vider la liste « ${campaign.name} » ? Seules les fiches non traitées seront supprimées. Les fiches traitées ou en cours seront conservées.`,
      'Vider la liste',
    ))
  )
    return;
  await run(async () => {
    clearResult.value = '';
    const result = await props.request(`qualification/${campaign.id}/clear/`, {}, 'POST');
    clearResult.value = `« ${campaign.name} » : ${result.deleted} fiche(s) supprimée(s), ${result.retained} conservée(s).`;
    await load();
  });
}
async function exportResults() {
  await run(async () => {
    if (!selected.value) throw new Error('Choisissez une liste');
    await props.request('qualification/exports/', {
      campaign: Number(selected.value),
      format: 'xlsx',
    });
    tab.value = 'exports';
    await load();
  });
}
async function download(job: any) {
  await run(async () => {
    const blob = await props.request(`qualification/exports/${job.id}/download/`);
    const url = URL.createObjectURL(blob),
      link = document.createElement('a');
    link.href = url;
    link.download = `qualification-isolation-${job.id}.${job.format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}
function chooseFile(event: Event) {
  file.value = (event.target as HTMLInputElement).files?.[0] || null;
}
function focusCreate() {
  (globalThis.document?.querySelector('.new-campaign input') as HTMLInputElement | null)?.focus();
}
onMounted(load);
</script>
<template>
  <section class="qualification">
    <header class="qualification-tabs">
      <button
        v-for="item in [
          { id: 'lists', label: 'Listes' },
          { id: 'import', label: 'Importer' },
          { id: 'results', label: 'Résultats' },
          { id: 'exports', label: 'Exports' },
        ]"
        :key="item.id"
        :class="{ active: tab === item.id }"
        @click="tab = item.id as any"
      >
        {{ item.label }}
      </button>
    </header>
    <p class="qualification-intro">
      <ShieldCheck :size="16" /> Processus Isolation : importez, contrôlez avec Lookup, puis
      exploitez ou exportez les résultats. Aucun appel n’est lancé depuis cet écran.
    </p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <p v-if="clearResult" role="status">{{ clearResult }}</p>
    <div class="qualification-toolbar">
      <label class="search"
        ><Search :size="16" /><input v-model="search" placeholder="Rechercher une liste…" /></label
      ><button class="secondary" :disabled="loading" @click="load">
        <RefreshCw :size="16" :class="{ spin: loading }" />Actualiser</button
      ><button v-if="tab === 'lists'" class="primary" :disabled="loading" @click="focusCreate">
        <Plus :size="16" />Créer une liste</button
      ><button
        v-if="tab === 'lists'"
        class="secondary"
        :disabled="loading || !campaigns.length"
        @click="tab = 'import'"
      >
        <FileUp :size="16" />Importer des contacts</button
      ><button
        v-if="tab === 'results'"
        class="primary"
        :disabled="loading || !selected"
        @click="exportResults"
      >
        <Download :size="16" />Exporter Excel
      </button>
    </div>

    <template v-if="tab === 'lists'">
      <form class="new-campaign" @submit.prevent="createCampaign">
        <label
          >Nom de la liste<input
            v-model.trim="draft.name"
            required
            maxlength="200"
            placeholder="Ex. Leads Québec – novembre" /></label
        ><label
          >Source<input
            v-model.trim="draft.source"
            maxlength="250"
            placeholder="Ex. Salon, formulaire, fichier client" /></label
        ><label
          >Budget Lookup (CAD)<input
            v-model.number="draft.budget"
            type="number"
            min="0"
            step="0.0001" /></label
        ><button class="primary" :disabled="loading"><Plus :size="16" />Créer la liste</button>
      </form>
      <div class="qualification-table">
        <table>
          <thead>
            <tr>
              <th>Liste</th>
              <th>Import / vérification</th>
              <th>État</th>
              <th>Budget</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="campaign in campaigns.filter((row) =>
                row.name.toLowerCase().includes(search.toLowerCase()),
              )"
              :key="campaign.id"
            >
              <td>
                <strong>{{ campaign.name }}</strong
                ><small>{{ campaign.source || 'Source non renseignée' }}</small>
              </td>
              <td>
                <strong>{{ campaign.progress.checked }} / {{ campaign.progress.total }}</strong
                ><small
                  >{{ campaign.progress.pending }} en attente ·
                  {{ campaign.progress.errors }} erreur(s)</small
                ><span class="progress"
                  ><i :style="{ width: campaign.progress.percent + '%' }"></i
                ></span>
              </td>
              <td>
                <span
                  :class="[
                    'crm-badge',
                    campaign.status === 'completed'
                      ? 'positive'
                      : campaign.status === 'active'
                        ? 'warning'
                        : 'neutral',
                  ]"
                  >{{
                    campaign.status === 'draft'
                      ? 'À préparer'
                      : campaign.status === 'active'
                        ? 'En cours'
                        : campaign.status === 'completed'
                          ? 'Terminé'
                          : campaign.status
                  }}</span
                >
              </td>
              <td>{{ campaign.spent }} / {{ campaign.budget }}</td>
              <td class="actions">
                <button
                  class="text-button"
                  :disabled="loading || !campaign.progress.total"
                  @click="lookup(campaign.id)"
                >
                  Lancer Lookup</button
                ><button
                  class="text-button"
                  @click="
                    if (selected !== String(campaign.id)) resetImport();
                    selected = String(campaign.id);
                    tab = 'import';
                  "
                >
                  Importer</button
                ><button
                  class="text-button"
                  :disabled="loading || !campaign.progress.total"
                  @click="clearCampaign(campaign)"
                >
                  Vider</button
                ><button
                  class="text-button danger-button"
                  :disabled="loading"
                  @click="deleteCampaign(campaign)"
                >
                  Supprimer
                </button>
              </td>
            </tr>
            <tr v-if="!campaigns.length">
              <td colspan="5">
                Créez une première liste pour démarrer le parcours de qualification.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <form
      v-else-if="tab === 'import'"
      class="import-panel"
      :aria-busy="loading"
      @submit.prevent="preview ? confirm() : upload()"
    >
      <h3><FileUp :size="20" />Importer une liste dans Isolation</h3>
      <p v-if="loading" class="busy-indicator" role="status">Traitement en cours…</p>
      <p>
        Associez la colonne téléphone et les coordonnées à utiliser dans les fiches. Les autres
        colonnes restent conservées avec l’import.
      </p>
      <label
        >Liste cible<select v-model="selected" :disabled="!!preview || loading" required>
          <option value="" disabled>Choisir une liste</option>
          <option v-for="campaign in campaigns" :key="campaign.id" :value="String(campaign.id)">
            {{ campaign.name }}
          </option>
        </select></label
      ><label v-if="!preview"
        >Fichier CSV ou XLSX<input
          type="file"
          accept=".csv,.xlsx"
          required
          @change="chooseFile" /></label
      ><template v-else
        ><p>
          <strong>{{ preview.rows }}</strong> ligne(s) détectée(s). Vérifiez les colonnes avant
          confirmation.
        </p>
        <p>Choisissez une colonne de nom complet ou associez le prénom et le nom séparément.</p>
        <fieldset class="mapping" :disabled="loading">
          <label v-for="[key, label] in importFields" :key="key">
            {{ label }}
            <select v-model="mapping[key]" :required="key === 'phone'" @change="changeMapping(key)">
              <option value="" :disabled="key === 'phone'">
                {{ key === 'phone' ? 'Choisir la colonne téléphone' : '— Ne pas associer —' }}
              </option>
              <option v-for="header in preview.headers" :key="header" :value="header">
                {{ header }}
              </option>
            </select>
          </label>
        </fieldset>
        <div v-if="previewFields.length" class="preview">
          <table>
            <caption>
              Aperçu des colonnes sélectionnées
            </caption>
            <thead>
              <tr>
                <th v-for="[key, label] in previewFields" :key="key" scope="col">{{ label }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in preview.preview.slice(0, 3)" :key="index">
                <td v-for="[key] in previewFields" :key="key">{{ row[mapping[key]] || '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Les coordonnées vides et les courriels ou codes postaux invalides restent vides sur la
          fiche.
        </p>
        <button type="button" class="secondary" :disabled="loading" @click="resetImport">
          Changer de fichier
        </button> </template
      ><button class="primary" :disabled="loading">
        {{
          loading
            ? 'Traitement en cours…'
            : preview
              ? 'Confirmer l’import'
              : 'Apercevoir le fichier'
        }}
      </button>
    </form>

    <div v-else-if="tab === 'results'" class="qualification-table">
      <table>
        <thead>
          <tr>
            <th>Contact</th>
            <th>Numéro</th>
            <th>Validité</th>
            <th>État de la ligne</th>
            <th>Liste</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in results" :key="row.id">
            <td>
              <strong>{{ row.name || 'Sans nom' }}</strong
              ><small>{{ row.reference || '—' }}</small>
            </td>
            <td>{{ row.e164 || row.raw_phone }}</td>
            <td>
              <span :class="['crm-badge', row.validity === 'valid' ? 'positive' : 'negative']">{{
                row.validity === 'valid' ? 'Format valide' : 'Format invalide'
              }}</span>
            </td>
            <td>
              <span
                :class="[
                  'crm-badge',
                  row.line_status === 'reachable'
                    ? 'positive'
                    : row.line_status === 'unreachable'
                      ? 'negative'
                      : 'warning',
                ]"
                >{{ lineLabel(row.line_status) }}</span
              >
            </td>
            <td>{{ row.campaign }}</td>
          </tr>
          <tr v-if="!results.length">
            <td colspan="5">Aucun résultat dans les listes Isolation.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-else class="qualification-table">
      <table>
        <thead>
          <tr>
            <th>Liste</th>
            <th>Format</th>
            <th>État</th>
            <th>Disponibilité</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="job in exportsList" :key="job.id">
            <td>{{ job.campaign }}</td>
            <td>{{ job.format.toUpperCase() }}</td>
            <td>
              <span class="crm-badge neutral">{{ job.status }}</span>
            </td>
            <td>
              {{
                job.expires_at
                  ? new Date(job.expires_at).toLocaleString('fr-CA', {
                      timeZone: 'America/Toronto',
                    })
                  : '—'
              }}
            </td>
            <td>
              <button
                v-if="job.status === 'completed'"
                class="text-button"
                :disabled="loading"
                @click="download(job)"
              >
                Télécharger
              </button>
            </td>
          </tr>
          <tr v-if="!exportsList.length">
            <td colspan="5">Aucun export demandé.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
<style scoped>
.qualification {
  min-height: 520px;
}
.qualification-tabs {
  display: flex;
  gap: 24px;
  border-bottom: 1px solid var(--trait);
  padding: 0 20px;
}
.qualification-tabs button {
  background: transparent;
  border: 0;
  padding: 15px 1px 12px;
  color: var(--encre-claire);
  font-weight: 650;
  cursor: pointer;
}
.qualification-tabs button.active {
  color: var(--encre);
  border-bottom: 3px solid var(--encre);
}
.qualification-intro {
  display: flex;
  gap: 8px;
  align-items: center;
  background: var(--rose-pale);
  color: var(--encre-claire);
  padding: 12px 20px;
  margin: 0;
  font-size: 13px;
}
.qualification-toolbar {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 18px 20px;
  border-bottom: 1px solid var(--trait);
}
.search {
  display: flex;
  align-items: center;
  gap: 7px;
  border: 1px solid var(--trait);
  border-radius: 5px;
  padding: 0 9px;
  min-width: 250px;
}
.search input {
  border: 0 !important;
  padding: 8px 0 !important;
  outline: 0;
  background: transparent;
}
.new-campaign {
  display: grid;
  grid-template-columns: 1.2fr 1fr 150px auto;
  gap: 12px;
  padding: 18px 20px;
  background: var(--fond);
  border-bottom: 1px solid var(--trait);
}
.new-campaign label,
.import-panel label,
.mapping label {
  display: grid;
  gap: 6px;
  font-size: 12px;
  font-weight: 650;
  color: var(--encre-claire);
}
.new-campaign input,
.import-panel input,
.import-panel select {
  border: 1px solid var(--trait);
  border-radius: 5px;
  padding: 9px;
  background: white;
}
.qualification-table {
  overflow: auto;
}
.qualification-table table {
  border-collapse: collapse;
  width: 100%;
  min-width: 760px;
}
.qualification-table th {
  text-align: left;
  text-transform: none;
  font-size: 11px;
  font-weight: 650;
  color: var(--encre-claire);
  background: var(--fond);
  padding: 13px 20px;
  border-bottom: 1px solid var(--trait);
}
.qualification-table td {
  padding: 14px 20px;
  border-bottom: 1px solid var(--trait);
  font-size: 13px;
  vertical-align: middle;
}
.qualification-table small {
  display: block;
  color: var(--encre-claire);
  margin-top: 4px;
}
.actions {
  white-space: nowrap;
}
.text-button {
  border: 0;
  background: transparent;
  color: var(--encre);
  padding: 5px;
  cursor: pointer;
  font-weight: 650;
  text-decoration: none;
}
.text-button:disabled {
  color: var(--encre-claire);
  cursor: not-allowed;
}
.progress {
  display: block;
  width: 150px;
  height: 4px;
  border-radius: 4px;
  background: var(--fond-fonce);
  margin-top: 7px;
}
.progress i {
  display: block;
  height: 100%;
  background: var(--encre);
  border-radius: 4px;
}
.import-panel {
  max-width: 720px;
  margin: 28px auto;
  padding: 28px;
  border: 1px solid var(--trait);
  border-radius: 8px;
  display: grid;
  gap: 18px;
}
.import-panel h3 {
  display: flex;
  gap: 9px;
  align-items: center;
  margin: 0;
}
.import-panel p {
  color: var(--encre-claire);
  margin: 0;
  font-size: 13px;
}
.busy-indicator {
  color: var(--encre);
  font-weight: 600;
  animation: isolation-pulse 1.2s ease-in-out infinite;
}
@keyframes isolation-pulse {
  50% {
    opacity: 0.45;
  }
}
.mapping {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  padding: 0;
  border: 0;
  min-width: 0;
}
.preview {
  color: var(--encre-claire);
  background: var(--fond);
  padding: 11px;
  overflow: auto;
  font-size: 12px;
}
.preview table {
  border-collapse: collapse;
  width: 100%;
}
.preview caption {
  text-align: left;
  font-weight: 600;
  padding-bottom: 8px;
}
.preview th,
.preview td {
  text-align: left;
  padding: 7px 9px;
  overflow-wrap: anywhere;
}
.crm-badge {
  display: inline-flex;
  padding: 4px 8px;
  border-radius: 14px;
  font-size: 11px;
  font-weight: 650;
}
.crm-badge.positive {
  background: #e5f7ed;
  color: #197649;
}
.crm-badge.negative {
  background: #fff0f0;
  color: #bd3f3f;
}
.crm-badge.warning {
  background: #fff5df;
  color: #9c6c16;
}
.crm-badge.neutral {
  background: var(--fond-fonce);
  color: var(--encre-claire);
}
@media (max-width: 800px) {
  .new-campaign {
    grid-template-columns: 1fr;
  }
  .qualification-toolbar {
    justify-content: stretch;
    flex-wrap: wrap;
  }
  .search {
    min-width: 0;
    flex: 1;
  }
  .mapping {
    grid-template-columns: 1fr;
  }
  .qualification-tabs {
    overflow: auto;
    white-space: nowrap;
  }
}
</style>
