<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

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
const roles: Record<string, string> = {
  administrator: 'Administrateur',
  setter: 'Setter',
  advisor: 'Conseiller',
  client: 'Client',
};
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
  <section class="comptes" :class="{ recherche: lookupOnly }" :aria-busy="busy">
    <form class="comptes-recherche" @submit.prevent="lookup">
      <h2>{{ lookupOnly ? 'Aider quelqu’un' : 'Tous les comptes' }}</h2>
      <label>
        <span>{{
          lookupOnly
            ? 'Trouvez son compte pour ouvrir son espace à sa place.'
            : 'Rechercher un compte'
        }}</span>
        <input v-model="search" type="search" placeholder="Identifiant ou e-mail" />
      </label>
      <button type="submit" class="primary" :disabled="busy">Rechercher</button>
    </form>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="notice" role="status">{{ notice }}</p>
    <p v-if="busy" role="status">Traitement en cours…</p>
    <p v-else-if="!error && !accounts.length && (!lookupOnly || filter)">Aucun compte trouvé.</p>
    <ul v-if="accounts.length">
      <li v-for="account in accounts" :key="account.id">
        <div class="compte-qui">
          <strong>{{ account.username }}</strong>
          <span v-if="!account.active" class="suspendu">Compte suspendu</span>
          <span
            v-for="grant in account.memberships"
            :key="grant.workspace"
            :class="{ suspendu: !grant.active }"
          >
            {{ spaces[grant.workspace] }} · {{ roles[grant.role] || grant.role
            }}{{ grant.active ? '' : ' (accès suspendu)' }}
          </span>
          <span v-if="!account.memberships.length">Aucun accès par espace</span>
        </div>
        <span v-if="account.protected">Compte protégé</span>
        <div v-else class="compte-actions">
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
            Gérer
          </button>
        </div>
        <form
          v-if="selected && selected.id === account.id"
          class="compte-action"
          @submit.prevent="apply"
        >
          <h3>
            {{ action === 'support' ? 'Se connecter en tant que' : 'Gérer' }}
            {{ selected.username }}
          </h3>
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
          <label>Pourquoi ?<input v-model="reason" required minlength="3" maxlength="500" /></label>
          <button type="submit" class="primary" :disabled="busy">
            {{ action === 'support' ? 'Ouvrir ce compte' : 'Confirmer' }}
          </button>
          <button type="button" class="secondary" :disabled="busy" @click="selected = undefined">
            Annuler
          </button>
        </form>
      </li>
    </ul>
    <div v-if="page > 1 || hasNext" class="supervision-pages">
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
