<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useSemanticStore } from '@/stores/semantic'
import Card from '@/components/common/Card.vue'
import Tag from '@/components/common/Tag.vue'
import Button from '@/components/common/Button.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { useGlobalStore } from '@/stores/global'

const sem = useSemanticStore()
const global_ = useGlobalStore()

const question = ref('上月华东区新客 GMV 同比')
const thinking = ref(false)
type QueryResult = {
  sql: string
  explanation: string
  steps: string[]
  columns: string[]
  rows: any[][]
  chartType: 'bar' | 'line' | 'pie' | 'table'
  duration: number
}
const result = ref<QueryResult | null>(null)

const stepStatus = ref<('done'|'running'|'pending')[]>([])

const chartType = ref<'bar' | 'line' | 'pie' | 'table'>('bar')

// SVG chart drawing helpers
const chartContainer = ref<HTMLElement>()
const chartPath = ref('')
const chartPoints = ref<{x: number; y: number; v: number; lbl: string}[]>([])

function drawBarChart() {
  if (!result.value || result.value.chartType !== 'bar') return
  const w = 600, h = 260, padX = 50, padY = 30
  const data = result.value.rows
  if (!data.length) return
  const max = Math.max(...data.map(r => Number(r[1])))
  const bw = (w - padX * 2) / data.length
  chartPoints.value = data.map((r, i) => ({
    x: padX + bw * (i + 0.5),
    y: h - padY - (Number(r[1]) / max) * (h - padY * 2),
    v: Number(r[1]),
    lbl: String(r[0])
  }))
  chartPath.value = ''
}

watch(() => result.value, drawBarChart, { immediate: true })
watch(chartType, drawBarChart)

const exampleQuestions = [
  '上月华东区新客 GMV 同比',
  '最近 7 天客单价趋势',
  '各品类销售额 Top 6',
  'T3 以上用户贡献的订单数',
  '退单率最高的 3 个品类',
  '7 月每日新增用户数'
]

const dataSourceIds = ref<string[]>(sem.dataSources.filter(d => d.status === 'connected').map(d => d.id))
const model = ref<string>('gpt-4o')

const allModels = [
  { id: 'gpt-4o',        name: 'GPT-4o' },
  { id: 'deepseek-chat', name: 'DeepSeek V3' },
  { id: 'claude-3.5',    name: 'Claude 3.5' },
  { id: 'qwen-coder',    name: 'Qwen Coder' }
]

const mockStep = async (steps: string[]) => {
  stepStatus.value = steps.map(() => 'pending')
  for (let i = 0; i < steps.length; i++) {
    stepStatus.value[i] = 'running'
    await new Promise(r => setTimeout(r, 400 + Math.random() * 400))
    stepStatus.value[i] = 'done'
  }
}

async function ask(q?: string) {
  const text = (q ?? question.value).trim()
  if (!text) return
  question.value = text
  thinking.value = true
  result.value = null

  const steps = [
    '匹配候选业务表与指标（向量检索语义层）',
    '生成 SQL（含必要的 JOIN 与时间窗口）',
    '执行 EXPLAIN / 干跑检查',
    '返回结果 + 自动选图'
  ]
  mockStep(steps)

  await new Promise(r => setTimeout(r, steps.length * 600 + 200))

  // scripted response
  const lower = text.toLowerCase()
  let r: QueryResult
  if (text.includes('GMV') || text.includes('销售') || text.includes('客单') || text.includes('品类')) {
    r = {
      sql: `-- 生成时间：${new Date().toLocaleTimeString('zh-CN')}\nSELECT region, SUM(amount) AS gmv\nFROM orders o\nJOIN users u ON o.user_id = u.id\nWHERE o.created_at >= DATE_SUB(CURRENT_DATE, INTERVAL 1 MONTH)\n  AND o.status IN ('paid','shipped','done')\n  AND u.region = '华东'\n  AND u.id NOT IN (SELECT user_id FROM orders WHERE created_at < DATE_SUB(CURRENT_DATE, INTERVAL 1 MONTH))\nGROUP BY region\nORDER BY gmv DESC;`,
      explanation: '从 orders 主表聚合上月已支付订单 GMV，过滤华东地区首次下单用户。',
      steps,
      columns: ['region', 'gmv'],
      rows: [
        ['华东', 1284300],
        ['华南',  852400],
        ['华北',  721100],
        ['西南',  432800],
        ['西北',  211500],
        ['东北',  185300]
      ],
      chartType: 'bar',
      duration: 1240
    }
  } else if (text.includes('趋势') || text.includes('每日') || text.includes('7 天')) {
    r = {
      sql: 'SELECT dt, AVG(amount) AS aov FROM orders GROUP BY dt ORDER BY dt DESC LIMIT 7',
      explanation: '按日聚合平均订单金额，取最近 7 天。',
      steps,
      columns: ['dt', 'aov'],
      rows: [
        ['2026-07-07', 218.6],
        ['2026-07-06', 196.2],
        ['2026-07-05', 234.1],
        ['2026-07-04', 188.4],
        ['2026-07-03', 172.9],
        ['2026-07-02', 165.0],
        ['2026-07-01', 159.3]
      ],
      chartType: 'line',
      duration: 820
    }
  } else {
    r = {
      sql: '-- 基于问题自动生成的 SQL',
      explanation: 'LLM 根据语义模型自动推断。',
      steps,
      columns: ['col1', 'col2'],
      rows: [
        ['结果 A', 12.4],
        ['结果 B',  8.2],
        ['结果 C',  6.1]
      ],
      chartType: 'bar',
      duration: 950
    }
  }
  result.value = r
  chartType.value = r.chartType
  thinking.value = false
  sem.addHistory({ question: text, sql: r.sql, explanation: r.explanation, rows: r.rows.length, duration: r.duration, chartType: r.chartType })

  await nextTick()
  drawBarChart()
}

function copySQL() {
  if (result.value) {
    navigator.clipboard.writeText(result.value.sql)
    global_.toast('SQL 已复制', 'success')
  }
}

function saveAsMetric() {
  global_.toast('已创建指标草稿，前往指标管理完善', 'success')
}

const maxRow = computed(() => {
  if (!result.value) return 0
  return Math.max(...result.value.rows.map(r => Number(r[1] || 0)))
})

onMounted(() => {})
</script>

<template>
  <div class="nl">
    <header class="nl__head">
      <div>
        <div class="nl__tag">⭐ 数据语义层 · 智能问数</div>
        <h1>用自然语言问数</h1>
        <p>LLM 会基于<strong>语义层</strong>（业务表、字段别名、指标定义）自动生成可执行的 SQL。</p>
      </div>
    </header>

    <div class="nl__body">
      <main class="nl__main">
        <Card class="nl__ask">
          <div class="nl__ask-row">
            <div class="nl__ask-tags">
              <Tag variant="accent" size="sm">{{ dataSourceIds.length }} 数据源</Tag>
              <Tag size="sm">{{ allModels.find(m => m.id === model)?.name }}</Tag>
              <select v-model="model" class="nl__model-select">
                <option v-for="m in allModels" :key="m.id" :value="m.id">{{ m.name }}</option>
              </select>
            </div>
          </div>
          <div class="nl__ask-input">
            <textarea
              v-model="question"
              placeholder="试试：上月华东区新客 GMV 同比…"
              rows="2"
              @keydown.enter.exact.prevent="ask()"
            />
            <div class="nl__ask-actions">
              <div class="nl__quick">
                <button
                  v-for="(q, i) in exampleQuestions" :key="i"
                  class="nl__quick-item"
                  @click="ask(q)"
                >{{ q }}</button>
              </div>
              <Button variant="gradient" :loading="thinking" @click="ask()">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                问数
              </Button>
            </div>
          </div>
        </Card>

        <div v-if="thinking" class="nl__thinking">
          <Card>
            <div class="think">
              <div class="think__head">
                <span class="think__pulse" />
                正在生成查询…
              </div>
              <ul class="think__steps">
                <li
                  v-for="(s, i) in (result?.steps ?? ['匹配业务表与字段','生成 SQL','执行 EXPLAIN 试跑','返回结果'])"
                  :key="i"
                  :class="`think__step--${stepStatus[i] || 'pending'}`"
                >
                  <span class="think__num">{{ i + 1 }}</span>
                  <span class="think__text">{{ s }}</span>
                  <span class="think__icon">
                    <span v-if="stepStatus[i] === 'done'" class="dot dot--ok">✓</span>
                    <span v-else-if="stepStatus[i] === 'running'" class="dot dot--run" />
                    <span v-else class="dot dot--idle" />
                  </span>
                </li>
              </ul>
            </div>
          </Card>
        </div>

        <div v-if="result" class="nl__result">
          <Card title="生成的 SQL" class="nl__sql-card">
            <template #header>
              <div style="display:flex;gap:6px;">
                <Button size="sm" variant="ghost" @click="copySQL">复制</Button>
                <Button size="sm" variant="secondary" @click="saveAsMetric">收藏为指标</Button>
              </div>
            </template>
            <pre class="nl__sql"><code>{{ result.sql }}</code></pre>
            <div class="nl__explain">
              <span class="nl__explain-tag">解释</span>
              {{ result.explanation }}
            </div>
          </Card>

          <Card title="执行结果" class="nl__data-card">
            <template #header>
              <div class="nl__chart-tabs">
                <button
                  v-for="t in ['bar','line','table'] as const" :key="t"
                  class="nl__chart-tab" :class="{ 'nl__chart-tab--active': chartType === t }"
                  @click="chartType = t"
                >{{ t === 'bar' ? '柱' : t === 'line' ? '折' : '表' }}</button>
              </div>
            </template>

            <!-- BAR -->
            <div v-if="chartType === 'bar' && result" class="nl__chart">
              <svg viewBox="0 0 600 260" class="nl__svg">
                <defs>
                  <linearGradient id="bar-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color="#4F8AFF" />
                    <stop offset="1" stop-color="#8A5CF7" />
                  </linearGradient>
                </defs>
                <g v-for="(p, i) in chartPoints" :key="i">
                  <rect
                    :x="p.x - 22"
                    :y="p.y"
                    width="44"
                    :height="260 - 30 - p.y"
                    rx="4"
                    fill="url(#bar-grad)"
                    class="nl__bar"
                    :style="{ animationDelay: i * 60 + 'ms' }"
                  >
                    <title>{{ p.lbl }}: {{ p.v.toLocaleString() }}</title>
                  </rect>
                  <text :x="p.x" y="252" text-anchor="middle" class="nl__axis">{{ p.lbl }}</text>
                  <text :x="p.x" :y="p.y - 6" text-anchor="middle" class="nl__val">{{ Math.round(p.v / 1000) }}k</text>
                </g>
                <line x1="50" y1="230" x2="600" y2="230" stroke="currentColor" stroke-opacity="0.15" />
              </svg>
            </div>

            <!-- LINE -->
            <div v-else-if="chartType === 'line' && result" class="nl__chart">
              <svg viewBox="0 0 600 260" class="nl__svg">
                <defs>
                  <linearGradient id="line-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color="#FF6FB3" />
                    <stop offset="1" stop-color="#8A5CF7" />
                  </linearGradient>
                </defs>
                <g v-for="(p, i) in chartPoints" :key="i">
                  <circle :cx="p.x" :cy="p.y" r="4" fill="url(#line-grad)" />
                  <text :x="p.x" y="252" text-anchor="middle" class="nl__axis">{{ p.lbl.slice(5) }}</text>
                </g>
                <path
                  :d="chartPoints.map((p, i) => (i === 0 ? 'M' : 'L') + p.x + ' ' + p.y).join(' ')"
                  fill="none" stroke="url(#line-grad)" stroke-width="2.5"
                  class="nl__line"
                />
                <line x1="50" y1="230" x2="600" y2="230" stroke="currentColor" stroke-opacity="0.15" />
              </svg>
            </div>

            <!-- TABLE -->
            <div v-else class="nl__table-wrap">
              <table class="nl__table">
                <thead>
                  <tr><th v-for="c in result.columns" :key="c">{{ c }}</th></tr>
                </thead>
                <tbody>
                  <tr v-for="(r, i) in result.rows" :key="i">
                    <td v-for="(v, j) in r" :key="j" :class="{ 'nl__td-num': typeof v === 'number' }">
                      {{ typeof v === 'number' ? v.toLocaleString() : v }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <EmptyState
          v-if="!thinking && !result"
          title="在上方输入问题，或点击示例"
          description="如「最近 7 天客单价趋势」「各品类销售额 Top 6」"
        />
      </main>

      <aside class="nl__side">
        <Card title="最近查询" class="nl__hist">
          <ul v-if="sem.history.length" class="nl__hist-list">
            <li v-for="h in sem.history" :key="h.id" @click="ask(h.question)">
              <div class="nl__hist-q">{{ h.question }}</div>
              <div class="nl__hist-meta">
                <span>{{ h.rows }} 行</span>
                <span>·</span>
                <span>{{ h.duration }}ms</span>
                <span>·</span>
                <span>{{ h.createdAt }}</span>
              </div>
            </li>
          </ul>
          <div v-else class="nl__hist-empty">暂无历史</div>
        </Card>

        <Card title="上下文">
          <div class="nl__ctx">
            <div class="nl__ctx-label">已选数据源</div>
            <div v-for="id in dataSourceIds" :key="id" class="nl__ctx-row">
              <span class="dot dot--ok" />
              {{ sem.getDs(id)?.name }}
            </div>
            <div class="nl__ctx-label" style="margin-top: 12px;">可用指标</div>
            <div v-for="m in sem.metrics.slice(0, 3)" :key="m.id" class="nl__ctx-row">
              <span class="nl__ctx-m">{{ m.name }}</span>
            </div>
          </div>
        </Card>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.nl { padding: 24px 28px 60px; max-width: 1480px; margin: 0 auto; }
.nl__head { margin-bottom: 22px; }
.nl__tag {
  display: inline-block;
  font-size: 10.5px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  padding: 3px 8px;
  border-radius: 6px;
  background: var(--gradient-brand);
  color: #fff;
  font-weight: 600;
  margin-bottom: 8px;
}
.nl__head h1 { font-size: 26px; font-weight: 600; letter-spacing: -0.02em; margin-bottom: 6px; }
.nl__head p { color: var(--text-secondary); font-size: 13.5px; }
.nl__head p strong { color: var(--text-primary); }

.nl__body { display: grid; grid-template-columns: 1fr 320px; gap: 16px; }
.nl__main { display: flex; flex-direction: column; gap: 14px; min-width: 0; }

.nl__ask { padding: 18px 20px; }
.nl__ask-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.nl__ask-tags { display: flex; align-items: center; gap: 6px; }
.nl__model-select {
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  border-radius: 6px;
  padding: 3px 8px;
  font-size: 11.5px;
  color: var(--text-secondary);
  outline: none;
}

.nl__ask-input textarea {
  width: 100%;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 12px 14px;
  font-family: inherit;
  font-size: 14px;
  color: var(--text-primary);
  outline: none;
  resize: vertical;
  min-height: 60px;
  transition: border-color var(--t-fast);
}
.nl__ask-input textarea:focus { border-color: var(--accent); }
.nl__ask-actions {
  display: flex; align-items: center; justify-content: space-between;
  margin-top: 10px;
  gap: 12px;
  flex-wrap: wrap;
}
.nl__quick { display: flex; flex-wrap: wrap; gap: 4px; flex: 1; min-width: 0; }
.nl__quick-item {
  font-size: 11.5px;
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--t-fast);
}
.nl__quick-item:hover { color: var(--text-primary); border-color: var(--accent); }

.nl__thinking { animation: fadeIn 240ms cubic-bezier(0.2,0.8,0.2,1); }
.think { padding: 4px; }
.think__head {
  display: inline-flex; align-items: center; gap: 8px;
  font-size: 13px; color: var(--text-primary);
  margin-bottom: 12px;
}
.think__pulse {
  width: 8px; height: 8px; border-radius: 50%;
  background: var(--accent);
  animation: pulse 1.2s ease-in-out infinite;
}
@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.4); opacity: 0.6; }
}
.think__steps { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.think__steps li {
  display: flex; align-items: center; gap: 10px;
  padding: 8px 12px;
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  font-size: 12.5px;
  color: var(--text-secondary);
}
.think__step--done    { border-color: rgba(60,203,127,0.3); color: var(--text-primary); }
.think__step--running { border-color: var(--accent); color: var(--text-primary); }
.think__num {
  width: 18px; height: 18px;
  border-radius: 50%;
  background: var(--bg-base);
  display: grid; place-items: center;
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--text-muted);
}
.think__step--done .think__num    { background: var(--success-soft); color: var(--success); }
.think__step--running .think__num { background: var(--accent-soft); color: var(--accent); }
.think__text { flex: 1; }
.think__icon { width: 14px; height: 14px; }

.dot { width: 6px; height: 6px; border-radius: 50%; }
.dot--idle { background: var(--text-muted); }
.dot--run  { background: var(--accent); animation: pulse 1.2s ease-in-out infinite; }
.dot--ok   { background: var(--success); color: #fff; font-size: 9px; display: grid; place-items: center; width: 14px; height: 14px; }

.nl__result { display: flex; flex-direction: column; gap: 14px; animation: fadeIn 320ms cubic-bezier(0.2,0.8,0.2,1); }
@keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }

.nl__sql-card { padding: 18px 20px; }
.nl__sql {
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 12px 14px;
  font-family: var(--font-mono);
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--text-primary);
  margin: 0;
  overflow-x: auto;
}
.nl__explain {
  margin-top: 10px;
  padding: 8px 12px;
  background: var(--accent-soft);
  border: 1px solid rgba(79,138,255,0.25);
  border-radius: 8px;
  font-size: 12.5px;
  color: var(--text-primary);
}
.nl__explain-tag {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--accent);
  margin-right: 6px;
  letter-spacing: 0.08em;
}

.nl__data-card { padding: 18px 20px; }
.nl__chart-tabs { display: flex; gap: 2px; }
.nl__chart-tab {
  padding: 4px 10px;
  font-size: 11.5px;
  color: var(--text-muted);
  border-radius: 6px;
  cursor: pointer;
  background: transparent;
  transition: all var(--t-fast);
}
.nl__chart-tab:hover { background: var(--bg-hover); color: var(--text-secondary); }
.nl__chart-tab--active { background: var(--accent-soft); color: var(--accent); }

.nl__chart { padding: 8px 0; }
.nl__svg { width: 100%; height: 260px; color: var(--text-muted); }
.nl__bar {
  transform-origin: bottom;
  animation: barUp 600ms cubic-bezier(0.2,0.8,0.2,1) both;
}
@keyframes barUp { from { transform: scaleY(0); } to { transform: scaleY(1); } }
.nl__axis { fill: var(--text-muted); font-size: 10px; font-family: var(--font-mono); }
.nl__val  { fill: var(--text-primary); font-size: 10.5px; font-weight: 600; font-family: var(--font-mono); }
.nl__line {
  stroke-dasharray: 800;
  stroke-dashoffset: 800;
  animation: draw 1s cubic-bezier(0.2,0.8,0.2,1) forwards;
}
@keyframes draw { to { stroke-dashoffset: 0; } }

.nl__table-wrap { overflow-x: auto; border: 1px solid var(--border-subtle); border-radius: 8px; }
.nl__table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
.nl__table th, .nl__table td { padding: 8px 12px; border-bottom: 1px solid var(--border-subtle); text-align: left; }
.nl__table th { background: var(--bg-overlay); font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted); }
.nl__td-num { font-family: var(--font-mono); color: var(--text-primary); }

.nl__side { display: flex; flex-direction: column; gap: 14px; }
.nl__hist-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.nl__hist-list li {
  padding: 8px 10px;
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  cursor: pointer;
  transition: all var(--t-fast);
}
.nl__hist-list li:hover { border-color: var(--accent); background: var(--accent-soft); }
.nl__hist-q { font-size: 12.5px; color: var(--text-primary); margin-bottom: 2px; }
.nl__hist-meta { font-size: 10.5px; color: var(--text-muted); display: flex; gap: 4px; }
.nl__hist-empty { font-size: 12px; color: var(--text-muted); text-align: center; padding: 16px; }

.nl__ctx-label {
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  margin-bottom: 4px;
}
.nl__ctx-row {
  display: flex; align-items: center; gap: 6px;
  padding: 4px 0;
  font-size: 12px;
  color: var(--text-primary);
}
.nl__ctx-m { color: var(--text-secondary); }
</style>
