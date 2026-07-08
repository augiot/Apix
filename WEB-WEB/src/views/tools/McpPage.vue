<script setup lang="ts">
import { ref } from 'vue'
import Card from '@/components/common/Card.vue'
import Tag from '@/components/common/Tag.vue'
import Button from '@/components/common/Button.vue'

interface McpItem {
  id: string
  name: string
  desc: string
  transport: 'stdio' | 'sse' | 'http'
  tools: number
  scope: 'global' | 'agent'
  status: 'connected' | 'disconnected' | 'error'
  usedBy: string[]
}

const mcps = ref<McpItem[]>([
  { id: 'm1', name: 'filesystem',     desc: '本地文件系统读写（沙箱）',  transport: 'stdio', tools: 12, scope: 'agent',  status: 'connected',    usedBy: ['Coder', 'Leader'] },
  { id: 'm2', name: 'fetch',          desc: 'HTTP/HTTPS 抓取与渲染',     transport: 'http',  tools: 4,  scope: 'global', status: 'connected',    usedBy: ['Search', 'Leader'] },
  { id: 'm3', name: 'github',         desc: '仓库、Issue、PR 操作',      transport: 'sse',   tools: 16, scope: 'agent',  status: 'connected',    usedBy: ['Coder'] },
  { id: 'm4', name: 'postgres-mcp',   desc: 'Postgres 工具（含只读沙箱）',transport: 'stdio', tools: 7,  scope: 'global', status: 'connected',    usedBy: ['Data'] },
  { id: 'm5', name: 'feishu',         desc: '飞书消息、文档、审批',      transport: 'sse',   tools: 18, scope: 'global', status: 'disconnected', usedBy: [] },
  { id: 'm6', name: 'playwright',     desc: '无头浏览器自动化',          transport: 'stdio', tools: 9,  scope: 'agent',  status: 'error',        usedBy: [] }
])

function statusVariant(s: string) {
  if (s === 'connected') return 'success'
  if (s === 'error') return 'danger'
  return 'default'
}
</script>

<template>
  <div class="mcp">
    <header class="mcp__head">
      <div>
        <h1>MCP 服务</h1>
        <p>Model Context Protocol — 把外部能力以标准协议注入到 Agent 可用工具集。</p>
      </div>
      <div class="mcp__head-actions">
        <Button variant="gradient">+ 添加 MCP 服务</Button>
      </div>
    </header>

    <div class="mcp__grid stagger">
      <Card v-for="m in mcps" :key="m.id" class="mcp__card">
        <div class="mcp__card-head">
          <div class="mcp__card-icon">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 7V3M15 7V3M7 7h10v5a5 5 0 0 1-10 0V7zM12 17v4"/></svg>
          </div>
          <div class="mcp__card-name">
            {{ m.name }}
            <Tag size="sm" :variant="statusVariant(m.status) as any">
              {{ m.status === 'connected' ? '已连接' : m.status === 'error' ? '错误' : '未连接' }}
            </Tag>
          </div>
          <div class="mcp__card-actions">
            <button class="mcp__icon-btn" title="配置">⚙</button>
            <button class="mcp__icon-btn" title="测试">↻</button>
          </div>
        </div>
        <div class="mcp__card-desc">{{ m.desc }}</div>
        <div class="mcp__card-meta">
          <span class="mcp__chip">{{ m.transport }}</span>
          <span class="mcp__chip">{{ m.tools }} 工具</span>
          <span class="mcp__chip">{{ m.scope === 'global' ? '全局' : '指定智能体' }}</span>
        </div>
        <div v-if="m.usedBy.length" class="mcp__card-users">
          <span>使用者：</span>
          <span v-for="u in m.usedBy" :key="u" class="mcp__user">{{ u }}</span>
        </div>
      </Card>
    </div>
  </div>
</template>

<style scoped>
.mcp { padding: 24px 28px 60px; max-width: 1480px; margin: 0 auto; }
.mcp__head { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 22px; gap: 16px; }
.mcp__head h1 { font-size: 22px; font-weight: 600; letter-spacing: -0.02em; margin-bottom: 4px; }
.mcp__head p { color: var(--text-secondary); font-size: 13px; }
.mcp__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 14px;
}
.mcp__card { padding: 16px 18px; }
.mcp__card-head { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.mcp__card-icon {
  width: 36px; height: 36px;
  border-radius: 9px;
  background: var(--accent-soft);
  color: var(--accent);
  display: grid; place-items: center;
}
.mcp__card-name {
  flex: 1;
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  display: flex; align-items: center; gap: 8px;
}
.mcp__card-actions { display: flex; gap: 4px; }
.mcp__icon-btn {
  width: 26px; height: 26px;
  border-radius: 6px;
  color: var(--text-muted);
  display: grid; place-items: center;
  background: transparent;
  cursor: pointer;
  transition: all var(--t-fast);
  font-size: 14px;
}
.mcp__icon-btn:hover { background: var(--bg-hover); color: var(--text-primary); }
.mcp__card-desc { font-size: 12.5px; color: var(--text-secondary); margin-bottom: 10px; line-height: 1.5; }
.mcp__card-meta { display: flex; gap: 6px; margin-bottom: 8px; }
.mcp__chip {
  font-size: 10.5px;
  padding: 2px 7px;
  border-radius: 5px;
  background: var(--bg-overlay);
  color: var(--text-secondary);
  border: 1px solid var(--border-subtle);
  font-family: var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.mcp__card-users { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; font-size: 11.5px; color: var(--text-muted); }
.mcp__user {
  font-size: 10.5px;
  padding: 2px 7px;
  border-radius: 4px;
  background: var(--accent-soft);
  color: var(--accent);
}
</style>
