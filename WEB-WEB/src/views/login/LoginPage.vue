<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useGlobalStore } from '@/stores/global'
import Button from '@/components/common/Button.vue'
import Input from '@/components/common/Input.vue'

const auth = useAuthStore()
const global_ = useGlobalStore()
const router = useRouter()
const route = useRoute()

const username = ref('admin')
const password = ref('apix-demo')
const remember = ref(true)
const loading = ref(false)

const presets = [
  { name: 'admin', desc: '管理员（团队管理）' },
  { name: 'apixdemo', desc: '成员（读写工具）' },
  { name: 'readonly', desc: '只读（查询类工具）' }
]

async function submit() {
  if (!username.value) return
  loading.value = true
  try {
    await auth.login(username.value, password.value)
    global_.toast(`欢迎回来，${auth.user?.name}`, 'success')
    const redirect = (route.query.redirect as string) || '/home'
    router.push(redirect)
  } catch (e: any) {
    global_.toast(e?.message || '登录失败', 'error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login">
    <div class="login__art" aria-hidden="true">
      <div class="art-grid" />
      <div class="art-orb art-orb--1" />
      <div class="art-orb art-orb--2" />
      <div class="art-orb art-orb--3" />
      <div class="art-rings" />
      <div class="art-content">
        <div class="art-brand">
          <svg viewBox="0 0 32 32" width="22" height="22">
            <defs>
              <linearGradient id="lg-login" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0" stop-color="#4F8AFF"/>
                <stop offset="0.5" stop-color="#8A5CF7"/>
                <stop offset="1" stop-color="#FF6FB3"/>
              </linearGradient>
            </defs>
            <rect x="2" y="2" width="28" height="28" rx="7" fill="url(#lg-login)"/>
            <path d="M9 10h7a4 4 0 0 1 0 8h-3v4H9V10zm4 5h3a1 1 0 0 0 0-2h-3v2z" fill="#fff"/>
          </svg>
          <span>Apix</span>
        </div>
        <h1 class="art-title">
          Build · Collaborate · <br/>Execute with AI Agents
        </h1>
        <p class="art-sub">
          一个为团队打造的 AI Agent 协作平台。<br/>
          融合多智能体、消息节点化、可视化工作流与<span class="hl">企业数据语义层</span>。
        </p>
        <div class="art-features">
          <div class="art-feat">
            <span class="dot dot--1" />
            <div>
              <div class="art-feat__t">多智能体协作</div>
              <div class="art-feat__d">Leader 调度，子代理并行</div>
            </div>
          </div>
          <div class="art-feat">
            <span class="dot dot--2" />
            <div>
              <div class="art-feat__t">DAG 工作流</div>
              <div class="art-feat__d">拖拽编排，事件驱动执行</div>
            </div>
          </div>
          <div class="art-feat">
            <span class="dot dot--3" />
            <div>
              <div class="art-feat__t">数据语义层 ⭐</div>
              <div class="art-feat__d">NL2SQL，让数据自己说话</div>
            </div>
          </div>
        </div>
        <div class="art-footer">
          v1.0 · Powered by Open Source
        </div>
      </div>
    </div>

    <div class="login__form">
      <div class="form">
        <div class="form__head">
          <h2>登录控制台</h2>
          <p>使用团队账号登录，或选择下方示例角色快速体验。</p>
        </div>

        <form @submit.prevent="submit" class="form__body">
          <div class="form__field">
            <label>账号</label>
            <Input v-model="username" placeholder="用户名" block />
          </div>
          <div class="form__field">
            <label>密码</label>
            <Input v-model="password" type="password" placeholder="任意密码（演示版）" block />
          </div>
          <div class="form__row">
            <label class="checkbox">
              <input type="checkbox" v-model="remember" />
              <span>记住我（7 天）</span>
            </label>
            <a class="form__link">忘记密码？</a>
          </div>
          <Button type="submit" variant="gradient" size="lg" :loading="loading" block>
            登录控制台
          </Button>
        </form>

        <div class="form__divider"><span>或选择示例角色</span></div>

        <div class="form__presets">
          <button
            v-for="p in presets"
            :key="p.name"
            class="preset"
            :class="{ 'preset--active': username === p.name }"
            @click="username = p.name"
            type="button"
          >
            <span class="preset__name">@{{ p.name }}</span>
            <span class="preset__desc">{{ p.desc }}</span>
          </button>
        </div>

        <div class="form__footer">
          <span>还不是团队成员？</span>
          <a>申请加入</a>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  height: 100vh;
  background: var(--bg-base);
}
.login__art {
  position: relative;
  background: linear-gradient(135deg, #0E1322 0%, #1A1230 60%, #2B1340 100%);
  overflow: hidden;
  display: flex; align-items: center;
  padding: 56px 64px;
  color: #fff;
  border-right: 1px solid var(--border-subtle);
}
.art-grid {
  position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px);
  background-size: 32px 32px;
  mask-image: radial-gradient(ellipse at 30% 30%, #000 30%, transparent 80%);
}
.art-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
  opacity: 0.55;
}
.art-orb--1 { width: 460px; height: 460px; background: #4F8AFF; top: -120px; left: -100px; }
.art-orb--2 { width: 420px; height: 420px; background: #8A5CF7; bottom: -120px; right: -80px; }
.art-orb--3 { width: 360px; height: 360px; background: #FF6FB3; top: 40%; right: 10%; opacity: 0.3; }
.art-rings {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 70% 30%, rgba(79,138,255,0.10) 0, transparent 40%),
    radial-gradient(circle at 30% 70%, rgba(138,92,247,0.10) 0, transparent 40%);
}
.art-content { position: relative; z-index: 2; max-width: 480px; }
.art-brand {
  display: inline-flex; align-items: center; gap: 8px;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 15px;
  letter-spacing: -0.01em;
  padding: 6px 12px 6px 6px;
  border-radius: 999px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.1);
  backdrop-filter: blur(8px);
  margin-bottom: 28px;
}
.art-title {
  font-size: 36px;
  line-height: 1.1;
  letter-spacing: -0.02em;
  font-weight: 600;
  margin-bottom: 14px;
}
.art-sub {
  font-size: 14px;
  color: rgba(230,232,238,0.75);
  line-height: 1.7;
  margin-bottom: 28px;
}
.art-sub .hl { color: #fff; background: var(--gradient-brand); -webkit-background-clip: text; background-clip: text; color: transparent; }
.art-features { display: flex; flex-direction: column; gap: 14px; }
.art-feat { display: flex; align-items: center; gap: 12px; }
.art-feat .dot { width: 10px; height: 10px; border-radius: 50%; }
.dot--1 { background: #4F8AFF; box-shadow: 0 0 0 4px rgba(79,138,255,0.2); }
.dot--2 { background: #8A5CF7; box-shadow: 0 0 0 4px rgba(138,92,247,0.2); }
.dot--3 { background: #FF6FB3; box-shadow: 0 0 0 4px rgba(255,111,179,0.2); }
.art-feat__t { font-weight: 600; font-size: 14px; }
.art-feat__d { font-size: 12.5px; color: rgba(230,232,238,0.6); }
.art-footer {
  position: absolute;
  bottom: 24px;
  left: 64px;
  right: 64px;
  font-size: 11.5px;
  color: rgba(255,255,255,0.4);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  display: flex; justify-content: space-between;
}

.login__form {
  display: grid; place-items: center;
  padding: 40px 24px;
  background: var(--bg-base);
}
.form {
  width: 100%;
  max-width: 380px;
}
.form__head { margin-bottom: 28px; }
.form__head h2 {
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.015em;
  margin-bottom: 6px;
}
.form__head p { color: var(--text-secondary); font-size: 13px; }
.form__body { display: flex; flex-direction: column; gap: 14px; }
.form__field { display: flex; flex-direction: column; gap: 6px; }
.form__field label { font-size: 12px; color: var(--text-secondary); font-weight: 500; }
.form__row {
  display: flex; align-items: center; justify-content: space-between;
  font-size: 12.5px;
  color: var(--text-secondary);
}
.checkbox { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; }
.checkbox input { accent-color: var(--accent); }
.form__link { color: var(--accent); cursor: pointer; }
.form__divider {
  text-align: center; font-size: 11px; color: var(--text-muted);
  position: relative; margin: 22px 0 14px;
  letter-spacing: 0.05em; text-transform: uppercase;
}
.form__divider::before {
  content: ''; position: absolute; left: 0; right: 0; top: 50%;
  height: 1px; background: var(--border-subtle);
}
.form__divider span { position: relative; background: var(--bg-base); padding: 0 12px; }
.form__presets { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
.preset {
  text-align: left;
  padding: 10px 12px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  display: flex; flex-direction: column; gap: 2px;
  transition: all var(--t-fast);
  cursor: pointer;
}
.preset:hover { border-color: var(--border-strong); }
.preset--active { border-color: var(--accent); background: var(--accent-soft); }
.preset__name { font-family: var(--font-mono); font-size: 12px; color: var(--text-primary); }
.preset__desc { font-size: 10.5px; color: var(--text-muted); }
.form__footer { margin-top: 22px; text-align: center; font-size: 12.5px; color: var(--text-secondary); }
.form__footer a { margin-left: 4px; }

@media (max-width: 900px) {
  .login { grid-template-columns: 1fr; }
  .login__art { display: none; }
}
</style>
