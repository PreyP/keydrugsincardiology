/*
 * Drug classes. The content itself lives in docs/content/drugs.json and is
 * edited through the /admin page ("Drug classes"). This module only exposes it.
 *
 * Each drug class has:
 *   id, name, shortName, monogram (2-3 letters for the badge), badges[]
 *   examples[], mechanism, indications[], dosing[]
 *   sideEffects[] { text, caution? }, trials[] { name, takeaway }, pearls[]
 */
import { content } from './content.js'

export const drugClasses = content.drugs
export const drugClassById = Object.fromEntries(drugClasses.map((d) => [d.id, d]))
