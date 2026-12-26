# Test build 112

His word, 2026-12-17: "also can you make the new v2.1 apk?". Offered the full pre-build gate first (about ten hours
of walks) or the build after the quick checks, he chose a third way: "run the apk then do the checks, and put the fix
on website before you do the checks". So build 112, the first test build of 2.1, reaches him **before the pre-build
gate has run**, by his word, against the standing rule ("No test build reaches him until it passes the pre-build
gate", CLAUDE.md), as builds 102 and 103 did. Gate 2.1-1 runs after it (`docs/handoffs/gate-2.1-1-walks/`); what it
finds is mended in the next test build and named to him.

## What it says it is

**2.0, build 112.** The 2.1 name waits on the update minimum (`lib/release/updateMinimum.ts`, counted on the head
2026-12-17): saints 21 of 10 (met), chants 0 of 2, history stories 0 of 2, prayers 0 of 2. The six version
identifiers stay at 2.0 until they are met, and `lib/release/__tests__/updateMinimum.test.ts` refuses the bump
before. The two pre-Lent chants wait on his recordings (`docs/plans/v2.1/chants-pre-lent/`).

## What is in it, beyond build 111

Everything on the branch since `39cdaf15` (build 111 and the 2.0 store builds), as `docs/plans/v2.1/SCOPE.md` lists
it, with the fifty he chose (`docs/plans/suggestions/2026-12-14-fifty.md`, "Built for 2.1" and "do recommended"),
and, the same day, his note on the computer's month:

- **The computer's month, each day as wide as its column** (`0290e430f`; his word: "your calendar version is
  unoptimized? why is it so bad"). A day was square with an 84px floor, and a square's floor is its width too, so in
  the 77px columns of a 1032-wide screen every tile was 84px wide: it spilled 7px into the next, the lines doubled and
  the grid stood off the weekday heads. Held by `lib/ui/__tests__/calendarCellFits.test.ts` and walk section 79,
  which failed on the old export (84px tiles under 77px heads) and passes on this one. On the website alone first
  (`44afb16b4`, his word above; live at 12:23 UTC), merged back into the branch (`84b1fbc15`).

## Checked before it was cut

- The push guard on the head (`51d9ddeaa`): typecheck, eslint on the changed files, the unit tests that import them:
  every check passed.
- The export cut the store workflow's way (`scripts/gate/export.mjs`, Android, from `875d96cb8`, whose code is the
  head's): 76.5 MB packed against the 85.0 MB ceiling, 213.5 MB on disk in 7,756 files.
- Walk section 79 on that export: 8 checks, every one passed.
- The export's whole walk had run 177 checks, none failed, when it was stopped at his word to put the build first. It
  runs again from the start in Gate 2.1-1.

## The build

GitHub Actions "Android build" run 50050225793 (run 112), local-first, the main web, publish on, from
`ccr-07896cf2-bo0afd` at `51d9ddeaa`, published to the android-release on 2026-12-17 at 12:21 UTC. The APK was
read before he was told: whole (unzip finds no errors), net.purifyapp.purify version 2.0, build 112, 88.2 MB (build
111's was 99.5 MB), 7,757 files in its export; the calendar fix in its stylesheet (`md:aspect-auto`), the fifty's 37
("Writings are translated in the order readers ask.") and 44 (the keep line above Join Plus) in its scripts.

## His steps

Uninstall the Play Store app first (Play signs its build with its own key, so the download will not install over
it), then install `app-release.apk` from the android-release download, and start it as a new reader.

## Still open, named

- **Gate 2.1-1**, running after the build. Its walks run with no network: the container's proxy adds the owner's
  read-only key to every request to purifyapp.net, so a walk reading the main web would not be a new reader's phone.
  The screens that read the main web (Community, campaigns, the live lists) are walked as the app shows them offline.
- **Part 6, the fresh-eyes Fable run**, waits for his yes, as before.
- **The fifty's drawings** waiting on his yes: 13 (Today's lead without the box) and 39 (the month's names out of the
  cells; at 13px, 18 of December's 31 names are cut at a laptop's width).
- **The 2.1 minimum**, above.
