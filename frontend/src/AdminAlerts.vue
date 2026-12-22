<script setup lang="ts">
import { computed, ref, onMounted, onBeforeUnmount } from 'vue';
import { CheckCircle2 } from 'lucide-vue-next';
import CarnetFiches from './CarnetFiches.vue';
import { wideScreen, type Ligne } from './agenda-jour';
import SidePanel from './SidePanel.vue';
const props = defineProps<{
  workspace: string;
  request: (path: string, body?: any) => Promise<any>;
}>();
const data = ref<any>(null),
  kind = ref('missing_results'),
  page = ref(1),
  busy = ref(false),
  error = ref(''),
  selected = ref<any>(null),
  note = ref('');
// On a phone the categories come first; the items open after a choice.
const shown = ref(wideScreen());
const lines = computed<Ligne[]>(() =>
  (data.value?.kinds || []).map((item: any, id: number) => ({
    id,
    time: String(item.count),
    name: item.label,
    alert: item.count > 0,
  })),
);
const current = computed(() =>
  (data.value?.kinds || []).findIndex((item: any) => item.kind === kind.value),
);
let version = 0;
const date = (s: string) =>
  new Intl.DateTimeFormat('fr-CA', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Toronto',
  }).format(new Date(s));
async function load() {
  const current = ++version;
  busy.value = true;
  error.value = '';
  try {
    const value = await props.request(
      'admin-alerts/?' + new URLSearchParams({ kind: kind.value, page: String(page.value) }),
    );
    if (current === version) data.value = value;
  } catch (e: any) {
    if (current === version) {
      data.value = null;
      error.value = e.message || 'Alertes indisponibles.';
    }
  } finally {
    if (current === version) busy.value = false;
  }
}
function choose(value: string) {
  kind.value = value;
  page.value = 1;
  shown.value = true;
  load();
}
function open(row: any) {
  selected.value = row;
  note.value = '';
}
async function acknowledge() {
  busy.value = true;
  error.value = '';
  try {
    await props.request('admin-alerts/', {
      kind: selected.value.kind,
      id: selected.value.id,
      signature: selected.value.signature,
      note: note.value,
    });
    selected.value = null;
    await load();
  } catch (e: any) {
    error.value = e.message || 'Enregistrement impossible.';
  } finally {
    busy.value = false;
  }
}
onMounted(load);
onBeforeUnmount(() => version++);
</script>
<template>
  <div class="admin-alerts">
    <CarnetFiches
      :rows="lines"
      :selected="shown && data ? current : null"
      back="Toutes les alertes"
      hint="Choisissez une catégorie."
      @select="choose(data.kinds[$event].kind)"
      @back="shown = false"
    >
      <template #head>
        <h1>À régler</h1>
        <p v-if="error && !selected" role="alert">{{ error }}</p>
        <p v-else-if="!data" role="status">Chargement des alertes…</p>
      </template>
      <template #foot>
        <nav class="carnet-liens">
          <button :disabled="busy" @click="load">Actualiser</button>
        </nav>
      </template>
      <template v-if="data">
        <h2>{{ data.kinds[current]?.label }}</h2>
        <p>Contrôlé le {{ date(data.checked_at) }}, heure du Québec.</p>
        <article v-for="row in data.results" :key="row.signature" class="alert-row">
          <div>
            <strong>{{ row.title }}</strong>
            <p>
              Référence #{{ row.reference
              }}<span v-if="row.starts_at"> · {{ date(row.starts_at) }}</span
              ><span v-if="row.due_at"> · Échéance : {{ date(row.due_at) }}</span>
            </p>
            <small v-if="row.review"
              ><CheckCircle2 :size="13" />Prise en charge par le compte #{{
                row.review.actor_id
              }}
              le {{ date(row.review.created_at) }}</small
            ><small v-else>À examiner</small>
          </div>
          <button class="secondary" :disabled="busy" @click="open(row)">Consulter</button>
        </article>
        <p v-if="!data.results.length">Aucun élément actif dans cette catégorie.</p>
        <footer v-if="data.count > 25" class="carnet-pages">
          <span>{{ data.count }} élément(s) · Page {{ page }}</span
          ><button
            class="secondary"
            :disabled="busy || page === 1"
            @click="
              page--;
              load();
            "
          >
            Précédent</button
          ><button
            class="secondary"
            :disabled="busy || page * 25 >= data.count"
            @click="
              page++;
              load();
            "
          >
            Suivant
          </button>
        </footer>
        <p class="carnet-reste">
          Une alerte prise en charge reste affichée tant que sa cause existe. Si le dossier change,
          il faut la vérifier à nouveau.
        </p>
      </template>
    </CarnetFiches>
    <SidePanel
      :open="!!selected"
      title="Examiner l’alerte"
      :eyebrow="'ALERTES · ' + workspace.toUpperCase()"
      :close-disabled="busy"
      @request-close="selected = null"
    >
      <template v-if="selected"
        ><h3>{{ selected.title }}</h3>
        <p>Référence #{{ selected.reference }}</p>
        <dl class="alert-details">
          <template v-for="(value, key) in selected.details" :key="key"
            ><dt>{{ key }}</dt>
            <dd>{{ typeof value === 'boolean' ? (value ? 'Oui' : 'Non') : value }}</dd></template
          >
        </dl>
        <p v-if="error" role="alert" class="error">{{ error }}</p>
        <section v-if="selected.review" class="iso-panel">
          <h3>Prise en charge enregistrée</h3>
          <p>Compte #{{ selected.review.actor_id }} · {{ date(selected.review.created_at) }}</p>
          <p>{{ selected.review.note }}</p>
        </section>
        <form v-else class="iso-panel" @submit.prevent="acknowledge">
          <label
            >Note de prise en charge<textarea
              v-model="note"
              required
              maxlength="1000"
              rows="4"
              :disabled="busy"
            />
          </label>
          <p>
            Cette action ne modifie ni le rendez-vous, ni la tâche, ni le décompte des rendez-vous
            payables. Corrigez ensuite le dossier concerné dans son module habituel.
          </p>
          <button class="primary" :disabled="busy || !note.trim()">
            Marquer comme pris en charge
          </button>
        </form>
      </template></SidePanel
    >
  </div>
</template>
