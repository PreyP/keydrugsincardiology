# Key Drugs in Cardiology

An interactive learning module for cardiology pharmacotherapy, organized by the
condition you are treating. Built with React and Vite.

For each condition students can:

- **Learn** the relevant drug classes (indications, mechanism, dosing, and side
  effects) and read a worked sample case.
- **Practice** with case-based questions in three formats: auto-graded multiple
  choice, short free-text with a model answer, and reveal-to-check flashcards.
- **Test** themselves against a settable timer, then review a score broken down
  by topic.

Learning tools inspired by Amboss and Osmosis:

- **Hover bubbles:** key terms are highlighted inline; hovering or tapping one
  shows a short definition and deep links to the relevant drug and practice
  questions. Terms live in `docs/content/glossary.json`.
- **Knowledge-graph cross-links:** each drug card lists every condition it
  appears in, so learners can move between pharmacology and clinical context.
- **Drug library** (`/drugs`): an A-to-Z index of every drug class, searchable,
  with anchors so bubbles can deep-link to a specific drug.
- **Command palette:** Cmd/Ctrl+K searches conditions, drugs, and terms.
- **Progress:** mark a condition as learned and keep your best test score
  (stored in `localStorage`), surfaced on the overview.
- **Guided path:** a continue banner on the overview and a Learn/Practise/Test
  stepper with a next-condition link on each Learn page.
- **Confidence rating** on timed-test questions; wrong-but-confident answers are
  surfaced on the results screen as a priority "review these first" bucket.
- **Comparison tables** (`/compare`): high-yield side-by-side matrices, also
  embedded on the relevant Learn pages (`docs/content/comparisons.json`).
- **Mechanism diagrams:** theme-aware inline SVGs (oxygen supply/demand, RAAS,
  nephron diuretic sites, cardiac action potential) in `src/components/Diagrams.jsx`.
- **Clinical calculators:** interactive CHA2DS2-VASc and HAS-BLED on the AFib page.
- **Branching case simulator** (`docs/content/simulations.json`): choices lead to
  consequences with a running decision log.
- **Printable cheat sheets** (`/cheatsheet/:condition`): a print-optimized,
  one-page summary with a save-as-PDF button.
- **Sources page** (`/about`): the source materials the module is built from.

Content is adapted from the Queen's MEDS230 "Key Drugs in Cardiology" lectures
and DIL cases (Dr. Amar Thakrar). This is an educational tool, not clinical
guidance.

## Editing the content (no code)

All teaching content can be edited through the **editing page** at `<site>/admin/`, a form-based
editor ([Sveltia CMS](https://sveltiacms.app)). Saving there commits the change to this repository,
and GitHub Pages publishes it about a minute later. **[EDITING.md](EDITING.md)** is the
step-by-step guide for content editors.

After an edit, open `<site>/#/check` (the **content check** page, linked from the Sources page).
It lists anything the site had to skip or repair. The site is "fail soft": a broken entry (a
question with no correct answer, a link to a deleted drug class, ...) is left out and reported
there, and the rest of the site keeps working.

## How it fits together

```
docs/                     The live site. GitHub Pages serves this folder as-is.
  index.html, assets/     The built app (from `npm run build`; only changes when code changes)
  content/*.json          All teaching content, edited through /admin
    drugs.json            Drug classes
    conditions.json       Conditions, sample cases, practice cases
    test-questions.json   Timed test bank
    glossary.json         Hover-bubble terms
    comparisons.json      Comparison tables
    simulations.json      Branching cases
    categories.json       Condition groupings, in sidebar order
    settings.json         Feedback form link, bylines, sources list
  media/                  ECG images and other uploads
  admin/                  The editor: index.html, config.yml (the forms), and a fixed
                          copy of Sveltia CMS in admin/sveltia/
src/
  data/
    content.js            Fetches docs/content/*.json when the site opens
    normalize.js          Checks and normalizes the content (the "fail soft" rules)
    *.js                  Thin modules exposing the content to the views
  components/, views/     The UI
  styles/                 theme.css (design tokens, light + dark), global.css
scripts/clean-build.mjs   Clears the old app build out of docs/ before a new build
```

There is **no build step after a content edit**. The app reads `docs/content/` at runtime, so
GitHub Pages only has to serve the new JSON file. This keeps the site maintenance-free: nothing has
to be compiled, so nothing in the publishing path can go out of date.

## Running locally

```bash
npm install
npm run dev      # dev server; serves docs/content, docs/media and docs/admin too
npm test         # Vitest: unit tests, content checks, data-integrity tests
npm run build    # rebuild the app into docs/ (only needed after changing src/)
npm run preview  # preview the built site
```

**After changing anything in `src/`, run `npm run build` and commit the updated `docs/` folder**,
because GitHub Pages serves the built files directly.

The editor also runs locally: open `http://localhost:5173/admin/` in Chrome or Edge and choose
**Work with Local Repository** to edit the files on disk without signing in.

## Content format

Each file in `docs/content/` is a JSON array, one object per entry (except `settings.json`, a
single object). The shapes match the editor forms in `docs/admin/config.yml` and are documented at
the top of each module in `src/data/`. Things to know:

- Drug classes, conditions and categories are linked by `id` (lowercase, hyphenated).
- Multiple-choice `answer` is the 0-based index of the correct choice.
- Question formats inside a practice case:
  - `{ type: 'mc', stem, choices: [...], answer: <index>, explanation }`
  - `{ type: 'free', stem, modelAnswer, hint? }`
  - `{ type: 'flash', front, back }`
- Glossary links are `linkDrug` / `linkCondition` (ids), turned into `link` by `normalize.js`.
- Branching cases list their steps as `nodes: [{ id, prompt, choices: [{ label, tone, feedback, next }] }]`;
  a step with `terminal: true` ends the case.
- Diagrams (`src/components/Diagrams.jsx`) and calculators (`src/components/Calculators.jsx`)
  are code, attached to conditions by id.

Only trials named in the source slides are included (a drug class's `trials` array is optional);
the Sources page lists them.

## Hosting (GitHub Pages)

One-time setup by a repository admin:

1. **Settings > Pages > Build and deployment:** Source *Deploy from a branch*, branch = the
   default branch, folder = **`/docs`**. Save. The site appears at
   `https://<owner>.github.io/<repo>/` within a few minutes.
2. Add each content editor under **Settings > Collaborators** (they need write access).

`docs/.nojekyll` tells GitHub Pages to serve the files as they are. Pages is free for public
repositories.

The editor works out which repository to save to from its own address
(`<owner>.github.io/<repo>/admin/`), so **moving or renaming the repository needs no code
change**. The `repo:` in `docs/admin/config.yml` is only used elsewhere (e.g. localhost). The
editor saves to the repository's default branch, so keep Pages pointed at that branch.

Sign-in uses a GitHub personal access token (`auth_methods: [token]`), so no sign-in server is
needed. To offer a "Sign in with GitHub" button instead, an OAuth proxy would have to be added;
see the Sveltia CMS docs on GitHub authentication.

## Updating the editor

`docs/admin/sveltia/` is a fixed copy of Sveltia CMS (version in `VERSION.txt`), so it never
changes without warning. Leave it alone unless the editor stops working, for example because
GitHub changed its API. To update it:

```bash
npm pack @sveltia/cms
tar xzf sveltia-cms-*.tgz
rm -rf docs/admin/sveltia/chunks docs/admin/sveltia/sveltia-cms.js
cp package/dist/sveltia-cms.js docs/admin/sveltia/
rsync -a --exclude='*.map' package/dist/chunks/ docs/admin/sveltia/chunks/
```

Then update `VERSION.txt`, open `/admin/` locally, and check that the configuration loads without
errors.
