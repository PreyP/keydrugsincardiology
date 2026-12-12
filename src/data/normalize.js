/*
 * Turns the raw JSON content files (docs/content/*.json, edited through the
 * /admin page) into the shapes the rest of the app uses, and checks them.
 *
 * The rule is "fail soft": a broken entry is left out (or repaired where the
 * fix is obvious) and described in plain English in `problems`, which the
 * Content check page (/#/check) lists. One bad edit never takes the site down.
 *
 * This file has no imports and no side effects so it can be unit tested.
 */

const LETTERS = 'ABCDEFGHIJ'

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const str = (v) => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '')
const list = (v) => (Array.isArray(v) ? v : [])
const strList = (v) => list(v).map(str).filter(Boolean)
// A content file is a top-level array; also accept { anyKey: [...] } for safety.
const entries = (v) => (Array.isArray(v) ? v : isObj(v) ? list(Object.values(v).find(Array.isArray)) : [])
const slugify = (s) =>
  str(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
const quote = (s, max = 60) => {
  const t = str(s)
  return t.length > max ? `"${t.slice(0, max - 1)}…"` : `"${t}"`
}

/** Set obj[key] = value only when value is non-empty (keeps optional fields optional). */
function opt(obj, key, value) {
  if (value === undefined || value === null || value === '' || value === false) return obj
  if (Array.isArray(value) && value.length === 0) return obj
  if (isObj(value) && Object.keys(value).length === 0) return obj
  obj[key] = value
  return obj
}

/** Read a multiple-choice answer given as an index (0), a digit string ("0") or a letter ("A"). */
function answerIndex(v) {
  if (typeof v === 'number' && Number.isInteger(v)) return v
  const s = str(v)
  if (/^\d+$/.test(s)) return Number(s)
  if (/^[A-J]$/i.test(s)) return LETTERS.indexOf(s.toUpperCase())
  return -1
}

export function normalizeContent(raw = {}) {
  const problems = []
  const warn = (section, message) => problems.push({ section, message })

  /* ------------------------------------------------------------ Settings */
  const s = isObj(raw.settings) ? raw.settings : {}
  const categoryOrder = []
  const categories = {}
  // Categories have their own file; older content kept them inside settings.
  entries(raw.categories ?? s.categories).forEach((c, i) => {
    const id = slugify(c?.id)
    const label = str(c?.label)
    if (!id || !label) return warn('Categories', `Category #${i + 1} needs both an ID and a label, so it was left out.`)
    if (categories[id]) return warn('Categories', `Two categories share the ID "${id}". Only the first is used.`)
    categories[id] = { label, token: id }
    categoryOrder.push(id)
  })
  if (categoryOrder.length === 0) {
    categories.general = { label: 'Conditions', token: 'general' }
    categoryOrder.push('general')
    if (raw.categories) warn('Categories', 'No categories are set, so every condition is shown under one "Conditions" heading.')
  }
  let feedbackFormUrl = str(s.feedbackFormUrl)
  if (feedbackFormUrl && !/^https:\/\//i.test(feedbackFormUrl)) {
    warn('Settings', `The feedback form link ${quote(feedbackFormUrl)} should start with https://. The feedback box is hidden until it is fixed.`)
    feedbackFormUrl = ''
  }
  const settings = {
    homeByline: str(s.homeByline),
    aboutByline: str(s.aboutByline),
    sources: strList(s.sources),
    feedbackFormUrl,
  }

  /* --------------------------------------------------------- Drug classes */
  const drugs = []
  const drugIds = new Set()
  entries(raw.drugs).forEach((d, i) => {
    const name = str(d?.name)
    const id = slugify(d?.id)
    const label = name ? quote(name) : `#${i + 1}`
    if (!name || !id) {
      return warn('Drug classes', `Drug class ${label} is missing its ${!name ? 'name' : 'ID'}, so it was left out.`)
    }
    if (drugIds.has(id)) return warn('Drug classes', `Two drug classes share the ID "${id}". Only the first is shown.`)
    drugIds.add(id)
    const shortName = str(d.shortName) || name
    const out = {
      id,
      name,
      shortName,
      monogram: str(d.monogram) || shortName.slice(0, 2).toUpperCase(),
      examples: strList(d.examples),
      mechanism: str(d.mechanism),
      indications: strList(d.indications),
      dosing: strList(d.dosing),
      sideEffects: list(d.sideEffects)
        .map((se) => (typeof se === 'string' ? { text: str(se) } : opt({ text: str(se?.text) }, 'caution', se?.caution === true)))
        .filter((se) => se.text),
    }
    opt(out, 'badges', strList(d.badges))
    opt(
      out,
      'trials',
      list(d.trials)
        .map((t) => ({ name: str(t?.name), takeaway: str(t?.takeaway) }))
        .filter((t) => t.name),
    )
    opt(out, 'pearls', strList(d.pearls))
    drugs.push(out)
  })

  /* ----------------------------------------------------------- ECG / video */
  function normEcg(e, where, section) {
    if (!isObj(e)) return undefined
    const src = str(e.src)
    const hasOther = ['title', 'caption', 'note'].some((k) => str(e[k])) || strList(e.interpretation).length
    if (!src) {
      if (hasOther) warn(section, `${where} has ECG details but no ECG image, so the ECG was left out.`)
      return undefined
    }
    const out = { src: src.replace(/^\/+/, '') }
    opt(out, 'title', str(e.title))
    opt(out, 'caption', str(e.caption))
    opt(out, 'alt', str(e.alt))
    opt(out, 'note', str(e.note))
    opt(out, 'interpretation', strList(e.interpretation))
    return out
  }
  function normVideo(v) {
    if (!isObj(v)) return undefined
    const src = str(v.src).replace(/^\/+/, '')
    const title = str(v.title)
    const note = str(v.note)
    if (!src && !title && !note) return undefined
    const out = { src: src || null }
    opt(out, 'title', title)
    opt(out, 'note', note)
    return out
  }

  /* ------------------------------------------------------------ Questions */
  // Returns a normalized question, or null (with a problem logged) if unusable.
  function normQuestion(q, where, section) {
    const type = str(q?.type) || 'mc'
    let out
    if (type === 'mc') {
      const stem = str(q.stem)
      const choices = strList(q.choices)
      const answer = answerIndex(q.answer)
      if (!stem) return warn(section, `${where}: a multiple-choice question has no question text, so it was left out.`), null
      if (choices.length < 2) return warn(section, `${where}: the question ${quote(stem)} needs at least two choices, so it was left out.`), null
      if (answer < 0 || answer >= choices.length) {
        return warn(section, `${where}: the question ${quote(stem)} has no valid correct answer (it has ${choices.length} choices), so it was left out.`), null
      }
      out = { type, stem, choices, answer }
      opt(out, 'explanation', str(q.explanation))
    } else if (type === 'free') {
      const stem = str(q.stem)
      const modelAnswer = str(q.modelAnswer)
      if (!stem || !modelAnswer) {
        return warn(section, `${where}: a short-answer question ${stem ? quote(stem) + ' ' : ''}is missing its ${!stem ? 'question' : 'model answer'}, so it was left out.`), null
      }
      out = { type, stem, modelAnswer }
      opt(out, 'hint', str(q.hint))
    } else if (type === 'flash') {
      const front = str(q.front)
      const back = str(q.back)
      if (!front || !back) {
        return warn(section, `${where}: a flashcard ${front ? quote(front) + ' ' : ''}is missing its ${!front ? 'front' : 'back'}, so it was left out.`), null
      }
      out = { type, front, back }
    } else {
      return warn(section, `${where}: a question has an unknown type "${type}", so it was left out.`), null
    }
    opt(out, 'id', slugify(q.id))
    opt(out, 'ecg', normEcg(q.ecg, where, section))
    opt(out, 'video', normVideo(q.video))
    return out
  }

  /* ----------------------------------------------------------- Conditions */
  const conditions = []
  const conditionIds = new Set()
  const practiceQuestionIds = new Set()
  entries(raw.conditions).forEach((c, i) => {
    const name = str(c?.name)
    const id = slugify(c?.id)
    if (!name || !id) {
      return warn('Conditions', `Condition ${name ? quote(name) : '#' + (i + 1)} is missing its ${!name ? 'name' : 'ID'}, so it was left out.`)
    }
    if (conditionIds.has(id)) return warn('Conditions', `Two conditions share the ID "${id}". Only the first is shown.`)
    conditionIds.add(id)

    let category = slugify(c.category)
    if (!categories[category]) {
      warn('Conditions', `${name}: category "${category || '(none)'}" does not exist, so it is shown under "${categories[categoryOrder[0]].label}".`)
      category = categoryOrder[0]
    }
    const drugClassIds = []
    for (const did of strList(c.drugClassIds)) {
      if (!drugIds.has(did)) warn('Conditions', `${name}: lists a drug class "${did}" that does not exist, so it was skipped.`)
      else if (!drugClassIds.includes(did)) drugClassIds.push(did)
    }

    const sc = isObj(c.sampleCase) ? c.sampleCase : {}
    const sampleCase = { title: str(sc.title), vignette: str(sc.vignette) }
    opt(sampleCase, 'exam', str(sc.exam))
    opt(sampleCase, 'ecg', normEcg(sc.ecg, `${name} sample case`, 'Conditions'))
    sampleCase.walkthrough = list(sc.walkthrough)
      .map((w) => ({ prompt: str(w?.prompt), answer: str(w?.answer) }))
      .filter((w) => w.prompt && w.answer)

    const practiceCases = []
    list(c.practiceCases).forEach((pc, j) => {
      const title = str(pc?.title)
      const where = `${name}, practice case ${title ? quote(title) : '#' + (j + 1)}`
      const questions = list(pc?.questions)
        .map((q) => normQuestion(q, where, 'Conditions'))
        .filter(Boolean)
      questions.forEach((q) => q.id && practiceQuestionIds.add(q.id))
      if (!title && questions.length === 0) return
      practiceCases.push({
        id: slugify(pc.id) || `${id}-${j + 1}`,
        title: title || `Case ${j + 1}`,
        vignette: str(pc.vignette),
        questions,
      })
    })

    const out = {
      id,
      name,
      shortName: str(c.shortName) || name,
      category,
      oneLiner: str(c.oneLiner),
      overview: str(c.overview),
    }
    if (isObj(c.mnemonic) && str(c.mnemonic.label)) {
      out.mnemonic = opt({ label: str(c.mnemonic.label) }, 'expansion', str(c.mnemonic.expansion))
    }
    out.drugClassIds = drugClassIds
    out.sampleCase = sampleCase
    out.practiceCases = practiceCases
    conditions.push(out)
  })

  /* ------------------------------------------------------ Timed test bank */
  const testBank = []
  entries(raw['test-questions']).forEach((q, i) => {
    const conditionId = str(q?.conditionId)
    const where = `Test question #${i + 1}`
    if (!conditionIds.has(conditionId)) {
      return warn('Test questions', `${where} ${q?.stem ? quote(q.stem) + ' ' : ''}is not linked to an existing condition, so it was left out.`)
    }
    const n = normQuestion({ ...q, type: 'mc' }, where, 'Test questions')
    if (!n) return
    testBank.push({ conditionId, stem: n.stem, choices: n.choices, answer: n.answer, explanation: n.explanation || '' })
  })

  /* ------------------------------------------------------------- Glossary */
  const glossary = []
  const glossaryIds = new Set()
  entries(raw.glossary).forEach((g, i) => {
    const term = str(g?.term)
    const def = str(g?.def)
    if (!term || !def) {
      return warn('Glossary', `Glossary term ${term ? quote(term) : '#' + (i + 1)} is missing its ${!term ? 'term' : 'definition'}, so it was left out.`)
    }
    const id = slugify(g.id) || slugify(term)
    if (glossaryIds.has(id)) return warn('Glossary', `Two glossary terms share the ID "${id}". Only the first is used.`)
    glossaryIds.add(id)
    const out = { id, term, def }
    opt(out, 'aliases', strList(g.aliases))
    const drug = str(g.linkDrug)
    const cond = str(g.linkCondition)
    if (drug && drugIds.has(drug)) out.link = { type: 'drug', id: drug }
    else if (cond && conditionIds.has(cond)) out.link = { type: 'condition', id: cond }
    if ((drug && !drugIds.has(drug)) || (!out.link && cond && !conditionIds.has(cond))) {
      warn('Glossary', `${term}: links to a ${drug ? 'drug class' : 'condition'} that no longer exists, so the link was removed.`)
    }
    const practice = str(g.practice)
    if (practice && !conditionIds.has(practice)) {
      warn('Glossary', `${term}: its "Practise" link points to a condition that no longer exists, so it was removed.`)
    } else if (practice) {
      out.practice = practice
      const qid = slugify(g.questionId)
      if (qid && !practiceQuestionIds.has(qid)) {
        warn('Glossary', `${term}: links to practice question "${qid}", which no longer exists. It links to the condition instead.`)
      } else opt(out, 'questionId', qid)
    }
    glossary.push(out)
  })

  /* --------------------------------------------------------- Comparisons */
  const comparisons = []
  const tableIds = new Set()
  entries(raw.comparisons).forEach((t, i) => {
    const title = str(t?.title)
    const headers = list(t?.headers).map(str) // first header may be blank on purpose
    if (!title || headers.length < 2) {
      return warn('Comparison tables', `Table ${title ? quote(title) : '#' + (i + 1)} needs a title and at least two columns, so it was left out.`)
    }
    const id = slugify(t.id) || slugify(title)
    if (tableIds.has(id)) return warn('Comparison tables', `Two tables share the ID "${id}". Only the first is shown.`)
    tableIds.add(id)
    const related = []
    for (const cid of strList(t.related)) {
      if (conditionIds.has(cid)) related.push(cid)
      else warn('Comparison tables', `${title}: is linked to a condition "${cid}" that does not exist, so that link was skipped.`)
    }
    const rawRows = list(t.rows).map((r) => (Array.isArray(r) ? r : list(r?.cells)).map(str))
    // The top-left header is often blank (the first column holds row labels). If the
    // editor left it out, every row has one cell more than there are headers: add it back.
    if (rawRows.length && rawRows.every((cells) => cells.length === headers.length + 1)) headers.unshift('')
    const rows = rawRows.map((cells, j) => {
      if (cells.length !== headers.length) {
        warn('Comparison tables', `${title}, row ${j + 1}: has ${cells.length} cells but the table has ${headers.length} columns. Missing cells are left blank.`)
      }
      return headers.map((_, k) => cells[k] ?? '')
    })
    comparisons.push(opt({ id, title }, 'blurb', str(t.blurb)))
    Object.assign(comparisons[comparisons.length - 1], { related, headers, rows })
  })

  /* --------------------------------------------------------- Simulations */
  const simulations = []
  entries(raw.simulations).forEach((sim, i) => {
    const title = str(sim?.title)
    const label = title ? quote(title) : `#${i + 1}`
    const id = slugify(sim?.id) || slugify(title)
    const conditionId = str(sim?.conditionId)
    const fail = (msg) => warn('Branching cases', `Branching case ${label}: ${msg} The case is hidden until this is fixed.`)
    if (!title || !id) return fail('it needs a title.')
    if (!conditionIds.has(conditionId)) return fail('it is not linked to an existing condition.')

    // Nodes may be a list of { id, ... } (from the editor) or an object keyed by id.
    const entries = Array.isArray(sim.nodes)
      ? sim.nodes.map((n) => [slugify(n?.id), n])
      : Object.entries(isObj(sim.nodes) ? sim.nodes : {})
    const nodes = {}
    for (const [nid, n] of entries) {
      if (!nid) return fail('one of its steps has no step ID.')
      if (nodes[nid]) return fail(`two steps share the step ID "${nid}".`)
      const node = { prompt: str(n?.prompt) }
      if (n?.terminal === true) {
        node.terminal = true
        opt(node, 'tone', str(n.tone))
      } else {
        node.choices = list(n?.choices).map((ch) => ({
          label: str(ch?.label),
          tone: ['good', 'bad', 'neutral'].includes(str(ch?.tone)) ? str(ch.tone) : 'neutral',
          feedback: str(ch?.feedback),
          next: slugify(ch?.next),
        }))
        opt(node, 'tone', str(n?.tone))
      }
      nodes[nid] = node
    }
    const ids = Object.keys(nodes)
    if (ids.length === 0) return fail('it has no steps.')
    const start = slugify(sim.start) || ids[0]
    if (!nodes[start]) return fail(`its first step "${start}" does not exist.`)
    for (const [nid, node] of Object.entries(nodes)) {
      if (!node.prompt) return fail(`step "${nid}" has no text.`)
      if (node.terminal) continue
      if (node.choices.length === 0) return fail(`step "${nid}" has no choices and is not marked as an ending.`)
      for (const ch of node.choices) {
        if (!ch.label) return fail(`a choice in step "${nid}" has no text.`)
        if (!nodes[ch.next]) return fail(`the choice ${quote(ch.label)} in step "${nid}" goes to step "${ch.next || '(blank)'}", which does not exist.`)
      }
    }
    simulations.push({ id, title, conditionId, intro: str(sim.intro), start, nodes })
  })

  return { settings, categories, categoryOrder, drugs, conditions, testBank, glossary, comparisons, simulations, problems }
}
