import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  // Vite 8 defaults cssMinify to lightningcss, which drops unprefixed
  // `backdrop-filter` when `-webkit-backdrop-filter` is also present.
  // Chromium then ignores the webkit-only rule and frosted glass disappears.
  build: {
    cssMinify: 'esbuild',
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        'phantom-loading-v2': fileURLToPath(new URL('./phantom-loading-v2.html', import.meta.url)),
      },
    },
  },
})
