<script setup lang="ts">
defineProps<{
  title?: string
  description?: string
  icon?: string
}>()
</script>

<template>
  <div class="empty">
    <div class="empty__icon" v-html="icon || `<svg viewBox='0 0 24 24' width='28' height='28' fill='none' stroke='currentColor' stroke-width='1.4'><path d='M3 6h18M3 12h18M3 18h12'/></svg>`" />
    <div class="empty__title">{{ title || '空空如也' }}</div>
    <div v-if="description" class="empty__desc">{{ description }}</div>
    <div v-if="$slots.default" class="empty__action"><slot /></div>
  </div>
</template>

<style scoped>
.empty {
  padding: 40px 20px;
  display: flex; flex-direction: column;
  align-items: center; gap: 10px;
  color: var(--text-muted);
  text-align: center;
}
.empty__icon {
  width: 56px; height: 56px;
  border-radius: 14px;
  background: var(--bg-overlay);
  display: grid; place-items: center;
  color: var(--text-secondary);
  border: 1px dashed var(--border-strong);
  margin-bottom: 4px;
}
.empty__title {
  font-family: var(--font-display);
  font-size: 14px;
  color: var(--text-primary);
  font-weight: 600;
}
.empty__desc { font-size: 12.5px; max-width: 320px; }
.empty__action { margin-top: 8px; }
</style>
