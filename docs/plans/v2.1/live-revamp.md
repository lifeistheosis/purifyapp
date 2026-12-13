# Live, revamped

His word, 2026-12-13, with three screenshots of Traffic, Live: "lets revamp this systems design."

Where it is: the admin's Traffic, Live (`#tab=traffic-live`). Drawn in `/admin/live-preview` on made-up readers, in large cities, never the readers his screenshots showed (the repository is public). Pictures: `live-revamp/1-phone.jpg` (the list, a reader opened, a failing read) and `live-revamp/2-computer.jpg`. Nothing is live until his yes.

## What was wrong

Found in his screenshots, then in the code (`components/admin/tabs/TrafficViews.tsx`, `app/api/admin/stats/route.ts`):

- **"Now" was never said.** The count is readers with a page open in the last 90 seconds, but the screen did not say so.
- **The time on a row ("30 min") had no word.** It was the time since the visit began, beside a count of readers here now, and it was the reader card's "On Purify for" again.
- **Pages were addresses**, split into words: "Saints / victorinus of pettau / on the creation of the world".
- **Facts stood twice:**
  - the country code beside the country;
  - a country card's "visits" beside "on the site now", the same number;
  - the map's shading beside its points, the same count;
  - the time on a row and on the card.
- **Rows moved on every ping.** They were ordered by the last ping, which every reader sends every 20 seconds.
- **A failed read looked like an empty site** ("No one is on the site right now"), and rows that were no longer being refreshed never said so.
- **The legend said nothing at live numbers.** Its five steps mean one to five readers in one country.
- **Readers with no place** counted in the header and appeared nowhere else.
- **Every point on the map was named the same** to a screen reader.
- **One reader opened in a pop-up** over the list.

## The drawing, and why

1. **One heading: "5 reading now", with what "now" means under it: "A page open in the last 90 seconds".** The count is the first thing he looks for. The quiet line answers "is this live?" once, in the text standard (one heading, one quiet line).
2. **A row is the page by its name, then place · device · stay: "Athens, Greece · Website, computer · for 29 min".**
   - What they read comes first, because it is what the screen is for: its own sentence says "and what they are reading".
   - The stay says "for", so it cannot be read as "last seen".
   - Each fact is said once: a city and its state in the United States, a city and its country elsewhere.
3. **Newest arrival first.** A row stays put while its reader reads, instead of moving with each ping.
4. **A row opens in its own place** (the admin's calm rule 3), not in a pop-up. It shows:
   - the full place, when the row's was short;
   - how they came, in plain words: "Came straight in", "Came from Google", "Opened the app";
   - "Earlier this visit": the pages before this one, with their times. The page they are on stands in the row above, so it is not said again.

   The same tap closes it.
5. **"Where": one line of countries, then the map with the readers' points alone.**
   - The line reads like "United States 2 · Australia 1 · Canada 1 · Greece 1", and adds "1 with no place" when a reader has none, so it always adds up to the count.
   - The shading and its legend said the points' count again, so they go on Live; the other maps keep them.
   - A tap on a point opens that reader's row.
   - A country's card says once how many read there now ("reading now, 40% of all"), with its regions, how they came and what they read on.
6. **A failing read says so: "Not updated since 6:11 PM · trying again".** The live dot goes plain grey and the rows stay. Before, a failed read showed an empty site.
7. **On a computer the map stands beside the list; on a phone, below it.** Phone first: the list is the point, and on a computer both fit.
8. **The privacy line once, at the list's foot: "Pages opened are counted, never a name."**

Kept, by the binding rule (`docs/plans/admin-levels-rework.md`: Live "loses no figure, no row and no field"):

- the count and each reader's place;
- their device, how they came and how long they have stayed;
- the pages in order;
- the map, and each country's card.

"Pages this visit" is now the list of pages itself.

Checked: `node scripts/mock-check.mjs` rules clean on the phone (the list, a reader opened, a failing read) and on a computer. The map is named as one that does not mirror (`data-mock-allow="mirror"`: its places stand where the world puts them). The walk taps a row open and closed, opens a reader from its point, and fails the reads. `lib/admin/__tests__/liveWords.test.ts` holds the words.

## The system, after his yes

| | What | Size | Risk |
|---|---|---|---|
| 1 | **Pages by their names.** The server names each reader's page, and the pages before it, from the site's own index: a saint, a work, a prayer, "John 3", or the kind of screen. The address is read only for a page with no name. | Medium change | Safe: the admin only |
| 2 | **Live reads only what it shows.** Every 5 second read also fetched Saints' counts and four figures Live never shows. | Small | Safe |
| 3 | **One live list.** The Map view's Now list takes the same rows, in place of its own. | Small | Safe |
| 4 | **The place lookups and privacy.** When Cloudflare does not say where a reader is, their internet address goes to ipwho.is, then to ip-api.com over plain http, unencrypted (`lib/analytics/geo.ts`); the privacy page names only ipwho.is. Drop ip-api.com, or keep it and name it. | Small | Some risk: fewer readers placed when ipwho.is fails. The privacy page's words are his. |
| 5 | **How long visits are kept.** The visit rows are kept with no end today. A limit (13 months, say) is SQL for his yes and a line on the privacy page. | Medium | Some risk: old rows are deleted for good |

Already built for the drawing, on the branch:

- the screen above: `components/admin/live/LiveReaders.tsx`, and the Live tab in `TrafficViews.tsx`;
- the map's quiet mode (`quiet` on `components/admin/map/HeatMap.tsx`);
- the points' names;
- the words (`lib/admin/liveWords.ts`).
