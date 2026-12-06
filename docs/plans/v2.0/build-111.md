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
- The tap walk, the tour on the export and the unit suite: running as the build is cut; it is sent only once they pass.

## The build

PENDING
