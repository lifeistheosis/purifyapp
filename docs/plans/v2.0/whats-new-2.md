# What's new, redrawn (2.0)

His word, 2026-11-29, on What's new: "lets have a redesign for the patch notes and also allow us to upload before and after images. and also ensure the design of each update looks clean. and also if a moderator is signed in ensure im able to easy click and edit anything on the what-new page." His calls the same day, on the choices put to him: a before and after picture on **any line** of a note, and editing in place **by him alone**. The same message's other ask, that the weekly message follow every release ("crucial rule"), is done: `43f72474`, live on the main web.

Drawn 2026-11-29 for his yes, on the 2.0 branch only (`components/whats-new/ReleaseDetails.tsx`, `components/whats-new/BeforeAfter.tsx`). Nothing here ships without his yes on the stills (CLAUDE.md, every design is justified).

- `whats-new-cards.jpg`: 1.9 on a phone, before (shut, then open) and after (shut, then open).
- `whats-new-frame.jpg`: a line with its before and after, on a phone (at rest, then drawn a third of the way) and on a computer. The line and its two pictures are samples, kept out of the notes: the words plain, the pictures two real screens of today's work (the Fathers' notes, docs/plans/v2.0/commentary-brief.md).
- `checkMock` passes on both, on the five palettes. The card's words are the notes' English, left to right under Arabic, as before (build 90 note 4), and say so to the checker. Tests: `lib/whatsNew/__tests__/releaseCard.test.ts`, which fails on the old card.
- Not drawn: his editing in place, built after his yes, as the steps below say.

## What is wrong, read off his three screenshots

- An opened release is a wall: twenty lines and more under one heading, every line the same weight (his second screenshot, 1.9's Bugs and Maintenance).
- A closed release cuts its summary in the middle of a sentence ("Seven more Bibles t…").
- A category is headed by an emoji (🐛) where the house draws its own icons (`components/ui/icons`).
- No line can show what it changed.

## The design, to draw

| Choice | Why | What it does for the reader |
| --- | --- | --- |
| A closed release is one line: its number, its name, its date, and its own line (`kind`); never a cut paragraph | A cut sentence reads as broken | The list of releases is read at a glance |
| An opened release: its summary whole, then each category under the house's icon, five lines each and "All n" for the rest | The weight goes to the first lines of each kind, and nothing is hidden | A long release reads in a minute, and the rest is a tap away |
| A line with a before and after shows them under it, one frame with a handle to draw across (keyboard arrows on the handle, 44 pixels, a steady move with no bounce) | One frame keeps the line short on a phone; two frames side by side halve each picture | The change is seen, not described |
| Signed in as him, a quiet Edit on each release, and a tap on any line, its summary, its name or its date edits it in place, with Add before and after on each line | His call: him alone, his edits live at once, as the admin tab's are | No trip to the admin tab to fix a word |

## What it needs

- **Data:** none new. A line is already a string or `{ category, text }` in `patch_notes.items` (jsonb, `lib/whatsNew/patchNoteShape.ts`); it gains optional `before` and `after`, each a picture's address and its words for a screen reader. The committed `data/changelog/entries.json` carries them as the table does (`patch-notes.mjs pull`).
- **Storage, one SQL for his yes:** a public bucket for the pictures, `whats-new`, made the way the shop's is: `insert into storage.buckets (id, name, public) values ('whats-new', 'whats-new', true) on conflict (id) do nothing;` Uploads go through an admin route with the service role, never from the page.
- **The apps:** they draw the pictures when online, and nothing at all for a picture they cannot reach (no empty frame, the pre-build gate's rule 2). Editing is the website's only: the apps carry no admin.
- **New words:** Before, After, All n, Edit, Add before and after: in all twenty-one languages where the page's own words are.

## The steps

1. Draw it from the page's own components at phone width, then a computer's; `checkMock`; the stills and these reasons to him.
2. At his yes on the stills and on the bucket's SQL: the release card and the compare frame, the upload route, the editor in place, their tests.
3. The website silently, as 2.0 runs there; the apps with the 2.0 batch.

## His yes, and what was built (2026-11-29)

His word on the stills and the bucket: "yes and sql done". The bucket was probed the same day (a missing object answers "Object not found", a missing bucket "Bucket not found") and its SQL is recorded as `supabase/migrations/20261129092441_whats_new_bucket.sql`, which runs again as nothing.

- **His editing in place:** `components/whats-new/OwnerEdit.tsx`. Each release on the page holds a door that asks once a page whether the reader is him (no session, no question; anyone else, a moderator too, is answered 403 by `/api/admin/whats-new` and sees nothing). For him a quiet Edit opens the release in place: name, kind, date, summary, and each line with its category and its before and after. Saved through the admin tab's own `note-upsert`.
- **The pictures:** `/api/admin/whats-new/picture`, his alone: a JPEG, PNG or WebP of 4 MB or less into the bucket, answered with its address. A line takes the two together or neither, from the bucket or the site (`LinePictureInput`), and keeps them through the table, the file (`normaliseItem`) and the admin tab's editor. A frame whose pictures cannot be reached draws nothing.
- **Walked** on the dev server with his session and the server's answers faked (nothing reached the table or the bucket): Edit for him, the release's words step aside for the form, two pictures chosen, Save sends note-upsert with its id. `checkMock` passes on the form. Tests: `lib/whatsNew/__tests__/ownerEdit.test.ts`.

