import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    outDir: 'dist',
    target: 'es2020',
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('@codemirror/lang-')) return 'editor-languages'
          if (
            id.includes('@codemirror') ||
            id.includes('@lezer') ||
            id.includes('@uiw')
          ) {
            return 'editor'
          }
          if (id.includes('@radix-ui') || id.includes('lucide-react')) {
            return 'ui'
          }
          if (id.includes('jszip')) return 'zip'
          if (
            id.includes('/react/') ||
            id.includes('/react-dom/') ||
            id.includes('react-router') ||
            id.includes('scheduler') ||
            id.includes('zustand')
          ) {
            return 'react-vendor'
          }
        },
      },
    },
  },
})
