import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages serves this app from a repository sub-path, not the domain root.
// On Vercel (VERCEL=1 is set during its build) the app is served from the root instead.
const onVercel = process.env.VERCEL === '1'
const base = onVercel ? '/' : '/capleak-test-cursor-app/'
const siteUrl = onVercel
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || 'capleak-test-cursor-app.vercel.app'}`
  : 'https://yairalon.github.io/capleak-test-cursor-app'

export default defineConfig({
  plugins: [
    react(),
    {
      // Writes sitemap.xml and robots.txt for the host this build is deployed to.
      name: 'teamnotes-sitemap-robots',
      generateBundle() {
        const pages = ['/', '/login', '/signup']
        const urls = pages.map((p) => `  <url><loc>${siteUrl}${p}</loc></url>`).join('\n')
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
        })
        this.emitFile({
          type: 'asset',
          fileName: 'robots.txt',
          source: `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`,
        })
      },
    },
  ],
  base,
  build: {
    outDir: 'dist',
  },
})
