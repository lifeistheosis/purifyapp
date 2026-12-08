# The drop kit, minimal (admin Releases, 2026-12-08)

His word, 2026-12-08, with a phone picture of Admin, Releases, the release email open: "can you optimize the drop kit also and make it minimal".

Status: **shipped at his yes, 2026-12-08** ("update the admin panel", his answer to "Put the minimal drop kit on the admin panel (the website)? And the email samples tool along with it?"). `minimal.patch` is applied in the code and kept here as the record of what was drawn. The admin is website only (`scripts/native-build.mjs` leaves `app/admin` out of the apps), so nothing here reaches a phone's build.

## What was wrong

- **Lines meant for us, on his screen.** File paths and commands: `lib/whatsNew/releaseEmail.ts`, `node scripts/release.mjs email`, `docs/PHONE-WALK.md`, `node scripts/patch-notes.mjs pull --apply`, `node scripts/drop.mjs numbers 2.0 --words "..."`.
- **Things said twice.** The step's title listed its own rows ("The release email, the update prompt, the cards"). "Step 4 of 6" and "0 of 7 done" repeated the strip right above. The place under a row repeated its name ("The caption for the cards, on Instagram", then "Instagram"). The release email said "Release email" twice, and where it is sent three times ("Send it from Admin, Email", the card itself, "Goes in Admin, Email, the release email").
- **A box inside a box.** The release email's card and the notification's composer were framed again inside their own row.
- **Long names and long notes.** "A letter to people who should hear it from you"; notes of two and three sentences.
- **A dot left hanging.** On a phone the head's line ended on a middle dot, with the check wrapped to the next line.

## What it is now, and why (each for his yes)

1. **Every row is named by a short noun**: Update prompt, Discord store post, Release email, Personal letter, Release cards, Instagram caption, TikTok caption, and so on for all 21 pieces. Why: the text standard (labels are short nouns). For him: the list reads in one look.
2. **Under each name, only where it stands**: Ready, To do, Sent Mon 7 Dec, Waits on the card set. The place is said only when the name does not say it already ("Personal letter" keeps "Your own mail"; "Instagram caption" needs no "Instagram"); a step done by us says "Ours". Why: each thing once. An older release's long names keep their place word, so a past drop still reads right.
3. **Inside a row, one plain sentence**, with no file paths and no commands. Why: a note is one plain sentence, and the commands are ours to run, not his.
4. **The release email: one sentence and one button.** "Send it in place of that week's Sunday email." and Read the draft, with no frame, no second heading and no "Goes in". The sentence is true: nobody gets two library emails in a week (`lib/email/campaigns.ts`, the cadence rule). Why: the row already names it, and the card is the way to send it.
5. **The step's head: one heading, one quiet line.** The moment ("The day a store has it"), then the day: "Plan a day" opens the phone's own date picker, and a planned day shows as "Planned for Sun 20 Dec · Clear". The date box is gone. Why: the strip already says which step and how much is done; the day is the one thing the head adds.
6. **The page's head: Purify 2.0 and one quiet line**, the drop day and the check ("No drop day yet · The check passes, 4 to look at"), the dot kept with the check so no line ends on it. The release's name moved to What the release says, where the release's words are kept. Why: one heading, at most one quiet line.
7. **Where a piece goes, in one quiet line beside its Copy buttons**: "Discord, #announcements · 412 of 2,000 characters". Google Play keeps "in place of what the box holds, tags and all" (his Releases step 2, held by `lib/drop/__tests__/playTags.test.ts`). Why: middle dots between facts, no extra verbs.
8. **The same words for every release after this one**: `lib/drop/compose.ts`, which drafts each new drop, writes the short names and the plain sentences. Why: 2.1 starts minimal without anyone remembering to.

The look is the admin's own (its tokens, Inter, the monochrome): only the words and the boxes changed.

## What did not change

Every job on the page: tick and untick, a day planned and cleared, a store marked live, every text copied, the records, the note's review, the release email's own confirm, the notification composer, past releases. The routes and the server's rules. Every pasted text, word for word. The pieces' ids, so marks already made stay. The Stores card and Records.

## Checks

- Typecheck, and eslint on the changed files: clean.
- Unit tests in `lib/drop`, `lib/admin`, `lib/email`, `lib/ui` and `lib/whatsNew`: 3,679 passed, 6 skipped, none failed. Two tests named the old titles and were brought to the new ones: drop.md's heading for the Discord announcement, and the board piece's name, which a test holds to saying where it shows, so it is "Board message in the bell", not "Board message".
- `node scripts/drop.mjs kit`: the check passes; `drop.md` written out again from `drop.json`.
- `checkMock` at 390 wide on the admin's dark and light themes, the release email open: every rule passes.
- A tap walk at phone size, 28 checks: Plan a day (47 px tall) takes a day and Clear takes it back; a tick ticks, the strip counts it, it unticks; the release email has one plain sentence, no path, no command, no second heading, no "Goes in", and Read the draft answers; the cards' wait is said once, on its row; Google Play keeps its tags line and its count; the note and the notification carry no "Goes in" beside their own tools; the numbers' SQL says Supabase and no command; the check opens its list; the release's name is in What the release says; no sideways scroll; no page errors.
- How long it is at 390 wide: Store day with the email open, 1,154 px to 660 px (43% shorter); the whole page, 2,301 px to 1,726 px (25% shorter).

## Risks, named

- A day is planned by tapping words, not a box: less obvious the first time. "Plan a day" is underlined, as a link is.
- The release's name is one tap away (What the release says) instead of under the heading.
- Calendar rows for marks already made keep the old names ("2.0 drop: What's new, for Google Play"); new marks take the new ones. Harmless: those rows are done.

## At his yes (done 2026-12-08)

1. `git apply docs/plans/v2.0/drop-kit-minimal/minimal.patch`
2. Typecheck, the unit suite, `node scripts/drop.mjs check`.
3. Commit on the branch; the website at his word, with the owner-only email samples tool that waited for the same word.

## Pictures (made-up marks, from the Releases preview)

`1-store-day.jpg`: his screen, Store day with the release email open, now and proposed. `2-whole-page.jpg`: the whole page at phone width, now and proposed. `3-computer.jpg`: proposed, on a computer. The admin's top bar and tab bar are left out of the phone pictures; they are the shell, not this page.
