<script setup lang="ts">
// Field roles: a list on the left, the chosen record on the right. On a phone, one at a time.
import { nextTick, ref } from 'vue';
import type { Ligne } from './agenda-jour';
defineProps<{ rows: Ligne[]; selected: number | null; back: string; hint?: string }>();
const emit = defineEmits<{ select: [id: number]; back: [] }>();
const root = ref<HTMLElement | null>(null);
async function choose(id: number) {
  emit('select', id);
  await nextTick();
  if (typeof window !== 'undefined' && window.matchMedia?.('(max-width: 860px)').matches)
    root.value?.scrollIntoView?.({ block: 'start' });
}
</script>
<template>
  <div ref="root" class="carnet" :class="{ ouvert: selected !== null }">
    <div class="carnet-liste">
      <slot name="head" />
      <ol v-if="rows.length">
        <li v-for="row in rows" :key="row.id">
          <button
            type="button"
            :class="{ prochaine: row.first, attendue: row.alert, 'sans-heure': !row.time }"
            :aria-current="row.id === selected ? 'true' : undefined"
            @click="choose(row.id)"
          >
            <b v-if="row.time">{{ row.time }}</b
            ><span
              ><strong>{{ row.name }}</strong
              ><small v-if="row.detail">{{ row.detail }}</small></span
            >
          </button>
        </li>
      </ol>
      <slot name="foot" />
    </div>
    <div class="carnet-fiche">
      <template v-if="selected !== null">
        <button type="button" class="carnet-retour" @click="emit('back')">{{ back }}</button>
        <slot />
      </template>
      <p v-else>{{ hint || 'Choisissez une ligne pour ouvrir la fiche.' }}</p>
    </div>
  </div>
</template>
