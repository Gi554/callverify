<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed } from 'vue';
import { Search } from 'lucide-vue-next';
import ProspectExport from './ProspectExport.vue';
const props = defineProps<{ workspace: string; request: (path: string) => Promise<any> }>();
const emit = defineEmits<{ open: [value: { id: number; mode: 'edit' }] }>();
const form = ref<Record<string, string>>({
  name: '',
  phone: '',
  owner_id: '',
  setter_id: '',
  target_id: '',
  campaign_id: '',
  appointment_id: '',
  contact_status: '',
  appointment_status: '',
  from_date: '',
  to_date: '',
});
const applied = ref<Record<string, string>>({}),
  data = ref<any>(null),
  page = ref(1),
  busy = ref(false),
  exporting = ref(false),
  error = ref('');
let version = 0;
const extra = computed(
  () =>
    Object.entries(form.value).filter(([key, v]) => v && !['name', 'phone'].includes(key)).length,
);
const blocked = computed(() => busy.value || exporting.value);
const label = (list: any[], value: any) =>
  list?.find((item: any) => String(item.id) === String(value))?.name || value || '—';
const date = (value: string) =>
  new Intl.DateTimeFormat('fr-CA', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Toronto',
  }).format(new Date(value));
async function load(reset = false) {
  if (reset) {
    page.value = 1;
    applied.value = Object.fromEntries(Object.entries(form.value).filter(([, value]) => value));
  }
  const current = ++version;
  busy.value = true;
  error.value = '';
  try {
    const result = await props.request(
      'admin-search/?' + new URLSearchParams({ ...applied.value, page: String(page.value) }),
    );
    if (current === version) data.value = result;
  } catch (e: any) {
    if (current === version) {
      data.value = null;
      error.value = e.message || 'Recherche indisponible.';
    }
  } finally {
    if (current === version) busy.value = false;
  }
}
function reset() {
  for (const key in form.value) form.value[key] = '';
  load(true);
}
onMounted(() => load());
onBeforeUnmount(() => version++);
</script>
<template>
  <div class="admin-search">
    <header class="page-tete"><h1>Recherche</h1></header>
    <form class="recherche" @submit.prevent="load(true)">
      <label
        >Nom du prospect<input
          v-model="form.name"
          maxlength="250"
          :disabled="blocked"
          placeholder="Nom ou prénom" /></label
      ><label
        >Téléphone<input
          v-model="form.phone"
          maxlength="100"
          :disabled="blocked"
          placeholder="Numéro complet ou partiel"
      /></label>
      <div class="search-actions">
        <button class="primary" :disabled="blocked"><Search :size="16" />Rechercher</button
        ><button type="button" class="secondary" :disabled="blocked" @click="reset">
          Réinitialiser
        </button>
      </div>
      <details class="replie">
        <summary>Plus de critères{{ extra ? ` (${extra})` : '' }}</summary>
        <div class="criteres">
          <label
            >Setter actuel<select v-model="form.owner_id" :disabled="blocked">
              <option value="">Tous</option>
              <option
                v-for="item in data?.options.setters || []"
                :key="item.id"
                :value="String(item.id)"
              >
                {{ item.name }}
              </option>
            </select></label
          >
          <label
            >Setter à la réservation<select v-model="form.setter_id" :disabled="blocked">
              <option value="">Tous</option>
              <option
                v-for="item in data?.options.setters || []"
                :key="item.id"
                :value="String(item.id)"
              >
                {{ item.name }}
              </option>
            </select></label
          >
          <label
            >{{ workspace === 'assurance' ? 'Conseiller du rendez-vous' : 'Client de la visite'
            }}<select v-model="form.target_id" :disabled="blocked">
              <option value="">Tous</option>
              <option
                v-for="item in data?.options.targets || []"
                :key="item.id"
                :value="String(item.id)"
              >
                {{ item.name }}
              </option>
            </select></label
          >
          <label
            >{{ workspace === 'assurance' ? 'Campagne / lot importé' : 'Campagne'
            }}<select v-model="form.campaign_id" :disabled="blocked">
              <option value="">Toutes</option>
              <option
                v-for="item in data?.options.campaigns || []"
                :key="item.id"
                :value="String(item.id)"
              >
                {{ item.name }}
              </option>
            </select></label
          >
          <label
            >Référence du rendez-vous<input
              v-model="form.appointment_id"
              type="number"
              min="1"
              :disabled="blocked"
          /></label>
          <label
            >Statut de la fiche<select v-model="form.contact_status" :disabled="blocked">
              <option value="">Tous</option>
              <option
                v-for="item in data?.options.contact_statuses || []"
                :key="item.id"
                :value="item.id"
              >
                {{ item.name }}
              </option>
            </select></label
          >
          <label
            >Résultat du rendez-vous<select v-model="form.appointment_status" :disabled="blocked">
              <option value="">Tous</option>
              <option
                v-for="item in data?.options.appointment_statuses || []"
                :key="item.id"
                :value="item.id"
              >
                {{ item.name }}
              </option>
            </select></label
          >
          <label
            >Début du rendez-vous : du<input
              v-model="form.from_date"
              type="date"
              :disabled="blocked" /></label
          ><label>Au inclus<input v-model="form.to_date" type="date" :disabled="blocked" /></label>
        </div>
      </details>
    </form>
    <p v-if="error" role="alert" class="error">{{ error }}</p>
    <section v-if="data">
      <header class="page-tete">
        <div>
          <h2>{{ data.count }} fiche(s) trouvée(s)</h2>
          <p>Les exports reprennent la dernière recherche appliquée, sur toutes ses pages.</p>
        </div>
        <ProspectExport
          :request="request"
          path="admin-search/"
          :filters="applied"
          :blocked="busy"
          :filename="'recherche-' + workspace"
          @busy="exporting = $event"
        />
      </header>
      <div class="lignes">
        <table>
          <thead>
            <tr>
              <th>Prospect</th>
              <th>Setter actuel</th>
              <th>Rendez-vous correspondant</th>
              <th>Résultat</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in data.results" :key="row.id">
              <td data-label="Prospect">
                <strong>{{ row.name || 'Fiche #' + row.id }}</strong
                ><small>{{ row.phone }} · #{{ row.id }}</small
                ><small>{{ label(data.options.contact_statuses, row.contact_status) }}</small>
              </td>
              <td data-label="Setter actuel">
                {{ row.owner_name || row.owner_id || 'Non attribué' }}
              </td>
              <td data-label="Rendez-vous">
                <template v-if="row.appointment_id"
                  ><strong>#{{ row.appointment_id }} · {{ date(row.starts_at) }}</strong
                  ><small>Setter : {{ row.setter_name || row.setter_id }}</small
                  ><small
                    >{{ workspace === 'assurance' ? 'Conseiller' : 'Client' }} :
                    {{ row.target_name || row.target_id }}</small
                  ></template
                ><span v-else>Aucun rendez-vous</span>
              </td>
              <td data-label="Résultat">
                {{ label(data.options.appointment_statuses, row.appointment_status) }}
              </td>
              <td data-label="Action">
                <button
                  class="secondary"
                  :disabled="blocked"
                  @click="emit('open', { id: row.id, mode: 'edit' })"
                >
                  Ouvrir la fiche
                </button>
              </td>
            </tr>
            <tr v-if="!data.results.length">
              <td colspan="5">Aucune fiche ne correspond à ces critères.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <footer class="carnet-pages">
        <span>Page {{ page }}</span
        ><button
          class="secondary"
          :disabled="blocked || page === 1"
          @click="
            page--;
            load();
          "
        >
          Précédent</button
        ><button
          class="secondary"
          :disabled="blocked || page * 25 >= data.count"
          @click="
            page++;
            load();
          "
        >
          Suivant
        </button>
      </footer>
      <p class="search-definition">{{ data.definition }}</p>
    </section>
  </div>
</template>
