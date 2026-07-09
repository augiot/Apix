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
      '/api/auth':     { target: 'http://127.0.0.1:5095', changeOrigin: true },
      '/api/semantic': { target: 'http://127.0.0.1:5095', changeOrigin: true },
      '/api/agent':    { target: 'http://127.0.0.1:5095', changeOrigin: true, ws: true },
      '/api/file':     { target: 'http://127.0.0.1:5095', changeOrigin: true },
      '/api/memory':   { target: 'http://127.0.0.1:5095', changeOrigin: true },
      '/api/task':     { target: 'http://127.0.0.1:5095', changeOrigin: true },
      '/api/keji':     { target: 'http://127.0.0.1:5095', changeOrigin: true },
      '/api/openagent':{ target: 'http://127.0.0.1:5095', changeOrigin: true }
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
