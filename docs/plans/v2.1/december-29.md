# December 29: 2.1's final build

Written by the Overseer on 2026-12-26 for whoever carries that day: a fresh Updates chat, its checker, Posts, and the Overseer of the day. How each step works: `docs/RELEASE.md` and `RELEASE.md` beside this. What is ready: `node scripts/herald.mjs`.

## What waits on him, and what happens without it

| By | His | Yes | No, or no answer |
|---|---|---|---|
| Dec 28 | The two prayers, typed in Theology's first chat | Their line goes into the words of the day | A no to the modern English changes "In every prayer" in the note, the email, the cards and both stores before the build |
| Dec 28 | One recording for each chant | Theology lands the chants | 2.1 goes without them: `herald.mjs` says 0 of 2, his own minimum. He is told, and decides |
| Dec 28 | His priest's word on the fasts, and his own, typed in the fasts' chat | Theology lands the patches of `theophany-fast/` that are right. The website needs them before January 2 and 3 | The patches stay out. The calendar says on January 5 and 6 what it says today |
| Dec 28 | His priest's word on the study on the Papacy, then his own yes, typed in the Overseer's chat | The fasts' chat lands it with its own patches (`docs/plans/theology/papacy/README.md`, "How it lands") | The study stays as readers have it today, and nothing breaks |

**Answered.** The Save bar on the profile: yes, on his page, 09:00 UTC on December 26. The new front page: yes, there too, as it is drawn. Keep Plus, all of it: yes, typed there at 08:08 UTC on December 26 ("yes to keep plus"). The letter's switch is on (`KEEP_PLUS_EMAIL`, `lib/email/keepPlus.server.ts`), and the daily job sends it at 11:00 UTC on December 30, and on 31 to whoever came back in between. **So a website with Keep Plus must be live before 11:00 UTC on December 30:** the letter's button leads to `/pricing`, which must sell to a reader on the free week. If it is not, the switch goes off before that hour. The privacy page's new sentence: yes, typed in the Overseer's chat at 08:02 UTC on December 26. It stays, with the account's memory of what was seen (`lib/library/seenSync.ts`). The page promises that such a change is told in What's New, so 2.1's news has one line for it and for the taps in our emails (`docs/release/OWED.md`).

**Settled:** both stores on January 1. The one line when something does not load stays (his yes, December 26). The invitation is a small line of the news, at his yes of December 26, so Posts makes it small in the email and the stores' words too. The words, the email and the cards come before him last, on this day, with this build's own pictures.

All of it is inside the apps too, but for the letter, so it is settled before the build is cut, not before the website goes up.

## What is ready (Updates, December 26)

- **The list is in**, and pushed. What was done and how to try each part again: `docs/handoffs/updates.md`.
- **The app is light enough:** 80.0 MB against 85.0, on the last export of December 26 (`fcd5dfcc2`). After it came only the small print's lines (`858a52a9e`: twelve files the app shares, walked on the website by its own checker, not yet in the app), and then the front page.
- **Two lines still say NO**, and both are his: the chants (0 of 2) and his yes on the note. `node scripts/herald.mjs` names them.
- `node scripts/release.mjs check` stops on three things more, each of that day: this clone is shallow (`git fetch --unshallow origin`), no way back is written (`release.mjs back`), and the email has not been opened (`release.mjs email`).

## The day, in order

The gate comes before the builds, not after: no build reaches him, his download page or a store before it passes.

1. **Nothing more goes on the branch.** Updates says that its list is in, or names what waits. The other sections hold their patches. **The new front page is in** since December 26 (`63e5e3399`, taken in from `main` after it went live), so the build is cut with it. If `main` moves again before the day, it is taken in first: `git merge-base --is-ancestor origin/main HEAD`. From here to the end of step 3 no app code is pushed: a fault found is saved as a patch under `docs/`, and a mend means a new commit and the gate again on it.
   - If the chants have come: `node scripts/herald.mjs find`, their two rows in the note, `node scripts/release.mjs note 2.1`, `node scripts/herald.mjs`, then `node scripts/drop.mjs draft 2.1` and `check 2.1`. Without them `updateMinimum.test.ts` will refuse the push that raises a store's number.
2. **A fresh Updates chat names the commit and cuts its export:** `node scripts/gate/export.mjs`. It reads the website's public key by itself; no key is ever typed, printed or saved.
3. **A fresh checker runs the gate** on that commit, at max effort, and reads it line by line.
   - **The walks run on GitHub, in about an hour and a half.** A branch `gate/2.1-8` from the branch's head, with the commit written in `docs/handoffs/gate-2.1-5-walks/actions/TREE`: `.github/workflows/gate-walks.yml` starts at the push. The logs come back as artifacts, kept 14 days, and go into that folder. The last was `gate/2.1-7`, for build 118.
   - **New in it since then:** the app's own walk goes to its last section (it stopped at 83; there are 85), and three walks more: `herald` (nothing the evening before, everything on the day, told once), `gift` (a gift of Plus, and January 1 with everything due, one window at a time) and `rtl` (Arabic and Urdu).
   - What no walk does is done by hand: `docs/1.9-build/notes/build-93.md`, the five parts.
   - "2.1 is here" must not reach the 1.9 and 2.0 apps before January 1 (held in `ca9fb41af`): prove it, since the website takes 2.1 first.
   - **The largest late change** is what happens when a part of the page does not load (`59b094fe2` to `32ff0f8b3`, 54 files, `reader-errors/README.md`). On the website: `scripts/reader-errors-walk.mjs`, on one built and served with `node scripts/gate/website.mjs build`, then `start --day 2027-01-01T06:00:00Z`. In the app: section 85 of the walk opens seven windows by touch, then takes a part away and reads the line. The other five are not drawn in the app, or open only with an answer from the website (the homily's two, a profile's verse, the Father's and the saint's words on Today): they are tried by the website's walk, which opens all twelve.
   - `node scripts/apps-compat.mjs`: the website still serves every store build (it passes on December 26). The routes it lists are read against the older apps' own code in `apps-routes.md`, read on December 26: **they keep working**. On the day only what changed after is read again; its last section has the commands. The script sees `/api/packs` too since December 26.
   - Known and left for after 2.1, by name: `docs/handoffs/updates.md`, its last part.
4. **The builds are cut from that same commit**, once the gate has passed, one after the other.
   - **Android:** a branch `build/119` at the commit, then the workflow "Android build" on it, as it stands. It takes ten minutes, puts the APK on his download page and makes the file for Google Play. Its number is the run's own: 119, if nobody has run it since (a run with `publish` off takes a number too). He is told the number he should see.
   - **iPhone:** the workflow "iOS build (signed)" on the same branch, about half an hour. **It sends the build to App Store Connect by itself** (`upload` is on), so it waits for his typed yes. Its next number is 41.
5. **He walks it on his phone, before either store:** `docs/PHONE-WALK.md`, from the download page on Android and from TestFlight on the iPhone. His words are written down with `node scripts/drop.mjs phone android --words "..." --build 119`, and the same for `ios`: without them the drop refuses the stores.
   - **2.1 is the first store build whose Android code is optimized** (`docs/RELEASE.md`, "Optimized from 2.1"), and no walk here can see that half. By hand: sign in with Google, buy or restore Plus, turn on a reminder, Listen with the phone locked, download a Bible, put the widget on the home screen.
   - Posts takes the pictures again from this build and shows him the words, the email and the six cards. His yes on the note is written down with `node scripts/drop.mjs note 2.1 accepted`.
   - **One more word for his yes, beside them:** the message on January 1 ends "Update the app once your store has 2.1. The full note is below." Only 1.9 still draws it, and there the note below is 1.9's own. Mine is shorter: **"Update the app once your store has 2.1."** At his yes it is changed in the drop's `board` piece (`docs/plans/v2.1/drop.json`) and in the line that writes it (`lib/drop/compose.ts`), then `node scripts/release.mjs board 2.1` writes the file (`apps-routes.md`, fault 7). The same command again if Posts changes that piece for any other reason. It goes up with the website and needs no new build: 1.9 asks the website for it, and 2.1 does not draw it.
   - The Overseer editor (session_01VuYTwc1qekL8Gg5GoJmqaf) is told the build's commit, and takes 2.1's pictures of the archive again (`docs/plans/underseers/archive/README.md`).
6. **The website goes up** at his typed "put it live", in the Overseer's chat. Most of it is live since December 26, 11:32 UTC (`website-early/`), so on this day only what is new since then, and what was held back. No SQL goes with it.
   - **One small mend goes with it,** seen on the live site on December 26: on a small phone (375 by 553, 360 by 640) the "Purify is better in the app" sheet opens to 60% of the screen, so its store button is cut and "I'm just looking around" is out of sight. `useDraggableSheet` in `components/marketing/AppNudge.tsx` wants `half: 1`, as the hook's own note says for a sheet whose last line is its action. Look at both sizes after, and at 320 by 480.
   - **The top bar that fades in** (his note 63) goes with it too, unless it went up before, at his word. It is on the branch, in its third version.
   - **Before:** `git fetch --unshallow origin`; `node scripts/page-dates.mjs` on the tree that goes up, and its file committed with it (the push refuses it otherwise); the way back, `node scripts/release.mjs back`; then `node scripts/release.mjs check`.
   - **After:** `node scripts/release.mjs live`, which knows that 2.1 stays untold until January 1; `node scripts/chants/probe-live.mjs`, that every app in readers' hands still finds its chants; `node scripts/search-engine-walk.mjs https://purifyapp.net`.
   - **It goes up before a reader can have the new app.** The two new history stories' pictures are read from the website, and it answers "not found" for them until it has 2.1.
7. **He submits to both stores himself**, set to open on January 1. If a store will open later, the date of "2.1 is here" is moved by a website push first: it goes by the day, not by the store.
   - **Before he does, the two privacy forms are read against our privacy page:** "Data safety" in Play Console and "App Privacy" in App Store Connect. The account now remembers which new things its reader has seen, so some use of the app is tied to a person. Our own notes of the forms say that no use is (`docs/launch/STORE-LISTINGS.md`), and they are older than Community. Nobody here can see the forms themselves. The Updates chat of the day writes him what each should say; the answers are his. A store can refuse an app whose form is wrong. The Church a reader chooses stays on the device (`lib/calendar/churchChoice.ts`) and changes nothing there.
8. **The repository can go private** at his word: his yes is of December 24, in this order: the two downloads move to the website, then private, then Render, Supabase and an Android build are looked at. The 1.9 and 2.0 apps keep two links to GitHub on the Portuguese Bible's licence page, and those die then (`apps-routes.md`, fault 5): tell him before he says yes.

## After it

- From December 30 the held patches are built, a section at a time: `docs/plans/his-notes/all-in-2026-12-25.md`.
- **January 1:** it opens by itself. The email goes only at his typed yes that day. The free week ends that night.
- **As each store serves 2.1:** he raises that store's number on the website's host (`ANDROID_VERSION_CODE`, `IOS_BUILD_NUMBER`), and its build goes into `data/release/live-apps.json` and up with the website, at his yes. Either may come first: with 2.1's website the pop-up says 2.1 as soon as the number is above the record (`lib/appUpdate/release.ts`, December 26). Never before the store serves it.
- **Until January 1** nobody publishes "2.1 is here" in Admin before the website takes 2.1, and no notification or Community post written by hand says it.
- **A small mend for Updates, once 2.1 is out:** Safari on macOS 14 shows no blur where one holds a variable (WebKit's bug 297620), and every `backdrop-blur` of Tailwind's does, so the soft glass of about 25 places is plain there. A plain number in `app/globals.css` for the ones we use would mend them, as the top bar's was on December 26. The engine of Safari 26 runs here on Linux and shows both, so this fault can only be seen on such a Mac: ask a reader who has one, or him, to look.
- **January 2, after 05:10 UTC:** the owner's report, to see that every account is back as it was before the week.
