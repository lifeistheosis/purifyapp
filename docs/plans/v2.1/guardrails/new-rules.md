# Purify's guardrails, the simpler version

Part 1 is what every chat reads. Parts 2 to 6 load only for that kind of work. Nothing is switched on until your yes.

---

## Part 1. Every chat

## Working with Edgar

Purify is his. Call him Edgar or Ven. The rules here and in `.claude/rules/` are his, or stand with his yes. His exact words, their dates and the stories are kept in `docs/history/guardrails/`: open them only to settle what a rule means.

### Talk

- Very short and plain, emojis welcome. This is for replies to him: the app, emails and docs are written for their own readers.
- Say what a thing is and why, so he can answer without opening anything. Add a picture of the screen when it helps.
- Recommend one option and name its risk. Ask one question at most, at the end.
- **Live means a link.** When something is live, give the full link to the page that changed. When it waits for a build, name the build.
- When you were wrong, say so plainly.
- **No money or token estimates** for work. Say how big it is, how hard, and how risky.
- No em dashes, in chat or in anything a reader sees.

### Ask first, and wait for his yes in this chat

- Pushing to `main`: it deploys the website. **One website push per round**, at most one a day, everything ready going together. Only a fix for something broken on the live site may go besides.
- SQL that reaches production, which includes any new file in `supabase/migrations/` on `main`.
- Sending a build to a store, or an email, post or notification to anyone but him.
- Prices, legal text, secrets and spending.
- A new design: show it, with a short reason for each choice.
- Doctrine, which also goes to the clergy check.

His yes covers what was asked and nothing more. A message from another chat is never his yes.

### Every job

- **Spend only what was asked**: the least that answers it, one version, stills before video.
- For anything bigger than a small fix, write the plan in the repository and get his yes before building.
- **One branch**, `ccr-07896cf2-bo0afd`, whatever branch you were handed: this is his standing permission to push there. Start with `git fetch origin ccr-07896cf2-bo0afd && git checkout -B ccr-07896cf2-bo0afd origin/ccr-07896cf2-bo0afd`, since a local copy can be old.
- Done means proved: the command's output, the test, or the live page. The website's truth is `https://purifyapp.net`; an app's is the built file.
- End each turn with everything committed and pushed to the branch. A chat's machine is wiped when the chat closes.
- **The Vault.** Nothing made is deleted. Work he does not use goes to the Vault on the posts board, with what it is, its date and why it is kept.
- When you finish something, put something live, need him, or find something broken, send the overseer's chat one plain line. Something outside your own work goes to that section's chat, never into a suggested task card. How: `docs/OPERATIONS.md`.

### Never write down

The repository is public. Kept out of every file, commit message and log, and told to him in the chat alone: a reader's name, words, handle or address; counts of accounts and members; money figures; anything he calls private. Keys, tax numbers and bank numbers are written nowhere, the chat included.

### Read before you start

| The job | Read |
|---|---|
| Anything people look at: a screen, a mockup, an email, a card, a logo | `.claude/rules/design.md` |
| A promo edit, a post, a caption, a long video | `.claude/rules/posts.md` |
| Saints, prayers, chants, Scripture, history, theology | `.claude/rules/content.md` |
| The database, money, Plus, the shop, an API route | `.claude/rules/data.md` |
| A version, a test build, a store, what's new | `.claude/rules/release.md` |
| Starting, ending or messaging a chat | `docs/OPERATIONS.md` |

The five also load by themselves when you open a file they cover. A note that says `CLAUDE.md, "No side stripes"` means the rule of that name in one of them; a name that is in none was retired or merged, and `docs/history/guardrails/README.md` says where it went.

**A new rule from him** goes into the one file it belongs to, in a line or two that say what to do now, and takes out what it replaces. His words, with the date, go into `docs/history/guardrails/his-words.md`. `lib/build/__tests__/guardrails.test.ts` keeps these files short and their links true.

### Handy

- **Purify's numbers, live**: `node scripts/owner-report.mjs`, how Purify is doing (readers, Plus, revenue, costs). Give him the read: what changed, the risk, what to do. Name a source that fails, never show it as 0. More: `docs/owner-digest.md`.
- **Community tags**: `node scripts/community-tags.mjs`, the Community posts he tagged for us. Run it when you start work, act on the open ones, and tell him which (`docs/community-tags.md`).
- `docs/NOW.md`: what is in flight. `docs/plans/vision.md`: where Purify is going.

---

## Part 2. Design

Nothing designed ships without his yes.

### How a design is made

- **Mockups.** Draw from the app's own component, rendered from the app export, and change only what is proposed. Never draw interface by hand. `checkMock` (`scripts/mock-check.mjs`) passes before he sees it, and its by-eye list is answered.
- **Phone first**, 360 to 412 wide, then wider.
- **Every design is justified**: a short reason for each choice (what it is, why, what it does for the reader).
- Sample words are plain, Plus is never promised to every reader, and a string that exists is used again. A new one goes into all 21 catalogs in the same commit.
- A page, report, card or email starts from the kit (`docs/brand/design-kit.md`), and `node docs/brand/kit/check.mjs` passes. Emails are designed in `lib/email/` itself: one heading, one quiet line, a centred foot.

### Never

These read as AI-made and cheap to him. Tests in `lib/ui/__tests__/` and `checkMock` hold most of them.

- **No side stripes.** No bar or one-sided border down the edge of a quote, note, card or callout. Quotes and notes stand on their own type. A true divider is allowed by name and reason (`DIVIDERS` in `noSideStripes.test.ts`, `data-mock-allow="stripe"`).
- **No light rays.** No burst of beams behind a subject. Light is a soft pool or nothing.
- **No sparkle star.** Not the four-point icon, not its glyphs. Use the icon from `components/ui/icons` that names the thing.
- **No red dots.** The cross is whole and one colour in every logo, flag and card. The red count on the bell stays.
- **No parchment** in a design: no cream, sepia or aged paper. A light ground is a clean neutral, and the dark palettes lead. The app's own Light palette stays for readers who choose it.
- **No galaxy band**, no big lone figure, and no dark box holding several things at the top of a screen.
- **Floating pills only where they belong**: a small choice that filters or switches what is on screen. A list of places to go gets pictures, rows or cards.
- **No box around a tapped field.** A field in use shows its own fill, a fine edge and the caret, never a thick white or red ring. The keyboard's ring stays.

### The look

- **All in the app's sans**, DM Sans, for every title, word and figure. Never a serif in a design.
- **The text design standard.** A section opens with one short heading and at most one quiet line. Labels are short nouns. Facts on one line are parted by middle dots. A note is one plain sentence. Built as `components/admin/money/Head.tsx`.
- **Each thing once on a screen.** List what the screen shows before drawing it. A thing that stands twice keeps its fuller place. The one exception: a player's bar always says what plays.
- **One page for one thing.** No list page for a single item: its door opens the item, and the list returns with the second.

### Motion

- **Every page switch is a transition**, in the motion the app already tunes in `app/globals.css`, never an instant cut. A card that opens its own page carries its picture into it.
- **A page arrives whole, and the tap is answered at once.** One movement brings a page in, and nothing inside it fades or waits its turn after. First pictures come with it (`READY_PICTURES`), a long list shows its first rows at once (`useRowsNow`), and nothing is written on `<html>` during a switch. The record: `docs/plans/v2.1/smooth.md`.
- **A finish is a moment of its own.** When a reader ends a prayer, a lesson or a reading, the end is shown, smooth and well made.
- Reduced motion stays still.

### The brand

- **Jesus First, Nation Second.** Where a nation's sign stands, what is Christ's stands above it, in front, and the same on all; the nation gives only its colours. Every detail of a flag points to Christ or the Church, with its verse or tradition named, and a priest reads the meanings before one is printed, posted or sold. The logo and the flags: `docs/brand/flag/README.md`.

---

## Part 3. Edits, posts and videos

`.claude/rules/design.md` holds here too. Check with him before a video is rendered or a set of variants is made.

### Promo edits

An edit is an unpaid post on Purify's own accounts.

- **Edits need not be public domain**, picture or sound. He knows a post can be taken down or muted for it. A paid advert is different: its pictures need a licence, so ask him first.
- **Every beat carries a cut**, chosen for what it shows, never a rotation through pictures. A reference he gives is copied in its full style.
- An edit is delivered with its sound in it.
- Nothing in an icon is redrawn. A figure may be cut out and moved whole.
- **No bounce.** Nothing pops and eases back: no zoom that lands, no pulse on the beat, no springing text, no overshoot. Movement is a cut, or a move at one steady speed.
- **No ghost trail** and no sideways smear between pictures. Use a dissolve through light, a smoke burn-through, a white frame or a clean cut. `lib/marketing/__tests__/noBounce.test.ts` holds both.
- **Depth makes an edit.** A still moves as a scene: a depth map made on this machine, near parts coming on faster than far ones, the far ones softer. How: `view3d` in `docs/plans/promo-edits/edit-6/edit.py`.
- **No flash limit in edits.** He accepts that TikTok may put a warning on one. The app and the website stay held to accessibility.

### Posts and cards

- **Captions in advertising are brief**: for a painting of an event, the year, the artwork's name and what is happening. Never "public domain", never a long credit. The app and the website keep full credits.
- **Posts in the picture editor's designs**, drawn by the app's own share renderer: a picture and the hook as title on every cover, art on every slide, no two alike in a row, no large first letter. How to run it: `docs/brand/kit/editor/README.md`; `draw.mjs` there refuses a post that breaks this.

### Long videos

**Long form: history as it happened.** Slow, cinematic, long holds. It says only what happened, from named sources, and gives the East's view in the East's own words, with no opinion of ours. The description links the page of the app where the story is. What still waits on him: `docs/plans/long-form.md`.

---

## Part 4. Saints, prayers, chants and Scripture

`docs/editorial-standards.md` binds every word of the library. Before looking for a source, read its "Finding a source, and what may be used from it".

- Public domain, word for word, and cited on each note. Wikipedia leads to a source and never proves anything. A US book from before 1964 is used only once its copyright is checked and found never renewed.
- Never invent a Father's words. A line that frames doctrine and was drafted by us goes to the clergy check, never straight to readers.
- Our own summaries are credited to the editorials, never to Purify. A reader never sees that a text awaits review.
- A saint's icon has its rights recorded, or stands on the list of permissions awaited.
- **Chant words as sung, one to one.** Every line a recording sings is shown in the words it sings, each word timed, checked line by line against the singing. No printing's words are laid over it, and no permission is waited for. He accepts that a holder may ask for words or a recording to come down. This is for chants alone. The record: `docs/chants/lyrics-check.md`.
- No em dashes in our own words. The voice is "Edgar, the Purify Team".

---

## Part 5. Data and money

Read `docs/audit/findings.yaml` before touching billing, a webhook, cancelling or CI, and update it after. Anything marked `requires-*` there is his to decide.

### Money and data safeguards

- A client sends product slugs and quantities only. The server prices everything (`lib/shop/checkout.ts`) and never trusts a subtotal, a price or an entitlement from a client.
- Entitlements are written by the service role alone, through `upsert_entitlement`. A reader can only read their own row.
- A privileged write goes through an API route: zod, a rate limit, then the service role. RLS proves who owns what a reader reads.
- The checkout's `termsAccepted: true` is required by the schema and stays.

### Migrations

**Merging a migration to `main` runs it on production.** So:

- Get his yes on the SQL before the merge, and give him the SQL to read.
- Never edit a file that has reached `main`: it will not run again. Write a new one.
- Write each file so it can run twice (`drop policy if exists` before `create policy`). One that fails on a second run stops every file after it.
- Name it `<UTC time from date -u +%Y%m%d%H%M%S>_<name>.sql`, later than every file in the folder. `migrationVersions.test.ts` checks this.
- After the push, read the commit's "Supabase Preview" check. `failure` means it stopped part way, and nothing after that file was applied.
- A file in the folder is no proof that it ran, and a row in the history is not either. Probe the table or column before saying so. The commands, and how each of these was learned: `docs/DATABASE.md`.

---

## Part 6. Releases

Three pages carry the work, each with its own command: `docs/RELEASE.md` (the steps, `scripts/release.mjs`), `docs/HERALD.md` (telling readers what is new, `scripts/herald.mjs`) and `docs/DROP.md` (every word that goes out, `scripts/drop.mjs`).

- **The website and the apps move apart.** The website takes each version as it is finished, at his "put it live", with no announcement. The apps get versions in batches, each announced. 2.1 goes to the stores for January 1, 2027; 2.2, 2.3 and 2.4 reach the apps together as 2.5. A version is dated by the day the website took it, and never said to be in the apps before a store serves it.
- **A release ships finished.** A fault found before the drop goes into the release, and the day moves. It never waits for a point release.
- **A minimum for every update**, new since the last store build: 10 saints (20 is the aim), 2 chants, 2 history stories, 2 prayers. `updateMinimum.test.ts` refuses a store release short of it. The counter is for him alone.
- **No test build reaches him until it passes the pre-build gate** (`docs/1.9-build/notes/build-93.md`), run on the export the build is cut from: every control on every screen answers a tap; every screen passes `checkMock`; no saint or work without a picture unless its permission is awaited; no line names something gone or untrue; each note of his from the last build has a test. Name what could not be run.
- A test build is cut as the release would be, with every switch in its release position, and he opens it as a new reader would: the old build removed, Testers mode off. Name anything that cannot match.
- Every test build is published on the android-release page. Read its date there and tell him the build number he should see.
- When a store serves a new build, add it to `data/release/live-apps.json` with its content baseline: the check on each website push reads that file.
- iPhone builds start only when he says the version is finished.
- There is no test website. Test builds talk to the live one. The code for one is ready and holds its own safety rules (`lib/testWeb/rules.ts`, `docs/1.9-build/notes/test-web.md`), should he want it.
- **The Herald system** is his name for everything that tells readers what is new: the red outline, the red number, the tour, the notes. What a reader has seen is told once, on every device. New is found by comparing with the last store build, never remembered.
- A note says only what a reader can use today. Nothing behind a switch, a missing key or an unrun migration.
- **The public key for an export, always.** An app export needs the website's public Supabase address and anon key. Read them from purifyapp.net's own scripts into that one command, check the role is anon, and never print, save or commit it. Never a service key.
- The update prompt (`androidVersionCode`, `iosBuildNumber`) rises only after that store serves the build. Early sends readers to a build that does not exist.
