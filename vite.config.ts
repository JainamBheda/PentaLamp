import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // GitHub Pages serves the site from /PentaLamp/, so dev uses the same path.
  base: '/PentaLamp/',
  plugins: [react()],
  test: { include: ['src/**/*.test.ts'] },
})
