/*
 * Site-wide settings (bylines, sources list, feedback form link), from
 * docs/content/settings.json, edited through the /admin page ("Site settings").
 */
import { content, loadFailed } from './content.js'

export const settings = content.settings
/** Every problem found in the content files, for the Content check page. */
export const contentProblems = content.problems
export const contentLoadFailed = loadFailed
