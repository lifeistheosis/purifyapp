# The checker's walks: Today's first screen and the Bible's front page

What `../check.md` and `../../bible-front/check.md` were looked at with, December 27, 2026. Kept for whoever checks these two pages next: the version after 2.1, and Pascha. Made-up readers only.

**How they run.** The made-up house (`../../made-up-house/`) at `/home/user/house`, up; two built trees, `/home/user/check/r2` (before) and `/home/user/check/r3d` (after), each made by `node scripts/overseer/round.mjs <round> --at <folder>`; this folder at `/home/user/check/mine`. Then `DAYSET=2027-01-01T14:00:00Z bash serve.sh` puts the one after on 3100 and the one before on 3101, and stops only what it started itself. **The browser's day and the server's must be the same moment**: Today's page knows the days from twelve hours before to fifteen after, no more.

| The walk | What it asks |
|---|---|
| `freeweek.mjs`, `week.sh` | The free week's last days, six readers, both trees: Plus, Keep Plus, the gift, the first week's card. `DAY` as a full moment, `2026-12-31T15:00:00Z` |
| `first.mjs <jobs>` | Today as its script leaves it and again as React does: the same words, the same nodes, what moved, what was said. `jobs-a1`, `jobs-a2` (14:00 UTC), `jobs-m12` (08:00 UTC) |
| `hard.mjs`, `cookie.mjs`, `nojs.mjs`, `keep1.mjs` | Odd clocks, names and sessions; broken cookies; no scripts; Plus after one visit |
| `long.mjs`, `feastturn.mjs`, `offline2.mjs` | A page left open over the turn of the hour, the night, five days; Theophany's end; the site's own kept page without a signal |
| `nameday.mjs`, `priest.mjs` | The name day and its next reader; how a priest is greeted |
| `names.mjs`, `greet3.mjs`, `feastname.mjs`, `jan7.mjs`, `blankline.mjs`, `aria.mjs`, `rx.mjs` | The greeting by name, as the script and as React write it, and as a screen reader is given it; its lines in 21 languages; a great feast's name in the same place, and its height; the name's rule alone, on long and strange names. `greet.mjs` and `greet2.mjs` are from before `greeting.patch` |
| `frames.mjs`, `miss.mjs`, `pics.mjs`, `markup.mjs`, `csp.mjs`, `lost.mjs` | Each frame as it opens; whether the script ever writes nothing, the page opened many times over; what a first visit fetches; the page as sent; the headers' reports; what is not found |
| `truth.mjs`, `fasts.mjs` | The saint, the fast and the readings against the calendar's own page |
| `words.mjs`, `others.mjs`, `arrive.mjs`, `whole.mjs` | What Today lost or won; the other pages that read the same hour; coming and going back; the whole page |
| `tongues.mjs`, `palettes.mjs` with `contrast.py` and `low.py`, `keys.mjs`, `touch.mjs`, `icons.mjs`, `drawn.mjs` | Every language and width; each word's contrast on the picture of the page; the keys; the finger; the feasts' icons; pictures at twice the size |
| `bible.mjs` to `bible4.mjs`, `biblewalk.mjs`, `six.mjs`, `six2.mjs`, `last-bible.mjs` | The Bible's page: every link before and after, its readings, Begin, the reader's place, days of six readings, Back |
| `guards.mjs <set> [tree]` | Breaks each guard once, sees it red, puts it back: `guards-today*.mjs`, `guards-greeting.mjs`, `guards-bible.mjs` |
| `pw/` | The repository's own browser tests against each of the two trees |
| `offline.mjs`, `blankline2.mjs`, `menu.mjs`, `preload.mjs`, `title.mjs`, `dbg.mjs` | Smaller looks along the way: the first try of `offline2.mjs`; the mend for the blank line tried on the page before the builder made it; the header's menu on a short phone; what each page fetches ahead; the Bible's title in every language; the page with its scripts held back |

**Nothing outside was asked.** No walk opened the plans page or a paywall, which open only at a tap; in the free week's window they read, and pressed "Not now". Since then the house's own `walk/lib.mjs` shuts every outside host besides.
