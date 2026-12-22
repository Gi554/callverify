<script setup lang="ts">
import { ref } from 'vue';
import PortalSessions from './PortalSessions.vue';
import PortalCalendars from './PortalCalendars.vue';
import PortalReminderPhone from './PortalReminderPhone.vue';
const props = defineProps<{
  request: (path: string, body?: any, method?: string) => Promise<any>;
}>();
const current = ref(''),
  password = ref(''),
  confirmation = ref(''),
  busy = ref(false),
  error = ref(''),
  message = ref('');
async function save() {
  busy.value = true;
  error.value = '';
  message.value = '';
  try {
    await props.request('password/change/', {
      current_password: current.value,
      new_password: password.value,
      confirmation: confirmation.value,
    });
    current.value = '';
    password.value = '';
    confirmation.value = '';
    message.value =
      'Mot de passe modifié. Votre session actuelle reste ouverte ; les autres sessions devront se reconnecter.';
  } catch (e: any) {
    error.value = e.message;
    current.value = '';
  } finally {
    busy.value = false;
  }
}
</script>
<template>
  <section class="compte">
    <header class="page-tete"><h1>Mon compte</h1></header>
    <section class="compte-ligne">
      <div>
        <h2>Mot de passe</h2>
        <p>
          Il ouvre tous vos espaces Orvia. Choisissez au moins 12 caractères, différents du mot de
          passe précédent.
        </p>
      </div>
      <div>
        <p v-if="error" role="alert">{{ error }}</p>
        <p v-if="message" role="status">{{ message }}</p>
        <form @submit.prevent="save">
          <fieldset :disabled="busy">
            <label
              >Mot de passe actuel<input
                v-model="current"
                type="password"
                autocomplete="current-password"
                maxlength="256"
                required /></label
            ><label
              >Nouveau mot de passe<input
                v-model="password"
                type="password"
                autocomplete="new-password"
                minlength="12"
                maxlength="256"
                required /></label
            ><label
              >Confirmer le nouveau mot de passe<input
                v-model="confirmation"
                type="password"
                autocomplete="new-password"
                minlength="12"
                maxlength="256"
                required /></label
            ><button class="primary">Modifier mon mot de passe</button>
          </fieldset>
        </form>
        <p class="compte-note">
          Les autorisations déjà délivrées peuvent rester valides au maximum deux minutes.
          L’application historique conserve son mot de passe distinct.
        </p>
      </div>
    </section>
    <PortalReminderPhone :request="request" /><PortalSessions :request="request" /><PortalCalendars
      :request="request"
      simple
    />
  </section>
</template>
