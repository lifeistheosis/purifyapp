# 2.1's website, early

**Where it stands: the tree is cut, and it is checked for the last time (December 26, 09:30 UTC).** Ven asked for it in the Overseer's chat at about 05:39 UTC: "can we make all the desktop changes live?", and typed there at 09:16 UTC: "put it live once both checks pass". The two are this one's fresh checker and the one on the website's new front page, which goes up on top as a second commit (`../suggestions/notes/15-front-page/README.md`). The Overseer pushes both. No migration. **The way back is `7d9bcae92`.**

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

Being run on this tree. The table comes with the checker's last word.
