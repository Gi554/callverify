<script setup lang="ts">
import { ref, watch } from 'vue';
import { Eye, EyeOff } from 'lucide-vue-next';
import EntreeCadre from './EntreeCadre.vue';
const props = defineProps<{
  busy: boolean;
  error: string;
  mfaRequired?: boolean;
  authVersion?: number;
}>();
const emit = defineEmits<{
  submit: [value: { username: string; password: string; code: string }];
  recover: [];
}>();
// Credentials first: the portal then opens the only authorised space, or lists them.
const username = ref(''),
  password = ref(''),
  code = ref(''),
  visible = ref(false);
function submit() {
  emit('submit', {
    username: username.value,
    password: password.value,
    code: props.mfaRequired ? code.value.trim() : '',
  });
  password.value = '';
}
watch(
  () => props.authVersion,
  () => {
    password.value = '';
    code.value = '';
  },
);
watch(
  () => props.error,
  (value) => {
    if (value && !props.mfaRequired) password.value = '';
  },
);
</script>
<template>
  <EntreeCadre :title="mfaRequired ? 'Votre code ?' : 'Allô, c’est qui ?'">
    <form @submit.prevent="submit">
      <p v-if="mfaRequired">
        Retapez votre mot de passe, puis le code de votre application d’authentification ou un code
        de secours.
      </p>
      <div>
        <label for="crm-username">Identifiant</label>
        <input
          id="crm-username"
          v-model="username"
          autocomplete="username"
          autocapitalize="none"
          spellcheck="false"
          required
          :disabled="busy"
        />
      </div>
      <div>
        <label for="crm-password">Mot de passe</label>
        <div class="connexion-secret">
          <input
            id="crm-password"
            v-model="password"
            :type="visible ? 'text' : 'password'"
            autocomplete="current-password"
            required
            :disabled="busy"
          /><button
            type="button"
            :aria-label="visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
            @click="visible = !visible"
          >
            <EyeOff v-if="visible" :size="20" /><Eye v-else :size="20" />
          </button>
        </div>
      </div>
      <div v-if="mfaRequired">
        <label for="crm-mfa-code">Code de sécurité</label>
        <input
          id="crm-mfa-code"
          v-model="code"
          autocomplete="one-time-code"
          inputmode="numeric"
          maxlength="40"
          required
          :disabled="busy"
        />
      </div>
      <p v-if="error" class="connexion-erreur" role="alert">{{ error }}</p>
      <button class="connexion-entrer" :disabled="busy">
        {{ busy ? 'Connexion…' : 'Entrer' }}
      </button>
      <button
        type="button"
        class="connexion-oubli"
        :disabled="busy"
        @click="
          password = '';
          emit('recover');
        "
      >
        Mot de passe oublié
      </button>
    </form>
  </EntreeCadre>
</template>
