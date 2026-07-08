<script setup lang="ts">
import Card from '@/components/common/Card.vue'
import Tag from '@/components/common/Tag.vue'
import Button from '@/components/common/Button.vue'
import { useSemanticStore } from '@/stores/semantic'
import { useRouter } from 'vue-router'

const sem = useSemanticStore()
const router = useRouter()

const cards = [
  { title: '数据源',     desc: '连接并管理 MySQL / PostgreSQL / ClickHouse 等数据源', to: '/semantic/datasources', icon: 'M4 6h16M4 12h10M4 18h7', cta: '查看数据源', val: () => sem.dataSources.length, unit: '个' },
  { title: '语义模型',   desc: '为表与字段补充业务口径、关联关系、过滤条件',           to: '/semantic/models',      icon: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4z', cta: '维护业务域', val: () => sem.tablesCount, unit: '表' },
  { title: '指标',       desc: '定义派生指标，自动校验 + 预编译 + 即席执行',           to: '/semantic/metrics',     icon: 'M5 12l4 4 10-10', cta: '管理指标', val: () => sem.metricsCount, unit: '个' },
  { title: 'NL2SQL',     desc: '用自然语言查询业务数据，自动出图',                     to: '/semantic/nl2sql',      icon: 'M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z', cta: '试试问数', val: () => sem.history.length, unit: '次' }
]
</script>

<template>
  <div class="sem-home">
    <header class="sem-home__head">
      <div>
        <div class="sem-home__tag">数据语义层 · NEW</div>
        <h1>让 LLM 真正理解你的数据</h1>
        <p>连接数据库 → 维护业务口径 → 用自然语言问数。一条完整的"<strong>语义层</strong>"管线。</p>
      </div>
      <div class="sem-home__head-art" aria-hidden="true">
        <div class="art-pill art-pill--1"><span>表 / 字段 / 关系</span></div>
        <div class="art-pill art-pill--2"><span>指标 / 口径</span></div>
        <div class="art-pill art-pill--3"><span>自然语言 → SQL</span></div>
        <svg viewBox="0 0 320 140" class="art-svg">
          <defs>
            <linearGradient id="sem-grad" x1="0" x2="1">
              <stop offset="0" stop-color="#4F8AFF" />
              <stop offset="0.5" stop-color="#8A5CF7" />
              <stop offset="1" stop-color="#FF6FB3" />
            </linearGradient>
          </defs>
          <path d="M30 70 C 90 30, 200 30, 290 70" stroke="url(#sem-grad)" stroke-width="2" fill="none" />
          <path d="M30 90 C 90 130, 200 130, 290 90" stroke="url(#sem-grad)" stroke-width="2" fill="none" opacity="0.4" />
        </svg>
      </div>
    </header>

    <section class="sem-home__hero">
      <div class="sem-home__hero-stats">
        <div>
          <div class="sem-home__stat-v">{{ sem.connectedCount }}/{{ sem.dataSources.length }}</div>
          <div class="sem-home__stat-l">数据源已连接</div>
        </div>
        <div>
          <div class="sem-home__stat-v">{{ sem.tablesCount }}</div>
          <div class="sem-home__stat-l">业务表</div>
        </div>
        <div>
          <div class="sem-home__stat-v">{{ sem.metricsCount }}</div>
          <div class="sem-home__stat-l">指标</div>
        </div>
        <div>
          <div class="sem-home__stat-v">{{ sem.history.length }}</div>
          <div class="sem-home__stat-l">近 7 天查询</div>
        </div>
      </div>
    </section>

    <section class="sem-home__grid stagger">
      <Card
        v-for="(c, i) in cards" :key="i" class="sem-home__card"
        @click="router.push(c.to)"
      >
        <div class="sem-home__card-head">
          <span class="sem-home__card-icon">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6">
              <path :d="c.icon" />
            </svg>
          </span>
          <Tag variant="accent" size="sm">{{ c.val() }} {{ c.unit }}</Tag>
        </div>
        <h3>{{ c.title }}</h3>
        <p>{{ c.desc }}</p>
        <Button size="sm" variant="ghost">{{ c.cta }} →</Button>
      </Card>
    </section>

    <section class="sem-home__pipeline">
      <h2>语义层管线 <span class="sem-home__sub">从连接到自然语言，一气呵成</span></h2>
      <div class="pipeline">
        <div class="pipeline__step" v-for="(s, i) in [
          { t: '1. 连接数据源', d: 'MySQL / PG / ClickHouse / Doris / SQLite' },
          { t: '2. 维护业务模型', d: '字段别名、口径、关联关系' },
          { t: '3. 定义指标', d: '派生指标 · 预编译 · 即席执行' },
          { t: '4. NL2SQL', d: '自然语言问数 · 自动出图' }
        ]" :key="i">
          <div class="pipeline__num">{{ i + 1 }}</div>
          <div class="pipeline__t">{{ s.t }}</div>
          <div class="pipeline__d">{{ s.d }}</div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.sem-home { padding: 24px 28px 60px; max-width: 1480px; margin: 0 auto; }

.sem-home__head {
  display: flex; align-items: center; justify-content: space-between;
  gap: 32px;
  padding: 32px;
  border-radius: var(--radius-xl);
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  background-image: var(--gradient-hero);
  margin-bottom: 22px;
  position: relative;
  overflow: hidden;
}
.sem-home__head h1 {
  font-size: 28px;
  font-weight: 600;
  letter-spacing: -0.02em;
  margin: 6px 0 8px;
}
.sem-home__head p { color: var(--text-secondary); font-size: 14px; line-height: 1.7; max-width: 540px; }
.sem-home__head p strong { color: var(--text-primary); }
.sem-home__tag {
  display: inline-block;
  font-size: 10.5px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  padding: 3px 8px;
  border-radius: 6px;
  background: var(--gradient-brand);
  color: #fff;
  font-weight: 600;
}
.sem-home__head-art {
  position: relative;
  width: 360px; height: 140px;
  flex-shrink: 0;
}
.art-pill {
  position: absolute;
  padding: 6px 10px;
  border-radius: 8px;
  background: var(--bg-overlay);
  border: 1px solid var(--border-strong);
  font-size: 12px;
  color: var(--text-primary);
  font-family: var(--font-mono);
  box-shadow: var(--shadow-sm);
  white-space: nowrap;
}
.art-pill--1 { top: 8px;   left: 6px;   }
.art-pill--2 { top: 50px;  right: 4px; }
.art-pill--3 { bottom: 8px; left: 80px; background: var(--gradient-brand); color: #fff; border: none; }
.art-svg { position: absolute; inset: 0; width: 100%; height: 100%; }

.sem-home__hero {
  margin-bottom: 22px;
  padding: 18px 22px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
}
.sem-home__hero-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.sem-home__stat-v {
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}
.sem-home__stat-l { font-size: 12px; color: var(--text-muted); margin-top: 2px; }

.sem-home__grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  margin-bottom: 28px;
}
.sem-home__card { padding: 18px 20px; cursor: pointer; }
.sem-home__card-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.sem-home__card-icon {
  width: 32px; height: 32px;
  border-radius: 9px;
  background: var(--accent-soft);
  color: var(--accent);
  display: grid; place-items: center;
}
.sem-home__card h3 {
  font-family: var(--font-display);
  font-size: 14.5px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}
.sem-home__card p { font-size: 12.5px; color: var(--text-secondary); margin-bottom: 12px; line-height: 1.5; }

.sem-home__pipeline h2 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
  color: var(--text-primary);
}
.sem-home__sub { color: var(--text-muted); font-weight: 400; font-size: 13px; margin-left: 6px; }
.pipeline {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}
.pipeline__step {
  position: relative;
  padding: 16px 18px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  transition: border-color var(--t-fast);
}
.pipeline__step:hover { border-color: var(--accent); }
.pipeline__num {
  position: absolute; top: -10px; right: 12px;
  font-family: var(--font-display);
  font-size: 32px;
  font-weight: 700;
  color: var(--text-muted);
  opacity: 0.3;
  line-height: 1;
}
.pipeline__t {
  font-family: var(--font-display);
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}
.pipeline__d { font-size: 12px; color: var(--text-secondary); }

@media (max-width: 1100px) {
  .sem-home__grid, .pipeline, .sem-home__hero-stats { grid-template-columns: 1fr 1fr; }
  .sem-home__head { flex-direction: column; align-items: stretch; }
  .sem-home__head-art { display: none; }
}
</style>
