<script setup lang="ts">
import { computed, ref } from 'vue';
import { ChevronDown, LogOut, Menu, X, Settings2, Search, Phone, Bell } from 'lucide-vue-next';
const props = defineProps<{
  username: string;
  workspace: string;
  role: string;
  spaces: { workspace: string; role: string }[];
  items: { id: string; label: string; icon: string }[];
  active: string;
  pageTitle: string;
  accountOpen: boolean;
  accessOpen: boolean;
  canManage: boolean;
}>();
const emit = defineEmits<{
  workspace: [value: string];
  navigate: [value: string];
  account: [];
  access: [];
  logout: [];
}>();
const mobile = ref(false);
const profileOpen = ref(false);
const moreOpen = ref(false);
const admin = computed(() => props.role === 'administrator');
const advisor = computed(() => props.role === 'advisor');
// Field roles get the shared frame without search, calls or steering: kept simple for phones.
const simple = computed(() => ['advisor', 'client'].includes(props.role));
// Entries always visible in the bar; every other authorised module sits in the second menu.
const primaryIds = ['overview', 'contacts', 'calls', 'appointments', 'followups'];
const isPrimary = (id: string) => primaryIds.includes(id);
const mainItems = computed(() =>
  props.items
    .filter((item) => isPrimary(item.id))
    .sort((a, b) => primaryIds.indexOf(a.id) - primaryIds.indexOf(b.id)),
);
const moreItems = computed(() => props.items.filter((item) => !isPrimary(item.id)));
const moreActive = computed(
  () =>
    props.accessOpen ||
    (!props.accountOpen && moreItems.value.some((item) => item.id === props.active)),
);
const spaceName = (id: string) => (id === 'assurance' ? 'Assurance' : 'Isolation');
const setterLabel = (item: { id: string; label: string }) => {
  if (simple.value) return item.label;
  const labels: Record<string, string> = {
    overview: 'Accueil',
    contacts: 'Prospects',
    followups: 'Tâches',
    statistics: admin.value ? 'Statistiques' : 'Mes statistiques',
  };
  return labels[item.id] || item.label;
};
const roles: Record<string, string> = {
  administrator: 'Administrateur',
  setter: 'Setter',
  advisor: 'Conseiller',
  client: 'Client',
};
function navigate(id: string) {
  emit('navigate', id);
  mobile.value = false;
  moreOpen.value = false;
}
</script>
<template>
  <div
    v-if="username"
    class="crm-shell crm-connected setter-shell"
    :class="{
      'admin-shell': admin,
      'advisor-shell': advisor,
      'simple-shell': simple,
      'compact-type': admin || role === 'setter',
    }"
  >
    <header class="setter-header" @keydown.esc="moreOpen = profileOpen = mobile = false">
      <a class="setter-brand" href="/crm"
        ><img src="/marque/orvia-petit-blanc.svg" alt="Orvia, accueil"
      /></a>
      <label v-if="spaces.length > 1" class="setter-space">
        <span class="visually-hidden">Espace actuel</span>
        <select
          :value="workspace"
          @change="emit('workspace', ($event.target as HTMLSelectElement).value)"
        >
          <option disabled value="">Choisir un espace</option>
          <option v-for="space in spaces" :key="space.workspace" :value="space.workspace">
            {{ spaceName(space.workspace) }}
          </option>
        </select>
        <ChevronDown :size="16" />
      </label>
      <button
        class="setter-mobile"
        :aria-expanded="mobile"
        aria-controls="setter-menu"
        aria-label="Ouvrir ou fermer le menu"
        @click="mobile = !mobile"
      >
        <X v-if="mobile" :size="25" /><Menu v-else :size="25" />
      </button>
      <div id="setter-menu" class="setter-menu" :class="{ 'is-open': mobile }">
        <nav aria-label="Navigation principale">
          <button
            v-for="item in mainItems"
            :key="item.id"
            :class="{ 'is-active': active === item.id && !accountOpen && !accessOpen }"
            :aria-current="active === item.id && !accountOpen && !accessOpen ? 'page' : undefined"
            @click="navigate(item.id)"
          >
            {{ setterLabel(item) }}
          </button>
        </nav>
        <div v-if="moreItems.length || (admin && canManage)" class="setter-more">
          <button
            class="setter-more-trigger"
            :class="{ 'has-active': moreActive }"
            :aria-expanded="moreOpen"
            aria-controls="setter-more-menu"
            @click="
              moreOpen = !moreOpen;
              profileOpen = false;
            "
          >
            {{ admin ? 'Pilotage' : 'Plus' }}<ChevronDown :size="16" />
          </button>
          <div id="setter-more-menu" class="setter-more-menu" :class="{ 'is-open': moreOpen }">
            <button
              v-for="item in moreItems"
              :key="item.id"
              :class="{ 'is-active': active === item.id && !accountOpen && !accessOpen }"
              :aria-current="active === item.id && !accountOpen && !accessOpen ? 'page' : undefined"
              @click="navigate(item.id)"
            >
              {{ setterLabel(item) }}</button
            ><button
              v-if="admin && canManage"
              :class="{ 'is-active': accessOpen }"
              :aria-current="accessOpen ? 'page' : undefined"
              @click="
                emit('access');
                mobile = moreOpen = false;
              "
            >
              Utilisateurs et accès
            </button>
          </div>
        </div>
      </div>
      <div class="setter-tools">
        <button
          v-if="role === 'setter' || admin"
          class="setter-search"
          title="Rechercher un prospect"
          aria-label="Rechercher un prospect"
          @click="navigate('contacts')"
        >
          <Search :size="21" />
        </button>
        <button
          v-if="role === 'setter' || admin"
          class="setter-phone"
          title="Composer un appel"
          aria-label="Ouvrir le composeur d’appel"
          @click="navigate('calls')"
        >
          <Phone :size="20" /></button
        ><slot name="alerts"
          ><button
            v-if="items.some((item) => item.id === 'followups')"
            :title="admin ? 'Tâches de l’équipe' : 'Mes tâches'"
            :aria-label="admin ? 'Consulter les tâches de l’équipe' : 'Consulter mes tâches'"
            @click="navigate('followups')"
          >
            <Bell :size="21" /></button
        ></slot>
      </div>
      <div class="setter-profile">
        <button
          class="setter-profile-trigger"
          :aria-expanded="profileOpen"
          aria-controls="setter-profile-menu"
          @click="
            profileOpen = !profileOpen;
            moreOpen = false;
          "
        >
          <span class="setter-avatar">{{ username.slice(0, 2).toUpperCase() }}</span
          ><span class="setter-identity"
            ><strong>{{ username }}</strong
            ><small
              >{{ workspace ? spaceName(workspace) : 'Mes espaces'
              }}{{
                admin ? ' · Administration' : simple ? ' · ' + (roles[role] || role) : ''
              }}</small
            ></span
          >
        </button>
        <div v-show="profileOpen" id="setter-profile-menu" class="setter-profile-menu">
          <button
            @click="
              emit('account');
              profileOpen = false;
            "
          >
            <Settings2 :size="18" />Mon compte</button
          ><button @click="emit('logout')"><LogOut :size="18" />Se déconnecter</button>
        </div>
      </div>
    </header>
    <button
      v-if="mobile || moreOpen || profileOpen"
      class="setter-backdrop"
      tabindex="-1"
      aria-label="Fermer le menu"
      @click="mobile = moreOpen = profileOpen = false"
    ></button>
    <div class="crm-stage setter-stage"><slot /></div>
  </div>
  <div v-else class="crm-shell">
    <header class="crm-public-header">
      <a href="/crm"><img src="/marque/orvia-petit-blanc.svg" alt="Orvia, accueil" /></a>
    </header>
    <div class="crm-stage"><slot /></div>
  </div>
</template>
<style scoped>
.crm-shell {
  --crm-ink: var(--encre);
  --crm-muted: var(--encre-claire);
  --crm-accent: var(--rouge);
  --crm-border: var(--trait);
  background: #fff;
  min-height: 100vh;
  color: var(--crm-ink);
  font-family: var(--police-texte);
}
.crm-stage {
  min-width: 0;
}
.crm-stage :deep(.amx-main) {
  max-width: none;
  padding: 34px;
  min-height: calc(100vh - 76px);
  margin: 0;
}
.crm-stage :deep(.amx-heading) {
  margin-bottom: 26px;
}
.crm-stage :deep(.amx-heading h1) {
  font-size: 28px;
  letter-spacing: -0.8px;
  margin: 6px 0 9px;
}
.crm-stage :deep(.amx-workspace) {
  border: 1px solid var(--crm-border);
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 3px 12px #263a1903;
  overflow: hidden;
}
.crm-stage :deep(.amx-content) {
  padding: 24px;
}
.crm-stage :deep(.amx-content section) {
  max-width: 100%;
}
.crm-stage :deep(input),
.crm-stage :deep(select),
.crm-stage :deep(textarea) {
  max-width: 100%;
  box-sizing: border-box;
}
.crm-stage :deep(.primary) {
  border-radius: 8px;
  box-shadow: none;
}
.crm-stage :deep(.secondary) {
  border-radius: 8px;
}
.crm-stage :deep(.amx-content article) {
  border: 1px solid var(--trait);
  border-radius: 12px;
  padding: 18px;
  margin: 14px 0;
  background: #fff;
}
.crm-stage :deep(.amx-content pre) {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.crm-stage :deep(.table-scroll) {
  overflow: auto;
}
.crm-stage :deep(.table-scroll table) {
  min-width: 680px;
}
.crm-stage :deep(.amx-content table) {
  width: 100%;
  border-collapse: collapse;
}
.crm-stage :deep(.amx-content th) {
  background: var(--fond);
  color: var(--encre-claire);
  font-size: 11px;
  font-weight: 500;
}
.crm-stage :deep(.amx-content td) {
  border-bottom: 1px solid var(--trait);
  padding: 17px 14px;
  font-size: 13px;
}
.crm-stage :deep(.amx-content th) {
  padding: 14px;
  text-align: left;
}
.crm-stage :deep(.amx-content h3) {
  font-size: 18px;
}
.crm-stage :deep(.amx-content form) {
  gap: 14px;
}
@media (min-width: 1450px) {
  .crm-stage :deep(.amx-main) {
    padding: 40px 48px;
  }
}
@media (max-width: 960px) {
  .crm-stage :deep(.amx-main) {
    padding: 24px;
  }
}
@media (max-width: 720px) {
  .crm-stage :deep(.amx-main) {
    padding: 22px 16px;
  }
  .crm-stage :deep(.amx-content) {
    padding: 16px;
  }
  .crm-stage :deep(.amx-heading h1) {
    font-size: 25px;
  }
}
.crm-shell :deep(.primary) {
  background: var(--encre);
  color: white;
  border-color: var(--encre);
}
.crm-shell :deep(.primary:hover) {
  background: var(--rouge);
}
.crm-shell :deep(.secondary) {
  color: var(--encre);
  background: white;
  border: 1px solid var(--trait-champ);
}
.crm-shell :deep(.amx-eyebrow),
.crm-shell :deep(.subtle) {
  color: var(--encre-claire);
}
.crm-shell :deep(.amx-heading) {
  margin-bottom: 20px;
}
.crm-shell :deep(.amx-heading h1) {
  font-size: 24px;
}
.crm-shell :deep(.amx-main) {
  padding: 26px;
}
.crm-shell :deep(.amx-content) {
  padding: 0;
}
.crm-shell :deep(.amx-content > .assurance-contacts) {
  padding: 20px;
}
.crm-shell :deep(.amx-content > .assurance-contacts:has(.contact-editor)) {
  padding: 0;
}
.crm-shell :deep(.amx-content td) {
  padding: 13px 16px;
}
.crm-shell :deep(.amx-content th) {
  background: #f7f9fc;
  color: #64748b;
}
.crm-shell :deep(.amx-root input) {
  border-color: #dce3ec;
}
.crm-shell :deep(.amx-content .contact-status) {
  background: #eaf2ff;
  color: #3165a2;
}
</style>
<style scoped>
.setter-shell.crm-connected {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: 64px 1fr;
  min-height: 100dvh;
  background: #fff;
}
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.setter-header {
  position: sticky;
  top: 0;
  z-index: 40;
  display: flex;
  align-items: stretch;
  gap: 18px;
  padding: 0 24px;
  background: var(--encre);
  color: #fff;
  font-size: 15px;
}
.setter-brand {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}
.setter-brand img {
  display: block;
  height: 29px;
}
.setter-space {
  position: relative;
  align-self: center;
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-shrink: 0;
  width: auto;
  margin: 0;
}
.setter-space select {
  appearance: none;
  width: 134px;
  min-width: 0;
  max-width: 100%;
  min-height: 0;
  height: 40px;
  margin: 0;
  padding: 0 36px 0 14px;
  border: 0;
  border-radius: 4px;
  background: var(--rose);
  color: var(--encre);
  font: 800 20px var(--police-titre);
  text-transform: uppercase;
  cursor: pointer;
}
.setter-space select option {
  background: #fff;
  font-family: var(--police-texte);
  font-weight: 500;
  text-transform: none;
}
.setter-space svg {
  position: absolute;
  top: calc(50% - 8px);
  right: 12px;
  color: var(--encre);
  pointer-events: none;
}
.setter-menu,
.setter-menu nav,
.setter-more {
  display: flex;
  align-items: stretch;
}
.setter-menu {
  flex: 1;
  min-width: 0;
}
.setter-menu nav button,
.setter-more-trigger {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 14px;
  border-block: 5px solid transparent;
  color: #fff;
  font-weight: 600;
  white-space: nowrap;
}
.setter-menu nav button:hover,
.setter-more-trigger:hover {
  background: #ffffff14;
}
.setter-menu nav button.is-active,
.setter-more-trigger.has-active {
  border-bottom-color: var(--rose);
}
.setter-more {
  position: relative;
}
.setter-more-trigger svg {
  transition: transform 0.2s;
}
.setter-more-trigger[aria-expanded='true'] svg {
  transform: rotate(180deg);
}
.setter-more-menu,
.setter-profile-menu {
  position: absolute;
  top: 100%;
  min-width: 250px;
  padding: 8px;
  border-radius: 0 0 6px 6px;
  background: #fff;
  color: var(--encre);
  box-shadow: 0 18px 40px #1f235033;
}
.setter-more-menu {
  left: 0;
  display: none;
}
.setter-more-menu.is-open {
  display: block;
}
.setter-more-menu button,
.setter-profile-menu button {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 44px;
  padding: 8px 14px;
  border-radius: 4px;
  font-weight: 600;
  text-align: left;
}
.setter-more-menu button:hover,
.setter-profile-menu button:hover {
  background: var(--rose-pale);
}
.setter-more-menu button.is-active {
  background: var(--rose);
}
.setter-tools {
  display: flex;
  align-items: center;
  gap: 6px;
}
.setter-tools > button,
.setter-tools :deep(.alerts-bell) {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  color: #fff;
}
.setter-tools > button:hover {
  background: #ffffff1f;
}
.setter-tools > .setter-phone,
.setter-tools > .setter-phone:hover {
  background: var(--rouge);
}
.setter-profile {
  position: relative;
  display: flex;
  align-items: center;
}
.setter-profile-menu {
  right: 0;
  min-width: 210px;
}
.setter-profile-trigger {
  display: flex;
  align-items: center;
  gap: 11px;
  color: #fff;
  text-align: left;
}
.setter-avatar {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: var(--rose);
  color: var(--encre);
  font: 800 20px var(--police-titre);
}
.setter-identity strong,
.setter-identity small {
  display: block;
  max-width: 170px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.setter-identity small {
  color: #d5d6e4;
  font-size: 13px;
}
.setter-stage {
  min-width: 0;
  background: #fff;
}
.setter-mobile {
  display: none;
}
.setter-backdrop {
  position: fixed;
  inset: 64px 0 0;
  z-index: 35;
  background: transparent;
  cursor: default;
}
.setter-header :focus-visible {
  outline: 3px solid var(--corail);
  outline-offset: -3px;
}
.crm-public-header {
  display: flex;
  align-items: center;
  height: 72px;
  padding: 0 5vw;
  background: var(--encre);
}
.crm-public-header img {
  display: block;
  height: 32px;
}
@media (max-width: 1240px) {
  .setter-identity {
    display: none;
  }
}
@media (max-width: 1160px) {
  .setter-header {
    align-items: center;
    gap: 12px;
    padding: 0 14px;
  }
  .setter-brand img {
    height: 27px;
  }
  .setter-mobile {
    display: grid;
    place-items: center;
    order: 5;
    width: 44px;
    height: 44px;
    color: #fff;
  }
  .setter-tools {
    margin-left: auto;
  }
  .setter-menu {
    position: fixed;
    inset: 64px 0 0;
    z-index: 41;
    display: none;
    overflow-y: auto;
    padding: 12px 20px 32px;
    background: var(--encre);
  }
  .setter-menu.is-open,
  .setter-menu nav,
  .setter-more,
  .setter-more-menu,
  .setter-more-menu.is-open {
    display: block;
  }
  .setter-menu nav button,
  .setter-more-menu button,
  .setter-more-menu button.is-active {
    width: 100%;
    min-height: 0;
    padding: 9px 0;
    border: 0;
    border-radius: 0;
    background: none;
    color: #fff;
    font: 800 36px/1 var(--police-titre);
    text-align: left;
    text-transform: uppercase;
    white-space: normal;
  }
  .setter-more-menu button,
  .setter-more-menu button.is-active {
    padding: 11px 0;
    font: 600 17px/1.3 var(--police-texte);
    text-transform: none;
  }
  .setter-menu nav button.is-active,
  .setter-more-menu button.is-active {
    color: var(--rose);
  }
  .setter-more-trigger {
    display: none;
  }
  .setter-more-menu {
    position: static;
    margin-top: 14px;
    padding: 12px 0 0;
    border-top: 2px solid #ffffff40;
    border-radius: 0;
    background: none;
    box-shadow: none;
  }
}
@media (max-width: 760px) {
  .setter-shell.crm-connected {
    grid-template-rows: 68px 1fr;
  }
  .setter-menu,
  .setter-backdrop {
    top: 68px;
  }
  .setter-header {
    gap: 8px;
  }
  .setter-space select {
    width: 112px;
    padding: 0 28px 0 10px;
    font-size: 17px;
  }
  .setter-space svg {
    right: 9px;
  }
  .setter-search {
    display: none !important;
  }
}
@media (max-width: 440px) {
  .setter-brand img {
    height: 24px;
  }
  .setter-tools {
    gap: 0;
  }
  .setter-tools > button,
  .setter-tools :deep(.alerts-bell),
  .setter-avatar {
    width: 38px;
    height: 38px;
  }
}
@media (max-width: 419px) {
  /* « Appels » reste accessible dans le menu. */
  .setter-phone {
    display: none !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  .setter-more-trigger svg {
    transition: none;
  }
}
/* Field roles (advisor, client) work from phones: tables become stacked cards. */
@media (max-width: 700px) {
  .simple-shell .crm-stage :deep(.table-scroll) {
    overflow: visible;
  }
  .simple-shell .crm-stage :deep(.table-scroll table),
  .simple-shell .crm-stage :deep(.table-scroll tbody),
  .simple-shell .crm-stage :deep(.table-scroll tr),
  .simple-shell .crm-stage :deep(.table-scroll td) {
    display: block;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }
  .simple-shell .crm-stage :deep(.table-scroll thead) {
    display: none;
  }
  .simple-shell .crm-stage :deep(.table-scroll tr) {
    margin-bottom: 12px;
    padding: 12px 14px;
    border: 1px solid #e3e7ee;
    border-radius: 12px;
    background: white;
  }
  .simple-shell .crm-stage :deep(.table-scroll td) {
    padding: 4px 0;
    border: 0;
    overflow-wrap: anywhere;
  }
  .simple-shell .crm-stage :deep(.table-scroll td button) {
    width: 100%;
    margin: 6px 0 0;
  }
  /* Headers are hidden on cards: each labelled cell shows its column name. */
  .simple-shell .crm-stage :deep(.table-scroll td[data-label]::before) {
    content: attr(data-label);
    display: block;
    margin-bottom: 2px;
    color: #6b7686;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .simple-shell .crm-stage :deep(.table-scroll td:first-child) {
    font-weight: 600;
  }
}
</style>
