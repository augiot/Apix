<script setup lang="ts">
import { ref, watch, nextTick, onMounted } from 'vue'
import { useChatStore } from '@/stores/chat'
import MessageBubble from './MessageBubble.vue'

const chat = useChatStore()
const scroller = ref<HTMLElement>()

function scrollBottom(smooth = true) {
  if (!scroller.value) return
  scroller.value.scrollTo({
    top: scroller.value.scrollHeight,
    behavior: smooth ? 'smooth' : 'auto'
  })
}

onMounted(() => scrollBottom(false))
watch(() => chat.currentMessages.length, () => nextTick(() => scrollBottom(false)))
watch(() => chat.currentSessionId, () => nextTick(() => scrollBottom(false)))
</script>

<template>
  <div ref="scroller" class="stream">
    <div class="stream__inner">
      <div class="stream__day-divider">
        <span>今天</span>
      </div>
      <MessageBubble
        v-for="m in chat.currentMessages"
        :key="m.id"
        :message="m"
      />
    </div>
  </div>
</template>

<style scoped>
.stream {
  flex: 1;
  overflow-y: auto;
  padding: 12px 0 8px;
}
.stream__inner {
  max-width: 820px;
  margin: 0 auto;
  padding: 0 24px;
}
.stream__day-divider {
  display: flex; align-items: center; gap: 12px;
  font-size: 11px;
  color: var(--text-muted);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  margin: 8px 0 20px;
}
.stream__day-divider::before,
.stream__day-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border-subtle);
}
</style>
