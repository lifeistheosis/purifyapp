# The last check of 2.1

**May the website take this commit's tree: yes.** (December 27, 21:53 UTC)

**May builds 121 (Android) and 42 (the iPhone) be cut from it: not answered yet.** That word comes after the gate's run and my own look at both exports.

The commit: `9495a1bd98515dfd6198a55930bd10fb13be931f`, its tree `6b4d40a632b4fa9020831c8008dc8998e926f2b6` (`with-everything/website.json`), on `main` at `64789f652`. Each word is for this commit alone.

Checker: a fresh chat that built none of it and mended nothing.

## 1. The website

Both websites, the live one and this one, were built here the same way and stood beside each other on the made-up database, with made-up readers.

| What | How | Seen | Good? |
|---|---|---|---|
| The tree | `round.mjs --at` | the tree that was checked, and `main` holds nothing it lacks | yes |
| Every changed line beside the live site | read, tests included | 60 files outside the docs. One fault, small, below. No test was loosened. No route, no package, no migration and no server file is among them | yes |
| It is quicker | below | on every way tried | yes |
| Nothing else changed | 24 pages on a phone, 22 on a computer, 14 in German and Light at 360, 8 as a signed-in reader at both widths: point by point and word by word | the same picture and the same words, but for the true sentences and the ink of one word on Today, which is the fault below | yes |
| What stands over the foot of a phone | by touch, 17 scenes on both sites, at 390, 360 and 1440, dark and Light, English and German: the player, small and drawn in, the chant's own bar, the buying bar, the cart, Write, Undo, a verse's sheet, the menu, a chapter's bar | every fixed thing stands in the same place to the point | yes |
| The tour, from January 1 | both sites set to that day; by touch at 390 and 360, by mouse at 1440; English, German, Russian and Arabic, dark and Light | its bar runs from edge to edge now, 57 high. No word over another, none cut; a tap on the page holds it, Skip leaves, and the page is free | yes |
| The notifications on a computer, whose style is what was mended | mouse and keyboard, dark and Light | the time gives way to Remove under the mouse and under the keyboard, as before | yes |
| The true sentences | Saved, You, Prayers on a computer, the first steps in both of their forms and the page to sign up, by eye in English and German; and in the catalogs of all 21 languages | they stand, they fit, and all 21 say the same | yes |
| Are they true | a free account and one with Plus, each on two devices | free: the days prayed and the names carried came to the second device, highlights and bookmarks did not. Plus: those came too | yes |
| The commit's own proof | `prove.mjs` | nothing private, 0 type errors, lint clean, page dates true, 19,721 tests pass | yes |
| The apps in readers' hands | `apps-compat` in the proof, and `apps-answers.mjs before` | every store build is still served; the live site answers all 57 addresses. `after` is asked by whoever pushes | yes |

**How much quicker.** A tap on a processor four times slower, each site alone on this machine, three or four times each; the middle one, in thousandths of a second. "Held" is how long the page cannot answer a finger.

| A tap | Held, live | Held, now | All quiet, live | All quiet, now |
|---|---|---|---|---|
| A reading on Today, phone | 978 | 371 | 2404 | 1661 |
| The next chapter, phone | 1120 | 452 | 2529 | 2032 |
| A saint from the list, phone | 388 | 198 | 993 | 783 |
| A tile of Discover, phone | 159 | 150 | 873 | 856 |
| Bible in the menu, computer | 2225 | 1202 | 4221 | 3239 |
| The next chapter, computer | 1789 | 935 | 3282 | 2925 |

A first opening gains less: the front page on a phone is drawn after 528 (596 on the live site), Today after 916 (884), five openings each. The browser restyles about half as much on both.

**The website has no bottom bar on a phone,** before or after: the new bar is the apps' alone. The front page's pictures of phones still show the old one, as `65-bottom-bar/README.md` says.

`gate-2-1-last/web-saved.jpg` is Saved on a phone, live and now; `web-tour.jpg` the tour's bar, live over now.

**One fault, small. It does not hold the website; it holds the apps.** Today, the readings card, the line "For today's saints · 2 more" (`components/today/ChurchTodayRail.tsx:422`). The mend for Light (`9cbafa61`) wrote the count in `text-paper/70` where it had been `/65`. On Light nothing changed: the stylesheet draws both at 70 there, so it still reads 4.49 to 1 (4.47 in Arabic). On seven light looks (2026 Christmas, Jordan, Blush, Roses, Lavender, Olive, Stone) it went fainter: their lists lift 65 to 76 or 78 and leave 70 as it is, so it reads 4.13 to 4.32 where the live site has 4.78 to 5.20. It should read 4.5 or more on every look. Seen in the gate's own logs of this commit (guard 1 and 7, light 1 and 7, in English and Arabic) and here on both websites.

**Can wait, and is not new:** a saint or a prayer kept in Saved stays on its own device with Plus too (`lib/sync/bookmarks.ts`, `SYNCABLE_KINDS`). The sentence speaks of highlights, notes and bookmarks, so it is true, but a member may expect his saints too.

**Not checked on the website, by name:** the long list of saints on a computer beside the live one; the first week's card by eye (it says the same line as the first steps, from the same place); a real phone; the live site after the push, which whoever pushes looks at (`apps-answers.mjs after`).
