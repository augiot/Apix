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
const filter = ref<'all' | 'sum' | 'count' | 'avg' | 'ratio' | 'custom'>('all')

const types = [
  { id: 'all',    label: '全部' },
  { id: 'sum',    label: '求和' },
  { id: 'count',  label: '计数' },
  { id: 'avg',    label: '平均' },
  { id: 'ratio',  label: '占比' },
  { id: 'custom', label: '自定义' }
]

const list = () => filter.value === 'all' ? sem.metrics : sem.metrics.filter(m => m.type === filter.value)
</script>

<template>
  <div class="ml">
    <header class="ml__head">
      <div>
        <h1>指标管理</h1>
        <p>在语义模型之上定义业务指标，自动预编译、即时执行。</p>
      </div>
      <Button variant="gradient" @click="router.push({ name: 'semantic-metric-edit', params: { id: 'new' } })">+ 新建指标</Button>
    </header>

    <div class="ml__filters">
      <button
        v-for="t in types" :key="t.id"
        class="ml__filter" :class="{ 'ml__filter--active': filter === t.id }"
        @click="filter = t.id as any"
      >{{ t.label }}</button>
      <div class="ml__filter-meta">
        共 {{ list().length }} 个指标
      </div>
    </div>

    <div v-if="!list().length">
      <EmptyState title="还没有指标" description="从语义模型创建业务指标，一行 SQL 即可。">
        <Button variant="gradient">新建指标</Button>
      </EmptyState>
    </div>

    <div v-else class="ml__grid stagger">
      <Card v-for="m in list()" :key="m.id" class="m-card" @click="router.push({ name: 'semantic-metric-edit', params: { id: m.id } })">
        <div class="m-card__head">
          <div class="m-card__type" :class="`m-card__type--${m.type}`">{{ m.type.toUpperCase() }}</div>
          <Tag size="sm">{{ m.category }}</Tag>
          <Tag size="sm" variant="accent">{{ m.refresh }}</Tag>
        </div>
        <h3 class="m-card__name">{{ m.name }}</h3>
        <code class="m-card__code">{{ m.code }}</code>
        <p class="m-card__desc">{{ m.description }}</p>
        <div class="m-card__sql">{{ m.sql }}</div>
        <footer class="m-card__foot">
          <span class="m-card__owner">@{{ m.owner }}</span>
          <span class="m-card__updated">{{ m.updatedAt }}</span>
        </footer>
      </Card>
    </div>
  </div>
</template>

<style scoped>
.ml { padding: 24px 28px 60px; max-width: 1480px; margin: 0 auto; }
.ml__head { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 18px; gap: 16px; }
.ml__head h1 { font-size: 22px; font-weight: 600; letter-spacing: -0.02em; margin-bottom: 4px; }
.ml__head p { color: var(--text-secondary); font-size: 13px; }

.ml__filters {
  display: flex; align-items: center; gap: 4px;
  margin-bottom: 18px;
  padding: 4px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  width: fit-content;
}
.ml__filter {
  padding: 5px 12px;
  font-size: 12.5px;
  color: var(--text-muted);
  border-radius: 7px;
  cursor: pointer;
  transition: all var(--t-fast);
}
.ml__filter:hover { color: var(--text-primary); }
.ml__filter--active {
  background: var(--accent-soft);
  color: var(--accent);
}
.ml__filter-meta {
  margin-left: 12px;
  font-size: 11.5px;
  color: var(--text-muted);
}

.ml__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 14px;
}
.m-card { padding: 18px 20px; cursor: pointer; }
.m-card__head { display: flex; align-items: center; gap: 6px; margin-bottom: 8px; }
.m-card__type {
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.1em;
  padding: 2px 6px;
  border-radius: 4px;
  background: var(--bg-overlay);
  color: var(--text-muted);
  border: 1px solid var(--border-subtle);
}
.m-card__type--sum    { background: rgba(79,138,255,0.15); color: #6BA0FF; }
.m-card__type--count  { background: rgba(60,203,127,0.15); color: var(--success); }
.m-card__type--avg    { background: rgba(245,180,84,0.15); color: var(--warning); }
.m-card__type--ratio  { background: rgba(255,111,179,0.15); color: var(--pink); }
.m-card__type--custom { background: rgba(138,92,247,0.15); color: var(--purple); }

.m-card__name {
  font-family: var(--font-display);
  font-size: 14.5px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}
.m-card__code {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--accent);
  display: block;
  margin-bottom: 6px;
}
.m-card__desc { font-size: 12.5px; color: var(--text-secondary); margin-bottom: 10px; line-height: 1.5; }
.m-card__sql {
  font-family: var(--font-mono);
  font-size: 11px;
  padding: 8px 10px;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: 7px;
  color: var(--text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  margin-bottom: 10px;
  line-height: 1.5;
}
.m-card__foot { display: flex; justify-content: space-between; font-size: 11px; color: var(--text-muted); padding-top: 10px; border-top: 1px dashed var(--border-subtle); }
</style>
