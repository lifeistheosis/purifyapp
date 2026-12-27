# The checker's word: a reader without a name goes by their handle

Written December 27, 2026, by a fresh checker, who built none of it and mended nothing. One word for each piece.

| | The word | For what |
|---|---|---|
| The code | **Yes** | Tree `983016c996fe385717caf68017daac5628aba6c9`, against `main` at `46d83cb2c`. It is live since 06:11 UTC as `711110531e` |
| The SQL | **Yes**, since its four places are mended | `names.sql` and `look.sql` at `59fd380cf` |
| `for-the-apps.patch` | **Yes** | As pushed in `782e62b403`. What lies on the branch as `df4122921d` is the same, 57 files of 57 |
| `after.patch` | **Yes** | As pushed in `782e62b403`, over what `names.patch` makes |
| `for-the-apps-after.patch` | **Yes** | As pushed in `96359b3c3`. It lies on the branch as `a9d0571817` |
| `for-the-apps-after-2.patch` | **Yes** | As pushed in `214280455`. It lies on the branch as `29ce8ae6c0` |
| `after-2.patch` | **Yes** | Both of those for the website, in round 2 since `0c01a8193f`. Compared line by line, not walked |

The tree I walked for the code is `69318a40be`. It differs from the one that went up in one file, three dates in `data/seo/page-dates.json`; I looked at that difference and at nothing else in it.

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

## The apps of 2.1: `for-the-apps.patch`

**How I looked.** Read whole. Laid on the branch, its Android export built, and that export opened in a browser the way the app's shell opens it, signed in as made-up readers, answered by my own server under the website's real rule of who may call it.

| Looked at | What I did | What I saw |
|---|---|---|
| What it is | Its 57 files beside `names.patch` and `after.patch` | Fifty are those two, whole. The other seven differ only where round 1 does. Nothing else on the branch gives a reader a name |
| The code | Types, lint, the whole unit suite, the Android export, `scripts/apps-compat.mjs` | 0 errors, 0 errors, 18,893 passed and none failed, it builds, 1.9 and 2.0 are served as before |
| The apps in readers' hands | What 1.9 and 2.0 do with a review that has no name | Both say "Anonymous" |
| A new phone | A good network, a slow one, one that refuses, breaks, never answers, and none | Profile says the handle at once. You says "Reader" for 0.3 s and then the handle. With no answer, "Reader" |
| Every later start | The same six | The handle from the first paint, offline too |
| A phone that kept an older answer | The same six, with a kept card and without | See 1 and 2 below |
| Changing the name | Edit, Save with nothing changed, a new name, a cold start without a network | Edit opens with the handle. Save alone keeps no name. A new name shows at once everywhere, and offline |
| A new campaign | Its form, for a reader without a name and one with | "Reader" for 0.2 s, then the handle; a chosen name from the start |
| Long names | 242 made-up handles at ten widths from 320 to 430, English, Greek, Arabic; 15 long names; a member's cross | Whole, but for what the README names. See 3 |

**Yes, and three small things are better in before the store build,** since an app cannot be changed after. They come as `for-the-apps-after.patch`; I tried the lines in an export of my own.

1. On a phone that kept an older answer, the reader's own card on Profile says the older word for a name until the network answers, and for as long as there is none (`lib/profile/myCard.ts:65`, `readKept`). Its reader alone sees it. With the lines: the handle from the first paint, and whoever chose a name keeps it.
2. The same word at the top of You where no card was kept: 0.1 s on a good network, up to 4.8 s on a slow one (`lib/profile/myPicture.ts:129`). With the line: nowhere.
3. `clientWidth` is rounded up (`components/profile/nameFits.ts:43`, `:49`). So a member's cross falls under four in ten of the names that were set smaller to keep it beside them, and now and then a last letter falls to a line of its own. With the lines: none of either. `after.patch` carries the same file, so the website wants the same two lines.

**Looked at again, as they lie on the branch.** The three files are byte for byte the ones I built and opened.

- The older word stands nowhere on a phone that kept an older answer: on a good network, a slow one and none, with a kept card and without.
- Who chose a name keeps it without a network: seven kinds tried.
- A member's cross stays beside every name that was set smaller: none of 56 falls, where 177 of 424 did.

**A phone's larger letters.** An Android phone makes every size larger once more, also one a script has just worked out. So a long name on Profile, set to fit, no longer did: at 1.15 it broke in its middle in 338 of 720 looks, at 1.3 in 501. With `for-the-apps-after-2.patch`, in the real export: in none of 480 at 1.3, and at the normal size nothing moves.

**One look Ven has not been shown:** on a phone, a name of one word from about nineteen letters on stands under the picture, on a line of its own, where it broke in the middle before.

**These can follow.** All are older or rare.

- A handle changed on another device stays the old one on You until Profile is opened, or ten minutes have passed.
- A name chosen on another device reaches the top of Profile only when the session is renewed (`components/profile/ProfileHero.tsx` reads it once).
- A start without a network empties `purify.myPicture`; the kept card still says the handle.
- A name that has room at its full size, but not with a member's cross beside it, drops the cross under it, as before.

## The website: `after.patch`

| Looked at | What I did | What I saw |
|---|---|---|
| The shop's two lists of reviews | 27 made-up writers on each, their names as the older forms kept them; asked before and after | The same fields, count and stars. 14 names as they were, 13 now none, which reads "Anonymous". Nobody who chose a name lost it. No handle and no writer's id is said. The team's own additions stay |
| Accounts that do not answer | Community's feed, its replies and the shop's list, on a server just started | Never answering: 2.1 s. Three seconds each: 2.1 s, and the late answers are in the next list. Refusing: 0.05 to 0.2 s. Always whole |
| The form of a review | On a piece's page, for a buyer without a name and one with | "Shown as: Anonymous", and the chosen name. A store's own form is not drawn anywhere today, since EIKON's page has none: by reading only |
| The moderators' desk | A reported profile without a name, before and after | "A reader @handle" before, the handle once now |
| The campaign's form, the staff's list | The first as in the apps; the second by reading | Right |

What was 1, 2, 3 and 6 in the code's list above is mended by it.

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

- A real phone, Safari, and an installed app: I read the code of 1.9 and 2.0 and compared what they are answered. The export of 2.1 was opened in Chromium; the one for iOS I did not build.
- An Android phone with larger letters: I imitated them in Chromium, every size multiplied once more as the phone's own view does it. On an iPhone the app enlarges its letters itself since 2.1 (`lib/ui/phoneTextSize.ts`), by the same sum: `../larger-letters/check.md`.
- The real accounts service. Mine imitates it, so its own limits and its pace are not known from here.
- A push arriving on a device; only its words.
- The live database: how many rows, and how busy it is.
- The priest's welcome sheet with a reader without a name: by reading only.
