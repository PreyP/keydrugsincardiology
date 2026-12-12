import { describe, it, expect } from 'vitest'
import { normalizeContent } from '../data/normalize.js'

// A small valid content set to break in different ways.
const base = () => ({
  settings: { sources: ['Lecture'], feedbackFormUrl: '' },
  categories: [{ id: 'pump', label: 'Pump' }],
  drugs: [{ id: 'bb', name: 'Beta blockers', examples: ['Bisoprolol'], mechanism: 'm', indications: ['i'], dosing: [], sideEffects: [{ text: 'Bradycardia', caution: true }] }],
  conditions: [
    {
      id: 'hf',
      name: 'Heart failure',
      category: 'pump',
      oneLiner: 'o',
      overview: 'v',
      drugClassIds: ['bb'],
      sampleCase: { title: 't', vignette: 'v', walkthrough: [] },
      practiceCases: [
        {
          id: 'hf-1',
          title: 'Case',
          vignette: 'v',
          questions: [{ type: 'mc', stem: 'Q?', choices: ['a', 'b'], answer: 1, explanation: 'e' }],
        },
      ],
    },
  ],
  'test-questions': [{ conditionId: 'hf', stem: 'T?', choices: ['a', 'b', 'c'], answer: 2, explanation: 'e' }],
  glossary: [{ id: 'preload', term: 'preload', def: 'Stretch before contraction.', linkDrug: 'bb' }],
  comparisons: [{ id: 't', title: 'Table', related: ['hf'], headers: ['', 'A', 'B'], rows: [{ cells: ['Row', '1', '2'] }] }],
  simulations: [
    {
      id: 's',
      title: 'Sim',
      conditionId: 'hf',
      intro: 'i',
      start: 'a',
      nodes: [
        { id: 'a', prompt: 'Start?', choices: [{ label: 'Go', tone: 'good', feedback: 'f', next: 'end' }] },
        { id: 'end', prompt: 'Done', terminal: true, tone: 'good' },
      ],
    },
  ],
})

describe('normalizeContent', () => {
  it('accepts valid content with no problems', () => {
    const n = normalizeContent(base())
    expect(n.problems).toEqual([])
    expect(n.drugs).toHaveLength(1)
    expect(n.conditions[0].practiceCases[0].questions).toHaveLength(1)
    expect(n.glossary[0].link).toEqual({ type: 'drug', id: 'bb' })
    expect(n.comparisons[0].rows).toEqual([['Row', '1', '2']])
    expect(n.simulations[0].nodes.end.terminal).toBe(true)
  })

  it('skips a multiple-choice question whose answer is out of range', () => {
    const raw = base()
    raw['test-questions'].push({ conditionId: 'hf', stem: 'Bad?', choices: ['a', 'b'], answer: 3 })
    const n = normalizeContent(raw)
    expect(n.testBank).toHaveLength(1)
    expect(n.problems.map((p) => p.message).join()).toMatch(/Bad\?.*no valid correct answer/)
  })

  it('drops a link to a drug class that does not exist, keeping the condition', () => {
    const raw = base()
    raw.conditions[0].drugClassIds.push('ghost')
    const n = normalizeContent(raw)
    expect(n.conditions[0].drugClassIds).toEqual(['bb'])
    expect(n.problems).toHaveLength(1)
  })

  it('puts a condition with an unknown category under the first category', () => {
    const raw = base()
    raw.conditions[0].category = 'nope'
    const n = normalizeContent(raw)
    expect(n.conditions[0].category).toBe('pump')
    expect(n.problems).toHaveLength(1)
  })

  it('hides a branching case with a broken step link', () => {
    const raw = base()
    raw.simulations[0].nodes[0].choices[0].next = 'missing'
    const n = normalizeContent(raw)
    expect(n.simulations).toHaveLength(0)
    expect(n.problems[0].message).toMatch(/missing/)
  })

  it('repairs a comparison table whose blank first heading was left out', () => {
    const raw = base()
    raw.comparisons[0].headers = ['A', 'B']
    const n = normalizeContent(raw)
    expect(n.comparisons[0].headers).toEqual(['', 'A', 'B'])
    expect(n.problems).toEqual([])
  })

  it('pads a short comparison row and reports it', () => {
    const raw = base()
    raw.comparisons[0].rows.push({ cells: ['Only one'] })
    const n = normalizeContent(raw)
    expect(n.comparisons[0].rows[1]).toEqual(['Only one', '', ''])
    expect(n.problems).toHaveLength(1)
  })

  it('leaves out duplicates and entries missing required text', () => {
    const raw = base()
    raw.drugs.push({ id: 'bb', name: 'Copy' }, { id: 'x', name: '' })
    raw.glossary.push({ term: 'afterload' })
    const n = normalizeContent(raw)
    expect(n.drugs).toHaveLength(1)
    expect(n.glossary).toHaveLength(1)
    expect(n.problems).toHaveLength(3)
  })

  it('accepts answers given as letters and ignores a non-https feedback link', () => {
    const raw = base()
    raw['test-questions'][0].answer = 'B'
    raw.settings.feedbackFormUrl = 'forms.gle/abc'
    const n = normalizeContent(raw)
    expect(n.testBank[0].answer).toBe(1)
    expect(n.settings.feedbackFormUrl).toBe('')
    expect(n.problems).toHaveLength(1)
  })

  it('survives completely missing files', () => {
    const n = normalizeContent({})
    expect(n.drugs).toEqual([])
    expect(n.categoryOrder.length).toBe(1)
  })
})
