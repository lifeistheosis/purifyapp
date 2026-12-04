# Gate 2.0-1: the pre-build gate for 2.0's first test build

## His word: the build before the gate (2026-12-04, about 21:24 UTC)

Told that the full check at phone size takes roughly 15 hours of machine time, with "shorter" offered, he wrote: "send the apk". So test build 102 reaches him **before the gate has passed**, by his word, against the standing rule ("No test build reaches him until it passes the pre-build gate", CLAUDE.md). The gate keeps running on the same code; whatever it finds is mended in the next test build, and named to him.

## What was checked before the build

- The head's app code is `7ac6d3c3` (the note, the headline in 21 languages, the six version numbers at 2.0); the commits after it are records only.
- `npm run typecheck` (the push guard, on `7ac6d3c3`), `npm run test:unit` (1,366 files passed, 2 skipped; 16,405 tests passed, 13 skipped), `npm run lint` (0 errors, 1 warning).
- The gate's export: `node scripts/gate/export.mjs` from `e60281de6`, exit 0: the store workflow's switches, the main web's public anon key (not printed, not saved), the release-day switches as the tree holds them (CAMPAIGNS_OPENING "testers", PICTURES_IN_STORE_BUILDS false, CAMPAIGN_NOTICES true, JULY_GROUPS_GO true, CARE_NOTE_SEND true). The store's own NEXT_PUBLIC_EIKON_BOX_ENABLED cannot be read here: the gate's export runs with it unset, the build with the store's secret.

## The build

GitHub Actions, "Android build", run 47428357602 (number 102), on `ccr-07896cf2-bo0afd` at `14cff528`, local-first, the main web, published to the release `android-release`.

## The gate (running)

`docs/handoffs/gate-20-walks/chain20.sh` on the export's 132 screens in eight chunks, at 390 by 844, a new reader, online: the four tools' self-tests; the export's own walk with no network; part 3 (`scripts/gate/gate-tests.txt`); part 5 (`notes-old20.sh`, each mended 2.0 fault's test on the 1.9 store build's `6700c2e65` and on the head); part 1, the tap walk in English; part 2, checkMock on five palettes in English and Arabic, the motion walk on, the light looks, the motion walk reduced, the loaded walks; part 1 again in Arabic. The tablet and computer sizes are not walked for a phone build. The results are written here as they land.

## Results so far

- **The four tools' self-tests: pass** (tap walk, guardrail walk, motion walk, checkMock), 21:22 to 21:24 UTC.
- **Part 3: pass.** `scripts/gate/gate-tests.txt`: 63 files, 959 tests passed.
- **Part 5: pass.** Every fault mended for 2.0 (SCOPE section B) has a test that fails on the 1.9 store build's `6700c2e65` and passes on the head (`notes-old20.txt`): B1, B4, B5, B7, B8, B9, B10 and B13 fail there on their assertions; B2, B3 (`tabLit`), B11 and B12 fail there to load, what they prove having not existed. B6 has no test (four switches no walk could reproduce; the motion walk meets them). All 16 runs pass on the head.
- **The export's own walk:** its first run could not start its browser (the project's Playwright names a browser this machine does not have; `export-walk.mjs` takes the session's in `PW_CHROMIUM`). Run again at 21:27 UTC with it. The chain was restarted then, with every walk's output kept outside the repository until the walk has run to its end.

## Test build 102, handed over (2026-12-04, about 21:38 UTC)

His word again at about 21:27 UTC: "send the apk and just do the checks while I'm using it". Run 47428357602 (number 102) passed at 21:35 UTC on `14cff528`; `app-release.apk` (92.9 MB), `app-release.aab` and `app-debug.apk` are on the release `android-release`, and the link answers. No native dependency, plugin or keep rule has changed since the 1.9 store build (`git diff 6700c2e65..HEAD`: build.gradle's versionName alone), so R8 shrinks it as it shrank 1.9. Named to him before he walks it: the gate has not finished (his choice), and Keep Plus (SCOPE A5) is in the build still waiting for his yes.
