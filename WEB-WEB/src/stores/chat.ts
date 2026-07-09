import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { nanoid } from 'nanoid'
import { USE_MOCK } from '@/api/client'
import { makeAgentWs, type ApixWS, type WsEnvelope } from '@/api/ws'

export type Role = 'user' | 'assistant' | 'system'
export type MsgType = 'text' | 'tool_call' | 'tool_result' | 'plan' | 'code' | 'table'

export interface ToolCall {
  id: string
  name: string
  args: Record<string, any>
  result?: string
  status: 'pending' | 'running' | 'success' | 'failed'
  duration?: number
}

export interface PlanTodo {
  id: string
  content: string
  status: 'pending' | 'running' | 'done' | 'failed'
  agent?: string
}

export interface ChatMessage {
  id: string
  role: Role
  type: MsgType
  content: string
  toolCalls?: ToolCall[]
  plan?: PlanTodo[]
  code?: { lang: string; source: string }
  table?: { columns: string[]; rows: any[][] }
  createdAt: number
  parentId?: string  // for branching
  childrenIds?: string[]
  liked?: 'up' | 'down' | null
}

export interface ChatSession {
  id: string
  title: string
  workspace: string
  agent: string
  model: string
  createdAt: number
  updatedAt: number
  messageIds: string[]
  pinned?: boolean
}

const AGENTS = [
  { id: 'leader',  name: 'Leader',  desc: '主代理，负责任务拆解与调度' },
  { id: 'coder',   name: 'Coder',   desc: '写代码、补测试、Review' },
  { id: 'data',    name: 'Data',    desc: 'NL2SQL、数据分析、可视化' },
  { id: 'search',  name: 'Search',  desc: '联网搜索、文献调研' }
]

const MODELS = [
  { id: 'gpt-4o',          name: 'GPT-4o',          provider: 'OpenAI' },
  { id: 'deepseek-chat',   name: 'DeepSeek V3',     provider: 'DeepSeek' },
  { id: 'claude-3.5',      name: 'Claude 3.5',      provider: 'Anthropic' },
  { id: 'qwen-max',        name: '通义千问 Max',     provider: 'Aliyun' },
  { id: 'moonshot-v1',     name: 'Moonshot V1',     provider: '月之暗面' },
  { id: 'local-llama3',    name: 'Llama 3 (Local)', provider: 'Ollama' }
]

function fakeStream(text: string, onDelta: (chunk: string) => void): Promise<void> {
  return new Promise(resolve => {
    let i = 0
    const total = text.length
    const tick = () => {
      if (i >= total) return resolve()
      const chunkSize = Math.max(1, Math.floor(Math.random() * 6))
      const slice = text.slice(i, i + chunkSize)
      i += chunkSize
      onDelta(slice)
      setTimeout(tick, 18 + Math.random() * 30)
    }
    tick()
  })
}

const SCRIPTED = [
  {
    userAsk: '帮我看下本月的销售数据，按品类出张图',
    plan: [
      { content: '连接数据源 semantic-demo-db', agent: 'Data' },
      { content: '执行 SQL：按品类聚合本月销售额', agent: 'Data' },
      { content: '生成柱状图并写入 /shared/reports/monthly.png', agent: 'Coder' }
    ],
    toolCalls: [
      { name: 'semantic.nl2sql', args: { q: '本月各品类销售额' }, result: 'SELECT category, SUM(gmv) ... 返回 6 行' },
      { name: 'chart.render',    args: { type: 'bar', data: [12, 9, 7, 5, 4, 3] }, result: 'ok · 1 file written' }
    ],
    answer: `下面是基于 **sales_dw** 数据源生成的统计。

**核心结论**：
- 数码 3C 品类本月 GMV 占比 **38%**，环比 +12%；
- 家居家电环比 -4%，需要关注库存周转。

> 数据源：\`semantic-demo-db\` · 2026-06-01 ~ 2026-06-30 · 仅展示 Top 6 品类。`
  },
  {
    userAsk: '解释下 Rust 的生命周期',
    plan: [
      { content: '检索 RAG 知识库关于 Rust 生命周期的文档', agent: 'Search' },
      { content: '整理结构化答案', agent: 'Leader' }
    ],
    toolCalls: [
      { name: 'rag.search', args: { q: 'rust lifetime borrow checker', topK: 5 }, result: 'matched 5 docs, top score 0.81' }
    ],
    answer: `**生命周期 (Lifetimes)** 是 Rust 用来保证引用合法性的机制。

1. 每个引用都有一个生命周期，描述它的有效作用域；
2. 编译器通过 \`borrow checker\` 静态检查；
3. 通常可以省略，编译器会自动推断；遇到歧义时需要显式标注。

\`\`\`rust
fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() > y.len() { x } else { y }
}
\`\`\`

当你看到 \`'a\`，表示"参数与返回值至少活得一样久"。`
  },
  {
    userAsk: '写一个 React 组件，渲染可排序表格',
    plan: [
      { content: '初始化组件骨架与状态', agent: 'Coder' },
      { content: '实现列点击排序与键盘可访问性', agent: 'Coder' },
      { content: '补全单测', agent: 'Coder' }
    ],
    toolCalls: [
      { name: 'file.write', args: { path: '/shared/components/SortableTable.tsx' }, result: 'ok' }
    ],
    answer: `好的，这是一个最小可用的可排序表格组件。

\`\`\`tsx
export function SortableTable({ rows, columns }: Props) {
  const [sort, setSort] = useState<{ key: string; dir: 'asc'|'desc' } | null>(null)
  const sorted = useMemo(() => {
    if (!sort) return rows
    return [...rows].sort((a, b) => {
      const r = a[sort.key] > b[sort.key] ? 1 : -1
      return sort.dir === 'asc' ? r : -r
    })
  }, [rows, sort])
  // ... 省略
}
\`\`\`

支持：键盘可达、列宽自适应、行 hover 高亮。`
  }
]

export const useChatStore = defineStore('chat', () => {
  const sessions = ref<ChatSession[]>([
    {
      id: 'c-default', title: '欢迎来到 Apix Chat',
      workspace: 'default', agent: 'leader', model: 'gpt-4o',
      createdAt: Date.now() - 86400000,
      updatedAt: Date.now() - 60000,
      pinned: true,
      messageIds: ['m-welcome-1', 'm-welcome-2']
    },
    {
      id: 'c-2', title: '本月销售数据分析',
      workspace: 'bi', agent: 'data', model: 'deepseek-chat',
      createdAt: Date.now() - 7200000,
      updatedAt: Date.now() - 3600000,
      messageIds: ['m-data-1']
    },
    {
      id: 'c-3', title: 'React SortableTable 实现',
      workspace: 'fe', agent: 'coder', model: 'gpt-4o',
      createdAt: Date.now() - 86400000 * 2,
      updatedAt: Date.now() - 86400000,
      messageIds: []
    }
  ])
  const messages = ref<Record<string, ChatMessage>>({})
  const currentSessionId = ref<string>('c-default')

  const currentSession = computed(() =>
    sessions.value.find(s => s.id === currentSessionId.value)
  )
  const currentMessages = computed<ChatMessage[]>(() => {
    const s = currentSession.value
    if (!s) return []
    return s.messageIds.map(id => messages.value[id]).filter(Boolean)
  })

  const streaming = ref<{ sessionId: string; msgId: string } | null>(null)
  const agents = ref(AGENTS)
  const models = ref(MODELS)

  function setSession(id: string) {
    currentSessionId.value = id
  }

  function newSession(agent = 'leader', model = 'gpt-4o'): string {
    const id = 'c-' + nanoid(6)
    sessions.value.unshift({
      id, title: '新对话',
      workspace: 'default', agent, model,
      createdAt: Date.now(), updatedAt: Date.now(),
      messageIds: []
    })
    currentSessionId.value = id
    return id
  }

  function renameSession(id: string, title: string) {
    const s = sessions.value.find(s => s.id === id)
    if (s) s.title = title
  }

  function deleteSession(id: string) {
    const idx = sessions.value.findIndex(s => s.id === id)
    if (idx < 0) return
    const s = sessions.value[idx]
    s.messageIds.forEach(mid => delete messages.value[mid])
    sessions.value.splice(idx, 1)
    if (currentSessionId.value === id) {
      currentSessionId.value = sessions.value[0]?.id || ''
    }
  }

  function pinSession(id: string) {
    const s = sessions.value.find(s => s.id === id)
    if (s) s.pinned = !s.pinned
  }

  function addMessage(sessionId: string, msg: Omit<ChatMessage, 'id' | 'createdAt' | 'childrenIds'>) {
    const id = 'm-' + nanoid(8)
    const m: ChatMessage = { ...msg, id, createdAt: Date.now(), childrenIds: [] }
    messages.value[id] = m
    const s = sessions.value.find(s => s.id === sessionId)
    if (s) {
      s.messageIds.push(id)
      s.updatedAt = Date.now()
    }
    return id
  }

  function setMessageContent(id: string, content: string) {
    const m = messages.value[id]
    if (m) m.content = content
  }

  function appendMessageContent(id: string, delta: string) {
    const m = messages.value[id]
    if (m) m.content += delta
  }

  function editUserMessage(id: string, content: string) {
    const m = messages.value[id]
    if (!m || m.role !== 'user') return
    m.content = content
    // remove subsequent assistant messages
    const s = currentSession.value
    if (!s) return
    const idx = s.messageIds.indexOf(id)
    if (idx < 0) return
    for (let i = s.messageIds.length - 1; i > idx; i--) {
      const mid = s.messageIds[i]
      delete messages.value[mid]
      s.messageIds.splice(i, 1)
    }
  }

  function regenerateFrom(id: string) {
    const s = currentSession.value
    if (!s) return
    const idx = s.messageIds.indexOf(id)
    if (idx < 0) return
    for (let i = s.messageIds.length - 1; i >= idx; i--) {
      const mid = s.messageIds[i]
      delete messages.value[mid]
      s.messageIds.splice(i, 1)
    }
  }

  function likeMessage(id: string, val: 'up' | 'down' | null) {
    const m = messages.value[id]
    if (m) m.liked = m.liked === val ? null : val
  }

  let ws: ApixWS | null = null
  let wsClientId = ''
  const ensureWS = (): ApixWS | null => {
    if (USE_MOCK) return null
    if (ws) return ws
    wsClientId = 'c-' + nanoid(6)
    ws = makeAgentWs('web', wsClientId, '')
    ws.on('message', (env: WsEnvelope) => handleEnvelope(env))
    ws.connect()
    return ws
  }

  const handleEnvelope = (env: WsEnvelope) => {
    const data = env.data || {}
    if (env.action === 'delta' && streaming.value) {
      appendMessageContent(streaming.value.msgId, data.delta || '')
    } else if (env.action === 'done' && streaming.value) {
      streaming.value = null
    } else if (env.action === 'error') {
      console.error('[agent ws]', data)
      if (streaming.value) streaming.value = null
    }
  }

  async function send(text: string) {
    if (!text.trim()) return
    let sid = currentSessionId.value
    if (!sid) sid = newSession()
    const s = sessions.value.find(s => s.id === sid)!

    addMessage(sid, { role: 'user', type: 'text', content: text })
    if (s.messageIds.length === 1) {
      s.title = text.length > 22 ? text.slice(0, 22) + '…' : text
    }

    if (!USE_MOCK) {
      const assistantId = addMessage(sid, { role: 'assistant', type: 'text', content: '' })
      streaming.value = { sessionId: sid, msgId: assistantId }
      const sock = ensureWS()
      if (!sock) { streaming.value = null; return }
      const sent = sock.send({
        action: 'chat_with_llm',
        data: { session_id: sid, agent: s.agent, model: s.model, prompt: text, message_id: assistantId },
      })
      if (!sent) {
        setTimeout(() => {
          if (streaming.value && streaming.value.msgId === assistantId) streaming.value = null
        }, 4000)
      }
      return
    }

    // scripted: pick a sample if user text contains certain keywords
    const pick = SCRIPTED.find(sc =>
      text.includes(sc.userAsk.slice(0, 6)) ||
      (text.includes('销售') && sc.userAsk.includes('销售')) ||
      (text.includes('Rust') && sc.userAsk.includes('Rust')) ||
      (text.includes('React') && sc.userAsk.includes('React'))
    ) ?? SCRIPTED[Math.floor(Math.random() * SCRIPTED.length)]

    const assistantId = addMessage(sid, { role: 'assistant', type: 'text', content: '' })
    streaming.value = { sessionId: sid, msgId: assistantId }

    // 1) plan
    const planId = addMessage(sid, { role: 'assistant', type: 'plan', content: '', plan: pick.plan.map(p => ({ id: nanoid(6), status: 'pending', ...p })) })
    await new Promise(r => setTimeout(r, 350))
    const planMsg = messages.value[planId]
    if (planMsg?.plan) planMsg.plan[0].status = 'running'
    await new Promise(r => setTimeout(r, 500))
    if (planMsg?.plan) planMsg.plan[0].status = 'done'
    if (planMsg?.plan) planMsg.plan[1].status = 'running'

    // 2) tool calls
    for (const tc of pick.toolCalls) {
      const tcId = addMessage(sid, { role: 'assistant', type: 'tool_call', content: '', toolCalls: [{ id: nanoid(6), status: 'running', ...tc }] })
      await new Promise(r => setTimeout(r, 500))
      const tcm = messages.value[tcId]
      if (tcm?.toolCalls?.[0]) {
        tcm.toolCalls[0].status = 'success'
        tcm.toolCalls[0].duration = 200 + Math.floor(Math.random() * 800)
      }
    }
    if (planMsg?.plan) planMsg.plan[1].status = 'done'
    if (planMsg?.plan?.[2]) planMsg.plan[2].status = 'running'

    // 3) text stream
    await fakeStream(pick.answer, chunk => appendMessageContent(assistantId, chunk))

    if (planMsg?.plan?.[2]) planMsg.plan[2].status = 'done'
    streaming.value = null
  }

  function stop() {
    streaming.value = null
    if (!USE_MOCK && ws) {
      try { ws.send({ action: 'abort_generation', data: {} }) } catch { /* ignore */ }
    }
  }

  // bootstrap welcome
  messages.value['m-welcome-1'] = {
    id: 'm-welcome-1', role: 'assistant', type: 'text',
    content: '你好！我是 Apix Agent，一个会**拆任务、调工具**的多智能体协作者。\n\n我可以帮你：\n- 🔍 联网搜索与文献调研\n- 💻 写代码、跑测试、改 bug\n- 📊 连接数据库做 NL2SQL 与可视化\n- 📚 在知识库里精准检索',
    createdAt: Date.now() - 60000, childrenIds: []
  }
  messages.value['m-welcome-2'] = {
    id: 'm-welcome-2', role: 'assistant', type: 'text',
    content: '**试试这些指令**（点击下方卡片直接发送）：',
    createdAt: Date.now() - 50000, childrenIds: []
  }

  return {
    sessions, messages, currentSessionId, currentSession, currentMessages,
    streaming, agents, models,
    setSession, newSession, renameSession, deleteSession, pinSession,
    addMessage, setMessageContent, appendMessageContent,
    editUserMessage, regenerateFrom, likeMessage,
    send, stop
  }
})
