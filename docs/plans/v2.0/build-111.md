# Test build 111

His word, 2026-12-06, once the new chant, its note line and the update pop-up's fix were on the website: "send me the latest build". Build 111 is cut from the branch with them. He gave no notes on build 110.

## What is in it, beyond build 110

1. **The Terrifying Judgement** (`0a738cbd`, his word the same day: "add the terrifying judgement in the new update and include it in the patch notes"): a Serbian spiritual song of the Last Judgment, its 32 lines heard from the recording (Whisper large-v3, run here, nothing sent anywhere), each word timed, with a Latin-letter line and Purify's English; on the Chants shelf and marked new. Six places are uncertain (lines 6, 9, 10 and 11, 17, 26 and 28), named in `docs/chants/lyrics-check.md`; they wait on the recording's source or a Serbian speaker.
2. **The tour's chant stop names both chants** ("Two new chants", in 21 languages), with his answer "Both".
3. **The update pop-up names what the stores serve** (`7f8c8a0a`): it named the website's own version, so a reader on an older build was told "2.0" and sent to a store that serves 1.9. The website now answers each store's own version from `data/release/live-apps.json`, and this build shows its own store's (`lib/appUpdate/check.ts`); an app before 2.0 reads one name, the older of the two.
4. The 2.0 note's line for the chant, and its place in the patch notes (the apps carry `data/changelog/entries.json`).

## Still open, named

- **The typing area** (build 108 note 7), as in builds 109 and 110: asked 2026-12-06, no answer yet.
- **The 35 Patriarchs on the plain plate** (gate part 3), as in builds 108 to 110 at his word "Send it now".
- **The chant's six uncertain words**, above.

## The checks, on the head it is cut from

- The push guard on `0a738cbd` (typecheck, eslint on the changed files, the unit tests that import them, and the apps' guard on main): every check passed. `f051c595` and this record are docs alone, which the guard does not check, though `drop.json` is read by the Admin's Drop tab: the typecheck and the whole unit suite below are run on the head.
- **The build's tests fail on build 110's code** (gate part 5; he gave no notes on build 110, so these are this build's own changes): `servedRelease.test.ts` and `tour20.test.ts`, run against `205434ea`, fail 8 of their 40 (the six on the pop-up's name, the chant stop's title, and its words naming both chants).
- The export cut the store workflow's way (`scripts/gate/export.mjs`, Android, from `f051c595`): 84.9 MB packed against the 85.0 MB ceiling, 7,694 files, two more than build 110 (the chant's page and its timing); its cover, "Two new chants" and the chant's first line in its scripts, and the app reading its own store's name (`androidVersionName`).
- **The tap walk** (`scripts/tap-walk.mjs`, as a new reader with no Plus in the Android shell, the app's motion on, reading the main web) on the three screens the build changes: Chants, the new chant's page and What's new. 62 controls tapped, none failed; 4 sheets and dialogs opened, each held to checkMock's rules, none failed.
  - **Left for the eye, and looked at:** the chant's "Српски" tab, "its check moved and little else changed". It is the tab chosen as the page opens, so a tap on it keeps the words as they are; Agni Parthene's "Ελληνικά" does the same (both looked at on the export, `walk111/look/radio.mjs` in the session's scratch).
- **The tour on the export** (`tour9.mjs`, at a phone's size, slowed four times, taken from What's new): all nine found in order, each on its own page, 0.5 to 1.1 s from Next to the stop standing still; the eighth is "Two new chants" on Chants, its line "Agni Parthene in Greek, The Terrifying Judgement in Serbian, every word timed." The script's measure reads the fourth (Listen) as out of view because the story stands at the top of the screen there, as in build 110: the still shows the Listen button lit above the tab bar. The stop lights Agni Parthene's row alone; The Terrifying Judgement stands lower in the list, which runs A to Z.
- `npm run typecheck` on `5c87671e` (the code of `39cdaf15`): no errors. `npm run test:unit` on the same head: 1,409 files passed and 1 skipped, 16,982 tests passed and 10 skipped. Sent once the walk, the tour and the suite had passed.

## The build

GitHub Actions run 47685746884 (run 111), on `39cdaf15` (the code of `f051c595` and this record begun), published to the android-release on 2026-12-06 at 18:39 UTC. The APK was read before it was sent: whole (unzip finds no errors), net.purifyapp.purify version 2.0, build 111, 7,695 files in its export; the chant's page, its timing and its cover, "Two new chants", the chant's first line, and the app reading its own store's name (`androidVersionName`). The recording streams, as the live list on the main web names it (`terrifying-judgement/sr`, checked 2026-12-06), from audio.purifyapp.net, which answers the app's origin.

## iOS build 40, for the App Store (2026-12-07)

His word, 2026-12-07 about 01:15 UTC: "push out the lartest ios build". Cut from build 111's own code, `39cdaf15`, the head the pre-build gate passed, so both stores carry the same 2.0: the branch's head had moved on to website-only work (the front page, the admin, the drop's texts, History's board) and its export stood 0.3 MB over the 85.0 MB ceiling. A workflow starts from a branch, so the session's own branch `ccr-43ac8b9f-o1w72h` was pointed at `39cdaf15`, with no commit of its own.

GitHub Actions "iOS build (signed)" run 47728249549 (run 40), local-first, upload on: archived, signed, entitlements checked before and after export, uploaded to App Store Connect (Delivery UUID f3d4694c-8764-435d-b550-788276ef849b) and published to the ios-release release, in 23 minutes. The IPA read after: net.purifyapp.purify 2.0 (40), 112 MB. Apple's one warning: built with the iOS 26.5 SDK, and from April 2027 the iOS 27 SDK is required.

His steps: pick build 40 on the 2.0 version page once Apple has processed it, its What's New from Admin, Releases, step 2, and submit for review. `iosBuildNumber` in `lib/appUpdate/release.ts` stays where it is until the App Store serves 40.
