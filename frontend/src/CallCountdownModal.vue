<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, useId } from 'vue';
defineProps<{ seconds: number; prospect?: string; simulated?: boolean }>();
const emit = defineEmits<{ stop: [] }>();
const dialog = ref<HTMLDialogElement | null>(null);
const titleId = useId();
onMounted(() => dialog.value?.showModal());
onBeforeUnmount(() => dialog.value?.close());
</script>
<template>
  <dialog
    ref="dialog"
    class="call-countdown-modal"
    :aria-labelledby="titleId"
    @cancel.prevent="emit('stop')"
    @click="$event.target === dialog && emit('stop')"
  >
    <div class="countdown-photo">
      <p class="countdown-counter">
        <span>Prochain appel dans</span> <strong>{{ seconds }}</strong> <span>s</span>
      </p>
    </div>
    <p v-if="simulated" class="countdown-eyebrow">Simulation, aucun appel réel</p>
    <h2 :id="titleId">{{ prospect || 'On enchaîne' }}</h2>
    <p class="countdown-help">
      Laissez cette fenêtre ouverte : à zéro, l’appel démarre automatiquement après les contrôles.
      Échap ou un clic à l’extérieur arrête la session.
    </p>
    <div class="countdown-actions"><slot /></div>
  </dialog>
</template>
<style scoped>
.call-countdown-modal {
  width: min(520px, calc(100vw - 32px));
  max-height: calc(100dvh - 40px);
  overflow: auto;
  padding: 0 0 28px;
  border: 0;
  border-radius: 6px;
  background: #fff;
  color: var(--encre);
  box-shadow: 0 25px 90px #1f235055;
}
.call-countdown-modal::backdrop {
  background: #1f2350b8;
}
.countdown-photo {
  display: flex;
  align-items: flex-end;
  height: 270px;
  background: #c4121c url('./assets/brand/prochain-appel.webp') 50% 12% / cover no-repeat;
}
.countdown-counter {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin: 0;
  padding: 8px 18px 4px 28px;
  background: #fff;
  font-size: 16px;
  font-weight: 600;
}
.countdown-counter strong {
  min-width: 0.9em;
  font: 800 76px/0.9 var(--police-titre);
  color: var(--rouge);
  text-align: center;
  font-variant-numeric: tabular-nums;
}
.countdown-eyebrow,
.call-countdown-modal h2,
.countdown-help,
.countdown-actions {
  margin-inline: 28px;
}
.countdown-eyebrow {
  margin-top: 14px;
  font-weight: 700;
}
.call-countdown-modal h2 {
  margin-block: 14px 10px;
  font: 800 46px/0.92 var(--police-titre) !important;
  text-transform: uppercase;
  overflow-wrap: anywhere;
}
.countdown-help {
  font-size: 14px;
  line-height: 1.5;
  color: var(--encre-claire);
}
.countdown-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 20px;
}
.countdown-actions :deep(button) {
  min-height: 50px !important;
  font-size: 16px !important;
}
.countdown-actions :deep(.session-countdown-status) {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
@media (max-width: 480px) {
  .countdown-photo {
    height: 210px;
  }
  .countdown-actions :deep(button) {
    flex: 1 1 100%;
  }
}
</style>
