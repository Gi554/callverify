<script setup lang="ts">
defineProps<{
  username: string;
  spaces: { workspace: string; role: string }[];
  busy: boolean;
  error: string;
}>();
const emit = defineEmits<{ enter: [workspace: string]; logout: [] }>();
const labels: Record<string, string> = {
  administrator: 'Administrateur',
  setter: 'Setter',
  advisor: 'Conseiller',
  client: 'Client',
};
</script>

<template>
  <div class="espaces">
    <header>
      <a href="/crm"><img src="/marque/orvia-petit-blanc.svg" alt="Orvia" /></a>
      <h1>{{ spaces.length ? 'On travaille où ?' : 'Pas encore d’espace' }}</h1>
      <div class="espaces-compte">
        <span :title="username">{{ username }}</span>
        <button type="button" :disabled="busy" @click="emit('logout')">Se déconnecter</button>
      </div>
    </header>
    <p v-if="error" class="espaces-message" role="alert">{{ error }}</p>
    <p v-if="busy" class="espaces-message" role="status">Ouverture de votre espace…</p>
    <main v-if="spaces.length" :aria-busy="busy">
      <button
        v-for="item in spaces"
        :key="item.workspace"
        type="button"
        class="espace"
        :class="'espace-' + item.workspace"
        :disabled="busy"
        @click="emit('enter', item.workspace)"
      >
        <span class="espace-photo"></span>
        <span class="espace-nom">{{
          item.workspace === 'assurance' ? 'Assurance' : 'Isolation'
        }}</span>
        <span class="espace-bas">
          <span
            ><strong>{{ labels[item.role] || item.role }}</strong
            >{{
              item.workspace === 'assurance'
                ? 'Prospects, rendez-vous et mandats'
                : 'Prospects, visites et résultats'
            }}</span
          >
          <span class="espace-entrer">Entrer</span>
        </span>
      </button>
    </main>
    <main v-else class="espaces-vide" role="status">
      <p>
        Votre compte n’a pas encore d’accès actif. Demandez à votre administrateur de vous ouvrir un
        espace.
      </p>
    </main>
  </div>
</template>

<style scoped>
.espaces {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  background: var(--encre);
  color: #fff;
  font-size: 16px;
  line-height: 1.45;
}
.espaces header {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 24px;
  padding: 18px 28px;
}
.espaces header img {
  display: block;
  height: 36px;
}
.espaces h1 {
  font: 800 clamp(38px, 4.4vw, 64px) / 1 var(--police-titre);
  text-transform: uppercase;
  text-align: center;
}
.espaces-compte {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 20px;
  min-width: 0;
}
.espaces-compte span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.espaces-compte button {
  flex-shrink: 0;
  min-height: 44px;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 4px;
}
.espaces-message {
  padding: 12px 28px;
  background: #fff;
  color: var(--encre);
  font-weight: 600;
}
.espaces main {
  flex: 1;
  display: flex;
  gap: 8px;
  padding: 0 8px 8px;
  min-height: 480px;
}
.espace {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: flex-start;
  overflow: hidden;
  border-radius: 6px;
  text-align: left;
  transition: flex 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.espace:hover:not(:disabled),
.espace:focus-visible {
  flex: 1.45;
}
.espace-photo {
  position: absolute;
  inset: 0;
  background: var(--rouge) url('./assets/brand/espace-assurance.webp') 50% 22% / cover no-repeat;
}
.espace-isolation .espace-photo {
  background-color: #f1dd5b;
  background-image: url('./assets/brand/espace-isolation.webp');
  background-position: 50% 16%;
}
.espace-nom,
.espace-bas {
  position: relative;
}
.espace-nom {
  padding: 14px 24px 8px;
  border-radius: 0 6px 0 0;
  background: var(--rouge);
  color: #fff;
  font: 800 clamp(54px, 8vw, 124px) / 0.86 var(--police-titre);
  text-transform: uppercase;
}
.espace-isolation .espace-nom {
  background: var(--encre);
}
.espace-bas {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  width: 100%;
  padding: 18px 24px;
  background: #fff;
  color: var(--encre);
}
.espace-bas strong {
  display: block;
  font-size: 19px;
}
.espace-entrer {
  flex-shrink: 0;
  padding: 11px 24px;
  border-radius: 4px;
  background: var(--encre);
  color: #fff;
  font: 800 24px/1.1 var(--police-titre);
  text-transform: uppercase;
}
.espace:hover:not(:disabled) .espace-entrer {
  background: var(--rouge);
}
.espaces .espaces-vide {
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
  background: var(--rose);
  color: var(--encre);
  font-size: 20px;
  text-align: center;
}
.espaces-vide p {
  max-width: 32em;
}
.espaces :is(a, button):focus-visible {
  outline: 4px solid var(--corail);
  outline-offset: -4px;
}
@media (max-width: 760px) {
  .espaces header {
    grid-template-columns: 1fr auto;
    gap: 12px 16px;
    padding: 14px 20px 18px;
  }
  .espaces header img {
    height: 30px;
  }
  .espaces h1 {
    grid-column: 1 / -1;
    grid-row: 2;
    font-size: min(13vw, 60px);
    text-align: left;
  }
  .espaces-compte span {
    display: none;
  }
  .espaces main {
    flex-direction: column;
  }
  .espace,
  .espace:hover:not(:disabled),
  .espace:focus-visible {
    flex: 1 0 320px;
  }
  .espace-nom {
    padding: 12px 16px 6px;
    font-size: 58px;
  }
  .espace-bas {
    padding: 14px 16px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .espace {
    transition: none;
  }
}
</style>
