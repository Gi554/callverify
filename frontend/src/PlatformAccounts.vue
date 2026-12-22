<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { Search, ShieldCheck, SlidersHorizontal, UsersRound } from 'lucide-vue-next';

type Account = {
  id: number;
  username: string;
  email: string;
  active: boolean;
  protected: boolean;
  memberships: { workspace: string; role: string; active: boolean }[];
};
const props = defineProps<{
  lookupOnly?: boolean;
  request: (path: string, body?: unknown) => Promise<any>;
}>();
const emit = defineEmits<{ changed: [] }>();
const search = ref('');
const filter = ref('');
const page = ref(1);
const accounts = ref<Account[]>([]);
const hasNext = ref(false);
const busy = ref(false);
const error = ref('');
const notice = ref('');
const selected = ref<Account>();
const action = ref('');
const reason = ref('');
const workspace = ref('assurance');
const scoped = computed(() => ['grant_admin', 'suspend_admin', 'support'].includes(action.value));
const supportGrants = computed(
  () => selected.value?.memberships.filter((grant) => grant.active) || [],
);
const spaces: Record<string, string> = { assurance: 'Assurance', isolation: 'Isolation' };

async function load(next = 1) {
  const response = await props.request(
    `platform/accounts/?page=${next}&search=${encodeURIComponent(filter.value)}`,
  );
  accounts.value = response.results;
  page.value = next;
  hasNext.value = !!response.next;
}
async function run(work: () => Promise<void>) {
  if (busy.value) return;
  busy.value = true;
  error.value = '';
  try {
    await work();
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Action indisponible.';
  } finally {
    busy.value = false;
  }
}
function lookup() {
  void run(async () => {
    selected.value = undefined;
    notice.value = '';
    filter.value = search.value.trim();
    if (props.lookupOnly && !filter.value) {
      accounts.value = [];
      page.value = 1;
      hasNext.value = false;
      return;
    }
    await load();
  });
}
function open(account: Account, assist = false) {
  selected.value = account;
  action.value = assist ? 'support' : '';
  workspace.value = assist ? supportGrants.value[0]?.workspace || '' : 'assurance';
  reason.value = '';
  notice.value = '';
}
function apply() {
  const target = selected.value;
  if (!target || !action.value) return;
  void run(async () => {
    if (action.value === 'support') {
      await props.request(`platform/accounts/${target.id}/support/`, {
        workspace: workspace.value,
        reason: reason.value.trim(),
      });
      window.location.assign('/crm');
      return;
    }
    await props.request(`platform/accounts/${target.id}/actions/`, {
      action: action.value,
      reason: reason.value.trim(),
      ...(scoped.value ? { workspace: workspace.value } : {}),
    });
    selected.value = undefined;
    notice.value = 'Action appliquée et journalisée.';
    emit('changed');
    await load(page.value);
  });
}
onMounted(() => {
  if (!props.lookupOnly) void run(() => load());
});
</script>

<template>
  <section class="account-panel" :aria-busy="busy">
    <header class="account-heading">
      <div class="account-title">
        <span class="heading-icon"><UsersRound :size="20" /></span>
        <div>
          <h2>{{ lookupOnly ? 'Retrouver un compte' : 'Annuaire des comptes' }}</h2>
          <p>
            {{
              lookupOnly
                ? 'Cherchez un utilisateur pour ouvrir son espace en assistance.'
                : 'Gérez les comptes et leurs droits par espace.'
            }}
          </p>
        </div>
      </div>
      <form class="controls search" @submit.prevent="lookup">
        <label>
          <span>Rechercher un compte</span>
          <input v-model="search" type="search" placeholder="Identifiant ou e-mail" />
        </label>
        <button type="submit" class="secondary" :disabled="busy">
          <Search :size="16" /> Rechercher
        </button>
      </form>
    </header>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="notice" role="status">{{ notice }}</p>
    <p v-if="busy" role="status">Traitement en cours…</p>
    <p v-else-if="!error && !accounts.length && (!lookupOnly || filter)" class="empty">
      Aucun compte trouvé.
    </p>
    <ul v-if="accounts.length" class="accounts">
      <li v-for="account in accounts" :key="account.id">
        <div class="identity">
          <strong>{{ account.username }}</strong>
          <span class="badge" :class="account.active ? 'active' : 'suspended'">
            {{ account.active ? 'Compte actif' : 'Compte suspendu' }}
          </span>
        </div>
        <div class="grants">
          <span
            v-for="grant in account.memberships"
            :key="grant.workspace"
            class="badge"
            :class="!grant.active ? 'suspended' : grant.workspace"
          >
            {{ spaces[grant.workspace] }} ·
            {{ grant.role === 'administrator' ? 'Administrateur' : grant.role }}
            {{ grant.active ? '' : '· Accès suspendu' }}
          </span>
          <span v-if="!account.memberships.length" class="no-grants">Aucun accès par espace</span>
        </div>
        <span v-if="account.protected" class="badge protected"
          ><ShieldCheck :size="15" /> Compte protégé</span
        >
        <div v-else class="controls">
          <button
            v-if="account.active && account.memberships.some((grant) => grant.active)"
            type="button"
            class="primary"
            :disabled="busy"
            @click="open(account, true)"
          >
            Se connecter en tant que
          </button>
          <button type="button" class="secondary" :disabled="busy" @click="open(account)">
            <SlidersHorizontal :size="15" /> Gérer
          </button>
        </div>
        <form
          v-if="selected && selected.id === account.id"
          class="controls action-form"
          @submit.prevent="apply"
        >
          <strong>{{ selected.username }}</strong>
          <label v-if="action !== 'support'"
            >Action<select
              v-model="action"
              required
              @change="action === 'support' && (workspace = supportGrants[0]?.workspace || '')"
            >
              <option disabled value="">Sélectionner</option>
              <option value="grant_admin">Attribuer ou réactiver un accès administrateur</option>
              <option value="suspend_admin">Suspendre un accès administrateur</option>
              <option value="revoke_sessions">Révoquer les sessions du compte</option>
              <option v-if="selected.active && supportGrants.length" value="support">
                Se connecter en tant que
              </option>
              <option v-if="selected.active" value="suspend">
                Suspendre le compte dans tous les espaces
              </option>
              <option v-else value="reactivate">Réactiver le compte</option>
            </select></label
          >
          <label v-if="scoped"
            >Espace<select v-model="workspace">
              <template v-if="action === 'support'">
                <option
                  v-for="grant in supportGrants"
                  :key="grant.workspace"
                  :value="grant.workspace"
                >
                  {{ spaces[grant.workspace] }}
                </option>
              </template>
              <template v-else>
                <option v-for="(label, key) in spaces" :key="key" :value="key">{{ label }}</option>
              </template>
            </select></label
          >
          <label>Motif<input v-model="reason" required minlength="3" maxlength="500" /></label>
          <button type="submit" class="primary" :disabled="busy">
            {{ action === 'support' ? 'Ouvrir ce compte' : 'Confirmer' }}
          </button>
          <button type="button" class="secondary" :disabled="busy" @click="selected = undefined">
            Annuler
          </button>
        </form>
      </li>
    </ul>
    <div v-if="page > 1 || hasNext" class="controls">
      <button
        type="button"
        class="secondary"
        :disabled="page <= 1 || busy"
        @click="run(() => load(page - 1))"
      >
        Précédent
      </button>
      <button
        type="button"
        class="secondary"
        :disabled="!hasNext || busy"
        @click="run(() => load(page + 1))"
      >
        Suivant
      </button>
    </div>
  </section>
</template>

<style scoped>
.account-panel {
  padding: clamp(16px, 3vw, 26px);
  background: #fff;
  border: 1px solid var(--trait);
  border-radius: 16px;
}
.account-heading,
.account-title,
.controls,
.grants {
  display: flex;
  align-items: end;
  flex-wrap: wrap;
  gap: 12px;
}
.account-heading {
  justify-content: space-between;
  align-items: center;
}
.account-title {
  align-items: center;
}
.account-title h2,
.account-title p {
  margin: 0;
}
.account-title p,
.no-grants {
  color: var(--encre-claire);
  font-size: 0.88rem;
}
.heading-icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #e7f3ed;
  color: #236452;
}
.accounts {
  list-style: none;
  padding: 0;
  margin: 18px 0 0;
  border-top: 1px solid var(--trait);
}
.accounts li {
  display: grid;
  grid-template-columns: minmax(170px, 1fr) minmax(170px, 1.5fr) auto;
  align-items: center;
  gap: 12px;
  padding: 14px 0;
  border-bottom: 1px solid var(--trait);
}
.identity {
  display: grid;
  justify-items: start;
  gap: 6px;
  overflow-wrap: anywhere;
}
.badge,
button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.badge {
  padding: 4px 9px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 650;
}
.active,
.assurance {
  color: #195746;
  background: #e7f3ed;
}
.isolation,
.protected {
  color: var(--encre-claire);
  background: var(--fond-fonce);
}
.suspended {
  color: #8a4218;
  background: #fff1e5;
}
.controls label {
  display: grid;
  gap: 4px;
}
.action-form {
  grid-column: 1 / -1;
  margin-top: 0;
  border-radius: 12px;
  background: var(--fond);
  padding: 14px;
}
.empty {
  color: var(--encre-claire);
  padding: 14px;
  background: var(--fond);
  border-radius: 10px;
}
@media (max-width: 720px) {
  .accounts li {
    grid-template-columns: 1fr;
    justify-items: start;
  }
  .search,
  .search label {
    flex: 1 1 190px;
  }
}
</style>
