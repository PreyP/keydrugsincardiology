/*
 * Loads the teaching content when the site opens.
 *
 * The content lives in plain JSON files under docs/content/, which Dr. Thakrar
 * edits through the /admin page. Because the site reads them at runtime there is
 * no build step after an edit: GitHub Pages serves the new files directly.
 *
 * Top-level await means every module that imports this one (all of src/data/)
 * waits for the content before the app renders, so the rest of the code can keep
 * using plain synchronous exports.
 */
import { normalizeContent } from './normalize.js'

export const CONTENT_FILES = [
  'settings',
  'categories',
  'drugs',
  'conditions',
  'test-questions',
  'glossary',
  'comparisons',
  'simulations',
]

async function loadFile(name) {
  try {
    // no-cache: revalidate with the server each visit, so an edit shows up as
    // soon as GitHub Pages has published it.
    const res = await fetch(`${import.meta.env.BASE_URL}content/${name}.json`, { cache: 'no-cache' })
    if (!res.ok) throw new Error(`the server answered ${res.status}`)
    return { data: await res.json() }
  } catch (err) {
    return { error: err?.message || String(err) }
  }
}

const results = await Promise.all(CONTENT_FILES.map(loadFile))

const raw = {}
const loadErrors = []
CONTENT_FILES.forEach((name, i) => {
  if (results[i].error) {
    loadErrors.push({
      section: 'Loading',
      message: `Could not read content/${name}.json (${results[i].error}). That section is empty until it loads.`,
    })
  } else raw[name] = results[i].data
})

export const content = normalizeContent(raw)
content.problems.unshift(...loadErrors)
export const loadFailed = loadErrors.length > 0
