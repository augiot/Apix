<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSemanticStore } from '@/stores/semantic'
import Card from '@/components/common/Card.vue'
import Tag from '@/components/common/Tag.vue'
import Button from '@/components/common/Button.vue'

const route = useRoute()
const router = useRouter()
const sem = useSemanticStore()
const id = computed(() => route.params.id as string)
const ds = computed(() => sem.getDs(id.value))
const tables = computed(() => sem.tables.filter(t => t.dsId === id.value))

function typeText(t: string) {
  return ({ mysql: 'MySQL', postgresql: 'PostgreSQL', clickhouse: 'ClickHouse', doris: 'Doris', sqlite: 'SQLite' } as any)[t] || t
}
</script>

<template>
  <div v-if="ds" class="ds-edit">
    <header class="ds-edit__head">
      <Button size="sm" variant="ghost" @click="router.push('/semantic/datasources')">← 数据源</Button>
      <div class="ds-edit__title">
        <h1>{{ ds.name }}</h1>
        <div class="ds-edit__sub">
          <Tag variant="accent" size="sm">{{ typeText(ds.type) }}</Tag>
          <code>{{ ds.host }}:{{ ds.port }} / {{ ds.database }}</code>
        </div>
      </div>
      <div class="ds-edit__actions">
        <Button size="sm" variant="secondary">编辑连接</Button>
        <Button size="sm" variant="ghost">测试连接</Button>
        <Button size="sm" variant="gradient">同步 Schema</Button>
      </div>
    </header>

    <section class="ds-edit__stats stagger">
      <Card class="stat">
        <div class="stat__v">{{ ds.tables }}</div>
        <div class="stat__l">表</div>
      </Card>
      <Card class="stat">
        <div class="stat__v">{{ tables.reduce((acc, t) => acc + t.columns.length, 0) }}</div>
        <div class="stat__l">字段</div>
      </Card>
      <Card class="stat">
        <div class="stat__v">{{ tables.reduce((acc, t) => acc + t.foreignKeys.length, 0) }}</div>
        <div class="stat__l">外键关系</div>
      </Card>
      <Card class="stat">
        <div class="stat__v">—</div>
        <div class="stat__l">指标</div>
      </Card>
    </section>

    <section class="ds-edit__section">
      <div class="ds-edit__section-head">
        <h2>业务表</h2>
        <p>已被纳入语义模型的表。点击进入字段详情，或拖入新表。</p>
      </div>
      <div class="tables-list stagger">
        <Card v-for="t in tables" :key="t.id" class="t-card" @click="router.push('/semantic/models')">
          <div class="t-card__head">
            <code class="t-card__name">{{ t.name }}</code>
            <Tag size="sm" variant="accent">{{ t.alias }}</Tag>
            <span class="t-card__pk">PK: {{ t.primaryKey.join(', ') }}</span>
          </div>
          <p class="t-card__desc">{{ t.description }}</p>
          <div class="t-card__cols">
            <div v-for="c in t.columns.slice(0, 8)" :key="c.name" class="t-card__col">
              <span class="t-card__col-type" :class="`t-card__col-type--${c.type}`">{{ c.type }}</span>
              <span class="t-card__col-name">{{ c.name }}</span>
              <span class="t-card__col-alias">{{ c.alias }}</span>
            </div>
            <div v-if="t.columns.length > 8" class="t-card__col t-card__col--more">+ {{ t.columns.length - 8 }} more</div>
          </div>
          <div v-if="t.foreignKeys.length" class="t-card__fks">
            <span>关联：</span>
            <code v-for="fk in t.foreignKeys" :key="fk.column">{{ fk.column }} → {{ fk.refTable }}.{{ fk.refColumn }}</code>
          </div>
        </Card>
        <Card class="t-card t-card--add">
          <div>
            <div class="t-card__add-icon">+</div>
            <div>拖入更多表到业务模型</div>
            <div class="t-card__add-sub">从 {{ tables.length }} 张已同步表中选择</div>
          </div>
        </Card>
      </div>
    </section>
  </div>
  <div v-else style="padding:40px;">数据源不存在</div>
</template>

<style scoped>
.ds-edit { padding: 24px 28px 60px; max-width: 1480px; margin: 0 auto; }
.ds-edit__head {
  display: flex; align-items: center; gap: 14px;
  margin-bottom: 22px;
}
.ds-edit__title { flex: 1; }
.ds-edit__title h1 { font-size: 22px; font-weight: 600; letter-spacing: -0.02em; }
.ds-edit__sub { display: flex; align-items: center; gap: 8px; margin-top: 4px; font-size: 12px; color: var(--text-muted); }
.ds-edit__sub code { font-family: var(--font-mono); }
.ds-edit__actions { display: flex; gap: 6px; }

.ds-edit__stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 22px;
}
.stat { padding: 14px 16px; }
.stat__v {
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 600;
  color: var(--text-primary);
}
.stat__l { font-size: 11.5px; color: var(--text-muted); margin-top: 2px; }

.ds-edit__section { margin-top: 22px; }
.ds-edit__section-head h2 {
  font-size: 16px; font-weight: 600; margin-bottom: 4px;
  color: var(--text-primary);
}
.ds-edit__section-head p { font-size: 12.5px; color: var(--text-secondary); margin-bottom: 12px; }

.tables-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 14px;
}
.t-card { padding: 16px 18px; cursor: pointer; }
.t-card__head { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; flex-wrap: wrap; }
.t-card__name { font-family: var(--font-mono); font-size: 13px; color: var(--text-primary); font-weight: 600; }
.t-card__pk { margin-left: auto; font-size: 10.5px; color: var(--text-muted); font-family: var(--font-mono); }
.t-card__desc { font-size: 12px; color: var(--text-secondary); margin-bottom: 10px; }
.t-card__cols {
  display: flex; flex-direction: column; gap: 3px;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  padding: 6px 8px;
  margin-bottom: 10px;
}
.t-card__col { display: grid; grid-template-columns: 60px 1fr 1fr; gap: 6px; align-items: center; font-size: 11px; }
.t-card__col-type {
  font-family: var(--font-mono);
  font-size: 9.5px;
  text-transform: uppercase;
  padding: 1px 4px;
  border-radius: 3px;
  background: var(--bg-overlay);
  color: var(--text-muted);
  text-align: center;
}
.t-card__col-type--string  { background: rgba(79,138,255,0.15); color: #6BA0FF; }
.t-card__col-type--number  { background: rgba(60,203,127,0.15); color: var(--success); }
.t-card__col-type--date    { background: rgba(245,180,84,0.15); color: var(--warning); }
.t-card__col-type--boolean { background: rgba(255,111,179,0.15); color: var(--pink); }
.t-card__col-type--enum    { background: rgba(138,92,247,0.15); color: var(--purple); }
.t-card__col-name { font-family: var(--font-mono); color: var(--text-primary); }
.t-card__col-alias { color: var(--text-muted); font-size: 10.5px; }
.t-card__col--more { color: var(--text-muted); padding: 2px 0; }
.t-card__fks { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 11px; color: var(--text-muted); }
.t-card__fks code {
  font-family: var(--font-mono);
  font-size: 10.5px;
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--bg-overlay);
  color: var(--accent);
}

.t-card--add {
  display: flex; align-items: center; justify-content: center;
  border-style: dashed;
  border-color: var(--border-strong);
  text-align: center;
  min-height: 200px;
  color: var(--text-muted);
}
.t-card--add:hover { color: var(--text-primary); }
.t-card__add-icon {
  font-size: 28px;
  width: 44px; height: 44px;
  border-radius: 50%;
  background: var(--bg-overlay);
  border: 1px dashed var(--border-strong);
  display: grid; place-items: center;
  margin: 0 auto 8px;
}
.t-card__add-sub { font-size: 11px; margin-top: 4px; }
</style>
