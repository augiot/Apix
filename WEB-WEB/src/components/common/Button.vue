<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'gradient'
  size?: 'sm' | 'md' | 'lg'
  block?: boolean
  loading?: boolean
  disabled?: boolean
  type?: 'button' | 'submit'
}>(), {
  variant: 'primary',
  size: 'md',
  type: 'button'
})
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    class="btn"
    :class="[`btn--${variant}`, `btn--${size}`, { 'btn--block': block, 'btn--loading': loading }]"
  >
    <span v-if="loading" class="btn__spinner" />
    <span class="btn__content"><slot /></span>
  </button>
</template>

<style scoped>
.btn {
  display: inline-flex; align-items: center; justify-content: center;
  gap: 6px;
  border-radius: 10px;
  font-family: var(--font-body);
  font-weight: 600;
  letter-spacing: 0.005em;
  cursor: pointer;
  transition: transform var(--t-fast), background var(--t-fast), box-shadow var(--t-fast), color var(--t-fast), border-color var(--t-fast);
  position: relative;
  user-select: none;
  white-space: nowrap;
}
.btn:active { transform: translateY(0.5px); }
.btn:disabled { opacity: 0.55; cursor: not-allowed; }
.btn--block { width: 100%; }
.btn--sm { padding: 5px 10px; font-size: 12px; border-radius: 8px; }
.btn--md { padding: 8px 14px; font-size: 13px; }
.btn--lg { padding: 11px 20px; font-size: 14px; border-radius: 12px; }

.btn--primary {
  background: var(--accent);
  color: #fff;
  box-shadow: 0 0 0 1px rgba(79,138,255,0.4), 0 4px 16px rgba(79,138,255,0.25);
}
.btn--primary:hover:not(:disabled) { background: var(--accent-hover); }

.btn--gradient {
  background: var(--gradient-brand);
  color: #fff;
  box-shadow: 0 4px 20px rgba(138,92,247,0.35);
}
.btn--gradient:hover:not(:disabled) { filter: brightness(1.08); }

.btn--secondary {
  background: var(--bg-overlay);
  color: var(--text-primary);
  box-shadow: inset 0 0 0 1px var(--border-subtle);
}
.btn--secondary:hover:not(:disabled) {
  background: var(--bg-hover);
  box-shadow: inset 0 0 0 1px var(--border-strong);
}

.btn--ghost { background: transparent; color: var(--text-secondary); }
.btn--ghost:hover:not(:disabled) { background: var(--bg-hover); color: var(--text-primary); }

.btn--danger {
  background: var(--danger-soft);
  color: var(--danger);
  box-shadow: inset 0 0 0 1px rgba(242,107,107,0.25);
}
.btn--danger:hover:not(:disabled) { background: var(--danger); color: #fff; }

.btn__spinner {
  width: 12px; height: 12px;
  border-radius: 50%;
  border: 2px solid currentColor;
  border-top-color: transparent;
  animation: spin 0.7s linear infinite;
}
.btn__content { display: inline-flex; align-items: center; gap: 6px; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
