<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ChatMessage } from '@/stores/chat'
import { useChatStore } from '@/stores/chat'
import CodeBlock from '@/components/common/CodeBlock.vue'
import Tag from '@/components/common/Tag.vue'
import MarkdownIt from 'markdown-it'

const props = defineProps<{ message: ChatMessage }>()
const chat = useChatStore()

const md = new MarkdownIt({ html: false, linkify: true, breaks: true })
const rendered = computed(() => md.render(props.message.content || ''))

const editing = ref(false)
const draft = ref(props.message.content)

function startEdit() {
  draft.value = props.message.content
  editing.value = true
}
function saveEdit() {
  chat.editUserMessage(props.message.id, draft.value)
  editing.value = false
  chat.send('') // do nothing; we will just trigger rerun via regenerate
  // Better: trigger a fresh reply
  chat.send(draft.value)
}
function cancelEdit() { editing.value = false }

function regenerate() {
  chat.regenerateFrom(props.message.id)
  // re-send prior user message
  const s = chat.currentSession
  if (!s) return
  const idx = s.messageIds.indexOf(props.message.id)
  if (idx < 0) return
  // find last user before this point
  for (let i = idx - 1; i >= 0; i--) {
    const m = chat.messages[s.messageIds[i]]
    if (m?.role === 'user') {
      chat.send(m.content)
      return
    }
  }
}

function copy() {
  navigator.clipboard.writeText(props.message.content)
}

function fmtTime(ts: number) {
  return new Date(ts).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}
</script>

<template>
  <article
    class="msg"
    :class="[`msg--${message.role}`, { 'msg--editing': editing }]"
  >
    <div class="msg__avatar">
      <template v-if="message.role === 'user'">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M7 19a5 5 0 0 1 10 0"/></svg>
      </template>
      <template v-else>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 2L3 7l9 5 9-5-9-5zM3 12l9 5 9-5M3 17l9 5 9-5"/></svg>
      </template>
    </div>

    <div class="msg__body">
      <header class="msg__head">
        <span class="msg__name">{{ message.role === 'user' ? 'You' : 'Apix' }}</span>
        <span class="msg__time">{{ fmtTime(message.createdAt) }}</span>
        <span v-if="message.type === 'plan'" class="msg__tag">执行计划</span>
        <span v-else-if="message.type === 'tool_call'" class="msg__tag msg__tag--tool">工具调用</span>
      </header>

      <!-- Plan -->
      <div v-if="message.type === 'plan' && message.plan" class="plan">
        <div
          v-for="(p, i) in message.plan" :key="p.id"
          class="plan__item"
          :class="`plan__item--${p.status}`"
        >
          <span class="plan__num">{{ i + 1 }}</span>
          <span class="plan__content">{{ p.content }}</span>
          <Tag size="sm" :variant="p.agent === 'Data' ? 'success' : p.agent === 'Coder' ? 'accent' : 'warning'">
            {{ p.agent }}
          </Tag>
          <span class="plan__status">
            <span v-if="p.status === 'running'" class="dot dot--run" />
            <span v-else-if="p.status === 'done'" class="dot dot--ok" />
            <span v-else-if="p.status === 'failed'" class="dot dot--err" />
            <span v-else class="dot dot--idle" />
            <span class="plan__status-text">{{
              p.status === 'running' ? '执行中' :
              p.status === 'done' ? '完成' :
              p.status === 'failed' ? '失败' : '排队'
            }}</span>
          </span>
        </div>
      </div>

      <!-- Tool call -->
      <div v-else-if="message.type === 'tool_call' && message.toolCalls" class="tools">
        <div
          v-for="tc in message.toolCalls" :key="tc.id"
          class="tool"
          :class="`tool--${tc.status}`"
        >
          <div class="tool__head">
            <span class="tool__icon">
              <svg v-if="tc.status === 'running'" class="spin" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.2-8.5"/></svg>
              <svg v-else-if="tc.status === 'success'" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12l4 4 10-10"/></svg>
              <svg v-else viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M6 18L18 6"/></svg>
            </span>
            <span class="tool__name">{{ tc.name }}</span>
            <span class="tool__duration" v-if="tc.duration">{{ tc.duration }}ms</span>
          </div>
          <div class="tool__args">
            <code>{{ JSON.stringify(tc.args) }}</code>
          </div>
          <div v-if="tc.result" class="tool__result">
            <span class="tool__result-label">Result</span>
            <span class="tool__result-text">{{ tc.result }}</span>
          </div>
        </div>
      </div>

      <!-- Text content -->
      <div v-else class="msg__content">
        <div v-if="editing" class="msg__edit">
          <textarea v-model="draft" rows="3" />
          <div class="msg__edit-actions">
            <button class="msg__btn" @click="cancelEdit">取消</button>
            <button class="msg__btn msg__btn--primary" @click="saveEdit">保存并重新生成</button>
          </div>
        </div>
        <div v-else-if="message.content || message.role === 'assistant'" class="md-body" v-html="rendered" />
      </div>

      <!-- Actions -->
      <footer v-if="!editing" class="msg__actions">
        <button v-if="message.role === 'user'" class="msg__action" @click="startEdit" title="编辑">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/></svg>
          编辑
        </button>
        <button v-if="message.role === 'assistant'" class="msg__action" @click="copy" title="复制">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>
          复制
        </button>
        <button v-if="message.role === 'assistant'" class="msg__action" @click="regenerate" title="重新生成">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/></svg>
          重新生成
        </button>
        <button
          v-if="message.role === 'assistant'"
          class="msg__action"
          :class="{ 'msg__action--active': message.liked === 'up' }"
          @click="chat.likeMessage(message.id, 'up')"
        >👍</button>
        <button
          v-if="message.role === 'assistant'"
          class="msg__action"
          :class="{ 'msg__action--active': message.liked === 'down' }"
          @click="chat.likeMessage(message.id, 'down')"
        >👎</button>
        <span v-if="message.liked === 'up'" class="msg__feedback">感谢反馈 ✨</span>
      </footer>
    </div>
  </article>
</template>

<style scoped>
.msg {
  display: flex;
  gap: 12px;
  margin: 14px 0;
  animation: msgIn 240ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
@keyframes msgIn {
  from { opacity: 0; transform: translateY(4px); }
  to   { opacity: 1; transform: translateY(0); }
}
.msg__avatar {
  width: 30px; height: 30px;
  border-radius: 8px;
  display: grid; place-items: center;
  background: var(--bg-overlay);
  color: var(--text-secondary);
  border: 1px solid var(--border-subtle);
  flex-shrink: 0;
}
.msg--user .msg__avatar {
  background: var(--accent-soft);
  color: var(--accent);
  border-color: rgba(79,138,255,0.25);
}
.msg__body { flex: 1; min-width: 0; }
.msg__head {
  display: flex; align-items: center; gap: 8px;
  margin-bottom: 4px;
  font-size: 12px;
}
.msg__name {
  font-family: var(--font-display);
  font-weight: 600;
  color: var(--text-primary);
  font-size: 13px;
}
.msg__time { color: var(--text-muted); font-size: 11.5px; }
.msg__tag {
  font-size: 10.5px;
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--accent-soft);
  color: var(--accent);
  letter-spacing: 0.04em;
}
.msg__tag--tool { background: rgba(138,92,247,0.12); color: var(--purple); }

.msg__content { font-size: 14px; line-height: 1.7; color: var(--text-primary); }
.msg__edit textarea {
  width: 100%;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  padding: 8px 10px;
  font-family: inherit; font-size: 13px;
  color: var(--text-primary);
  resize: vertical;
  outline: none;
}
.msg__edit textarea:focus { border-color: var(--accent); }
.msg__edit-actions { display: flex; gap: 6px; margin-top: 6px; justify-content: flex-end; }
.msg__btn {
  padding: 5px 10px;
  font-size: 12px;
  border-radius: 6px;
  background: var(--bg-overlay);
  color: var(--text-secondary);
  border: 1px solid var(--border-subtle);
  cursor: pointer;
  transition: all var(--t-fast);
}
.msg__btn:hover { background: var(--bg-hover); color: var(--text-primary); }
.msg__btn--primary {
  background: var(--accent);
  color: #fff;
  border-color: var(--accent);
}
.msg__btn--primary:hover { background: var(--accent-hover); }

.msg__actions {
  display: flex; align-items: center; gap: 4px;
  margin-top: 6px;
  opacity: 0;
  transition: opacity var(--t-fast);
}
.msg:hover .msg__actions { opacity: 1; }
.msg__action {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 4px 8px;
  font-size: 11.5px;
  color: var(--text-muted);
  border-radius: 6px;
  cursor: pointer;
  background: transparent;
  transition: all var(--t-fast);
}
.msg__action:hover { background: var(--bg-hover); color: var(--text-primary); }
.msg__action--active { color: var(--accent); }
.msg__feedback { font-size: 11.5px; color: var(--success); margin-left: 6px; }

/* Plan */
.plan { display: flex; flex-direction: column; gap: 4px; }
.plan__item {
  display: flex; align-items: center; gap: 10px;
  padding: 8px 12px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  font-size: 13px;
  color: var(--text-primary);
}
.plan__item--running { border-color: rgba(79,138,255,0.4); background: var(--accent-soft); }
.plan__item--done { border-color: rgba(60,203,127,0.25); }
.plan__item--failed { border-color: rgba(242,107,107,0.25); }
.plan__num {
  width: 20px; height: 20px;
  border-radius: 50%;
  background: var(--bg-overlay);
  color: var(--text-secondary);
  display: grid; place-items: center;
  font-size: 10.5px; font-weight: 600;
  font-family: var(--font-mono);
}
.plan__content { flex: 1; }
.plan__status { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--text-muted); }
.plan__status-text { font-size: 11px; }

.dot { width: 7px; height: 7px; border-radius: 50%; }
.dot--idle { background: var(--text-muted); }
.dot--run  { background: var(--accent); animation: pulse 1.2s ease-in-out infinite; }
.dot--ok   { background: var(--success); }
.dot--err  { background: var(--danger); }
@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.4); opacity: 0.6; }
}

/* Tool */
.tools { display: flex; flex-direction: column; gap: 6px; }
.tool {
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 12.5px;
}
.tool--running { border-color: rgba(79,138,255,0.4); }
.tool--success { border-color: rgba(60,203,127,0.25); }
.tool__head {
  display: flex; align-items: center; gap: 8px;
  font-family: var(--font-mono);
  margin-bottom: 4px;
}
.tool__icon {
  width: 18px; height: 18px;
  border-radius: 5px;
  background: var(--bg-overlay);
  display: grid; place-items: center;
  color: var(--text-secondary);
}
.tool--running .tool__icon { background: var(--accent-soft); color: var(--accent); }
.tool--success .tool__icon { background: var(--success-soft); color: var(--success); }
.tool__name { font-weight: 600; color: var(--text-primary); }
.tool__duration { color: var(--text-muted); font-size: 11px; margin-left: auto; }
.tool__args code {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--text-secondary);
  background: var(--bg-input);
  padding: 2px 6px;
  border-radius: 4px;
  word-break: break-all;
}
.tool__result {
  display: flex; align-items: center; gap: 8px;
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px dashed var(--border-subtle);
  color: var(--text-secondary);
}
.tool__result-label {
  font-family: var(--font-mono);
  font-size: 10.5px;
  text-transform: uppercase;
  color: var(--success);
  letter-spacing: 0.05em;
}
.tool__result-text { font-size: 12.5px; }

.spin { animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
