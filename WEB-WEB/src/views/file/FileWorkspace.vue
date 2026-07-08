<script setup lang="ts">
import { ref, computed } from 'vue'
import Card from '@/components/common/Card.vue'
import Tag from '@/components/common/Tag.vue'
import Button from '@/components/common/Button.vue'

interface FileNode {
  id: string
  name: string
  type: 'folder' | 'file'
  ext?: string
  size?: string
  updatedAt?: string
  owner?: string
  children?: FileNode[]
}

const tree = ref<FileNode[]>([
  {
    id: 'shared', name: 'shared', type: 'folder',
    children: [
      { id: 's1', name: 'reports', type: 'folder', children: [
        { id: 's1a', name: 'monthly_2026-06.pdf', type: 'file', ext: 'pdf',  size: '1.2 MB', updatedAt: '2 天前', owner: 'Apix Agent' },
        { id: 's1b', name: 'weekly_W27.md',       type: 'file', ext: 'md',   size: '12 KB', updatedAt: '昨天',   owner: 'admin' }
      ]},
      { id: 's2', name: 'data', type: 'folder', children: [
        { id: 's2a', name: 'sales_2026-06.csv',   type: 'file', ext: 'csv',  size: '4.8 MB', updatedAt: '昨天',  owner: 'Apix Agent' }
      ]},
      { id: 's3', name: 'agent-sandbox', type: 'folder', children: [
        { id: 's3a', name: 'sortable_table.tsx',  type: 'file', ext: 'tsx',  size: '4.2 KB', updatedAt: '14 分钟前', owner: 'Coder Agent' }
      ]}
    ]
  },
  {
    id: 'me', name: 'me (admin)', type: 'folder',
    children: [
      { id: 'm1', name: 'notes', type: 'folder', children: [
        { id: 'm1a', name: 'weekly-review.md',    type: 'file', ext: 'md', size: '6 KB', updatedAt: '今天 10:14', owner: 'admin' }
      ]},
      { id: 'm2', name: 'output', type: 'folder', children: [
        { id: 'm2a', name: 'chart-monthly.png',   type: 'file', ext: 'png', size: '128 KB', updatedAt: '2 小时前', owner: 'Data Agent' }
      ]}
    ]
  }
])

const selectedPath = ref<string[]>(['shared', 'reports'])
const selectedFile = ref<FileNode | null>(null)

const currentFolder = computed(() => {
  let cur: FileNode[] = tree.value
  for (const k of selectedPath.value) {
    const next = cur.find(n => n.name === k && n.type === 'folder')
    if (!next?.children) return []
    cur = next.children
  }
  return cur
})

function enterFolder(n: FileNode) {
  if (n.type === 'folder') {
    selectedPath.value.push(n.name)
  } else {
    selectedFile.value = n
  }
}
function up() { selectedPath.value.pop() }

const crumbs = computed(() => ['/'].concat(selectedPath.value))
</script>

<template>
  <div class="fw">
    <header class="fw__head">
      <div>
        <h1>文件工作区</h1>
        <p>团队共享目录 + 个人目录。所有 Agent 工具产生的产物都会自动归档。</p>
      </div>
      <div class="fw__head-actions">
        <Button variant="secondary" size="sm">上传文件</Button>
        <Button variant="gradient" size="sm">+ 新建文件夹</Button>
      </div>
    </header>

    <div class="fw__body">
      <aside class="fw__tree">
        <div class="fw__h">目录</div>
        <ul class="fw__tree-list">
          <li class="fw__tree-shared">
            <div class="fw__tree-row">
              <span class="fw__icon">📁</span>
              <span>shared</span>
              <span class="fw__count">12</span>
            </div>
            <ul>
              <li>📁 reports</li>
              <li>📁 data</li>
              <li>📁 agent-sandbox</li>
            </ul>
          </li>
          <li>
            <div class="fw__tree-row">
              <span class="fw__icon">👤</span>
              <span>me (admin)</span>
              <span class="fw__count">5</span>
            </div>
          </li>
        </ul>
      </aside>

      <section class="fw__main">
        <div class="fw__crumb">
          <span v-for="(c, i) in crumbs" :key="i">
            <span class="fw__crumb-item" @click="selectedPath = selectedPath.slice(0, i)">{{ c }}</span>
            <span v-if="i < crumbs.length - 1" class="fw__crumb-sep">/</span>
          </span>
        </div>

        <div v-if="selectedPath.length" class="fw__up" @click="up">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
          返回上级
        </div>

        <div class="fw__grid">
          <button
            v-for="n in currentFolder" :key="n.id"
            class="fw__item" :class="{ 'fw__item--selected': selectedFile?.id === n.id }"
            @click="enterFolder(n)"
          >
            <div class="fw__item-icon">
              <svg v-if="n.type === 'folder'" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6">
                <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" fill="currentColor" fill-opacity="0.12"/>
                <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>
              </svg>
              <svg v-else viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <path d="M14 2v6h6M8 13h8M8 17h6"/>
              </svg>
            </div>
            <div class="fw__item-name">{{ n.name }}</div>
            <div class="fw__item-meta">
              <span v-if="n.type === 'file'">{{ n.ext?.toUpperCase() }}</span>
              <span v-if="n.size">{{ n.size }}</span>
            </div>
            <div v-if="n.owner" class="fw__item-owner">@{{ n.owner }}</div>
          </button>
        </div>
      </section>

      <aside v-if="selectedFile" class="fw__preview">
        <div class="fw__preview-head">
          <h3>{{ selectedFile.name }}</h3>
          <button class="fw__preview-close" @click="selectedFile = null">×</button>
        </div>
        <div class="fw__preview-meta">
          <div><span>类型</span><b>{{ selectedFile.ext?.toUpperCase() }}</b></div>
          <div><span>大小</span><b>{{ selectedFile.size }}</b></div>
          <div><span>所有者</span><b>@{{ selectedFile.owner }}</b></div>
          <div><span>修改</span><b>{{ selectedFile.updatedAt }}</b></div>
        </div>
        <div class="fw__preview-body">
          <div class="fw__preview-box">
            <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>
            <div>文件预览</div>
            <div class="fw__preview-hint">点击下载查看完整内容</div>
          </div>
        </div>
        <div class="fw__preview-actions">
          <Button size="sm" variant="secondary">下载</Button>
          <Button size="sm" variant="ghost">重命名</Button>
          <Button size="sm" variant="ghost" @click="selectedFile = null">关闭</Button>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.fw { padding: 24px 28px 60px; max-width: 1480px; margin: 0 auto; }
.fw__head { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 22px; gap: 16px; }
.fw__head h1 { font-size: 22px; font-weight: 600; letter-spacing: -0.02em; margin-bottom: 4px; }
.fw__head p { color: var(--text-secondary); font-size: 13px; }
.fw__head-actions { display: flex; gap: 6px; }

.fw__body {
  display: grid;
  grid-template-columns: 220px 1fr 320px;
  gap: 14px;
  min-height: 500px;
}
.fw__tree {
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 12px;
}
.fw__h {
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-muted);
  padding: 4px 6px 8px;
}
.fw__tree-list, .fw__tree-list ul { list-style: none; margin: 0; padding: 0; }
.fw__tree-list ul { padding-left: 22px; }
.fw__tree-list li {
  font-size: 12.5px;
  color: var(--text-secondary);
  padding: 3px 6px;
  cursor: pointer;
  border-radius: 5px;
  transition: background var(--t-fast);
}
.fw__tree-list li:hover { background: var(--bg-hover); color: var(--text-primary); }
.fw__tree-row {
  display: flex; align-items: center; gap: 6px;
  padding: 4px 6px;
  border-radius: 5px;
  color: var(--text-primary);
  font-size: 13px;
  cursor: pointer;
}
.fw__tree-row:hover { background: var(--bg-hover); }
.fw__icon { font-size: 14px; }
.fw__count { margin-left: auto; font-size: 10.5px; color: var(--text-muted); }

.fw__main { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.fw__crumb {
  display: flex; align-items: center; gap: 4px;
  font-size: 12.5px;
  color: var(--text-muted);
}
.fw__crumb-item { padding: 2px 6px; border-radius: 4px; cursor: pointer; }
.fw__crumb-item:hover { background: var(--bg-hover); color: var(--text-primary); }
.fw__crumb-sep { color: var(--text-muted); }

.fw__up {
  display: inline-flex; align-items: center; gap: 4px;
  font-size: 11.5px;
  color: var(--text-muted);
  padding: 4px 8px;
  border-radius: 6px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  cursor: pointer;
  align-self: flex-start;
}
.fw__up:hover { color: var(--text-primary); }

.fw__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 10px;
}
.fw__item {
  display: flex; flex-direction: column; align-items: center;
  text-align: center;
  padding: 18px 12px 14px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  cursor: pointer;
  transition: all var(--t-fast);
  gap: 4px;
}
.fw__item:hover { border-color: var(--accent); transform: translateY(-1px); }
.fw__item--selected { border-color: var(--accent); background: var(--accent-soft); }
.fw__item-icon {
  width: 56px; height: 56px;
  display: grid; place-items: center;
  border-radius: 12px;
  background: var(--bg-overlay);
  color: var(--accent);
  margin-bottom: 6px;
}
.fw__item-name { font-size: 12.5px; color: var(--text-primary); word-break: break-all; }
.fw__item-meta { display: flex; gap: 5px; font-size: 10.5px; color: var(--text-muted); }
.fw__item-owner { font-size: 10px; color: var(--accent); }

.fw__preview {
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  display: flex; flex-direction: column;
  overflow: hidden;
}
.fw__preview-head {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 14px;
  border-bottom: 1px solid var(--border-subtle);
}
.fw__preview-head h3 { font-size: 13.5px; font-weight: 600; font-family: var(--font-display); }
.fw__preview-close {
  width: 24px; height: 24px;
  border-radius: 5px;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 18px;
}
.fw__preview-close:hover { background: var(--bg-hover); color: var(--text-primary); }
.fw__preview-meta { padding: 12px 14px; display: flex; flex-direction: column; gap: 4px; }
.fw__preview-meta div { display: flex; justify-content: space-between; font-size: 12px; }
.fw__preview-meta span { color: var(--text-muted); }
.fw__preview-meta b { color: var(--text-primary); font-family: var(--font-mono); font-weight: 500; }
.fw__preview-body { padding: 14px; flex: 1; }
.fw__preview-box {
  height: 100%;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 8px;
  background: var(--bg-overlay);
  border: 1px dashed var(--border-subtle);
  border-radius: 10px;
  color: var(--text-muted);
  font-size: 12.5px;
}
.fw__preview-hint { font-size: 11px; }
.fw__preview-actions { padding: 12px 14px; border-top: 1px solid var(--border-subtle); display: flex; gap: 6px; }

@media (max-width: 1100px) {
  .fw__body { grid-template-columns: 200px 1fr; }
  .fw__preview { display: none; }
}
</style>
