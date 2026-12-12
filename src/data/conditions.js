/*
 * Conditions and their categories. The content lives in
 * docs/content/conditions.json (conditions) and docs/content/settings.json
 * (categories), edited through the /admin page.
 *
 * Each condition references drug classes by id, carries a worked sample case
 * for the Learn view, and practice cases for the Practice view. Practice
 * questions use three formats:
 *   { type: 'mc',   stem, choices[], answer, explanation }
 *   { type: 'free', stem, modelAnswer, hint? }
 *   { type: 'flash', front, back }
 */
import { content } from './content.js'

export const categories = content.categories
/** Category ids in the order they appear in the sidebar and on the overview. */
export const categoryOrder = content.categoryOrder
export const conditions = content.conditions
export const conditionById = Object.fromEntries(conditions.map((c) => [c.id, c]))

/** Every condition that lists this drug class, for cross-linking. */
export function conditionsForDrug(drugId) {
  return conditions.filter((c) => c.drugClassIds.includes(drugId))
}
