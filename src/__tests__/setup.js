// The app reads its content with fetch() from docs/content/ at runtime. In tests
// there is no web server, so answer those requests straight from the files.
import fs from 'node:fs'
import path from 'node:path'

globalThis.fetch = async (url) => {
  const rel = String(url).replace(/^.*?content\//, 'content/')
  const file = path.resolve('docs', rel)
  if (!fs.existsSync(file)) return { ok: false, status: 404, json: async () => null }
  const text = fs.readFileSync(file, 'utf8')
  return { ok: true, status: 200, json: async () => JSON.parse(text) }
}
