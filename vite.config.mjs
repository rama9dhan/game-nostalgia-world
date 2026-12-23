import { pencilOffline } from './tools/pencil-sw.mjs'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [pencilOffline()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three'
        },
      },
    },
  },
})
