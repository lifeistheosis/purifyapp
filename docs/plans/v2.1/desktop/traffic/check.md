# Traffic on a phone: the checker's word

**Not yet: eight small mends first, 1 to 3 before all.** For round 2's tree `307094877de1b0a57689e0862e4b772df190cbe1` (`../round-2.json`, main being `46d83cb2c`), December 27, 2026.

Nothing in it can harm a reader, money or the admin's gate, and a computer's admin is the same as before. So if the round can not wait it may go up as it is, and Edgar is told what is not right yet. But the page is there to tell him the truth, and in 1, 2 and 7 it says something that is not so.

Every figure below is made up: 221 days of visits, on this machine alone. `check.jpg` shows 1, 4 and 2, from the left.

## The faults, worst first

| | What happened | What should | Where |
|---|---|---|---|
| **1** | **Where from: the names under a bar count the apps' visits, the bar does not.** "Email 2" stands over "Our email: release-2.1 25 · Gmail 1". The line above says the apps are not counted. Sent through `/api/track` itself: three readers open the app from our email, the bar stays 2 and the name goes from 25 to 28. It will show with 2.1's release email, since that app keeps the email's tag | The names come to the bar's own figure. `rollupArrivals` counts a place on the website beside its whole count, in a field of its own, and the phone reads that one. A computer's table can read it too: its "Of website visits" is off in the same way today | `components/admin/traffic/TrafficPhone.tsx:440` and `:467`, `lib/admin/arrivals.ts:82` |
| **2** | **Now: "No one is on the site right now." when who is here could not be read.** Over it the count says "Not read". The route sends no count and an empty list, and the page takes the list at its word. Today's page and a computer's Live say "Who is here could not be read just now." | The same words here: with no count, there is no list | `TrafficPhone.tsx:81` and `:267`, `app/api/admin/stats/route.ts:195` |
| **3** | **Each day: "All time" is a door with no way back when it can not be read.** The line's switches and the lengths of time go away with the chart. The choice is remembered, so opening the page again does not help. While it is only slow, the page gets 348 px shorter and jumps under his finger. A computer keeps its buttons | The buttons stay, whatever the chart says | `TrafficPhone.tsx:328` |
| **4** | **A reader's card ends under the bottom bar.** The last line of "The pages, in order", which is the page they have open now, can not be seen or reached: it stands at 776 to 823, and the bar covers from 768. At 390, 360, on its side and at 800. Today's admin does the same, but here it is what a tap on a reader opens | The card ends over the bar, as the country's sheet does | `components/admin/tabs/TrafficViews.tsx:931`: its `z-[70]` is held inside `.adm-canvas`, under the bar |
| **5** | **The eye leaves counts to be read:** "All 13" (how many are here now), "All 15 countries", and a picked day, "Dec 10 · 218 visitors". The plan he said yes to: "No place and no count can be read while it is on" | All three blur | `TrafficPhone.tsx:248`, `components/admin/daily/parts.tsx:577` |
| **6** | **On a tablet, or a phone on its side (768 to 1023), no reader opens from the map:** 0 of 12 points, where today 7 of 12 do. The country's card there names no one, and a country with no land on the map (Malta, Singapore) opens nothing at all | The card names who is here too, or a point opens its reader | `components/admin/map/HeatMap.tsx:661` and `:665` have no `hereIn`; `:466` finds no place for such a country |
| **7** | **Countries: "Every visit, the apps too." is not so past 40,000 visits in the time.** 39,352 stood there of 51,130. Now says it under its map, and a computer's Overview under its list | The same words here | `TrafficPhone.tsx:452` |
| **8** | **"A usual day" is rounded, and small figures feel it:** sign-ups over 30 days 2, on a computer 1.5; over all time 1 a day, on a computer 0.7 | A computer's own rule: a whole figure as it is, else one decimal | `TrafficPhone.tsx:321` |

**Small ones.**
- The names stop at the first twelve, and nothing says so: with sixteen, "AI assistants 33" stood over ChatGPT alone. A computer's table stops there too.
- The plan says nothing is dropped. Not on the phone: phone or computer (Devices), the regions past twelve and their file, the languages' shares, and the line that says from how many visits those were counted.
- The file of places says "Other sites" and "AI assistants" where a computer's says "Another site" and "AI assistant".
- A reader with no place wears a globe emoji, and their card says "A reader in Somewhere not told". Both as today.
- Three breaks no test sees: the farthest point answers instead of the nearest, the countries of 30 days under "7 days", and the chart a day short. The first asks only for the words of the line. The walks below see all three.

**Not of this patch:** on Money, "This month" runs out of its button at 360, 390 and 412, dark on dark. The live admin does the same.

## What holds

| What was asked | Yes or no |
|---|---|
| Every figure on a phone is the figure of a computer | Yes, but for 1 and 8. On the site now, today, yesterday by now, the counts in all, who is here and in which order, the shade of all 176 lands, a country's sheet word for word, how they found us, the apps' share, the countries, the browsers, each day and each sum over six lengths of time: read on the phone, on a computer and in the rows themselves |
| Nothing counted twice or left out when the time changes | Yes, but for 1 and 7. Ten quick changes with slow answers, read 163 times, and eight on the map, read 73 times: every figure was the chosen time's own |
| A figure that can not be read says so | Yes, but for 2. Twelve ways to fail, tried one by one |
| A computer's admin is the same but for the two things | Yes. 43 views at 1032, 1280 and 1440, from the same answers at the same moment: 126 of 129 the same to the pixel. The other three are the Overview's chart line, which the patch draws right. A click on a point opens its own reader 12 times of 12 at 1032 and 1440, where it was 7 and 9 |
| The admin's gate | Yes, the same before and after. Nobody and a reader: no page, no figure, on twelve reads. An admin with a code app gets nothing before the code. No route and no gate file is touched |
| `checkMock` with pixels, the seven palettes | 390 and 800: Traffic's views, shut and open, no fault but the globe. 1032: it takes seven of today's faults away and adds none |
| The phone's frame | All 43 views at 390, 800 and on a phone's side: nothing wider than the screen, one heading, the buttons in reach. Goals, Revenue, Costs and Subscriptions light no name, as its README says |
| Links and the search | Every old link opens a lit name, and the rail's old names are found |
| Types, lint, tests, build | 0 errors; 0 errors; 19,195 pass and none fails; it builds |

## Not checked

His own phone and the iPhone's engine (Chromium alone, with a finger made up by it). A screen reader. His real figures. New readers and In use with answers in them: they are today's own parts, and stood empty here.

## The walks

`node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> ../../traffic/check/<walk> --built`, each about a minute or two: `figures` (and `figures:heavy`, past 40,000), `ranges`, `hands`, `gate`, `look`. `before.mjs` and `compare.mjs` lay two trees' computer screens over one another. The tree wants its build made with `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321`.

**For its next checker, December 27: the mends (README, "The checker's list") change what three walks should ask, and the walks are not changed.** `tag` in `hands` reads a place's whole count, and the page now shows the website's own; `gate` asks that a tablet's point opens its reader at once, and it now opens the country's card, which names them; `figures:heavy` holds the countries against every visit, and the page now says that it counts the first 40,000. So a red line from these three is to be read, not believed.

# The eight mends: a second checker's word

**Yes, as it stands.** December 27, 2026, on round 2's tree `cbcef62defb9074c686cb39a60ae432d665d8903`. In the newer `14260a58b3931ce44b518eb9947f009c963cef4a` Traffic's 24 files are the same to the letter, so the word holds for it too.

Each of the eight was seen on the built website and held against the rows themselves, not read. Every figure below is made up. Nothing is asked before the round goes up; the small points are for later.

## 1. The eight

| | What was done to it | How it went |
|---|---|---|
| **1** | The names under each bar added up and held against the rows: today, 7 days, 30 days, all time. Three readers sent through the apps' door from our email | They come to the bar's own figure. The three change nothing under "Email". With 27 sites: "7 more", then "All 27 names", and those come to the bar too. The file has all 27, and so has a computer's table |
| **2** | Who is here made to fail, at 390 and 800, and made truly empty | "Who is here could not be read just now." and "Not read". It comes back by itself. Only a truly empty site says that no one is here |
| **3** | "All time" made slow, then made to fail, then the page opened again | The four lengths stand and work. The part keeps its height, so nothing jumps under a finger. "Day by day" says it too |
| **4** | A reader with ten pages, at 360, 390, 412, 800, 1000 and on a phone's side | The card ends over the bar and a finger reaches its last line |
| **5** | 64 states with the eye on, on a phone and a tablet, each word on them read | No place and no count of his is left to read. What stays: the bell's "1" and the strip's own words, which are not of this page, and names of buttons ("7 days", "The first 6") |
| **6** | A country's card at 768, 800 and on a phone's side; Malta and Singapore | The card names three, says "and 3 more under Who is here", and opens each reader. The two with no land open as the sheet |
| **7** | 51,977 visits in 30 days | "The first 40,000 visits of the last 30 days only, the apps too." The 15 countries hold the figures of the 40,000 the route reads, to the last one |
| **8** | A phone beside a computer: three lines, four lengths of time | The same twelve times: 1.5 and 1.5, 0.7 and 0.7 |

## 2. The walks that still fail

They fail as the README says, and **each reason holds**: the walk asks for what was right before the mend.

- `figures:heavy`, 41 of 43: the two hold the list against every visit. The page says that it counts the first 40,000.
- `hands`, 15 of 16: `tag` reads the place's whole count in the answer (25 to 28). The page reads `website.count`, which stood still.
- `gate`, 5 of 6: at 800 a point opens its country's card. Nine of the twelve readers open from there. The other three stand in the list under the map, as the card says, so "reaches them all that way" is a little too much.

`ranges` 18 of 18, `figures` 99 of 99 and `mends.mjs` 42 of 42. `look`: no fault with everything open, and at 1032 seven faults of today's are gone and none is new. The phone's frame holds on 129 screens; the four folds that light no name are today's.

## 3. A computer's admin

**The same, but for what is named.** From the same answers, with the patch and without it:

- 129 screens at 1032, 1280 and 1440: 123 the same to the pixel. The six others are the Overview's line (its first) and one figure in Sources (its third).
- 54 states opened by hand (the map, a reader's card, the search, the bell, a picked day): the same, but for that figure and a few points of drawing that no eye can see.
- What a screen reader is told on all 43 views, and the order of the Tab key on Traffic's four: the same, but for that figure.
- Twelve points of twelve open their own reader (its second). The picked day is hidden with the eye on, by mouse and by arrow keys (its fourth).

Two words of the README to put right, no code:

- **A fifth thing changes, and rightly:** with the eye on, the country and its visits over an opened map are hidden on a computer too (`HeatMap.tsx:547`).
- **"On Money and Home as well"** is not so. That chart stands on Traffic alone, and Money's columns were hidden before.

## Small points, for later

- **320 and 330 wide:** the word "more" under the map runs 12 past the edge, and the page moves sideways. From 340 on nothing does. `TrafficPhone.tsx:200`: let the row break.
- **While the website changes over,** an old answer without `website` puts "could not be shown, try again" on Where from and on Sources, for as long as the old server still answers. `p.website?.count` at `TrafficPhone.tsx:500`, `SourcesTab.tsx:151` and `lib/admin/trafficPhone.ts:36` would end it.
- **Past 200 names** a shut bar says "184 more" where 222 are. Opened, "others 38" puts it right.
- **With the eye on** the map keeps its shades and its green points, as today: a place can be guessed from it, a figure can not.
- **An old answer** that is kept when the new one can not be read says nothing of its age, on a phone and on a computer. As today.

## Not checked

His own phone, the iPhone's engine, a screen reader's voice, his real figures.
