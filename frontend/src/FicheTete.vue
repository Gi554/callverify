<script setup lang="ts">
import { computed } from 'vue';
const props = defineProps<{ when?: string; name: string; address?: string; phone?: string }>();
const call = computed(() => 'tel:' + (props.phone || '').replace(/[^\d+]/g, ''));
const route = computed(
  () =>
    'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(props.address || ''),
);
</script>
<template>
  <header class="fiche-tete">
    <p v-if="when" class="fiche-quand">{{ when }}</p>
    <h2>{{ name }}</h2>
    <p v-if="address">{{ address }}</p>
    <p v-if="phone">{{ phone }}</p>
    <slot />
    <div v-if="address || phone">
      <a v-if="address" :href="route" target="_blank" rel="noopener noreferrer">Itinéraire</a
      ><a v-if="phone" :href="call">Appeler</a>
    </div>
  </header>
</template>
