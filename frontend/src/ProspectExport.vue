<script setup lang="ts">
// Downloads the visible prospects (current filters, all pages) as CSV, Excel or PDF.
import { ref } from 'vue';
import { Download } from 'lucide-vue-next';
const props = defineProps<{
  request: (path: string, body?: any, method?: string) => Promise<any>;
  path: string;
  filters?: Record<string, string>;
  label?: string;
  filename?: string;
  blocked?: boolean;
}>();
const emit = defineEmits<{ busy: [value: boolean] }>();
const busy = ref(''),
  error = ref('');
async function download(file: 'csv' | 'xlsx' | 'pdf') {
  if (busy.value || props.blocked) return;
  const filename = props.filename || 'prospects';
  busy.value = file;
  emit('busy', true);
  error.value = '';
  try {
    const query = new URLSearchParams({ file });
    for (const [key, value] of Object.entries(props.filters || {}))
      if (value) query.set(key, value);
    const blob = await props.request(`${props.path}?${query}`);
    const url = URL.createObjectURL(blob);
    try {
      const link = document.createElement('a');
      link.href = url;
      link.download = `${filename}.${file}`;
      link.click();
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch (e: any) {
    error.value = e.message;
  } finally {
    busy.value = '';
    emit('busy', false);
  }
}
</script>

<template>
  <div class="prospect-export" role="group" :aria-label="label || 'Exporter les prospects'">
    <span class="prospect-export-label"><Download :size="15" />{{ label || 'Exporter' }}</span
    ><button
      type="button"
      class="secondary"
      :disabled="!!busy || !!blocked"
      title="Fichier CSV (séparateur point-virgule)"
      @click="download('csv')"
    >
      {{ busy === 'csv' ? 'Export…' : 'CSV' }}</button
    ><button
      type="button"
      class="secondary"
      :disabled="!!busy || !!blocked"
      title="Classeur Excel (.xlsx)"
      @click="download('xlsx')"
    >
      {{ busy === 'xlsx' ? 'Export…' : 'Excel' }}
    </button>
    <button
      type="button"
      class="secondary"
      :disabled="!!busy || !!blocked"
      title="Document PDF (500 lignes maximum)"
      @click="download('pdf')"
    >
      {{ busy === 'pdf' ? 'Export…' : 'PDF' }}
    </button>
    <p v-if="error" role="alert" class="prospect-export-error">{{ error }}</p>
  </div>
</template>

<style scoped>
.prospect-export {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.prospect-export-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: var(--encre-claire);
}
.prospect-export button {
  min-height: 36px;
  padding: 0 12px;
}
.prospect-export-error {
  flex-basis: 100%;
  margin: 0;
  color: #b42318;
  font-size: 13px;
}
</style>
