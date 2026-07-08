<script setup lang="ts">
import { useGlobalStore } from '@/stores/global'
const global_ = useGlobalStore()
</script>

<template>
  <div class="toasts">
    <transition-group name="toast">
      <div
        v-for="t in global_.toasts"
        :key="t.id"
        class="toast"
        :class="`toast--${t.kind}`"
      >
        <span class="toast__icon" />
        <span>{{ t.text }}</span>
      </div>
    </transition-group>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  bottom: 24px;
  right: 24px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 1000;
  pointer-events: none;
}
.toast {
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 10px 14px 10px 12px;
  font-size: 13px;
  color: var(--text-primary);
  box-shadow: var(--shadow-md);
  display: flex; align-items: center; gap: 10px;
  min-width: 220px;
  max-width: 360px;
  pointer-events: auto;
}
.toast__icon {
  width: 8px; height: 8px; border-radius: 50%;
}
.toast--info .toast__icon    { background: var(--accent); }
.toast--success .toast__icon { background: var(--success); }
.toast--warning .toast__icon { background: var(--warning); }
.toast--error .toast__icon   { background: var(--danger); }
.toast-enter-active, .toast-leave-active { transition: all 220ms cubic-bezier(0.2,0.8,0.2,1); }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(8px); }
</style>
