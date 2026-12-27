# A reader without a name goes by their handle

One rule, in one place (`lib/profile/readerName.ts`): the name a reader chose; without one, their handle as it is today ("reader4821", or the one they picked); "Reader" only where there is no handle. Their own pages say the same as everyone else sees. What stands in a missing name's place is one function, `shownName`: another word there is one line to change.

| File | What it is |
|---|---|
| `names.patch` | The code. It lies on the tree of round 1 and the mend (`f1b47061293ce29369e2e637237790f0651265d3`), which is `main` at `46d83cb2c`: `git apply --index names.patch` |
| `after.patch` | For round 2, over `names.patch`: the small things of its check, listed below |
| `for-the-apps.patch` | The same rule on the branch as it is, without round 1, for the build of 2.1. It is on the branch only once the checker has said yes |
| `for-the-apps-after.patch` | Over `for-the-apps.patch`, on the branch as it stands: what a device kept from an older version follows the rule before the network answers, and a supporter's mark stays beside a name set smaller |
| `for-the-apps-after-2.patch` | Over that one: a long name stays whole with a phone's larger letters too |
| `after-2.patch` | The same three mends for the website, at the end of round 2 |
| `names.sql` | The same rule for what is kept in the database, and sixty letters for a name. It is **not** a migration: it waits for Edgar's own yes. It goes after the code |
| `look.sql` | Reads only: how many rows `names.sql` would touch. The counts are written in no file |

## What the code does

- No copy keeps a handle, since a handle can change. Beside a post, a reply, a review, a campaign, a comment, a circle, a block, a mute or a notice stands the chosen name or "Reader", and the server makes that the handle of the day as it answers. So the apps are told it too.
- A name kept earlier is held to the same rule as it is read (`lib/profile/readerNameServer.ts`). Most are settled by looking at them. For the rest the account is asked, once for each reader and at most every ten minutes in one server.
- The handles of a list are found with one read, and none for posts and replies, which carry theirs.
- Each thing once: where the name is the handle, the small `@` line under it goes (the profile's card, the readers in common, the share picture, the page's title, the moderators' rows).
- A name a reader chose stands, whatever it is.
- A review in the shop keeps the name its writer typed, or none, whichever app sends it.
- A post its writer deleted names nobody, for a mute as for a block.
- A public code for an ambassador without a name is a neutral word.
- The apps' answers keep every field and its kind. Only the value of a name changes.

## Where "Reader" can still stand

- A notice whose reader has taken another handle since: it keeps no id.
- A reader's own screen on a new device, for the moment before it has asked for their handle.

## Checked

- Types: 0. Lint: 0 errors, and one warning that was there before. The whole unit suite: 18,935 passed, 10 skipped, none failed. No test that was there before was changed; `readerName.test.ts` and `reviewerName.test.ts` in `lib/profile/__tests__/` are new.
- The website's build finishes. `scripts/apps-compat.mjs` passes for 1.9 and 2.0.
- A walk with made-up readers on a database of its own, with all 132 migrations: every answer and page read signed out and as another reader, before the SQL and after it, and once after a handle had changed. The SQL was run twice there: the second time changed nothing, and no other column of a changed row moved. It ran on the development server, not on the built website.
- The feed and a profile looked at on a phone's width.

## Not checked

- The apps' own builds, and a phone.
- A profile's share picture, and "Follows you" as it arrives under a name with no `@` line, by eye.
- The words of a push and of the weekly digest, on the walk: they are held by the unit tests alone.
- How many rows it is on the live database: nobody has looked.

## After its check: `after.patch`

- The shop's reviews follow the same rule. One without a chosen name reads "Anonymous" and never a handle: what someone bought is not tied to who they are in Community. The team's own additions stay as they are. No writer's id is sent.
- An account that does not answer is waited for two seconds, then taken as one that refused. A late answer is kept for the next list.
- The two review forms say what others will read.
- The form of a new campaign says the handle as soon as a new device knows it.
- On Profile, a word too long to stand beside Edit is set smaller, and under 18px on a line of its own under the picture (`components/profile/nameFits.ts`). What has room today is not touched. The longest handle there can be, 24 letters, stands whole at 320, 360 and 390. No name is smaller than 12px, so one word of 24 capital W may still break at 320.
- The staff's campaign list says a handle once, and the moderators read a reader without a name by their handle.
- A test names every file that reads kept names, so that a new one is not forgotten.

Checked, on round 2 as it stood with this over it: the whole unit suite 19,245 passed, 10 skipped, none failed; lint 0 for the files it changes. On what round 1 and `names.patch` make, it lies clean and the website builds. It lies clean at the end of both rounds. The walk passes, 90 checks, on the branch with `for-the-apps.patch`, now with the shop's reviews in it, and Profile and the campaign's form on screen. Not checked: the review forms on screen (they show only to a buyer), and a phone.

## The clean-up, after its check: `names.sql`, `look.sql`

A name with a capital in it was typed by its reader, and stands. A review in the shop follows the same question as the rest, also where its writer chose a name later or changed their address. `look.sql` counts two things more: handles, and ambassadors' codes, that begin as an address does; `names.sql` changes neither. The sixty letters are asked for first, so that nobody saving their profile waits on the file; if the table is busy it gives up after two seconds and nothing has changed. Proved twice in a row on a database of its own.

## The apps of 2.1: `for-the-apps.patch`

The same change with `after.patch` in it, made to fit the branch before round 1. Three files differ: the profile's card, the sign-up form (its sixty letters stand in it, since the file they come from is round 1's) and Profile's own page (`ProfileTabClient.tsx`, which round 1 replaces).

**The rounds.** They stand on `8b3a9dcd` and are not touched by it. A round moved to a newer base, once this patch is on the branch, begins its list with `-docs/plans/v2.1/desktop/names/for-the-apps.patch`; `profile.patch` does not go on without that. Tried on the branch of today with and without the patch: the tree is the same each time, for both rounds.

Checked: types 0; the whole unit suite 18,893 passed, 10 skipped, none failed; lint 0 for the files `after.patch` changes; both app exports build, one after the other (`scripts/gate/export.mjs`; before the moderators' two lines, which are the server's alone); the walk above. Not checked: a phone, and an installed app.
