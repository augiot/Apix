<script setup lang="ts">
import { ref } from 'vue'
import { useChatStore } from '@/stores/chat'
import Tag from '@/components/common/Tag.vue'
import Button from '@/components/common/Button.vue'

const emit = defineEmits<{ (e: 'new-chat'): void }>()
const chat = useChatStore()
const search = ref('')

const filtered = (kw: string) => kw
  ? chat.sessions.filter(s => s.title.toLowerCase().includes(kw.toLowerCase()))
  : chat.sessions

const pinned = () => filtered(search.value).filter(s => s.pinned)
const others  = () => filtered(search.value).filter(s => !s.pinned)

function timeAgo(ts: number) {
  const diff = Date.now() - ts
  if (diff < 60_000) return '刚刚'
  if (diff < 3_600_000) return Math.floor(diff/60_000) + ' 分钟前'
  if (diff < 86_400_000) return Math.floor(diff/3_600_000) + ' 小时前'
  if (diff < 7 * 86_400_000) return Math.floor(diff/86_400_000) + ' 天前'
  return new Date(ts).toLocaleDateString()
}

function active(id: string) {
  return chat.currentSessionId === id ? 'active' : ''
}
</script>

<template>
  <div class="sess">
    <div class="sess__head">
      <Button block variant="gradient" @click="emit('new-chat')">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
        新建对话
      </Button>
      <div class="sess__search">
        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
        <input v-model="search" placeholder="搜索会话…" />
      </div>
    </div>

    <div class="sess__workspaces">
      <div class="sess__ws-tag">default</div>
      <div class="sess__ws-tag">bi</div>
      <div class="sess__ws-tag">fe</div>
      <div class="sess__ws-tag sess__ws-tag--more">+</div>
    </div>

    <div class="sess__list">
      <div v-if="pinned().length" class="sess__group">
        <div class="sess__group-title">📌 置顶</div>
        <button
          v-for="s in pinned()" :key="s.id"
          class="sess__item" :class="active(s.id)"
          @click="chat.setSession(s.id)"
        >
          <div class="sess__title">{{ s.title }}</div>
          <div class="sess__meta">{{ timeAgo(s.updatedAt) }}</div>
        </button>
      </div>
      <div class="sess__group">
        <div class="sess__group-title">最近</div>
        <button
          v-for="s in others()" :key="s.id"
          class="sess__item" :class="active(s.id)"
          @click="chat.setSession(s.id)"
        >
          <div class="sess__title">{{ s.title }}</div>
          <div class="sess__meta">
            <Tag size="sm">{{ s.workspace }}</Tag>
            <span>·</span>
            <span>{{ timeAgo(s.updatedAt) }}</span>
          </div>
        </button>
      </div>
      <div v-if="!pinned().length && !others().length" class="sess__none">没有匹配的会话</div>
    </div>

    <div class="sess__foot">
      <div class="sess__hint">数据来自本地 mock，重启后保留</div>
    </div>
  </div>
</template>

<style scoped>
.sess {
  display: flex; flex-direction: column;
  height: 100%;
  background: var(--bg-elevated);
}
.sess__head { padding: 14px 14px 8px; display: flex; flex-direction: column; gap: 10px; }
.sess__search {
  display: flex; align-items: center; gap: 8px;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  padding: 6px 10px;
  color: var(--text-muted);
}
.sess__search input {
  flex: 1; background: transparent; border: none; outline: none;
  font-size: 12.5px; color: var(--text-primary);
}
.sess__workspaces {
  display: flex; gap: 6px; padding: 4px 14px 10px;
  border-bottom: 1px solid var(--border-subtle);
}
.sess__ws-tag {
  font-size: 11px;
  padding: 3px 8px;
  border-radius: 6px;
  background: var(--bg-overlay);
  color: var(--text-secondary);
  border: 1px solid var(--border-subtle);
  font-family: var(--font-mono);
}
.sess__ws-tag--more { color: var(--text-muted); }
.sess__list { flex: 1; overflow-y: auto; padding: 6px 8px 8px; }
.sess__group { margin-bottom: 12px; }
.sess__group-title {
  font-size: 10.5px; letter-spacing: 0.1em;
  text-transform: uppercase; color: var(--text-muted);
  padding: 8px 8px 4px;
}
.sess__item {
  display: flex; flex-direction: column; gap: 4px;
  width: 100%;
  text-align: left;
  padding: 9px 10px;
  border-radius: 8px;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all var(--t-fast);
  background: transparent;
  color: var(--text-secondary);
}
.sess__item:hover { background: var(--bg-hover); color: var(--text-primary); }
.sess__item.active {
  background: var(--accent-soft);
  border-color: rgba(79,138,255,0.25);
  color: var(--text-primary);
}
.sess__title {
  font-size: 13px; font-weight: 500;
  display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical;
  overflow: hidden;
}
.sess__meta {
  font-size: 10.5px; color: var(--text-muted);
  display: flex; align-items: center; gap: 5px;
}
.sess__none {
  padding: 24px 8px; text-align: center;
  color: var(--text-muted); font-size: 12px;
}
.sess__foot { padding: 10px 14px; border-top: 1px solid var(--border-subtle); }
.sess__hint { font-size: 10.5px; color: var(--text-muted); }
</style>
