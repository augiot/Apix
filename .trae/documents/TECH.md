# Apix Web 技术架构文档

> 文档版本：v1.0 · 2026-07-08
> 适用范围：`/workspace/WEB-WEB/`（新增的纯前端工程）

---

## 1. 技术选型

| 维度 | 选型 | 理由 |
|---|---|---|
| 构建工具 | **Vite 5** | 启动快、HMR 强、原生支持 TS/Vue3 |
| 框架 | **Vue 3.4 + `<script setup>` + TypeScript 5** | 组合式 API、类型友好、迁移成本低 |
| 路由 | **Vue Router 4** | 嵌套路由 + 懒加载 |
| 状态管理 | **Pinia 2** | 轻量、TS 友好，替代 Vuex |
| UI 基础 | **自研 design token + 原子化 CSS** | 避免 Element Plus 与 Apix 原视觉风格冲突；最终风格需"克制工程感 + 高对比度" |
| 工作流画布 | **@vue-flow/core**（基于 dagre + d3-zoom） | 开源、社区成熟、可二次封装 |
| 图表 | **ECharts 5** | 指标 NL2SQL 图表展示 |
| 语法高亮 | **Shiki / highlight.js** | 代码块高亮 |
| Markdown | **markdown-it + KaTeX** | AI 回复渲染 |
| HTTP | **Axios** | 拦截器统一处理 JWT、错误 |
| WS | **原生 WebSocket + 重连封装** | 流式对话 |
| 工具 | **VueUse** | 防抖、resize、cookie 等 |

> **后端**：**完全沿用** Apix 现有四套 Python 服务（AGENT :5091 / FILE :5094 / MEMORY :5093 / TASK :5090），不在本次改造范围。

---

## 2. 目录结构

```
WEB-WEB/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.ts          # 用 Tailwind 做基础原子类 + 自定义 design token
├── postcss.config.js
├── public/
│   └── favicon.svg
└── src/
    ├── main.ts                  # 入口
    ├── App.vue                  # 根组件
    ├── router/
    │   ├── index.ts
    │   └── guards.ts            # JWT 守卫
    ├── stores/
    │   ├── auth.ts              # 当前用户/角色
    │   ├── chat.ts              # 对话状态
    │   ├── workflow.ts
    │   ├── semantic.ts
    │   └── global.ts
    ├── api/
    │   ├── http.ts              # axios 实例 + 拦截器
    │   ├── auth.ts
    │   ├── chat.ts
    │   ├── workflow.ts
    │   ├── semantic.ts          # 数据源/语义模型/指标/NL2SQL
    │   ├── rag.ts
    │   ├── mcp.ts
    │   ├── file.ts
    │   └── team.ts
    ├── layouts/
    │   ├── AppLayout.vue        # 三栏：侧栏 + 内容 + 抽屉
    │   ├── BlankLayout.vue
    │   └── components/
    │       ├── SideNav.vue
    │       ├── TopBar.vue
    │       └── RightDrawer.vue
    ├── views/
    │   ├── login/LoginPage.vue
    │   ├── home/HomePage.vue
    │   ├── chat/
    │   │   ├── ChatLayout.vue
    │   │   ├── SessionList.vue
    │   │   ├── MessageStream.vue
    │   │   ├── MessageBubble.vue
    │   │   ├── ToolCallCard.vue
    │   │   └── PlanTodoCard.vue
    │   ├── workflow/
    │   │   ├── WorkflowList.vue
    │   │   └── WorkflowEditor.vue     # @vue-flow
    │   ├── semantic/                  # ⭐ 核心新增
    │   │   ├── DataSourceList.vue
    │   │   ├── DataSourceEdit.vue
    │   │   ├── SemanticModel.vue      # 字段元信息 / 关系图
    │   │   ├── MetricList.vue
    │   │   ├── MetricEdit.vue
    │   │   └── NL2SQLPanel.vue
    │   ├── rag/RagPage.vue
    │   ├── tools/
    │   │   ├── McpPage.vue
    │   │   ├── SkillPage.vue
    │   │   └── RolePage.vue
    │   ├── file/FileWorkspace.vue
    │   ├── team/
    │   │   ├── MemberList.vue
    │   │   └── AuditLog.vue
    │   └── settings/SettingsPage.vue
    ├── components/
    │   ├── common/
    │   │   ├── Card.vue
    │   │   ├── Button.vue
    │   │   ├── Input.vue
    │   │   ├── Modal.vue
    │   │   ├── Tag.vue
    │   │   ├── EmptyState.vue
    │   │   └── CodeBlock.vue
    │   ├── chart/ChartPanel.vue         # ECharts 包装
    │   └── editor/
    │       ├── CodeEditor.vue
    │       └── SQLEditor.vue
    ├── styles/
    │   ├── tokens.css            # 颜色/字号/圆角/阴影变量
    │   ├── global.css
    │   └── markdown.css
    ├── utils/
    │   ├── auth.ts
    │   ├── format.ts
    │   ├── ws.ts
    │   └── mock/
    │       ├── chat.ts            # 离线时本地模拟流式
    │       ├── semantic.ts        # 数据源/指标 mock
    │       └── workflow.ts
    └── types/
        ├── api.d.ts
        ├── semantic.d.ts
        └── workflow.d.ts
```

---

## 3. 设计语言（Design Tokens）

> 目标风格：**深色工程感 + 高对比度 + 几何精确**。参考 Linear / Raycast / Vercel 思路，避免 Material 紫渐变。

### 3.1 颜色（深色为主）
```css
:root[data-theme='dark'] {
  --bg-base:        #0A0B0F;     /* 主背景 */
  --bg-elevated:    #13151B;     /* 卡片/侧栏 */
  --bg-overlay:     #1B1E27;
  --border-subtle:  #23262F;
  --border-strong:  #2E323D;

  --text-primary:   #E6E8EE;
  --text-secondary: #9BA0AC;
  --text-muted:     #6B7080;

  --accent:         #4F8AFF;     /* 蓝：主操作 */
  --accent-soft:    #4F8AFF22;
  --success:        #3CCB7F;
  --warning:        #F5B454;
  --danger:         #F26B6B;

  --gradient-hero:  linear-gradient(135deg, #4F8AFF 0%, #8A5CF7 50%, #FF6FB3 100%);
}

:root[data-theme='light'] {
  --bg-base:        #F7F8FA;
  --bg-elevated:    #FFFFFF;
  ...
}
```

### 3.2 字体
- **Display**：`Space Grotesk`（标题、Logo、按钮）
- **Mono**：`JetBrains Mono`（代码、SQL、JSON）
- **Body**：`Inter`（正文）—— **不**，按 web-dev 准则，要避免 Inter；改用 `"Manrope", "PingFang SC", system-ui`

> 选型：标题 **Space Grotesk** + 正文 **Manrope** + 等宽 **JetBrains Mono**

### 3.3 关键视觉
- 圆角统一 `--radius-md: 10px`；
- 卡片阴影 `0 1px 0 rgba(255,255,255,0.04) inset, 0 8px 24px rgba(0,0,0,0.32)`；
- Hover 反馈：透明度+边框高亮，不依赖颜色大跳；
- 关键操作按钮：实色 + 1px 高光内描边；
- 动画：所有过渡 180ms `cubic-bezier(0.2, 0.8, 0.2, 1)`。

---

## 4. 关键流程

### 4.1 启动与鉴权
```
[Login Page] --submit--> POST /api/auth/login --> JWT (httpOnly cookie)
                       |-> 同时存到 Pinia (供 UI 读取，不用于鉴权)
[Router Guard] 进入任何页面 -> 鉴权 -> 拉取 /api/auth/me -> 进 layout
```

### 4.2 流式对话
```
User -> /api/chat/send (POST) -> 立即返回 streamId
WS  /ws/chat/{streamId}        -> 增量 token
   - msg: {type:'text', delta:'...'}
   - msg: {type:'tool_call', name:'search_web', args:{...}}
   - msg: {type:'tool_result', result:'...'}
   - msg: {type:'done', usage:{...}}
前端按 delta 累加 → 触发响应式 re-render（节流 16ms）
```

### 4.3 工作流执行
```
[Editor 保存] --POST /api/workflow/ --> {id, version}
[Run 按钮]   --POST /api/workflow/{id}/run --> {runId}
WS  /ws/workflow/{runId}
   - node_start / node_end / node_error
   - 写入 store.workflow.runs[runId]
   - DAG 上对应节点染色 (running=蓝, success=绿, error=红)
```

### 4.4 语义层 NL2SQL
```
[Query 输入]  ─┐
                │
                ├─> POST /api/semantic/nl2sql
                │      body: { q, dataSourceIds?, modelId? }
                │      resp: { sql, explain, steps:[...] }
                │           │
                │           └─> POST /api/semantic/run {sql}
                │                 resp: { columns, rows, chartHint }
                │
                └─> UI 展示：解释 / SQL 高亮 / 结果表格 / ECharts 图表
```

> v1.0 阶段 `/api/semantic/*` 全部走前端 `utils/mock/semantic.ts` 模拟，确保视觉/交互完整可演示。后端真实实现交由后续 Sprint。

---

## 5. 状态管理约定

每个 store 文件保持简单 shape，**禁止跨 store 直接 import 对方内部**：
- `auth`：`user`, `token`, `role`
- `chat`：`sessions[]`, `currentSessionId`, `streamingMessage`
- `workflow`：`flows[]`, `currentFlow`, `runs{}`
- `semantic`：`dataSources[]`, `models[]`, `metrics[]`, `nl2sqlHistory[]`
- `global`：`theme`, `drawerOpen`, `toastQueue`

---

## 6. 性能策略

1. **路由懒加载**：每个 `view/*.vue` 走 `() => import()`；
2. **DAG 画布**：节点数 > 50 时启用虚拟化（vue-flow 自带 markerArea 优化）；
3. **流式 token**：用 `requestAnimationFrame` 节流，避免每 token 触发 reflow；
4. **图标**：用 `unplugin-icons` 按需引入，禁用全量；
5. **打包**：Vite 默认 code-splitting，gzip 后预算 ≤ 400KB 首屏。

---

## 7. 安全

- **API Key**：不存 localStorage，仅 session memory（关闭即清）；
- **JWT**：优先存 httpOnly cookie；降级方案 localStorage（明确告知用户风险）；
- **XSS**：Vue 模板默认转义；Markdown 渲染使用 `markdown-it` + `safe` 配置；
- **SQL 试跑**：只对 `SELECT` 显式允许；任何 `INSERT/UPDATE/DELETE` 必须二次确认；
- **文件上传**：限制类型与大小（默认 50MB / 单文件）。

---

## 8. 部署

- 产物：`pnpm build` → `dist/`
- 反代示例（Nginx）：
  ```nginx
  location / {
    root /var/www/apix-web/dist;
    try_files $uri $uri/ /index.html;
  }
  location /api/ {
    proxy_pass http://127.0.0.1:5091/;   # AGENT
  }
  location /api/file/   { proxy_pass http://127.0.0.1:5094/; }
  location /api/memory/ { proxy_pass http://127.0.0.1:5093/; }
  location /api/task/   { proxy_pass http://127.0.0.1:5090/; }
  ```
- 开发代理见 `vite.config.ts` 的 `server.proxy`。

---

## 9. 开发里程碑

| 阶段 | 内容 | 验收 |
|---|---|---|
| M1 | 工程脚手架、tokens、布局、登录、Dashboard | 能登录、看到 9 个导航项 |
| M2 | 对话（流式 + 工具卡 + 消息节点） | 端到端一次完整对话 |
| M3 | 知识库 / MCP / 角色 / 技能卡 | 每个页面 CRUD 可用 |
| M4 | DAG 工作流编辑器 | 可保存、可运行 |
| M5 | **数据源语义层** | mock 数据下 NL2SQL 完整闭环 |
| M6 | 团队管理 + 文件工作区 + 设置 | admin 视角完整 |
| M7 | 打磨、动效、响应式、文档 | 启动预览通过 |

---

## 10. 参考资料
- [Vue Flow 官方](https://vueflow.dev/)
- [Pinia 文档](https://pinia.vuejs.org/)
- [ECharts 文档](https://echarts.apache.org/)
- [Apix 原项目 README](https://github.com/augiot/Apix/tree/Version_2.2)
- [Keji-agent README](https://github.com/augiot/Keji-agent)
- [openAgent README](https://github.com/augiot/openAgent)
