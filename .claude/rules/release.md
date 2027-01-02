---
paths:
  - "lib/whatsNew/**"
  - "lib/release/**"
  - "lib/appUpdate/**"
  - "lib/drop/**"
  - "data/changelog/**"
  - "data/release/**"
  - "data/library/new.json"
  - "docs/plans/v*/RELEASE.md"
  - "docs/RELEASE.md"
  - "docs/DROP.md"
  - "docs/HERALD.md"
  - "scripts/{release,release-pictures,drop,herald,new-in-release,native-build}.mjs"
  - "android/app/**"
  - "ios/App/**"
  - ".github/workflows/**"
---

# Releases

Three pages carry the work, each with its own command: `docs/RELEASE.md` (the steps, `scripts/release.mjs`), `docs/HERALD.md` (telling readers what is new, `scripts/herald.mjs`) and `docs/DROP.md` (every word that goes out, `scripts/drop.mjs`).

- **The website and the apps move apart.** The website takes each version as it is finished, once he has tried it on his phone as a test build that passed the gate, at his "put it live", and stays silent about it until its day. The apps get versions in batches, each announced. 2.1 goes to the stores once every one of his notes of December 29 is in it; 2.2, 2.3 and 2.4 reach the apps together as 2.5. A version is dated by the day the website took it, and never said to be in the apps before a store serves it.
- **A release ships finished.** A fault found before the drop, and whatever he asked for in his notes on the build, goes into the release. Neither waits for a point release: only a planned feature may move to a later version. If the gate has not passed, the day moves, never the gate. The day is written into the website and into each build, so moving it means `node scripts/herald.mjs day <new day>`, a push at his yes before the old day begins, and a new store build.
- **A minimum for every update**, new since the last store build: 10 saints (20 is the aim), 2 chants, 2 history stories, 2 prayers. Each is made as its kind always is (`.claude/rules/content.md`). An update short of it waits: `updateMinimum.test.ts` refuses the store release. A test build may go before it is met. The counter is for him alone, never for readers.
- **No test build reaches him until it passes the pre-build gate**, below, unless he asks for it first, as he did on December 27, January 1 and January 2. Then its types, tests and export pass, the file is read whole and every screen looked at, he is told that the check still runs, and the gate walks that same commit. Name to him any part that could not be run. A build for a store passes the gate first, always.
- A test build is cut as the release would be, with every switch in its release position, and he opens it as a new reader would: the old build removed, Testers mode off. Name anything that cannot match.
- Every test build is published on the android-release page. Read its date there and tell him the build number he should see.
- When a store serves a new build, add it to `data/release/live-apps.json` with its content baseline: the check on each website push reads that file.
- iPhone builds start only when he says the version is finished.
- There is no test website. Test builds talk to the live one. The code for one is ready and holds its own safety rules (`lib/testWeb/rules.ts`, `docs/1.9-build/notes/test-web.md`), should he want it.
- **The Herald system** is his name for everything that tells readers what is new: the red outline, the red number, the tour, the notes. What a reader has seen is told once: not again on another device, after a refresh or after a reinstall. New is only what the last store build did not have, found by the script and never written by hand. Everything opens on the version's one day.
- A note says only what a reader can use today. Nothing behind a switch, a missing key or an unrun migration.
- **The public key for an export, always.** An app export needs the website's public Supabase address and anon key. Read them from purifyapp.net's own scripts into that one command, check the role is anon, and never print, save or commit it. Never a service key.
- The update prompt (`androidVersionCode`, `iosBuildNumber`) rises only after that store serves the build. Early sends readers to a build that does not exist.

## The pre-build gate

All five, on the export the build is cut from. One that fails stops the build. How each is run: `docs/1.9-build/notes/build-93.md`.

1. **Taps.** Walk every screen at phone size as a new reader, with real touch, and tap every control. Fail on a tap that changes nothing, a mark with no change behind it, a page that jumps under the finger, a Back that does not return to where the reader was, and anything that opens out of sight.
2. **Looks.** Every screen passes every `checkMock` rule, and shows no empty picture, no dashed placeholder box and no keyboard hint on a phone.
3. **Pictures.** No saint and no work stands without one, unless it is on the named list of permissions awaited.
4. **Words.** No line names a page or a feature that is gone, or promises what is not true, what is free and what is Plus above all.
5. **His notes.** Each note from the last build has its own test that fails on the old code.

A release candidate also passes, on that one export: the looks at 390, 800 and 1032 wide for a new reader and a member; every page the walk does not reach; the light looks; offline; every state of anything new; the website build last.
