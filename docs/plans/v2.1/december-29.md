# December 29: 2.1's final build

Written by the Overseer on 2026-12-26 for whoever carries that day: a fresh Updates chat, its checker, Posts, and the Overseer of the day. How each step works: `docs/RELEASE.md` and `RELEASE.md` beside this. What is ready: `node scripts/herald.mjs`.

## What waits on him, and what happens without it

| By | His | Yes | No, or no answer |
|---|---|---|---|
| Dec 28 | The two prayers, typed in Theology's first chat | Their line goes into the words of the day | A no to the modern English changes "In every prayer" in the note, the email, the cards and both stores before the build |
| Dec 28 | One recording for each chant | Theology lands the chants | 2.1 goes without them: `herald.mjs` says 0 of 2, his own minimum. He is told, and decides |
| Dec 28 | His priest's word on the fasts, and his own, typed in the fasts' chat | Theology lands the patches of `theophany-fast/` that are right. The website needs them before January 2 and 3 | The patches stay out. The calendar says on January 5 and 6 what it says today |

**Answered.** Keep Plus, all of it: yes, typed there at 08:08 UTC on December 26 ("yes to keep plus"). The letter's switch is on (`KEEP_PLUS_EMAIL`, `lib/email/keepPlus.server.ts`), and the daily job sends it at 11:00 UTC on December 30, and on 31 to whoever came back in between. **So a website with Keep Plus must be live before 11:00 UTC on December 30:** the letter's button leads to `/pricing`, which must sell to a reader on the free week. If it is not, the switch goes off before that hour. The privacy page's new sentence: yes, typed in the Overseer's chat at 08:02 UTC on December 26. It stays, with the account's memory of what was seen (`lib/library/seenSync.ts`). The page promises that such a change is told in What's New, so 2.1's news gains one line for it and for the taps in our emails (`docs/release/OWED.md`).

**Settled:** both stores on January 1. The one line when something does not load stays (his yes, December 26). The invitation is a small line of the news, at his yes of December 26, so Posts makes it small in the email and the stores' words too. The words, the email and the cards come before him last, on this day, with this build's own pictures.

All of it is inside the apps too, but for the letter, so it is settled before the build is cut, not before the website goes up.

## The day, in order

1. **Nothing more goes on the branch.** Updates says that its list is in, or names what waits. The other sections hold their patches. **One thing is taken in from `main` first:** the new front page goes live by itself, so it is on `main` before it is here, and a website pushed from a branch without it would take the page away again (`suggestions/notes/15-front-page/README.md`). The build is cut with it in, since it touches the stylesheet, the saint's face and the calendar's day, which the apps share.
2. **The build is cut** from the branch by a fresh Updates chat: Android and iOS, one after the other. The export's ceiling is 85.0 MB.
3. **A fresh checker runs the gate** on that commit, at max effort, and reads it line by line. Known before it starts:
   - `scripts/export-walk.mjs`, section 59, looks on What's New in German for "Versionshinweise", which 2.1's page no longer has, and may be as old for French and Arabic. Mended before the gate, on an export.
   - `scripts/rtl-walk.mjs out` stops on the calendar's saint, whose name stands away from its picture in Arabic and Urdu, unless Updates mended it.
   - "2.1 is here" must not reach the 1.9 and 2.0 apps before January 1 (held in `ca9fb41af`): prove it, since the website takes 2.1 first.
   - **The largest late change** is what happens when a part of the page does not load (`59b094fe2` to `32ff0f8b3`, 54 files, `reader-errors/README.md`): `scripts/reader-errors-walk.mjs` on this website, and each of the twelve windows a tap opens, by touch on the export. Its own chat had not tried it in the app.
   - On January 1 with everything due at once, one window at a time (`lib/ui/windowTurns.ts`): walked on the export, not only in the tests.
   - `node scripts/apps-compat.mjs`: the website still serves every store build (it passes on December 26). The routes it lists are read against the older apps' own code in `apps-routes.md`, read on December 26: **they keep working**. On the day only what changed after is read again; its last section has the commands. The script sees `/api/packs` too since December 26.
4. **He walks it on his phone.** Posts takes the pictures again from this build and shows him the words, the email and the six cards. **One more word for his yes, beside them:** the message on January 1 ends "Update the app once your store has 2.1. The full note is below." Only 1.9 still draws it, and there the note below is 1.9's own. Mine is shorter: **"Update the app once your store has 2.1."** At his yes it is changed in the drop's `board` piece (`docs/plans/v2.1/drop.json`), then `node scripts/release.mjs board 2.1` writes the file (`apps-routes.md`, fault 7). The Overseer editor (session_01VuYTwc1qekL8Gg5GoJmqaf) is told the build's commit, and takes 2.1's pictures of the archive again (`docs/plans/underseers/archive/README.md`).
5. **The website goes up** at his typed "put it live", in the Overseer's chat. Most of it is meant to be live before (`website-early/`, his ask of December 26: "can we make all the desktop changes live?"), so on this day only what is new since then, and what was held back. The way back is written first (`node scripts/release.mjs back`). No SQL goes with it.
6. **He submits to both stores himself**, set to open on January 1. If a store will open later, the date of "2.1 is here" is moved by a website push first: it goes by the day, not by the store.
7. **The repository can go private** at his word: his yes is of December 24, in this order: the two downloads move to the website, then private, then Render, Supabase and an Android build are looked at. The 1.9 and 2.0 apps keep two links to GitHub on the Portuguese Bible's licence page, and those die then (`apps-routes.md`, fault 5): tell him before he says yes.

## After it

- From December 30 the held patches are built, a section at a time: `docs/plans/his-notes/all-in-2026-12-25.md`.
- **January 1:** it opens by itself. The email goes only at his typed yes that day. The free week ends that night.
- **As each store serves 2.1:** he raises that store's number on the website's host (`ANDROID_VERSION_CODE`, `IOS_BUILD_NUMBER`), and its build goes into `data/release/live-apps.json` and up with the website, at his yes. Either may come first: with 2.1's website the pop-up says 2.1 as soon as the number is above the record (`lib/appUpdate/release.ts`, December 26). Never before the store serves it.
- **Until January 1** nobody publishes "2.1 is here" in Admin before the website takes 2.1, and no notification or Community post written by hand says it.
- **January 2, after 05:10 UTC:** the owner's report, to see that every account is back as it was before the week.
