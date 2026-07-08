<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useRoute, RouterView, useRouter } from 'vue-router'
import SideNav from './components/SideNav.vue'
import TopBar from './components/TopBar.vue'
import ToastStack from './components/ToastStack.vue'
import { useGlobalStore } from '@/stores/global'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const global_ = useGlobalStore()
const auth = useAuthStore()

onMounted(() => {
  global_.hydrate()
  auth.hydrateFromStorage()
})

const pageTitle = computed(() => (route.meta?.title as string) || 'Apix Web')

function goLogin() {
  auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <div class="layout">
    <SideNav class="layout__side" />
    <div class="layout__main">
      <TopBar :title="pageTitle" @logout="goLogin" />
      <main class="layout__content">
        <RouterView v-slot="{ Component, route: r }">
          <transition name="page" mode="out-in">
            <component :is="Component" :key="r.fullPath" />
          </transition>
        </RouterView>
      </main>
    </div>
    <ToastStack />
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  height: 100vh;
  background: var(--bg-base);
  color: var(--text-primary);
}
.layout__side {
  width: var(--sidebar-w);
  flex-shrink: 0;
  border-right: 1px solid var(--border-subtle);
  background: var(--bg-elevated);
  display: flex;
  flex-direction: column;
}
.layout__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.layout__content {
  flex: 1;
  overflow: auto;
  position: relative;
}
.page-enter-active,
.page-leave-active {
  transition: opacity 220ms cubic-bezier(0.2, 0.8, 0.2, 1),
              transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.page-enter-from { opacity: 0; transform: translateY(6px); }
.page-leave-to   { opacity: 0; transform: translateY(-4px); }
</style>
