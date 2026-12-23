<script setup lang="ts">
// Dashboard indicator: value, trend against the previous period and a daily sparkline.
import { computed } from 'vue';
const props = defineProps<{
  label: string;
  value: string | number;
  // Relative change in %, or absolute change in points when `points` is set.
  trend?: number | null;
  points?: boolean;
  // A rise is bad news (e.g. missing reports): colours are inverted.
  inverse?: boolean;
  series?: number[];
  hint?: string;
}>();
const tone = computed(() => {
  if (props.trend == null || props.trend === 0) return 'flat';
  return props.trend > 0 !== !!props.inverse ? 'good' : 'bad';
});
const badge = computed(() => {
  if (props.trend == null) return '';
  const sign = props.trend > 0 ? '+' : '';
  const number = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(props.trend);
  return `${sign}${number}${props.points ? ' pt' : ' %'}`;
});
const path = computed(() => {
  const values = props.series || [];
  if (values.length < 2) return '';
  const max = Math.max(...values),
    min = Math.min(...values),
    span = max - min || 1;
  return values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 100;
      const y = 26 - ((value - min) / span) * 22;
      return `${index ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
});
</script>

<template>
  <div class="kpi-card">
    <header>
      <span>{{ label }}</span>
      <span
        v-if="badge"
        :class="['kpi-trend', tone]"
        :title="'Par rapport à la période précédente de même durée'"
        >{{ badge }}</span
      >
    </header>
    <div class="kpi-body">
      <strong>{{ value }}</strong>
      <svg v-if="path" :class="['kpi-spark', tone]" viewBox="0 0 100 30" aria-hidden="true">
        <path :d="path" fill="none" vector-effect="non-scaling-stroke" />
      </svg>
    </div>
    <p v-if="hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.kpi-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  margin: 0;
  padding: 14px 0 6px;
  border-top: 2px solid var(--encre);
}
.kpi-card header {
  display: flex;
  order: 1;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
  color: var(--encre);
  font-size: 15px;
  font-weight: 650;
  line-height: 1.35;
}
.kpi-trend {
  font-size: 14px;
  font-weight: 750;
  white-space: nowrap;
}
.kpi-trend.good {
  color: #12703f;
}
.kpi-trend.bad {
  color: var(--rouge-fonce);
}
.kpi-trend.flat {
  color: var(--encre-claire);
}
.kpi-body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.kpi-body strong {
  color: var(--encre);
  font: 800 56px/0.95 var(--police-titre);
  overflow-wrap: break-word;
}
.kpi-spark {
  flex: 0 1 96px;
  height: 32px;
  min-width: 0;
}
.kpi-spark path {
  stroke: var(--rouge);
  stroke-width: 3;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.kpi-card p {
  order: 2;
  margin: 0;
  color: var(--encre-claire);
  font-size: 14px;
  line-height: 1.45;
}
</style>
