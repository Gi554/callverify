<script setup lang="ts">
import { ref } from 'vue';
import EntreeCadre from './EntreeCadre.vue';
const props = defineProps<{
  uid: string;
  token: string;
  request: (path: string, body?: any, method?: string) => Promise<any>;
}>();
const emit = defineEmits<{ close: [] }>();
const email = ref(''),
  password = ref(''),
  confirmation = ref(''),
  busy = ref(false),
  error = ref(''),
  message = ref(''),
  done = ref(false);
async function submit() {
  busy.value = true;
  error.value = '';
  message.value = '';
  try {
    if (props.token) {
      await props.request('password/reset/confirm/', {
        uid: props.uid,
        token: props.token,
        password: password.value,
        confirmation: confirmation.value,
      });
      password.value = '';
      confirmation.value = '';
      done.value = true;
      message.value = 'Mot de passe réinitialisé. Reconnectez-vous avec le nouveau mot de passe.';
    } else {
      const data = await props.request('password/reset/request/', { email: email.value });
      message.value = data.detail;
    }
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
</script>
<template>
  <EntreeCadre
    :title="done ? 'C’est changé\u00a0!' : token ? 'On en change\u00a0?' : 'Trou de mémoire\u00a0?'"
    photo="oubliee"
  >
    <form @submit.prevent="submit">
      <template v-if="!done">
        <template v-if="token">
          <p>Choisissez votre nouveau mot de passe.</p>
          <div>
            <label for="reset-password">Nouveau mot de passe</label>
            <input
              id="reset-password"
              v-model="password"
              type="password"
              autocomplete="new-password"
              minlength="12"
              maxlength="256"
              required
              :disabled="busy"
            />
          </div>
          <div>
            <label for="reset-confirmation">Le même, encore une fois</label>
            <input
              id="reset-confirmation"
              v-model="confirmation"
              type="password"
              autocomplete="new-password"
              minlength="12"
              maxlength="256"
              required
              :disabled="busy"
            />
          </div>
          <p class="connexion-aide">12 caractères au minimum.</p>
        </template>
        <template v-else>
          <p>Donnez l’adresse e-mail de votre compte pour recevoir un lien.</p>
          <div>
            <label for="reset-email">Adresse e-mail</label>
            <input
              id="reset-email"
              v-model="email"
              type="email"
              autocomplete="email"
              maxlength="254"
              required
              :disabled="busy"
            />
          </div>
        </template>
      </template>
      <p v-if="error" class="connexion-erreur" role="alert">{{ error }}</p>
      <p v-if="message" class="connexion-message" role="status">{{ message }}</p>
      <button v-if="!done" class="connexion-entrer" :disabled="busy">
        {{ busy ? 'Un instant…' : token ? 'Changer le mot de passe' : 'Recevoir le lien' }}
      </button>
      <button type="button" class="connexion-oubli" :disabled="busy" @click="emit('close')">
        Retour à la connexion
      </button>
    </form>
  </EntreeCadre>
</template>
