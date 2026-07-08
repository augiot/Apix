<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSemanticStore } from '@/stores/semantic'
import Card from '@/components/common/Card.vue'
import Tag from '@/components/common/Tag.vue'
import Button from '@/components/common/Button.vue'
import { useGlobalStore } from '@/stores/global'

const route = useRoute()
const router = useRouter()
const sem = useSemanticStore()
const global_ = useGlobalStore()
const id = computed(() => route.params.id as string)
const editing = id.value !== 'new'

const m = ref({
  id: editing ? id.value : '',
  name: '',
  code: '',
  description: '',
  category: '销售',
  owner: '数据团队',
  type: 'sum' as 'sum' | 'count' | 'avg' | 'max' | 'min' | 'ratio' | 'custom',
  sql: 'SELECT dt, SUM(amount) AS gmv\nFROM orders\nWHERE status IN (\'paid\',\'shipped\',\'done\')\nGROUP BY dt\nORDER BY dt DESC',
  sourceTable: 'orders',
  sourceColumns: ['amount','status','dt'],
  refresh: 'daily' as 'realtime' | 'hourly' | 'daily' | 'weekly',
  unit: '元'
})

if (editing) {
  const exist = sem.getMetric(id.value)
  if (exist) Object.assign(m.value, exist)
}

const result = ref<{ columns: string[]; rows: any[][] } | null>(null)
const running = ref(false)

async function run() {
  if (!m.value.sql.trim()) return
  running.value = true
  result.value = null
  await new Promise(r => setTimeout(r, 800))
  result.value = {
    columns: ['dt', 'gmv'],
    rows: [
      ['2026-07-01', 1245.6],
      ['2026-07-02', 1320.4],
      ['2026-07-03', 1180.2],
      ['2026-07-04', 1502.8],
      ['2026-07-05', 1742.1],
      ['2026-07-06', 1611.7],
      ['2026-07-07', 1823.3]
    ]
  }
  running.value = false
  global_.toast('查询完成 · 7 行', 'success')
}

function save() {
  if (!m.value.name) { global_.toast('请填写名称', 'warning'); return }
  if (editing) {
    sem.updateMetric(m.value.id, m.value)
    global_.toast('已保存', 'success')
  } else {
    sem.addMetric({
      name: m.value.name, code: m.value.code || m.value.name,
      description: m.value.description, category: m.value.category,
      owner: m.value.owner, type: m.value.type, sql: m.value.sql,
      sourceTable: m.value.sourceTable, sourceColumns: m.value.sourceColumns,
      refresh: m.value.refresh, unit: m.value.unit
    })
    global_.toast('已新建指标', 'success')
  }
  router.push('/semantic/metrics')
}
</script>

<template>
  <div class="me">
    <header class="me__head">
      <Button size="sm" variant="ghost" @click="router.push('/semantic/metrics')">← 指标列表</Button>
      <div class="me__title">
        <h1>{{ editing ? '编辑指标' : '新建指标' }}</h1>
        <div class="me__sub">填写 SQL 表达式、绑定字段；右侧即时执行看结果。</div>
      </div>
      <div class="me__actions">
        <Button size="sm" variant="secondary">取消</Button>
        <Button size="sm" variant="ghost" @click="run" :loading="running">运行</Button>
        <Button size="sm" variant="gradient" @click="save">保存</Button>
      </div>
    </header>

    <div class="me__body">
      <section class="me__form">
        <Card title="基础信息">
          <div class="form-grid">
            <div class="field">
              <label>名称</label>
              <input v-model="m.name" placeholder="例：日销售 GMV" />
            </div>
            <div class="field">
              <label>代码（英文唯一标识）</label>
              <input v-model="m.code" placeholder="sales.gmv.daily" class="mono" />
            </div>
            <div class="field field--full">
              <label>业务描述</label>
              <textarea v-model="m.description" rows="2" placeholder="给 LLM 看的口径说明"></textarea>
            </div>
            <div class="field">
              <label>分类</label>
              <select v-model="m.category">
                <option>销售</option><option>用户</option><option>订单</option><option>商品</option><option>财务</option>
              </select>
            </div>
            <div class="field">
              <label>负责人</label>
              <input v-model="m.owner" />
            </div>
            <div class="field">
              <label>聚合方式</label>
              <select v-model="m.type">
                <option value="sum">SUM 求和</option>
                <option value="count">COUNT 计数</option>
                <option value="avg">AVG 平均</option>
                <option value="max">MAX 最大</option>
                <option value="min">MIN 最小</option>
                <option value="ratio">RATIO 占比</option>
                <option value="custom">CUSTOM 自定义</option>
              </select>
            </div>
            <div class="field">
              <label>刷新频率</label>
              <select v-model="m.refresh">
                <option value="realtime">实时</option>
                <option value="hourly">每小时</option>
                <option value="daily">每天</option>
                <option value="weekly">每周</option>
              </select>
            </div>
            <div class="field">
              <label>单位</label>
              <input v-model="m.unit" placeholder="元 / 人 / %" />
            </div>
            <div class="field">
              <label>主表</label>
              <select v-model="m.sourceTable">
                <option v-for="t in sem.tables" :key="t.id" :value="t.name">{{ t.name }} · {{ t.alias }}</option>
              </select>
            </div>
          </div>
        </Card>

        <Card title="SQL 表达式" subtitle="支持模板变量 ${table.column}，会自动绑定语义模型。">
          <div class="sql-editor">
            <div class="sql-editor__head">
              <span class="sql-editor__lang">SQL</span>
              <Tag size="sm" variant="success">语法已校验</Tag>
              <button class="sql-editor__btn">格式化</button>
              <button class="sql-editor__btn">参数化</button>
            </div>
            <textarea
              v-model="m.sql"
              class="sql-editor__area"
              spellcheck="false"
            />
          </div>
          <div class="me__vars">
            <span>引用语义模型：</span>
            <code v-for="c in m.sourceColumns" :key="c">{{ c }}</code>
            <button class="me__vars-add">+ 字段</button>
          </div>
        </Card>
      </section>

      <aside class="me__preview">
        <Card title="即时执行" subtitle="默认 LIMIT 1000 行，SELECT only">
          <div class="me__run-row">
            <Button variant="gradient" size="sm" :loading="running" @click="run">▶ 运行</Button>
            <span class="me__run-meta">预计 1.2s</span>
          </div>

          <div v-if="result" class="me__result">
            <div class="me__result-meta">
              <span><b>{{ result.rows.length }}</b> 行</span>
              <span>·  240 ms</span>
            </div>
            <div class="me__table-wrap">
              <table class="me__table">
                <thead>
                  <tr><th v-for="c in result.columns" :key="c">{{ c }}</th></tr>
                </thead>
                <tbody>
                  <tr v-for="(r, i) in result.rows" :key="i">
                    <td v-for="(v, j) in r" :key="j" :class="{ 'me__td-num': typeof v === 'number' }">
                      {{ typeof v === 'number' ? v.toLocaleString() : v }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div v-else class="me__result-empty">点击"运行"以执行 SQL 并预览结果。</div>
        </Card>

        <Card title="使用情况" class="me__usage">
          <div class="me__usage-item">
            <span>被引用</span>
            <b>0</b>
          </div>
          <div class="me__usage-item">
            <span>被订阅</span>
            <b>0</b>
          </div>
          <div class="me__usage-item">
            <span>近 7 天查询</span>
            <b>—</b>
          </div>
        </Card>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.me { padding: 24px 28px 60px; max-width: 1480px; margin: 0 auto; }
.me__head { display: flex; align-items: center; gap: 14px; margin-bottom: 22px; }
.me__title { flex: 1; }
.me__title h1 { font-size: 22px; font-weight: 600; letter-spacing: -0.02em; }
.me__sub { font-size: 12.5px; color: var(--text-secondary); }
.me__actions { display: flex; gap: 6px; }

.me__body { display: grid; grid-template-columns: 1.6fr 1fr; gap: 16px; }
.me__form { display: flex; flex-direction: column; gap: 14px; }

.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.field { display: flex; flex-direction: column; gap: 4px; }
.field--full { grid-column: 1 / -1; }
.field label { font-size: 11.5px; color: var(--text-secondary); }
.field input, .field select, .field textarea {
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  padding: 8px 10px;
  font-size: 13px;
  color: var(--text-primary);
  font-family: inherit;
  outline: none;
  transition: border-color var(--t-fast);
}
.field input:focus, .field select:focus, .field textarea:focus { border-color: var(--accent); }
.field .mono { font-family: var(--font-mono); }

.sql-editor {
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  overflow: hidden;
  background: var(--bg-input);
}
.sql-editor__head {
  display: flex; align-items: center; gap: 8px;
  padding: 6px 10px;
  background: var(--bg-overlay);
  border-bottom: 1px solid var(--border-subtle);
  font-size: 11px;
}
.sql-editor__lang { font-family: var(--font-mono); color: var(--accent); font-weight: 600; }
.sql-editor__btn {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 4px;
  color: var(--text-muted);
  background: var(--bg-base);
  border: 1px solid var(--border-subtle);
  cursor: pointer;
}
.sql-editor__btn:hover { color: var(--text-primary); }
.sql-editor__area {
  width: 100%;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 12.5px;
  line-height: 1.6;
  padding: 12px 14px;
  resize: vertical;
  min-height: 180px;
}

.me__vars { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; margin-top: 10px; font-size: 11.5px; color: var(--text-muted); }
.me__vars code {
  font-family: var(--font-mono);
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--accent-soft);
  color: var(--accent);
  border: 1px solid rgba(79,138,255,0.25);
}
.me__vars-add {
  font-size: 11px; padding: 2px 7px; border-radius: 4px;
  background: var(--bg-overlay); color: var(--text-muted);
  border: 1px dashed var(--border-strong);
  cursor: pointer;
}

.me__preview { display: flex; flex-direction: column; gap: 14px; }
.me__run-row { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
.me__run-meta { font-size: 11.5px; color: var(--text-muted); }

.me__result { display: flex; flex-direction: column; gap: 8px; }
.me__result-meta { font-size: 11.5px; color: var(--text-muted); display: flex; gap: 4px; }
.me__result-meta b { color: var(--text-primary); }
.me__table-wrap { overflow-x: auto; border: 1px solid var(--border-subtle); border-radius: 8px; }
.me__table { width: 100%; border-collapse: collapse; font-size: 12px; }
.me__table th, .me__table td {
  padding: 6px 10px;
  border-bottom: 1px solid var(--border-subtle);
  text-align: left;
}
.me__table th { background: var(--bg-overlay); font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted); }
.me__td-num { font-family: var(--font-mono); color: var(--text-primary); }

.me__result-empty {
  padding: 30px 12px;
  text-align: center;
  font-size: 12px;
  color: var(--text-muted);
  background: var(--bg-overlay);
  border: 1px dashed var(--border-subtle);
  border-radius: 8px;
}

.me__usage { }
.me__usage-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: 7px 0;
  font-size: 12.5px;
  color: var(--text-secondary);
  border-bottom: 1px dashed var(--border-subtle);
}
.me__usage-item:last-child { border-bottom: none; }
.me__usage-item b { color: var(--text-primary); font-family: var(--font-display); }
</style>
