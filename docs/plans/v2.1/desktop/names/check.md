# The checker's word: a reader without a name goes by their handle

Written December 27, 2026, by a fresh checker, who built none of it and mended nothing. Two words, one for the code and one for the SQL.

| | The word | For what |
|---|---|---|
| The code | **Yes** | Tree `983016c996fe385717caf68017daac5628aba6c9`, against `main` at `46d83cb2c`. It is live since 06:11 UTC as `711110531e` |
| The SQL | **Yes**, since its four places are mended | `names.sql` and `look.sql` at `59fd380cf` |

The tree I walked is `69318a40be`. It differs from the one that went up in one file, three dates in `data/seo/page-dates.json`; I looked at that difference and at nothing else in it.

## How I looked

Both sites built and served side by side on a database of my own: the repository's migrations, made-up readers alone, never a real one. Twenty-seven kinds of reader: thirteen without a name (a changed address, no handle, a private profile, a very long address, a sign-in with Google or Apple among them) and fourteen with one (one small word, sixty letters and more, Greek, Arabic, the same as their handle, chosen a minute ago). Each asked signed out, as another reader, as one who had blocked and muted them, as a moderator, a priest and the owner.

## The code, point by point

| Looked at | What I did | What I saw |
|---|---|---|
| Every way out | About 720 addresses asked on both sites; every page a name stands on opened at 390 and 1280 | A reader without a name goes by their handle everywhere, once and never twice: feed, post, replies, circles, campaigns and their threads, kitchen, notices, blocks, mutes, the moderators' page, the team's tab, the card, the profile's title and share picture, the page's source, the sitemap |
| Letters and pushes | The weekly letter made for twelve readers and read as it leaves; every push's words read in the code | The letter follows the rule. A push names nobody |
| Who chose a name | The same questions for the fourteen kinds; a name changed while others were reading | It stands everywhere, whatever it looks like. A new one is seen at once, but for the case under 4 below |
| The apps 1.9 and 2.0 | 610 answers compared field by field; the code of both read at their commits | No field gone, none of another kind, none blank. One field more, for moderators alone |
| Slow or failing | A list of fifty readers nobody had been asked about, on the first load after a start: the accounts at once, 0.1 s and 1 s each, refusing, hanging up; `profiles` refusing or slow | 0.3 to 1.4 s, always an answer, always the right names. See 1 below for the one that is not so |
| A deleted post or reply | Opened, answered, muted, blocked and reported by five kinds of reader | It names nobody. No way leads from it to its writer |
| A device that kept an older answer | The older site first, then this one, with the network held back four seconds | The handle stands as soon as the answer is there, and stays |
| History | Four saints' pages and four events, both sites, in five languages | The heading is "In Orthodox History". Each Theodora has her own page or none, as the change says |
| The apps' export of this tree | `npm run build:android` | It builds |

**Yes, and these can follow.** None is a reason to hold it.

1. **There is no limit on how long the accounts may take** (`lib/profile/readerNameServer.ts:31`). If they never answer, the feed waits as long as they do (40 s in my try). Give up after about two seconds. The first to mend.
2. The two review forms say "Shown as: You" to a reader without a name, where others will read "Anonymous" (`components/shop/WriteReviewForm.tsx:91`, `WriteStoreReviewForm.tsx:91`). Their comment speaks of a field to fill; there is none.
3. The form for a new campaign says "Reader" for as long as it is open, if it is the very first page a device opens (`components/campaigns/StartCampaign.tsx:165`). It is right the next time.
4. A name chosen just now can need up to ten minutes beside older words, in one rare case (`readerNameServer.ts:46`). It rights itself.
5. A reader whose chosen name is the very word "Reader" goes by their handle.
6. Once a profile's row holds no name, moderators read "A reader @handle" for a reported or held profile, where the handle alone would do (`lib/community/moderation.ts:147`, `:216`).
7. By reading only: while a reader without a name types a new handle, the card beside the editor shows the old one until it is saved (`components/community/profile/ProfileEditor.tsx:361`).

## The SQL: four places, all mended

Each was seen on my own database, and each mend tried there. The line numbers are those of the file as it first stood.

**Looked at again, at `59fd380cf`:**

- It is, but for its remarks, word for word the version I had tried. Run beside it on equal databases, all 150 tables came out the same.
- `look.sql` says to the row what changes, before and after. Its new line e counts right too, but for a name with an accent, which it counts once too often.
- With a thousand made-up readers and a busy crowd: 8 runs of 8 went through in half a second, nobody's save was refused, nobody waited longer than that. With ten thousand it takes 6 s, and whoever needs a profile in those seconds waits.
- With something long reading `profiles`: it gives up after 2 s and leaves nothing behind, and the next go is whole. The same when it is sent as one message, as an SQL editor sends it.

**How to run it:** `look.sql`, then `names.sql` whole, then `look.sql` again: the last two numbers of every line are 0, but for line e, which `names.sql` leaves as it is. If it says "lock timeout", nothing has changed: once more a minute later.

The four, as they were:

1. **It can take away a name a reader chose earlier and has changed since** (line 56; `look.sql` line 25). It cannot be undone, and line 8 promises the opposite. The website's own rule lets that name stand.
2. **Two kinds of shop review are passed over** (lines 82 and 85, then 83 and 86; `look.sql` line 33).
3. **The team's own additions to the reviews must be left out** once 2 is mended: they carry no order.
4. **It asks for the whole `profiles` table at its end, after it has changed rows in it** (lines 90 to 96). With a thousand made-up readers and a busy crowd, 12 saves were refused in 6 runs; with ten thousand the file itself was. If something long is reading `profiles`, everything that needs a profile waits behind the file. Asked for at the start, with two seconds of patience, nobody is refused.

What holds:

- Run whole it is all or nothing: refused in the middle, it left no trace. Run statement by statement, stopped after the replies and run again, every table was the same as after one run, but for `updated_at`.
- A second run changes nothing. `look.sql` says to the row what `names.sql` changes.
- No trigger sends a notice, a letter or anything else. Of 150 tables only the ones it names moved.
- 0.03 ms a row: half a second for a thousand readers, 5 s for ten thousand with 190,000 rows. A like on a post, or a save of a profile, that it has just changed waits until it ends.
- New accounts of fifteen kinds start as the file says, with the same handle as before. A name of sixty letters is saved and one of sixty-one refused; neither the website's fields nor those of 1.9 and 2.0 let anyone type more than sixty when changing it.
- Its question and the website's rule give the same answer for 216 made-up accounts times 70 kept names, once 1 is mended. What is left is a no-break space or a tab at the end of a name.
- After it, 661 questions asked again: no field gone, nothing blank where a name stood. The site before this one runs on the new rows as well, so the way back stays open.

## Not checked

- A real phone, Safari, and an installed app: I read the code of 1.9 and 2.0 and compared what they are answered.
- The real accounts service. Mine imitates it, so its own limits and its pace are not known from here.
- A push arriving on a device; only its words.
- The live database: how many rows, and how busy it is.
- The priest's welcome sheet with a reader without a name: by reading only.
