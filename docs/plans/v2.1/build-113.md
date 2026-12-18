# Test build 113

His word, 2026-12-18: "send me the new v2.1 version. (it should not show v2.0 as the latest version on the v2.1
version (I.e patch notes, etc)". Asked two things first, he answered "Yes, name it 2.1" (the update minimum then
holds the store release, not the name) and "Build now, checks after". So build 113, like build 112, reaches him
**before the pre-build gate has run**, by his word, against the standing rule ("No test build reaches him until it
passes the pre-build gate", CLAUDE.md). The gate runs after it, and what it finds is mended in the next build and
named to him.

## What it says it is

**2.1, build 113.** The six version identifiers at 2.1 (`node scripts/release.mjs bump 2.1`); the store build
numbers in `lib/appUpdate/release.ts` stay 0, so no installed app is prompted to fetch it.

What a reader sees of the release (commit `6db6f39e3`):

- **What's New**: the 2.1 note first, "Your Church, and the readings for every day", its lines and its long form
  (`docs/plans/v2.1/patch-note-2.1.json`, `patch-long-2.1.json`, written into `data/changelog/entries.json` and
  `patches.json` by `release.mjs note`). A draft for his read: the words are his to change before the stores.
- **The headline**: "Purify 2.1", "Your Church, and the readings for every day.", and its line, in all 21 languages
  (`whatsnew.highlights.*`).
- **The bell**: the pinned update says Purify 2.1. The apps show no weekly board message since 2.0 (his word,
  2026-12-05: "Throw away the weekly notes"). The file still takes a 2.1 message ("2.1 is here",
  `data/changelog/board.json`), because the release check holds it to the note's date, and the website's packs give
  it to the store builds before 2.0, which still show it.
- **No 2.0 picture**: each release shows its own picture or none (`RELEASE_BANNERS`, `lib/whatsNew/banner.ts`). 2.1
  has none until he chooses one, so the pinned update stands as its row, with the cross, as before 2.0.
- **No 2.0 tour**: 2.0's tour shows only in a 2.0 build. 2.1 has no tour.

## The update minimum

Counted on the head: saints 21 of 10 (met), chants 0 of 2, history stories 0 of 2, prayers 0 of 2. By his word
the name may come first; the stores take 2.1 only once the minimum is met
(`lib/release/__tests__/updateMinimum.test.ts` refuses a store release short of it, the update prompt raised past
the last store build). The two pre-Lent chants wait on his recordings (`docs/plans/v2.1/chants-pre-lent/`).

## Not for main before the drop

On the website, commit `6db6f39e3` would put 2.1's note at the head of What's New, and its board message would reach
the 1.9 apps through the website's packs (`lib/packs/server.ts` serves the newer of the table's and the file's). The
website runs 2.0 in silence. Work for the website goes on being taken to main by cherry-pick without this commit, as
on 2026-12-18 ("Put it live").

## Checked before it was cut

- Typecheck clean; eslint clean on the changed folders.
- The whole unit suite: 17,690 passed, 1 failed, and that one is not this build's:
  `lib/admin/__tests__/floatingSolid.test.ts` on `components/admin/eikonBox/BoxShelf.tsx:263` (a layer on glass in
  the admin's EIKON Box drawing, `57d96d454`, another chat's; the admin is not in the apps).
- The push guard on the head: typecheck, eslint on the changed files, the unit tests that import them: every check
  passed.

## The build

GitHub Actions "Android build" run 50236710134 (run 113), local-first, the main web, publish on, from
`ccr-07896cf2-bo0afd` at `6db6f39e3`.
Finished at 06:12 UTC on 2026-12-18 and published to the android-release.

The APK was read before he was told: whole (unzip finds no errors), net.purifyapp.purify **version 2.1, build 113**,
88.2 MB (build 112's was 88.2 MB), 7,757 files in its export. In it: What's New leads with the 2.1 note, above 2.0's;
the headline's eyebrow is "Purify 2.1" in its catalogs and "Purify 2.0" in none; What's New names no 2.0 picture and
offers no tour; the Church chooser and its words are in its scripts.

## His steps

Uninstall the Play Store app first (Play signs its build with its own key, so the download will not install over
it), then install `app-release.apk` from the android-release download, and start it as a new reader.

## Still open, named

- **The gate**, after the build, by his word: the walks of Gate 2.1-1 run again on this export.
- **2.1's picture**: the church in the mist, at his yes the same day ("Use the mist church"), built after this build
  (`docs/plans/v2.1/banner-2.1/`); the next test build carries it.
- **The note's words**: a draft for his read before the stores.
- **The update minimum**: chants, history stories and prayers, 2 each, before the stores take 2.1.
