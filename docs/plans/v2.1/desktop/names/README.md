# A reader without a name goes by their handle

One rule, in one place (`lib/profile/readerName.ts`): the name a reader chose; without one, their handle as it is today ("reader4821", or the one they picked); "Reader" only where there is no handle. Their own pages say the same as everyone else sees. What stands in a missing name's place is one function, `shownName`: another word there is one line to change.

| File | What it is |
|---|---|
| `names.patch` | The code. It lies on the tree of round 1 and the mend (`f1b47061293ce29369e2e637237790f0651265d3`), which is `main` at `46d83cb2c`: `git apply --index names.patch` |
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
- The shop's two review routes on the walk: they are held by unit tests, and their SQL was proved.
- The words of a push and of the weekly digest, on the walk: they are held by the unit tests alone.
- How many rows it is on the live database: nobody has looked.
