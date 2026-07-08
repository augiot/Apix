<script setup lang="ts">
withDefaults(defineProps<{
  modelValue?: string
  type?: string
  placeholder?: string
  prefix?: string
  size?: 'sm' | 'md'
  block?: boolean
  monospace?: boolean
}>(), { type: 'text', size: 'md' })

defineEmits<{ (e: 'update:modelValue', v: string): void }>()
</script>

<template>
  <label class="input" :class="[`input--${size}`, { 'input--block': block, 'input--mono': monospace }]">
    <span v-if="prefix" class="input__prefix">{{ prefix }}</span>
    <input
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
  </label>
</template>

<style scoped>
.input {
  display: inline-flex; align-items: center;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  padding: 0 10px;
  transition: border-color var(--t-fast), background var(--t-fast);
  gap: 6px;
  min-height: 32px;
}
.input--block { display: flex; width: 100%; }
.input--sm { min-height: 28px; padding: 0 8px; }
.input--mono { font-family: var(--font-mono); }
.input:focus-within {
  border-color: var(--accent);
  background: var(--bg-base);
  box-shadow: 0 0 0 3px var(--accent-soft);
}
.input__prefix {
  font-size: 12px; color: var(--text-muted);
  font-family: var(--font-mono);
}
.input input {
  flex: 1; min-width: 0;
  background: transparent;
  border: none; outline: none;
  font-size: 13px;
  color: var(--text-primary);
  font-family: inherit;
}
.input--mono input { font-family: var(--font-mono); }
.input input::placeholder { color: var(--text-muted); }
</style>
