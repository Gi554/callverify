<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import PortalInvitations from './PortalInvitations.vue';
import PortalPhoneExtensions from './PortalPhoneExtensions.vue';
import PortalSms from './PortalSms.vue';
import PortalCallRules from './PortalCallRules.vue';
import PortalAccessHistory from './PortalAccessHistory.vue';
import SidePanel from './SidePanel.vue';
const sections = [
  { key: 'users', label: 'Équipe' },
  { key: 'invitations', label: 'Invitations' },
  { key: 'phone', label: 'Postes téléphoniques' },
  { key: 'rules', label: 'Règles d’appel' },
  { key: 'sms', label: 'SMS NEWT' },
  { key: 'history', label: 'Journal des accès' },
];
import { UserPlus, Pause, Play, Save, ChevronLeft, ChevronRight, Trash2 } from 'lucide-vue-next';
const props = defineProps<{
  spaces: string[];
  initialSpace?: string;
  initialSection?: string;
  username: string;
  request: (path: string, body?: any, method?: string) => Promise<any>;
}>();
const activeSection = ref(props.initialSection || 'users');
const space = ref(
    props.initialSpace && props.spaces.includes(props.initialSpace)
      ? props.initialSpace
      : props.spaces[0] || '',
  ),
  search = ref(''),
  page = ref(1),
  rows = ref<any[]>([]),
  count = ref(0),
  busy = ref(false),
  error = ref(''),
  message = ref(''),
  adding = ref(false),
  chosen = ref<number | null>(null);
const deleting = ref<any>(null),
  confirmation = ref(''),
  deleteReason = ref('');
function openDelete(row: any) {
  deleting.value = { ...row };
  confirmation.value = '';
  deleteReason.value = '';
  error.value = '';
}
async function remove() {
  if (!deleting.value || busy.value) return;
  busy.value = true;
  error.value = '';
  message.value = '';
  try {
    const result = await props.request(
      base() + deleting.value.id + '/',
      { confirm_username: confirmation.value, reason: deleteReason.value },
      'DELETE',
    );
    deleting.value = null;
    confirmation.value = '';
    deleteReason.value = '';
    page.value = 1;
    await load();
    message.value = result.account_disabled
      ? 'Compte supprimé. Identifiant libéré pour une nouvelle création. Historique conservé.'
      : 'Compte supprimé de cet espace. Ses autres accès et son historique sont conservés.';
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
const form = ref({
  username: '',
  email: '',
  password: '',
  role: 'setter',
  existing: false,
  prospect_quota: '' as string | number,
  mobile: '',
});
const roles = () =>
  space.value === 'assurance'
    ? ['administrator', 'setter', 'advisor']
    : ['administrator', 'setter', 'client'];
const labels: Record<string, string> = {
  administrator: 'Administrateur',
  setter: 'Setter',
  advisor: 'Conseiller',
  client: 'Client',
  closer: 'Ancien représentant',
};
const base = () => `workspaces/${space.value}/users/`;
async function load() {
  busy.value = true;
  error.value = '';
  try {
    const data = await props.request(
      base() + `?search=${encodeURIComponent(search.value)}&page=${page.value}`,
    );
    rows.value = data.results;
    count.value = data.count;
    if (!rows.value.some((row) => row.id === chosen.value))
      chosen.value = rows.value[0]?.id ?? null;
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
async function update(row: any, changes: any) {
  busy.value = true;
  error.value = '';
  message.value = '';
  try {
    await props.request(base() + row.id + '/', changes, 'PATCH');
    message.value = 'Accès mis à jour.';
    await load();
  } catch (e: any) {
    const detail = e.message;
    await load();
    error.value = detail;
  } finally {
    busy.value = false;
  }
}
function close() {
  adding.value = false;
  form.value = {
    username: '',
    email: '',
    password: '',
    role: 'setter',
    existing: false,
    prospect_quota: '' as string | number,
    mobile: '',
  };
}
async function create() {
  busy.value = true;
  error.value = '';
  try {
    const { prospect_quota, ...values } = form.value;
    const body: Record<string, any> = values.existing
      ? { username: values.username, role: values.role, existing: true }
      : values;
    // Assurance advisors carry the number of prospects owed to their client.
    if (values.role === 'advisor') body.prospect_quota = Number(prospect_quota);
    await props.request(base(), body);
    close();
    page.value = 1;
    search.value = '';
    await load();
    message.value = 'Utilisateur associé à cet espace.';
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
watch(space, () => {
  page.value = 1;
  close();
  deleting.value = null;
  confirmation.value = '';
  deleteReason.value = '';
  message.value = '';
  load();
});
onMounted(load);
</script>
<template>
  <section class="access-panel">
    <header class="access-heading">
      <div>
        <h1>Administration</h1>
        <p>Gérez les utilisateurs et les accès de votre espace.</p>
      </div>
      <button
        v-if="activeSection === 'users'"
        class="primary"
        :disabled="busy"
        @click="adding = true"
      >
        <UserPlus :size="17" />Ajouter un utilisateur
      </button>
    </header>
    <nav class="access-navigation" aria-label="Rubriques de l’administration">
      <button
        v-for="section in sections.filter((item) => item.key !== 'sms' || space === 'isolation')"
        :key="section.key"
        :aria-current="activeSection === section.key ? 'page' : undefined"
        :disabled="busy"
        @click="
          activeSection = section.key;
          close();
          message = '';
          error = '';
        "
      >
        {{ section.label }}
      </button>
    </nav>
    <p v-if="error" role="alert" class="error">{{ error }}</p>
    <p v-if="message" role="status">{{ message }}</p>
    <div class="access-toolbar">
      <label
        >Espace administré<select v-model="space" :disabled="busy">
          <option v-for="item in spaces" :key="item" :value="item">
            {{ item === 'assurance' ? 'Assurance' : 'Isolation' }}
          </option>
        </select></label
      >
      <form
        v-if="activeSection === 'users'"
        @submit.prevent="
          page = 1;
          load();
        "
      >
        <label
          >Rechercher un utilisateur<input
            v-model="search"
            placeholder="Identifiant ou e-mail" /></label
        ><button class="secondary" :disabled="busy">Rechercher</button>
      </form>
    </div>
    <template v-if="activeSection === 'users'">
      <div class="equipe">
        <p v-if="!rows.length" role="status">
          {{ busy ? 'Chargement…' : 'Aucun utilisateur trouvé.' }}
        </p>
        <div class="equipe-gens" role="group" aria-label="Personnes de l’équipe">
          <button
            v-for="row in rows"
            :key="row.id"
            :class="{ choisi: row.id === chosen, inactif: !(row.active && row.account_active) }"
            :aria-pressed="row.id === chosen"
            @click="chosen = row.id"
          >
            <b aria-hidden="true">{{ row.username.slice(0, 2).toUpperCase() }}</b
            ><strong>{{ row.username }}</strong
            ><span>{{ row.active && row.account_active ? labels[row.role] : 'Suspendu' }}</span>
          </button>
        </div>
      </div>
      <template v-for="row in rows" :key="row.id">
        <section v-if="row.id === chosen" class="equipe-compte" aria-label="Son compte">
          <div>
            <h2>{{ row.username }}</h2>
            <p>
              {{ row.email || 'Aucun e-mail' }}
              <template v-if="row.username === username"> · Votre compte</template>
            </p>
            <span
              :class="['access-status', row.active && row.account_active ? 'enabled' : 'disabled']"
              >{{
                !row.account_active ? 'Compte désactivé' : row.active ? 'Actif' : 'Suspendu'
              }}</span
            >
          </div>
          <div class="equipe-role">
            <label
              >Rôle dans cet espace
              <select
                v-model="row.role"
                :disabled="busy || row.username === username"
                :aria-label="'Rôle de ' + row.username"
              >
                <option v-for="role in roles()" :key="role" :value="role">
                  {{ labels[role] }}
                </option>
              </select>
            </label>
            <label v-if="row.role === 'advisor'" class="access-quota"
              >Prospects à fournir<input
                v-model.number="row.prospect_quota"
                type="number"
                min="1"
                max="100000"
                inputmode="numeric"
                :disabled="busy"
                :aria-label="'Prospects à fournir pour ' + row.username"
            /></label>
            <div class="access-actions">
              <button
                class="secondary"
                :disabled="busy || row.username === username"
                @click="
                  update(
                    row,
                    row.role === 'advisor'
                      ? { role: row.role, prospect_quota: row.prospect_quota || null }
                      : { role: row.role },
                  )
                "
                :aria-label="'Enregistrer le rôle de ' + row.username"
              >
                <Save :size="16" />Enregistrer</button
              ><button
                class="secondary"
                :disabled="busy || row.username === username"
                @click="update(row, { active: !row.active })"
              >
                <Pause v-if="row.active" :size="16" /><Play v-else :size="16" />{{
                  row.active ? 'Suspendre' : 'Réactiver'
                }}
              </button>
              <button
                v-if="row.can_delete"
                class="secondary access-delete"
                :disabled="busy"
                :aria-label="'Supprimer le compte ' + row.username"
                @click="openDelete(row)"
              >
                <Trash2 :size="16" />Supprimer
              </button>
            </div>
          </div>
        </section>
      </template>
      <div class="access-pagination">
        <span>{{ count }} utilisateur(s) · page {{ page }}</span
        ><button
          class="secondary"
          :disabled="busy || page === 1"
          @click="
            page--;
            load();
          "
        >
          <ChevronLeft :size="16" />Précédent</button
        ><button
          class="secondary"
          :disabled="busy || page * 25 >= count"
          @click="
            page++;
            load();
          "
        >
          Suivant<ChevronRight :size="16" />
        </button>
      </div>
      <p class="subtle">
        La suppression désactive définitivement le compte, révoque ses sessions et libère ses
        identifiants. Les historiques métier restent conservés sous une identité technique
        anonymisée.
      </p>
      <section v-if="adding" class="card access-form" aria-label="Ajouter un utilisateur">
        <h2>Ajouter à {{ space === 'assurance' ? 'Assurance' : 'Isolation' }}</h2>
        <form @submit.prevent="create">
          <label
            >Type d’ajout<select
              v-model="form.existing"
              :disabled="busy"
              @change="
                form.password = '';
                form.email = '';
              "
            >
              <option :value="false">Créer un nouveau compte</option>
              <option :value="true">Associer un compte existant</option>
            </select></label
          ><label
            >Identifiant<input
              v-model="form.username"
              required
              maxlength="150"
              autocomplete="off" /></label
          ><template v-if="!form.existing"
            ><label
              >E-mail (facultatif)<input
                v-model="form.email"
                type="email"
                autocomplete="off" /></label
            ><label
              >Téléphone mobile (facultatif)<input
                v-model="form.mobile"
                type="tel"
                autocomplete="tel"
                placeholder="438 738-8944" /></label
            ><label
              >Mot de passe initial (12 caractères minimum)<input
                v-model="form.password"
                type="password"
                minlength="12"
                maxlength="256"
                required
                autocomplete="new-password" /></label></template
          ><label
            >Rôle<select v-model="form.role">
              <option v-for="role in roles()" :key="role" :value="role">{{ labels[role] }}</option>
            </select></label
          ><label v-if="form.role === 'advisor'"
            >Nombre de prospects à fournir<input
              v-model="form.prospect_quota"
              type="number"
              min="1"
              max="100000"
              required
              inputmode="numeric"
          /></label>
          <p class="subtle">
            L’association d’un compte existant conserve ses autres accès et son mot de passe.
          </p>
          <div class="access-actions">
            <button class="primary" :disabled="busy">Ajouter</button
            ><button type="button" class="secondary" :disabled="busy" @click="close">
              Annuler
            </button>
          </div>
        </form>
      </section>
    </template>
    <div v-else class="access-section">
      <PortalAccessHistory
        v-if="activeSection === 'history'"
        :key="space"
        :space="space"
        :request="request"
      /><PortalPhoneExtensions
        v-else-if="activeSection === 'phone'"
        :key="'phone-' + space"
        :space="space"
        :request="request"
      /><PortalCallRules
        v-else-if="activeSection === 'rules'"
        :key="'rules-' + space"
        :space="space"
        :request="request"
      /><PortalSms
        v-else-if="activeSection === 'sms' && space === 'isolation'"
        :request="request"
      /><PortalInvitations
        v-else-if="activeSection === 'invitations'"
        :key="space"
        :space="space"
        :request="request"
      />
    </div>
    <SidePanel
      :open="!!deleting"
      title="Supprimer ce compte de l’espace"
      eyebrow="ADMINISTRATION · UTILISATEURS"
      :close-disabled="busy"
      @request-close="deleting = null"
    >
      <form v-if="deleting" class="delete-account-form" @submit.prevent="remove">
        <p>
          <strong>{{ deleting.username }}</strong> sera retiré de l’espace
          {{ space === 'assurance' ? 'Assurance' : 'Isolation' }}. La suspension reste disponible si
          vous souhaitez seulement bloquer temporairement son accès.
        </p>
        <p>
          Les fiches, rendez-vous, appels et historiques restent conservés sous une identité
          technique anonymisée. Si ce compte possède un accès dans un autre espace, celui-ci est
          conservé. Ses connexions d’agenda pour cet espace sont désactivées ; les événements déjà
          présents dans l’agenda ne sont pas annulés.
        </p>
        <p>
          Sans autre accès, ses identifiants de connexion sont supprimés et son identifiant devient
          réutilisable. Un compte recréé sera distinct, sans reprise des anciens accès ou
          historiques.
        </p>
        <label
          >Motif de suppression<textarea
            v-model="deleteReason"
            required
            maxlength="1000"
            rows="3"
            :disabled="busy"
          />
        </label>
        <label
          >Pour confirmer, saisissez {{ deleting.username
          }}<input v-model="confirmation" required autocomplete="off" :disabled="busy"
        /></label>
        <p v-if="error" role="alert" class="error">{{ error }}</p>
        <div class="access-actions">
          <button
            type="submit"
            class="primary delete-confirm"
            :disabled="busy || confirmation !== deleting.username || !deleteReason.trim()"
          >
            <Trash2 :size="16" />Confirmer la suppression</button
          ><button type="button" class="secondary" :disabled="busy" @click="deleting = null">
            Annuler
          </button>
        </div>
      </form>
    </SidePanel>
  </section>
</template>
<style scoped>
.delete-account-form {
  display: grid;
  gap: 18px;
}
.delete-account-form label {
  display: grid;
  gap: 8px;
}
.delete-account-form p {
  font-size: 13px;
  line-height: 1.6;
  color: var(--encre-claire);
}
.access-delete {
  color: #b42318;
  border-color: #f2c7c1;
}
.delete-confirm {
  background: #b42318;
}
.access-quota {
  display: grid;
  gap: 4px;
  margin-top: 8px;
  font-size: 12px;
  color: var(--encre-claire);
}
.access-quota input {
  max-width: 130px;
}
.access-panel {
  margin-top: 35px;
}
.access-toolbar,
.access-toolbar form,
.access-pagination,
.access-actions {
  display: flex;
  gap: 12px;
  align-items: end;
  flex-wrap: wrap;
}
.access-toolbar {
  justify-content: space-between;
  margin: 25px 0;
}
.access-panel select {
  padding: 12px;
  border: 1px solid var(--trait);
  border-radius: 10px;
  background: #fff;
  color: var(--encre);
}
.access-panel small {
  display: block;
  color: var(--encre-claire);
  margin-top: 6px;
}
.access-panel td {
  padding: 18px;
}
.access-pagination {
  justify-content: end;
  align-items: center;
  margin: 20px 0;
}
.access-pagination span {
  margin-right: auto;
  color: var(--encre-claire);
}
.access-status {
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 12px;
}
.enabled {
  background: var(--fond-fonce);
  color: var(--encre);
}
.disabled {
  background: #fbe9df;
  color: #99532d;
}
.access-form {
  padding: 28px;
  margin-top: 28px;
  max-width: 600px;
}
.access-form form {
  display: grid;
  gap: 18px;
}
.access-panel button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
@media (max-width: 650px) {
  .access-toolbar form {
    width: 100%;
  }
  .access-toolbar form label {
    flex: 1;
  }
}
</style>
<style scoped>
.access-panel {
  margin: 0;
  background: #fff;
  min-height: 70vh;
}
.access-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 24px;
}
.access-heading h1 {
  font-size: 22px;
  letter-spacing: -0.4px;
  margin: 0;
  color: var(--encre);
}
.access-heading p {
  font-size: 13px;
  color: var(--encre-claire);
  margin: 8px 0 0;
}
.access-navigation {
  display: flex;
  gap: 24px;
  padding: 0 24px;
  border-bottom: 1px solid var(--trait);
  overflow-x: auto;
}
.access-navigation button {
  white-space: nowrap;
  border: 0;
  border-bottom: 3px solid transparent;
  background: none;
  color: var(--encre-claire);
  padding: 16px 0;
  font-size: 13px;
  cursor: pointer;
}
.access-navigation button[aria-current] {
  color: var(--encre);
  border-bottom-color: var(--encre);
  font-weight: 600;
}
.access-toolbar {
  margin: 0;
  padding: 22px 24px;
  background: var(--fond);
  border-bottom: 1px solid var(--trait);
  align-items: center;
}
.access-toolbar form {
  align-items: end;
}
.access-panel select {
  border-color: var(--trait);
  border-radius: 5px;
  color: var(--encre);
  padding: 10px 12px;
}
.access-panel .table-scroll {
  border: 0;
  border-radius: 0;
  box-shadow: none;
  margin: 0;
}
.access-panel td {
  padding: 16px 24px;
}
.access-panel small {
  color: var(--encre-claire);
}
.access-status {
  border-radius: 16px;
  white-space: nowrap;
}
.enabled {
  background: #e6f5ed;
  color: #24744c;
}
.disabled {
  background: #fff0e6;
  color: #a15b26;
}
.access-pagination {
  margin: 0;
  padding: 18px 24px;
  border-bottom: 1px solid var(--trait);
  font-size: 12px;
}
.access-panel > p {
  margin: 16px 24px;
  font-size: 12px;
}
.access-form {
  margin: 24px;
  max-width: 680px;
  border-color: var(--trait);
  border-radius: 8px;
}
.access-section {
  padding: 24px;
}
.access-actions {
  align-items: center;
  gap: 8px;
}
@media (max-width: 720px) {
  .access-heading {
    align-items: start;
    flex-direction: column;
    padding: 18px;
  }
  .access-navigation {
    padding: 0 18px;
    gap: 20px;
  }
  .access-toolbar,
  .access-section {
    padding: 18px;
  }
  .access-form {
    margin: 18px;
  }
  .access-panel td {
    padding: 12px;
  }
  .access-pagination {
    padding: 16px;
    flex-wrap: wrap;
  }
}
</style>
