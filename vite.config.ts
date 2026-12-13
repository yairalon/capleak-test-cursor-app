import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages serves this app from a repository sub-path, not the domain root.
export default defineConfig({
  plugins: [react()],
  base: '/capleak-test-cursor-app/',
  build: {
    outDir: 'dist',
  },
})
