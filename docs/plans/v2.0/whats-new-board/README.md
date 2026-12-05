# What's new as one announcement board, drawn for his yes

His word, 2026-12-05 about 20:55 UTC, on three screenshots of What's new (the release's card, the tour's row, and the long letter under them): "clean up the update board, because there's 3 ... All the text at the bottom explaining like what we are should be either brief or it should be in like a smaller like post ... A word each week in every patch on the record should be changed to like the most recent update and like the name. For example, Purify 2.0 is here ... Throw away the weekly notes. We're just going to incorporate the release notes and the weekly notes into one. So it's like an announcement message rather than both. Obviously the release notes will still be at the bottom, distinct from the rest".

- `draft.patch`: the change (the page's head as one announcement, the release's card drawn bare inside it, the tour as its button, a small post about Purify, four new lines in English). Applies to the branch with `git apply`; nothing of it is on the branch until his yes.
- `draw.mjs`: draws it from an export built with the draft; checkMock passes on the announcement and on the post (2026-12-05).
- `drawing.jpg`: the page from its top, and where the post and the release notes begin, at 390 wide.

## Each choice, and why

1. **The update first, by its name.** The page opens on the release's picture and "Purify 2.0 is here.", with its date over it, where it said "A word each week, and every patch on the record." A reader who opens What's new came to see what is new; the page now says it in its first line.
2. **One announcement, not three blocks.** What 2.0 brings, its pictures' pills when it has them, and the tour as the announcement's one button, signed "From Edgar, the Purify Team." The card and the tour's row were two boxes saying the same release twice; now it is one message read top to bottom.
3. **What Purify is, in a small post.** Four long paragraphs become three sentences in a quiet box under the announcement, with the Discord as its button: who we are and where to talk to us, said once and briefly.
4. **No weekly note.** The "Weekly note" label goes, and so does the weekly message in the bell: the bell's pinned update is the one announcement, and it opens this page. The board's past messages stay in the admin's records (nothing is deleted).
5. **The release notes stay at the bottom, apart.** Unchanged, after a line, for a reader who wants every change.

When built: the four new lines in all 21 languages, the letter's old lines left unused and then taken out of the catalogs, and tests that hold the order (announcement, post, release notes) and the bell's single announcement.
