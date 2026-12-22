<script setup lang="ts">
import { computed, ref, onMounted } from 'vue';
import AdminHome from './AdminHome.vue';
import {
  Users,
  ListTodo,
  CalendarCheck,
  ArrowUpRight,
  PhoneCall,
  ArrowRight,
} from 'lucide-vue-next';
const props = defineProps<{
  workspace: string;
  role: string;
  summary: any;
  username: string;
  request: (path: string) => Promise<any>;
  portal?: (path: string) => Promise<any>;
}>();
defineEmits<{ navigate: [value: string]; refresh: [] }>();
const assurance = computed(() => props.workspace === 'assurance');
const metrics = computed(() => [
  {
    label: assurance.value ? 'Contacts dans votre périmètre' : 'Prospects dans votre périmètre',
    value: props.summary.contacts ?? props.summary.prospects ?? 0,
    icon: Users,
    tone: 'olive',
  },
  assurance.value
    ? {
        label: props.role === 'advisor' ? 'Comptes rendus attendus' : 'Tâches de suivi ouvertes',
        value: props.role === 'advisor' ? props.summary.reports_due : props.summary.open_follow_ups,
        icon: props.role === 'advisor' ? CalendarCheck : ListTodo,
        tone: 'purple',
      }
    : {
        label: props.role === 'client' ? 'Visites à venir' : 'Rappels arrivés à échéance',
        value: props.role === 'client' ? props.summary.upcoming : props.summary.callbacks_due,
        icon: props.role === 'client' ? CalendarCheck : PhoneCall,
        tone: 'purple',
      },
]);
const waiting = computed(
  () => (assurance.value ? props.summary.open_follow_ups : props.summary.callbacks_due) ?? 0,
);
const urgent = computed(() => {
  const n = waiting.value;
  if (!n) return 'Rien en attente. La journée est à vous.';
  const word = assurance.value ? 'tâche' : 'rappel';
  return n > 1 ? `${n} ${word}s vous attendent.` : `1 ${word} vous attend.`;
});
const upcoming = ref<any[]>([]),
  loading = ref(true),
  error = ref('');
async function loadUpcoming() {
  loading.value = true;
  error.value = '';
  try {
    const data = await props.request(
      assurance.value
        ? 'appointments/?period=upcoming&status=scheduled'
        : 'visits/?period=upcoming',
    );
    upcoming.value = data.results.filter((row: any) => row.status === 'scheduled').slice(0, 3);
  } catch (e: any) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}
function date(row: any) {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: assurance.value ? row.timezone || 'America/Toronto' : 'America/Toronto',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(row.starts_at));
}
const activity = ref<any>(null),
  activityError = ref(''),
  activityLoading = ref(false);
let activityVersion = 0;
async function loadActivity() {
  if (!assurance.value || props.role !== 'setter') return;
  const version = ++activityVersion;
  activityLoading.value = true;
  activityError.value = '';
  try {
    const data = await props.request('statistics/');
    if (version === activityVersion) activity.value = data;
  } catch (e: any) {
    if (version === activityVersion) {
      activity.value = null;
      activityError.value = e.message;
    }
  } finally {
    if (version === activityVersion) activityLoading.value = false;
  }
}
const bars = computed(() =>
  activity.value
    ? [
        { label: 'Effectués', value: activity.value.totals.performed, color: '#1f2350' },
        { label: 'Non effectués', value: activity.value.totals.not_performed, color: '#d92e58' },
        { label: 'Annulés', value: activity.value.totals.cancelled, color: '#a9abc0' },
        { label: 'À venir', value: activity.value.totals.upcoming, color: '#ff7a52' },
      ]
    : [],
);
const barMax = computed(() => Math.max(1, ...bars.value.map((b) => b.value)));
const activityPeriod = computed(() =>
  activity.value
    ? `${activity.value.from.split('-').reverse().join('/')} – ${activity.value.to.split('-').reverse().join('/')}`
    : '30 derniers jours',
);
onMounted(() => {
  // The administrator home loads its own team data.
  if (props.role === 'administrator') return;
  void loadUpcoming();
  void loadActivity();
});
</script>
<template>
  <section v-if="role === 'setter'" class="setter-homepage accueil">
    <header class="accueil-tete">
      <div>
        <h1>Bonjour {{ username }}</h1>
        <p>{{ urgent }}</p>
        <button class="primary bouton-appel" @click="$emit('navigate', 'contacts')">
          <PhoneCall :size="20" />Appeler mes prospects
        </button>
      </div>
      <div class="accueil-photo"></div>
    </header>
    <div class="accueil-chiffres">
      <button
        :class="{ presse: waiting > 0 }"
        @click="$emit('navigate', assurance ? 'followups' : 'contacts')"
      >
        <strong>{{ waiting }}</strong
        ><span>{{ assurance ? 'Tâches ouvertes' : 'Rappels à traiter' }}</span>
      </button>
      <button @click="$emit('navigate', 'contacts')">
        <strong>{{ summary.contacts ?? summary.prospects ?? 0 }}</strong
        ><span>Prospects dans ma liste</span>
      </button>
      <button v-if="!assurance && summary.weekly_payable" @click="$emit('navigate', 'statistics')">
        <strong>{{ summary.weekly_payable.payable }}</strong
        ><span>Rendez-vous payables cette semaine</span>
      </button>
    </div>
    <div class="accueil-suite">
      <section class="accueil-agenda">
        <header>
          <h2>{{ assurance ? 'Mes prochains rendez-vous' : 'Mes prochaines visites' }}</h2>
          <button class="text-link" @click="$emit('navigate', 'appointments')">
            Tout voir<ArrowRight :size="16" />
          </button>
        </header>
        <p v-if="loading" class="panel-feedback" role="status">Chargement de votre agenda…</p>
        <div v-else-if="error" class="panel-feedback" role="alert">
          <p>{{ error }}</p>
          <button class="home-refresh" @click="loadUpcoming">Réessayer</button>
        </div>
        <p v-else-if="!upcoming.length" class="panel-feedback">
          Aucun {{ assurance ? 'rendez-vous' : 'créneau' }} à venir. Le prochain appel peut tout
          changer.
        </p>
        <ol v-else>
          <li v-for="row in upcoming" :key="row.id">
            <time :datetime="row.starts_at">{{ date(row) }}</time>
            <strong>{{
              (assurance ? row.contact : row.prospect)?.name || 'Dossier sans nom'
            }}</strong>
            <small>{{
              assurance && row.timezone && row.timezone !== 'America/Toronto'
                ? row.timezone
                : 'Heure du Québec'
            }}</small>
          </li>
        </ol>
      </section>
      <section v-if="!assurance && summary.weekly_payable" class="accueil-semaine">
        <h2>Ma semaine</h2>
        <dl>
          <div>
            <dt>Présentés, sans vente</dt>
            <dd>{{ summary.weekly_payable.presented_not_closed }}</dd>
          </div>
          <div>
            <dt>Présentés, avec vente</dt>
            <dd>{{ summary.weekly_payable.presented_closed }}</dd>
          </div>
        </dl>
        <p>
          Du {{ summary.weekly_payable.from }} au {{ summary.weekly_payable.to }}, heure du Québec.
          Une présence validée est payable même sans vente, une seule fois par dossier.
        </p>
        <p v-if="summary.weekly_payable.sale_unknown">
          {{ summary.weekly_payable.sale_unknown }} présence(s) payable(s) dont la vente reste à
          préciser.
        </p>
      </section>
      <section v-if="assurance" class="home-panel home-performance">
        <header class="panel-heading">
          <div>
            <h2>Mes rendez-vous en un regard</h2>
            <p>{{ activityPeriod }} · dates en UTC</p>
          </div>
          <button
            class="round-link"
            aria-label="Ouvrir mes statistiques"
            @click="$emit('navigate', 'statistics')"
          >
            <ArrowUpRight :size="18" />
          </button>
        </header>
        <p v-if="activityLoading" role="status" class="panel-feedback">
          Chargement des statistiques…
        </p>
        <div v-else-if="activityError" class="panel-feedback" role="alert">
          <p>{{ activityError }}</p>
          <button class="home-refresh" @click="loadActivity">Réessayer</button>
        </div>
        <div v-else-if="activity" class="performance-content">
          <div class="performance-total">
            <span>Rendez-vous sur la période</span
            ><strong>{{ activity.totals.appointments }}</strong
            ><small>{{ activity.totals.reported }} compte(s) rendu(s)</small>
          </div>
          <div
            class="home-chart"
            role="img"
            :aria-label="bars.map((b) => `${b.label} : ${b.value}`).join(', ')"
          >
            <div v-for="bar in bars" :key="bar.label" class="chart-column">
              <span class="bar-value">{{ bar.value }}</span>
              <div class="bar-track">
                <span
                  :style="{ height: `${(bar.value / barMax) * 100}%`, background: bar.color }"
                ></span>
              </div>
              <span class="bar-label">{{ bar.label }}</span>
            </div>
          </div>
        </div>
        <p v-if="activity && !activityLoading && !activityError" class="chart-caption">
          Selon la date du rendez-vous. Les rendez-vous passés sans compte rendu ne sont pas classés
          comme effectués.
        </p>
      </section>
    </div>
    <section v-if="assurance" class="home-alerts" aria-labelledby="home-alerts-title">
      <header class="home-alerts-head">
        <span class="followup-summary-icon"><ListTodo :size="18" /></span>
        <div>
          <h2 id="home-alerts-title">Alertes et notifications</h2>
          <p>Les notifications de vos suivis, en un coup d’œil.</p>
        </div>
      </header>
      <div class="home-alerts-grid"><slot /></div>
    </section>
  </section>
  <AdminHome
    v-else-if="role === 'administrator'"
    :workspace="workspace"
    :summary="summary"
    :request="request"
    :portal="portal"
    @navigate="$emit('navigate', $event)"
    @refresh="$emit('refresh')"
    ><slot
  /></AdminHome>
  <section v-else class="crm-overview">
    <div class="crm-metrics">
      <div v-for="metric in metrics" :key="metric.label" class="crm-metric">
        <span class="metric-icon" :class="metric.tone"
          ><component :is="metric.icon" :size="20"
        /></span>
        <div>
          <p>{{ metric.label }}</p>
          <strong>{{ metric.value ?? 0 }}</strong>
        </div>
      </div>
    </div>
    <div class="crm-overview-grid">
      <section class="crm-priorities">
        <div class="overview-section-title">
          <h3>Votre activité</h3>
          <span>{{ workspace === 'assurance' ? 'Assurance' : 'Isolation' }}</span>
        </div>
        <button
          class="overview-action"
          @click="$emit('navigate', role === 'client' && !assurance ? 'appointments' : 'contacts')"
        >
          <span class="action-icon"><Users :size="20" /></span
          ><span
            ><strong>{{
              role === 'client' ? 'Consulter mes visites programmées' : 'Retrouver mes contacts'
            }}</strong
            ><small>{{
              role === 'client'
                ? 'Voir les visites et les setters à l’origine des réservations.'
                : 'Ouvrir les fiches, qualifier et préparer les prochains échanges.'
            }}</small></span
          ><ArrowUpRight :size="18" /></button
        ><button
          v-if="role !== 'client'"
          class="overview-action"
          @click="$emit('navigate', 'appointments')"
        >
          <span class="action-icon purple"><CalendarCheck :size="20" /></span
          ><span
            ><strong>{{ assurance ? 'Gérer les rendez-vous' : 'Gérer les visites' }}</strong
            ><small>Consulter les créneaux et suivre les comptes rendus.</small></span
          ><ArrowUpRight :size="18" /></button
        ><button
          v-if="assurance && role !== 'advisor'"
          class="overview-action"
          @click="$emit('navigate', 'followups')"
        >
          <span class="action-icon orange"><ListTodo :size="20" /></span
          ><span
            ><strong>Traiter les tâches de suivi</strong
            ><small>Retrouver les actions ouvertes et les prochaines échéances.</small></span
          ><ArrowUpRight :size="18" />
        </button>
      </section>
      <aside class="crm-workspace-note">
        <span class="note-tag">VOTRE AGENDA</span>
        <h3>{{ assurance ? 'Prochains rendez-vous' : 'Prochaines visites' }}</h3>
        <p v-if="loading">Chargement de l’agenda…</p>
        <p v-else-if="error" role="alert">
          {{ error }} <button class="secondary" @click="loadUpcoming">Réessayer</button>
        </p>
        <p v-else-if="!upcoming.length">Aucun créneau à venir dans votre périmètre.</p>
        <ol v-else class="upcoming-list">
          <li v-for="row in upcoming" :key="row.id">
            <span>{{ date(row) }}</span
            ><strong>{{
              (assurance ? row.contact : row.prospect)?.name || 'Dossier sans nom'
            }}</strong>
          </li>
        </ol>
        <button class="agenda-link" @click="$emit('navigate', 'appointments')">
          Ouvrir l’agenda<ArrowUpRight :size="16" />
        </button>
      </aside>
    </div>
    <div class="crm-dashboard-details"><slot /></div>
  </section>
</template>
<style scoped>
.crm-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 18px;
  margin-bottom: 26px;
}
.crm-metric {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px;
  background: #fff;
  border: 1px solid var(--trait);
  border-radius: 13px;
}
.metric-icon,
.action-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 12px;
  color: var(--encre);
  background: var(--rose-pale);
}
.metric-icon.purple,
.action-icon.purple {
  color: var(--encre-claire);
  background: var(--fond-fonce);
}
.metric-icon.orange,
.action-icon.orange {
  color: #c49c71;
  background: #faf1e5;
}
.crm-metric p {
  font-size: 11px;
  color: var(--encre-claire);
  margin: 0 0 9px;
}
.crm-metric strong {
  font-size: 28px;
  letter-spacing: -0.8px;
  font-weight: 650;
}
.crm-overview-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(260px, 1fr);
  gap: 24px;
}
.crm-priorities {
  border: 1px solid var(--trait);
  border-radius: 14px;
  background: white;
  overflow: hidden;
}
.overview-section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22px 24px;
  border-bottom: 1px solid var(--trait);
}
.overview-section-title h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 650;
}
.overview-section-title > span {
  font-size: 11px;
  background: var(--fond-fonce);
  color: var(--encre-claire);
  padding: 5px 9px;
  border-radius: 6px;
}
.overview-action {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  padding: 22px 24px;
  border: 0;
  border-bottom: 1px solid var(--trait);
  background: white;
  text-align: left;
  cursor: pointer;
  color: inherit;
}
.overview-action:last-child {
  border-bottom: 0;
}
.overview-action:hover {
  background: var(--fond);
}
.overview-action > span:nth-child(2) {
  flex: 1;
}
.overview-action strong {
  display: block;
  font-size: 13px;
  font-weight: 600;
}
.overview-action small {
  display: block;
  margin-top: 7px;
  color: var(--encre-claire);
  font-size: 11px;
  line-height: 1.5;
}
.overview-action > svg {
  color: var(--encre-claire);
}
.crm-workspace-note {
  border: 1px solid var(--trait);
  background: #fff;
  padding: 28px;
  border-radius: 14px;
  align-self: start;
}
.note-tag {
  color: var(--encre-claire);
  font-size: 10px;
  letter-spacing: 1.3px;
}
.crm-workspace-note h3 {
  font-size: 22px;
  font-weight: 550;
  letter-spacing: -0.6px;
  line-height: 1.4;
  margin: 20px 0 14px;
}
.crm-workspace-note p {
  color: var(--encre-claire);
  line-height: 1.9;
  font-size: 12px;
}
.crm-workspace-note > div {
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 10px;
  color: var(--encre-claire);
  border-top: 1px solid var(--trait);
  margin-top: 25px;
  padding-top: 18px;
}
.crm-dashboard-details {
  margin-top: 24px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}
.crm-dashboard-details:deep(> section) {
  background: white;
  border: 1px solid var(--trait);
  border-radius: 13px;
  padding: 22px;
  font-size: 12px;
  line-height: 1.7;
}
.crm-dashboard-details:deep(h3) {
  margin: 0 0 12px;
  font-size: 15px;
}
.crm-dashboard-details:deep(button) {
  margin: 6px 6px 0 0;
  font-size: 11px;
  padding: 9px 12px;
}
.crm-dashboard-details:deep(p) {
  margin: 8px 0;
  color: var(--encre-claire);
}
.upcoming-list {
  list-style: none;
  padding: 0;
  margin: 14px 0;
}
.upcoming-list li {
  padding: 14px 0;
  border-bottom: 1px solid var(--trait);
}
.upcoming-list span {
  display: block;
  font-size: 11px;
  color: var(--encre-claire);
}
.upcoming-list strong {
  display: block;
  margin-top: 6px;
  font-size: 13px;
  font-weight: 550;
}
.agenda-link {
  display: flex;
  align-items: center;
  gap: 12px;
  border: 0;
  border-top: 1px solid var(--trait);
  background: none;
  color: var(--encre);
  font-size: 12px;
  font-weight: 600;
  width: 100%;
  padding: 18px 0 0;
  margin-top: 24px;
  cursor: pointer;
}
.crm-dashboard-details:empty {
  display: none;
}
@media (max-width: 1050px) {
  .crm-overview-grid {
    grid-template-columns: 1fr;
  }
  .crm-dashboard-details {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 650px) {
  .crm-metrics {
    grid-template-columns: 1fr;
  }
  .crm-metric {
    padding: 19px;
  }
  .overview-action {
    padding: 20px;
  }
  .crm-workspace-note {
    display: none;
  }
}
.crm-metric {
  padding: 22px;
  border-radius: 8px;
}
.crm-metric strong {
  color: var(--encre);
  font-size: 30px;
}
.crm-metrics {
  gap: 16px;
}
.crm-overview-grid {
  gap: 18px;
}
.crm-priorities,
.crm-workspace-note {
  border-radius: 8px;
}
.crm-dashboard-details {
  gap: 18px;
}
.crm-dashboard-details:deep(> section) {
  border-radius: 8px;
}
.crm-workspace-note h3 {
  font-size: 17px;
  font-weight: 650;
  letter-spacing: 0;
}
.overview-section-title h3 {
  color: var(--encre);
}
.overview-action:hover {
  background: var(--fond);
}
.overview-section-title > span {
  background: var(--rose-pale);
  color: var(--encre);
}
.overview-action small {
  color: var(--encre-claire);
}
</style>
<style scoped>
.setter-homepage {
  max-width: 1450px;
  margin: auto;
  color: var(--encre);
  font-family: var(--police-texte);
  --home-muted: var(--encre);
  --home-line: var(--fond-fonce);
}
.setter-homepage button {
  font-family: inherit;
  cursor: pointer;
}
.setter-homepage button:disabled {
  cursor: wait;
  opacity: 0.6;
}
.setter-homepage button:focus-visible {
  outline: 3px solid var(--encre);
  outline-offset: 4px;
}
.home-refresh {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 1px solid var(--trait);
  border-radius: 30px;
  background: #ffffffb0;
  padding: 10px 16px;
  font-size: 12px;
  color: var(--encre-claire);
}
.home-panel {
  border-radius: 23px;
  background: #ffffffc9;
  border: 1px solid #fff;
  padding: 22px;
  min-width: 0;
}
.panel-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
}
.setter-homepage h2 {
  font-size: 16px !important;
  font-weight: 600;
  letter-spacing: -0.35px;
  color: var(--encre);
  margin: 0;
}
.panel-heading p {
  font-size: 10px;
  color: var(--home-muted);
  margin: 6px 0 0;
  line-height: 1.5;
}
.panel-heading > svg {
  color: var(--encre-claire);
}
.round-link {
  width: 32px;
  height: 32px;
  border: 1px solid var(--trait);
  background: white;
  border-radius: 50%;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.performance-content {
  display: flex;
  align-items: center;
  gap: 25px;
  min-height: 155px;
}
.performance-total {
  background: #fff;
  border-radius: 17px;
  padding: 18px;
  flex: 0 0 130px;
}
.performance-total > span {
  font-size: 10px;
  color: var(--encre-claire);
  line-height: 1.5;
  display: block;
}
.performance-total strong {
  display: block;
  font-size: 35px;
  letter-spacing: -1.2px;
  margin: 10px 0;
}
.performance-total small {
  font-size: 10px;
  color: var(--encre-claire);
  background: var(--rose-pale);
  border-radius: 20px;
  padding: 5px 7px;
  display: inline-block;
}
.home-chart {
  display: flex;
  align-items: flex-end;
  gap: 14px;
  flex: 1;
  min-width: 0;
  padding: 5px 0;
}
.chart-column {
  flex: 1;
  min-width: 0;
  text-align: center;
}
.bar-value {
  display: block;
  font-size: 11px;
  color: var(--encre-claire);
  margin-bottom: 5px;
  font-weight: 600;
}
.bar-track {
  height: 100px;
  display: flex;
  align-items: flex-end;
  background: var(--fond);
  border-radius: 30px;
  overflow: hidden;
  max-width: 48px;
  margin: auto;
}
.bar-track > span {
  display: block;
  width: 100%;
  border-radius: 30px;
  transition: height 0.3s;
}
.bar-label {
  display: block;
  font-size: 9px;
  line-height: 1.4;
  margin-top: 10px;
  color: var(--encre-claire);
}
.chart-caption {
  font-size: 10px;
  color: var(--encre-claire);
  line-height: 1.6;
  margin: 16px 0 0;
}
.panel-feedback {
  font-size: 12px;
  color: var(--encre-claire);
  padding: 12px 0;
  line-height: 1.7;
}
.text-link {
  display: flex;
  align-items: center;
  gap: 9px;
  background: none;
  border: 0;
  padding: 12px 0 0;
  color: var(--encre-claire);
  font-size: 11px;
}
.home-alerts {
  border: 1px solid #fff;
  background: #ffffffb8;
  border-radius: 20px;
  margin-top: 20px;
  padding: 20px 22px 22px;
}
.home-alerts-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}
.home-alerts-head h2 {
  margin: 0;
  font-size: 15px;
  color: var(--encre);
}
.home-alerts-head p {
  margin: 3px 0 0;
  font-size: 12px;
  color: var(--encre-claire);
}
.followup-summary-icon {
  background: var(--rose-pale);
  color: var(--encre);
  width: 34px;
  height: 34px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  flex: none;
}
.home-alerts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
  gap: 16px;
  align-items: start;
}
@media (max-width: 1150px) {
  .performance-content {
    gap: 14px;
  }
  .performance-total {
    flex-basis: 100px;
    padding: 14px;
  }
  .home-chart {
    gap: 8px;
  }
}
@media (max-width: 600px) {
  .home-panel {
    padding: 18px;
  }
  .performance-content {
    align-items: stretch;
    flex-direction: column;
  }
  .performance-total {
    flex-basis: auto;
  }
  .performance-total strong {
    display: inline-block;
    margin: 8px 12px 0 0;
  }
  .home-chart {
    gap: 20px;
  }
  .home-refresh {
    font-size: 10px;
    padding: 9px 11px;
  }
  .bar-track {
    height: 90px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .bar-track > span {
    transition: none;
  }
}
</style>
<style scoped>
.accueil {
  gap: 0;
}
.accueil h2 {
  font-size: 20px !important;
}
.accueil-tete {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  min-height: 330px;
  overflow: hidden;
  border-radius: 6px;
  background: var(--rose);
  color: var(--encre);
}
.accueil-tete > div:first-child {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  padding: 36px 40px;
  min-width: 0;
}
.crm-stage .amx-main .accueil-tete h1 {
  font-size: clamp(52px, 6.4vw, 104px) !important;
  line-height: 0.86 !important;
  overflow-wrap: anywhere;
}
.accueil-tete p {
  margin: 18px 0 24px;
  font-size: 19px;
  line-height: 1.4;
}
.accueil-photo {
  min-height: 220px;
  background: url('./assets/brand/accueil-setter.webp') 35% 20% / cover no-repeat;
}
.accueil-chiffres {
  display: flex;
  flex-wrap: wrap;
  border-bottom: 1px solid var(--trait);
}
.accueil-chiffres button {
  flex: 1 1 220px;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 26px 20px 26px 0;
  color: var(--encre);
  text-align: left;
}
.accueil-chiffres strong {
  font: 800 84px/0.8 var(--police-titre);
}
.accueil-chiffres span {
  max-width: 9em;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
}
.accueil-chiffres .presse strong {
  color: var(--rouge);
}
.accueil-chiffres button:hover span {
  text-decoration: underline;
  text-underline-offset: 4px;
}
.accueil-suite {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(280px, 1fr);
  gap: 20px 48px;
  padding: 30px 0 10px;
}
.accueil-agenda > header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.accueil-agenda ol {
  margin: 10px 0 0;
  padding: 0;
  list-style: none;
}
.accueil-agenda li {
  display: grid;
  grid-template-columns: 190px minmax(0, 1fr) auto;
  align-items: baseline;
  gap: 18px;
  padding: 15px 0;
  border-top: 1px solid var(--trait);
}
.accueil-agenda time {
  font: 800 24px/1 var(--police-titre);
  text-transform: uppercase;
}
.accueil-agenda li strong {
  font-size: 17px;
  overflow-wrap: anywhere;
}
.accueil-agenda li small {
  font-size: 13px;
}
.accueil-semaine p {
  margin-top: 12px;
  font-size: 13px;
  line-height: 1.5;
  color: var(--encre-claire);
}
.accueil-semaine dl {
  margin: 10px 0 0;
}
.accueil-semaine dl div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 0;
  border-top: 1px solid var(--trait);
  font-size: 16px;
}
.accueil-semaine dd {
  margin: 0;
  font: 800 40px/0.9 var(--police-titre);
}
@media (max-width: 900px) {
  .accueil-tete,
  .accueil-suite {
    grid-template-columns: minmax(0, 1fr);
  }
  .accueil-tete > div:first-child {
    padding: 26px 22px 28px;
  }
  .accueil-photo {
    order: -1;
    min-height: 210px;
  }
}
@media (max-width: 600px) {
  .accueil-chiffres button {
    flex-basis: 100%;
    padding: 16px 0;
    border-top: 1px solid var(--trait);
  }
  .accueil-chiffres button:first-child {
    border-top: 0;
  }
  .accueil-chiffres strong {
    min-width: 92px;
    font-size: 64px;
  }
  .accueil-agenda li {
    grid-template-columns: minmax(0, 1fr);
    gap: 5px;
  }
}
</style>
