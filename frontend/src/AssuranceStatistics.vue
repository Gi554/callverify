<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { Download, Info, RefreshCw } from 'lucide-vue-next';
import StatKpi from './StatKpi.vue';
import StatDonut from './StatDonut.vue';
import StatBars from './StatBars.vue';
const props = defineProps<{
  role: string;
  request: (path: string, body?: any, method?: string) => Promise<any>;
  username?: string;
}>();
// Calendar labels are computed in Québec, independent of the browser's timezone.
const iso = (date: Date) => date.toISOString().slice(0, 10);
function quebecToday() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Toronto',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const part = (key: string) => parts.find((p) => p.type === key)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}
function shift(day: string, offset: number) {
  const date = new Date(day + 'T12:00:00Z');
  date.setUTCDate(date.getUTCDate() + offset);
  return iso(date);
}
const from = ref(shift(quebecToday(), -29)),
  to = ref(quebecToday()),
  page = ref(1),
  result = ref<any>(null),
  busy = ref(false),
  error = ref('');
const presets = [
  { id: '7', label: '7 jours', range: () => [shift(quebecToday(), -6), quebecToday()] },
  { id: '30', label: '30 jours', range: () => [shift(quebecToday(), -29), quebecToday()] },
  { id: 'month', label: 'Ce mois', range: () => [quebecToday().slice(0, 8) + '01', quebecToday()] },
  {
    id: 'previous',
    label: 'Mois dernier',
    range: () => {
      const end = shift(quebecToday().slice(0, 8) + '01', -1);
      return [end.slice(0, 8) + '01', end];
    },
  },
];
const activePreset = computed(
  () => presets.find((preset) => preset.range().join() === [from.value, to.value].join())?.id || '',
);
function applyPreset(id: string) {
  const preset = presets.find((item) => item.id === id);
  if (!preset) return;
  [from.value, to.value] = preset.range() as [string, string];
  page.value = 1;
  void load();
}
const totals = computed(() => result.value?.totals || {});
const value = (key: string) => (totals.value[key] === null ? '—' : (totals.value[key] ?? 0));
const rate = computed(() => totals.value.performed_rate);
// Trends compare with the previous period of the same length returned by the API.
const before = computed(() => result.value?.previous?.totals || null);
function change(key: string) {
  const now = totals.value[key],
    then = before.value?.[key];
  return typeof now === 'number' && typeof then === 'number' && then > 0
    ? ((now - then) / then) * 100
    : null;
}
const rateChange = computed(() =>
  typeof rate.value === 'number' && typeof before.value?.performed_rate === 'number'
    ? rate.value - before.value.performed_rate
    : null,
);
const daily = computed<any[]>(() => result.value?.daily || []);
const series = (key: string) => daily.value.map((row) => row[key]);
const percent = (value: number | null | undefined) =>
  value === null || value === undefined
    ? '—'
    : new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(value) + ' %';
const outcomes = computed(() => [
  { label: 'Effectués', value: totals.value.performed || 0, color: '#2f6fed' },
  { label: 'Absences déclarées', value: totals.value.absent || 0, color: '#38bdf8' },
  { label: 'Autres non effectués', value: totals.value.other_not_performed || 0, color: '#a5b4fc' },
  { label: 'Sans compte rendu', value: totals.value.reports_due || 0, color: '#f59e0b' },
  { label: 'À venir', value: totals.value.upcoming || 0, color: '#d0d5dd' },
  { label: 'Annulés', value: totals.value.cancelled || 0, color: '#f97066' },
]);
const period = computed(() => {
  const format = (day: string) =>
    new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(day + 'T12:00:00Z'));
  return `Du ${format(from.value)} au ${format(to.value)}`;
});
const secondary = [
  { key: 'incidents', label: 'Signalements ultérieurs' },
  { key: 'problem_reports', label: 'Comptes rendus avec problème' },
  { key: 'open_tasks', label: 'Tâches ouvertes' },
  { key: 'overdue_tasks', label: 'Tâches en retard' },
  { key: 'closed_tasks', label: 'Tâches clôturées' },
];
async function load() {
  busy.value = true;
  error.value = '';
  try {
    result.value = await props.request(
      `statistics/?from=${from.value}&to=${to.value}&page=${page.value}`,
    );
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
async function download(kind: string) {
  busy.value = true;
  error.value = '';
  try {
    const blob = await props.request(
      `statistics/?from=${from.value}&to=${to.value}&export=${kind}`,
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `statistiques-assurance-${from.value}-${to.value}.${kind}`;
    link.click();
    URL.revokeObjectURL(url);
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
onMounted(load);
</script>

<template>
  <section class="stats">
    <header class="stats-hello">
      <h2>Bonjour{{ username ? ', ' + username : '' }}</h2>
      <p>
        {{
          role === 'administrator'
            ? 'Voici l’activité de rendez-vous de toute l’équipe Assurance.'
            : 'Voici l’activité de vos rendez-vous Assurance.'
        }}
      </p>
    </header>
    <header class="stats-toolbar">
      <div class="stats-presets" role="group" aria-label="Période">
        <button
          v-for="preset in presets"
          :key="preset.id"
          type="button"
          :class="{ 'is-active': activePreset === preset.id }"
          :aria-pressed="activePreset === preset.id"
          :disabled="busy"
          @click="applyPreset(preset.id)"
        >
          {{ preset.label }}
        </button>
      </div>
      <form
        class="stats-range"
        @submit.prevent="
          page = 1;
          load();
        "
      >
        <label>Du<input v-model="from" type="date" required /></label>
        <label>Au<input v-model="to" type="date" required /></label>
        <button class="primary" :disabled="busy"><RefreshCw :size="15" />Calculer</button>
      </form>
      <div class="stats-exports">
        <span><Download :size="15" />Exporter</span>
        <button class="secondary" :disabled="busy" @click="download('xlsx')">Excel</button>
        <button class="secondary" :disabled="busy" @click="download('csv')">CSV</button
        ><button class="secondary" :disabled="busy" @click="download('pdf')">PDF</button>
      </div>
    </header>
    <p v-if="error" role="alert" class="stats-error">{{ error }}</p>
    <p class="stats-period">
      {{ period }} · {{ role === 'administrator' ? 'toute l’équipe' : 'vos rendez-vous' }}
      <span v-if="result"> · calculé le {{ new Date(result.as_of).toLocaleString('fr-FR') }}</span>
    </p>
    <p v-if="busy && !result" role="status" class="stats-loading">Calcul des statistiques…</p>
    <template v-if="result">
      <div class="stats-kpis">
        <StatKpi
          label="Rendez-vous pris pendant la période"
          :value="value('booked')"
          hint="Selon la date de création, quelle que soit la date prévue."
        />
        <StatKpi
          label="Rendez-vous"
          :value="value('appointments')"
          :trend="change('appointments')"
          :series="series('appointments')"
          :hint="value('cancelled') + ' annulés · ' + value('upcoming') + ' à venir'"
        />
        <StatKpi
          label="Rendez-vous effectués"
          :value="value('performed')"
          :trend="change('performed')"
          :series="series('performed')"
          :hint="'Sur ' + value('reported') + ' comptes rendus renseignés'"
        />
        <StatKpi
          label="Taux effectué"
          :value="percent(rate)"
          :trend="rateChange"
          points
          :hint="value('absent') + ' absences déclarées'"
        />
        <StatKpi
          label="Comptes rendus manquants"
          :value="value('reports_due')"
          :trend="change('reports_due')"
          inverse
          hint="Rendez-vous passés sans compte rendu"
        />
      </div>
      <div class="stats-charts">
        <StatDonut
          title="Issue des rendez-vous"
          :center="percent(rate)"
          caption="taux effectué"
          :segments="outcomes"
        />
        <StatBars
          title="Volume des rendez-vous"
          :days="daily"
          :series="[
            { key: 'appointments', label: 'Réservés', color: '#7dd3fc' },
            { key: 'performed', label: 'Effectués', color: '#2f6fed' },
          ]"
        />
      </div>
      <ul class="stats-secondary">
        <li v-for="item in secondary" :key="item.key">
          <strong>{{ value(item.key) }}</strong
          >{{ item.label }}
        </li>
      </ul>
      <div v-if="result.setters" class="stats-table">
        <h3>Détail par setter</h3>
        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Setter</th>
                <th>RDV</th>
                <th>Effectués</th>
                <th>Non effectués</th>
                <th>CR manquants</th>
                <th>Tâches</th>
                <th>Taux effectué</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in result.setters.results" :key="row.setter_id">
                <td>{{ row.setter_name }}</td>
                <td data-label="RDV">{{ row.appointments }}</td>
                <td data-label="Effectués">{{ row.performed }}</td>
                <td data-label="Non effectués">
                  {{ row.not_performed
                  }}<small v-if="row.absent"> dont {{ row.absent }} absents</small>
                </td>
                <td data-label="CR manquants">
                  <span :class="['stats-badge', { warning: row.reports_due > 0 }]">{{
                    row.reports_due
                  }}</span>
                </td>
                <td data-label="Tâches">
                  {{ row.open_tasks }} ouvertes<small v-if="row.overdue_tasks">
                    · {{ row.overdue_tasks }} en retard</small
                  >
                </td>
                <td data-label="Taux effectué">
                  <div class="rate">
                    <span class="rate-bar" aria-hidden="true"
                      ><span :style="{ width: (row.performed_rate || 0) + '%' }"></span></span
                    >{{ row.performed_rate === null ? '—' : row.performed_rate + ' %' }}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <footer class="stats-pages">
          <span>{{ result.setters.count }} setter(s) · page {{ page }}</span>
          <button
            class="secondary"
            :disabled="busy || !result.setters.previous"
            @click="
              page--;
              load();
            "
          >
            Précédent</button
          ><button
            class="secondary"
            :disabled="busy || !result.setters.next"
            @click="
              page++;
              load();
            "
          >
            Suivant
          </button>
        </footer>
      </div>
      <details class="stats-method">
        <summary><Info :size="15" />Comment sont calculés ces chiffres ?</summary>
        <p>{{ result.definition }}</p>
        <p>
          Une reprogrammation peut déplacer un rendez-vous dans une autre période. Les exports
          reprennent les dates choisies et tout le périmètre autorisé, au-delà de la page affichée.
        </p>
        <p>
          Les appels Phonetico, contrats et conversions commerciales ne sont pas encore
          comptabilisés.
        </p>
      </details>
    </template>
  </section>
</template>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 18px;
  container: stats / inline-size;
}
.stats-hello h2 {
  margin: 0;
  color: var(--encre);
  font-size: 24px;
}
.stats-hello p {
  margin: 4px 0 0;
  color: var(--encre-claire);
  font-size: 14px;
}
.stats-charts {
  display: grid;
  grid-template-columns: minmax(240px, 1fr) minmax(0, 2.2fr);
  gap: 14px;
}
@container stats (max-width: 760px) {
  .stats-charts {
    grid-template-columns: 1fr;
  }
}
.stats-table {
  padding: 18px;
  border: 1px solid var(--trait);
  border-radius: 14px;
  background: white;
}
.stats-table h3 {
  margin: 0 0 12px;
  font-size: 15px;
  color: var(--encre);
}
.stats-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 16px;
}
.stats-presets {
  display: inline-flex;
  padding: 3px;
  border-radius: 10px;
  background: var(--fond-fonce);
}
.stats-presets button {
  border: 0;
  border-radius: 8px;
  background: none;
  color: var(--encre-claire);
  padding: 8px 12px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.stats-presets button.is-active {
  background: white;
  color: var(--encre);
  box-shadow: 0 1px 4px #1f2f4518;
}
.stats-range {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.stats-range label {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--encre-claire);
}
.stats-range button,
.stats-exports span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.stats-exports {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  font-size: 12px;
  color: var(--encre-claire);
}
.stats-period {
  margin: 0;
  color: var(--encre-claire);
  font-size: 13px;
}
.stats-error {
  color: #b42318;
}
.stats-kpis {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}
.rate-bar {
  display: block;
  height: 6px;
  border-radius: 99px;
  background: var(--fond-fonce);
  overflow: hidden;
}
.rate-bar span {
  display: block;
  height: 100%;
  background: #23784a;
}
.stats-secondary {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.stats-secondary li {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 99px;
  background: var(--fond);
  color: var(--encre-claire);
  font-size: 12px;
}
.stats-secondary strong {
  color: var(--encre);
  font-size: 14px;
}
.stats-table td small {
  color: var(--encre-claire);
}
.stats-badge {
  display: inline-block;
  min-width: 24px;
  padding: 2px 8px;
  border-radius: 99px;
  background: var(--fond);
  text-align: center;
}
.stats-badge.warning {
  background: #fdeedd;
  color: #b4610c;
  font-weight: 600;
}
.rate {
  display: grid;
  grid-template-columns: 70px auto;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}
.stats-pages {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  color: var(--encre-claire);
  font-size: 12px;
}
.stats-pages span {
  margin-right: auto;
}
.stats-method {
  padding: 12px 16px;
  border-radius: 12px;
  background: var(--fond);
  color: var(--encre-claire);
  font-size: 13px;
}
.stats-method summary {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-weight: 600;
  color: var(--encre);
}
@media (max-width: 700px) {
  .stats-exports {
    margin-left: 0;
  }
}
@container stats (max-width: 640px) {
  .stats-kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@container stats (max-width: 460px) {
  .stats-kpis {
    grid-template-columns: 1fr;
  }
}
</style>
