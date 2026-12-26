# The Overseer's tools

What the Overseer does at each waking and at each push, kept here so that a fresh chat has them. None writes to his page or to `main` by itself.

| Tool | When | What it does |
|---|---|---|
| `asks.mjs <file>` | At each waking | Prints what he has answered on his page and nobody has heard, with the version a write needs. The file is what `db_list` of `asks` saves with `as_file: true` |
| `board-log.mjs <file>` | When something is done | Puts rows at the top of "Latest" on his page: it makes the file for `db_write_files` |
| `log.mjs` | With each report | Puts lines in today's part of `docs/overseer-log.md` |
| `apps-answers.mjs before`, `after` | Around a push to `main` | Asks the live website what the two apps ask it, and names each answer that changed |
| `live-look.mjs [commit]` | Once the push is live | What answers and what throws, and a picture of each page to look at by eye |

**After a push**, in this order: the version on the page is the pushed commit (`curl -s https://purifyapp.net/calendar | grep -o 'data-dpl-id="[^"]*"'`, about nine minutes after the push), then `live-look.mjs`, `apps-answers.mjs after`, `node scripts/release.mjs live`, `node scripts/chants/probe-live.mjs` and `node scripts/search-engine-walk.mjs https://purifyapp.net`. Then `main` is taken into the branch before anything else is pushed from it.
