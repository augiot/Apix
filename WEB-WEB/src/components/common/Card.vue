<script setup lang="ts">
withDefaults(defineProps<{
  title?: string
  subtitle?: string
  noPad?: boolean
}>(), { noPad: false })
</script>

<template>
  <section class="card" :class="{ 'card--padded': !noPad }">
    <header v-if="title || subtitle || $slots.header" class="card__head">
      <div>
        <h3 v-if="title" class="card__title">{{ title }}</h3>
        <p v-if="subtitle" class="card__sub">{{ subtitle }}</p>
      </div>
      <div v-if="$slots.header" class="card__head-aside"><slot name="header" /></div>
    </header>
    <div class="card__body"><slot /></div>
  </section>
</template>

<style scoped>
.card {
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  position: relative;
  background-image: var(--gradient-card);
  box-shadow: var(--shadow-sm);
  transition: border-color var(--t-fast), transform var(--t-fast);
}
.card:hover { border-color: var(--border-strong); }
.card--padded { padding: 18px 20px; }
.card__head {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 12px;
  gap: 10px;
}
.card__title {
  font-family: var(--font-display);
  font-size: 14.5px;
  font-weight: 600;
  color: var(--text-primary);
  letter-spacing: -0.005em;
}
.card__sub {
  margin-top: 2px;
  font-size: 12.5px;
  color: var(--text-secondary);
}
.card__head-aside { display: flex; gap: 8px; align-items: center; }
</style>
