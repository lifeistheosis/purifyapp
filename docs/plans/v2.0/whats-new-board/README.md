# What's new as one announcement board, drawn for his yes

His word, 2026-12-05 about 20:55 UTC, on three screenshots of What's new (the release's card, the tour's row, and the long letter under them): "clean up the update board, because there's 3 ... All the text at the bottom explaining like what we are should be either brief or it should be in like a smaller like post ... A word each week in every patch on the record should be changed to like the most recent update and like the name. For example, Purify 2.0 is here ... Throw away the weekly notes. We're just going to incorporate the release notes and the weekly notes into one. So it's like an announcement message rather than both. Obviously the release notes will still be at the bottom, distinct from the rest".

- `draft.patch`: the change as drawn (the page's head as one announcement, the release's card drawn bare inside it, the tour as its button, a small post about Purify, four new lines in English). Built at his yes; what was built is at the end.
- `draw.mjs`: draws it from an export built with the draft; checkMock passes on the announcement and on the post (2026-12-05).
- `drawing.jpg`: the page from its top, and where the post and the release notes begin, at 390 wide.

## Each choice, and why

1. **The update first, by its name.** The page opens on the release's picture and "Purify 2.0 is here.", with its date over it, where it said "A word each week, and every patch on the record." A reader who opens What's new came to see what is new; the page now says it in its first line.
2. **One announcement, not three blocks.** What 2.0 brings, its pictures' pills when it has them, and the tour as the announcement's one button, signed "From Edgar, the Purify Team." The card and the tour's row were two boxes saying the same release twice; now it is one message read top to bottom.
3. **What Purify is, in a small post.** Four long paragraphs become three sentences in a quiet box under the announcement, with the Discord as its button: who we are and where to talk to us, said once and briefly.
4. **No weekly note.** The "Weekly note" label goes, and so does the weekly message in the bell: the bell's pinned update is the one announcement, and it opens this page. The board's past messages stay in the admin's records (nothing is deleted).
5. **The release notes stay at the bottom, apart.** Unchanged, after a line, for a reader who wants every change.

When built: the four new lines in all 21 languages, the letter's old lines left unused and then taken out of the catalogs, and tests that hold the order (announcement, post, release notes) and the bell's single announcement.

## His yes, and what was built (2026-12-05)

His word about 21:42 UTC, on this drawing and the streak's (`../streak-top/`): "yes to all". Then, about 21:50 UTC, on a screenshot of the line under Release notes ("Newest first, by month. The latest month is open; tap any other to see its releases, and tap a release to read its full list."): "remove this to clear up space".

Built from `draft.patch` as drawn, with:

- **The line under Release notes is gone**, at his second word: the page goes from the heading and its Expand and Collapse straight to the months. Its English and its German (`data/pages/whats-new.de.json`, `grouped`) went with it.
- **The bell holds no weekly board message.** The release's update pinned at the top of the bell is the one announcement and opens this page; the bell no longer lights for a board message it does not show (`components/nav/NotificationsButton.tsx`, `NotificationsSheet.tsx`). The bell's own record of the last message seen (`lib/notifications/board.ts`) and the hook that fed it went, unused.
- **Kept, not deleted:** the board's messages stay in the `board_messages` table, in `data/changelog/board.json`, in the admin's editor and in the content pack, because the store builds in readers' hands (1.9) still read them there. Nothing a live app calls changed.
- **The four new lines in all 21 languages** (`whatsnew.isHere`, `whatsnew.about.title`, `whatsnew.about.body`, `whatsnew.about.discord`), each in its catalog's own way of addressing the reader and its own words for the Councils and the year of the Church. The fourteen lines of the old title, the weekly note's label and the letter were taken out of every catalog, and the page's German words lost the two of the letter (`eyebrow`, `closing`).
- **Tests that fail on build 106's code:** `lib/whatsNew/__tests__/announcementBoard.test.ts` (the order, announcement then post then release notes; the title naming the release; no weekly note, title or letter in the page or any catalog; the bare card and the tour's button; the post and its Discord button; no line under Release notes; the new lines in every language with the name kept and no em dash), and the bell's single announcement in `lib/notifications/__tests__/bell.test.ts` and `lib/whatsNew/__tests__/boardOnce.test.ts`.

**Seen on the export of `85570598`** (`scripts/gate/export.mjs`, Android, 2026-12-05 about 22:00 UTC): `built.jpg` is What's new from its top, the post and the release notes going straight to the months, and the bell open on Today with the pinned update and no weekly row, at 390 wide. It matches `drawing.jpg` but for the line he asked to remove. `checkMock` passes on the announcement, the post, the bell, and What's new and its release notes in Arabic (right to left, "وصل Purify 2.0."); the streak's `draw.mjs` passes on the bar's row on Today, the Bible, Prayers and Today not yet kept.

