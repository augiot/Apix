<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'accent' | 'gradient'
  size?: 'sm' | 'md'
}>(), { variant: 'default', size: 'sm' })
</script>

<template>
  <span class="tag" :class="[`tag--${variant}`, `tag--${size}`]">
    <slot />
  </span>
</template>

<style scoped>
.tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--font-body);
  font-weight: 500;
  border-radius: 6px;
  padding: 2px 7px;
  background: var(--bg-overlay);
  color: var(--text-secondary);
  font-size: 11px;
  line-height: 1.4;
  border: 1px solid var(--border-subtle);
  white-space: nowrap;
}
.tag--md { font-size: 12px; padding: 3px 9px; }
.tag--accent   { background: var(--accent-soft);  color: var(--accent);   border-color: rgba(79,138,255,0.25); }
.tag--success  { background: var(--success-soft); color: var(--success);  border-color: rgba(60,203,127,0.25); }
.tag--warning  { background: var(--warning-soft); color: var(--warning);  border-color: rgba(245,180,84,0.25); }
.tag--danger   { background: var(--danger-soft);  color: var(--danger);   border-color: rgba(242,107,107,0.25); }
.tag--gradient {
  background: var(--gradient-brand);
  color: #fff;
  border: none;
  font-weight: 600;
  letter-spacing: 0.04em;
}
</style>
