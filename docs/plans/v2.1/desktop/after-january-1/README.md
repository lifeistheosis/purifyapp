# The website's push after the January update

What it carries, and what each row waits for: `../next-push.md`. This folder holds the tree.

**The tree:** `b333039393e4090d0e9fa9786a1a18a9aaa29b24`, twenty-three rows on the live `main` of January 1 (`74e1dd3ae`), dated January 2, no SQL. The proof: `proof-with-plans.txt`. The checker's list: `check-list.md`.

**The checker's word: yes, to this very tree** (January 2, 05:46 UTC, `check.md`). Pushed on another day than January 2 its dates and so its id are made anew, and it is proved and read again. The push itself after 12:00 UTC on January 2, at Ven's typed word.

**The same without the seven rows for readers who pay** is `08ea4dbda0ac55c12ad60c61509f0c1d897cb0c6`, proved (`proof.txt`) and read too (yes, 03:17 UTC). It was the one to fall back on and is not needed any more: lay it by taking the rows from `commit 9b1d4999c` to `profile-answer.patch` out of `round.json`.

| File | What it is |
|---|---|
| `round.json` | The tree, laid by `node scripts/overseer/round.mjs docs/plans/v2.1/desktop/after-january-1/round.json`. While it was checked it was called `round-with-plans.json` |
| `never-mended.patch`, `never-mended-tests.patch`, `what-comes-next.patch` | The app's part of the branch's `c4a757531`, `378569780` and `a1f39ab79`: those commits also change papers that `main` does not have |
| `check-list.md` | What a fresh checker asks of it |
| `proof.txt`, `proof-with-plans.txt` | What `scripts/overseer/prove.mjs` said of each |
| `languages-counted.patch` | The languages' count (N80) as `e6ad661c5` put it on the branch, without the papers that `main` does not have. Admin's page of it lies over this |
| `dates.patch` | The day of the five pages whose words or pictures are new, always the last row. Made anew when a row is added |

**The Portuguese Bible** goes in as its own commit of the branch, `9ed0568cd`. In this tree its list says `"version":"6e582e007093"`, as `docs/plans/update-notes/reader/bibles.md` asks.

**Not in it:** January's fasts (his priest's word and Ven's typed yes; tried over this tree, both patches lie clean as two more rows), "Report a translation" (two typed yeses), the one clock for the prayers and everything else of the app's (they go with the app).
