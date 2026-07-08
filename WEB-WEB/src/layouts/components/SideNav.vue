<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

interface NavItem {
  to: string
  label: string
  icon: string
  badge?: string
  adminOnly?: boolean
  group?: string
}
const route = useRoute()

const groups: { name: string; items: NavItem[] }[] = [
  {
    name: '工作台',
    items: [
      { to: '/home', label: '首页',     icon: 'home' },
      { to: '/chat', label: '对话',     icon: 'chat' },
    ]
  },
  {
    name: '构建',
    items: [
      { to: '/workflow',  label: '工作流', icon: 'flow' },
      { to: '/semantic',  label: '数据语义', icon: 'database', badge: 'NEW' },
      { to: '/rag',       label: '知识库', icon: 'book' },
    ]
  },
  {
    name: '能力',
    items: [
      { to: '/tools/mcp',   label: 'MCP 服务', icon: 'plug' },
      { to: '/tools/skill', label: '技能',     icon: 'sparkles' },
      { to: '/tools/role',  label: '角色卡',   icon: 'mask' },
    ]
  },
  {
    name: '协作',
    items: [
      { to: '/file', label: '文件工作区', icon: 'folder' },
      { to: '/team', label: '团队',       icon: 'users', adminOnly: true },
    ]
  },
  {
    name: '',
    items: [
      { to: '/settings', label: '设置', icon: 'cog' },
    ]
  }
]

function isActive(to: string) {
  if (to === '/chat') return route.path.startsWith('/chat')
  return route.path === to || route.path.startsWith(to + '/')
}
</script>

<template>
  <aside class="side">
    <RouterLink to="/home" class="side__brand">
      <span class="side__logo" aria-hidden="true">
        <svg viewBox="0 0 32 32" width="22" height="22">
          <defs>
            <linearGradient id="lg-side" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stop-color="#4F8AFF"/>
              <stop offset="0.5" stop-color="#8A5CF7"/>
              <stop offset="1" stop-color="#FF6FB3"/>
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="28" height="28" rx="7" fill="url(#lg-side)"/>
          <path d="M9 10h7a4 4 0 0 1 0 8h-3v4H9V10zm4 5h3a1 1 0 0 0 0-2h-3v2z" fill="#fff"/>
        </svg>
      </span>
      <div class="side__brand-text">
        <div class="side__brand-name">Apix Web</div>
        <div class="side__brand-sub">Agent · Workflow · Semantic</div>
      </div>
    </RouterLink>

    <nav class="side__nav stagger">
      <template v-for="(g, gi) in groups" :key="gi">
        <div v-if="g.name" class="side__group">{{ g.name }}</div>
        <RouterLink
          v-for="item in g.items"
          :key="item.to"
          :to="item.to"
          class="side__item"
          :class="{ 'side__item--active': isActive(item.to) }"
        >
          <span class="side__icon" v-html="iconMap[item.icon]"></span>
          <span class="side__label">{{ item.label }}</span>
          <span v-if="item.badge" class="side__badge">{{ item.badge }}</span>
        </RouterLink>
      </template>
    </nav>

    <div class="side__footer">
      <div class="side__hint">
        <span class="dot" />
        <span>所有服务运行中</span>
      </div>
      <div class="side__hint-meta">AGENT · FILE · MEMORY · TASK</div>
    </div>
  </aside>
</template>

<script lang="ts">
const iconMap: Record<string, string> = {
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/></svg>`,
  chat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 12a8 8 0 1 1-3.6-6.7L21 4l-1.2 3.6A8 8 0 0 1 21 12z"/></svg>`,
  flow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="15" y="3" width="6" height="6" rx="1.5"/><rect x="9" y="15" width="6" height="6" rx="1.5"/><path d="M6 9v3a2 2 0 0 0 2 2h2M18 9v3a2 2 0 0 1-2 2h-2"/></svg>`,
  database: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></svg>`,
  book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4V4zM20 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8V4z"/></svg>`,
  plug: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 7V3M15 7V3M7 7h10v5a5 5 0 0 1-10 0V7zM12 17v4"/></svg>`,
  sparkles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/></svg>`,
  mask: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 8c0-1 1-2 2-2h14c1 0 2 1 2 2v2c0 5-4 9-9 9s-9-4-9-9V8z"/><circle cx="9" cy="11" r="1" fill="currentColor"/><circle cx="15" cy="11" r="1" fill="currentColor"/></svg>`,
  folder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/></svg>`,
  users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="9" cy="9" r="3"/><path d="M3 20a6 6 0 0 1 12 0M16 11a3 3 0 1 0 0-6M21 20a5 5 0 0 0-3-4.6"/></svg>`,
  cog: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>`
}
export default { name: 'SideNav' }
</script>

<style scoped>
.side {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--bg-elevated);
}
.side__brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 18px 14px;
  border-bottom: 1px solid var(--border-subtle);
}
.side__logo {
  width: 32px; height: 32px;
  border-radius: 8px;
  display: grid; place-items: center;
  background: var(--bg-overlay);
  box-shadow: 0 0 0 1px var(--border-subtle);
}
.side__brand-name {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 15px;
  letter-spacing: -0.01em;
}
.side__brand-sub {
  font-size: 10.5px;
  color: var(--text-muted);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.side__nav {
  flex: 1;
  overflow-y: auto;
  padding: 10px 8px 12px;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.side__group {
  font-size: 10.5px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text-muted);
  padding: 12px 10px 6px;
}
.side__item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  font-size: 13.5px;
  color: var(--text-secondary);
  position: relative;
  transition: color var(--t-fast), background var(--t-fast);
}
.side__item:hover { background: var(--bg-hover); color: var(--text-primary); }
.side__item--active {
  background: var(--accent-soft);
  color: var(--text-primary);
  box-shadow: inset 0 0 0 1px rgba(79, 138, 255, 0.25);
}
.side__icon { width: 18px; height: 18px; display: grid; place-items: center; color: currentColor; }
.side__icon :deep(svg) { width: 18px; height: 18px; }
.side__label { flex: 1; }
.side__badge {
  font-size: 9.5px;
  padding: 2px 6px;
  border-radius: 6px;
  background: var(--gradient-brand);
  color: #fff;
  font-weight: 600;
  letter-spacing: 0.04em;
}
.side__footer {
  padding: 12px 16px 14px;
  border-top: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.side__hint {
  display: flex; align-items: center; gap: 8px;
  font-size: 12px; color: var(--text-secondary);
}
.dot {
  width: 8px; height: 8px; border-radius: 50%;
  background: var(--success);
  box-shadow: 0 0 0 3px var(--success-soft);
}
.side__hint-meta { font-size: 10.5px; color: var(--text-muted); letter-spacing: 0.05em; }
</style>
