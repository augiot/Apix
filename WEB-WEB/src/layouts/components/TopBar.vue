<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { useGlobalStore } from '@/stores/global'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { ref } from 'vue'

defineProps<{ title: string }>()
const emit = defineEmits<{ (e: 'logout'): void }>()

const auth = useAuthStore()
const global_ = useGlobalStore()
const route = useRoute()
const router = useRouter()

const menuOpen = ref(false)
const search = ref('')

function onSearch() {
  if (!search.value.trim()) return
  router.push({ name: 'chat' })
}

function back() {
  if (window.history.length > 1) router.back()
  else router.push('/home')
}
</script>

<template>
  <header class="top">
    <div class="top__left">
      <button class="top__back" @click="back" title="返回">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 18l-6-6 6-6"/></svg>
      </button>
      <div class="top__crumb">
        <span class="top__home">Apix</span>
        <span class="top__sep">/</span>
        <span class="top__title">{{ title }}</span>
      </div>
    </div>

    <div class="top__center">
      <div class="top__search">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
        <input v-model="search" placeholder="搜索会话、文件、指标… ⌘K" @keydown.enter="onSearch" />
        <kbd>⌘K</kbd>
      </div>
    </div>

    <div class="top__right">
      <button class="top__icon" :title="global_.theme === 'dark' ? '切换浅色' : '切换深色'" @click="global_.toggleTheme">
        <svg v-if="global_.theme === 'dark'" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
        <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/></svg>
      </button>
      <button class="top__icon" title="通知">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 8a6 6 0 1 1 12 0v4l2 3H4l2-3V8z"/><path d="M10 19a2 2 0 0 0 4 0"/></svg>
        <span class="top__dot" />
      </button>
      <div class="top__user" @click="menuOpen = !menuOpen" v-click-outside="() => menuOpen = false">
        <div class="top__avatar">{{ (auth.user?.name || '?').slice(0, 1).toUpperCase() }}</div>
        <div class="top__user-info">
          <div class="top__user-name">{{ auth.user?.name || '未登录' }}</div>
          <div class="top__user-role">{{ auth.user?.role || '' }}</div>
        </div>
        <div v-if="menuOpen" class="top__menu" @click.stop>
          <RouterLink to="/settings" class="top__menu-item">设置</RouterLink>
          <RouterLink to="/team" class="top__menu-item" v-if="auth.isAdmin">团队管理</RouterLink>
          <div class="top__menu-sep" />
          <div class="top__menu-item top__menu-item--danger" @click="emit('logout')">退出登录</div>
        </div>
      </div>
    </div>
  </header>
</template>

<script lang="ts">
import type { Directive } from 'vue'
const clickOutside: Directive<HTMLElement, () => void> = {
  mounted(el, binding) {
    (el as any).__co = (e: Event) => {
      if (!(el as HTMLElement).contains(e.target as Node)) binding.value()
    }
    document.addEventListener('mousedown', (el as any).__co)
  },
  unmounted(el) {
    document.removeEventListener('mousedown', (el as any).__co)
  }
}
export default {
  name: 'TopBar',
  directives: { clickOutside }
}
</script>

<style scoped>
.top {
  height: var(--topbar-h);
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  padding: 0 16px;
  gap: 16px;
  background: var(--bg-elevated);
  position: relative;
  z-index: 10;
}
.top__left { display: flex; align-items: center; gap: 10px; min-width: 0; }
.top__back {
  width: 30px; height: 30px;
  border-radius: 8px;
  display: grid; place-items: center;
  color: var(--text-secondary);
  transition: background var(--t-fast), color var(--t-fast);
}
.top__back:hover { background: var(--bg-hover); color: var(--text-primary); }
.top__crumb {
  display: flex; align-items: baseline; gap: 8px;
  font-size: 13px;
}
.top__home { color: var(--text-muted); }
.top__sep { color: var(--text-muted); }
.top__title {
  font-family: var(--font-display);
  font-weight: 600;
  color: var(--text-primary);
  font-size: 14px;
  letter-spacing: -0.01em;
}
.top__center { flex: 1; display: flex; justify-content: center; }
.top__search {
  display: flex; align-items: center; gap: 8px;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 6px 10px;
  width: 100%;
  max-width: 460px;
  color: var(--text-muted);
  transition: border-color var(--t-fast), background var(--t-fast);
}
.top__search:focus-within {
  border-color: var(--accent);
  background: var(--bg-base);
  color: var(--text-secondary);
}
.top__search input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  font-size: 13px;
  color: var(--text-primary);
}
.top__search kbd {
  font-family: var(--font-mono);
  font-size: 10.5px;
  padding: 2px 5px;
  border-radius: 4px;
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  color: var(--text-muted);
}
.top__right { display: flex; align-items: center; gap: 8px; }
.top__icon {
  width: 34px; height: 34px;
  border-radius: 8px;
  display: grid; place-items: center;
  color: var(--text-secondary);
  position: relative;
  transition: background var(--t-fast), color var(--t-fast);
}
.top__icon:hover { background: var(--bg-hover); color: var(--text-primary); }
.top__dot {
  position: absolute; top: 8px; right: 9px;
  width: 7px; height: 7px;
  border-radius: 50%;
  background: var(--pink);
  box-shadow: 0 0 0 2px var(--bg-elevated);
}
.top__user {
  display: flex; align-items: center; gap: 8px;
  padding: 4px 8px 4px 4px;
  border-radius: 10px;
  border: 1px solid var(--border-subtle);
  cursor: pointer;
  position: relative;
  transition: background var(--t-fast);
}
.top__user:hover { background: var(--bg-hover); }
.top__avatar {
  width: 26px; height: 26px;
  border-radius: 6px;
  background: var(--gradient-brand);
  color: #fff;
  display: grid; place-items: center;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 12px;
}
.top__user-info { line-height: 1.15; }
.top__user-name { font-size: 12.5px; color: var(--text-primary); font-weight: 500; }
.top__user-role { font-size: 10.5px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.06em; }
.top__menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  box-shadow: var(--shadow-lg);
  min-width: 180px;
  padding: 6px;
  display: flex; flex-direction: column;
  gap: 2px;
}
.top__menu-item {
  padding: 7px 10px;
  border-radius: 6px;
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: background var(--t-fast), color var(--t-fast);
}
.top__menu-item:hover { background: var(--bg-hover); color: var(--text-primary); }
.top__menu-item--danger { color: var(--danger); }
.top__menu-sep { height: 1px; background: var(--border-subtle); margin: 4px 2px; }
</style>
