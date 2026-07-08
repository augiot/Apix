import { defineStore } from 'pinia'
import { ref } from 'vue'

export type ToastKind = 'info' | 'success' | 'warning' | 'error'
export interface Toast {
  id: string
  kind: ToastKind
  text: string
}

export const useGlobalStore = defineStore('global', () => {
  const theme = ref<'dark' | 'light'>('dark')
  const drawerOpen = ref<boolean>(false)
  const toasts = ref<Toast[]>([])

  function applyTheme(t: 'dark' | 'light') {
    theme.value = t
    document.documentElement.setAttribute('data-theme', t)
    localStorage.setItem('apix-web-theme', t)
  }

  function toggleTheme() {
    applyTheme(theme.value === 'dark' ? 'light' : 'dark')
  }

  function toast(text: string, kind: ToastKind = 'info') {
    const id = 't-' + Date.now() + Math.random().toString(36).slice(2, 6)
    toasts.value.push({ id, kind, text })
    setTimeout(() => {
      toasts.value = toasts.value.filter(t => t.id !== id)
    }, 3500)
  }

  function hydrate() {
    const t = localStorage.getItem('apix-web-theme') as 'dark' | 'light' | null
    if (t) applyTheme(t)
  }

  return { theme, drawerOpen, toasts, applyTheme, toggleTheme, toast, hydrate }
})
