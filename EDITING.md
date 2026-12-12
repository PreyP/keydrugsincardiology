# Editing the Key Drugs in Cardiology module

This guide is for whoever maintains the module's content. No coding is needed.

- **The site:** `https://<owner>.github.io/keydrugsincardiology/`
- **The editing page:** the same address followed by `admin/`, e.g. `https://<owner>.github.io/keydrugsincardiology/admin/`
- **The content check:** the site address followed by `#/check`. It is also linked at the bottom of the Sources page.

`<owner>` is the GitHub account that holds the module, e.g. `preyp`.

---

## One-time setup (about 10 minutes)

You do this once per person, and once per computer for step 3.

### 1. Make a GitHub account

Sign up for free at github.com. GitHub will ask you to turn on two-step sign-in with an
authenticator app (Google Authenticator, Microsoft Authenticator, 1Password, etc.). Follow its
prompts.

### 2. Get added to the module

Ask the current owner to add your GitHub username under the repository's
**Settings > Collaborators**, then accept the email invitation. Once the module has been moved into
your own account, you can skip this step.

### 3. Create your access key and sign in

1. Open the editing page (`…/keydrugsincardiology/admin/`).
2. Click **Sign In Using Access Token**. The box that opens has a link to GitHub's
   "new token" page. Open it.
3. On GitHub, fill in:
   - **Token name:** `Cardiology module editor`
   - **Expiration:** the longest option offered. If **No expiration** is available, choose it.
   - **Repository access:** *Only select repositories*, then pick `keydrugsincardiology`.
   - **Permissions > Repository permissions > Contents:** *Read and write*.
4. Click **Generate token** and copy the key (it starts with `github_pat_`).
5. Paste it into the editing page and sign in.

Your browser remembers the key. **Save a copy in a password manager.** You will need it again on
another computer, or if you clear your browser data. Treat it like a password: anyone who has it
can change the site.

If the key expires, the editing page asks you to sign in again. Repeat step 3 to make a new key.

---

## Everyday editing

1. Open the editing page. The left side lists the sections:

   | Section | What it holds |
   |---|---|
   | **Drug classes** | Every drug class: mechanism, indications, dosing, side effects, trials, pearls |
   | **Conditions** | Each condition's overview, its drug classes, sample case, and practice cases |
   | **Test questions** | The timed "Test my knowledge" question bank |
   | **Glossary** | Terms that show a definition bubble wherever they appear |
   | **Comparison tables** | Side-by-side tables |
   | **Branching cases (advanced)** | The choose-your-path cases |
   | **Categories** | The headings conditions are grouped under |
   | **Site settings** | Feedback form link, bylines, source list |

2. Click an item to edit it, or **New** to add one.
3. Click **Save**. The change goes live on the site in **about 1 to 2 minutes**.
4. Open the site and refresh to see it. After bigger changes, open the **content check** page
   (`…/#/check`). It lists anything the site had to skip, in plain English.

Students never see an error page. If something is incomplete (for example, a question with no
correct answer), the site leaves just that item out and the content check page tells you what to
fix.

---

## Common tasks

### Add a new drug class

1. **Drug classes > New.**
2. Fill in the **Short ID**, a short code used in web links (lowercase, hyphens, e.g. `sglt2-inhibitor`),
   then the name, examples, mechanism, indications, dosing and side effects. Tick
   **Flag as a caution** on serious side effects so they show in red.
3. **Save.**
4. It does not appear on any condition until you add it there: open **Conditions**, pick the
   condition, find **Drug classes for this condition**, choose the new drug from the list, and
   **Save**. It also appears in the A-Z drug library right away.

### Add a timed test question

1. **Test questions > New.**
2. Pick the **Condition**, write the **Question**, and add the **Choices** in order (A first).
3. Set **Correct answer** to the position of the right choice (A = first, B = second, …).
4. Write the **Explanation** and **Save**.

Tip: keep the choices similar in length, and vary which letter is correct from question to
question.

### Add a practice question to a condition

1. **Conditions**, then open the condition.
2. Under **Practice cases**, open a case (or **Add** a new one).
3. Under **Questions**, click **Add** and choose **Multiple choice**, **Short answer** or
   **Flashcard**.
4. Fill it in and **Save**.

### Add or change an ECG image

In a condition's **Sample case** (or on a practice question), tick **Add ECG**, click **ECG image**,
upload the image, and add a title and interpretation points. Use de-identified images only.

### Add a glossary term

**Glossary > New**. Enter the term, any other spellings (for example *remodelling*), and a one- or
two-sentence definition. Optionally link it to a drug class or condition. The bubble appears
wherever the term shows up in the text.

### Set the student feedback form

1. Make a Google Form. In Google Forms click **Send**, then the link icon, then **Copy**.
2. In the editing page open **Site settings** and paste the link into **Feedback form link**.
3. **Save.** A "Give feedback" box appears on the overview page and after the timed test. Clear the
   field to hide it again.

Responses arrive in Google Forms, not on the site.

### Add a new condition

**Conditions > New**. Give it a Short ID (e.g. `hypertension`), a name, a category, a one-line
summary and an overview. Pick its drug classes, write a sample case, and add at least one practice
case. It appears in the sidebar, the overview and the test automatically. Then add some
**Test questions** for it.

### Change the order of things

In most lists, drag an item by its handle to move it. In a section's main list, use **Reorder**.

---

## Short IDs

Drug classes, conditions and categories each have a **Short ID**. Other content uses it to link to
them. Once something is in use, **do not change its Short ID**: links to it would break, and the
content check page would list them. Changing names and every other field is always safe.

---

## Fixing a mistake

- For a typo or a wrong fact, edit it again and save.
- If you deleted something by accident, or want an older version back, every save is kept in the
  history on GitHub. Open the repository on github.com, go to `docs/content/`, open the file (for
  example `drugs.json`) and click **History** to see every past version and who changed what. A
  developer can restore any of them in a minute.

---

## What still needs a developer

- New diagrams, calculators, or changes to the page design and layout.
- Changing how the site signs in to the editing page.

Everything in the sections above can be edited without code.

---

## Troubleshooting

| Problem | What to do |
|---|---|
| My change isn't showing | Wait 2 minutes, then refresh the page. Still missing? Open the content check page. |
| Something disappeared from the site | Open the content check page. It names what was left out and why. |
| The editing page asks me to sign in again | Your access key expired or your browser was cleared. Paste your saved key, or make a new one (setup step 3). |
| "Not found" or permission error when saving | Your GitHub account needs to be a collaborator on the repository (setup step 2), and the key needs **Contents: Read and write**. |
