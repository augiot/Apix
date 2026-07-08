<script setup lang="ts">
import { ref } from 'vue'
import Card from '@/components/common/Card.vue'
import Tag from '@/components/common/Tag.vue'
import Button from '@/components/common/Button.vue'

interface Role {
  id: string
  name: string
  avatar: string
  desc: string
  system: string
  tools: string[]
  scope: 'private' | 'team'
}

const roles = ref<Role[]>([
  {
    id: 'r1', name: '数据分析师 · 小数', avatar: '数',
    desc: '专注业务取数、NL2SQL、可视化，输出图表与简要解释。',
    system: '你是一位资深业务数据分析师，回答前先确认指标口径；SQL 一律使用大写关键字；优先用单条 SELECT，禁止 UPDATE/DELETE。',
    tools: ['semantic.nl2sql', 'chart.render', 'file.read'],
    scope: 'team'
  },
  {
    id: 'r2', name: '代码评审 · 码神', avatar: '码',
    desc: 'Review 代码风格、性能、安全性，给出 diff 形式建议。',
    system: '你是一位严谨的代码评审员：先列整体设计问题，再逐函数展开；对每处建议给出严重程度（🔴 / 🟡 / 🟢）与修改示例。',
    tools: ['file.read', 'code.search', 'git.diff'],
    scope: 'team'
  },
  {
    id: 'r3', name: '产品经理 · 棱镜', avatar: '棱',
    desc: '协助写 PRD、用户故事、竞品分析。',
    system: '你是一位产品经理：把模糊需求拆成可验收的用户故事；输出格式：背景 / 目标 / 故事卡 / 验收标准。',
    tools: ['web.search', 'rag.search', 'doc.write'],
    scope: 'private'
  },
  {
    id: 'r4', name: '翻译官 · Echo', avatar: 'E',
    desc: '中英互译，保留 Markdown 与代码块结构。',
    system: 'You are a bilingual translator. Preserve code blocks, markdown, links. Never translate identifiers in code.',
    tools: ['file.read', 'file.write'],
    scope: 'private'
  }
])
</script>

<template>
  <div class="role">
    <header class="role__head">
      <div>
        <h1>角色卡</h1>
        <p>把 Agent 调教成你想要的样子。系统提示、可用工具、人设语气，全部可定制。</p>
      </div>
      <Button variant="gradient">+ 新建角色</Button>
    </header>

    <div class="role__grid stagger">
      <Card v-for="r in roles" :key="r.id" class="role__card">
        <div class="role__head-row">
          <div class="role__avatar">{{ r.avatar }}</div>
          <div class="role__meta">
            <div class="role__name">
              {{ r.name }}
              <Tag :variant="r.scope === 'team' ? 'accent' : 'default'" size="sm">
                {{ r.scope === 'team' ? '团队' : '个人' }}
              </Tag>
            </div>
            <div class="role__desc">{{ r.desc }}</div>
          </div>
        </div>
        <div class="role__system">
          <div class="role__system-label">SYSTEM PROMPT</div>
          <div class="role__system-text">{{ r.system }}</div>
        </div>
        <div class="role__tools">
          <div class="role__tools-label">可用工具</div>
          <div class="role__tools-list">
            <span v-for="t in r.tools" :key="t" class="role__tool">{{ t }}</span>
          </div>
        </div>
        <footer class="role__foot">
          <Button size="sm" variant="secondary">编辑</Button>
          <Button size="sm" variant="ghost">复制</Button>
        </footer>
      </Card>
    </div>
  </div>
</template>

<style scoped>
.role { padding: 24px 28px 60px; max-width: 1480px; margin: 0 auto; }
.role__head { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 22px; gap: 16px; }
.role__head h1 { font-size: 22px; font-weight: 600; letter-spacing: -0.02em; margin-bottom: 4px; }
.role__head p { color: var(--text-secondary); font-size: 13px; }

.role__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 14px;
}
.role__card { padding: 18px 20px; }
.role__head-row { display: flex; gap: 12px; align-items: center; margin-bottom: 14px; }
.role__avatar {
  width: 44px; height: 44px;
  border-radius: 12px;
  background: var(--gradient-brand);
  color: #fff;
  display: grid; place-items: center;
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 700;
}
.role__name {
  font-family: var(--font-display);
  font-size: 14px;
  font-weight: 600;
  display: flex; align-items: center; gap: 8px;
  margin-bottom: 2px;
  color: var(--text-primary);
}
.role__desc { font-size: 12.5px; color: var(--text-secondary); }
.role__system {
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 10px 12px;
  margin-bottom: 12px;
}
.role__system-label {
  font-family: var(--font-mono);
  font-size: 9.5px;
  color: var(--text-muted);
  letter-spacing: 0.1em;
  margin-bottom: 4px;
}
.role__system-text {
  font-size: 12.5px;
  color: var(--text-secondary);
  line-height: 1.5;
  display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical;
  overflow: hidden;
}
.role__tools-label {
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  margin-bottom: 6px;
}
.role__tools-list { display: flex; flex-wrap: wrap; gap: 4px; }
.role__tool {
  font-family: var(--font-mono);
  font-size: 10.5px;
  padding: 2px 7px;
  border-radius: 4px;
  background: var(--bg-overlay);
  color: var(--text-secondary);
  border: 1px solid var(--border-subtle);
}
.role__foot { display: flex; gap: 6px; margin-top: 14px; padding-top: 12px; border-top: 1px dashed var(--border-subtle); }
</style>
