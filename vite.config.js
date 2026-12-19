import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/*
 * The live site is the docs/ folder, served as-is by GitHub Pages
 * (Settings > Pages > Deploy from a branch > /docs). It holds:
 *   docs/index.html + docs/assets/   the built app        (written by `npm run build`)
 *   docs/content/*.json              the teaching content (edited through /admin)
 *   docs/media/                      ECG images and other uploads
 *   docs/admin/                      the content editor
 *
 * A content edit never needs a rebuild: the app reads docs/content/ when it
 * loads. `npm run build` is only needed after changing code in src/.
 */
const SITE = path.resolve('docs')
const SERVED_FROM_DOCS = ['/content/', '/media/', '/admin/']
const TYPES = {
  '.json': 'application/json',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.yml': 'text/yaml',
  '.css': 'text/css',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
}

// Dev server only: serve content, media and the editor straight from docs/.
function serveDocsFolder() {
  return {
    name: 'serve-docs-folder',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = decodeURIComponent((req.url || '').split('?')[0])
        if (!SERVED_FROM_DOCS.some((p) => url.startsWith(p) || url === p.slice(0, -1))) return next()
        let file = path.join(SITE, url)
        if (!file.startsWith(SITE)) return next()
        if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html')
        if (!fs.existsSync(file)) return next()
        res.setHeader('Content-Type', TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream')
        res.setHeader('Cache-Control', 'no-cache')
        fs.createReadStream(file).pipe(res)
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), serveDocsFolder()],
  // Relative base so the site works at https://<owner>.github.io/<repo>/ and anywhere else.
  base: './',
  // Nothing is copied from a public/ folder: static files already live in docs/.
  publicDir: false,
  build: {
    outDir: 'docs',
    // Keep content/, media/ and admin/. The build script clears the old app files first.
    emptyOutDir: false,
    // Top-level await (used to load the content before the first render).
    target: 'es2022',
  },
  test: {
    setupFiles: ['src/__tests__/setup.js'],
  },
})
