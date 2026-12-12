// Removes the previous build of the app from docs/ before `vite build` writes a
// new one. Content (docs/content), uploads (docs/media) and the editor
// (docs/admin) are left alone.
import fs from 'node:fs'

fs.rmSync('docs/assets', { recursive: true, force: true })
fs.rmSync('docs/index.html', { force: true })
