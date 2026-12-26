# Search Console's report, fixed (2026-12-19)

His word in the overseer's chat, on Search Console's page of why pages of purifyapp.net are not indexed: "let's fix these" (959 alternate page with proper canonical, 854 page with redirect, 67 not found, 23 excluded by noindex, 2 blocked by robots.txt, 1 soft 404, 670 crawled not indexed). The overseer had checked the sitemap's addresses (all 200, self-canonical, no noindex) and robots.txt (only /api/ and /admin).

## What a crawl found

A crawl of a build of the live code (`main` 440c63c3b), as a search engine walks it: every address in the sitemap, every link on every page, every link's target (2,497 pages).

- **No link to a missing page** in the pages themselves. Search Console's 67 "not found" are addresses it remembers from elsewhere (older versions, other sites); its exported list is needed to send the moved ones on.
- **The soft 404:** any made-up address under `/prayers/` or `/prayers/learning/` answered 200 (the section's loading outline fixes the status before the page can say it has nothing), with a noindex Next adds, so it also counted among the noindex. Live: `/prayers/not-a-prayer` 200.
- **One link through a redirect, on every page:** the footer's Jesus Prayer, `/prayers/jesus-prayer`, which redirects to `/prayers/learning/jesus-prayer` (already mended on the 2.1 branch in e6fc1b46a, not yet on the website).
- **The sitemap missed 245 pages** in their own right (each its own canonical, never noindex): most of the prayers, every lesson, the Hours, the reading room, Theology's topics and paths, the reading plans, The Fathers on, the saints' webs, the catechism. It listed each Bible book's first chapter twice.
- **The 22 noindex pages are the shop**, all of it: `app/(app)/shop/layout.tsx` says "robots noindex stays until launch (flip alongside the flag when the store goes public)", and the store is public. Left for his word (below).
- The canonical, redirect and robots rows are the site working as meant. Crawled not indexed is a matter of content.

## What is fixed (on the 2.1 branch, 83431380e; for the website, `keep/seo-fixes`)

- `lib/seo/unknownAddress.ts`: a made-up prayer or lesson answers a true 404 before anything renders, as the saints and the councils already did; every real prayer, lesson and section page is held by its test, and the section's own pages are held to its folders. Redirects run before the proxy, so `/prayers/rope` and the rest still redirect.
- `app/sitemap.ts`: each missing section read from the list its pages are made from; each Bible book's first chapter once. 2,469 addresses, each checked on the build: 200, its own canonical, not noindex.
- The footer's Jesus Prayer links the lesson directly (the website's branch only; the 2.1 branch had it).
- A saint page's "let us know" linked `/contact`, which the website never had (a sheet, so no crawl could see it); it goes to the contact form now (`websiteHref("/support/contact")`, as the shop's policies do).
- **The check:** `lib/seo/__tests__/internalLinks.test.ts` reads every address the code and the data write whole and holds it to the app's routes and files and to next.config.ts's redirects; `sitemap.test.ts` holds the sitemap complete and once each; both, with `unknownAddress.test.ts`, run on every push of code (`scripts/push-guard.mjs`, "links and sitemap"). On the website's branch it failed on the footer's link before the fix, as it should.

Checked after: the crawl again (no link to a missing page, no soft 404, no link through a redirect; 7 indexable pages outside the sitemap, each on purpose: signing in, the journal, the contact form, two text files), the SEO tests (112), typecheck, eslint, the push guard's tests.

## Open, for his word

1. **The shop in Google.** Open the storefront (the shop, its categories, its products) to search, keeping orders, messages, requests and selling hidden; a made-up category then answers 404 as the rest do.
2. **The 67 not found.** Search Console's exported list, to send each moved address to where it went.
3. On the website at the next round's push.

## Looked at again, 2026-12-24

His word, with two pictures of the report: "I want to make sure we did it ... I
remember there was issues with like the kitchen still showing up, etc. ... we're
gonna get all this fixed so that Google pushes out our site better."

**It was done, and it is live** (fd4b77928, 74687d576, bd90ab1d9 and c321db4a4 are
on `main`). Read on purifyapp.net the same day: the sitemap names 2,501 addresses,
none twice, none of the kitchen; 90 taken from it at random all answer 200, each
its own canonical, none noindex; `/kitchen`, `/kitchen/new` and `/recipes` answer
404, and so do made-up addresses in every section but one.

| Google's reason | First report | Now | What it is |
|---|---|---|---|
| Alternate page with proper canonical tag | 959 | 925 | As meant: a copy that points at the real page |
| Page with redirect | 854 | 854 | As meant: an old address that leads to the new one |
| Excluded by noindex | 23 | 23 | As meant: kept out on purpose |
| Blocked by robots.txt | 2 | 2 | As meant |
| Crawled, currently not indexed | 670 | 738 | **The one that matters:** Google read it and did not keep it |
| Not found (404) | 67 | 80 | Mostly pages that are gone; a moved one can be sent on |
| Soft 404 | 1 | 1 | Below |

"Failed" beside the 925 is no fault: there is nothing in them to fix, so "Validate
fix" is not pressed for the rows that are as meant.

**What is left:**

1. **Done in 2.1 (2026-12-26): the shop's made-up addresses.** They answered 200 with
   "Icon not found" or "Store not found" (`/shop/icons/x`, `/shop/x`, and
   `/shop/category/x`). The pages themselves now answer a true 404, and only when the
   shop's database has answered: while it does not, a real icon is never told gone.
   On the live website after its push:
   `node scripts/search-engine-walk.mjs https://purifyapp.net`.
2. **The 738.** The report's own list is needed (the row, then Export). Then, for the
   sections it names: what only Purify has at the head of the page, a title of its
   own, and links to it from the strong pages. Medium; the Bible's chapters are more
   than half of the sitemap (1,363), and their text stands on many other sites.
3. **The 80.** The same export, to send each moved address to where it went.
4. **The front page.** Its title is "Purify, Orthodox prayer, calendar, and
   Scripture": it never says "app". That waits for the front page's redesign, the
   words his to approve. **Done in 2.1:** the page tells Google that Purify is an app
   (`appJsonLd`, `lib/seo/jsonld.ts`: free, Android and iOS, both stores, and no
   rating, since Google forbids one gathered elsewhere), and its heading stands once.
5. **Watch it** on Mondays, with the leaderboard's pictures (`leaderboard/README.md`).

## What people come from Google for (three months to 2026-12-24)

His picture of Performance, and his word: "a lot of our traction actually comes
from the ... anthem lyrics. So this is why I stress on getting a lot of tunes on
the site ... And that will bring a lot of traction."

The ten searches with the most clicks give 565 clicks, and 518 of them (92%) are
one song, The Prayer Rope Anthem: eight of the ten ask for it, five of those with
the word "lyrics". Those eight were shown 1,704 times and clicked 30% of the time.
The other two are our own name ("purify app" 25, "purify orthodox" 22). There are
854 searches in all; the list is his to export.

**What follows from it, for his yes:**

1. **"Lyrics" in each chant's title and description.** None of the six says it: the
   song's page is "The Prayer Rope Anthem | Purify". Small and safe.
2. **More tunes, chosen by what is searched.** Ten were planned for 2.5, two of them
   chosen (`chants-pre-lent/`). For the other eight, hymns whose words belong to
   nobody, with the words as sung, how they are said, and the English: Christ is
   Risen; Rejoice, O Virgin; O Gladsome Light; the Cherubic Hymn; It is Truly Meet;
   To Thee, the Champion Leader; the Hymn of Kassiani; Let My Prayer Arise. The
   export decides the order. Pascha is 2 May 2027: Kassiani and Christ is Risen are
   up some weeks before it.
3. **The song's page leads on.** Opened on a phone the same day, it has no link of its
   own, only the menus: our most visited page from Google is a dead end. One line to
   the prayer rope itself, since someone who looks for its song is one step from
   praying with it, and one to get the app.
4. **The risk:** nearly all of this rests on one contemporary song that is not ours.
   If its holder asks for it to be taken down, it goes with it. The old hymns are the
   answer to that as well.

## The whole export, read 2026-12-24

He sent every file of Performance: 33 days, 20 November to 22 December (nothing is
kept from before), 967 clicks from 13,616 showings.

- **The song's page: 810 clicks, 84%.** The front page 98. The other 702 pages shown
  have 59 together.
- **It is fading.** Clicks a day by week: 14, 31, 45 (4 to 10 December), 30, and 26 in
  the last five days.
- **71% of the clicks are from outside the United States** (Germany, Brazil and the
  Philippines lead), and 80% are on phones.
- **Our other five chants have one click between them.** Agni Parthene, Psalm 117 and
  the Terrifying Judgement have never been shown once, though they have been up since
  29 November, 17 November and 6 December. Read on the live site the same day: each is
  its own canonical, none is noindex, and the words stand in the page. Google has not
  taken them up.
- **The export cannot choose the hymns**, as the overseer had told him it would: it
  lists only searches we were shown for. One hymn is in it: "akathist to the most holy
  theotokos", 9th or 10th.

Where Google already tries us, on its fourth and fifth pages, with no click yet:

| What is searched | Ways of asking | Shown | Mean place | Our page |
|---|---|---|---|---|
| The Jesus Prayer | 63 | 354 | 42 | `/prayers/learning/jesus-prayer` |
| Prayer for today, of the day | 66 | 309 | 44 | `/prayers/today` |
| The Orthodox calendar, fasting, today's feast | 48 | 94 | 46 | `/calendar` |

On its first page, shown often and hardly clicked, so their titles and descriptions
are the thing to mend: Photius's Bibliotheca (326 shown, none), About (226, none),
Essence and energies (218, 1), the hesychast councils (198, none), the Great Catechism
(176, 1), the Great Schism (164, 1). And for "purify app" we stand 4th.

**The order it gives:**

1. "Lyrics" in the six chants' titles: **live 2026-12-24, 18:37 UTC**. Now he asks Google
   to read the five pages (Search Console, the address at the top, Request indexing).
   Google says it can take from a few days to a few weeks, and asking twice does not
   hurry it. Look again about a week after he has asked.
2. When they begin to be shown, the hymns of `chants-list.md`, in batches, each batch
   watched before the next. Forty-five pages Google does not show would bring nobody.
3. The Jesus Prayer, today's prayer and the calendar: what Purify is for, and searched
   far more widely than any one hymn.
4. The titles and descriptions of the pages shown and not clicked, and "app" in the
   front page's title.
5. On a chant's page, a button that copies the words: people ask for "lyrics to copy and
   paste", and the song's Arabic in Latin letters.

## Which of our pages Google has shown, 2026-12-24

He sent the page-indexing report's export the same evening. It holds the totals alone
(925, 854, 80, 23, 2, 1 and 738, as in his pictures), not the addresses: those come from
inside a row (the row, then Export). Asked of him: "Crawled - currently not indexed" and
"Not found (404)".

Until then, the sitemap laid beside the 33 days of Performance: **681 of our 2,501 pages
were shown at least once, 1,820 never.**

| Part | Pages | Shown | Never |
|---|---|---|---|
| Bible chapters | 1,362 | 74 | 1,288 |
| Works of the saints and Fathers | 384 | 194 | 190 |
| Saints' own pages | 352 | 207 | 145 |
| Theology | 60 | 20 | 40 |
| Walkthroughs | 44 | 9 | 35 |
| Prayers | 34 | 21 | 13 |
| Shop | 22 | 0 | 22 |
| Topics, apologetics | 30 | 6 | 24 |
| Chants, with their list | 7 | 3 | 4 |
| History, councils | 100 | 90 | 10 |

- **Never shown is not the same as refused**: Google may hold a page and find no search
  for it. The row's own list says which were refused.
- **The Bible is two thirds of them and the least of the worry.** Its text stands on
  thousands of sites; what is ours there is the Fathers' notes beside it.
- **Worth winning:** the saints' pages, the Fathers' works, theology and prayers.
- **The shop.** Written here first as "new, not refused", and wrong: its pages answer,
  but Google finds nothing in them. See the next section.
- "Failed" beside the 925 is no fault, and "Validate fix" there does nothing useful.

## The lists inside the rows, 2026-12-24

He sent both. They change the picture.

**"Crawled, currently not indexed", 738:** only **303 are pages of ours**, 264 chapters of
the Bible and **39 others**. The other 435 are not pages: 154 links of the calendar's days
and months, 132 script files, 48 old searches (`/bible?q=`), 36 sign-in links, and
pictures and timing files.

**"Not found", 80:** 70 are script files of past updates; 4 answer again (the campaigns,
St Theophilus); 5 are nothing (`/$`, `/mo`, `/kitchen/new` and two addresses that were never
pages). **One is real:** `/saints/nektarios-of-aegina/apolytikion-and-the-rule-of-life`, a
page that was taken down and that Google still asks for (22 December).

Tried and ruled out: the 39 answer, weigh and load like the pages Google shows, and a page
keeps its words when its old script files are gone (four pages, on the live site).

### What is wrong, in order

1. **Google cannot see the shop.** Its pieces are fetched from `/api/shop/catalog/`, and our
   `robots.txt` shuts all of `/api/`. Drawn with that shut, every product says "We couldn't
   reach the shop. Check your connection and try again.", and the page itself holds 7 to 18
   words, no price and no facts for search engines. Shoppers see it whole. Until it is
   mended he does not ask Google to read `/shop`. The mend: open `/api/shop/catalog/` alone
   in `robots.txt`, and write each piece's name, price, words and picture into the page on
   the website, with the product facts search engines read.
2. **Our sitemap says every page changed today.** All 2,501 carry the moment of the last
   update (`app/sitemap.ts`, `now`). Google: it "uses the lastmod value if it's consistently
   and verifiably accurate". Ours is not, so nothing tells it which pages are new: 38 of the
   39 were last read before 2.0 came to the website on 28 November, some in July. The mend:
   each page's own date, kept in a file that changes only when the page's words do.
3. **The calendar is handed over empty.** One word outside the menus; the feast, the fast and
   the month are drawn in the browser. The mend: today's feast, fast and readings in the page
   itself.
4. **Dead ends.** Sign-in links, old searches and the calendar's day and month links are read
   again and again. The mend: `robots.txt` shuts `/signin`, `/bible?q=` and `/calendar?`, and
   St Nektarios's old page leads to his own.

All four are small to medium and safe: nothing a reader sees changes, and the apps are not
touched (their export has no search data).

**Built 2026-12-24, at his "this is all fine", on the branch; they go live with 2.1.** What changed
from the four as written above:

1. The shop's pages carry the pieces themselves (`lib/shop/answers.server.ts`, `shopSeed`), so
   `/api/` stays shut whole. Walked with the shop's addresses shut to the page, as they are to
   Google, and with no scripts at all: every piece stands, 300 to 400 words where there were
   about 15, with its price, pictures and stock as Google reads a product. Its reviews are not told
   to Google: the admin can enter one by hand, and only buyers' own may be.
2. 801 pages have words of their own and carry their own day, from our history back to May; the
   other 1,705 carry no day, which is better than one that is not true.
3. The calendar's page carries the day it is drawn for, New York's; a reader whose own day is
   another never sees it.
4. As written.

After it is live: ask Google to read `/shop` and `/sitemap.xml` again, then the list below.

### An idea it gives

**A page for each day of the year** ("January 7"): its saints, feast, fast and readings. The
Orthodox calendar is one of the three great searches, and today every day of ours counts as
one page, the calendar's. What such a page would say stands in our data already.

### For the 39, after the mends

Ask Google to read again, about ten a day, the ones people search for: the papacy, the
filioque, penal substitution, theology, apologetics, St Paul, St John the Theologian, St
Anthony, St Cyprian, St Paisios, Chalcedon, On the Incarnation. The Divine Liturgy was read
on 22 December and passed over as it stands, so it wants work, not asking.

## What to press, 2026-12-25

His word, with two pictures of the report: "can I validate fix on these?" **Not before 2.1 is on the website, and most
of them never.** Google's help page: "If you missed a fix, validation will stop when Google finds a single remaining
instance of that issue", and it needs no asking: it "updates your instance count whenever it crawls a page with known
issues, whether or not you explicitly requested fix validation". A "Failed" costs nothing.

| Reason | Press it? | Why |
|---|---|---|
| Alternate page (says Failed) | Never | As meant. Google: "there is nothing you need to do" |
| Page with redirect | Never | As meant: old addresses that lead to the new ones |
| Not found (404) | Never | 70 of the 80 are files of past updates, gone for good. The one real page is sent on with 2.1 |
| Blocked by robots.txt | Never | As meant. **It grows after 2.1**: sign-in links, old searches and the calendar's day links move here |
| Excluded by noindex | **After 2.1** | Most likely the shop, as Google read it before 19 December |
| Soft 404 | When its address is known | One page; asked of him |
| Crawled, currently not indexed | No | Google's choice, not a fault. After 2.1, ask it to read the best pages again by hand (the list above) |

**The noindex row.** Written above as "kept out on purpose", which is true only of the basket, the orders and the like. Read
on the live site the same day: all 22 shop pages in the sitemap say "index, follow" (since bd90ab1d9, 19 December). They
are still handed to Google nearly empty until 2.1, so it is not asked to look before then. When it is live: at the top of the
report choose "All submitted pages", so that only the sitemap's pages are asked about and the private ones cannot fail it,
then that row, then Validate fix.
