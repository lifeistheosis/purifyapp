# The website's new front page, live (note 64)

**On `main` since December 28, 2026, 01:20 UTC:** `d59a14d04b32736a636f8d2aee2f70ae819a3bb0`, tree `a81de78fed5f5e7e355a7145e6e1d97d8ec71573`: what was live before (`a7f94b281`) and this page, nothing else (`round-live.json`). Edgar's word, typed in the Overseer's chat about 00:57 UTC: "Put it live", to the question whether it may go up before his priest has read its lines about the Church. That yes is used up.

**The way back:** `node scripts/release.mjs back`, or the commit before it, `a7f94b281`. Nothing in the database changed, no route, no price, no legal text.

## Before the push

| Asked | Found |
|---|---|
| The whole proof on the tree (`scripts/overseer/prove.mjs`) | `README.md`, "Over what is live" |
| A fresh checker, on the website built from that very tree | Yes, 01:17 UTC (`check.md`, "Third look") |
| The apps in readers' hands (`scripts/apps-compat.mjs`, in the push's own guard) | Served as before |

## What was seen after it

| Asked | Found |
|---|---|
| The server built it, the page names it | 01:29 UTC, `d59a14d04`, nine minutes after the push |
| `/` by eye from top to foot, at 1665 x 923 (Edgar's window), 390 x 844 and 820 x 1180; in Arabic at 1440 x 900 and in German at 390 | As in the pictures he said yes to. The old sections are gone, no picture is missing, nothing runs past the edge |
| Used once: the round arrow by mouse at 1440; "Next" through its three lines and back, and a verse, by mouse at 1440 and by touch at 390 | Each does what it should, and the console says nothing of an error |
| Its doors | All 40 answer 200 |
| The stores' numbers and their date | The Admin's own, as on the old page: December 12, 2026 |
| `node scripts/overseer/live-look.mjs`: the main pages, a phone and a computer; /shop with its free shipping and the set's price, and /pricing | All yes, and the pictures were looked at |
| `node --no-warnings scripts/overseer/apps-answers.mjs after`: 57 addresses the apps in readers' hands call | None answers differently |
| `node scripts/release.mjs live`, `scripts/chants/probe-live.mjs`, `scripts/search-engine-walk.mjs` | All right: one `h1`, the canonical is `https://purifyapp.net/` |

**Not seen:** Safari, a real phone, and the other 18 languages on the live site (the checkers saw them on the built page).

## What waits

- **His priest's word** on the lines about the Church (`PATH_ASK`, `PATH_CHURCH`, `PATH_DISCOVER` in `lib/marketing/frontPath.ts`), then their 20 languages. Until then they stand in English in every language. By a push of its own, at his yes.
- **With that push,** the small things: from 1024 wide up the thin line over the footer stops where the door's picture begins (`components/marketing/front/path/path.css`, `.path-door::after`, one pixel too far); in Greek at 1440 the word for Constantinople stands 8 px past its column; the three of `README.md`, "For the next time the patch is opened"; and, before April 23, St. George's own days on the page.
- **`main` goes into the branch** once Android's 121 and the iPhone's 42 are begun: both are built from the branch as it stands, and it must stay the tree that was checked for them.
- Google Play's numbers are what was last read into the Admin. The date under the stars is the older of the two stores' readings, so it moves when he reads the listing again there.
