<script setup lang="ts">
import { ref, watch, nextTick, onBeforeUnmount, useId } from 'vue';
import { ArrowLeft, X, PanelRight } from 'lucide-vue-next';
const pageScrollLockState = ((globalThis as any).__orviaPageScrollLock ??= {
  activeLocks: 0,
  htmlOverflow: '',
  bodyOverflow: '',
  position: { x: 0, y: 0 },
});
function acquirePageScrollLock() {
  if (typeof document === 'undefined') return () => {};
  if (pageScrollLockState.activeLocks === 0) {
    pageScrollLockState.htmlOverflow = document.documentElement.style.overflow;
    pageScrollLockState.bodyOverflow = document.body.style.overflow;
    pageScrollLockState.position = { x: window.scrollX, y: window.scrollY };
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }
  pageScrollLockState.activeLocks += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    pageScrollLockState.activeLocks = Math.max(0, pageScrollLockState.activeLocks - 1);
    if (pageScrollLockState.activeLocks === 0) {
      document.documentElement.style.overflow = pageScrollLockState.htmlOverflow;
      document.body.style.overflow = pageScrollLockState.bodyOverflow;
      window.scrollTo(pageScrollLockState.position.x, pageScrollLockState.position.y);
    }
  };
}
const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    subtitle?: string;
    eyebrow?: string;
    closeDisabled?: boolean;
    scrollable?: boolean;
    backLabel?: string;
    // Prospect file: full screen, red heading, call controls beside the name.
    full?: boolean;
  }>(),
  { eyebrow: 'MON ESPACE', scrollable: true },
);
const emit = defineEmits<{ requestClose: [] }>();
const dialog = ref<HTMLDialogElement | null>(null),
  headingId = useId();
let releasePageScrollLock: (() => void) | null = null;
function requestClose() {
  if (!props.closeDisabled) emit('requestClose');
}
watch(
  () => props.open,
  async (open) => {
    await nextTick();
    if (open && props.open && !dialog.value?.open) {
      dialog.value?.showModal();
      // The browser focuses the first free field, which may sit far down a full-screen file.
      if (props.full && dialog.value) dialog.value.scrollTop = 0;
      if (dialog.value?.open) releasePageScrollLock = acquirePageScrollLock();
    } else if (!props.open && dialog.value?.open) {
      dialog.value.close();
      releasePageScrollLock?.();
      releasePageScrollLock = null;
    }
  },
  { immediate: true, flush: 'post' },
);
onBeforeUnmount(() => {
  dialog.value?.close();
  releasePageScrollLock?.();
  releasePageScrollLock = null;
});
</script>
<template>
  <dialog
    ref="dialog"
    class="side-panel"
    :class="{ 'panel-with-back': backLabel, 'panel-full': full }"
    :aria-labelledby="headingId"
    @cancel.prevent="requestClose"
  >
    <header class="side-panel-heading" :class="{ 'panel-heading-compact': backLabel }">
      <button
        v-if="backLabel"
        type="button"
        class="panel-close"
        :disabled="closeDisabled"
        :aria-label="backLabel"
        :title="backLabel"
        @click="requestClose"
      >
        <ArrowLeft :size="21" aria-hidden="true" />
      </button>
      <div v-else class="panel-heading-icon"><PanelRight :size="21" /></div>
      <div class="panel-heading-text">
        <span>{{ eyebrow }}</span>
        <h2 :id="headingId">{{ title }}</h2>
        <p v-if="subtitle">{{ subtitle }}</p>
      </div>
      <template v-if="full"
        ><span class="panel-cordon" aria-hidden="true"></span>
        <div id="fiche-appel" class="panel-call"><slot name="actions" /></div
      ></template>
      <button
        v-if="!backLabel"
        type="button"
        class="panel-close"
        :disabled="closeDisabled"
        aria-label="Fermer le panneau"
        title="Fermer"
        @click="requestClose"
      >
        <X :size="21" />
      </button>
    </header>
    <div class="side-panel-body" :class="{ 'panel-body-scroll': scrollable }"><slot /></div>
    <footer v-if="$slots.footer" class="side-panel-footer"><slot name="footer" /></footer>
  </dialog>
</template>
<style scoped>
.side-panel {
  position: fixed;
  inset: 0 0 0 auto;
  margin: 0;
  padding: 0;
  border: 0;
  border-left: 1px solid var(--trait);
  width: min(660px, 100vw);
  max-width: 100vw;
  height: 100dvh;
  max-height: 100dvh;
  background: var(--fond);
  color: var(--encre);
  box-shadow: -18px 0 70px #142a492b;
  overflow: hidden;
  overscroll-behavior: contain;
}
.side-panel[open] {
  display: flex;
  flex-direction: column;
  animation: panel-enter 0.22s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.side-panel::backdrop {
  background: #162d4938;
  animation: panel-shade 0.18s ease-out;
}
.side-panel.panel-with-back {
  width: min(720px, 100vw);
}
.side-panel-heading {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-shrink: 0;
  padding: 24px;
  background: var(--rose-pale);
  border-bottom: 1px solid var(--trait);
}
.panel-heading-icon {
  width: 43px;
  height: 43px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border: 1px solid var(--trait);
  background: #fff;
  color: var(--encre);
  border-radius: 13px;
}
.side-panel-heading.panel-heading-compact {
  padding-block: 12px;
}
.panel-heading-text {
  flex: 1;
  min-width: 0;
}
.panel-heading-text > span {
  display: block;
  font-size: 9px;
  letter-spacing: 1.6px;
  font-weight: 700;
  color: var(--encre-claire);
}
.side-panel .panel-heading-text h2 {
  margin: 7px 0 0;
  color: var(--encre);
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.5px;
  overflow-wrap: anywhere;
  line-height: 1.3;
}
.panel-heading-text p {
  margin: 6px 0 0;
  font-size: 12px;
  color: var(--encre-claire);
}
.panel-close {
  display: grid;
  place-items: center;
  width: 35px;
  height: 35px;
  flex-shrink: 0;
  background: #ffffffa8;
  border: 1px solid var(--trait);
  border-radius: 10px;
  color: var(--encre-claire);
  cursor: pointer;
}
.panel-close:hover {
  background: white;
  color: var(--encre);
}
.panel-close:disabled {
  opacity: 0.45;
  cursor: wait;
}
.panel-close:focus-visible {
  outline: 3px solid var(--trait);
  outline-offset: 2px;
}
.side-panel-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
.side-panel-footer {
  flex-shrink: 0;
  background: white;
  border-top: 1px solid var(--trait);
  padding: 18px 24px;
}
.side-panel-body.panel-body-scroll {
  display: block;
  overflow-y: auto;
  overscroll-behavior-y: contain;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-y;
  padding: 24px;
}
@keyframes panel-enter {
  from {
    transform: translateX(45px);
    opacity: 0.4;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
@keyframes panel-shade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@media (max-width: 600px) {
  .side-panel-heading {
    padding: 20px 17px;
    gap: 11px;
  }
  .side-panel .panel-heading-text h2 {
    font-size: 18px;
  }
  .panel-heading-icon {
    width: 37px;
    height: 37px;
  }
  .side-panel-footer {
    padding: 16px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .side-panel[open],
  .side-panel::backdrop {
    animation: none;
  }
}
</style>
