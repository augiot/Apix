import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type Role = 'admin' | 'member' | 'readonly'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  avatar?: string
  team?: string
}

const STORAGE_KEY = 'apix-web-auth-v1'

interface PersistShape {
  token: string
  user: User | null
}

function readStorage(): PersistShape {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return { token: '', user: null }
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string>('')
  const user = ref<User | null>(null)

  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')

  function hydrateFromStorage() {
    if (token.value) return
    const { token: t, user: u } = readStorage()
    if (t) token.value = t
    if (u) user.value = u
  }

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: token.value, user: user.value }))
  }

  async function login(username: string, password: string) {
    // v1.0 mock：用户名 admin / apixdemo / readonly，密码任意
    await new Promise(r => setTimeout(r, 400))
    const role: Role =
      username.toLowerCase().includes('admin') ? 'admin' :
      username.toLowerCase().includes('read')  ? 'readonly' : 'member'
    const u: User = {
      id: 'u-' + Math.random().toString(36).slice(2, 8),
      name: username,
      email: `${username}@apix.local`,
      role,
      team: 'Apix Studio'
    }
    token.value = 'mock-jwt.' + Math.random().toString(36).slice(2)
    user.value = u
    persist()
  }

  function logout() {
    token.value = ''
    user.value = null
    localStorage.removeItem(STORAGE_KEY)
  }

  function setTheme(theme: 'dark' | 'light') {
    document.documentElement.setAttribute('data-theme', theme)
  }

  return { token, user, isAuthenticated, isAdmin, hydrateFromStorage, login, logout, setTheme }
})
