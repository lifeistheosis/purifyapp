# The admin, calm: one design for every admin screen (plan, for his yes)

His word, 2026-12-06, with two pictures of Admin, Releases, Release notes (the table of 102 rows and the editor of 2.0): "better design system for this? its impractical for a human like me. It feels more like a design for an AI but its too much information for me and the ui ux experience is overstimulating."

What his pictures show: a seven-column table that scrolls sideways and cuts each headline, three outlined buttons on every row (Edit, Unpublish, Delete, the last one heavier), his email on every row, and words for a database ("rows", "propagate", "redeploy"). The editor puts every field up at once in boxes, a field no reader sees ("Title, for the hero chip"), and on each of 61 lines a category box, two arrows and a cross: 244 controls before the first word is read.

## The rules, for every admin screen

1. **A list is rows of words, newest first, and the whole row opens it.** No buttons on a row.
2. **The newest few show; the rest are one tap away.**
3. **One thing open at a time, in the list's place, with its way back.** The page's own heading steps aside for it.
4. **What is done to a thing waits at its foot, once.** Delete is last, quiet, and asks first.
5. **Fields are lines, not boxes.** A field a finger or a mouse reached shows a fine edge and its own fill, never a ring (his word of 2026-11-10); a keyboard keeps its ring.
6. **Tools show only where he is working:** the line being written, not every line.
7. **Save comes up only when something changed,** and says Saved when it is done.
8. **Each thing once, in plain words:** no row, table, blurb, propagate, redeploy or hero chip; no email of who saved.
9. **Phone first:** a finger's height (44 px) for every control on a phone, and the save bar above the tab bar.

The look stays the admin's own (the SSM board's black and white, Inter, its tokens). Nothing new in colour or type.

## First: Release notes (drawn, from the admin's own parts)

- **The list:** each release a row with its version and name, its headline whole, its date, and "Draft" only where it is one; the whole row opens it. The newest eight, then "Show 94 older notes". Download as CSV and Copy as Markdown stay, as two quiet links at the foot.
- **A note open:** "Release notes" to go back; its version and name as the heading and its day and state under it, once; Publish on What's new as the one solid button when it is a draft.
- **The note to write in, as readers see it:** headline and summary as quiet fields; then its lines as What's new sets them out, the lines with no category first and then each category's, the first five of each and "All n" for the rest. A line is plain words until it is tapped; the line being written alone shows Move up, Move down, its category and Remove, and they scroll into view above the save bar. The version, name and date wait behind "Change the version, name or date", because the heading already says them. Add a line at the foot of the lines, and one quiet sentence names the categories the note leaves out (each needs its reason in the release's checklist).
- **Save:** comes up from the foot once something changes ("Changes not saved yet", Discard, Save) and says Saved when done. A note stays open after it is saved.
- **At its foot, once:** See it as readers do (the reader's own card, in a sheet), Take it off What's new, Delete this note (it asks first). While changes are unsaved they wait, and say why.
- **Kept, every job:** every field still saved as before (the hero chip's title kept as it is, only no longer asked for), the name rules and the em dash refusal, the Update Hierarchy, a new note, the review queue's Suggest a rewrite (which gets this same editor in its sheet), adopting the file's notes, and the read-only case when the table is missing.

### Checks on the drawing

- `checkMock` with pixels at 390 px, the admin's dark and light themes, the list and a note with a line being written: every rule passes. The admin keeps its own theme rather than the app's five reading palettes, so the check ran on one palette, as for the Releases page.
- At 1,280 px, every rule but `target`: the admin's mouse-size controls on a computer (34 to 42 px), its standard since the SSM board design.
- No sideways scroll at 390, no page errors; typecheck and lint clean.

### Pictures (the preview's real notes; the admin's own parts)

`admin-calm/1-computer-list.jpg` (the list), `2-computer-line.jpg` (2.0 open, a line being changed, Save up), `3-phone.jpg` (the list and a line being changed on a phone), `4-phone-light.jpg` (the admin's light theme). His own pictures are not in this folder: they carry his email, and this repository is public.

### The draft

`admin-calm/draft.patch`, on `15bc139f`: `components/admin/releases/notes.tsx` (the list, the note page, the editor), `components/admin/tabs/DropTab.tsx` (an open note heads the page itself), `app/admin/admin-theme.css` (the quiet tapped field, for fields that light their own way), `app/admin/releases-preview/page.tsx` (the preview's notes with their real words).

## At his yes

1. Build Release notes from the draft, with tests that fail on the old code: rows that open with no buttons on them, tools on the line being written alone, Save only when something changed, the quiet tapped field, each thing once on the open note.
2. Walk it in the preview at phone and computer size, Suggest a rewrite included, then the website.
3. The same rules for the admin on a phone (`docs/plans/v2.0/admin-phone.md`), Traffic first: one slim top bar, quiet section tabs, the range as the one strong control, numbers' second lines whole, a bigger map.

## Size

A medium change of medium difficulty, with some risk: the editor is shared with step 1's Suggest a rewrite, and a lost field would lose words in a note readers read, so every field's save is held by a test before it ships.
