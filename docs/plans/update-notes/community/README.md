# Community, its people and the account

My record, for the Overseer and the next chat. His notes N58, N43, N44, N47, N42, N85 and N86, in his own words: `../notes.md`.

The first step was to find out and to measure. No page is drawn. What I mend stands here as patches, and the chat of the fixes lays them.

| Part | Note | Paper | Stands at |
|---|---|---|---|
| 1 | N58, safety | `safety/README.md` | Done, January 1: what stands, what the stores ask, ten things missing in order, one way in three rounds. `safety/check.mjs` proves round 1's reports |
| 2 | N43, verified clergy | `clergy/README.md`, and where to look for each Church: `clergy/directories.md` | Done, January 1: twelve faults with their causes, what proves each rank, what is kept and how long, who looks, one way in five short steps |
| 3 | N44, N47, N42, the lag | `lag/README.md` | Measured, January 1: what each thing costs and what taking it away gives, and one way in nine steps. The sheet that jumps is mended: `lag/sheet-stands.patch`, with the chat of the fixes. In hand: the steps that change no look, as patches |
| 4 | N85, N86, what an account can tell | `account/README.md` | Done, January 1, and set by Ven's three answers of that day: 2026 alone, as it was written, theirs alone with one picture to share. What kept its day and what did not. The phone remembers what is read to its end: `account/read-days.patch`, for the chat of the fixes, with the privacy page's line in `account/privacy-line.patch`, which waits for his typed yes |

## Broken, met on the way

**A journal page could not be shared, by anyone.** Mended on the branch since January 1 (`4e064f64a`), and it goes live with the website's next push. Found that day, on the made-up house. "Share a page" answers "Invalid page." to every page, and the live website's code (`dc16f3d95`) has the same line, so the apps and the website refuse it too.

- **Why:** the server's check reads the longest length allowed from `lib/journal/entries.ts`, a file for the browser alone. There the server gets a stand-in and not the number 20,000, and no page passes.
- **The mend:** `share-page.patch`, four files. The number moves to `lib/journal/page.ts`, which both can read, and a new test looks through every route for the same mistake. It was the only one.
- **Proved:** with the mend the page is shared and opens by its link. The new test fails on today's code and passes after it. The journal's own tests, types on the whole tree and lint on the four files pass. **Not run:** the builds and the whole unit suite, which belong to the chat that puts it in.
- It is a change on the server only, so the apps in readers' hands work again the moment the website has it.
