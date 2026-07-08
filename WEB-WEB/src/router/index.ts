import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { setupAuthGuard } from './guards'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/login/LoginPage.vue'),
    meta: { layout: 'blank', public: true }
  },
  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    redirect: '/home',
    children: [
      { path: 'home',     name: 'home',     component: () => import('@/views/home/HomePage.vue'),     meta: { title: '首页' } },
      { path: 'chat',     name: 'chat',     component: () => import('@/views/chat/ChatLayout.vue'),    meta: { title: '对话' } },
      { path: 'chat/:id', name: 'chat-one', component: () => import('@/views/chat/ChatLayout.vue'),    meta: { title: '对话' } },
      { path: 'workflow',          name: 'workflow-list',    component: () => import('@/views/workflow/WorkflowList.vue'),   meta: { title: '工作流' } },
      { path: 'workflow/:id',      name: 'workflow-editor',  component: () => import('@/views/workflow/WorkflowEditor.vue'), meta: { title: '工作流编辑器' } },
      { path: 'semantic',                       name: 'semantic-home',    component: () => import('@/views/semantic/SemanticHome.vue'),   meta: { title: '数据语义层' } },
      { path: 'semantic/datasources',           name: 'semantic-ds',      component: () => import('@/views/semantic/DataSourceList.vue'), meta: { title: '数据源' } },
      { path: 'semantic/datasources/:id',       name: 'semantic-ds-edit', component: () => import('@/views/semantic/DataSourceEdit.vue'), meta: { title: '数据源详情' } },
      { path: 'semantic/models',                name: 'semantic-models',  component: () => import('@/views/semantic/SemanticModel.vue'),  meta: { title: '语义模型' } },
      { path: 'semantic/metrics',               name: 'semantic-metrics', component: () => import('@/views/semantic/MetricList.vue'),     meta: { title: '指标管理' } },
      { path: 'semantic/metrics/:id',           name: 'semantic-metric-edit', component: () => import('@/views/semantic/MetricEdit.vue'), meta: { title: '指标编辑' } },
      { path: 'semantic/nl2sql',                name: 'semantic-nl2sql',  component: () => import('@/views/semantic/NL2SQLPanel.vue'),   meta: { title: '自然语言查询' } },
      { path: 'rag',         name: 'rag',        component: () => import('@/views/rag/RagPage.vue'),         meta: { title: '知识库' } },
      { path: 'tools/mcp',   name: 'tools-mcp',  component: () => import('@/views/tools/McpPage.vue'),       meta: { title: 'MCP 服务' } },
      { path: 'tools/skill', name: 'tools-skill',component: () => import('@/views/tools/SkillPage.vue'),     meta: { title: '技能' } },
      { path: 'tools/role',  name: 'tools-role', component: () => import('@/views/tools/RolePage.vue'),      meta: { title: '角色卡' } },
      { path: 'file',        name: 'file',       component: () => import('@/views/file/FileWorkspace.vue'),  meta: { title: '文件' } },
      { path: 'team',        name: 'team',       component: () => import('@/views/team/TeamPage.vue'),       meta: { title: '团队', requiresAdmin: true } },
      { path: 'settings',    name: 'settings',   component: () => import('@/views/settings/SettingsPage.vue'), meta: { title: '设置' } }
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/home' }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

setupAuthGuard(router)
export default router
