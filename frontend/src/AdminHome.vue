<script setup lang="ts">
// Administrator home: today's bookings, the team, and what needs a decision.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { ArrowRight, RefreshCw } from 'lucide-vue-next';
import CrmAdminActivity from './CrmAdminActivity.vue';
const props = defineProps<{
  workspace: string;
  summary: any;
  request: (path: string) => Promise<any>;
  portal?: (path: string) => Promise<any>;
}>();
const emit = defineEmits<{ navigate: [value: string]; refresh: [] }>();
type Row = {
  id: number;
  name: string;
  booked: number | null;
  calls: number | null;
  assigned: number;
  left: number | null;
};
const assurance = computed(() => props.workspace === 'assurance');
const today = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Toronto',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
const team = ref<Row[]>([]),
  calls = ref<number | null>(null),
  free = ref<number | null>(null),
  teamBusy = ref(false),
  teamError = ref(''),
  upcoming = ref<any[]>([]),
  agendaBusy = ref(false),
  agendaError = ref(''),
  open = ref<number | null>(null),
  overdue = ref<number | null>(null),
  missing = ref<number | null>(null),
  todoBusy = ref(false),
  failed = ref<string[]>([]);
let version = 0;
const live = (own: number) => own === version;
// The total is only shown when every setter answered: a partial sum would look like a real one.
const booked = computed(() =>
  teamBusy.value || teamError.value || team.value.some((row) => row.booked === null)
    ? null
    : team.value.reduce((total, row) => total + (row.booked || 0), 0),
);
const shown = computed(() =>
  team.value
    .filter((row) => row.assigned || row.calls || row.booked || row.booked === null)
    .sort((a, b) => (b.booked || 0) - (a.booked || 0) || a.name.localeCompare(b.name)),
);
const unassigned = computed(() => (assurance.value ? free.value : props.summary.unassigned) ?? 0);
const todo = computed(() =>
  [
    {
      key: 'missing-updates',
      count: missing.value || 0,
      one: 'visite sans résultat',
      many: 'visites sans résultat',
      note: 'Terminées depuis plus de 24 heures',
    },
    {
      key: 'followups',
      count: overdue.value || 0,
      one: 'tâche en retard',
      many: 'tâches en retard',
      note: 'À relancer ou à réattribuer',
    },
    {
      key: 'contacts',
      count: unassigned.value,
      one: 'prospect sans setter',
      many: 'prospects sans setter',
      note: 'À donner dans un lot',
    },
  ].filter((item) => item.count > 0),
);
const initials = (name: string) => name.slice(0, 2).toUpperCase();
const treated = (row: Row) =>
  row.left === null || !row.assigned
    ? 0
    : Math.round(((row.assigned - row.left) / row.assigned) * 100);
const nameKey = (value: unknown) =>
  String(value ?? '')
    .trim()
    .toLocaleLowerCase('fr-CA')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
async function loadTeam(own: number) {
  teamBusy.value = true;
  teamError.value = '';
  const day = today(),
    period = `from=${day}&to=${day}`;
  try {
    const [directory, lots, phone] = await Promise.all([
      props.request('setter-performance/'),
      props.request(assurance.value ? 'lots/' : 'work-queue/lots/').catch(() => null),
      props.portal
        ? props.portal(`${props.workspace}/performance-calls/?${period}&team=1`).catch(() => null)
        : null,
    ]);
    const dialled = (person: any) =>
      phone?.team.find(
        (item: any) =>
          item.user_id === person.id || nameKey(item.user__username) === nameKey(person.name),
      )?.attempts ?? 0;
    const rows: Row[] = [];
    const people = directory.agents || [];
    // Six at a time: one request per setter, without flooding the server for a large team.
    for (let start = 0; start < people.length; start += 6)
      rows.push(
        ...(await Promise.all(
          people.slice(start, start + 6).map(async (person: any) => {
            const lot = lots?.setters.find((item: any) => item.id === person.id);
            const result = await props
              .request(`setter-performance/${person.id}/?${period}`)
              .catch(() => null);
            return {
              id: person.id,
              name: person.name,
              booked: result?.totals?.booked ?? null,
              calls: phone ? dialled(person) : null,
              assigned: lot?.assigned ?? 0,
              left: lot?.callable ?? null,
            };
          }),
        )),
      );
    if (!live(own)) return;
    team.value = rows;
    free.value = lots?.available ?? null;
    calls.value = phone
      ? phone.team.reduce((total: number, item: any) => total + (item.attempts || 0), 0)
      : null;
  } catch (e: any) {
    if (live(own)) teamError.value = e.message || 'Équipe indisponible.';
  } finally {
    if (live(own)) teamBusy.value = false;
  }
}
async function loadTodo(own: number) {
  todoBusy.value = true;
  const problems: string[] = [];
  let late: number | null = null,
    pending: number | null = assurance.value ? null : (props.summary.open_follow_ups ?? null),
    waiting: number | null = null;
  await Promise.all([
    (async () => {
      try {
        if (assurance.value) {
          const data = await props.request('follow-ups/summary/');
          pending = data.open;
          late = data.overdue;
        } else late = (await props.request('follow-ups/?state=overdue')).count;
      } catch (e: any) {
        problems.push('Tâches indisponibles : ' + e.message);
      }
    })(),
    (async () => {
      if (assurance.value) return;
      try {
        waiting = (await props.request('visits/?period=missing_updates')).count ?? null;
      } catch (e: any) {
        problems.push('Visites sans résultat indisponibles : ' + e.message);
      }
    })(),
  ]);
  if (!live(own)) return;
  open.value = pending;
  overdue.value = late;
  missing.value = waiting;
  failed.value = problems;
  todoBusy.value = false;
}
async function loadAgenda(own: number) {
  agendaBusy.value = true;
  agendaError.value = '';
  try {
    const data = await props.request(
      assurance.value
        ? 'appointments/?period=upcoming&status=scheduled'
        : 'visits/?period=upcoming',
    );
    if (live(own))
      upcoming.value = data.results.filter((row: any) => row.status === 'scheduled').slice(0, 5);
  } catch (e: any) {
    if (live(own)) agendaError.value = e.message;
  } finally {
    if (live(own)) agendaBusy.value = false;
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
function load() {
  const own = ++version;
  void loadTeam(own);
  void loadTodo(own);
  void loadAgenda(own);
}
function refresh() {
  emit('refresh');
  load();
}
onMounted(load);
onBeforeUnmount(() => version++);
</script>
<template>
  <section class="admin-accueil">
    <header class="admin-tete">
      <strong class="admin-grand">{{ booked ?? '–' }}</strong>
      <div>
        <h1>Rendez-vous pris aujourd’hui</h1>
        <p class="admin-chiffres">
          <span
            ><b>{{ calls ?? '–' }}</b
            >appels lancés</span
          ><span
            ><b>{{ open ?? '–' }}</b
            >tâches ouvertes</span
          ><span
            ><b>{{ summary.contacts ?? summary.prospects ?? 0 }}</b
            >prospects</span
          >
        </p>
      </div>
      <div class="admin-tete-actions">
        <button class="primary" @click="$emit('navigate', 'contacts')">Attribuer un lot</button>
        <button
          class="admin-actualiser"
          :disabled="teamBusy || todoBusy || agendaBusy"
          @click="refresh"
        >
          <RefreshCw :size="15" />Actualiser
        </button>
      </div>
    </header>
    <div class="admin-colonnes">
      <section class="admin-equipe">
        <h2>L’équipe</h2>
        <p v-if="teamBusy && !team.length" role="status">Chargement de l’équipe…</p>
        <p v-else-if="teamError" role="alert">{{ teamError }}</p>
        <p v-else-if="!shown.length">Aucun setter n’a encore de lot ni d’appel aujourd’hui.</p>
        <table v-else>
          <thead>
            <tr>
              <th>Setter</th>
              <th>Appels</th>
              <th>RDV</th>
              <th>{{ assurance ? 'Prospects en cours' : 'Lot déjà appelé' }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in shown" :key="row.id">
              <th scope="row">
                <span class="pastille" aria-hidden="true">{{ initials(row.name) }}</span
                >{{ row.name }}
              </th>
              <td>{{ row.calls ?? '–' }}</td>
              <td class="admin-rdv">{{ row.booked ?? '–' }}</td>
              <td v-if="row.left !== null && row.assigned" class="admin-lot">
                <progress :value="treated(row)" max="100">{{ treated(row) }} %</progress
                ><span>{{ treated(row) }} %</span
                ><small>{{ row.left }} à appeler sur {{ row.assigned }}</small>
              </td>
              <td v-else class="admin-lot" :data-label="row.assigned ? 'Prospects en cours' : null">
                {{ row.assigned || 'Aucun lot' }}
              </td>
            </tr>
          </tbody>
        </table>
      </section>
      <section class="admin-regler">
        <h2>À régler</h2>
        <p v-for="problem in failed" :key="problem" role="alert">
          {{ problem }} <button class="text-link" @click="load">Réessayer</button>
        </p>
        <p v-if="todoBusy && !todo.length" role="status">Chargement…</p>
        <p v-else-if="!todo.length && !failed.length">Rien à régler pour le moment.</p>
        <ul>
          <li v-for="item in todo" :key="item.key">
            <span
              ><strong>{{ item.count }} {{ item.count > 1 ? item.many : item.one }}</strong
              >{{ item.note }}</span
            >
            <button
              class="primary"
              :aria-label="'Voir : ' + item.many"
              @click="$emit('navigate', item.key)"
            >
              Voir
            </button>
          </li>
        </ul>
      </section>
    </div>
    <section class="admin-agenda">
      <header>
        <h2>
          {{ assurance ? 'Prochains rendez-vous de l’équipe' : 'Prochaines visites de l’équipe' }}
        </h2>
        <button class="text-link" @click="$emit('navigate', 'appointments')">
          Tout voir<ArrowRight :size="16" />
        </button>
      </header>
      <p v-if="agendaBusy && !upcoming.length" role="status">Chargement de l’agenda…</p>
      <p v-else-if="agendaError" role="alert">{{ agendaError }}</p>
      <p v-else-if="!upcoming.length">
        Aucun {{ assurance ? 'rendez-vous' : 'créneau' }} à venir dans l’équipe.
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
    <CrmAdminActivity :workspace="workspace" :request="request" />
    <section v-if="assurance" class="admin-alertes" aria-labelledby="admin-alertes-titre">
      <h2 id="admin-alertes-titre">Alertes et notifications</h2>
      <div><slot /></div>
    </section>
  </section>
</template>
