/*
 * Branching case simulations. The content lives in
 * docs/content/simulations.json, edited through the /admin page
 * ("Branching cases"), where steps are a list; they are turned into a map here.
 *
 * Node shape:
 *   { prompt, choices: [{ label, tone: 'good'|'bad'|'neutral', feedback, next }] }
 * A node with `terminal: true` ends the case with a summary.
 */
import { content } from './content.js'

export const simulations = content.simulations
export const simulationsById = Object.fromEntries(simulations.map((s) => [s.id, s]))
export function simulationsForCondition(conditionId) {
  return simulations.filter((s) => s.conditionId === conditionId)
}
