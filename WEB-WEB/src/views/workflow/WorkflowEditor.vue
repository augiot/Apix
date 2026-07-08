<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Tag from '@/components/common/Tag.vue'
import Button from '@/components/common/Button.vue'

const route = useRoute()
const router = useRouter()
const flowId = computed(() => route.params.id as string)

type NodeType = 'trigger' | 'llm' | 'tool' | 'condition' | 'loop' | 'http' | 'aggregate'
interface FlowNode {
  id: string
  type: NodeType
  label: string
  sub?: string
  x: number
  y: number
  status: 'idle' | 'running' | 'success' | 'failed'
}

interface FlowEdge { from: string; to: string }

const NODES: FlowNode[] = [
  { id: 'n1', type: 'trigger',   label: 'Cron · 每天 09:00', sub: '触发器',    x: 60,  y: 220, status: 'success' },
  { id: 'n2', type: 'tool',      label: 'fetch · sales_dw',  sub: '连接数据源', x: 280, y: 220, status: 'success' },
  { id: 'n3', type: 'llm',       label: 'LLM · 数据摘要',    sub: 'GPT-4o',    x: 500, y: 220, status: 'success' },
  { id: 'n4', type: 'condition', label: '同比 > 10% ?',      sub: '条件分支',  x: 720, y: 220, status: 'running' },
  { id: 'n5', type: 'http',      label: 'HTTP · 推送飞书',   sub: '告警',      x: 940, y: 120, status: 'idle' },
  { id: 'n6', type: 'http',      label: 'HTTP · 写看板',     sub: 'BI 系统',   x: 940, y: 320, status: 'idle' }
]
const EDGES: FlowEdge[] = [
  { from: 'n1', to: 'n2' },
  { from: 'n2', to: 'n3' },
  { from: 'n3', to: 'n4' },
  { from: 'n4', to: 'n5' },
  { from: 'n4', to: 'n6' }
]

const palette: { type: NodeType; label: string; sub: string; color: string; icon: string }[] = [
  { type: 'trigger',   label: '触发器', sub: 'Cron / Webhook / 事件', color: '#3CCB7F', icon: 'M5 12l4 4 10-10' },
  { type: 'llm',       label: 'LLM',   sub: '调用大语言模型',         color: '#8A5CF7', icon: 'M12 2L3 7l9 5 9-5-9-5zM3 12l9 5 9-5' },
  { type: 'tool',      label: '工具',  sub: '执行 MCP 工具',          color: '#4F8AFF', icon: 'M9 7V3M15 7V3M7 7h10v5a5 5 0 0 1-10 0V7z' },
  { type: 'condition', label: '条件',  sub: 'IF/ELSE 分支',            color: '#F5B454', icon: 'M4 6h16M4 12h10M4 18h7' },
  { type: 'loop',      label: '循环',  sub: '遍历数组执行',            color: '#FF6FB3', icon: 'M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5' },
  { type: 'http',      label: 'HTTP',  sub: '调用外部 API',            color: '#6BA0FF', icon: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z' },
  { type: 'aggregate', label: '聚合',  sub: '合并上游输出',            color: '#A78BFA', icon: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4z' }
]

function nodeColor(t: NodeType) { return palette.find(p => p.type === t)?.color || '#9BA0AC' }
function nodeIcon(t: NodeType)  { return palette.find(p => p.type === t)?.icon  || '' }

const selected = ref<FlowNode | null>(NODES[3])
function selectNode(n: FlowNode) { selected.value = n }
function deselect() { selected.value = null }

const zoom = ref(1)
function setZoom(z: number) { zoom.value = Math.max(0.4, Math.min(2, z)) }

// SVG path for edges (curved)
function pathFor(edge: FlowEdge) {
  const a = NODES.find(n => n.id === edge.from)!
  const b = NODES.find(n => n.id === edge.to)!
  const ax = a.x + 180
  const ay = a.y + 30
  const bx = b.x
  const by = b.y + 30
  const dx = Math.max(40, (bx - ax) / 2)
  return `M ${ax} ${ay} C ${ax + dx} ${ay}, ${bx - dx} ${by}, ${bx} ${by}`
}
</script>

<template>
  <div class="editor">
    <header class="editor__head">
      <div class="editor__head-left">
        <Button size="sm" variant="ghost" @click="router.push('/workflow')">← 返回</Button>
        <div class="editor__title">
          <span class="editor__name">日销售看板刷新</span>
          <Tag variant="success" size="sm">运行中</Tag>
        </div>
        <div class="editor__sub">Cron: 0 9 * * * · 已运行 28 次</div>
      </div>
      <div class="editor__head-right">
        <Button size="sm" variant="ghost">版本历史</Button>
        <Button size="sm" variant="secondary">保存</Button>
        <Button size="sm" variant="gradient">▶ 运行</Button>
      </div>
    </header>

    <div class="editor__body" @click.self="deselect">
      <aside class="editor__palette">
        <div class="palette__h">节点</div>
        <div class="palette__list">
          <button
            v-for="p in palette" :key="p.type"
            class="palette__item"
            :style="{ '--c': p.color }"
            draggable="true"
            @click="selectNode({ id: 'tmp', type: p.type, label: p.label, x: 0, y: 0, status: 'idle' })"
          >
            <span class="palette__icon">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8"><path :d="p.icon" /></svg>
            </span>
            <div>
              <div class="palette__name">{{ p.label }}</div>
              <div class="palette__sub">{{ p.sub }}</div>
            </div>
          </button>
        </div>
        <div class="palette__h">变量</div>
        <div class="palette__vars">
          <div class="palette__var"><code>${trigger.time}</code><span>时间戳</span></div>
          <div class="palette__var"><code>${fetch.data}</code><span>上游数据</span></div>
          <div class="palette__var"><code>${llm.text}</code><span>LLM 输出</span></div>
        </div>
      </aside>

      <div class="editor__canvas-wrap">
        <div class="editor__toolbar">
          <div class="editor__zoom">
            <button @click="setZoom(zoom - 0.1)">−</button>
            <span>{{ Math.round(zoom * 100) }}%</span>
            <button @click="setZoom(zoom + 0.1)">+</button>
            <button @click="setZoom(1)">⤢</button>
          </div>
          <div class="editor__tabs">
            <button class="editor__tab editor__tab--active">画布</button>
            <button class="editor__tab">运行日志</button>
            <button class="editor__tab">变量</button>
          </div>
          <div class="editor__mini">
            <span class="dot dot--ok" /> 4 节点成功 · 1 运行中 · 1 空闲
          </div>
        </div>

        <div class="editor__canvas">
          <div class="canvas-grid" />
          <div class="canvas-stage" :style="{ transform: `scale(${zoom})` }">
            <svg class="canvas-edges" width="1100" height="460">
              <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
                </marker>
                <linearGradient id="edge-gradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stop-color="#4F8AFF" />
                  <stop offset="1" stop-color="#8A5CF7" />
                </linearGradient>
              </defs>
              <path
                v-for="(e, i) in EDGES" :key="i"
                :d="pathFor(e)"
                stroke="url(#edge-gradient)"
                stroke-width="2"
                fill="none"
                marker-end="url(#arrow)"
                class="edge"
                :class="{ 'edge--active': e.to === 'n4' || e.from === 'n4' }"
              />
            </svg>
            <div
              v-for="n in NODES" :key="n.id"
              class="flow-node"
              :class="[`flow-node--${n.status}`, { 'flow-node--selected': selected?.id === n.id }]"
              :style="{ left: n.x + 'px', top: n.y + 'px', '--c': nodeColor(n.type) }"
              @click.stop="selectNode(n)"
            >
              <div class="flow-node__bar" />
              <div class="flow-node__head">
                <span class="flow-node__icon">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8"><path :d="nodeIcon(n.type)" /></svg>
                </span>
                <div class="flow-node__title">{{ n.label }}</div>
                <span v-if="n.status === 'running'" class="flow-node__pulse" />
                <span v-else-if="n.status === 'success'" class="flow-node__check">✓</span>
                <span v-else-if="n.status === 'failed'" class="flow-node__check flow-node__check--err">!</span>
              </div>
              <div class="flow-node__sub">{{ n.sub }}</div>
              <div class="flow-node__port flow-node__port--in" />
              <div class="flow-node__port flow-node__port--out" />
            </div>
          </div>
        </div>
      </div>

      <aside class="editor__inspect" v-if="selected">
        <header class="inspect__head">
          <div>
            <div class="inspect__title">{{ selected.label }}</div>
            <div class="inspect__sub">{{ selected.sub }} · {{ selected.type }}</div>
          </div>
          <button class="inspect__close" @click="deselect">×</button>
        </header>
        <div class="inspect__body">
          <div class="inspect__section">
            <div class="inspect__h">基础</div>
            <div class="inspect__field">
              <label>节点 ID</label>
              <input v-model="selected.id" />
            </div>
            <div class="inspect__field">
              <label>显示名</label>
              <input v-model="selected.label" />
            </div>
          </div>
          <div class="inspect__section" v-if="selected.type === 'trigger'">
            <div class="inspect__h">触发配置</div>
            <div class="inspect__field">
              <label>类型</label>
              <select>
                <option>Cron 定时</option>
                <option>Webhook</option>
                <option>事件总线</option>
              </select>
            </div>
            <div class="inspect__field">
              <label>表达式</label>
              <input value="0 9 * * *" class="mono" />
            </div>
          </div>
          <div class="inspect__section" v-else-if="selected.type === 'llm'">
            <div class="inspect__h">模型配置</div>
            <div class="inspect__field">
              <label>Provider</label>
              <select><option>OpenAI</option><option>DeepSeek</option><option>Local Ollama</option></select>
            </div>
            <div class="inspect__field">
              <label>System Prompt</label>
              <textarea rows="4" placeholder="你将处理..." />
            </div>
          </div>
          <div class="inspect__section" v-else-if="selected.type === 'condition'">
            <div class="inspect__h">条件表达式</div>
            <div class="inspect__field">
              <label>表达式</label>
              <input value="diff > 0.1" class="mono" />
            </div>
          </div>
          <div class="inspect__section" v-else>
            <div class="inspect__h">参数</div>
            <div class="inspect__field">
              <label>URL / 工具名</label>
              <input v-if="selected.type === 'http'" value="https://open.feishu.cn/open-apis/im/v1/messages" class="mono" />
              <input v-else-if="selected.type === 'tool'" value="postgres.query" class="mono" />
              <input v-else placeholder="参数..." />
            </div>
            <div class="inspect__field">
              <label>方法 / 输入</label>
              <textarea v-if="selected.type === 'http'" rows="3" class="mono">{
  "chat_id": "${feishu.chat_id}",
  "msg_type": "text"
}</textarea>
              <textarea v-else rows="3" class="mono" placeholder="{}" />
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.editor {
  display: flex; flex-direction: column;
  height: 100%;
  background: var(--bg-base);
}
.editor__head {
  height: 56px;
  border-bottom: 1px solid var(--border-subtle);
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 20px;
  background: var(--bg-elevated);
  flex-shrink: 0;
  gap: 12px;
}
.editor__head-left { display: flex; align-items: center; gap: 12px; }
.editor__title { display: flex; align-items: center; gap: 8px; }
.editor__name {
  font-family: var(--font-display);
  font-size: 14.5px;
  font-weight: 600;
  color: var(--text-primary);
}
.editor__sub { font-size: 11.5px; color: var(--text-muted); }
.editor__head-right { display: flex; gap: 8px; }

.editor__body {
  flex: 1;
  display: grid;
  grid-template-columns: 240px 1fr 320px;
  min-height: 0;
}

.editor__palette {
  border-right: 1px solid var(--border-subtle);
  background: var(--bg-elevated);
  padding: 14px 12px;
  overflow-y: auto;
}
.palette__h {
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-muted);
  margin: 6px 4px;
}
.palette__list { display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px; }
.palette__item {
  display: flex; align-items: center; gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-overlay);
  cursor: grab;
  text-align: left;
  transition: all var(--t-fast);
}
.palette__item:hover { background: var(--bg-hover); border-color: var(--c); }
.palette__icon {
  width: 24px; height: 24px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--c) 18%, transparent);
  color: var(--c);
  display: grid; place-items: center;
  flex-shrink: 0;
}
.palette__name { font-size: 12.5px; color: var(--text-primary); font-weight: 500; }
.palette__sub { font-size: 10.5px; color: var(--text-muted); }
.palette__vars { display: flex; flex-direction: column; gap: 4px; }
.palette__var {
  display: flex; align-items: center; justify-content: space-between;
  padding: 6px 8px;
  border-radius: 6px;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  font-size: 11px;
}
.palette__var code { font-family: var(--font-mono); color: var(--accent); font-size: 10.5px; }
.palette__var span { color: var(--text-muted); }

.editor__canvas-wrap {
  display: flex; flex-direction: column;
  min-width: 0;
}
.editor__toolbar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 8px 16px;
  border-bottom: 1px solid var(--border-subtle);
  background: var(--bg-elevated);
  gap: 10px;
}
.editor__zoom {
  display: inline-flex; align-items: center; gap: 2px;
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  padding: 2px 4px;
}
.editor__zoom button {
  width: 24px; height: 24px;
  display: grid; place-items: center;
  color: var(--text-secondary);
  font-size: 14px;
  border-radius: 4px;
  cursor: pointer;
  transition: all var(--t-fast);
}
.editor__zoom button:hover { background: var(--bg-hover); color: var(--text-primary); }
.editor__zoom span { font-family: var(--font-mono); font-size: 11.5px; padding: 0 6px; color: var(--text-secondary); }
.editor__tabs { display: flex; gap: 2px; }
.editor__tab {
  padding: 4px 10px;
  font-size: 12px;
  color: var(--text-muted);
  border-radius: 6px;
  cursor: pointer;
  transition: all var(--t-fast);
}
.editor__tab:hover { background: var(--bg-hover); color: var(--text-secondary); }
.editor__tab--active { background: var(--accent-soft); color: var(--accent); }
.editor__mini { font-size: 11.5px; color: var(--text-muted); display: inline-flex; align-items: center; gap: 6px; }
.dot { width: 6px; height: 6px; border-radius: 50%; }
.dot--ok { background: var(--success); box-shadow: 0 0 0 3px var(--success-soft); }

.editor__canvas {
  flex: 1;
  position: relative;
  overflow: auto;
  background:
    radial-gradient(ellipse at 50% 50%, rgba(79,138,255,0.04), transparent 70%),
    var(--bg-base);
}
.canvas-grid {
  position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 24px 24px;
  pointer-events: none;
}
.canvas-stage {
  position: relative;
  width: 1100px;
  height: 460px;
  margin: 30px auto;
  transform-origin: 0 0;
  transition: transform var(--t-base);
}
.canvas-edges { position: absolute; inset: 0; pointer-events: none; color: var(--text-muted); }
.edge { stroke-dasharray: 800; stroke-dashoffset: 800; animation: draw 1.2s cubic-bezier(0.2,0.8,0.2,1) forwards; }
.edge--active { stroke-dasharray: 0; stroke-dashoffset: 0; animation: flowPulse 2s linear infinite; filter: drop-shadow(0 0 4px rgba(79,138,255,0.5)); }
@keyframes draw { to { stroke-dashoffset: 0; } }
@keyframes flowPulse {
  0% { stroke-dasharray: 4 8; stroke-dashoffset: 0; }
  100% { stroke-dasharray: 4 8; stroke-dashoffset: -24; }
}

.flow-node {
  position: absolute;
  width: 180px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 10px 12px;
  cursor: pointer;
  transition: all var(--t-fast);
  box-shadow: var(--shadow-sm);
}
.flow-node:hover { border-color: var(--c); transform: translateY(-1px); }
.flow-node--selected { border-color: var(--c); box-shadow: 0 0 0 3px color-mix(in srgb, var(--c) 22%, transparent); }
.flow-node--success { border-color: rgba(60,203,127,0.4); }
.flow-node--running { border-color: var(--c); animation: nodePulse 1.4s ease-in-out infinite; }
.flow-node--failed { border-color: rgba(242,107,107,0.4); }
@keyframes nodePulse {
  0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--c) 50%, transparent); }
  50% { box-shadow: 0 0 0 8px color-mix(in srgb, var(--c) 0%, transparent); }
}
.flow-node__bar {
  position: absolute; top: 0; left: 0; right: 0; height: 3px;
  background: var(--c);
  border-radius: 12px 12px 0 0;
}
.flow-node__head { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.flow-node__icon {
  width: 24px; height: 24px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--c) 18%, transparent);
  color: var(--c);
  display: grid; place-items: center;
}
.flow-node__title {
  flex: 1;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.flow-node__sub { font-size: 11px; color: var(--text-muted); }
.flow-node__check {
  width: 16px; height: 16px;
  border-radius: 50%;
  background: var(--success);
  color: #fff;
  display: grid; place-items: center;
  font-size: 9px;
  font-weight: 700;
}
.flow-node__check--err { background: var(--danger); }
.flow-node__pulse {
  width: 8px; height: 8px; border-radius: 50%;
  background: var(--c);
  box-shadow: 0 0 0 0 var(--c);
  animation: pulse 1.4s ease-in-out infinite;
}
@keyframes pulse {
  0%   { box-shadow: 0 0 0 0   color-mix(in srgb, var(--c) 60%, transparent); }
  100% { box-shadow: 0 0 0 8px color-mix(in srgb, var(--c) 0%,  transparent); }
}
.flow-node__port {
  position: absolute; top: 30px;
  width: 8px; height: 8px;
  border-radius: 50%;
  background: var(--bg-elevated);
  border: 2px solid var(--c);
}
.flow-node__port--in  { left: -5px; }
.flow-node__port--out { right: -5px; }

.editor__inspect {
  border-left: 1px solid var(--border-subtle);
  background: var(--bg-elevated);
  display: flex; flex-direction: column;
  overflow: hidden;
}
.inspect__head {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-subtle);
}
.inspect__title { font-family: var(--font-display); font-size: 13.5px; font-weight: 600; color: var(--text-primary); }
.inspect__sub { font-size: 11px; color: var(--text-muted); margin-top: 2px; }
.inspect__close {
  width: 24px; height: 24px;
  border-radius: 5px;
  color: var(--text-muted);
  display: grid; place-items: center;
  font-size: 18px;
  cursor: pointer;
}
.inspect__close:hover { background: var(--bg-hover); color: var(--text-primary); }
.inspect__body { flex: 1; overflow-y: auto; padding: 14px 16px; }
.inspect__section { margin-bottom: 16px; }
.inspect__h {
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-muted);
  margin-bottom: 8px;
}
.inspect__field { display: flex; flex-direction: column; gap: 4px; margin-bottom: 8px; }
.inspect__field label { font-size: 11.5px; color: var(--text-secondary); }
.inspect__field input,
.inspect__field select,
.inspect__field textarea {
  width: 100%;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: 7px;
  padding: 6px 9px;
  font-size: 12.5px;
  color: var(--text-primary);
  font-family: inherit;
  outline: none;
  transition: border-color var(--t-fast);
}
.inspect__field input:focus,
.inspect__field select:focus,
.inspect__field textarea:focus { border-color: var(--accent); }
.inspect__field .mono,
.inspect__field input.mono { font-family: var(--font-mono); }
.inspect__field textarea { resize: vertical; min-height: 70px; }

@media (max-width: 1200px) {
  .editor__body { grid-template-columns: 220px 1fr; }
  .editor__inspect { position: absolute; right: 0; top: 0; bottom: 0; width: 300px; box-shadow: var(--shadow-lg); }
}
</style>
