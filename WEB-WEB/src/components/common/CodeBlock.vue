<script setup lang="ts">
import hljs from 'highlight.js/lib/core'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import python from 'highlight.js/lib/languages/python'
import sql from 'highlight.js/lib/languages/sql'
import json from 'highlight.js/lib/languages/json'
import bash from 'highlight.js/lib/languages/bash'
import xml from 'highlight.js/lib/languages/xml'
import 'highlight.js/styles/atom-one-dark.css'

hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('python', python)
hljs.registerLanguage('sql', sql)
hljs.registerLanguage('json', json)
hljs.registerLanguage('bash', bash)
hljs.registerLanguage('xml', xml)

const props = withDefaults(defineProps<{
  code: string
  lang?: string
  filename?: string
}>(), { lang: 'text' })

import { computed } from 'vue'
const html = computed(() => {
  try {
    if (props.lang && hljs.getLanguage(props.lang)) {
      return hljs.highlight(props.code, { language: props.lang, ignoreIllegals: true }).value
    }
    return hljs.highlightAuto(props.code).value
  } catch {
    return props.code
  }
})

function copy(text: string) {
  if (navigator?.clipboard) {
    navigator.clipboard.writeText(text).catch(() => {})
  }
}
</script>

<template>
  <div class="code">
    <div class="code__head">
      <span class="code__lang">{{ lang }}</span>
      <span v-if="filename" class="code__file">{{ filename }}</span>
      <button class="code__copy" @click="copy(code)">复制</button>
    </div>
    <pre><code v-html="html" /></pre>
  </div>
</template>

<style scoped>
.code {
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  overflow: hidden;
  font-family: var(--font-mono);
  font-size: 12.5px;
}
.code__head {
  display: flex; align-items: center; gap: 10px;
  padding: 6px 10px 6px 12px;
  background: var(--bg-overlay);
  border-bottom: 1px solid var(--border-subtle);
  font-size: 11px;
  color: var(--text-muted);
}
.code__lang { text-transform: uppercase; letter-spacing: 0.08em; }
.code__file { flex: 1; }
.code__copy {
  font-size: 11px;
  padding: 3px 8px;
  border-radius: 5px;
  background: var(--bg-base);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  transition: color var(--t-fast), border-color var(--t-fast);
}
.code__copy:hover { color: var(--text-primary); border-color: var(--border-strong); }
pre {
  margin: 0;
  padding: 12px 14px;
  overflow-x: auto;
  background: transparent !important;
}
code { font-family: inherit; }
:deep(.hljs) { background: transparent !important; padding: 0; }
</style>
