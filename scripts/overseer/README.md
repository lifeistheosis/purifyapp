# The Overseer's tools

What the Overseer does at each waking and at each push, kept here so that a fresh chat has them. None writes to his page or to `main` by itself.

| Tool | When | What it does |
|---|---|---|
| `asks.mjs <file>` | At each waking | Prints what he has answered on his page and nobody has heard, with the version a write needs. The file is what `db_list` of `asks` saves with `as_file: true` |
| `board-log.mjs <file>` | When something is done | Puts rows at the top of "Latest" on his page: it makes the file for `db_write_files` |
| `log.mjs` | With each report | Puts lines in today's part of `docs/overseer-log.md`; "now" in place of the hour takes the clock's |
| `round.mjs <round file>` | Before a round's check, and before its push | Makes the website's tree from the branch and the round's patches, in seconds and without touching a file. `--at <folder>` puts it out for the checker, and `--is <commit>` says whether what goes up is what was checked. A round that stands on another names it with `"over"` instead of a base. It names what `main` has that the tree lacks, and any patch that a fresh copy could not lay on: `--recut` writes those anew, and the tree stays the same |
| `prove.mjs <folder>` | Each time a round's tree changes, and before its push | Every check on this side, on the folder `round.mjs --at` made: private lines, types, lint, the apps in readers' hands, the pages' dates, the whole suite, the website's build. One line for each, yes or NO. A checker's walk is still its own thing |
| `apps-answers.mjs before`, `after` | Around a push to `main` | Asks the live website what the two apps ask it, and names each answer that changed |
| `live-look.mjs [commit]` | Once the push is live | What answers and what throws, and a picture of each page to look at by eye |

**After a push**, in this order: the version on the page is the pushed commit (`curl -s https://purifyapp.net/calendar | grep -o 'data-dpl-id="[^"]*"'`, about nine minutes after the push), then `live-look.mjs`, `apps-answers.mjs after`, `node scripts/release.mjs live`, `node scripts/chants/probe-live.mjs` and `node scripts/search-engine-walk.mjs https://purifyapp.net`. Then `main` is taken into the branch before anything else is pushed from it.

**A new chat**, by `create_session` of Claude Code Remote: a title; `source_url` `https://github.com/lifeistheosis/purifyapp`; `source_revision` and `outcome_branch` `ccr-07896cf2-bo0afd`; `effort` `max` for the Overseer and an Underseer, by the job for the rest (`docs/OPERATIONS.md`, "The shape"); `tags` `overseer`, `underseer`, `builder` (one approved plan, at `high`) or `checker`; the model left out. Its first message says who it is, what to read, its one job, what is not its own, and to report to the row "Overseer" of `docs/NOW.md`. A private line goes in that message alone, never in a file.

**The Overseer moves** to a fresh chat each day or when it grows long: the hand-over first (`docs/handoffs/overseer.md`), then the new chat, which puts its own id in `docs/NOW.md`, makes its own timed task and writes `board/bell` and `board/overseer` (`docs/plans/underseers/README.md`, "A fresh Overseer"), and tells the chats at work. It archives the old one once `unpushed_work` is false.
