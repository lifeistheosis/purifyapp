# The update notes: N1 to N87

His word, January 1, 2027, 13:33 UTC, with the list: "now start working on this and implement all changes in the latest v2.1 build and send out all the work to the according chats and underseers. if you need my input put it in the team chat overseer artifact".

The notes in his own words: `notes.md`. They are called N1 to N87, because `docs/plans/his-notes.md` has 85 of its own. The calm of December 27 is over for these notes.

## The order

**2.1 waits until every note is in.** Asked on his page whether a finished 2.1 should go to the stores first and the new look follow as its own update, he tapped No (January 1, 14:00 UTC). So 2.1 is one version with all of them, and no store gets a build before it is whole.

1. **The fixes first,** with the first week's card in its new look (his Yes, the same minute). Two chats put app code on the branch: the fixes, and the builder of the system. Everyone else saves patches.
2. **`main` came into the branch** on January 1, by a real merge of the Overseer's, so the website and the apps are one line again before anything is redrawn.
3. **One design system, before any page** (N57). Drawn by Suggestions; his Yes on January 1, 15:55 UTC. Its order is `system/build.md`, and one chat of Updates has been building it since 16:47 UTC, once, for the whole app.
4. **Then the pages,** each drawn on that system, each with its own yes, and built by the section that holds it, in its own files.
5. **Each group ends with a fresh checker, then a test build for his phone:** Android, and the iPhone when he asks for it.
6. **When every note is in:** the whole gate, both builds, the note of 2.1 with its new lines at his yes, and the stores by his own hand. The website moves at his "put it live", as always.

**The pace, from January 1, 16:31 UTC.** Nine chats at once use his week fast, and the system and its pages need the most of it. So each section ends the step it is at and then rests until the system is built: Commentaries the plain meaning and the quiet renewal, Theology the one clock, Saint Additions the split patches, the sheet and the thirteen, Admin the look at the switches, "Report a translation" and the languages' page, Community the chapter's memory and the lag. The fixes and the system go on. What has a day in Lent is done in next week's room, by January 31.

**These do not hold 2.1 back,** since they have a day or a place of their own: N9 (Xcode 27, before April), N53 (his emails), N74 and N76 (the parish kit, Great Lent), N83 (the stores' pages), N85 (the recap, July 1, his own date).

## For every section

- **His words are the brief.** Read your notes in `notes.md`. What another chat noticed or suggested there is not his word.
- **See what is there first,** in the app and in the code. Much of this exists, and nothing is built twice. Your rows in `docs/plans/v2.1/after.md` and your last hand-over say what was already found.
- **A page is drawn on the system,** by `system/draw.md`, half a page. Until the system is built, everything a section makes stands in `docs/plans/update-notes/<your folder>/`, as papers, pictures and patches.
- **A design is shown before it is built:** the app's own screen at his phone's size (434 by 964 at 2.8125), before and after, one way and not three, few words. `checkMock` passes first.
- **What needs him goes to the Overseer,** one thing at a time: a title, one short sentence, its picture, what you recommend and the risk. The Overseer puts it on his page, so that he never has many at once. An Open line is never guessed.
- **Shared files have one hand:** `app/globals.css`, `components/ui/`, `lib/reader/readingModes.ts`. The fixes add to `app/globals.css` in blocks of their own; the builder of the system only takes rules out of it, holds `lib/reader/readingModes.ts`, and takes `components/ui/` at its fifth step. A section keeps its styles in its own files.
- **The app has almost no room:** 84.3 MB of 85.0 packed, 227.9 of 240 on a phone. What a note adds is fetched when it is asked for, or its weight is found elsewhere first.
- **An older phone decides** (N56): each redesign is measured with the processor slowed six times, scrolled and opened by a finger. A sheet that blurs the whole page behind it, or redraws shadows as it moves, does not pass.
- **Large letters, strong contrast, a screen reader** (N59), **and Arabic and Urdu** (N84) are part of every drawing and every check, not a step at the end.
- **The apps in readers' hands keep working** (`AGENTS.md`). A page may take a new name (N87): its old address still opens it.
- **No prayer or Bible text goes live in a new language** before a priest or a native speaker has read it (N82).
- **The week's room is shared.** Do the first step, save it, report in one line and stop. At most three helpers at once.

## Where each note stands, and whose it is

**`status.md`, every number from 1 to 87,** written from `status.json` by `node docs/plans/update-notes/status.mjs`. His word, January 1: "I want to make it clear I want every single note accounted for just as I gave it to you." So:

- A state is changed in `status.json` and nowhere else, by the Overseer, as a report comes in. The script refuses a number that is missing, an "Open" of his that nobody answers, and a paper that is not there.
- **A note is finished when every line of it is,** the small finds under it too. A section that draws or mends a note reads it whole in `notes.md` and says at the end what it left out.
- His page shows the same 87 rows ("Your 87 notes"), from the same file (`--page`).

**Found by one section for another,** to be given with its next step:

| For | What | By |
|---|---|---|
| Theology | Lent's five Sundays named by their saints. The akathist in the app is its first kontakion alone | January 31; with Prayers |
| Commentaries | The chosen verses of the day end on January 31: February's, then those to May 2. In Lent, from each day's chapters, with a line and a question for each of the forty days | January 31; February 14 |
| Commentaries, with N35 | No page says that Heart is a computer's voice. It belongs beside Listen, whichever voice he picks | With N35 |
| Commentaries | The verse of the day in the reader's own Bible. Six languages have a Bible in the app and still get the verse in English; there is nothing to translate (`admin/README.md`) | With N50 |
| Suggestions | The sheet "What will you learn?" (N32) is not in the drawing of Today (`components/learn/ChooseSheet.tsx`). A smaller door for Find a parish (N30), with Discover | Before Today is built; with Discover |
| The builder | The grey square behind the round badges on You, in the light looks (N14): their row cuts the badge's own shadow (`components/profile/ReaderIdentity.tsx`, `ReaderBadges`) | Step 5 |
| Community | Emoji reactions (N45) do not exist: only a like does. They want their own place in the database, his typed yes, and come after report and block (N58). The laurel round a small picture is open at its top on purpose and reads as cut (N44, N41) | With its drawing |
| Updates | The five small new things of Lent's plan (`lent/great-lent.md`, `lent/README.md`), for the website and for 2.1. The forty days as a plan (`lib/plans/plans.ts`), not as a path: only a plan is counted, and the one number of May 10 needs it | January 31 |
| Updates | 43 lines stand in the code and not in the catalogs, English for everyone (`docs/languages.md`) | Before the builds |
| Updates, with build 123 | Five minutes of his: the panel's test notification to his own Android phone. No record says that one was ever seen on Android (`admin/README.md`, 3) | With the build |
| Updates, on the day of 2.1 | Its notification goes to "Update alerts" in the panel | The day of 2.1 |
| Saint Additions | The life of Mary of Egypt in German is another text than the English one | With N52 |
| Posts, with the stores' texts | "Available in 21 languages" is true of the menus alone. Say which languages have the Bible, and promise no prayers or library in the others | With 2.1's words |
| Everyone | To meet Great Lent, 2.1 goes to the stores by March 5 | March 5 |

"The users' Vault" is a place in the app. "The Vault" alone is where unused work is kept.

## The chats

| Folder | Chat | First step |
|---|---|---|
| `fixes/` | Updates: the fixes, then a test build for his phone | N1, 2, 3, 6, 7, 8, 19, 20, 22, 38 and the fade of N14, each with a test that fails on the old code. Then the first week's card |
| `system/` | Suggestions: one design system | What is there, the system, and three screens in Dark, Light and one Garden look |
| `community/` | Updates: Community | What keeps it safe, the clergy form's faults, and why it lags |
| `admin/` | Admin: languages counted, the owner's emails | The count of 21 languages, and a brief that says what is true today |
| `saints/` | Saint Additions: every saint | The count, the way of working, the list of Hispanic saints, one story in cards |
| `reader/` | Commentaries: the Bible and the Library | The ten tools walked as a reader, the verse read alone, which Bibles we may use |
| `prayers/` | Theology: prayers, councils, history | The councils for a beginner, the two guides' words, what Prayers holds |
| `lent/` | Posts: Great Lent and the parish kit | One plan for Lent, and what the kit holds |

Who is open today: `docs/NOW.md`.

## What needs him

On his page, one card each. What is asked now and what he answered: `asks.md`.
