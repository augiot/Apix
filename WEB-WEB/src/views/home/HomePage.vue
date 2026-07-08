<script setup lang="ts">
import Card from '@/components/common/Card.vue'
import Tag from '@/components/common/Tag.vue'
import Button from '@/components/common/Button.vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

const stats = [
  { label: '今日对话', value: 128, delta: '+18%', color: 'accent', icon: 'M21 12a8 8 0 1 1-3.6-6.7L21 4l-1.2 3.6A8 8 0 0 1 21 12z' },
  { label: '工作流运行', value: 32, delta: '+6',   color: 'success', icon: 'M3 12h4l3-8 4 16 3-8h4' },
  { label: 'API 用量', value: '1.42M', delta: 'tokens',  color: 'warning', icon: 'M12 2v20M5 5l14 14M19 5L5 19' },
  { label: '语义查询', value: 56, delta: '+24%',  color: 'gradient', icon: 'M4 6h16M4 12h10M4 18h7' }
]

const recentChats = [
  { id: 'c1', title: '基于本周销售数据生成可视化报告', time: '2 分钟前', role: '数据分析师' },
  { id: 'c2', title: '重构用户中心组件并补全单元测试', time: '14 分钟前', role: '前端工程师' },
  { id: 'c3', title: '梳理 DDD 领域模型设计文档', time: '1 小时前', role: '架构师' },
  { id: 'c4', title: '市场周报自动抓取 + 摘要推送', time: '昨天 17:22', role: '运营' }
]

const workflows = [
  { name: '日销售看板刷新', status: 'running',  schedule: '每天 09:00',     last: '成功 · 4m12s' },
  { name: 'GitLab MR 摘要推送飞书', status: 'success', schedule: 'Webhook',   last: '成功 · 12s' },
  { name: '客户反馈聚类分析',  status: 'success', schedule: '手动',           last: '成功 · 2m04s' },
  { name: '财务对账数据校验',  status: 'failed',  schedule: '每天 23:00',     last: '失败 · 错误 502' }
]

const systemStatus = [
  { name: 'AGENT  :5091',  state: 'ok' },
  { name: 'FILE   :5094',  state: 'ok' },
  { name: 'MEMORY :5093',  state: 'ok' },
  { name: 'TASK   :5090',  state: 'ok' },
  { name: 'Milvus (RAG)',  state: 'idle' }
]

function statusColor(s: string) {
  if (s === 'running') return 'accent'
  if (s === 'success') return 'success'
  if (s === 'failed')  return 'danger'
  return 'default'
}
</script>

<template>
  <div class="home">
    <header class="hero">
      <div class="hero__content">
        <div class="hero__greet">下午好，{{ auth.user?.name || 'Apixer' }} 👋</div>
        <h1 class="hero__title">
          一切就绪。<span class="hero__grad">让 AI 替你工作</span>。
        </h1>
        <p class="hero__sub">
          Apix Web 集成了多智能体协作、可视化工作流与全新的<strong>数据语义层</strong>。<br/>
          选择一个场景开始，或继续上次的对话。
        </p>
        <div class="hero__cta">
          <Button variant="gradient" size="lg" @click="router.push('/chat')">开始新对话</Button>
          <Button variant="secondary" size="lg" @click="router.push('/semantic/nl2sql')">试试 NL2SQL</Button>
          <Button variant="ghost" size="lg" @click="router.push('/workflow')">浏览工作流 →</Button>
        </div>
      </div>
      <div class="hero__art" aria-hidden="true">
        <div class="art-blob" />
        <div class="art-rings" />
        <div class="art-dots">
          <span v-for="i in 24" :key="i" :style="`--i:${i}`" />
        </div>
      </div>
    </header>

    <section class="stats stagger">
      <Card v-for="(s, i) in stats" :key="i" class="stat">
        <div class="stat__head">
          <span class="stat__icon" :class="`stat__icon--${s.color}`">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8">
              <path :d="s.icon" />
            </svg>
          </span>
          <Tag size="sm" :variant="s.color === 'gradient' ? 'gradient' : (s.color as any)">{{ s.delta }}</Tag>
        </div>
        <div class="stat__value">{{ s.value }}</div>
        <div class="stat__label">{{ s.label }}</div>
      </Card>
    </section>

    <section class="grid">
      <Card title="最近对话" subtitle="跨工作区继续未完成的对话" class="grid__chat">
        <template #header>
          <Button size="sm" variant="ghost" @click="router.push('/chat')">查看全部</Button>
        </template>
        <ul class="chat-list">
          <li v-for="c in recentChats" :key="c.id" @click="router.push('/chat')">
            <div class="chat-list__icon">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6">
                <path d="M21 12a8 8 0 1 1-3.6-6.7L21 4l-1.2 3.6A8 8 0 0 1 21 12z"/>
              </svg>
            </div>
            <div class="chat-list__main">
              <div class="chat-list__title">{{ c.title }}</div>
              <div class="chat-list__meta">
                <span class="dot" />
                {{ c.role }} · {{ c.time }}
              </div>
            </div>
            <svg class="chat-list__arrow" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 6l6 6-6 6"/></svg>
          </li>
        </ul>
      </Card>

      <Card title="工作流运行" subtitle="定时与事件驱动的执行记录" class="grid__wf">
        <template #header>
          <Button size="sm" variant="ghost" @click="router.push('/workflow')">工作流列表</Button>
        </template>
        <ul class="wf-list">
          <li v-for="(w, i) in workflows" :key="i">
            <div class="wf-list__head">
              <span class="wf-list__name">{{ w.name }}</span>
              <Tag :variant="statusColor(w.status) as any">{{ w.status }}</Tag>
            </div>
            <div class="wf-list__meta">
              <span>{{ w.schedule }}</span>
              <span>·</span>
              <span>{{ w.last }}</span>
            </div>
          </li>
        </ul>
      </Card>

      <Card title="服务健康" subtitle="后端 4 模块 + 向量库" class="grid__health">
        <ul class="health">
          <li v-for="(h, i) in systemStatus" :key="i">
            <span class="health__name">{{ h.name }}</span>
            <Tag :variant="h.state === 'ok' ? 'success' : 'warning'">
              {{ h.state === 'ok' ? '运行中' : '空闲' }}
            </Tag>
          </li>
        </ul>
        <div class="health__hint">如需重启，<a>查看部署文档</a>。</div>
      </Card>

      <Card title="快速入口" subtitle="最常用的功能" class="grid__quick">
        <div class="quick">
          <button class="quick__item" @click="router.push('/semantic/datasources')">
            <div class="quick__icon q--1">数据源</div>
            <div>
              <div class="quick__t">数据源管理</div>
              <div class="quick__d">连接 MySQL / PG / ClickHouse</div>
            </div>
          </button>
          <button class="quick__item" @click="router.push('/semantic/nl2sql')">
            <div class="quick__icon q--2">NL2SQL</div>
            <div>
              <div class="quick__t">自然语言查询</div>
              <div class="quick__d">用一句话取数 + 出图</div>
            </div>
          </button>
          <button class="quick__item" @click="router.push('/rag')">
            <div class="quick__icon q--3">RAG</div>
            <div>
              <div class="quick__t">知识库</div>
              <div class="quick__d">上传文档，智能检索</div>
            </div>
          </button>
          <button class="quick__item" @click="router.push('/tools/role')">
            <div class="quick__icon q--4">角色</div>
            <div>
              <div class="quick__t">角色卡</div>
              <div class="quick__d">定制你的专属 AI 助手</div>
            </div>
          </button>
        </div>
      </Card>
    </section>
  </div>
</template>

<style scoped>
.home {
  padding: 24px 28px 60px;
  max-width: 1480px;
  margin: 0 auto;
}

/* Hero */
.hero {
  position: relative;
  padding: 28px 32px;
  border-radius: var(--radius-xl);
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  overflow: hidden;
  display: flex; align-items: center;
  margin-bottom: 22px;
  background-image: var(--gradient-hero);
  min-height: 200px;
}
.hero__content { flex: 1; position: relative; z-index: 2; }
.hero__greet {
  font-size: 12.5px; color: var(--text-secondary);
  letter-spacing: 0.04em;
  margin-bottom: 8px;
}
.hero__title {
  font-size: 28px;
  letter-spacing: -0.02em;
  line-height: 1.2;
  font-weight: 600;
  margin-bottom: 10px;
}
.hero__grad {
  background: var(--gradient-brand);
  -webkit-background-clip: text; background-clip: text;
  color: transparent;
}
.hero__sub {
  color: var(--text-secondary);
  font-size: 13.5px;
  line-height: 1.7;
  max-width: 640px;
  margin-bottom: 18px;
}
.hero__sub strong { color: var(--text-primary); }
.hero__cta { display: flex; gap: 10px; flex-wrap: wrap; }

.hero__art {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.art-blob {
  position: absolute;
  right: -120px; top: -60px;
  width: 380px; height: 380px;
  background: var(--gradient-brand);
  filter: blur(80px);
  opacity: 0.18;
  border-radius: 50%;
}
.art-rings {
  position: absolute;
  right: 40px; bottom: -60px;
  width: 280px; height: 280px;
  border-radius: 50%;
  background:
    radial-gradient(circle, transparent 0 38%, rgba(255,255,255,0.06) 38% 40%, transparent 40% 60%, rgba(255,255,255,0.06) 60% 62%, transparent 62% 80%, rgba(255,255,255,0.04) 80% 82%, transparent 82%);
  opacity: 0.6;
}
.art-dots {
  position: absolute; right: 60px; top: 40px;
  display: grid; grid-template-columns: repeat(6, 6px); gap: 8px;
}
.art-dots span {
  width: 4px; height: 4px; border-radius: 50%;
  background: var(--text-muted);
  opacity: 0;
  animation: pulse 3s var(--t-slow) calc(var(--i) * 60ms) infinite;
}
@keyframes pulse {
  0% { opacity: 0; transform: scale(0.6); }
  50% { opacity: 0.6; transform: scale(1); }
  100% { opacity: 0; transform: scale(0.6); }
}

/* Stats */
.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  margin-bottom: 22px;
}
.stat { padding: 18px 18px 16px; }
.stat__head {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 10px;
}
.stat__icon {
  width: 32px; height: 32px;
  border-radius: 9px;
  display: grid; place-items: center;
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
}
.stat__icon--accent   { background: var(--accent-soft);  color: var(--accent);  border-color: rgba(79,138,255,0.25); }
.stat__icon--success  { background: var(--success-soft); color: var(--success); border-color: rgba(60,203,127,0.25); }
.stat__icon--warning  { background: var(--warning-soft); color: var(--warning); border-color: rgba(245,180,84,0.25); }
.stat__icon--gradient { background: var(--gradient-brand); color: #fff; border: none; }
.stat__value {
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--text-primary);
  margin-bottom: 2px;
}
.stat__label { font-size: 12.5px; color: var(--text-secondary); }

/* Grids */
.grid {
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr;
  grid-template-rows: auto auto;
  gap: 14px;
}
.grid__chat    { grid-column: 1 / 2; grid-row: 1 / 3; padding: 18px 20px; }
.grid__wf      { grid-column: 2 / 3; grid-row: 1 / 2; padding: 18px 20px; }
.grid__health  { grid-column: 3 / 4; grid-row: 1 / 2; padding: 18px 20px; }
.grid__quick   { grid-column: 2 / 4; grid-row: 2 / 3; padding: 18px 20px; }

.chat-list, .wf-list, .health { list-style: none; margin: 0; padding: 0; }
.chat-list li {
  display: flex; align-items: center; gap: 12px;
  padding: 10px 8px;
  border-radius: 8px;
  cursor: pointer;
  transition: background var(--t-fast);
}
.chat-list li:hover { background: var(--bg-hover); }
.chat-list__icon {
  width: 32px; height: 32px;
  border-radius: 8px;
  background: var(--accent-soft);
  color: var(--accent);
  display: grid; place-items: center;
  flex-shrink: 0;
}
.chat-list__main { flex: 1; min-width: 0; }
.chat-list__title {
  font-size: 13.5px;
  color: var(--text-primary);
  margin-bottom: 2px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.chat-list__meta {
  display: flex; align-items: center; gap: 6px;
  font-size: 11.5px; color: var(--text-muted);
}
.chat-list__meta .dot {
  width: 5px; height: 5px; border-radius: 50%; background: var(--text-muted);
}
.chat-list__arrow { color: var(--text-muted); }

.wf-list li {
  padding: 10px 0;
  border-bottom: 1px dashed var(--border-subtle);
}
.wf-list li:last-child { border-bottom: none; }
.wf-list__head {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 4px;
}
.wf-list__name { font-size: 13px; color: var(--text-primary); }
.wf-list__meta {
  display: flex; gap: 6px;
  font-size: 11.5px; color: var(--text-muted);
}

.health li {
  display: flex; align-items: center; justify-content: space-between;
  padding: 7px 0;
  font-size: 12.5px;
}
.health__name { font-family: var(--font-mono); color: var(--text-secondary); }
.health__hint { margin-top: 10px; font-size: 11.5px; color: var(--text-muted); }
.health__hint a { color: var(--accent); }

.quick {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.quick__item {
  display: flex; align-items: center; gap: 12px;
  padding: 12px;
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  text-align: left;
  cursor: pointer;
  transition: all var(--t-fast);
}
.quick__item:hover { border-color: var(--border-strong); background: var(--bg-hover); }
.quick__icon {
  width: 40px; height: 40px;
  border-radius: 10px;
  display: grid; place-items: center;
  font-family: var(--font-display);
  font-size: 11.5px;
  font-weight: 600;
  color: #fff;
  flex-shrink: 0;
}
.q--1 { background: linear-gradient(135deg, #4F8AFF, #6BA0FF); }
.q--2 { background: linear-gradient(135deg, #8A5CF7, #B07AF9); }
.q--3 { background: linear-gradient(135deg, #3CCB7F, #5BD894); }
.q--4 { background: linear-gradient(135deg, #F5B454, #F8C977); color: #0A0B0F; }
.quick__t { font-size: 13px; color: var(--text-primary); margin-bottom: 1px; }
.quick__d { font-size: 11.5px; color: var(--text-muted); }

@media (max-width: 1100px) {
  .stats { grid-template-columns: 1fr 1fr; }
  .grid { grid-template-columns: 1fr 1fr; }
  .grid__chat    { grid-column: 1 / 3; grid-row: auto; }
  .grid__wf      { grid-column: 1 / 2; grid-row: auto; }
  .grid__health  { grid-column: 2 / 3; grid-row: auto; }
  .grid__quick   { grid-column: 1 / 3; grid-row: auto; }
}
@media (max-width: 720px) {
  .stats, .grid, .quick { grid-template-columns: 1fr; }
  .grid__chat, .grid__wf, .grid__health, .grid__quick { grid-column: 1; }
  .hero { padding: 22px; }
  .hero__title { font-size: 22px; }
}
</style>
