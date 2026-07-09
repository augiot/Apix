/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE: string
  readonly VITE_USE_MOCK: string
}
interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

declare module 'markdown-it' {
  interface Options { html?: boolean; linkify?: boolean; breaks?: boolean; [key: string]: any }
  class MarkdownIt { constructor(options?: Options); render(text: string): string; renderInline(text: string): string }
  export default MarkdownIt
}
