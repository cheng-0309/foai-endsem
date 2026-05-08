import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/rss/tech': {
        target: 'https://techcrunch.com',
        changeOrigin: true,
        rewrite: () => '/feed/',
      },
      '/rss/science': {
        target: 'https://www.sciencedaily.com',
        changeOrigin: true,
        rewrite: () => '/rss/top/science.xml',
      },
    },
  },
})
