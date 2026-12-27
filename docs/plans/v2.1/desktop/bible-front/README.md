# The Bible's front page (note 70), a round of its own

**Edgar's yes to the drawing: December 27, 2026, 14:05 UTC,** a tap on his page. What it is, why, its risks and everything that was checked: `docs/plans/v2.1/suggestions/notes/70-bible-front/README.md`. **The drawing's patch is the build:** it is whole, with its tests, its 21 languages and the apps' own build, so no builder is needed.

**What goes on what:** `round.json`, over `../theology-job/round.json`, whose frame the page wears; that one lies on round 2. It lies plainly, tree `b6666f6bfabda898dee725c156092df07114d799` (14:25 UTC, on round 2 as `5a87742f`, with St. George's patch in Theology and Job's round). What is proved below was proved on `97ac8cb2`, the same tree without St. George.

    node scripts/overseer/round.mjs docs/plans/v2.1/desktop/bible-front/round.json --at /home/user/<name>

## Proved on that tree

`prove.mjs`, whole, December 27, 14:12 to 14:20 UTC: nothing private, the store builds still served, lint 0 errors, types 0, **19,636 tests pass** (10 skipped), the website builds. Its one NO is the page dates, which come last. **Not run on it:** the apps' build and its walk (they passed on the drawing's own copy, 220.5 MB on disk of 240), and no eye has seen the page over Theology and Job as they were built.

## Still to do, in this order

1. **Once 2.1's build is cut:** `prove.mjs` again on the final tree (round 2 and Theology and Job as they went up), and the apps' own build with its walk, sections 8, 22, 25, 27, 28, 32 and 81.
2. **A fresh checker,** with the page in the browser beside Theology and Job. Look first at the frame: since the drawing, Theology's builder has given the measure of the longest word a name of its own (`--word`, before `--letters`), so see that the page's title still fits at 320 and at larger letters.
3. The pages' dates, the last patch before the push.
4. **After January 1, on a day of its own, at his typed "put it live".** Say with it what its README says under "The risk": the numbers of chapters and the six doors "Begin where you stand" go, and on a phone the Old Testament is one long column.

Its picture is 1024 dots wide, a little soft on a large sharp screen. If he makes one at 2048 (`docs/brand/art/PLAN.md`, "Section mastheads"), it goes in by one line.
