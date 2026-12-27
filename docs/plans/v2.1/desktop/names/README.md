# A reader without a name goes by "Reader"

One rule, in one place (`lib/profile/readerName.ts`): the name a reader chose; without one, "Reader", with their handle beside it where a handle is already drawn. Their own pages say the same as everyone else sees. Nothing new is drawn.

| File | What it is |
|---|---|
| `names.patch` | The code. It lies on the tree of round 1 and the mend (`f1b47061293ce29369e2e637237790f0651265d3`): `git apply --index names.patch` |
| `names.sql` | The same rule for what is kept in the database, and sixty letters for a name. It is **not** a migration: it waits for Edgar's own yes. It goes after the code |
| `look.sql` | Reads only: how many rows `names.sql` would touch. The counts are written in no file |

## What the code does

- Whatever is written from now on takes the name from that rule: a post, a reply, a review, a campaign, a comment, a circle, a block, a mute, a notice.
- A name kept earlier is held to it as it is read (`lib/profile/readerNameServer.ts`). Most are settled by looking at them. For the rest the account is asked, once for each reader and at most every ten minutes in one server; if it cannot be read, the name is "Reader".
- A name a reader chose stands, whatever it is.
- A review in the shop keeps the name its writer typed, or none, whichever app sends it.
- A public code for an ambassador without a name is a neutral word.
- The apps' answers keep every field and its kind. Only the value of a name changes.

## Checked

- Types and lint: 0. The whole unit suite: 18,928 passed, 10 skipped, none failed. No test that was there before was changed; `readerName.test.ts` and `reviewerName.test.ts` in `lib/profile/__tests__/` are new.
- The website's build finishes. `scripts/apps-compat.mjs` passes for 1.9 and 2.0.
- A walk with made-up readers on a database of its own, with all 132 migrations: every answer and page read signed out and as another reader, before the SQL and after it. The SQL was run twice there: the second time changed nothing, and no other column of a changed row moved. It ran on the development server, not on the built website.

## Not checked

- The apps' own builds, and a phone.
- The shop's two review routes on the walk: they are held by unit tests, and their SQL was proved.
- A profile's share picture, by eye.
- The words of a push and of the weekly digest, on the walk: they are held by the unit tests alone.
- How many rows it is on the live database: nobody has looked.
