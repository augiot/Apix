<script setup lang="ts">
import { ref, computed } from 'vue'
import Card from '@/components/common/Card.vue'
import Tag from '@/components/common/Tag.vue'
import Button from '@/components/common/Button.vue'
import Input from '@/components/common/Input.vue'
import EmptyState from '@/components/common/EmptyState.vue'

interface RagKB {
  id: string
  name: string
  desc: string
  docs: number
  chunks: number
  size: string
  embedModel: string
  updatedAt: string
  status: 'ready' | 'indexing' | 'failed'
}

const knowledgeBases = ref<RagKB[]>([
  { id: 'kb1', name: '产品手册',       desc: 'Apix 平台所有功能与 API 文档', docs: 32, chunks: 2840, size: '24.6 MB', embedModel: 'text-embedding-3-small', updatedAt: '2 小时前', status: 'ready' },
  { id: 'kb2', name: '客户案例',       desc: '2024-2025 各行业落地案例合集', docs: 18, chunks: 1456, size: '11.2 MB', embedModel: 'bge-large-zh',         updatedAt: '昨天 17:22', status: 'ready' },
  { id: 'kb3', name: '技术规范',       desc: '前端 / 后端 / 数据开发规范',  docs: 47, chunks: 4220, size: '38.1 MB', embedModel: 'text-embedding-3-small', updatedAt: '3 天前',   status: 'ready' },
  { id: 'kb4', name: '本周销售',       desc: '按日抓取的运营 PDF 报告',     docs: 6,  chunks: 128,  size: '1.4 MB',  embedModel: 'bge-large-zh',         updatedAt: '刚才',     status: 'indexing' }
])

const selectedId = ref('kb1')
const selected = computed(() => knowledgeBases.value.find(k => k.id === selectedId.value))
const searchQ = ref('如何在 Apix 中配置多智能体？')
const testResults = ref<{ chunk: string; score: number; source: string }[]>([
  { chunk: '在 Apix 中配置多智能体需要进入"工作流"页面，拖入多个 Agent 节点并使用连线定义执行顺序。每个 Agent 节点可以独立配置角色卡 (Role Card)、可用工具与上下文窗口大小。', score: 0.91, source: '产品手册.pdf · p.12' },
  { chunk: '多智能体运行时基于 Leader-Follower 模式：Leader 负责接收用户输入、拆解子任务并分配给对应的子 Agent。子 Agent 之间通过共享的 Memory 容器交换信息。', score: 0.85, source: '产品手册.pdf · p.14' },
  { chunk: '默认情况下，Agent 通过 WebSocket 与后端保持长连接。如果需要断线重试，可在 .env 中设置 AGENT_RETRY_MAX=3。', score: 0.71, source: '部署文档.md' }
])

function newKB() {
  const id = 'kb' + (knowledgeBases.value.length + 1)
  knowledgeBases.value.unshift({
    id, name: '新知识库', desc: '', docs: 0, chunks: 0, size: '0 KB',
    embedModel: 'text-embedding-3-small', updatedAt: '刚刚', status: 'indexing'
  })
  selectedId.value = id
}

function statusVariant(s: string) {
  if (s === 'ready') return 'success'
  if (s === 'indexing') return 'accent'
  if (s === 'failed') return 'danger'
  return 'default'
}
</script>

<template>
  <div class="rag">
    <header class="rag__head">
      <div>
        <h1>知识库 <span class="rag__count">· {{ knowledgeBases.length }} 个</span></h1>
        <p>把企业文档喂给 AI，让回答更准确。所有数据存储在你自己的向量库（Milvus / pgvector）。</p>
      </div>
      <div class="rag__head-actions">
        <Button variant="gradient" @click="newKB">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
          新建知识库
        </Button>
      </div>
    </header>

    <div class="rag__layout">
      <aside class="rag__list">
        <div class="rag__filter">
          <Input v-model="searchQ" placeholder="按名称筛选…" block />
        </div>
        <ul class="kb-list stagger">
          <li
            v-for="kb in knowledgeBases" :key="kb.id"
            class="kb-item" :class="{ 'kb-item--active': kb.id === selectedId }"
            @click="selectedId = kb.id"
          >
            <div class="kb-item__head">
              <div class="kb-item__name">{{ kb.name }}</div>
              <Tag size="sm" :variant="statusVariant(kb.status) as any">
                {{ kb.status === 'ready' ? '已就绪' : kb.status === 'indexing' ? '索引中' : '失败' }}
              </Tag>
            </div>
            <div class="kb-item__desc">{{ kb.desc }}</div>
            <div class="kb-item__meta">
              <span><b>{{ kb.docs }}</b> 文档</span>
              <span><b>{{ kb.chunks.toLocaleString() }}</b> 切片</span>
              <span>{{ kb.size }}</span>
            </div>
            <div class="kb-item__foot">
              <span>{{ kb.updatedAt }}</span>
              <span>·</span>
              <span class="kb-item__model">{{ kb.embedModel }}</span>
            </div>
          </li>
        </ul>
      </aside>

      <section class="rag__detail">
        <Card v-if="selected" :title="selected.name" :subtitle="selected.desc">
          <template #header>
            <div style="display:flex;gap:8px;">
              <Button size="sm" variant="secondary">上传文档</Button>
              <Button size="sm" variant="ghost">配置</Button>
            </div>
          </template>

          <div class="rag__stats">
            <div class="rag__stat">
              <div class="rag__stat-v">{{ selected.docs }}</div>
              <div class="rag__stat-l">文档</div>
            </div>
            <div class="rag__stat">
              <div class="rag__stat-v">{{ selected.chunks.toLocaleString() }}</div>
              <div class="rag__stat-l">切片</div>
            </div>
            <div class="rag__stat">
              <div class="rag__stat-v">{{ selected.size }}</div>
              <div class="rag__stat-l">占用</div>
            </div>
            <div class="rag__stat">
              <div class="rag__stat-v rag__stat-v--small">{{ selected.embedModel }}</div>
              <div class="rag__stat-l">嵌入模型</div>
            </div>
          </div>

          <div class="rag__test">
            <h4 class="rag__h">检索测试</h4>
            <Input v-model="searchQ" placeholder="输入查询，模拟 Agent 检索 top-k 切片" block />
            <div class="rag__test-results">
              <div
                v-for="(r, i) in testResults" :key="i"
                class="rag__hit"
              >
                <div class="rag__hit-head">
                  <Tag size="sm" variant="accent">#{{ i + 1 }} · 相似度 {{ r.score.toFixed(2) }}</Tag>
                  <span class="rag__hit-src">{{ r.source }}</span>
                </div>
                <div class="rag__hit-body">{{ r.chunk }}</div>
              </div>
            </div>
          </div>
        </Card>

        <EmptyState
          v-else
          title="还没有知识库"
          description="上传 PDF / Word / Markdown / 代码，自动切片、嵌入、检索。"
        >
          <Button variant="gradient">新建知识库</Button>
        </EmptyState>
      </section>
    </div>
  </div>
</template>

<style scoped>
.rag { padding: 24px 28px 60px; max-width: 1480px; margin: 0 auto; }
.rag__head {
  display: flex; align-items: flex-end; justify-content: space-between;
  margin-bottom: 22px;
  gap: 16px;
}
.rag__head h1 {
  font-size: 22px;
  letter-spacing: -0.02em;
  font-weight: 600;
  margin-bottom: 4px;
}
.rag__count { color: var(--text-muted); font-weight: 400; font-size: 14px; }
.rag__head p { color: var(--text-secondary); font-size: 13px; }

.rag__layout {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 16px;
}
.rag__list { display: flex; flex-direction: column; gap: 10px; }
.rag__filter { }
.kb-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.kb-item {
  padding: 12px 14px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  cursor: pointer;
  transition: all var(--t-fast);
}
.kb-item:hover { border-color: var(--border-strong); }
.kb-item--active { border-color: var(--accent); background: var(--accent-soft); }
.kb-item__head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
.kb-item__name { font-size: 13.5px; font-weight: 600; color: var(--text-primary); }
.kb-item__desc { font-size: 12px; color: var(--text-secondary); margin-bottom: 6px; }
.kb-item__meta { display: flex; gap: 10px; font-size: 11.5px; color: var(--text-muted); margin-bottom: 4px; }
.kb-item__meta b { color: var(--text-primary); }
.kb-item__foot { font-size: 10.5px; color: var(--text-muted); display: flex; gap: 5px; }
.kb-item__model { font-family: var(--font-mono); }

.rag__detail { min-width: 0; }
.rag__stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-bottom: 18px;
}
.rag__stat {
  padding: 12px 14px;
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
}
.rag__stat-v {
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 600;
  color: var(--text-primary);
}
.rag__stat-v--small { font-size: 12.5px; font-family: var(--font-mono); }
.rag__stat-l { font-size: 11.5px; color: var(--text-muted); }

.rag__h {
  font-family: var(--font-display);
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--text-primary);
}
.rag__test { display: flex; flex-direction: column; gap: 10px; }
.rag__test-results { display: flex; flex-direction: column; gap: 8px; }
.rag__hit {
  padding: 10px 12px;
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
}
.rag__hit-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
.rag__hit-src { font-size: 11px; color: var(--text-muted); font-family: var(--font-mono); }
.rag__hit-body { font-size: 12.5px; color: var(--text-primary); line-height: 1.6; }

@media (max-width: 1100px) {
  .rag__layout { grid-template-columns: 1fr; }
  .rag__stats { grid-template-columns: 1fr 1fr; }
}
</style>
