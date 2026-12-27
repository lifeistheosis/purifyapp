# The made-up house: a whole Purify to walk in, with nobody real in it

Made by round 1's checker (`../round-1.md`), December 27, 2026, and tried: from this folder alone it comes up from nothing in about ten seconds, with the same rules as the one that round was walked in.

- **A real Postgres with the repository's own migrations,** so every rule on who may read or write a row is the true one. PostgREST stands before it, and a small door speaks as Supabase does for accounts and pictures.
- **Twelve made-up readers:** no Plus, a first day, no name, Plus, Plus that ended, Pro, the free week, a priest, an ambassador, the owner, one who writes in Arabic, one who means harm (`house/readers.json`). Their password is `made-up-pass`.
- No key, address or name in it is real, and it sends nothing anywhere.

## To start it

Copy it out of the repository first: it keeps its pictures and its states beside itself. It wants Postgres 16, Node, Chromium, and PostgREST 12.2.3 (the static Linux file on PostgREST's page of releases).

```
cp -r docs/plans/v2.1/desktop/made-up-house ~/house && cd ~/house && mkdir -p pics/first
export TREE=<the folder of the tree to walk, with its node_modules>  POSTGREST=<PostgREST's program>
node $TREE/docs/plans/v2.1/desktop/shop-front/stand-in.mjs 3199     the shop's rows: leave it running for the next line, then stop it
bash house/up.sh && node house/seed.mjs                             a new house, filled. up.sh wipes the one before
bash house/start.sh                                                 the door on 3199, and after every restart of the machine
node house/posts.mjs                                                a few posts in Community
. env.sh, then build $TREE                                          so that it is built against the house, never the live database
bash walk/serve.sh $TREE 3100                                       the tree; today's site, built the same way, on 3101
```

`up.sh` starts Postgres itself, so the first time `start.sh` only adds the rest. A second house beside the first: `HOUSE_ROOM`, `HOUSE_PORT`, `HOUSE_REST` and `HOUSE_SHOP` give it a room and ports of its own, and the door's port is `start.sh`'s one word. The walking tools speak to the door on 3199.

## What helps

| Tool | What it says |
|---|---|
| `walk/lib.mjs`, `open()` | One page as one reader, at one width, in one language and palette, and what the console said |
| `walk/pic.mjs` | Pictures of a list of pages |
| `walk/same.mjs` | One page on both sites, to the pixel and to the word |
| `walk/langs.mjs` | What is cut or runs over, in each language and at each width |
| `walk/mk.mjs` | `checkMock` with pixels on a list of pages and palettes |
| `house/shop.mjs <state>` | The shop sold out, with one left, on sale, with no offer, with many pieces. `as` puts it back |
| `POST /__mode` at the door | Answers that fail, wait or never come. `GET /__log` names every write and who made it |
| `walk/serve.sh <folder> <port> <day>` | The site with its clock on another day |
| `walk/app.mjs`, `openApp()` | The app's own export (`TREE`'s `out/`), opened as the Android shell opens it, as one reader. `letters: 1.3` draws it as a phone with larger letters does |
| `walk/fits.mjs 1,1.3 p360 en,de /discover/,/prayers/` | Words that are fitted to their room (the two bars, covers, Discover's tiles, the councils' faces): cut, broken or out of it |
| `walk/apptiles.mjs <reader> p360 en,de 1,1.3` | You's kept tiles the same way |
| `IPHONE=25.5` before any of those three | The app as an iPhone's whose Settings say 25.5 px, where 17 is Apple's own: 1.5 times |
| `walk/iphoneback.mjs 17 25.5 en,el p390 /account/` | The size changed in Settings while the app waits, and back: who hears it |

**Good to know.** The shop's pages keep an answer for 60 seconds (`walk/warm.sh` waits for it). Two runs at a time on four cores, no more, and never two as one reader: what the door is told to refuse, it refuses to everyone.

**A phone's larger letters.** Android's view makes every size of letters larger once more, also one a script or a width has just worked out, and leaves the boxes. `letters` imitates that in Chromium; it is no real phone. On an iPhone the app enlarges its letters itself since 2.1 (`lib/ui/phoneTextSize.ts`), by a property this browser honours too, so `IPHONE` runs the real thing but for Apple's system font. Give the app's build the house's `env.sh` too, or it has no accounts.
