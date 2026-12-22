<script setup lang="ts">
import { ref, watch } from 'vue';
import { Eye, EyeOff } from 'lucide-vue-next';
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
  <div class="connexion">
    <a class="connexion-logo" href="/crm"><img src="/marque/orvia-clair.svg" alt="Orvia" /></a>
    <main>
      <h1>{{ mfaRequired ? 'Votre code ?' : 'Allô, c’est qui ?' }}</h1>
      <form @submit.prevent="submit">
        <p v-if="mfaRequired">
          Retapez votre mot de passe, puis le code de votre application d’authentification ou un
          code de secours.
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
    </main>
    <footer>
      <span>© {{ new Date().getFullYear() }} Orvia</span>
      <a href="/confidentialite/">Confidentialité</a>
    </footer>
  </div>
</template>
<style scoped>
.connexion {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  padding: 28px 4vw 20px;
  color: #fff;
  background: #b9707a url('./assets/brand/connexion.webp') right 60% / cover no-repeat;
}
.connexion-logo {
  align-self: flex-start;
}
.connexion-logo img {
  display: block;
  height: 54px;
}
.connexion main {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  padding: 24px 0;
}
.connexion h1 {
  margin: 0 0 28px;
  font: 800 clamp(64px, 9.4vw, 150px) / 0.86 var(--police-titre);
  text-transform: uppercase;
  color: #ffe3e4;
  max-width: 4.15em;
}
.connexion form {
  display: grid;
  gap: 18px;
  width: min(100%, 440px);
  padding: 28px;
  border-radius: 6px;
  background: #fff;
  color: var(--encre);
  box-shadow: 0 24px 50px #4a102540;
  font-size: 16px;
  line-height: 1.5;
}
.connexion label {
  display: block;
  font-size: 16px;
  margin-bottom: 6px;
  font-weight: 600;
}
.connexion input {
  display: block;
  width: 100%;
  height: 50px;
  padding: 0 14px;
  border: 1px solid var(--trait-champ);
  border-radius: 4px;
  background: #fff;
  color: var(--encre);
  font-size: 16px;
}
.connexion-secret {
  position: relative;
}
.connexion-secret input {
  padding-right: 52px;
}
.connexion-secret button {
  position: absolute;
  inset: 0 0 0 auto;
  display: grid;
  place-items: center;
  width: 50px;
  color: var(--encre-claire);
}
.connexion-entrer {
  min-height: 54px;
  border-radius: 4px;
  background: var(--encre);
  color: #fff;
  font: 800 24px var(--police-titre);
  text-transform: uppercase;
  transition: transform 0.2s;
}
.connexion-entrer:hover:not(:disabled) {
  transform: translateY(-2px);
}
.connexion-oubli {
  justify-self: start;
  padding: 4px 0;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 4px;
}
.connexion-erreur {
  padding: 12px 14px;
  border-radius: 4px;
  background: var(--rose-pale);
  color: #a3143b;
  font-weight: 600;
}
.connexion footer {
  display: flex;
  gap: 24px;
  font-size: 14px;
}
.connexion footer a {
  text-decoration: underline;
  text-underline-offset: 4px;
}
.connexion :is(a, input, button):focus-visible {
  outline: 3px solid var(--corail);
  outline-offset: 2px;
}
@media (max-width: 760px) {
  .connexion {
    padding: 20px 20px 24px;
    background: #db3757 url('./assets/brand/connexion-mobile.webp') 50% 100% / 100% 520px no-repeat;
    background-position: 50% 0;
  }
  .connexion-logo img {
    height: 42px;
  }
  .connexion main {
    justify-content: flex-start;
    padding: 8px 0 24px;
  }
  .connexion h1 {
    max-width: none;
    margin-bottom: 300px;
    font-size: min(13vw, 64px);
    white-space: nowrap;
  }
  .connexion form {
    width: 100%;
    max-width: 480px;
    align-self: center;
    padding: 24px 20px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .connexion-entrer {
    transition: none;
  }
}
</style>
