<script setup lang="ts">
import { computed } from 'vue';
const props = defineProps<{
  current: { id: number; name?: string; phone?: string };
  rows: any[];
  // Call session: rank of the open file in the lot being called.
  done?: number;
  total?: number;
}>();
const next = computed(() =>
  props.rows
    .filter(
      (row, index, all) =>
        row.id !== props.current.id && all.findIndex((other) => other.id === row.id) === index,
    )
    .slice(0, 8),
);
</script>
<template>
  <aside class="prospects-suivants" aria-label="Prospects suivants">
    <h3>{{ total ? 'Session d’appels' : 'Ma liste' }}</h3>
    <div v-if="total" class="suivants-avancement">
      <p>{{ done }} sur {{ total }}</p>
      <progress :value="done" :max="total">{{ done }} sur {{ total }}</progress>
    </div>
    <ol>
      <li aria-current="true">
        <strong>{{ current.name || 'Prospect sans nom' }}</strong
        ><span>{{ current.phone }}</span>
      </li>
      <li v-for="row in next" :key="row.id">
        <strong>{{ row.name || 'Prospect sans nom' }}</strong
        ><span>{{ row.phone || row.raw_phone }}</span>
      </li>
    </ol>
  </aside>
</template>
