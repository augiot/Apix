<script setup lang="ts">
import { ref } from 'vue'
import Card from '@/components/common/Card.vue'
import Tag from '@/components/common/Tag.vue'
import Button from '@/components/common/Button.vue'
import Input from '@/components/common/Input.vue'

const tab = ref<'providers' | 'general' | 'sandbox' | 'about'>('providers')

const sandboxImage = ref('apix/agent-sandbox:latest')
const sandboxCpu = ref('2')
const sandboxRam = ref('4')
const sandboxTimeout = ref('60')

const providers = ref([
  { id: 'p1', name: 'OpenAI',     type: 'openai',    baseUrl: 'https://api.openai.com/v1',     keyMask: 'sk-****H8sJ',     enabled: true,  models: 6 },
  { id: 'p2', name: 'DeepSeek',   type: 'openai',    baseUrl: 'https://api.deepseek.com',       keyMask: 'sk-****3aP2',     enabled: true,  models: 2 },
  { id: 'p3', name: '月之暗面',    type: 'openai',    baseUrl: 'https://api.moonshot.cn/v1',     keyMask: 'sk-****MnQ9',     enabled: true,  models: 2 },
  { id: 'p4', name: 'Ollama (本地)',type: 'ollama',   baseUrl: 'http://127.0.0.1:11434',         keyMask: '无需密钥',         enabled: false, models: 4 }
])
</script>

<template>
  <div class="set">
    <header class="set__head">
      <div>
        <h1>设置</h1>
        <p>模型供应商、沙箱、系统配置。</p>
      </div>
    </header>

    <nav class="set__tabs">
      <button v-for="t in [
        { id: 'providers', label: '模型供应商' },
        { id: 'general',   label: '通用' },
        { id: 'sandbox',   label: '沙箱' },
        { id: 'about',     label: '关于' }
      ]" :key="t.id"
        class="set__tab" :class="{ 'set__tab--active': tab === t.id }"
        @click="tab = t.id as any"
      >{{ t.label }}</button>
    </nav>

    <div v-if="tab === 'providers'" class="set__grid stagger">
      <Card v-for="p in providers" :key="p.id" class="prov">
        <div class="prov__head">
          <div class="prov__icon">{{ p.name[0] }}</div>
          <div class="prov__name">
            <div>
              {{ p.name }}
              <Tag :variant="p.enabled ? 'success' : 'default'" size="sm">
                {{ p.enabled ? '已启用' : '未启用' }}
              </Tag>
            </div>
            <div class="prov__url">{{ p.baseUrl }}</div>
          </div>
        </div>
        <div class="prov__meta">
          <div>
            <div class="prov__meta-l">类型</div>
            <div class="prov__meta-v">{{ p.type }}</div>
          </div>
          <div>
            <div class="prov__meta-l">模型数</div>
            <div class="prov__meta-v">{{ p.models }}</div>
          </div>
          <div>
            <div class="prov__meta-l">API Key</div>
            <div class="prov__meta-v prov__key">{{ p.keyMask }}</div>
          </div>
        </div>
        <footer class="prov__foot">
          <Button size="sm" variant="secondary">编辑</Button>
          <Button size="sm" variant="ghost">健康检查</Button>
        </footer>
      </Card>
      <Card class="prov prov--add">
        <div>
          <div class="prov__add-icon">+</div>
          <div>添加自定义供应商</div>
          <div class="prov__add-sub">支持任意 OpenAI 兼容协议</div>
        </div>
      </Card>
    </div>

    <div v-if="tab === 'general'" class="set__section">
      <Card title="界面">
        <div class="form-row">
          <div class="form-row__l">
            <span>主题</span>
            <small>浅色 / 深色 / 跟随系统</small>
          </div>
          <div class="form-row__r">
            <button class="opt opt--active">深色</button>
            <button class="opt">浅色</button>
            <button class="opt">跟随系统</button>
          </div>
        </div>
        <div class="form-row">
          <div class="form-row__l">
            <span>语言</span>
            <small>界面语言（即将支持）</small>
          </div>
          <div class="form-row__r">
            <button class="opt opt--active">简体中文</button>
            <button class="opt">English</button>
          </div>
        </div>
      </Card>
    </div>

    <div v-if="tab === 'sandbox'" class="set__section">
      <Card title="Agent 沙箱" subtitle="隔离执行 Agent 生成的代码，保护主机安全。">
        <div class="form-row">
          <div class="form-row__l"><span>运行模式</span></div>
          <div class="form-row__r">
            <button class="opt opt--active">Docker</button>
            <button class="opt">本地子进程</button>
            <button class="opt">禁用</button>
          </div>
        </div>
        <div class="form-row">
          <div class="form-row__l"><span>镜像</span></div>
          <div class="form-row__r">
            <Input v-model="sandboxImage" monospace />
          </div>
        </div>
        <div class="form-row">
          <div class="form-row__l"><span>资源限制</span></div>
          <div class="form-row__r form-row__r--inline">
            <Input v-model="sandboxCpu" prefix="CPU" />
            <Input v-model="sandboxRam" prefix="RAM (GB)" />
            <Input v-model="sandboxTimeout" prefix="Timeout (s)" />
          </div>
        </div>
      </Card>
    </div>

    <div v-if="tab === 'about'" class="set__section">
      <Card title="Apix Web">
        <div class="about">
          <div class="about__row"><span>版本</span><b>v1.0.0</b></div>
          <div class="about__row"><span>前端</span><b>Vue 3 · TypeScript · Vite</b></div>
          <div class="about__row"><span>后端</span><b>AGENT · FILE · MEMORY · TASK</b></div>
          <div class="about__row"><span>License</span><b>GNU GPL v3.0</b></div>
          <div class="about__row"><span>融合项目</span><b>Apix · Keji-agent · openAgent</b></div>
          <div class="about__row"><span>新增能力</span><b>数据源语义层 · NL2SQL</b></div>
        </div>
      </Card>
    </div>
  </div>
</template>

<style scoped>
.set { padding: 24px 28px 60px; max-width: 1480px; margin: 0 auto; }
.set__head { margin-bottom: 18px; }
.set__head h1 { font-size: 22px; font-weight: 600; letter-spacing: -0.02em; margin-bottom: 4px; }
.set__head p { color: var(--text-secondary); font-size: 13px; }

.set__tabs { display: flex; gap: 4px; margin-bottom: 18px; padding: 4px; background: var(--bg-elevated); border: 1px solid var(--border-subtle); border-radius: 10px; width: fit-content; }
.set__tab {
  padding: 6px 14px;
  font-size: 12.5px;
  color: var(--text-muted);
  border-radius: 7px;
  cursor: pointer;
  transition: all var(--t-fast);
}
.set__tab:hover { color: var(--text-primary); }
.set__tab--active { background: var(--accent-soft); color: var(--accent); }

.set__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 14px;
}
.prov { padding: 18px 20px; }
.prov__head { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.prov__icon {
  width: 40px; height: 40px;
  border-radius: 10px;
  background: var(--accent-soft);
  color: var(--accent);
  display: grid; place-items: center;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 16px;
}
.prov__name { flex: 1; }
.prov__name > div:first-child {
  display: flex; align-items: center; gap: 6px;
  font-family: var(--font-display);
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 2px;
}
.prov__url { font-family: var(--font-mono); font-size: 11px; color: var(--text-muted); }

.prov__meta {
  display: grid; grid-template-columns: 1fr 1fr 1fr;
  gap: 8px;
  padding: 10px 12px;
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  margin-bottom: 12px;
}
.prov__meta-l { font-size: 10.5px; color: var(--text-muted); margin-bottom: 2px; }
.prov__meta-v { font-size: 12px; color: var(--text-primary); font-family: var(--font-mono); }
.prov__key { color: var(--accent); }

.prov__foot { display: flex; gap: 6px; padding-top: 8px; border-top: 1px dashed var(--border-subtle); }

.prov--add {
  display: grid; place-items: center;
  border-style: dashed; border-color: var(--border-strong);
  text-align: center; color: var(--text-muted);
  min-height: 200px;
}
.prov--add:hover { color: var(--text-primary); }
.prov__add-icon {
  font-size: 28px;
  width: 44px; height: 44px;
  border-radius: 50%;
  background: var(--bg-overlay);
  border: 1px dashed var(--border-strong);
  display: grid; place-items: center;
  margin: 0 auto 8px;
}
.prov__add-sub { font-size: 11px; margin-top: 4px; }

.set__section { max-width: 720px; }
.form-row {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px dashed var(--border-subtle);
  gap: 12px;
}
.form-row:last-child { border-bottom: none; }
.form-row__l { display: flex; flex-direction: column; gap: 2px; }
.form-row__l span { font-size: 13px; color: var(--text-primary); font-weight: 500; }
.form-row__l small { font-size: 11.5px; color: var(--text-muted); }
.form-row__r { display: flex; gap: 4px; }
.form-row__r--inline { gap: 8px; }
.opt {
  padding: 5px 12px;
  font-size: 12.5px;
  color: var(--text-secondary);
  background: var(--bg-overlay);
  border: 1px solid var(--border-subtle);
  border-radius: 7px;
  cursor: pointer;
  transition: all var(--t-fast);
}
.opt:hover { color: var(--text-primary); }
.opt--active { background: var(--accent-soft); color: var(--accent); border-color: rgba(79,138,255,0.25); }

.about { display: flex; flex-direction: column; gap: 6px; }
.about__row { display: flex; justify-content: space-between; font-size: 13px; padding: 4px 0; }
.about__row span { color: var(--text-muted); }
.about__row b { color: var(--text-primary); font-weight: 500; }
</style>
