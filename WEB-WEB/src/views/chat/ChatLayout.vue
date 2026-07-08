<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useChatStore } from '@/stores/chat'
import { useAuthStore } from '@/stores/auth'
import SessionList from './SessionList.vue'
import MessageStream from './MessageStream.vue'
import Composer from './Composer.vue'
import SettingsDrawer from './SettingsDrawer.vue'
import Button from '@/components/common/Button.vue'
import Tag from '@/components/common/Tag.vue'

const chat = useChatStore()
const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const drawerOpen = ref(false)

onMounted(() => {
  if (route.params.id) chat.setSession(route.params.id as string)
})

watch(() => route.params.id, (v) => {
  if (v) chat.setSession(v as string)
})

const session = computed(() => chat.currentSession)
const currentAgent = computed(() => chat.agents.find(a => a.id === session.value?.agent))
const currentModel = computed(() => chat.models.find(m => m.id === session.value?.model))

function newChat() {
  const id = chat.newSession()
  router.replace({ name: 'chat-one', params: { id } })
}

const prompts = [
  { icon: '📊', text: '帮我看下本月的销售数据，按品类出张图' },
  { icon: '🐛', text: '解释下 Rust 的生命周期，写个例子' },
  { icon: '⚛️', text: '写一个 React 组件，渲染可排序表格' },
  { icon: '📝', text: '把这段代码加上 TypeScript 类型' }
]

function sendQuick(p: string) {
  chat.send(p)
}
</script>

<template>
  <div class="chat" :class="{ 'chat--has-session': session }">
    <SessionList class="chat__sessions" @new-chat="newChat" />

    <section class="chat__main">
      <header v-if="session" class="chat__head">
        <div class="chat__head-left">
          <div class="chat__avatar" :class="`chat__avatar--${currentAgent?.id}`">
            {{ currentAgent?.name[0] || 'A' }}
          </div>
          <div>
            <div class="chat__head-name">
              {{ session.title }}
              <span class="chat__head-sep">·</span>
              <span class="chat__head-agent">{{ currentAgent?.name }}</span>
            </div>
            <div class="chat__head-meta">
              <span class="dot" />
              {{ currentModel?.provider }} · {{ currentModel?.name }}
            </div>
          </div>
        </div>
        <div class="chat__head-right">
          <Tag variant="accent" size="sm">工作区 · {{ session.workspace }}</Tag>
          <Button size="sm" variant="ghost" @click="drawerOpen = true">会话设置</Button>
        </div>
      </header>

      <div v-if="!session || chat.currentMessages.length === 0" class="chat__empty">
        <div class="chat__empty-art" aria-hidden="true">
          <div class="ring" />
          <div class="ring ring--2" />
          <div class="ring ring--3" />
          <div class="core">
            <svg viewBox="0 0 32 32" width="36" height="36">
              <defs>
                <linearGradient id="grad" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0" stop-color="#4F8AFF"/>
                  <stop offset="0.5" stop-color="#8A5CF7"/>
                  <stop offset="1" stop-color="#FF6FB3"/>
                </linearGradient>
              </defs>
              <rect x="2" y="2" width="28" height="28" rx="7" fill="url(#grad)"/>
              <path d="M9 10h7a4 4 0 0 1 0 8h-3v4H9V10zm4 5h3a1 1 0 0 0 0-2h-3v2z" fill="#fff"/>
            </svg>
          </div>
        </div>
        <h2>你好，{{ auth.user?.name }}</h2>
        <p>选择下面的能力卡片开始，或直接输入你的问题。</p>
        <div class="chat__empty-grid stagger">
          <button
            v-for="(p, i) in prompts" :key="i"
            class="chat__empty-card" @click="sendQuick(p.text)"
          >
            <span class="chat__empty-icon">{{ p.icon }}</span>
            <span class="chat__empty-text">{{ p.text }}</span>
          </button>
        </div>
      </div>

      <MessageStream v-else class="chat__stream" />

      <Composer class="chat__composer" />
    </section>

    <SettingsDrawer v-if="session" v-model:open="drawerOpen" />
  </div>
</template>

<style scoped>
.chat {
  display: grid;
  grid-template-columns: 280px 1fr;
  height: 100%;
  background: var(--bg-base);
}
.chat__sessions {
  border-right: 1px solid var(--border-subtle);
  background: var(--bg-elevated);
  display: flex; flex-direction: column;
  overflow: hidden;
}
.chat__main {
  display: flex; flex-direction: column;
  min-width: 0;
  position: relative;
  background:
    radial-gradient(circle at 50% -10%, rgba(79,138,255,0.06), transparent 60%),
    var(--bg-base);
}
.chat__head {
  height: 56px;
  border-bottom: 1px solid var(--border-subtle);
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 20px;
  flex-shrink: 0;
  background: var(--bg-elevated);
}
.chat__head-left { display: flex; align-items: center; gap: 12px; }
.chat__avatar {
  width: 34px; height: 34px;
  border-radius: 10px;
  display: grid; place-items: center;
  color: #fff;
  font-family: var(--font-display);
  font-weight: 600;
  background: var(--gradient-brand);
}
.chat__avatar--data   { background: linear-gradient(135deg, #3CCB7F, #5BD894); }
.chat__avatar--coder  { background: linear-gradient(135deg, #4F8AFF, #6BA0FF); }
.chat__avatar--search { background: linear-gradient(135deg, #F5B454, #F8C977); color: #0A0B0F; }
.chat__head-name {
  font-family: var(--font-display);
  font-size: 14px;
  color: var(--text-primary);
  font-weight: 600;
  display: flex; align-items: center; gap: 6px;
}
.chat__head-sep { color: var(--text-muted); font-weight: 400; }
.chat__head-agent { color: var(--accent); font-weight: 500; }
.chat__head-meta {
  display: flex; align-items: center; gap: 6px;
  font-size: 11.5px; color: var(--text-muted);
  margin-top: 1px;
}
.chat__head-meta .dot {
  width: 6px; height: 6px; border-radius: 50%;
  background: var(--success);
}
.chat__head-right { display: flex; align-items: center; gap: 8px; }

.chat__stream {
  flex: 1;
  overflow-y: auto;
  padding: 24px 0 8px;
}
.chat__composer { flex-shrink: 0; }

.chat__empty {
  flex: 1;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  text-align: center;
  padding: 40px 24px;
}
.chat__empty-art {
  position: relative;
  width: 120px; height: 120px;
  display: grid; place-items: center;
  margin-bottom: 22px;
}
.ring {
  position: absolute; inset: 0;
  border-radius: 50%;
  border: 1px solid var(--border-subtle);
  animation: rotate 14s linear infinite;
}
.ring--2 { inset: 14px; animation-direction: reverse; animation-duration: 10s; border-color: rgba(79,138,255,0.3); }
.ring--3 { inset: 28px; animation-duration: 7s; border-color: rgba(138,92,247,0.3); }
@keyframes rotate { to { transform: rotate(360deg); } }
.core {
  width: 56px; height: 56px;
  border-radius: 14px;
  display: grid; place-items: center;
  background: var(--bg-elevated);
  box-shadow: var(--shadow-glow);
}
.chat__empty h2 {
  font-family: var(--font-display);
  font-size: 22px;
  letter-spacing: -0.02em;
  margin-bottom: 6px;
}
.chat__empty p { color: var(--text-secondary); font-size: 13.5px; margin-bottom: 22px; }
.chat__empty-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  max-width: 540px;
  width: 100%;
}
.chat__empty-card {
  display: flex; align-items: center; gap: 10px;
  padding: 12px 14px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  text-align: left;
  font-size: 13px;
  color: var(--text-primary);
  cursor: pointer;
  transition: all var(--t-fast);
}
.chat__empty-card:hover {
  border-color: var(--accent);
  background: var(--accent-soft);
  transform: translateY(-1px);
}
.chat__empty-icon { font-size: 18px; }
.chat__empty-text { line-height: 1.4; }

@media (max-width: 900px) {
  .chat { grid-template-columns: 1fr; }
  .chat__sessions { display: none; }
}
</style>
