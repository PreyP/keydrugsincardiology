/*
 * Side-by-side comparison tables. The content lives in
 * docs/content/comparisons.json, edited through the /admin page.
 *
 * Each table: id, title, blurb, related[] (condition ids), headers[], rows[][]
 */
import { content } from './content.js'

export const comparisons = content.comparisons
export const comparisonsById = Object.fromEntries(comparisons.map((c) => [c.id, c]))
export function comparisonsForCondition(conditionId) {
  return comparisons.filter((c) => c.related.includes(conditionId))
}
