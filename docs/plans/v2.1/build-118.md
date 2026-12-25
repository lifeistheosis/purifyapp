# Test build 118: 2.1, smooth

His word on build 116, 2026-12-24: "so the app feels clunky in regards to things loading in and pages opening up. a
reoptimization is needed to smooth out the app". This is the build that answers it: 117's code (`build-117.md`, not sent)
with the two faults its gate found mended. What was done and the figures: `smooth.md`.

## What it is

**2.1, build 118**, Android. GitHub Actions "Android build" run 51719815430 (run 118), local-first, the main web, publish on,
from branch `build/118` at `16071a6ed`. Published to the android-release download at 03:58 UTC on 2026-12-25. The store build
numbers in `lib/appUpdate/release.ts` stay 0: no installed app is prompted to fetch it.

Over 117: every fade of a page switch says both of its ends, so no page is missing from a frame and the player at the foot
never goes see-through. For the website alone: Saints and a saint's page are drawn once when opened by address, and no card
stays dimmed behind the app's sheet.

## Read before he was told

The APK is whole (unzip finds no errors): net.purifyapp.purify, **version 2.1, build 118** (versionCode 118), 91.8 MB. In its
files: the fades with both ends, the two that stand in for the browser's own, and the one rule that a page arrives whole.

On an export of the same code, here: sections 18 and 83 of the app's walk, every check; sixty taps from Discover to Prayers and
from the Bible to Discover with a chant playing, none blank (117: ten); the tabs with an ambience sound, twenty of twenty;
with a chant, nineteen, the one being the reader's player turning into the bar a frame late as John 10 is left (0.3 to 0.5 of
its change, as on 117).

## The gate

Gate 2.1-7, GitHub Actions run 51719833623, on the same commit, whole and read line by line on 2026-12-25 at 05:16 UTC. **Passed**:
5,873 taps in English and Arabic, none failed; all 18,361 tests; every screen measured clean on the dark palettes and on Light;
the tabs with a chant playing, twenty of twenty (117: sixteen). What is left is known, line for line, or passes here each time:
`docs/handoffs/gate-2.1-5-walks/FINDINGS.md`.

The website, built from the same code and walked: eight pages opened by address on a phone and a computer without an error;
Discover, the calendar, the shop and the invitation; the whole list of saints, with Back to the last.

## His steps

Uninstall the Purify on the phone first, then install `app-release.apk` from the android-release download. What was kept on
the phone alone, without an account, goes with the old one.

## Next

At his "put it live": 2.1 whole on the website, its note dated that day, then the repository private.
