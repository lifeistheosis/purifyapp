# 2.1's website, early

**Where it stands: live since 11:32 UTC on December 26** (`42519554e`, with the new front page on top of it, `327ec1ce8`). Every check passed on this very tree, and the fresh checker said yes to it. What was seen on the live site: "Live", at the end. Ven asked for it in the Overseer's chat at about 05:39 UTC: "can we make all the desktop changes live?", and typed there at 09:16 UTC: "put it live once both checks pass". The two are this one's fresh checker and the one on the website's new front page, which goes up on top as a second commit (`../suggestions/notes/15-front-page/README.md`). The Overseer pushes both. No migration. **The way back is `7d9bcae92`.**

It takes the place of the website planned for December 29, and tells nothing of 2.1 before January 1.

**It must be live before 11:00 UTC on December 30.** With it the letter that the free week ends goes out by itself, at 11:00 UTC on December 30 and 31, and its button leads to /pricing, which sells to a reader on the free week only with this update. While it is not live no such letter goes: the switch in `main`'s code is off.

## The tree, and how to make it again

`f77c718bd6ab322f31cab08388bc411080761d12`, one commit on `main` at `7d9bcae92`. It is the branch at `0a87325e9` (Updates' word that its list is in) with ten later commits, less one patch of this folder.

```
git fetch origin ccr-07896cf2-bo0afd main
W=$PWD/docs/plans/v2.1/website-early
git worktree add --detach ../early 0a87325e9 && cd ../early
git cherry-pick -n 0c92ecea3 c10175856 2bd4a64aa 01b4c2414 6a52929df 4f0778e36 858a52a9e 90bb5ba07 c2a18fae6 2dc8d991f
git apply -R --index $W/two-prayers.patch
git write-tree                                    # f77c718bd6ab322f31cab08388bc411080761d12
git commit-tree $(git write-tree) -p 7d9bcae92 -F $W/message.txt
```

| Commit | What it adds to `0a87325e9` |
|---|---|
| `0c92ecea3` | The footer's five places, at his yes of 05:54 UTC |
| `c10175856` | The footer's last line says 2.0 until January 1. It said 2.1 on every page |
| `2bd4a64aa` | Until January 1 What's New and the bell say 2.0's line in every language, not in English alone |
| `01b4c2414` | The calendar is never empty for a reader far from New York, and /pricing keeps "Sign in" when the shop does not answer |
| `6a52929df` | The test that the calendar's mend left red |
| `4f0778e36` | The free week's letter: its switch is on, at his yes of 08:08 UTC |
| `858a52a9e` | What the first check found worse than today: small print that was cut or broke sooner, and the price panel that covered half a small phone |
| `90bb5ba07` | What the second check found: Keep Plus never comes over an open menu, a minute between two windows holds through a reload, and its day stands in one piece. "Yearly" is whole on a phone; it is cut there today in 14 languages |
| `c2a18fae6` | The day of four pages in the sitemap, which the push guard asks for |
| `2dc8d991f` | One line of `90bb5ba07` stands in another file, where a test of the whole suite can read it. No screen changes |

## Held back: one thing

**The two prayers** (after Communion, for the departed), with their rows in the prayer book, in search and in 2.1's own notes. They wait for his own typed yes. Their two addresses answer "not found", as on today's site. `two-prayers.patch` puts them back in one step, on this tree or on `main` after it: `git apply --index docs/plans/v2.1/website-early/two-prayers.patch`.

Two things were held back at first and are in now, at his words in the Overseer's chat: **the privacy page's sentence** with the account's memory of what was seen ("yes to the privacy line", about 08:01 UTC), and **Keep Plus** with its letter ("yes to keep plus", 08:08 UTC). Not on the branch, so not in it: the January fasts and the two chants.

## What is in it, and his yes

| Where | What a visitor sees | His yes |
|---|---|---|
| Everywhere | One name for each page wherever a link leads to it. The footer in five groups, with the five places it lacked. No small print under 13 px. One top bar on a phone's browser. A page arrives whole and a tap is answered at once. One line when a part does not load, never an error page. Windows that open by themselves wait their turn, a minute apart | Notes 5 and 50; the fifty, 4 and 45; batches 2 and 7; December 26, 04:42 and 05:54 UTC |
| Discover | Twelve tiles, each with its own picture, Start here and Find a parish among them. Arrange with names only | Note 46; December 24 |
| Find a parish | "Come with me on Sunday" | December 24, "yes to all three" |
| Front page | "New" as a plain word | December 26, 02:48 UTC |
| What's New | Drawn again. It still tells 2.0 | December 26, 01:56 UTC |
| Calendar | It comes with its day, and a fast's line never repeats its title | Notes 42 and 43; batch 5 |
| Today | The fast once, the count to Pascha only from the Triodion, no streak of zero, a cross in place of the back arrow | The fifty, 11, 12, 19; batch 1 |
| Bible | "Before you read" the first time only, "Discussed in Community" in one row, no chapter strip in the phone's sheet | Batches 4 and 8; the fifty, 21 |
| Prayers | Space begins a prayer on a computer, and each press goes on. Save and Saved. The source once. No "Planned" lines. A rule and the rope end with the new finish, with no light | Notes 2, 5, 23, 48; batch 3; the fifty, 26; December 26, 02:37 UTC |
| Saints | Ask for writings at the foot, years alone on the web card | Batches 5 and 6; the fifty, 37 and 38 |
| Reading, History | One search field | The fifty, 10 |
| Shop | A piece comes with its price and its parts. A piece that is gone says so | Notes 39 and 42 |
| Community | Ask a Priest only while a verified priest answers, no "Share a line", badges not yet earned are faint | The fifty, 31, 32, 34 |
| Plus | Plans and prices before any sign-in, and what stays free. **Keep Plus** for a reader on the free week: the plans and the day it ends, a button on the plan's page, one window in its last 48 hours, and the letter | The fifty, 41 and 44; December 26, 08:08 UTC |
| Privacy | One new sentence, in English and German. A signed-in reader's account remembers which new things they have seen | December 26, about 08:01 UTC |
| New to read | "The canon of Scripture", the building of Hagia Sophia, the conversion of Georgia. No priest has read them yet, and the pages say so | December 18 |
| Behind it | The app's words in all 21 languages. Search engines are told what is there. The Windows app and the Portuguese Bible come from our own site. Old addresses lead on | Notes 39 and 45 |

## What each check said

On this tree, December 26. Where an earlier cut was walked, it says so.

| Check | What it said |
|---|---|
| The website's build, from nothing | Passes |
| Migrations | None: nothing under `supabase/` differs from `main` |
| Typecheck, lint | 0 errors |
| The whole unit suite | 18,760 pass, 10 are skipped, none fails |
| `apps-compat.mjs` | 1.9 and 2.0 are served. No streamed file is missing or changed (1,150 and 1,196), every address they call has its route, and who may call is as wide. The routes that changed were read against the builds' own code (`../apps-routes.md`, last section): they keep working |
| `private-check.mjs` | Nothing, in 144,000 lines added |
| `page-dates.mjs --check` | All 801 are true |
| The push guard | In a rehearsal under another branch's name every check passes. Under `main`'s name it refuses without his word, as it should |
| **Four clocks**: today, December 29, the last half minute of December 31 in New York, January 1 | Eight kinds of reader, 192 pages opened at each. Before January 1 nothing of 2.1 is told: no tour, no red mark, no "2.1 is here", and the footer says 2.0. The account is told nothing of it. On January 1 all of it opens by itself |
| **Keep Plus**, nine kinds of reader at six moments, on a phone and a computer | Only a reader on the free week sees the line, the button and the window, and the window only from 04:59 UTC on December 31. After the week it is all gone. The walk stops at the store's door |
| **The letter**, the daily job on a database of its own | One on December 30, and one on December 31 to who came back in between. None twice, none from December 26 to 29 or after January 1, none to anyone without a free week. `../free-week/rehearsal.test.ts` |
| `reader-errors-walk` | Every one holds |
| `page-names-walk` | Every link opens a page that wears its name. 21 languages on the first cut; English, Arabic, Urdu, German and Russian again on the last |
| `search-engine-walk`, `space-walk`, `picture-tabs-walk` | Pass |
| Every address of today's sitemap and the ones none names, on both sites (2,530) | 11 answer otherwise, each on purpose: five old ones lead on, four pages are new, two shop addresses that show nothing now say so |
| Accessibility (axe), 125 pages on a phone and a computer | Nothing worse than today |
| Arabic and Urdu, 98 pages in each on a phone | Nothing worse than today |
| The old smoke tests | 9 of 75 fail: seven of them on `main`'s own code too, and two that behave alike on both. They look for words that have changed since. A tenth failed once on the busy machine; alone it passes five times of five, and today's site fails it two of five |
| The app's export (Android) | Builds from this tree: 80.0 MB of the 85.0 allowed |
| The shop's till | With a made-up key and nothing pressed, a piece comes with "Add to cart" in the page. Today it shows only once the page's script has run |
| **The fresh checker**, at max effort, three rounds on three builds beside today's site | **Yes.** Nothing is broken, and nothing of 2.1 is told before its day. Seven small things are a little worse than today, and it would hold the site back for none of them: `checker.md` |

The last build was held against the one the checker walked: 2,526 addresses, the same to the letter, but for the second in which `/api/packs` was made.

## Not yet tried on his phone

The website takes a version once he has tried it there (`.claude/rules/release.md`). He asked for this one himself, so it does not stop it. Test build 118 was his last, and these came after it:

- the pages' names and the footer with its five new places
- Space on a computer, and the end of a rule and of the rope with no light
- windows that open by themselves, one at a time
- What's New drawn again, and the one top bar
- what is said when a part does not load, or with no signal
- the 20 other languages' new words, and the mends in Arabic and Urdu
- Keep Plus: he has seen its pictures, not the thing itself
- the account's memory of what was seen

## Not checked

- Safari and Firefox, and a real phone. All of it was walked in Chrome's engine.
- A real account, a purchase, and Stripe's own pages: each walk stops at the shop's or the store's door.
- The shop's own settings (free shipping from a sum, the set's saving): they need the server's key, which no machine here has. They come through the same code as today and are asked again at once. **After the push, open one piece and see its price and Add to cart.**
- A letter truly sent. The daily job was rehearsed on a database of its own, with a clock.
- purifyapp.net itself, after the push: `node scripts/release.mjs live`, `node scripts/chants/probe-live.mjs` and `node scripts/search-engine-walk.mjs https://purifyapp.net`.

## So by design, until January 1

- 2.0's red marks and "Take the tour" go away, and 2.1's do not come yet. A first visit between the push and January 1 gets no marks on the day.
- Who opens the browser's tools can read it already: 2.1's words lie in the scripts, its pictures at their own addresses, and the number 2.1 in `/api/packs` and in the service worker's name. None of it stands on a screen.
- Community's tabs stay grey while the website is asked whether a verified priest answers, four seconds at most.
- The free week's reader sees the line with the day it ends inside the price panel, which then covers a little more than half of a small phone. He said yes to that picture.

## Live

**11:32 UTC, December 26, 2026:** `327ec1ce8`, pushed at 11:18 at his "put it live once both checks pass" and "put it live when it passes". The build took thirteen and a half minutes. Seen from here on purifyapp.net, with Chrome's engine:

| | What was seen |
|---|---|
| The pages | 29 addresses answer, 27 made-up ones say "not found", the old ones lead on. Eleven pages, most of them on a phone and on a computer, and the front page at five sizes: no error of the site's own |
| The front page | By eye at 375 by 553, 390 by 844, 768 by 1024, 956 by 440 and 1440 by 900. Its first words go through all five. Nothing stands over it for half a minute, and the welcome opens at the tap |
| The apps | 57 fixed addresses, asked as each app asks, before the push and after: every answer is the same, and one address is new. Every installed build finds its chants |
| Signing in | A made-up address is refused in plain words. Google's button leads to Google, Apple's to Apple |
| The shop | The bracelet has its price and "Add to cart" |
| 2.1 | What's New says nothing of it |
| Search engines | One heading, the sitemap whole, made-up addresses refused |

**Not seen from here:**

- **The monthly and yearly prices on /pricing.** The site sends the right public key, and this machine's own connection puts a secret one in its place, which the service refuses (its code 7723). So the page here shows the gift's price alone. **He looked himself, and they show** (his word in the Overseer's chat, 11:42 UTC the same day: "Yes, prices show").
- A real account, a purchase, a letter truly sent, Safari, Firefox and a real phone.

A thin upright line at the right of a computer's picture is the test browser's alone: it hides the scroll bar and keeps its place empty. With a real one it is gone.

**The way back**, tried and not needed: `git commit-tree 7d9bcae92^{tree} -p 327ec1ce8` makes a commit that is the website of that morning, with no migration to undo.

## The top bar, the same day

**17:16 UTC, December 26, 2026:** `5002467f2`, seven files, pushed at 17:09 at his "put the top bar live once the checker says yes" (his note 63: "ensure the top bar comes in smooth"). A fresh checker sent it back three times and then said yes.

- **What it does.** On the front page and the EIKON store the bar's ground comes in with the page and goes out the same way. On every other page it covers at once, so no word is read through it.
- **Seen on the live site:** the bar at five sizes on the front page, the Bible and the shop; the title never readable behind the names at his own size (once, for one frame of 17 ms, at 1536 by 730); the store both ways in Light and in 2026 Christmas, on a computer and a phone, never more than 22 of 255 in a frame, where it was 196; 21 pages by eye; the apps' 57 addresses, every answer the same; the chants; what a search engine is told.
- **Not seen:** Safari itself (its engine on Linux was tried, and Firefox), a real phone, pages of a signed-in reader.
- **The way back:** `git commit-tree 327ec1ce8^{tree} -p 5002467f2`, at his word.
