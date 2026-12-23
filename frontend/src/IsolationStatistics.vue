<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import StatKpi from './StatKpi.vue';
import IsolationPageHeader from './IsolationPageHeader.vue';
import StatDonut from './StatDonut.vue';
import StatBars from './StatBars.vue';
const props = defineProps<{
  role?: string;
  request: (path: string, body?: any, method?: string) => Promise<any>;
  username?: string;
}>();
const today = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Toronto',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date());
const mode = ref('week'),
  weekOf = ref(today),
  from = ref(today),
  to = ref(today),
  zone = ref('America/Toronto'),
  group = ref('setter'),
  page = ref(1);
const result = ref<any>(null),
  busy = ref(false),
  error = ref(''),
  applied = ref('');
const canCompare = computed(
  () =>
    ['administrator', 'client'].includes(props.role || '') ||
    !!result.value?.setters ||
    !!result.value?.closers,
);
const groups = computed(() => result.value?.[result.value.group + 's']);
const labels: Record<string, string> = {
  booked: 'Rendez-vous pris pendant la période',
  visits: 'Rendez-vous réservés',
  performed: 'Rendez-vous tenus',
  not_performed: 'Non tenus déclarés',
  unqualified: 'Non qualifiés — non validés',
  closed: 'Ventes conclues déclarées',
  performed_rate: 'Présence / résultats renseignés (%)',
  closing_rate: 'Conclusion / rendez-vous tenus (%)',
  results_due: 'Résultats de tenue manquants',
  closure_unknown: 'Tenus : vente non renseignée',
  not_closed: 'Tenus : vente non conclue',
  cancelled: 'Annulés',
  rescheduled: 'Anciennes occurrences reportées',
  upcoming: 'À venir',
};
const columns = [
  'visits',
  'performed',
  'not_performed',
  'unqualified',
  'closed',
  'results_due',
  'closure_unknown',
  'performed_rate',
  'closing_rate',
];
function query() {
  return new URLSearchParams({
    ...(mode.value === 'week' ? { week_of: weekOf.value } : { from: from.value, to: to.value }),
    timezone: zone.value,
    group: group.value,
  }).toString();
}
const changed = computed(() => !!result.value && query() !== applied.value);
function number(value: any) {
  return value === null || value === undefined
    ? 'Non calculable'
    : new Intl.NumberFormat('fr-CA', { maximumFractionDigits: 1 }).format(value);
}
// Trends compare with the previous period of the same length returned by the API.
const totals = computed(() => result.value?.totals || {});
const before = computed(() => result.value?.previous?.totals || null);
function change(key: string) {
  const now = totals.value[key],
    then = before.value?.[key];
  return typeof now === 'number' && typeof then === 'number' && then > 0
    ? ((now - then) / then) * 100
    : null;
}
function pointChange(key: string) {
  const now = totals.value[key],
    then = before.value?.[key];
  return typeof now === 'number' && typeof then === 'number' ? now - then : null;
}
const daily = computed<any[]>(() => result.value?.daily || []);
const series = (key: string) => daily.value.map((row) => row[key]);
const percent = (value: any) =>
  value === null || value === undefined ? '—' : number(value) + ' %';
const details = [
  'booked',
  'not_performed',
  'unqualified',
  'results_due',
  'closure_unknown',
  'not_closed',
  'upcoming',
  'cancelled',
];
const long = (day: string) =>
  new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' })
    .format(new Date(day + 'T12:00:00Z'))
    .replace(/^1 /, '1er ');
const outcomes = computed(() => [
  { label: 'Ventes conclues', value: totals.value.closed || 0, color: '#d92e58' },
  { label: 'Tenus, vente non conclue', value: totals.value.not_closed || 0, color: '#1f2350' },
  {
    label: 'Tenus, vente non renseignée',
    value: totals.value.closure_unknown || 0,
    color: '#7d80a3',
  },
  { label: 'Non tenus déclarés', value: totals.value.not_performed || 0, color: '#ff7a52' },
  { label: 'Résultat manquant', value: totals.value.results_due || 0, color: '#f6bcc4' },
  { label: 'À venir', value: totals.value.upcoming || 0, color: '#a9abc0' },
  { label: 'Annulés', value: totals.value.cancelled || 0, color: '#e3e1ea' },
]);
async function load(criteria = query(), target = 1) {
  if (busy.value) return;
  busy.value = true;
  error.value = '';
  try {
    result.value = await props.request(`workspace-statistics/?${criteria}&page=${target}`);
    applied.value = criteria;
    page.value = target;
  } catch (e: any) {
    error.value = e.message;
    result.value = null;
  } finally {
    busy.value = false;
  }
}
async function download(kind: string) {
  if (busy.value || !result.value) return;
  busy.value = true;
  error.value = '';
  try {
    const blob = await props.request(`workspace-statistics/?${applied.value}&export=${kind}`);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `statistiques-isolation-${result.value.from}-${result.value.to}.${kind}`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
onMounted(() => load());
</script>
<template>
  <section class="isolation-statistics iso-page">
    <IsolationPageHeader
      title="Statistiques"
      :subtitle="
        role === 'administrator'
          ? 'Les rendez-vous, présences et ventes de toute l’équipe.'
          : 'Vos rendez-vous, présences et ventes déclarées.'
      "
      :busy="busy"
      @refresh="load()"
    />
    <p v-if="error" role="alert">{{ error }}</p>
    <form class="iso-panel" @submit.prevent="load()">
      <fieldset :disabled="busy" class="statistics-filters">
        <label
          >Période<select v-model="mode">
            <option value="week">Une semaine</option>
            <option value="custom">Période personnalisée</option>
          </select></label
        ><label v-if="mode === 'week'"
          >Un jour de la semaine<input v-model="weekOf" type="date" required /></label
        ><template v-else
          ><label>Du<input v-model="from" type="date" required /></label
          ><label>Au inclus<input v-model="to" type="date" required /></label
        ></template>
        <p>Heure du Québec · Montréal / Toronto</p>
        <label v-if="canCompare"
          >Comparer par<select v-model="group">
            <option value="setter">Setter d’origine</option>
          </select></label
        ><button class="primary">{{ busy ? 'Calcul…' : 'Calculer' }}</button>
      </fieldset>
    </form>
    <p v-if="changed" role="status">
      Filtres modifiés : cliquez sur Calculer. Les résultats et téléchargements restent ceux de la
      période affichée.
    </p>
    <template v-if="result"
      ><div class="statistics-period">
        <strong>Du {{ long(result.from) }} au {{ long(result.to) }}</strong
        ><template v-if="role !== 'setter'"
          ><button class="secondary" :disabled="busy" @click="download('xlsx')">
            Télécharger Excel</button
          ><button class="secondary" :disabled="busy" @click="download('csv')">
            Télécharger CSV</button
          ><button class="secondary" :disabled="busy" @click="download('pdf')">
            PDF
          </button></template
        >
      </div>
      <section
        v-if="result.payable"
        class="chiffre-geant avec-photo"
        aria-label="Rendez-vous payables"
      >
        <div class="chiffre-texte">
          <StatKpi
            class="geant"
            label="Rendez-vous payables sur la période"
            :value="number(result.payable.payable)"
          />
          <div class="chiffre-suite">
            <StatKpi
              label="Présentés — non closés"
              :value="number(result.payable.presented_not_closed)"
            />
            <StatKpi label="Présentés — closés" :value="number(result.payable.presented_closed)" />
          </div>
          <p>
            Un seul crédit de présence par dossier commercial ; la présence est payable même sans
            vente.
          </p>
          <p v-if="result.payable.sale_unknown">
            {{ number(result.payable.sale_unknown) }} présence(s) payable(s) dont la vente reste à
            préciser.
          </p>
        </div>
      </section>
      <div class="statistics-kpis">
        <StatKpi
          label="Rendez-vous réservés"
          :value="number(totals.visits)"
          :trend="change('visits')"
          :series="series('visits')"
          :hint="number(totals.prospects) + ' prospect(s) distinct(s)'"
        />
        <StatKpi
          label="Rendez-vous tenus"
          :value="number(totals.performed)"
          :trend="change('performed')"
          :series="series('performed')"
          :hint="'Présence : ' + percent(totals.performed_rate)"
        />
        <StatKpi
          label="Ventes conclues déclarées"
          :value="number(totals.closed)"
          :trend="change('closed')"
          :series="series('closed')"
          :hint="number(totals.closure_unknown) + ' tenu(s) sans résultat de vente'"
        />
        <StatKpi
          label="Taux de conclusion"
          :value="percent(totals.closing_rate)"
          :trend="pointChange('closing_rate')"
          points
          hint="Ventes conclues / rendez-vous tenus"
        />
      </div>
      <div class="statistics-charts">
        <StatDonut
          title="Issue des rendez-vous"
          :center="percent(totals.closing_rate)"
          caption="taux de conclusion"
          :segments="outcomes"
        />
        <StatBars
          title="Volume des rendez-vous"
          :days="daily"
          :series="[
            { key: 'visits', label: 'Réservés', color: '#f6bcc4' },
            { key: 'performed', label: 'Tenus', color: '#1f2350' },
            { key: 'closed', label: 'Ventes', color: '#d92e58' },
          ]"
        />
      </div>
      <ul class="statistics-details">
        <li v-for="key in details" :key="key">
          <strong>{{ number(totals[key]) }}</strong
          >{{ labels[key] }}
        </li>
      </ul>
      <p v-if="result.totals.closure_unknown">
        {{ result.totals.closure_unknown }} rendez-vous tenu(s) sans résultat de vente : le taux de
        conclusion reflète les ventes déclarées à ce jour.
      </p>
      <details>
        <summary>Comprendre les calculs et les attributions</summary>
        <p>{{ result.definition }}</p>
        <small
          >Calculé le
          {{ new Date(result.as_of).toLocaleString('fr-CA', { timeZone: 'America/Toronto' }) }}.
          Aucun appel n’est déclenché par ce rapport.</small
        >
      </details>
      <div v-if="groups" class="statistics-groups">
        <h4>
          {{
            result.group === 'closer'
              ? 'Par ancien représentant · historique'
              : 'Par setter d’origine'
          }}
        </h4>
        <div class="table-scroll en-liste">
          <table>
            <thead>
              <tr>
                <th>{{ result.group === 'closer' ? 'Ancien représentant' : 'Setter' }}</th>
                <th v-for="key in columns" :key="key">{{ labels[key] }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in groups.results" :key="row[result.group + '_id'] ?? 'none'">
                <td>
                  {{ row[result.group + '_name'] || 'Non attribué'
                  }}<small v-if="row[result.group + '_id']"
                    >ID {{ row[result.group + '_id'] }}</small
                  >
                </td>
                <td v-for="key in columns" :key="key" :data-label="labels[key]">
                  {{ number(row[key]) }}
                </td>
              </tr>
              <tr v-if="!groups.results.length">
                <td :colspan="columns.length + 1">Aucun rendez-vous dans cette période.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>{{ groups.count }} groupe(s) · page {{ page }}</p>
        <button
          class="secondary"
          :disabled="busy || !groups.previous"
          @click="load(applied, page - 1)"
        >
          Précédent</button
        ><button
          class="secondary"
          :disabled="busy || !groups.next"
          @click="load(applied, page + 1)"
        >
          Suivant
        </button>
      </div>
      <p v-if="role !== 'setter'">
        Les exports contiennent toutes les lignes autorisées du regroupement affiché, au-delà de
        cette page. Ils ne contiennent ni coordonnées de prospects ni notes.
      </p></template
    >
  </section>
</template>
<style scoped>
.isolation-statistics {
  color: var(--encre);
  container: stats / inline-size;
}
.statistics-filters {
  border: 0;
  padding: 0;
  display: flex;
  gap: 14px;
  align-items: end;
  flex-wrap: wrap;
  margin: 20px 0;
}
.statistics-filters label {
  min-width: 160px;
  flex: 1;
}
.statistics-period {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
  margin: 20px 0;
}
.statistics-period span {
  color: var(--encre-claire);
  font-size: 14px;
}
.statistics-kpis {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 26px 20px;
  margin: 36px 0;
}
.statistics-charts {
  display: grid;
  grid-template-columns: minmax(240px, 1fr) minmax(0, 2.2fr);
  gap: 32px;
}
@container stats (max-width: 640px) {
  .statistics-kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@container stats (max-width: 760px) {
  .statistics-charts {
    grid-template-columns: 1fr;
  }
}
.statistics-details {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 32px;
  margin: 32px 0;
  padding: 0;
  list-style: none;
}
.statistics-details li {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  color: var(--encre);
  font-size: 14px;
}
.statistics-details strong {
  color: var(--encre);
  font: 800 30px/1 var(--police-titre);
}
.statistics-groups {
  margin: 32px 0;
  padding-top: 18px;
  border-top: 2px solid var(--encre);
}
.crm-shell .statistics-groups h4 {
  margin: 0 0 12px;
  font: 800 28px/1 var(--police-titre) !important;
  text-transform: uppercase;
  color: var(--encre);
}
.isolation-statistics details {
  padding: 14px 0;
  border-top: 1px solid var(--trait);
  margin: 18px 0;
  font-size: 14px;
  line-height: 1.8;
}
.isolation-statistics summary {
  cursor: pointer;
}
.isolation-statistics th {
  min-width: 105px;
}
.isolation-statistics p {
  max-width: 80ch;
  font-size: 14px;
  line-height: 1.7;
}
</style>
