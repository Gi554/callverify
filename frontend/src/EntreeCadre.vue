<script setup lang="ts">
// Shared frame of the screens shown before signing in: a person on the phone and one form.
defineProps<{ title: string; photo?: 'invitation' | 'oubliee' }>();
</script>
<template>
  <div class="connexion" :class="photo && 'connexion-' + photo">
    <a class="connexion-logo" href="/crm"
      ><picture
        ><source media="(max-width: 760px)" srcset="/marque/orvia-petit-blanc.svg" />
        <img src="/marque/orvia-blanc.svg" alt="Orvia" /></picture
    ></a>
    <main>
      <h1>{{ title }}</h1>
      <slot />
    </main>
    <footer>
      <span>© {{ new Date().getFullYear() }} Orvia</span>
      <a href="/confidentialite/">Confidentialité</a>
    </footer>
  </div>
</template>
<style>
.connexion {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  padding: 28px 4vw 20px;
  color: #fff;
  background: #b9707a url('./assets/brand/connexion.webp') right 60% / cover no-repeat;
}
.connexion-invitation {
  background: #f0703f url('./assets/brand/entree-invitation.webp') right 40% / cover no-repeat;
}
.connexion-oubliee {
  background: #c51f4c url('./assets/brand/entree-oubli.webp') right 40% / cover no-repeat;
}
.connexion.connexion-invitation h1,
.connexion.connexion-oubliee h1 {
  max-width: 4.6em;
  color: #fff;
}
.connexion .connexion-message {
  padding: 12px 14px;
  border-radius: 4px;
  background: var(--fond-fonce);
  font-weight: 600;
}
.connexion .connexion-aide {
  color: var(--encre-claire);
  font-size: 15px;
}
.connexion .connexion-logo {
  align-self: flex-start;
}
.connexion .connexion-logo img {
  display: block;
  height: 56px;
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
.connexion .connexion-secret {
  position: relative;
}
.connexion .connexion-secret input {
  padding-right: 52px;
}
.connexion .connexion-secret button {
  position: absolute;
  inset: 0 0 0 auto;
  display: grid;
  place-items: center;
  width: 50px;
  color: var(--encre-claire);
}
.connexion .connexion-entrer {
  min-height: 54px;
  border-radius: 4px;
  background: var(--encre);
  color: #fff;
  font: 800 24px var(--police-titre);
  text-transform: uppercase;
  transition: transform 0.2s;
}
.connexion .connexion-entrer:hover:not(:disabled) {
  transform: translateY(-2px);
}
.connexion .connexion-oubli {
  justify-self: start;
  padding: 4px 0;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 4px;
}
.connexion .connexion-erreur {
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
  .connexion .connexion-logo {
    margin-bottom: 16px;
  }
  .connexion .connexion-logo img {
    height: 38px;
  }
  .connexion-invitation {
    background: #f0703f url('./assets/brand/entree-invitation-mobile.webp') 50% 0 / 100% auto
      no-repeat;
  }
  .connexion-oubliee {
    background: #c51f4c url('./assets/brand/entree-oubli-mobile.webp') 50% 0 / 100% auto no-repeat;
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
  .connexion .connexion-entrer {
    transition: none;
  }
}
</style>
