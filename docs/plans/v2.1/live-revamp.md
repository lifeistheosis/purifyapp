# Live, revamped

His word, 2026-12-13, with three screenshots of Traffic, Live: "lets revamp this systems design." On the first drawing: "no i dont like this design. keep the ui in the same areas. but you can change the specific design of the things within those areas."

Where it is: the admin's Traffic, Live (`#tab=traffic-live`). Drawn in `/admin/live-preview` on made-up readers, in large cities, never the readers his screenshots showed (the repository is public). Nothing is live until his yes.

Pictures:
- `live-revamp/1-phone.jpg`: the screen, a reader's card, and a failing read.
- `live-revamp/2-computer.jpg`: a country's card open.
- The first drawing, declined, is kept as `live-revamp/declined-1-phone.jpg` and `declined-2-computer.jpg` (commit `e0ca69d4`).

## What was wrong

Found in his screenshots, then in the code (`components/admin/tabs/TrafficViews.tsx`, `app/api/admin/stats/route.ts`):

- **"Now" was never said.** The count is readers with a page open in the last 90 seconds, but the screen did not say so.
- **The time on a row ("30 min") had no word.** It was the time since the visit began, beside a count of readers here now.
- **Pages were addresses**, split into words: "Saints / victorinus of pettau / on the creation of the world".
- **Facts stood twice:**
  - the country code beside the country;
  - a country's card gave "visits" and "on the site now", the same number twice.
- **Mixed words:** "from Direct" in a row, "Came from: Direct" on the card.
- **Rows moved on every ping.** They were ordered by the last ping, which every reader sends every 20 seconds.
- **A failed read looked like an empty site**, and rows that were no longer being refreshed never said so.
- **The legend said "Visits"** where Live counts readers.
- **Every point on the map was named the same** to a screen reader.

## The drawing, and why

**The areas stay as they were.** The map card is on top, with its count and its hint to zoom. "Who is on the site now" is under it, a row per reader. A reader's card opens over them, as a sheet on a phone and in the middle on a computer. What changed is what each area says.

1. **The count says what "now" means: "5 on the site now", then "A page open in the last 90 seconds".** It is the one fact the screen rests on, said once, in the text standard: one line and one quiet line.
2. **A failing read says so.** The quiet line becomes "Not updated since 6:25 PM · trying again", and the live dot goes plain grey. Before, a failed read showed an empty site, and old rows looked live.
3. **A row:**
   - **The country once, as its flag** (his word, 2026-12-13: "on mobile it shows their country flag, but on desktop it just shows a acronym. So add their flag"). The flag stands at the left where the letters "GR" stood, named with the country for a screen reader. The place beside it is the city and its region ("Athens, Attica"), without the country again.
     - Windows draws a flag emoji as its two letters, so the admin carries its own flag face: `app/admin/fonts/TwemojiCountryFlags.woff2`, from the `country-flag-emoji-polyfill` package, unchanged.
     - Its range is the flags' own characters, so no other letter changes and the file is fetched only when a flag is on screen.
     - It heads the admin's sans, so every flag in the admin, the activity feed's too, is drawn the same on every device.
     - It lives with the admin, so the apps never carry it.
     - The flag art is Twemoji's, CC-BY 4.0; its credit is in `app/admin/fonts/LICENSE.md`.
   - **How they came, in plain words:** "came straight in", "opened the app" or "from Google", after what they read on.
   - **The page by its name:** "Reading: John 3". The old "On:" read like the device before it.
   - **The time as a stay:** "for 29 min" or "just arrived", so it cannot be read as "last seen".
   - **Newest arrival first**, so a row stays put while its reader reads.
4. **A reader's card:**
   - **The country's flag in its heading**, in place of the letters.
   - **No line at its foot** (his word, 2026-12-13: "Remove that header in the bottom. The pages opened or counted, blah, blah, blah. Remove that.").
   - **"How they came: Straight in"** in place of "Came from: Direct".
   - **"Here for: 29 min"** in place of "On Purify for: just now".
   - **"The pages, in order"** in the admin's quiet label, not capitals; each page by its name; and the reader's points without the line down the side.
   - **Each page opens** (his word, 2026-12-13: "Make it so that the page that they're on in their previous pages can be selected on"). The page they are on and every page before it is a row that opens that page, in a new tab so the card stays, with an arrow at its end. A page the tracker took that would open another site stays words: the tracker holds a path to "/", but a backslash passed it, and "/\evil.com" opens as "//evil.com" (`pageHref` in `lib/admin/liveWords.ts`, and the preview's `?state=forged`).
5. **A country's card says its count once: "2 · on the site now, 40% of all"**, with its regions, how they came (in the rows' own words) and what they read on. The legend says Readers.
6. **Each point on the map has its reader's place as its name**, so a screen reader can tell them apart.

Kept, by the binding rule (`docs/plans/admin-levels-rework.md`: Live "loses no figure, no row and no field"): every figure, row and field it showed.

Checked:

- `checkMock` is clean on a phone (the screen, a reader's card, a failing read) and on a computer.
- The map is named as one that does not mirror (`data-mock-allow="mirror"`: its places stand where the world puts them), and the zoom hint now sits at the line's end (`ms-auto`).
- The walk opens a card from a row and from a point, closes it, fails the reads, and opens a country's card.
- `lib/admin/__tests__/liveWords.test.ts` holds the words.

## The system, after his yes

| | What | Size | Risk |
|---|---|---|---|
| 1 | **Pages by their names.** Built at his yes (2026-12-13: "yes push it live and do the page names"): `lib/admin/pageNames.ts` names each reader's page, and the pages before it, from the site's own search list (about a thousand names, built in milliseconds, kept per server). A fixed page by its own name ("Your rule", where the list kept the rule Intercessory prayers for its address); a work with whose it is ("On the Creation of the World · St. Victorinus of Pettau"); a Bible chapter as "John 3"; a page under a named one as "Your rule · Morning". A page with no name is read from its address in the admin. | Medium change | Safe: the admin only |
| 2 | **Live reads only what it shows.** Built at his word (2026-12-14: "do the faster refresh and merge the live lists"). Every 5 second read also ran seven reads Live never shows (today's visitors, views and sign-ups, every reader, yesterday by now, and the saints' bumps twice). Live and the Map view now ask `/api/admin/stats?part=live`: the live readers and their pages, two reads, and a 502 when either fails, so the screen keeps what it had and says it is not updated. Overview and Home keep the whole read. Held by `lib/admin/__tests__/statsLiveRoute.test.ts`. | Small | Safe |
| 3 | **One live list.** Built at the same word. The Map view's Now shows Live's own rows and card (`LiveReaderList`, `ReaderCard` in `TrafficViews.tsx`), in place of its list that gave the address, "Direct, Website, phone" and seconds since the last ping; a reader's point on its map opens the card too; its heading keeps the count ("Who is on the site now · 5"), and while the reads fail it says "Not updated since ... · trying again" over the rows, as Live's count does. Walked in `app/admin/live-preview?tab=map`; held by `lib/admin/__tests__/liveLists.test.ts`. | Small | Safe |
| 4 | **The place lookups and privacy.** Built at his word (2026-12-14: "yes drop ip-api.com"). When Cloudflare does not say where a reader is, their internet address went to ipwho.is, then to ip-api.com over plain http, unencrypted (`lib/analytics/geo.ts`), while the privacy page names only ipwho.is. ip-api.com is gone: the lookup is ipwho.is alone, over https, and a visit it cannot place is kept without a place. Held by `lib/analytics/__tests__/geoNoPlainHttp.test.ts`. Still his: the privacy page never names Cloudflare, which places most visits (its wording is his). | Small | Some risk, accepted: fewer readers placed when ipwho.is fails |
| 5 | **How long visits are kept.** The visit rows are kept with no end today. A limit (13 months, say) is SQL for his yes and a line on the privacy page. | Medium | Some risk: old rows are deleted for good |

Built for the drawing, on the branch:

- the words, in `lib/admin/liveWords.ts`;
- the Live tab in `TrafficViews.tsx`;
- the map's `liveNow` setting in `components/admin/map/HeatMap.tsx`: the card's one figure, "How they came", and the legend's "Readers";
- the points' names.
