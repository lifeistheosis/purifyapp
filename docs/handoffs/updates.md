# Hand-over: Updates, 2026-12-26

From the chat that brought 2.1 to its final build. **The final build began on December 27, 08:10 UTC,** in session_01VuYTwZYnuFcnSo29xwUN3E, by `docs/plans/v2.1/december-29.md`. **The gate said yes, and Android's build 119 is made (December 27, 17:27 UTC): `docs/plans/v2.1/build-119.md`.**

## The final build, step by step

- **Done:** the Herald says Ready (its two NOs: the front page's title, and the chants, which 2.1 goes without).
- **Named:** `b52827f4b51475594da4a7c45e13504e364b840a` (December 27, 15:42 UTC), with what was checked on it, and what was not, in `december-29.md`. 80.0 MB packed against 85.0. It took the place of `cb1075f42`, on which the second 83 walks run, and that one of `8c84d4a1c`.
- **Gated:** 84 of 84 walks on the named commit, and by hand on both apps' exports (`gate-final.md`). **Next:** he walks build 119 on his phone; then the iPhone's build 41, at his typed yes.
- **The website's copy of the last move** is two patches in `docs/plans/v2.1/desktop/last-mends/`: `last-mends.round.patch`, in round 2, and `after.round.patch`, what its checkers found, both in round 2 with the checker's yes. **One waits for the push after it:** `sent-only-if-taken.round.patch`, small, last in the list.
- **This chat can be archived once build 119 is cut** (Edgar, December 27: after this last push, calm, and the chats are archived). Nothing lives on its machine alone: the named commit is on the branch, and a folder of it is made again with `git worktree add --detach <folder> b52827f4b`.
- **A mend after this** is made on top of the named commit, in a folder of its own, never on the branch's line. What is found and is not broken goes into `after.md`.
- **From here the work is on that commit, in a folder of its own,** not on the branch's head: `main` is taken into the branch after it.
- **Written while it waits:** what the two stores' privacy forms should say (`docs/plans/v2.1/store-forms.md`), and the six things only his phone can show (top of `docs/PHONE-WALK.md`).
- **Mended:** two sentences of the privacy page are true again, in the code and not in its words (the rope keeps no record; the limiter keeps a scramble, not the address). For the website: `docs/plans/v2.1/desktop/page-true/page-true.patch`, for round 2.

## Where 2.1 stands

- **The list is in**, on `ccr-07896cf2-bo0afd`. The app: 80.0 MB packed against 85.0 (`fcd5dfcc2`, December 26).
- What waits on him is the table at the top of `december-29.md`.
- **The early website** is another chat's (`docs/plans/v2.1/website-early/`): this list to `0a87325e9`, with `0c92ecea3`, `c10175856` and `6a52929df`. What came after it (`604274494`, `a49301801`, `e8d5fb461`, `58e34f690`, `fcd5dfcc2`, `7f8a547b9`) goes up on December 29.

## What was done

| What | Commits | Try it again with |
|---|---|---|
| **When something does not load.** A window whose code does not come takes only itself, and a line says so. A page is loaded again only when the website answers, never twice, and half-written words are kept | `4a9bd5d31`, `46354f46b`, `4b64a1b58`, `59b094fe2` to `32ff0f8b3` | `scripts/reader-errors-walk.mjs <website>`; in the app, section 85 of `scripts/export-walk.mjs`. Record: `v2.1/reader-errors/README.md` |
| **2.1's news and tour** (note 56): calmer, one top bar on every page, a thin red outline, the word New on the small line. The invitation is a small line (`92da90df1`). The last line under Better tells the two things the privacy page added, as that page promises; "Search finds a saint by any name they are known by." made room and stands in the long note (`7f8a547b9`) | `6fb80288f`, `173f68ba8`, `db7a015f1`, `8f5a853b5`, `3ab7833da`, `fcd5dfcc2` | `scripts/herald-walk.mjs` in the app; `scripts/new-marks-walk.mjs <website>`, that every new thing is marked on a computer too |
| **Nothing is told before its day.** "2.1 is here" waits for January 1 in the 1.9 and 2.0 apps too | `ca9fb41af`, `8b3b2bef1`, `c10175856` | `node scripts/apps-compat.mjs`; `v2.1/apps-routes.md` |
| **Plus given as a gift** opens on Today, and the windows that open by themselves take turns, a minute apart | `62bf6f05f`, `b2ed1b1ab` | `v2.1/gift-email/walk.mjs` |
| **One name for each page** in 21 languages, `/contact`, and the footer's five places (note 5) | `29757f0c0`, `ac18e32f4`, `0c92ecea3` | `scripts/page-names-walk.mjs`; `lib/nav/__tests__/oneName.test.ts` |
| **Google** (note 39): made-up addresses are a true "not found", one heading on the front page | `fe64197d1` | `scripts/search-engine-walk.mjs <website>`, and on purifyapp.net after the push |
| **Space on a computer** begins a prayer and glides on (note 2) | `804d4233c` | `scripts/space-walk.mjs <website>` |
| **The bars, the Save bar, the tiles** (notes 51, 52, 54): what stands on the tab bar goes with it, and what rides on the player stands clear of it | `aa5c92c0b`, `e8d5fb461`, `58e34f690` | Sections 81 and 85 of the app's walk |
| **A rule's end and the rope's end** have the new finish | `8a7bc1a59` | Section 72 |
| **Arabic and Urdu**: names begin at their row's start, a handle keeps its @ | `1ef1088a7`, `604274494`, `a49301801` | `scripts/rtl-walk.mjs out` |

**For the website's walks**, build it and serve it with `scripts/gate/website.mjs`: it reads the public key by itself, sets the clock to January 1, and lets a reader who is nobody onto the account's pages.

**What misleads:**
- A walk on a busy machine finds faults that are not there. One at a time, with nothing else running.
- On a phone, the first tap on any link opens "Purify is better in the app", by design: a walk answers it first.
- `node scripts/page-dates.mjs` without `--check` writes its file. Only on the tree that goes up.
- Anything on the player's level must wear `.over-player`: the app counts the player as 56 points, and it is nearly 60.

## Waits on him

- The Save bar on the profile: before and after on his page.
- "Arrange" with names only, and "Save / Saved" on the prayer pages.
- The app's signing fingerprint from Play Console, and the iPhone's setting, so a link in an email opens the app.
- **Words that are his alone.** The privacy page sends a reader to "Delete account" on /account; the button is on /account/data. About says that the work is kept by "an independent steward, not a company"; the privacy page says a company.

## Known, and left for after 2.1

- **Light behind marks**, which his rules now refuse: the breathing halo of the verified badge, the soft white light on the front page's picture, a few lit words, and the Plus button of the website's top bar. The gift's box is drawn again without it, at his yes, and built on December 30.
- Saints and Chants wear the older back bar (`components/nav/NativeBackBar.tsx`), which never names its page once scrolled.
- The app counts the player as 56 points where it is nearly 60. The line that says what happened, the Save bar and the journal's Write are mended (`.over-player`). The readings' own bar ("1 of 4") still touches the player's edge while something plays: some forty places are measured from it, so the count itself is put right, after 2.1.
- Month names in Georgian and Nepali are English in Chrome. The contact form's labels are English in Arabic and Urdu. In Russian the footer's heading and its first link are the same word. A Bible chapter in Arabic is three points wider than the phone, unseen.
- On the account page, signed out, "Already have one? Sign in" is 20 points high on a tablet; a finger needs 44. On a phone it has them.
- A list's pinned row could move with the top bar when it steps aside: an idea, not drawn.
- **Four kept patches name `NewPill`**, which is gone; the word is on the small line now: `v2.1/chant-shelves/held.patch`, and `held-layers`, `held-rows` and `held-forms` in `v2.1/suggestions/round-10/`. The tour's old look is in git at `23075ad7`.
- Not looked at in Safari: there is none here. The gate's looks are Chrome's.
