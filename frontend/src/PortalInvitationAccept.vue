<script setup lang="ts">
import { ref } from 'vue';
import EntreeCadre from './EntreeCadre.vue';
const props = defineProps<{
  id: string;
  token: string;
  request: (path: string, body?: any) => Promise<any>;
}>();
defineEmits<{ close: [] }>();
const password = ref(''),
  confirmation = ref(''),
  busy = ref(false),
  error = ref(''),
  done = ref(false);
async function accept() {
  busy.value = true;
  error.value = '';
  try {
    await props.request('invitations/accept/', {
      id: props.id,
      token: props.token,
      password: password.value,
      confirmation: confirmation.value,
    });
    password.value = '';
    confirmation.value = '';
    done.value = true;
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
</script>
<template>
  <EntreeCadre :title="done ? 'C’est prêt\u00a0!' : 'Bienvenue\u00a0!'" photo="invitation">
    <form @submit.prevent="accept">
      <template v-if="done">
        <p role="status">
          Votre compte est prêt. Connectez-vous avec l’identifiant reçu par e-mail.
        </p>
        <button type="button" class="connexion-entrer" @click="$emit('close')">Me connecter</button>
      </template>
      <template v-else>
        <p>Choisissez votre mot de passe pour ouvrir votre accès à Orvia.</p>
        <div>
          <label for="invite-password">Mot de passe</label>
          <input
            id="invite-password"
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
          <label for="invite-confirmation">Le même, encore une fois</label>
          <input
            id="invite-confirmation"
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
        <p v-if="error" class="connexion-erreur" role="alert">{{ error }}</p>
        <button class="connexion-entrer" :disabled="busy">
          {{ busy ? 'Création…' : 'Créer mon accès' }}
        </button>
        <button type="button" class="connexion-oubli" @click="$emit('close')">
          Retour à la connexion
        </button>
      </template>
    </form>
  </EntreeCadre>
</template>
