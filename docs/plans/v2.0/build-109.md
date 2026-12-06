# Test build 109

His word, 2026-12-06, asked what came next: "Website now, 109 now". The website took the branch first (`fa3f10ec..1487e7a7` on main; the push guard and apps-compat passed; no migration, and the Supabase check reads success), and served it by 10:45 UTC. Build 109 is cut from the branch after it, with what is fixed of his notes on build 108 (`build-108.md`).

## What is in it, beyond build 108

1. **Note 1, the reader's own theme kept** (`6b8ac4ad`): 2026 Christmas is worn only once chosen in Reading mode; a new reader starts on the default colours. The season still marks the page and grants the keepsake.
2. **Note 2, the foot's fade lower** (`6b8ac4ad`): solid over the garland's holly (170px at 390), gone just above the leaves' tips (220px).
3. **Note 5, the tour** (`dac8f855`, `71a1a0b4`, `da036fde`, `7e1efe18`, `f7dcdfc9`): it carries its own page switch through the night, so no white blink and no tab bar over Skip, Back and Next; the light comes up once the new page has gone still; the quiet over the page is dark on every screen.
4. **Note 4, the bell's stop** (`7b040128`): it goes to Today, so a tour taken from What's new no longer passes it over ("1 of 4").
5. **Note 6, the bell's first open after signing in** (`5ec4bb56`): the reader's own rows, in place, with no "Nothing yet" and no jump.
6. **Note 7, the typing area** (`1487e7a7`): no box at all, his choice; a post's words show only the caret.
7. **Note 8, making a post** (`56aae7be`, `eb5b771a`): it rises from the foot whole and goes back down as it closes, and holds still as the keyboard comes and goes.
8. **The Fathers' summaries** (`f680afe8`): "A quick summary of his words" over each, in 21 languages.

## What waits, named

- **Notes 3 and 4, the tour's nine stops**, the 2026 Christmas stop among them (how an updating reader learns the theme was added): his answer was "Yes, all 9", in the build after this one, and build 109 now with what is fixed. This is the one exception to the gate's part 5 (every note of the last build has a test that fails on its code): notes 1, 2, 5, 6, 7 and 8 have theirs, and note 4's bell stop has `tour20.test.ts`.
- **The 35 Patriarchs on the plain plate** (gate part 3), as in build 108 at his word "Send it now": no public-domain picture of them has passed, and the oca.org hunt waits on his word.

## The checks, on the head it is cut from

- `npm run typecheck`: no errors, and eslint on the changed files: no problems (the push guard, on each push and on the push to main). `npm run test:unit` on `34f1b45a` (the code of `1487e7a7` and this record): 1,408 files passed and 2 skipped, 16,972 tests passed and 13 skipped.
- **Each fixed note has a test that fails on build 108's code** (gate part 5): build 109's eleven new and changed test files, run against `cb76cbc2`, all fail there, 39 tests in all: `christmas.test.ts` (5, notes 1 and 2), `tour20.test.ts` (1, the bell's stop), `tourSwitch.test.ts` (9), `tourCalm.test.ts` (5), `tourLook.test.ts` (2), `routeMotion.test.ts` (3) and `themeDissolve.test.ts` (1, note 5), `inboxOwner.test.ts` (3) and `inboxSheetGroups.test.ts` (2, note 6), `compose.test.ts` (7, notes 7 and 8), `sourceLine.test.ts` (1, the Fathers' line).
- The export cut the store workflow's way (`scripts/gate/export.mjs`, Android, from `1487e7a7`): 84.9 MB packed against the 85.0 MB ceiling, 7,692 files.
- **The tap walk** (`scripts/tap-walk.mjs`, as a new reader with no Plus in the Android shell, the app's motion on, reading the main web as it now is) on the five screens the build changes: Today, John 1, Community, Reading mode and What's new. 129 controls tapped, none failed; 21 sheets and dialogs opened, each held to checkMock's rules, none failed. Community has 183 controls; the first 30 were walked.
  - **Left for the eye, and looked at:** the same four verse numbers as in build 108, in the miniature of a reading page in the Plus window: a picture of a page, not words to read.
- **What the walk cannot reach, measured on the same export:** the walk is signed out, and making a post and the bell's first open after signing in need a reader signed in. Each was run with a session written as the shell keeps it, at a phone's size, slowed four times. Making a post: the field tapped by a finger has no ring, no edge and no shadow, only the caret; with the keyboard up the page folds as the words begin, and with it down the fold holds and the field stays where it stood (221px); the close takes 50 frames, the worst 17ms, none dropped, no long task. The bell: the first open after signing in reads the inbox as that reader's and shows their own rows in place, with no "Nothing from other readers yet".
- The website after the push: the new code serves (the season's look no longer worn by itself in the page's first script, the keepsake still granted), the tour's night and the caret-only field in its stylesheet, and "A quick summary of his words" in John 1's scripts.

## The build

GitHub Actions run 47641699757 (run 109), on `34f1b45a`, published to the android-release on 2026-12-06 at 11:12 UTC. The APK was read before it was sent: whole (unzip finds no errors), net.purifyapp.purify version 2.0, build 109, 7,693 files in its export; the page's first script without the season's own wearing and with the keepsake; the tour's night between pages and its switch in its scripts and stylesheet; the caret-only field and the post's slide down; "A quick summary of his words" in its scripts; and the garland picture.
