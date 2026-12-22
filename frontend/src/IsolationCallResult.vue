<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';
import { bookingInterval } from './booking-time';
import type { FollowUpReference } from './follow-up';
const props = defineProps<{
  prospect: any;
  request: (path: string, body?: any) => Promise<any>;
  blocked?: boolean;
  followUp?: FollowUpReference;
  // Saves the answers typed beside the result, so that one button keeps the whole call.
  beforeSave?: () => Promise<void>;
}>();
const emit = defineEmits<{
  saved: [result: string];
  book: [];
  busy: [value: boolean];
  dirty: [value: boolean];
}>();
const result = ref(''),
  note = ref(''),
  local = ref(''),
  zone = ref('America/Toronto'),
  busy = ref(false),
  error = ref(''),
  message = ref('');
const labels: Record<string, string> = {
  appointment_booked: 'Rendez-vous pris',
  voicemail: 'Répondeur',
  invalid_number: 'Numéro non attribué',
  disconnected: 'Appel coupé',
  not_interested: 'Pas intéressé',
  non_eligible: 'Non éligible',
  callback: 'A demandé à être rappelé',
  other: 'Autre résultat',
};
const taskLabels = { ...labels, unreachable: 'Ne répond pas' };
let requestId = crypto.randomUUID();
function changed() {
  requestId = crypto.randomUUID();
  emit('dirty', !!result.value || !!note.value);
}
watch(busy, (value) => emit('busy', value), { flush: 'sync' });
function chooseResult(value: string) {
  result.value = value;
  changed();
  if (result.value === 'appointment_booked') {
    // A booking is not a saved call outcome until a visit actually exists.
    result.value = '';
    changed();
    emit('book');
  }
}
async function save() {
  if (busy.value || !result.value) return;
  busy.value = true;
  error.value = '';
  message.value = '';
  try {
    await props.beforeSave?.();
    await nextTick();
    const body: any = {
      request_id: requestId,
      revision: props.prospect.revision,
      result: result.value,
      note: note.value,
      ...(props.followUp ? { follow_up: props.followUp } : {}),
    };
    if (result.value === 'callback')
      body.due_at = bookingInterval(local.value, zone.value, 15).starts_at;
    await props.request(`work-queue/${props.prospect.id}/call-result/`, body);
    const savedResult = result.value;
    result.value = '';
    note.value = '';
    local.value = '';
    changed();
    message.value = 'Résultat déclaré enregistré. Aucun appel déclenché.';
    emit('saved', savedResult);
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
</script>
<template>
  <section class="resultat">
    <h3 id="resultat-titre" class="resultat-titre">Comment ça finit ?</h3>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="message" role="status">{{ message }}</p>
    <form @submit.prevent="save" @input="changed" @change="changed">
      <fieldset :disabled="busy || blocked">
        <div class="resultat-choix" role="group" aria-labelledby="resultat-titre">
          <button
            v-for="(label, key) in followUp ? taskLabels : labels"
            :key="key"
            type="button"
            :value="key"
            :class="[key, { choisi: result === key }]"
            :aria-pressed="result === key"
            @click="chooseResult(String(key))"
          >
            {{ label }}
          </button>
        </div>
        <template v-if="result === 'callback'"
          ><label
            >Date et heure du rappel<input v-model="local" type="datetime-local" required /></label
          ><label
            >Heure locale<select v-model="zone">
              <option value="America/Toronto">Toronto / Montréal</option>
            </select></label
          ></template
        ><label>Note sur l’appel<textarea v-model="note" maxlength="3000"></textarea></label
        ><button class="primary resultat-enregistrer" :disabled="!result">
          {{
            result === 'callback'
              ? 'Créer le rappel et passer au suivant'
              : 'Enregistrer et passer au suivant'
          }}
        </button>
      </fieldset>
    </form>
    <small>Cette saisie ne lance aucun appel.</small>
  </section>
</template>
