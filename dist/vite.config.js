import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/hero-3d/',
  plugins: [react()],
  server: { port: 5173, open: false },
  build: {
    outDir: '../public/hero-3d',
    emptyOutDir: true,
    chunkSizeWarningLimit: 2000,
  },
})