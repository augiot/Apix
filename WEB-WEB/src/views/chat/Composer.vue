<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useChatStore } from '@/stores/chat'
import { useGlobalStore } from '@/stores/global'
import Button from '@/components/common/Button.vue'

const chat = useChatStore()
const global_ = useGlobalStore()

const text = ref('')
const taRef = ref<HTMLTextAreaElement>()

function autoSize() {
  const el = taRef.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = Math.min(el.scrollHeight, 200) + 'px'
}

function submit() {
  const v = text.value
  if (!v.trim()) return
  chat.send(v)
  text.value = ''
  setTimeout(autoSize, 0)
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    submit()
  }
}

const tools = [
  { id: 'attach', icon: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 7v10M7 12h10' },
  { id: 'code',   icon: 'M16 18l6-6-6-6M8 6l-6 6 6 6' },
  { id: 'image',  icon: 'M3 3h18v18H3zM3 16l5-5 4 4 3-3 6 6' },
  { id: 'mic',    icon: 'M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v4' }
]

onMounted(() => {
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
})

const isStreaming = computed(() => !!chat.streaming)
</script>

<template>
  <div class="composer">
    <div class="composer__inner">
      <div class="composer__actions">
        <button v-for="t in tools" :key="t.id" class="composer__action" :title="t.id">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6">
            <path :d="t.icon" />
          </svg>
        </button>
        <div class="composer__hint">
          <kbd>Enter</kbd> 发送 · <kbd>Shift+Enter</kbd> 换行
        </div>
      </div>
      <textarea
        ref="taRef"
        v-model="text"
        class="composer__input"
        placeholder="向 Apix 提问 · 可用 / 唤起命令 · 可拖入文件"
        rows="1"
        @input="autoSize"
      />
      <div class="composer__bottom">
        <div class="composer__chips">
          <button class="chip">深度思考</button>
          <button class="chip">联网搜索</button>
          <button class="chip chip--active">使用工具</button>
          <button class="chip">引用知识库</button>
        </div>
        <div class="composer__send">
          <Button
            v-if="!isStreaming"
            variant="gradient"
            size="sm"
            :disabled="!text.trim()"
            @click="submit"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
            发送
          </Button>
          <Button v-else variant="secondary" size="sm" @click="chat.stop()">停止</Button>
        </div>
      </div>
    </div>
    <div class="composer__foot">
      Apix 可能会出错，请核实重要信息。· Token 用量
      <a @click="global_.toast('详细统计请前往团队管理页', 'info')">查看统计</a>
    </div>
  </div>
</template>

<style scoped>
.composer {
  padding: 0 20px 16px;
  background: linear-gradient(180deg, transparent, var(--bg-base) 30%);
}
.composer__inner {
  max-width: 820px;
  margin: 0 auto;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: 16px;
  padding: 10px 12px 8px;
  box-shadow: var(--shadow-md);
  transition: border-color var(--t-fast);
}
.composer__inner:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft), var(--shadow-md);
}
.composer__actions {
  display: flex; align-items: center; gap: 4px;
  margin-bottom: 6px;
}
.composer__action {
  width: 28px; height: 28px;
  border-radius: 7px;
  display: grid; place-items: center;
  color: var(--text-muted);
  transition: all var(--t-fast);
  cursor: pointer;
}
.composer__action:hover { background: var(--bg-hover); color: var(--text-primary); }
.composer__hint {
  margin-left: auto;
  font-size: 10.5px;
  color: var(--text-muted);
}
.composer__hint kbd {
  font-family: var(--font-mono);
  padding: 1px 4px;
  border-radius: 4px;
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  font-size: 9.5px;
}

.composer__input {
  width: 100%;
  background: transparent;
  border: none; outline: none;
  font-family: inherit; font-size: 14px;
  color: var(--text-primary);
  resize: none;
  line-height: 1.6;
  padding: 2px 4px;
  min-height: 24px;
  max-height: 200px;
}
.composer__input::placeholder { color: var(--text-muted); }

.composer__bottom {
  display: flex; align-items: center; justify-content: space-between;
  margin-top: 6px;
  gap: 12px;
}
.composer__chips { display: flex; flex-wrap: wrap; gap: 4px; }
.chip {
  font-size: 11.5px;
  padding: 3px 8px;
  border-radius: 6px;
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--t-fast);
}
.chip:hover { color: var(--text-primary); border-color: var(--border-strong); }
.chip--active {
  background: var(--accent-soft);
  color: var(--accent);
  border-color: rgba(79,138,255,0.25);
}

.composer__foot {
  max-width: 820px;
  margin: 8px auto 0;
  font-size: 11px;
  color: var(--text-muted);
  text-align: center;
}
.composer__foot a { color: var(--accent); margin-left: 4px; cursor: pointer; }
</style>
