<script setup lang="ts">
import { ref } from 'vue'
import Card from '@/components/common/Card.vue'
import Tag from '@/components/common/Tag.vue'
import Button from '@/components/common/Button.vue'
import { useRouter } from 'vue-router'

const router = useRouter()

interface Flow {
  id: string
  name: string
  desc: string
  nodes: number
  schedule: 'manual' | 'cron' | 'webhook' | 'event'
  cron?: string
  status: 'active' | 'paused' | 'draft'
  lastRun?: string
  lastResult?: 'success' | 'failed' | 'running'
}

const flows = ref<Flow[]>([
  { id: 'f1', name: '日销售看板刷新',     desc: '每天 09:00 同步昨日数据 → 渲染看板 → 推送飞书',  nodes: 7,  schedule: 'cron', cron: '0 9 * * *',  status: 'active', lastRun: '今天 09:00', lastResult: 'success' },
  { id: 'f2', name: 'GitLab MR 摘要推送',  desc: 'Webhook 监听 MR → 总结 diff → 推送到飞书群',   nodes: 4,  schedule: 'webhook',                 status: 'active', lastRun: '12 分钟前',  lastResult: 'success' },
  { id: 'f3', name: '客户反馈聚类分析',   desc: '定时抓取反馈 → LLM 聚类 → 生成周报',            nodes: 6,  schedule: 'cron', cron: '0 10 * * 1', status: 'active', lastRun: '周一 10:00', lastResult: 'success' },
  { id: 'f4', name: '财务对账数据校验',   desc: '每日 23:00 多源对账，异常发邮件',                nodes: 9,  schedule: 'cron', cron: '0 23 * * *', status: 'paused', lastRun: '昨天 23:00', lastResult: 'failed' },
  { id: 'f5', name: '新员工入职手册生成', desc: '基于岗位 + 部门自动生成入职手册 PDF',            nodes: 5,  schedule: 'manual',                  status: 'draft' }
])

function statusVariant(s: string) {
  if (s === 'active') return 'success'
  if (s === 'paused') return 'warning'
  return 'default'
}
function resultVariant(r: string) {
  if (r === 'success') return 'success'
  if (r === 'failed')  return 'danger'
  if (r === 'running') return 'accent'
  return 'default'
}
function open(id: string) { router.push({ name: 'workflow-editor', params: { id } }) }
</script>

<template>
  <div class="wf-list-page">
    <header class="wf-list__head">
      <div>
        <h1>工作流</h1>
        <p>用拖拽方式编排多步骤自动化任务。定时、事件、手动触发皆可。</p>
      </div>
      <Button variant="gradient" @click="router.push({ name: 'workflow-editor', params: { id: 'new' } })">+ 新建工作流</Button>
    </header>

    <div class="wf-list__grid stagger">
      <Card v-for="f in flows" :key="f.id" class="wf-card" @click="open(f.id)">
        <div class="wf-card__head">
          <div class="wf-card__name">{{ f.name }}</div>
          <Tag :variant="statusVariant(f.status) as any" size="sm">
            {{ f.status === 'active' ? '运行中' : f.status === 'paused' ? '已暂停' : '草稿' }}
          </Tag>
        </div>
        <div class="wf-card__desc">{{ f.desc }}</div>
        <div class="wf-card__meta">
          <div class="wf-card__meta-item">
            <span class="wf-card__meta-l">节点</span>
            <span class="wf-card__meta-v">{{ f.nodes }}</span>
          </div>
          <div class="wf-card__meta-item">
            <span class="wf-card__meta-l">触发</span>
            <span class="wf-card__meta-v">
              <span v-if="f.schedule === 'cron' && f.cron" class="wf-card__cron">{{ f.cron }}</span>
              <span v-else>
                {{ f.schedule === 'manual' ? '手动' : f.schedule === 'webhook' ? 'Webhook' : '事件' }}
              </span>
            </span>
          </div>
          <div v-if="f.lastRun" class="wf-card__meta-item">
            <span class="wf-card__meta-l">上次</span>
            <span class="wf-card__meta-v">
              {{ f.lastRun }}
              <Tag v-if="f.lastResult" :variant="resultVariant(f.lastResult) as any" size="sm">
                {{ f.lastResult === 'success' ? '成功' : f.lastResult === 'failed' ? '失败' : '运行中' }}
              </Tag>
            </span>
          </div>
        </div>
        <footer class="wf-card__foot">
          <Button size="sm" variant="ghost">编辑</Button>
          <Button size="sm" variant="ghost">运行</Button>
          <Button size="sm" variant="ghost">复制</Button>
        </footer>
      </Card>
    </div>
  </div>
</template>

<style scoped>
.wf-list-page { padding: 24px 28px 60px; max-width: 1480px; margin: 0 auto; }
.wf-list__head { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 22px; gap: 16px; }
.wf-list__head h1 { font-size: 22px; font-weight: 600; letter-spacing: -0.02em; margin-bottom: 4px; }
.wf-list__head p { color: var(--text-secondary); font-size: 13px; }

.wf-list__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 14px;
}
.wf-card { padding: 18px 20px; cursor: pointer; }
.wf-card__head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
.wf-card__name {
  font-family: var(--font-display);
  font-size: 14.5px;
  font-weight: 600;
  color: var(--text-primary);
}
.wf-card__desc { font-size: 12.5px; color: var(--text-secondary); margin-bottom: 12px; line-height: 1.5; }
.wf-card__meta {
  display: flex; flex-direction: column; gap: 6px;
  padding: 10px 12px;
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  margin-bottom: 12px;
}
.wf-card__meta-item { display: flex; align-items: center; gap: 10px; font-size: 12px; }
.wf-card__meta-l { color: var(--text-muted); width: 36px; font-size: 11.5px; }
.wf-card__meta-v { color: var(--text-primary); display: inline-flex; align-items: center; gap: 6px; }
.wf-card__cron {
  font-family: var(--font-mono);
  font-size: 11.5px;
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--bg-base);
  color: var(--accent);
  border: 1px solid var(--border-subtle);
}
.wf-card__foot { display: flex; gap: 6px; padding-top: 6px; border-top: 1px dashed var(--border-subtle); }
</style>
