/*
 * Standalone question bank for the timed "Test my knowledge" mode.
 *
 * The questions live in docs/content/test-questions.json and are edited through
 * the /admin page ("Test questions"). They stand on their own, separate from the
 * case-based practice questions, so the timed test does not simply repeat what
 * the learner saw in the cases. Keep distractors plausible and similar in length,
 * and spread the correct answer across positions.
 *
 * Each entry: { conditionId, stem, choices[], answer (index), explanation }.
 */
import { content } from './content.js'

export const testBank = content.testBank

/** Build the flat MC bank for the timed test (standalone questions only). */
export function buildQuestionBank() {
  return testBank.map((q) => ({ ...q }))
}

/** Fisher-Yates shuffle (returns a new array). */
export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
