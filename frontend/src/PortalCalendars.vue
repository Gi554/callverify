<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { RefreshCw } from 'lucide-vue-next';
import googleLogo from './assets/calendar/google-calendar.png';
import outlookLogo from './assets/calendar/microsoft-outlook.png';
import { bookingInterval } from './booking-time';
import PortalCalendly from './PortalCalendly.vue';
const providers = [
  {
    id: 'google',
    name: 'Google Calendar',
    account: 'Votre compte Google',
    logo: googleLogo,
  },
  {
    id: 'microsoft',
    name: 'Microsoft Outlook',
    account: 'Outlook et Microsoft 365',
    logo: outlookLogo,
  },
];
const props = defineProps<{
  request: (path: string, body?: any) => Promise<any>;
  workspace?: string;
  simple?: boolean;
}>();
const zone = ref('America/Toronto');
const loaded = ref(false);
const rows = ref<any[]>([]),
  busy = ref(false),
  error = ref(''),
  message = ref(''),
  start = ref(''),
  end = ref(''),
  periods = ref<any[]>([]),
  checkedSpace = ref(''),
  history = ref<Record<string, any>>({}),
  password = ref(''),
  ack = ref(false);
async function load() {
  rows.value = (await props.request('calendar/')).connections.filter(
    (row: any) => !props.workspace || row.workspace === props.workspace,
  );
  for (const row of rows.value) {
    try {
      history.value[row.workspace] = await props.request(`calendar/${row.workspace}/sync/`);
    } catch {
      history.value[row.workspace] = null;
    }
  }
  loaded.value = true;
}
async function run(action: () => Promise<void>) {
  busy.value = true;
  error.value = '';
  try {
    await action();
  } catch (e: any) {
    error.value = e.message;
    periods.value = [];
    checkedSpace.value = '';
  } finally {
    busy.value = false;
  }
}
async function connect(row: any, provider: string) {
  await run(async () => {
    const result = await props.request(`calendar/${row.workspace}/start/`, { provider });
    location.assign(result.authorization_url);
  });
}
async function disconnect(row: any) {
  await run(async () => {
    await props.request(`calendar/${row.workspace}/disconnect/`, { revision: row.revision });
    message.value =
      'Connexion retirée d’Orvia. Vous pouvez aussi révoquer le consentement dans votre compte Google ou Microsoft.';
    periods.value = [];
    checkedSpace.value = '';
    await load();
  });
}
async function check(row: any) {
  await run(async () => {
    checkedSpace.value = '';
    periods.value = [];
    const result = await props.request(`calendar/${row.workspace}/busy/`, {
      starts_at: props.simple
        ? bookingInterval(start.value, zone.value, 15).starts_at
        : start.value,
      ends_at: props.simple ? bookingInterval(end.value, zone.value, 15).starts_at : end.value,
    });
    periods.value = result.busy;
    checkedSpace.value = row.workspace;
  });
}
async function toggle(row: any) {
  await run(async () => {
    await props.request(`calendar/${row.workspace}/sync-config/`, {
      revision: row.revision,
      enabled: !row.auto_sync,
    });
    await load();
  });
}
async function sync(row: any) {
  await run(async () => {
    const result = await props.request(`calendar/${row.workspace}/sync/`, {});
    message.value = 'Vérification terminée : ' + countText(result.counts);
    await load();
  });
}
async function withdraw(row: any) {
  if (
    !confirm(
      'Retirer les événements Orvia de cet agenda et arrêter leur synchronisation ? Les rendez-vous CRM sont conservés.',
    )
  )
    return;
  await run(async () => {
    const result = await props.request(`calendar/${row.workspace}/withdraw/`, { confirm: true });
    message.value =
      'Retrait : ' + countText(result.counts) + '. Vérifiez les erreurs avant de déconnecter.';
    await load();
  });
}
async function detach(row: any) {
  await run(async () => {
    try {
      await props.request(`calendar/${row.workspace}/detach/`, {
        current_password: password.value,
        revision: row.revision,
        confirm_external_cleanup: ack.value,
      });
      message.value =
        'Nettoyage manuel confirmé. Connexion locale retirée ; aucun événement distant supprimé par cette action.';
      ack.value = false;
      await load();
    } finally {
      password.value = '';
    }
  });
}
async function page(row: any, url: string) {
  await run(async () => {
    const parsed = new URL(url, location.origin);
    history.value[row.workspace] = await props.request(
      `calendar/${row.workspace}/sync/${parsed.search}`,
    );
  });
}
const states: Record<string, string> = {
  synced: 'Synchronisé',
  pending: 'À reprendre',
  error: 'Erreur',
  removed: 'Retiré',
  abandoned: 'Nettoyage manuel confirmé',
};
const errors: Record<string, string> = {
  slot_busy: 'Créneau occupé',
  event_changed: 'Événement modifié dans l’agenda : vérification manuelle requise',
  event_has_attendees: 'Participants ajoutés : action automatique bloquée',
  uncertain_create: 'Création non confirmée : vérifiez l’agenda, aucun nouvel envoi automatique',
  provider_unavailable: 'Fournisseur indisponible',
  source_unavailable: 'Rendez-vous CRM indisponible',
  source_changed: 'Rendez-vous modifié pendant la synchronisation',
  past_source: 'Rendez-vous passé',
};
function countText(counts: Record<string, number>) {
  return (
    Object.entries(counts)
      .map(([key, n]) => `${states[key] || key} : ${n}`)
      .join(', ') || 'Aucun rendez-vous à traiter'
  );
}
onMounted(() => run(load));
</script>
<template>
  <section class="agendas" :aria-busy="busy">
    <header class="agendas-tete">
      <div>
        <h2>Mes agendas</h2>
        <p>
          Connectez votre agenda : Orvia évite vos créneaux occupés et y inscrit vos rendez-vous.
          Vos événements personnels restent privés.
        </p>
      </div>
      <button class="lien" :disabled="busy" @click="run(load)">
        <RefreshCw :size="16" />Actualiser
      </button>
    </header>
    <p v-if="error" role="alert" class="calendar-feedback error">{{ error }}</p>
    <p v-if="message" role="status" class="calendar-feedback success">{{ message }}</p>
    <p v-if="busy && !loaded" role="status" class="calendar-empty">Chargement de vos connexions…</p>
    <p v-if="loaded && !rows.length" class="calendar-empty">
      Votre rôle actuel ne possède pas d’agenda à connecter.
    </p>
    <div v-for="row in rows" :key="row.workspace" class="workspace-calendars">
      <h3>Espace {{ row.workspace === 'assurance' ? 'Assurance' : 'Isolation' }}</h3>
      <div
        v-for="provider in providers"
        :key="provider.id"
        class="agenda-choix"
        :class="{ connecte: row.connected && row.provider === provider.id }"
      >
        <img :src="provider.logo" alt="" />
        <div>
          <strong>{{ provider.name }}</strong>
          <span>{{
            row.connected && row.provider === provider.id
              ? 'Connecté · synchronisation ' + (row.auto_sync ? 'activée' : 'non activée')
              : !row.configured[provider.id]
                ? 'La connexion à ce service n’est pas encore activée.'
                : row.connected
                  ? 'Un seul agenda par espace : retirez les événements et déconnectez l’actuel pour changer.'
                  : provider.account
          }}</span>
        </div>
        <button
          v-if="!row.connected && row.configured[provider.id]"
          class="primary"
          :disabled="busy"
          @click="connect(row, provider.id)"
        >
          Connecter
        </button>
        <button
          v-else-if="row.connected && row.provider === provider.id"
          class="secondary"
          :disabled="busy"
          @click="disconnect(row)"
        >
          Déconnecter
        </button>
      </div>
      <ol v-if="!row.connected" class="agenda-etapes" aria-label="Les étapes de connexion">
        <li><b>1</b>Connectez votre compte</li>
        <li><b>2</b>Choisissez vos plages{{ simple ? ' dans « Mes disponibilités »' : '' }}</li>
        <li><b>3</b>Activez la publication</li>
      </ol>
      <div v-if="row.connected" class="connected-tools">
        <form class="availability-check" @submit.prevent="check(row)">
          <fieldset :disabled="busy">
            <legend>Vérifier une période (31 jours maximum)</legend>
            <label v-if="simple"
              >Fuseau de consultation<select v-model="zone">
                <option value="America/Toronto">Toronto / Montréal</option>
                <option value="America/Vancouver">Vancouver</option>
                <option value="America/Edmonton">Edmonton</option>
                <option value="America/Winnipeg">Winnipeg</option>
                <option value="America/Halifax">Halifax</option>
                <option value="America/St_Johns">Saint-Jean</option>
              </select></label
            >
            <label
              >{{ simple ? 'Début de la période' : 'Début ISO 8601 avec décalage'
              }}<input
                v-model="start"
                :type="simple ? 'datetime-local' : 'text'"
                placeholder="2026-12-01T00:00:00-05:00"
                required
            /></label>
            <label
              >{{ simple ? 'Fin de la période' : 'Fin ISO 8601 avec décalage'
              }}<input
                v-model="end"
                :type="simple ? 'datetime-local' : 'text'"
                placeholder="2026-12-02T00:00:00-05:00"
                required
            /></label>
            <button class="primary">Vérifier les disponibilités</button>
          </fieldset>
        </form>
        <section v-if="checkedSpace === row.workspace" class="busy-results" aria-live="polite">
          <p>
            Consultation réussie : {{ periods.length }} période(s) occupée(s). Cette consultation ne
            réserve rien et ne vérifie pas les autres agendas.
          </p>
          <p v-for="(period, index) in periods" :key="index">
            {{ new Date(period.start).toLocaleString('fr-FR', simple ? { timeZone: zone } : {}) }} →
            {{ new Date(period.end).toLocaleString('fr-FR', simple ? { timeZone: zone } : {}) }}
            {{ simple ? zone : '' }}
          </p>
        </section>
      </div>
      <section v-if="row.provider" class="sync-settings">
        <h4>Vos rendez-vous Orvia dans votre agenda</h4>
        <p>
          Publication automatique <strong>{{ row.auto_sync ? 'activée' : 'arrêtée' }}</strong
          >. Orvia reste la référence : un conflit dans l’agenda externe ne supprime jamais le
          rendez-vous.
        </p>
        <div class="sync-actions">
          <button v-if="row.connected" class="primary" :disabled="busy" @click="toggle(row)">
            {{ row.auto_sync ? 'Arrêter la synchronisation' : 'Activer la synchronisation' }}
          </button>
          <button
            v-if="row.connected"
            class="secondary"
            :disabled="busy || !row.auto_sync"
            @click="sync(row)"
          >
            Synchroniser maintenant
          </button>
        </div>
        <details class="replie" v-if="history[row.workspace]">
          <summary>
            Historique de synchronisation
            <span>{{ history[row.workspace].count }} événement(s)</span>
          </summary>
          <section>
            <p v-if="!history[row.workspace].count">Aucun événement publié.</p>
            <p v-for="event in history[row.workspace].results" :key="event.source_id">
              Rendez-vous {{ event.source_id }} · {{ states[event.status] || event.status }}
              <span v-if="event.error_code"
                >· {{ errors[event.error_code] || 'Vérification nécessaire' }}</span
              >
              ·
              {{
                event.checked_at
                  ? new Date(event.checked_at).toLocaleString('fr-FR')
                  : 'Non vérifié'
              }}
            </p>
            <button
              class="secondary"
              :disabled="busy || !history[row.workspace].previous"
              @click="page(row, history[row.workspace].previous)"
            >
              Précédent
            </button>
            <button
              class="secondary"
              :disabled="busy || !history[row.workspace].next"
              @click="page(row, history[row.workspace].next)"
            >
              Suivant
            </button>
          </section>
        </details>
        <details class="replie">
          <summary>Changer d’agenda ou résoudre un problème de connexion</summary>
          <p>
            Avant de changer de compte, retirez les événements Orvia publiés dans l’agenda actuel.
            Vos rendez-vous restent dans le CRM.
          </p>
          <button v-if="row.connected" class="secondary" :disabled="busy" @click="withdraw(row)">
            Retirer les événements Orvia de cet agenda
          </button>
          <h4>Récupération après nettoyage manuel</h4>
          <p>
            Si le fournisseur refuse l’accès ou si une création reste incertaine, vérifiez et
            supprimez vous-même les anciens événements Orvia chez Google/Microsoft. Cette
            confirmation efface la connexion locale et arrête la synchronisation ; elle ne supprime
            aucun événement distant.
          </p>
          <form @submit.prevent="detach(row)">
            <fieldset :disabled="busy">
              <label
                ><input v-model="ack" type="checkbox" required />J’ai vérifié et retiré les anciens
                événements Orvia dans l’agenda externe.</label
              >
              <label
                >Mot de passe actuel<input
                  v-model="password"
                  type="password"
                  autocomplete="current-password"
                  required
              /></label>
              <button class="secondary">Confirmer le nettoyage manuel et déconnecter</button>
            </fieldset>
          </form>
        </details>
      </section>
    </div>
    <PortalCalendly v-if="rows.some((row) => row.workspace === 'assurance')" :request="request" />
    <details class="replie">
      <summary>Confidentialité et fonctionnement</summary>
      <p>
        Événements privés, sans participant ni invitation. La publication ne garantit pas une
        réservation atomique : un autre événement peut être ajouté entre les contrôles. Les
        modifications dans Google/Microsoft ne mettent pas à jour le CRM. Aucun intitulé privé
        externe n’est affiché.
      </p>
    </details>
  </section>
</template>
