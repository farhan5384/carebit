import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    fs: {
      host: true,
      // Allow serving files from node_modules
      allow: ['..']
    }
  },
  build: {
    assetsInlineLimit: 0 // Ensure font files are copied as-is
  }
})