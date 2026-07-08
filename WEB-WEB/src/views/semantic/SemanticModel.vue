<script setup lang="ts">
import { ref, computed } from 'vue'
import { useSemanticStore } from '@/stores/semantic'
import Card from '@/components/common/Card.vue'
import Tag from '@/components/common/Tag.vue'
import Button from '@/components/common/Button.vue'
import Input from '@/components/common/Input.vue'

const sem = useSemanticStore()
const selectedId = ref(sem.tables[0]?.id)
const table = computed(() => sem.getTable(selectedId.value!))
const editCol = ref<string | null>(null)
const editVal = ref('')

function startEdit(name: string, alias: string) {
  editCol.value = name
  editVal.value = alias
}
function saveEdit() {
  if (!table.value || !editCol.value) return
  const c = table.value.columns.find(c => c.name === editCol.value)
  if (c) c.alias = editVal.value
  editCol.value = null
}
</script>

<template>
  <div class="sm">
    <header class="sm__head">
      <div>
        <h1>语义模型</h1>
        <p>为字段补充业务口径：别名、口径描述、关联关系。这些信息将作为 NL2SQL 的"事实基础"。</p>
      </div>
      <Button variant="gradient">+ 新建业务域</Button>
    </header>

    <div class="sm__body">
      <aside class="sm__tables">
        <div class="sm__h">业务表 · {{ sem.tables.length }}</div>
        <ul class="sm__tables-list">
          <li
            v-for="t in sem.tables" :key="t.id"
            :class="{ active: t.id === selectedId }"
            @click="selectedId = t.id"
          >
            <div class="sm__t-name">
              <code>{{ t.name }}</code>
              <Tag size="sm" variant="accent">{{ t.alias }}</Tag>
            </div>
            <div class="sm__t-sub">{{ t.columns.length }} 字段 · {{ t.foreignKeys.length }} 关联</div>
          </li>
        </ul>
      </aside>

      <section v-if="table" class="sm__detail">
        <header class="sm__detail-head">
          <div>
            <h2>
              <code>{{ table.name }}</code>
              <span class="sm__alias">{{ table.alias }}</span>
            </h2>
            <p>{{ table.description }}</p>
          </div>
          <div class="sm__detail-meta">
            <Tag size="sm">主键 · {{ table.primaryKey.join(', ') }}</Tag>
            <Tag v-if="table.partitions?.length" size="sm">分区 · {{ table.partitions.join(', ') }}</Tag>
          </div>
        </header>

        <Card title="字段元信息" subtitle="LLM 在生成 SQL 时会引用这些别名与口径。">
          <table class="sm__table">
            <thead>
              <tr>
                <th>字段</th>
                <th>类型</th>
                <th>业务别名</th>
                <th>口径描述</th>
                <th>枚举值</th>
                <th>必填</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in table.columns" :key="c.name">
                <td><code class="sm__col-name">{{ c.name }}</code></td>
                <td>
                  <span class="sm__type" :class="`sm__type--${c.type}`">{{ c.type }}</span>
                </td>
                <td>
                  <div v-if="editCol === c.name" class="sm__edit">
                    <input v-model="editVal" @keydown.enter="saveEdit" @keydown.esc="editCol = null" />
                  </div>
                  <span v-else class="sm__alias-cell" @click="startEdit(c.name, c.alias)">
                    {{ c.alias }}
                  </span>
                </td>
                <td class="sm__desc-cell">{{ c.description || '—' }}</td>
                <td>
                  <div v-if="c.enumValues" class="sm__enum">
                    <span v-for="v in c.enumValues" :key="v" class="sm__enum-item">{{ v }}</span>
                  </div>
                  <span v-else class="sm__na">—</span>
                </td>
                <td>
                  <span :class="['sm__nullable', c.nullable ? 'sm__nullable--yes' : 'sm__nullable--no']">
                    {{ c.nullable ? 'YES' : 'NO' }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </Card>

        <Card title="关联关系" subtitle="定义 join 条件，LLM 在跨表查询时自动应用。">
          <div v-if="table.foreignKeys.length" class="sm__fks">
            <div v-for="fk in table.foreignKeys" :key="fk.column" class="sm__fk">
              <code>{{ table.name }}.{{ fk.column }}</code>
              <span>→</span>
              <code>{{ fk.refTable }}.{{ fk.refColumn }}</code>
              <Button size="sm" variant="ghost">编辑</Button>
            </div>
          </div>
          <div v-else class="sm__fks-empty">该表暂无外键。可在右侧 <strong>添加关联</strong>。</div>
          <Button size="sm" variant="secondary" class="sm__fk-add">+ 添加关联</Button>
        </Card>
      </section>
    </div>
  </div>
</template>

<style scoped>
.sm { padding: 24px 28px 60px; max-width: 1480px; margin: 0 auto; }
.sm__head { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 22px; gap: 16px; }
.sm__head h1 { font-size: 22px; font-weight: 600; letter-spacing: -0.02em; margin-bottom: 4px; }
.sm__head p { color: var(--text-secondary); font-size: 13px; }

.sm__body { display: grid; grid-template-columns: 280px 1fr; gap: 16px; }

.sm__tables {
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 14px 12px;
  height: fit-content;
}
.sm__h {
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-muted);
  padding: 0 8px 8px;
}
.sm__tables-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.sm__tables-list li {
  padding: 8px 10px;
  border-radius: 8px;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all var(--t-fast);
}
.sm__tables-list li:hover { background: var(--bg-hover); }
.sm__tables-list li.active { background: var(--accent-soft); border-color: rgba(79,138,255,0.25); }
.sm__t-name { display: flex; align-items: center; gap: 6px; margin-bottom: 2px; }
.sm__t-name code { font-family: var(--font-mono); font-size: 12.5px; color: var(--text-primary); }
.sm__t-sub { font-size: 10.5px; color: var(--text-muted); }

.sm__detail-head { margin-bottom: 16px; }
.sm__detail-head h2 { font-size: 18px; font-weight: 600; margin-bottom: 4px; display: flex; align-items: center; gap: 8px; }
.sm__detail-head h2 code { font-family: var(--font-mono); font-size: 16px; color: var(--accent); }
.sm__alias { color: var(--text-secondary); font-size: 13px; font-weight: 400; }
.sm__detail-head p { color: var(--text-secondary); font-size: 12.5px; }
.sm__detail-meta { display: flex; gap: 6px; margin-top: 8px; }

.sm__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
}
.sm__table th {
  text-align: left;
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  padding: 8px 10px;
  border-bottom: 1px solid var(--border-subtle);
}
.sm__table td {
  padding: 8px 10px;
  border-bottom: 1px solid var(--border-subtle);
  vertical-align: top;
}
.sm__col-name { font-family: var(--font-mono); color: var(--text-primary); font-size: 12px; }
.sm__type {
  display: inline-block;
  font-family: var(--font-mono);
  font-size: 9.5px;
  text-transform: uppercase;
  padding: 2px 6px;
  border-radius: 4px;
  background: var(--bg-overlay);
  color: var(--text-secondary);
  letter-spacing: 0.04em;
}
.sm__type--string  { background: rgba(79,138,255,0.15); color: #6BA0FF; }
.sm__type--number  { background: rgba(60,203,127,0.15); color: var(--success); }
.sm__type--date    { background: rgba(245,180,84,0.15); color: var(--warning); }
.sm__type--boolean { background: rgba(255,111,179,0.15); color: var(--pink); }
.sm__type--enum    { background: rgba(138,92,247,0.15); color: var(--purple); }

.sm__alias-cell {
  cursor: text;
  padding: 2px 6px;
  border-radius: 4px;
  transition: background var(--t-fast);
}
.sm__alias-cell:hover { background: var(--bg-hover); }
.sm__edit input {
  width: 100%;
  background: var(--bg-input);
  border: 1px solid var(--accent);
  border-radius: 5px;
  padding: 4px 7px;
  font-size: 12.5px;
  color: var(--text-primary);
  outline: none;
}
.sm__desc-cell { color: var(--text-secondary); font-size: 12px; max-width: 320px; }
.sm__enum { display: flex; flex-wrap: wrap; gap: 3px; }
.sm__enum-item {
  font-family: var(--font-mono);
  font-size: 10px;
  padding: 1px 5px;
  border-radius: 3px;
  background: var(--bg-overlay);
  color: var(--text-secondary);
  border: 1px solid var(--border-subtle);
}
.sm__na { color: var(--text-muted); }
.sm__nullable {
  font-family: var(--font-mono);
  font-size: 10.5px;
  padding: 1px 6px;
  border-radius: 4px;
}
.sm__nullable--yes { background: var(--warning-soft); color: var(--warning); }
.sm__nullable--no  { background: var(--success-soft); color: var(--success); }

.sm__fks { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
.sm__fk {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 12px;
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  font-size: 12.5px;
}
.sm__fk code { font-family: var(--font-mono); color: var(--accent); font-size: 12px; }
.sm__fk > span { color: var(--text-muted); }
.sm__fk button { margin-left: auto; }
.sm__fks-empty { font-size: 12.5px; color: var(--text-muted); padding: 8px 0 12px; }
.sm__fk-add { margin-top: 4px; }
</style>
