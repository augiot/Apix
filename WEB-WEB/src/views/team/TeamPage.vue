<script setup lang="ts">
import { ref } from 'vue'
import Card from '@/components/common/Card.vue'
import Tag from '@/components/common/Tag.vue'
import Button from '@/components/common/Button.vue'

interface Member {
  id: string
  name: string
  email: string
  role: 'admin' | 'member' | 'readonly'
  status: 'active' | 'invited' | 'disabled'
  joinedAt: string
  lastActive: string
  tokenUsed: string
}

const members = ref<Member[]>([
  { id: 'u1', name: 'admin',     email: 'admin@apix.local',  role: 'admin',    status: 'active', joinedAt: '2025-08-12', lastActive: '现在',         tokenUsed: '1.42M' },
  { id: 'u2', name: 'apixdemo',  email: 'demo@apix.local',   role: 'member',   status: 'active', joinedAt: '2025-11-04', lastActive: '14 分钟前',     tokenUsed: '682K' },
  { id: 'u3', name: 'readonly',  email: 'ro@apix.local',     role: 'readonly', status: 'active', joinedAt: '2026-01-18', lastActive: '昨天 17:22',    tokenUsed: '12K' },
  { id: 'u4', name: '李文',      email: 'liwen@example.com', role: 'member',   status: 'active', joinedAt: '2026-02-22', lastActive: '3 小时前',     tokenUsed: '98K' },
  { id: 'u5', name: '王晓',      email: 'wangx@example.com', role: 'member',   status: 'invited',joinedAt: '2026-07-01', lastActive: '—',             tokenUsed: '0' }
])

const audit = [
  { ts: '10:23', user: 'admin',     action: '编辑指标',   target: '日销售 GMV' },
  { ts: '09:51', user: 'apixdemo',  action: '新建工作流', target: '客户反馈聚类' },
  { ts: '昨天 17:22', user: 'readonly', action: '查询',  target: '上月 GMV' },
  { ts: '昨天 16:00', user: 'admin', action: '修改成员角色', target: 'readonly → readonly（保持）' },
  { ts: '2026-06-30', user: 'admin', action: '添加数据源', target: '财务对账库' }
]
</script>

<template>
  <div class="team">
    <header class="team__head">
      <div>
        <h1>团队</h1>
        <p>管理成员、角色、API 用量与审计日志。继承自 Keji-agent 的 RBAC 模型。</p>
      </div>
      <Button variant="gradient">+ 邀请成员</Button>
    </header>

    <section class="team__stats stagger">
      <Card class="stat">
        <div class="stat__v">{{ members.length }}</div>
        <div class="stat__l">成员</div>
      </Card>
      <Card class="stat">
        <div class="stat__v">{{ members.filter(m => m.status === 'active').length }}</div>
        <div class="stat__l">活跃</div>
      </Card>
      <Card class="stat">
        <div class="stat__v">{{ members.filter(m => m.role === 'admin').length }}</div>
        <div class="stat__l">管理员</div>
      </Card>
      <Card class="stat">
        <div class="stat__v">2.2M</div>
        <div class="stat__l">本月 Token</div>
      </Card>
    </section>

    <Card title="成员" class="team__members">
      <table class="m-table">
        <thead>
          <tr>
            <th>用户</th>
            <th>角色</th>
            <th>状态</th>
            <th>加入</th>
            <th>最近活跃</th>
            <th>本月 Token</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="m in members" :key="m.id">
            <td>
              <div class="m-user">
                <div class="m-avatar">{{ m.name[0].toUpperCase() }}</div>
                <div>
                  <div class="m-name">{{ m.name }}</div>
                  <div class="m-email">{{ m.email }}</div>
                </div>
              </div>
            </td>
            <td>
              <Tag :variant="m.role === 'admin' ? 'gradient' : m.role === 'readonly' ? 'default' : 'accent'" size="sm">
                {{ m.role === 'admin' ? '管理员' : m.role === 'readonly' ? '只读' : '成员' }}
              </Tag>
            </td>
            <td>
              <Tag :variant="m.status === 'active' ? 'success' : m.status === 'invited' ? 'warning' : 'default'" size="sm">
                {{ m.status === 'active' ? '已激活' : m.status === 'invited' ? '已邀请' : '已停用' }}
              </Tag>
            </td>
            <td class="m-mono">{{ m.joinedAt }}</td>
            <td class="m-mono">{{ m.lastActive }}</td>
            <td class="m-mono m-num">{{ m.tokenUsed }}</td>
            <td>
              <div class="m-actions">
                <button class="m-act">角色</button>
                <button class="m-act">重置密码</button>
                <button class="m-act m-act--danger">移除</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </Card>

    <Card title="最近审计日志" class="team__audit">
      <ul class="audit">
        <li v-for="(a, i) in audit" :key="i">
          <span class="audit__ts">{{ a.ts }}</span>
          <span class="audit__user">@{{ a.user }}</span>
          <span class="audit__action">{{ a.action }}</span>
          <span class="audit__target">{{ a.target }}</span>
        </li>
      </ul>
    </Card>
  </div>
</template>

<style scoped>
.team { padding: 24px 28px 60px; max-width: 1480px; margin: 0 auto; }
.team__head { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 22px; gap: 16px; }
.team__head h1 { font-size: 22px; font-weight: 600; letter-spacing: -0.02em; margin-bottom: 4px; }
.team__head p { color: var(--text-secondary); font-size: 13px; }

.team__stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 22px;
}
.stat { padding: 14px 16px; }
.stat__v {
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
}
.stat__l { font-size: 11.5px; color: var(--text-muted); margin-top: 2px; }

.m-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
.m-table th {
  text-align: left;
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  padding: 8px 10px;
  border-bottom: 1px solid var(--border-subtle);
}
.m-table td { padding: 10px; border-bottom: 1px solid var(--border-subtle); }
.m-user { display: flex; align-items: center; gap: 10px; }
.m-avatar {
  width: 30px; height: 30px;
  border-radius: 8px;
  background: var(--gradient-brand);
  color: #fff;
  display: grid; place-items: center;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 12.5px;
}
.m-name { font-size: 13px; color: var(--text-primary); font-weight: 500; }
.m-email { font-size: 11px; color: var(--text-muted); }
.m-mono { font-family: var(--font-mono); color: var(--text-secondary); font-size: 11.5px; }
.m-num { color: var(--text-primary); }
.m-actions { display: flex; gap: 4px; }
.m-act {
  font-size: 11.5px;
  padding: 3px 8px;
  border-radius: 5px;
  background: var(--bg-overlay);
  color: var(--text-secondary);
  border: 1px solid var(--border-subtle);
  cursor: pointer;
  transition: all var(--t-fast);
}
.m-act:hover { color: var(--text-primary); border-color: var(--border-strong); }
.m-act--danger { color: var(--danger); border-color: rgba(242,107,107,0.2); }
.m-act--danger:hover { background: var(--danger-soft); }

.audit { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
.audit li {
  display: flex; align-items: center; gap: 10px;
  padding: 8px 4px;
  font-size: 12.5px;
  border-bottom: 1px dashed var(--border-subtle);
}
.audit li:last-child { border-bottom: none; }
.audit__ts { font-family: var(--font-mono); font-size: 11.5px; color: var(--text-muted); min-width: 130px; }
.audit__user { font-family: var(--font-mono); color: var(--accent); min-width: 100px; }
.audit__action { color: var(--text-primary); }
.audit__target { color: var(--text-secondary); margin-left: 4px; }
</style>
