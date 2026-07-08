import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api/agent':   { target: 'http://127.0.0.1:5091', changeOrigin: true, rewrite: p => p.replace(/^\/api\/agent/, '') },
      '/api/file':    { target: 'http://127.0.0.1:5094', changeOrigin: true, rewrite: p => p.replace(/^\/api\/file/, '') },
      '/api/memory':  { target: 'http://127.0.0.1:5093', changeOrigin: true, rewrite: p => p.replace(/^\/api\/memory/, '') },
      '/api/task':    { target: 'http://127.0.0.1:5090', changeOrigin: true, rewrite: p => p.replace(/^\/api\/task/, '') }
    }
  },
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          echarts: ['echarts', 'vue-echarts'],
          flow: ['@vue-flow/core', '@vue-flow/background', '@vue-flow/controls', '@vue-flow/minimap']
        }
      }
    }
  }
})
