import fs from 'node:fs'
import path from 'node:path'
import { describe, it, expect } from 'vitest'
import { contentProblems, contentLoadFailed, settings } from '../data/settings.js'
import { CONTENT_FILES } from '../data/content.js'
import { conditions } from '../data/conditions.js'

// The real content files, as published.
describe('content files', () => {
  it('all load', () => {
    expect(contentLoadFailed).toBe(false)
  })

  it('have no problems for the content check page to report', () => {
    expect(contentProblems).toEqual([])
  })

  it('every editable file is listed in the editor config', () => {
    const config = fs.readFileSync(path.resolve('docs/admin/config.yml'), 'utf8')
    for (const name of CONTENT_FILES) expect(config).toContain(`file: docs/content/${name}.json`)
  })

  it('every ECG image referenced exists', () => {
    const srcs = []
    for (const c of conditions) {
      if (c.sampleCase.ecg) srcs.push(c.sampleCase.ecg.src)
      for (const pc of c.practiceCases) for (const q of pc.questions) if (q.ecg) srcs.push(q.ecg.src)
    }
    expect(srcs.length).toBeGreaterThan(0)
    for (const src of srcs) expect(fs.existsSync(path.resolve('docs', src)), src).toBe(true)
  })

  it('settings are present', () => {
    expect(settings.sources.length).toBeGreaterThan(0)
  })
})
