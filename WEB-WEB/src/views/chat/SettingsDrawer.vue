<script setup lang="ts">
import { ref, computed } from 'vue'
import { useChatStore } from '@/stores/chat'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ (e: 'update:open', v: boolean): void }>()

const chat = useChatStore()
const tab = ref<'model' | 'agent' | 'workspace' | 'system'>('model')

const session = computed(() => chat.currentSession)
const agent = computed(() => chat.agents.find(a => a.id === session.value?.agent))
const model = computed(() => chat.models.find(m => m.id === session.value?.model))

function setAgent(id: string) {
  if (session.value) session.value.agent = id
}
function setModel(id: string) {
  if (session.value) session.value.model = id
}
function close() { emit('update:open', false) }

const sys = {
  temperature: 0.7,
  maxTokens: 4096,
  stream: true,
  topP: 0.95
}
</script>

<template>
  <transition name="drawer">
    <div v-if="props.open" class="drawer-mask" @click.self="close">
      <aside class="drawer">
        <header class="drawer__head">
          <h3>会话设置</h3>
          <button class="drawer__close" @click="close">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M6 18L18 6"/></svg>
          </button>
        </header>

        <nav class="drawer__tabs">
          <button
            v-for="t in [
              { id: 'model', label: '模型' },
              { id: 'agent', label: '智能体' },
              { id: 'workspace', label: '工作区' },
              { id: 'system', label: '系统' }
            ]" :key="t.id"
            class="drawer__tab" :class="{ 'drawer__tab--active': tab === t.id }"
            @click="tab = t.id as any"
          >{{ t.label }}</button>
        </nav>

        <div class="drawer__body">
          <!-- Model -->
          <div v-if="tab === 'model'" class="drawer__section">
            <p class="drawer__hint">不同模型在推理、写作、代码任务上各有擅长。</p>
            <div class="model-grid">
              <button
                v-for="m in chat.models" :key="m.id"
                class="model-card" :class="{ 'model-card--active': m.id === session?.model }"
                @click="setModel(m.id)"
              >
                <div class="model-card__head">
                  <span class="model-card__name">{{ m.name }}</span>
                  <span class="model-card__check" v-if="m.id === session?.model">✓</span>
                </div>
                <div class="model-card__provider">{{ m.provider }}</div>
                <div class="model-card__meta">
                  <span class="dot" />
                  已就绪
                </div>
              </button>
            </div>
          </div>

          <!-- Agent -->
          <div v-if="tab === 'agent'" class="drawer__section">
            <p class="drawer__hint">智能体决定 Agent 在本会话的角色与可用工具集。</p>
            <div class="agent-list">
              <button
                v-for="a in chat.agents" :key="a.id"
                class="agent-card" :class="{ 'agent-card--active': a.id === session?.agent }"
                @click="setAgent(a.id)"
              >
                <div class="agent-card__avatar">{{ a.name[0] }}</div>
                <div class="agent-card__body">
                  <div class="agent-card__name">{{ a.name }}</div>
                  <div class="agent-card__desc">{{ a.desc }}</div>
                </div>
                <span class="agent-card__check" v-if="a.id === session?.agent">✓</span>
              </button>
            </div>
          </div>

          <!-- Workspace -->
          <div v-if="tab === 'workspace'" class="drawer__section">
            <p class="drawer__hint">不同工作区拥有独立的文件与记忆。</p>
            <div class="ws-list">
              <div class="ws-item" :class="{ 'ws-item--active': session?.workspace === 'default' }">
                <div>
                  <div class="ws-item__name">default</div>
                  <div class="ws-item__hint">个人默认工作区</div>
                </div>
                <span class="ws-item__badge">活跃</span>
              </div>
              <div class="ws-item">
                <div>
                  <div class="ws-item__name">bi</div>
                  <div class="ws-item__hint">业务分析专用</div>
                </div>
                <button class="ws-item__btn">切换</button>
              </div>
              <div class="ws-item">
                <div>
                  <div class="ws-item__name">fe</div>
                  <div class="ws-item__hint">前端开发协作</div>
                </div>
                <button class="ws-item__btn">切换</button>
              </div>
              <button class="ws-item ws-item--add">+ 新建工作区</button>
            </div>
          </div>

          <!-- System -->
          <div v-if="tab === 'system'" class="drawer__section">
            <p class="drawer__hint">推理参数：影响生成的多样性与稳定性。</p>
            <div class="sys-row">
              <div class="sys-row__head">
                <span>Temperature</span><span class="mono">{{ sys.temperature }}</span>
              </div>
              <input type="range" min="0" max="2" step="0.05" v-model.number="sys.temperature" />
            </div>
            <div class="sys-row">
              <div class="sys-row__head">
                <span>Top P</span><span class="mono">{{ sys.topP }}</span>
              </div>
              <input type="range" min="0" max="1" step="0.05" v-model.number="sys.topP" />
            </div>
            <div class="sys-row">
              <div class="sys-row__head">
                <span>Max Tokens</span><span class="mono">{{ sys.maxTokens }}</span>
              </div>
              <input type="range" min="256" max="32768" step="256" v-model.number="sys.maxTokens" />
            </div>
            <div class="sys-toggle">
              <span>流式输出</span>
              <label class="switch"><input type="checkbox" v-model="sys.stream" /><span /></label>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </transition>
</template>

<style scoped>
.drawer-mask {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.4);
  z-index: 100;
  display: flex; justify-content: flex-end;
  backdrop-filter: blur(2px);
}
.drawer {
  width: 360px;
  max-width: 90%;
  background: var(--bg-elevated);
  border-left: 1px solid var(--border-subtle);
  display: flex; flex-direction: column;
  box-shadow: -8px 0 32px rgba(0,0,0,0.4);
}
.drawer__head {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 18px;
  border-bottom: 1px solid var(--border-subtle);
}
.drawer__head h3 {
  font-family: var(--font-display);
  font-size: 14px;
  font-weight: 600;
}
.drawer__close {
  width: 28px; height: 28px;
  border-radius: 6px;
  color: var(--text-muted);
  display: grid; place-items: center;
  cursor: pointer;
}
.drawer__close:hover { background: var(--bg-hover); color: var(--text-primary); }

.drawer__tabs {
  display: flex;
  border-bottom: 1px solid var(--border-subtle);
  padding: 0 8px;
}
.drawer__tab {
  padding: 10px 12px;
  font-size: 12.5px;
  color: var(--text-muted);
  border-bottom: 2px solid transparent;
  cursor: pointer;
  transition: all var(--t-fast);
}
.drawer__tab:hover { color: var(--text-secondary); }
.drawer__tab--active {
  color: var(--text-primary);
  border-bottom-color: var(--accent);
}

.drawer__body { flex: 1; overflow-y: auto; padding: 18px; }
.drawer__section { display: flex; flex-direction: column; gap: 10px; }
.drawer__hint { font-size: 12px; color: var(--text-muted); }

.model-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 8px;
}
.model-card {
  text-align: left;
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 10px 12px;
  cursor: pointer;
  transition: all var(--t-fast);
}
.model-card:hover { border-color: var(--border-strong); }
.model-card--active {
  background: var(--accent-soft);
  border-color: var(--accent);
}
.model-card__head {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 4px;
}
.model-card__name { font-size: 13px; font-weight: 600; color: var(--text-primary); }
.model-card__check { color: var(--accent); font-size: 12px; }
.model-card__provider { font-size: 11px; color: var(--text-muted); margin-bottom: 6px; }
.model-card__meta { font-size: 10.5px; color: var(--success); display: flex; align-items: center; gap: 5px; }
.model-card__meta .dot { width: 5px; height: 5px; border-radius: 50%; background: currentColor; }

.agent-list { display: flex; flex-direction: column; gap: 6px; }
.agent-card {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 12px;
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  text-align: left;
  cursor: pointer;
  transition: all var(--t-fast);
}
.agent-card:hover { border-color: var(--border-strong); }
.agent-card--active { border-color: var(--accent); background: var(--accent-soft); }
.agent-card__avatar {
  width: 32px; height: 32px;
  border-radius: 8px;
  background: var(--gradient-brand);
  color: #fff;
  display: grid; place-items: center;
  font-weight: 600;
  font-family: var(--font-display);
}
.agent-card__body { flex: 1; }
.agent-card__name { font-size: 13px; font-weight: 600; color: var(--text-primary); }
.agent-card__desc { font-size: 11.5px; color: var(--text-muted); }
.agent-card__check { color: var(--accent); }

.ws-list { display: flex; flex-direction: column; gap: 6px; }
.ws-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 12px;
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
}
.ws-item--active { border-color: var(--accent); background: var(--accent-soft); }
.ws-item__name { font-size: 13px; color: var(--text-primary); font-weight: 500; }
.ws-item__hint { font-size: 11.5px; color: var(--text-muted); }
.ws-item__badge {
  font-size: 10.5px; padding: 2px 7px; border-radius: 999px;
  background: var(--success-soft); color: var(--success);
}
.ws-item__btn {
  font-size: 11.5px; padding: 3px 8px; border-radius: 6px;
  background: var(--bg-base); color: var(--text-secondary);
  border: 1px solid var(--border-subtle);
  cursor: pointer;
}
.ws-item--add {
  text-align: center;
  justify-content: center;
  color: var(--text-muted);
  font-size: 12.5px;
  border-style: dashed;
  cursor: pointer;
}

.sys-row { display: flex; flex-direction: column; gap: 6px; }
.sys-row__head { display: flex; justify-content: space-between; font-size: 12px; color: var(--text-secondary); }
.mono { font-family: var(--font-mono); }
.sys-row input[type=range] {
  width: 100%;
  accent-color: var(--accent);
}
.sys-toggle {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 12px;
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  font-size: 12.5px;
}
.switch { position: relative; width: 36px; height: 20px; }
.switch input { opacity: 0; width: 0; height: 0; }
.switch span {
  position: absolute; inset: 0;
  background: var(--bg-base);
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  transition: background var(--t-fast);
}
.switch span::before {
  content: '';
  position: absolute; left: 2px; top: 1px;
  width: 14px; height: 14px;
  background: var(--text-primary);
  border-radius: 50%;
  transition: transform var(--t-fast);
}
.switch input:checked + span { background: var(--accent); border-color: var(--accent); }
.switch input:checked + span::before { transform: translateX(16px); background: #fff; }

.drawer-enter-active, .drawer-leave-active { transition: opacity 200ms ease; }
.drawer-enter-active .drawer, .drawer-leave-active .drawer { transition: transform 200ms cubic-bezier(0.2,0.8,0.2,1); }
.drawer-enter-from, .drawer-leave-to { opacity: 0; }
.drawer-enter-from .drawer, .drawer-leave-to .drawer { transform: translateX(20px); }
</style>
