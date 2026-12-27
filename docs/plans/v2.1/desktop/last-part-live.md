# 2.1's last part, live

**Live since December 27, 2026, 18:52 UTC:** `64789f652` on `main`, tree `d6071d627a05a255f1238af9544ff5f350c7b013`, the tree its checker said yes to. Ven's word, typed in the Overseer's chat at 17:50 UTC: "Yes, I want everything fully live, version 2.1 on the website and the build fully made." That yes is used up.

**On the same day as rounds 2 and 3, and not on December 29.** What it holds mends what was wrong on the live site, which his rule lets go beside the day's one push at his yes, and he asked for all of it now.

**The way back:** `node scripts/release.mjs back`, or the commit before it, `419bd40d1`. For the database, two lines he can paste, and no row is lost: `drop trigger if exists saved_place_once on public.bookmarks; drop function if exists public.saved_place_once();`

## What it holds

- **New bookmarks reach the account.** With Plus, a device sends its whole list; if the account held one of them already, the database refused the whole list. Now it passes over what it has and takes the rest (`supabase/migrations/20261227175606_saved_places.sql`; `../saved-places/`). The apps in readers' hands gain it too, with no update. Highlights and notes wait for January.
- **The end of a saint's work.** An open sheet scrolled there no longer turns the page behind it.
- **What the last gate mended for the apps**, in shared files: letters that fit their room follow a phone's size as it changes. The website does not show it.
- 2.1's rules and tests: it goes without a new chant (his yes, 06:50 UTC), and four things that only the website has are told with 2.2.

Nothing tells a reader of 2.1 before January 1: the site says 2.0 until that day.

## What was seen after the push

| Asked | Found |
|---|---|
| The server built it, the page names it | 18:52:29 UTC, `64789f652`, seven and a half minutes after the push |
| The database took the migration | GitHub's "Supabase Preview": success, 18:45:58 UTC. The rule itself cannot be asked from outside with the public key |
| `node scripts/overseer/live-look.mjs`: the changed pages on a phone and a computer | All yes. The pictures were looked at: front page, Today, Discover, calendar, saints, John 1, community, shop, the bracelet, Plus |
| The end of St. Gregory of Nyssa's work, at 390 and at 1440, before the push and after | Before: an open sheet turned the page behind it, twice of twice. After: the sheet moves and the page stays, and without a sheet the pull still turns it |
| `node --no-warnings scripts/overseer/apps-answers.mjs after`: 57 addresses the apps in readers' hands call | None answers differently |
| `node scripts/release.mjs live` | Everything right; the site says 2.0, as it should until January 1 |
| `node scripts/chants/probe-live.mjs` | Every installed build can play what it asks for |
| `node scripts/search-engine-walk.mjs https://purifyapp.net` | A search engine is answered truly: 56 addresses |

## Not seen

- A reader signed in, on the live site: saving a verse on one device and seeing it on another. Ven can: save a verse on the phone, open Saved on the computer.
- The production database itself: its own report alone.
- Safari and a real phone.

**Named by its checker, and left as it is:** no test holds the mend at the end of a saint's work (`../after.md`); the letters a reader types, Escape, and the councils' documents have the same mend and were tried by hand. Two records in the commit, `../saved-places/README.md` and `check.md`, name files that stand on the branch alone.

## What follows

- **January, first:** the server remembers what a reader removed (`../after.md`). Until then a bookmark removed on one device and still on another can come back.
- The front page and Orthodox History wait for his priest. Lost gifts and the small things: `README.md`, "The rounds".
