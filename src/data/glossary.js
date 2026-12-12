/*
 * Glossary that powers the hover "bubbles" (Amboss-style hovertext). The terms
 * live in docs/content/glossary.json and are edited through the /admin page.
 *
 * Each entry:
 *   id         stable key
 *   term       canonical display term
 *   aliases[]  other strings that should trigger the same bubble (matched
 *              case-insensitively on word boundaries)
 *   def        short definition (kept consistent with the course material)
 *   link       optional { type: 'drug' | 'condition', id } deep link (built from
 *              linkDrug / linkCondition in the JSON file)
 *   practice   optional conditionId to offer a "Practise" link
 *
 * Definitions are intentionally brief. They restate concepts already present in
 * the MEDS230 lectures and DIL cases rather than adding new clinical claims.
 */

import { content } from './content.js'

export const glossary = content.glossary

// Build a fast lookup and a matching regex.
export const glossaryById = Object.fromEntries(glossary.map((g) => [g.id, g]))

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// All triggerable strings, longest first so multi-word terms win over substrings.
const triggers = glossary
  .flatMap((g) => [g.term, ...(g.aliases || [])].map((t) => ({ text: t, id: g.id })))
  .sort((a, b) => b.text.length - a.text.length)

export const termToId = Object.fromEntries(triggers.map((t) => [t.text.toLowerCase(), t.id]))

// One regex that matches any trigger on a word boundary.
// With no terms at all, use a regex that never matches.
export const glossaryRegex = triggers.length
  ? new RegExp('\\b(' + triggers.map((t) => escape(t.text)).join('|') + ')\\b', 'gi')
  : /(?!)/g
