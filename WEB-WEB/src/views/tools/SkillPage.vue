<script setup lang="ts">
import { ref } from 'vue'
import Card from '@/components/common/Card.vue'
import Tag from '@/components/common/Tag.vue'
import Button from '@/components/common/Button.vue'

interface Skill {
  id: string
  name: string
  desc: string
  trigger: 'manual' | 'auto' | 'slash'
  lang: 'python' | 'javascript' | 'shell'
  source: string
  enabled: boolean
}

const skills = ref<Skill[]>([
  { id: 's1', name: 'git.commit-msg',     desc: '根据 diff 自动生成规范的 commit message',         trigger: 'auto',   lang: 'python',     source: 'team',  enabled: true },
  { id: 's2', name: 'pptx.generate',      desc: '从大纲生成 PPTX 演示文稿（python-pptx）',       trigger: 'slash',  lang: 'python',     source: 'team',  enabled: true },
  { id: 's3', name: 'csv.profile',        desc: '对上传 CSV 做字段画像与质量评估',                trigger: 'manual', lang: 'python',     source: 'mine',  enabled: true },
  { id: 's4', name: 'release-notes',      desc: '根据 commit 历史生成版本更新说明',              trigger: 'auto',   lang: 'javascript', source: 'team',  enabled: false },
  { id: 's5', name: 'sql.explain',        desc: 'EXPLAIN + 索引建议',                             trigger: 'manual', lang: 'shell',      source: 'mine',  enabled: true }
])
</script>

<template>
  <div class="skill">
    <header class="skill__head">
      <div>
        <h1>技能</h1>
        <p>把常用的"动作"封装成可复用的脚本，Agent 可在合适的时机自动调用。</p>
      </div>
      <Button variant="gradient">+ 新建技能</Button>
    </header>

    <div class="skill__grid stagger">
      <Card v-for="s in skills" :key="s.id" class="skill__card">
        <div class="skill__row">
          <div class="skill__head-row">
            <div class="skill__name">
              <span class="skill__slash">/{{ s.name }}</span>
              <Tag :variant="s.lang === 'python' ? 'accent' : s.lang === 'javascript' ? 'warning' : 'default'" size="sm">
                {{ s.lang }}
              </Tag>
            </div>
            <label class="skill__switch">
              <input type="checkbox" v-model="s.enabled" />
              <span />
            </label>
          </div>
          <p class="skill__desc">{{ s.desc }}</p>
          <div class="skill__meta">
            <span class="skill__chip">
              触发方式：{{ s.trigger === 'manual' ? '手动' : s.trigger === 'auto' ? '自动' : '/ 命令' }}
            </span>
            <span class="skill__chip">{{ s.source === 'team' ? '团队共享' : '个人' }}</span>
          </div>
          <footer class="skill__foot">
            <Button size="sm" variant="secondary">编辑</Button>
            <Button size="sm" variant="ghost">测试</Button>
          </footer>
        </div>
      </Card>
    </div>
  </div>
</template>

<style scoped>
.skill { padding: 24px 28px 60px; max-width: 1480px; margin: 0 auto; }
.skill__head { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 22px; gap: 16px; }
.skill__head h1 { font-size: 22px; font-weight: 600; letter-spacing: -0.02em; margin-bottom: 4px; }
.skill__head p { color: var(--text-secondary); font-size: 13px; }
.skill__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 14px;
}
.skill__card { padding: 16px 18px; }
.skill__head-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
.skill__name {
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--text-primary);
  display: flex; align-items: center; gap: 6px;
}
.skill__slash { color: var(--accent); }
.skill__desc { font-size: 12.5px; color: var(--text-secondary); margin-bottom: 10px; }
.skill__meta { display: flex; gap: 6px; margin-bottom: 12px; }
.skill__chip {
  font-size: 10.5px;
  padding: 2px 7px;
  border-radius: 5px;
  background: var(--bg-overlay);
  color: var(--text-secondary);
  border: 1px solid var(--border-subtle);
}
.skill__foot { display: flex; gap: 6px; padding-top: 10px; border-top: 1px dashed var(--border-subtle); }
.skill__switch { position: relative; width: 32px; height: 18px; }
.skill__switch input { opacity: 0; width: 0; height: 0; }
.skill__switch span {
  position: absolute; inset: 0;
  background: var(--bg-base);
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  transition: background var(--t-fast);
  cursor: pointer;
}
.skill__switch span::before {
  content: '';
  position: absolute; left: 2px; top: 1px;
  width: 12px; height: 12px;
  background: var(--text-secondary);
  border-radius: 50%;
  transition: transform var(--t-fast);
}
.skill__switch input:checked + span { background: var(--accent); border-color: var(--accent); }
.skill__switch input:checked + span::before { transform: translateX(14px); background: #fff; }
</style>
