<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { LockKeyhole, ShieldCheck } from 'lucide-vue-next';

const props = defineProps<{ portal: (path: string, body?: any) => Promise<any> }>();
const emit = defineEmits<{ complete: [] }>();
const loading = ref(false),
  error = ref(''),
  qr = ref(''),
  uri = ref(''),
  code = ref(''),
  backupCodes = ref<string[]>([]);
const secret = computed(() => {
  try {
    return new URL(uri.value).searchParams.get('secret') || '';
  } catch {
    return '';
  }
});
async function start() {
  loading.value = true;
  error.value = '';
  try {
    const result = await props.portal('mfa/', { action: 'enroll' });
    qr.value = result.qr;
    uri.value = result.uri;
  } catch (reason: any) {
    error.value = reason.message;
  } finally {
    loading.value = false;
  }
}
async function confirm() {
  loading.value = true;
  error.value = '';
  try {
    const result = await props.portal('mfa/', { action: 'confirm', code: code.value.trim() });
    backupCodes.value = result.backup_codes || [];
  } catch (reason: any) {
    error.value = reason.message;
  } finally {
    loading.value = false;
  }
}
function downloadCodes() {
  const file = new Blob(
    [
      'ORVIA — Codes de secours MFA\nConservez ce fichier dans un endroit sûr. Chaque code ne fonctionne qu’une fois.\n\n',
      backupCodes.value.join('\n'),
      '\n',
    ],
    { type: 'text/plain;charset=utf-8' },
  );
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'orvia-codes-secours-mfa.txt';
  link.click();
  URL.revokeObjectURL(url);
}
onMounted(start);
</script>

<template>
  <main class="portal-mfa-page">
    <section class="portal-mfa-card" aria-labelledby="portal-mfa-title">
      <h1 id="portal-mfa-title">Protégez votre compte</h1>
      <p class="portal-mfa-lead">
        Scannez le QR code avec une application d’authentification, puis saisissez le code à six
        chiffres. Cette étape est nécessaire pour ouvrir l’espace administrateur.
      </p>

      <template v-if="backupCodes.length">
        <div class="portal-mfa-success" role="status">
          <ShieldCheck :size="18" /> La MFA est activée. Enregistrez maintenant vos codes de
          secours.
        </div>
        <p class="portal-mfa-lead">
          Chaque code fonctionne une seule fois si vous perdez l’accès à votre application. ORVIA ne
          les affichera plus après cette étape.
        </p>
        <ol class="portal-mfa-codes">
          <li v-for="backup in backupCodes" :key="backup">{{ backup }}</li>
        </ol>
        <button type="button" class="secondary" @click="downloadCodes">
          Télécharger les codes
        </button>
        <button class="primary portal-mfa-continue" @click="emit('complete')">
          J’ai enregistré mes codes — continuer
        </button>
      </template>

      <template v-else>
        <div v-if="loading && !qr" class="portal-mfa-loading" role="status">Préparation…</div>
        <div v-else class="portal-mfa-enrollment">
          <img v-if="qr" class="portal-mfa-qr" :src="qr" alt="QR code de configuration MFA" />
          <div class="portal-mfa-manual">
            <strong>Configuration manuelle</strong>
            <p>Si le scan ne fonctionne pas, saisissez cette clé dans votre application :</p>
            <code>{{ secret }}</code>
          </div>
          <form @submit.prevent="confirm">
            <label for="portal-mfa-code">Code de l’application</label>
            <input
              id="portal-mfa-code"
              v-model="code"
              autocomplete="one-time-code"
              inputmode="numeric"
              pattern="[0-9]{6}"
              maxlength="6"
              placeholder="000000"
              required
            />
            <p v-if="error" class="portal-mfa-error" role="alert">{{ error }}</p>
            <button class="primary" :disabled="loading || code.trim().length !== 6">
              <LockKeyhole :size="17" />{{ loading ? 'Vérification…' : 'Activer la MFA' }}
            </button>
          </form>
        </div>
      </template>
      <p v-if="error && backupCodes.length" class="portal-mfa-error" role="alert">{{ error }}</p>
      <p class="portal-mfa-footnote">Ne communiquez jamais vos codes à une autre personne.</p>
    </section>
  </main>
</template>

<style scoped>
.portal-mfa-page {
  min-height: 100vh;
  display: grid;
  align-items: center;
  justify-items: center;
  box-sizing: border-box;
  padding: 40px 20px;
  background: var(--rouge);
  color: var(--encre);
  font: 16px/1.5 var(--police-texte);
}
.portal-mfa-card {
  width: min(100%, 860px);
  box-sizing: border-box;
  padding: clamp(24px, 5vw, 52px);
  border-radius: 6px;
  background: #fff;
}
.portal-mfa-card h1 {
  margin: 0 0 14px;
  color: var(--encre);
  font: 800 clamp(48px, 9vw, 96px) / 0.9 var(--police-titre);
  text-transform: uppercase;
}
.portal-mfa-lead,
.portal-mfa-footnote {
  max-width: 620px;
  margin: 0 0 20px;
  color: var(--encre);
  font-size: 17px;
}
.portal-mfa-enrollment {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 20px 36px;
  align-items: start;
  margin: 28px 0;
}
.portal-mfa-qr {
  grid-row: span 2;
  width: 230px;
  height: 230px;
  box-sizing: border-box;
  padding: 14px;
  background: var(--rose);
  border-radius: 6px;
}
.portal-mfa-manual p {
  margin: 4px 0 8px;
}
.portal-mfa-manual code {
  font-size: 16px;
  font-weight: 700;
  overflow-wrap: anywhere;
}
.portal-mfa-enrollment form {
  display: grid;
  gap: 10px;
}
.portal-mfa-enrollment label {
  font-weight: 700;
}
.portal-mfa-enrollment input {
  width: 100%;
  height: 70px;
  box-sizing: border-box;
  padding: 0 16px;
  border: 1px solid var(--trait-champ);
  border-radius: 4px;
  font: 800 44px/1 var(--police-titre);
  letter-spacing: 0.12em;
}
.portal-mfa-card button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 54px;
  padding: 0 22px;
  font-size: 17px;
}
.portal-mfa-codes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 8px;
  margin: 20px 0;
  padding: 0;
  list-style: none;
}
.portal-mfa-codes li {
  padding: 14px;
  background: var(--rose-pale);
  font-size: 18px;
  font-weight: 700;
}
.portal-mfa-success {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
  font-weight: 700;
}
.portal-mfa-continue {
  margin-left: 10px;
}
.portal-mfa-error {
  margin: 0;
  color: var(--rouge-fonce);
  font-weight: 700;
}
@media (max-width: 680px) {
  .portal-mfa-enrollment {
    grid-template-columns: minmax(0, 1fr);
  }
  .portal-mfa-qr {
    grid-row: auto;
  }
  .portal-mfa-continue {
    margin: 10px 0 0;
  }
}
</style>
