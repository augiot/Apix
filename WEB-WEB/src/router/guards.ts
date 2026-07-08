import type { Router } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

export function setupAuthGuard(router: Router) {
  router.beforeEach((to) => {
    const auth = useAuthStore()
    auth.hydrateFromStorage()

    if (to.meta.public) return true
    if (!auth.isAuthenticated) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }
    if (to.meta.requiresAdmin && auth.user?.role !== 'admin') {
      return { name: 'home' }
    }
    return true
  })
}
