import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: '/Virtual_Photography_Studio/',
  plugins: [react(), {
    // The standalone cutover page blocks all connections, including HMR.
    // Keep its CSP intact in dev without affecting the workbench.
    name: 'offline-saved-cards-cutover',
    apply: 'serve',
    transformIndexHtml: {
      order: 'post',
      handler(html, context) {
        if (!context.filename.endsWith('/saved-cards-migrate.html')) return
        return html.replace(/<script\b[^>]*>[^<]*<\/script>/g, tag =>
          /\/@(?:vite\/client|react-refresh)\b/.test(tag) ? '' : tag)
      },
    },
  }],
  build: {
    rollupOptions: {
      input: { index: 'index.html', cutover: 'saved-cards-migrate.html' },
      output: {
        manualChunks(id) {
          if (id.endsWith('/src/data/database.json')) return 'prompt-catalog'
          // Profiles read wardrobe recipes at module initialization; keep both in the data chunk.
          if (id.endsWith('/src/lib/engine/characterProfiles.js') || id.endsWith('/src/lib/engine/characterWardrobeSources.js')) return 'prompt-catalog'
          if (id.includes('/src/lib/engine.js') || id.includes('/src/lib/engine/')) return 'prompt-engine'
          return undefined
        },
      },
    },
  },
})
