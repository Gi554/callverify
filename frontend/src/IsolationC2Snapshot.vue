<script setup lang="ts">
defineProps<{ snapshot: any; unqualified?: boolean }>();
const labels: Record<string, string> = {
  full_name: 'Nom et prénom',
  phone: 'Téléphone',
  email: 'Courriel du prospect',
  address: 'Adresse complète',
  city: 'Ville',
  postal_code: 'Code postal',
  attic_accessible: 'Grenier accessible',
  monthly_electricity: 'Électricité mensuelle ($)',
  construction_year: 'Année de construction',
  age: 'Âge du client',
  advisor_note: 'Note utile au conseiller',
};
function value(v: any) {
  return v === true
    ? 'Oui'
    : v === false
      ? 'Non'
      : v === null || v === undefined || v === ''
        ? 'Non renseigné'
        : v;
}
</script>
<template>
  <details class="c2-copy">
    <summary>
      {{
        unqualified
          ? 'Informations conservées du prospect'
          : 'Qualification transmise avec la visite'
      }}
    </summary>
    <template v-if="snapshot?.fields"
      ><p>
        Copie du
        {{
          new Date(snapshot.captured_at).toLocaleString('fr-CA', { timeZone: 'America/Toronto' })
        }}
        (Québec) · Campagne
        {{ snapshot.campaign_id }}
      </p>
      <dl>
        <div v-for="(label, key) in labels" :key="key">
          <dt>{{ label }}</dt>
          <dd>{{ value(snapshot.fields[key]) }}</dd>
        </div>
      </dl>
      <small v-if="unqualified"
        >Informations disponibles lors de l’enregistrement en rendez-vous non qualifié.</small
      >
      <small v-else
        >La copie conserve les informations à la réservation. Le créneau actuel est celui de la
        visite.</small
      ></template
    >
    <p v-else>Aucune qualification conservée pour cette ancienne visite.</p>
  </details>
</template>
<style scoped>
.c2-copy {
  border: 1px solid var(--trait);
  border-radius: 12px;
  padding: 16px;
  margin: 16px 0;
  font-size: 12px;
}
.c2-copy summary {
  cursor: pointer;
  font-weight: 600;
  color: var(--encre-claire);
}
.c2-copy dl {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.c2-copy dt {
  color: var(--encre-claire);
  font-size: 11px;
}
.c2-copy dd {
  margin: 5px 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.c2-copy p,
.c2-copy small {
  color: var(--encre-claire);
  line-height: 1.6;
}
</style>
