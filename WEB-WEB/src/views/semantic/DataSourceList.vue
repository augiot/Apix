<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSemanticStore } from '@/stores/semantic'
import Card from '@/components/common/Card.vue'
import Tag from '@/components/common/Tag.vue'
import Button from '@/components/common/Button.vue'
import EmptyState from '@/components/common/EmptyState.vue'

const router = useRouter()
const sem = useSemanticStore()
const showAdd = ref(false)

const newDs = ref({
  name: '', type: 'mysql' as const, host: '', port: 3306,
  database: '', username: '', password: ''
})

function statusVariant(s: string) {
  if (s === 'connected') return 'success'
  if (s === 'syncing')   return 'accent'
  if (s === 'error')     return 'danger'
  return 'default'
}
function statusText(s: string) {
  if (s === 'connected') return '已连接'
  if (s === 'syncing')   return '同步中'
  if (s === 'error')     return '异常'
  return '未连接'
}
function typeText(t: string) {
  return ({ mysql: 'MySQL', postgresql: 'PostgreSQL', clickhouse: 'ClickHouse', doris: 'Doris', sqlite: 'SQLite' } as any)[t] || t
}
function typeColor(t: string) {
  return ({
    mysql: '#00758F', postgresql: '#336791', clickhouse: '#FFCC00',
    doris: '#00A0E9', sqlite: '#003B57'
  } as any)[t] || '#9BA0AC'
}

function submit() {
  if (!newDs.value.name || !newDs.value.host) return
  const id = sem.addDs({
    name: newDs.value.name,
    type: newDs.value.type,
    host: newDs.value.host,
    port: newDs.value.port,
    database: newDs.value.database,
    username: newDs.value.username,
    tables: 0,
    status: 'syncing',
    lastSyncAt: '同步中…',
    owner: '我',
    tags: ['新接入']
  })
  showAdd.value = false
  router.push({ name: 'semantic-ds-edit', params: { id } })
  newDs.value = { name: '', type: 'mysql', host: '', port: 3306, database: '', username: '', password: '' }
}
</script>

<template>
  <div class="ds-list">
    <header class="ds-list__head">
      <div>
        <h1>数据源</h1>
        <p>连接业务数据库，把它们纳入语义层的统一视图。</p>
      </div>
      <Button variant="gradient" @click="showAdd = !showAdd">+ 添加数据源</Button>
    </header>

    <transition name="slide">
      <div v-if="showAdd" class="ds-add">
        <Card title="添加数据源" subtitle="填写连接信息后会自动执行连通性测试与 schema 同步。">
          <div class="ds-add__grid">
            <div class="ds-add__field">
              <label>显示名</label>
              <input v-model="newDs.name" placeholder="例：销售数据仓库" />
            </div>
            <div class="ds-add__field">
              <label>类型</label>
              <select v-model="newDs.type">
                <option value="mysql">MySQL</option>
                <option value="postgresql">PostgreSQL</option>
                <option value="clickhouse">ClickHouse</option>
                <option value="doris">Apache Doris</option>
                <option value="sqlite">SQLite</option>
              </select>
            </div>
            <div class="ds-add__field">
              <label>Host</label>
              <input v-model="newDs.host" placeholder="10.0.3.21" class="mono" />
            </div>
            <div class="ds-add__field">
              <label>Port</label>
              <input v-model.number="newDs.port" type="number" class="mono" />
            </div>
            <div class="ds-add__field">
              <label>数据库</label>
              <input v-model="newDs.database" placeholder="sales_dw" class="mono" />
            </div>
            <div class="ds-add__field">
              <label>用户名</label>
              <input v-model="newDs.username" placeholder="readonly" class="mono" />
            </div>
            <div class="ds-add__field ds-add__field--full">
              <label>密码 <span class="ds-add__hint">写入本地 .env，加密存储</span></label>
              <input v-model="newDs.password" type="password" placeholder="••••••" class="mono" />
            </div>
          </div>
          <footer class="ds-add__foot">
            <Button variant="ghost" size="sm" @click="showAdd = false">取消</Button>
            <Button variant="secondary" size="sm">测试连接</Button>
            <Button variant="gradient" size="sm" @click="submit">保存并开始同步</Button>
          </footer>
        </Card>
      </div>
    </transition>

    <div v-if="!sem.dataSources.length">
      <EmptyState
        title="还没有数据源"
        description="添加一个数据库，Apix 会自动同步 schema 并构建语义模型。"
      >
        <Button variant="gradient" @click="showAdd = true">添加第一个数据源</Button>
      </EmptyState>
    </div>

    <div v-else class="ds-list__grid stagger">
      <Card
        v-for="ds in sem.dataSources" :key="ds.id"
        class="ds-card" @click="router.push({ name: 'semantic-ds-edit', params: { id: ds.id } })"
      >
        <div class="ds-card__head">
          <div class="ds-card__icon" :style="{ background: typeColor(ds.type) + '22', color: typeColor(ds.type) }">
            {{ typeText(ds.type).slice(0, 1) }}
          </div>
          <div class="ds-card__title">
            <div class="ds-card__name">
              {{ ds.name }}
              <Tag :variant="statusVariant(ds.status) as any" size="sm">
                {{ statusText(ds.status) }}
              </Tag>
            </div>
            <div class="ds-card__type">{{ typeText(ds.type) }} · {{ ds.host }}:{{ ds.port }}</div>
          </div>
        </div>

        <div class="ds-card__db">
          <span class="ds-card__db-label">DB</span>
          <span class="ds-card__db-v">{{ ds.database }}</span>
        </div>

        <div class="ds-card__stats">
          <div>
            <div class="ds-card__stat-v">{{ ds.tables }}</div>
            <div class="ds-card__stat-l">业务表</div>
          </div>
          <div>
            <div class="ds-card__stat-v">—</div>
            <div class="ds-card__stat-l">指标</div>
          </div>
          <div>
            <div class="ds-card__stat-v">—</div>
            <div class="ds-card__stat-l">查询/天</div>
          </div>
        </div>

        <div class="ds-card__tags">
          <span v-for="t in ds.tags" :key="t" class="ds-card__tag">{{ t }}</span>
          <span class="ds-card__tag ds-card__tag--owner">@{{ ds.owner }}</span>
        </div>

        <footer class="ds-card__foot">
          <span>最近同步 · {{ ds.lastSyncAt }}</span>
        </footer>
      </Card>
    </div>
  </div>
</template>

<style scoped>
.ds-list { padding: 24px 28px 60px; max-width: 1480px; margin: 0 auto; }
.ds-list__head { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 22px; gap: 16px; }
.ds-list__head h1 { font-size: 22px; font-weight: 600; letter-spacing: -0.02em; margin-bottom: 4px; }
.ds-list__head p { color: var(--text-secondary); font-size: 13px; }

.ds-add { margin-bottom: 18px; }
.ds-add__grid {
  display: grid;
  grid-template-columns: 1fr 1fr 2fr 0.7fr 1fr 1fr;
  gap: 10px;
  margin-bottom: 14px;
}
.ds-add__field { display: flex; flex-direction: column; gap: 4px; }
.ds-add__field--full { grid-column: 1 / -1; }
.ds-add__field label { font-size: 11.5px; color: var(--text-secondary); }
.ds-add__field input,
.ds-add__field select {
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  padding: 7px 10px;
  font-size: 13px;
  color: var(--text-primary);
  outline: none;
  transition: border-color var(--t-fast);
}
.ds-add__field input:focus,
.ds-add__field select:focus { border-color: var(--accent); }
.ds-add__field .mono { font-family: var(--font-mono); }
.ds-add__hint { color: var(--text-muted); font-size: 11px; margin-left: 4px; }
.ds-add__foot { display: flex; gap: 8px; justify-content: flex-end; }

.ds-list__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 14px;
}
.ds-card { padding: 18px 20px; cursor: pointer; }
.ds-card__head { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.ds-card__icon {
  width: 40px; height: 40px;
  border-radius: 10px;
  display: grid; place-items: center;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 16px;
}
.ds-card__name {
  display: flex; align-items: center; gap: 6px;
  font-family: var(--font-display);
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 2px;
}
.ds-card__type { font-family: var(--font-mono); font-size: 11px; color: var(--text-muted); }

.ds-card__db {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 4px 8px;
  border-radius: 6px;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  font-family: var(--font-mono);
  font-size: 11.5px;
  margin-bottom: 10px;
}
.ds-card__db-label { color: var(--text-muted); }
.ds-card__db-v { color: var(--text-primary); }

.ds-card__stats {
  display: grid; grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  padding: 10px 0;
  border-top: 1px dashed var(--border-subtle);
  border-bottom: 1px dashed var(--border-subtle);
  margin-bottom: 10px;
}
.ds-card__stat-v {
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}
.ds-card__stat-l { font-size: 10.5px; color: var(--text-muted); }

.ds-card__tags { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 10px; }
.ds-card__tag {
  font-size: 10.5px;
  padding: 2px 7px;
  border-radius: 5px;
  background: var(--bg-overlay);
  color: var(--text-secondary);
  border: 1px solid var(--border-subtle);
}
.ds-card__tag--owner {
  background: var(--accent-soft);
  color: var(--accent);
  border-color: rgba(79,138,255,0.25);
}
.ds-card__foot { font-size: 11px; color: var(--text-muted); }

.slide-enter-active, .slide-leave-active { transition: all 200ms cubic-bezier(0.2, 0.8, 0.2, 1); }
.slide-enter-from, .slide-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
