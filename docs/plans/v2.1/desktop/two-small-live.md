# The two small fixes, live

**Live since December 27, 2026, 06:19 UTC:** `711110531` on `main`, tree `983016c996fe385717caf68017daac5628aba6c9`, the tree their checker said yes to at 06:09 UTC. Ven's word, typed in the Overseer's chat at 05:14 UTC: "yes put both live and keep going".

**The way back:** `node scripts/release.mjs back`, or the commit before it, `46d83cb2c` (round 1).

## What it holds

- A reader who chose no name goes by their handle, wherever a name is shown (`names/`).
- A saint's events in our History stand under "In Orthodox History", and two Theodoras are told apart (`docs/plans/saints/saint-in-history.patch`).
- Three pages of History carry the day they changed, for the search engines.

No SQL is in it.

## What was seen after the push

| Asked | Found |
|---|---|
| The version on the page | The pushed commit, at 06:19:00 UTC, seven and a half minutes after the push |
| `live-look.mjs` | 20 addresses answer, a page that is not there says so, 23 screens on a phone, a tablet and a computer, nothing thrown |
| By eye | The Community, a post with its replies open, a profile, St. Photius, St. Theodora the Empress, the Triumph of Orthodoxy: right on 390 and on 1440 wide. Names that were chosen stand as they were |
| What the two apps ask (`apps-answers.mjs`) | 57 answers, not one changed |
| `release.mjs live`, `probe-live.mjs`, `search-engine-walk.mjs` | All pass |

## Not seen

An account signed in, a real phone, Safari, an installed app, a notification as it arrives on a device. The checker walked the same tree as made-up readers, signed in and out, and built the apps' export of it.

## What follows

`names/after.patch`, for round 2: the small points of the checker's word (`names/check.md`). `names/names.sql` goes to Ven by itself, when its own check is through.
