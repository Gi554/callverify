<script setup lang="ts">
import { ref, computed, nextTick, onBeforeUnmount, onMounted, watch } from 'vue';
import { Phone, PhoneCall, RefreshCw } from 'lucide-vue-next';
const props = defineProps<{
  workspace: 'assurance' | 'isolation';
  resourceId: number;
  phone: string;
  label?: string;
  disabled?: boolean;
  autoOpen?: boolean;
  // Call session: send the command as soon as the checks pass, without the confirmation step.
  autoSend?: boolean;
  beforeOpen?: () => Promise<void>;
  prepare: (id: string) => Promise<{ proof: string }>;
  portal: (path: string, body?: any) => Promise<any>;
}>();
const emit = defineEmits<{ busy: [value: boolean]; skip: [] }>();
const key = `amx-call:${props.workspace}:${props.resourceId}`;
const pending = ref(false),
  confirming = ref(false),
  error = ref(''),
  result = ref<any>(null),
  requestId = ref('');
// Time since the command was accepted. Phonetico does not tell Orvia when the prospect answers.
const elapsed = ref<number | null>(null);
let clock: ReturnType<typeof setInterval> | undefined;
function stopClock() {
  clearInterval(clock);
  elapsed.value = null;
}
function startClock() {
  stopClock();
  const from = Date.now();
  elapsed.value = 0;
  clock = setInterval(() => (elapsed.value = Math.floor((Date.now() - from) / 1000)), 1000);
}
const chrono = computed(() =>
  [Math.floor((elapsed.value || 0) / 60), (elapsed.value || 0) % 60]
    .map((part) => String(part).padStart(2, '0'))
    .join(':'),
);
onBeforeUnmount(stopClock);
const confirmedPhone = ref('');
const numberPendingReview = ref(false);
watch(pending, (value) => emit('busy', value), { flush: 'sync' });
try {
  requestId.value = sessionStorage.getItem(key) || '';
} catch {
  /* Memory state still prevents an automatic retry. */
}
const labels: Record<string, string> = {
  accepted: 'Commande acceptée',
  rejected: 'Commande refusée',
  blocked: 'Appel bloqué par les contrôles',
  unknown: 'Résultat indéterminé',
  dispatching: 'Commande réservée, résultat à vérifier',
};
const unresolved = computed(
  () =>
    !!requestId.value &&
    !result.value?.journal_matched &&
    !['accepted', 'rejected', 'blocked'].includes(result.value?.state),
);
function remember(id: string) {
  requestId.value = id;
  try {
    if (id) sessionStorage.setItem(key, id);
    else sessionStorage.removeItem(key);
  } catch {}
}
async function open() {
  if (pending.value) return;
  pending.value = true;
  error.value = '';
  numberPendingReview.value = false;
  let launch = false;
  try {
    await props.beforeOpen?.();
    await nextTick();
    const state = await props.portal(`${props.workspace}/calls/options/`);
    if (!state.enabled) throw new Error('Les appels sont désactivés pour cet espace.');
    if (!state.post_associated)
      throw new Error('Un administrateur doit associer votre poste Phonetico à votre compte.');
    if (state.call_window && !state.call_window.allowed)
      throw new Error(state.call_window.message || 'Appels interdits à cette heure.');
    confirmedPhone.value = props.phone;
    confirming.value = true;
    launch = !!props.autoSend;
  } catch (e: any) {
    error.value = e.message;
  } finally {
    pending.value = false;
  }
  if (launch) await send();
}
async function send() {
  if (pending.value || unresolved.value) return;
  pending.value = true;
  error.value = '';
  confirming.value = false;
  result.value = null;
  const id = crypto.randomUUID();
  let submitted = false;
  try {
    const intent = await props.prepare(id);
    await nextTick();
    if (props.phone !== confirmedPhone.value)
      throw new Error('Le numéro a changé. Vérifiez-le et confirmez à nouveau.');
    // Persist before POST. An interrupted response can only be inspected by GET.
    remember(id);
    submitted = true;
    result.value = await props.portal(`${props.workspace}/calls/`, { proof: intent.proof });
    if (result.value?.state === 'accepted') startClock();
  } catch (e: any) {
    error.value = e.message;
    // These API refusals occur before a command can be sent to Phonetico.
    numberPendingReview.value = e.payload?.reason === 'call_pending_review';
    const refused =
      ([400, 401, 403, 409, 429].includes(e.status) && !!e.payload?.detail) ||
      (e.status === 503 && e.payload?.detail === 'Appels Phonetico non activés.');
    if (!submitted || refused) remember('');
  } finally {
    pending.value = false;
  }
}
async function inspect() {
  if (!requestId.value || pending.value) return;
  pending.value = true;
  error.value = '';
  try {
    result.value = await props.portal(`${props.workspace}/calls/${requestId.value}/`);
  } catch (e: any) {
    error.value = e.message + ' Aucun nouvel appel n’a été envoyé.';
  } finally {
    pending.value = false;
  }
}
function reset() {
  if (pending.value) return;
  remember('');
  stopClock();
  result.value = null;
  error.value = '';
}
async function prepareNewAttempt() {
  if (pending.value) return;
  reset();
  await open();
}
onMounted(async () => {
  if (!props.autoOpen) return;
  if (requestId.value) {
    // The file was already called from this browser (a prospect returns to the session after
    // a voicemail). Its earlier command is cleared only once the server reports it as settled;
    // an uncertain or unreadable one keeps blocking any automatic call.
    await inspect();
    if (error.value || unresolved.value) return;
    reset();
  }
  void open();
});
</script>
<template>
  <div class="call-action">
    <p v-if="elapsed !== null" class="call-chrono">
      <span>Appel lancé</span><strong role="timer">{{ chrono }}</strong>
    </p>
    <button
      v-if="!requestId && !confirming"
      type="button"
      class="secondary"
      :disabled="disabled || pending"
      @click="open"
    >
      <Phone :size="16" /> {{ label || 'Appeler' }}
    </button>
    <div v-if="confirming" class="call-confirm" role="group" aria-label="Confirmer l’appel">
      <div class="call-confirm-head">
        <span class="call-confirm-icon"><PhoneCall :size="18" /></span>
        <div>
          <strong>Appeler le {{ confirmedPhone }} ?</strong>
          <p>
            Votre poste sonne d’abord : décrochez, puis le numéro est composé automatiquement. Le
            son passe par votre téléphone ou votre softphone.
          </p>
        </div>
      </div>
      <div class="call-confirm-actions">
        <button type="button" class="secondary" :disabled="pending" @click="confirming = false">
          Annuler</button
        ><button type="button" class="primary" :disabled="disabled || pending" @click="send">
          <Phone :size="15" /> Lancer l’appel
        </button>
      </div>
    </div>
    <p v-if="pending" role="status" class="call-note">Traitement de la demande…</p>
    <p v-if="result" role="status" class="call-note">
      {{
        result.journal_matched
          ? 'Appel retrouvé dans le journal Phonetico'
          : labels[result.state] || 'État inconnu'
      }}.
      {{ result.definition || 'Une acceptation ne prouve ni sonnerie distante ni décrochage.' }}
    </p>
    <p v-if="error" role="alert" class="call-note call-error">{{ error }}</p>
    <details v-if="requestId" class="call-details" :open="unresolved">
      <summary>Suivi de la commande</summary>
      <small>Référence de commande : {{ requestId }}</small>
      <p v-if="unresolved">
        Le résultat de la commande précédente reste indéterminé. Une nouvelle tentative peut
        provoquer un doublon si le premier appel était déjà parti.
      </p>
      <button type="button" class="secondary" :disabled="pending" @click="inspect">
        <RefreshCw :size="14" /> Vérifier la commande
      </button>
      <button type="button" class="secondary" :disabled="pending" @click="prepareNewAttempt">
        {{ unresolved ? 'Préparer une nouvelle tentative' : 'Préparer un nouvel appel' }}
      </button>
    </details>
    <button
      v-if="autoSend && (unresolved || numberPendingReview)"
      type="button"
      class="secondary"
      :disabled="pending || disabled"
      @click="emit('skip')"
    >
      Passer au prospect suivant
    </button>
  </div>
</template>
<style scoped>
.call-action {
  display: grid;
  gap: 10px;
  justify-items: start;
  margin: 12px 0;
}
.call-action button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}
.call-confirm {
  display: grid;
  gap: 14px;
  box-sizing: border-box;
  width: 100%;
  margin: 0;
  padding: 16px;
  border: 1px solid var(--trait);
  border-radius: 12px;
  background: var(--rose-pale);
}
.call-confirm-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}
.call-confirm-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--rose-pale);
  color: var(--encre);
}
.call-confirm strong {
  display: block;
  color: var(--encre);
  font-size: 15px;
}
.call-confirm p {
  margin: 4px 0 0;
  color: var(--encre-claire);
  font-size: 13px;
  line-height: 1.5;
}
.call-confirm-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}
.call-note {
  margin: 0;
  color: var(--encre-claire);
  font-size: 13px;
}
.call-error {
  color: #b42318;
}
.call-action small {
  display: block;
  overflow-wrap: anywhere;
}
</style>
