<script setup lang="ts">
// Ring chart of mutually exclusive outcomes, with a central figure and a legend.
import { computed } from 'vue';
const props = defineProps<{
  title: string;
  center: string;
  caption: string;
  segments: { label: string; value: number; color: string }[];
}>();
const total = computed(() => props.segments.reduce((sum, item) => sum + item.value, 0));
const RADIUS = 52,
  LENGTH = 2 * Math.PI * RADIUS;
const arcs = computed(() => {
  let offset = 0;
  return props.segments
    .filter((item) => item.value > 0)
    .map((item) => {
      const length = (item.value / total.value) * LENGTH;
      const arc = { ...item, dash: `${length} ${LENGTH - length}`, offset: -offset };
      offset += length;
      return arc;
    });
});
const share = (value: number) =>
  total.value ? Math.round((100 * value) / total.value) + ' %' : '—';
</script>

<template>
  <div class="donut-card">
    <h3>{{ title }}</h3>
    <div class="donut">
      <svg viewBox="0 0 128 128" role="img" :aria-label="`${title} : ${center} ${caption}`">
        <circle cx="64" cy="64" :r="RADIUS" class="donut-track" />
        <circle
          v-for="arc in arcs"
          :key="arc.label"
          cx="64"
          cy="64"
          :r="RADIUS"
          class="donut-arc"
          :stroke="arc.color"
          :stroke-dasharray="arc.dash"
          :stroke-dashoffset="arc.offset"
        />
      </svg>
      <div class="donut-center">
        <strong>{{ center }}</strong
        ><span>{{ caption }}</span>
      </div>
    </div>
    <ul>
      <li v-for="item in segments" :key="item.label">
        <i :style="{ background: item.color }"></i>{{ item.label
        }}<b>{{ item.value }} · {{ share(item.value) }}</b>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.donut-card {
  margin: 0;
  display: grid;
  gap: 14px;
  align-content: start;
  padding: 18px 0 0;
  border-top: 2px solid var(--encre);
}
.crm-shell.crm-connected .crm-stage .donut-card h3 {
  margin: 0;
  color: var(--encre);
  font: 800 28px/1 var(--police-titre) !important;
  text-transform: uppercase;
}
.donut {
  position: relative;
  width: min(210px, 100%);
  margin: 0 auto;
}
.donut svg {
  display: block;
  width: 100%;
  transform: rotate(-90deg);
}
.donut-track,
.donut-arc {
  fill: none;
  stroke-width: 20;
}
.donut-track {
  stroke: var(--fond-fonce);
}
.donut-center {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  text-align: center;
}
.donut-center strong {
  color: var(--encre);
  font: 800 40px/1 var(--police-titre);
}
.donut-center span {
  color: var(--encre-claire);
  font-size: 13px;
}
.donut-card ul {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 15px;
  color: var(--encre);
}
.donut-card li {
  display: flex;
  align-items: center;
  gap: 8px;
}
.donut-card li i {
  width: 14px;
  height: 14px;
  flex: none;
}
.donut-card li b {
  margin-left: auto;
  color: var(--encre);
  font-weight: 750;
  white-space: nowrap;
}
</style>
