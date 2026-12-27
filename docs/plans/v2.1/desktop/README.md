# Everything he said yes to, live on the website

His word, December 26, 2026, 22:54 UTC, in the Overseer's chat: "Can we launch like version 2.1 on desktop? Like make sure it's recent. Everything we already agreed on, make it recent. Especially that series of yes and no's we went through yesterday. Make sure all that's up live."

It takes the place of his earlier word for these ("build after December 29", `docs/plans/his-notes/all-in-2026-12-25.md`) **for the website alone**. The apps' 2.1 stays as it was tried.

## What is live already

2.1's website is live since December 26 (`../website-early/README.md`): the new front page, Discover's pictures, the calendar, What's New drawn again, Keep Plus, one name for each page and the rest of its list. Two things look old on purpose: the website still says 2.0, and the bell still tells 2.0, so that the website and both apps open 2.1 on one day, January 1. **The Overseer's advice: leave those two.**

What he misses on his computer is what he said yes to on December 25 and 26 and nobody has built yet. That is this list.

## The rounds

Each round is one push to `main`, at his typed "put it live" in the Overseer's chat, one a day at most, and only after a fresh checker's yes on that very tree. A thing that is not ready waits for the next round and holds nothing back.

| Round | What | Whose | Before it goes up |
|---|---|---|---|
| **1, live since December 27, 04:36 UTC** (`46d83cb2c`) | The profile on a computer and a phone (note 31), with the star, the lilies and the tiles (54) | Updates | He sees where the page's name "Your account" stands, and the whole pack once more, as he asked. The clergy check reads the lilies' source; without it the lilies wait |
| | The shop's front page (note 4) | Shop | Its nineteen words are in every language already (counted December 26, 23:28 UTC) |
| | The small mends the branch holds since the last push | Overseer | |
| **2** | The notifications on a computer (note 67) | Updates | His yes on December 27, 01:36 UTC |
| | Discover's boxes (note 66), way B | Updates | His pick on December 27, 02:37 UTC |
| **2** | A new reader's first steps (note 26) | Updates | His yes to the whole way on December 27, 03:15 UTC. Every new reader passes here: its checker walks each path |
| **Its own round** | The rest of the front page (note 64) | Updates | His yes to the whole of it on December 27, 03:16 UTC. His yes to it as built, December 27, 06:55 UTC. Still to come: its checker, and his priest's word on the lines about the Church |
| | A chapter's own end | Commentaries | "Chapter read" is written in 21 languages; the pull onward must feel as it does today |
| | Ten saints, and the share button in the top bar (note 16) | Saint Additions | Their 20 other languages |
| | The gift's box and its email (note 6) | Admin | Nothing is sent before his typed yes to its words. It could serve the gifts of January 7 |
| **3** | Pray Together (note 49) | Updates | The largest. The privacy page before anything is counted, a priest on the icons and two prayers, the moderators ready. It opens to everyone at once, and one switch closes it |
| | A page for each day (note 44) | Theology | His priest on the fasts. Six new lines in 20 languages. Eight great feasts want an icon with its rights |
| **Live with round 1** | A Pro that was given is never read as one paid for (F-58, found by the gift's checker) | Admin | Its checker's yes, December 27, 04:09 UTC |
| **Small things, before round 2** | The heading over a saint's events in History, and two Theodoras told apart (`docs/plans/saints/saint-in-history.patch`); a reader who chose no name goes by their handle (`names/`) | Saint Additions, Updates | **Live since December 27, 06:19 UTC** (`two-small-live.md`), at his typed yes and the checker's |
| **Beside them** | Traffic on a phone, in the admin | Admin | |
| **At a typed yes each** | "My saint is not here" (32, one column), why members leave (8, one table), the leaderboard (36, two tables) | Updates, Admin | New SQL: each wants its own yes |
| **Later, 2.3** | The Reading Room (18) | Commentaries | Large. It is a version of its own |

**The bottom bar (note 65) is not here:** the website on a phone has none. It goes into the apps' next version.

## How it goes up without touching the apps' 2.1

1. **Nobody puts these on the branch before 2.1's build is named** (`../december-29.md`). Each builder works in a copy of the branch, and saves the finished thing in this folder: one patch, its record, its pictures. **A patch that a round lists is replaced only once `npm run typecheck` passes on the round's own tree with it:** checkers build from that file at any hour, and on December 27 one unfinished test stopped them all. Unfinished work is saved beside it as `<name>.unfinished.patch`. **And it goes on plainly:** where `round.mjs` says "by three ways", another chat's copy stops there, since it does not know the old file; `--recut` cures it.
2. **The website's tree** is made as the early one was: the branch's head, with the round's patches on it, less `../website-early/two-prayers.patch` while the two prayers wait. One commit on `main`. `node scripts/overseer/round.mjs docs/plans/v2.1/desktop/round-<n>.json` makes it from a file that names the commit and the patches, so the tree that was checked is the tree that goes up (tried on December 27: it made yesterday's live tree again, to the letter).
3. **The round's checker** works on that tree, built: every changed page on a phone and a computer, in Arabic, on the seven palettes; Keep Plus and `/pricing`; `apps-compat.mjs`, and every changed route read against the store builds and against 2.1's own code; nothing of 2.1 told before January 1.
4. **`main` is not taken into the branch before 2.1's commit is named,** or the apps' build would hold designs that no phone has tried. Right after, it is taken in, and the branch and the website are one again.

**The patches fit.** Tried on December 26, 23:19 UTC, laid one after another on the branch's head: 31, 32, 54, 67, 66, 26 (three), 49, the share button, the ten saints, the gift's two, Traffic, 8, 36, 65 and 64 all go on without a clash. One wants a hand: a page for each day in one file (`scripts/native-build.mjs`).

## December 29 comes first

On the 29th nothing of this goes up: that day is the apps' build, its gate and his walk. If the week's limit gets short, these rounds wait and the release does not.

## The risks

- **New designs go up in the days before a launch.** Each round is checked whole, one goes up a day at most, and the way back is one command (`node scripts/release.mjs back`). A fault found after the push is mended or taken back the same hour.
- **For some weeks the website looks newer than the apps:** the profile, the shop and Discover on a phone's browser will not match the app until its next version. That is how he wants it: the website gets each version first.
- **The week's limit** must last until January 1. He was told that and wants everything at work: "just keep going" (December 27, 00:27 UTC). So all of round 2 but the front page is being built at once, and the last fifth of the week is kept for December 29.

## After the rounds

The pages nobody has redone yet, ranked, with the faults found on the way: `old-pages.md` (his word, December 26, 22:48 UTC). Nothing there is drawn. The first step is one new page frame, drawn with Theology on a computer.

## Where each stands

| Thing | Builder | State |
|---|---|---|
| Profile (31, with 54) | session_01VuYTwbPjzfiNZ9Dumn4is4, Updates | **built** (December 27, 01:06 UTC): `profile/`, one patch. **His yes to the whole of it, 01:36 UTC, and its checker's yes, 03:53 UTC. Live since 04:36 UTC,** with the lilies' old drawing until a priest has read their source. Three small mends come after it, in round 2 (`profile/after-check.patch`) |
| Shop's front page (4) | session_01VuYTwcBezUJUUesbf9SGnD, Shop | **live since December 27, 04:36 UTC,** with his yes and its checker's: `shop-front/`. The card of the other lists has his yes too (00:54 UTC). Two small mends come after it, in round 2 (`shop-front/after-check.patch`): "See all" once there are more than about twelve pieces, and the ground behind a black one. **Built, waits for a fresh checker** |
| Notifications (67) | session_01VuYTwbPjzfiNZ9Dumn4is4, Updates | **built** (December 27, 03:33 UTC): `notifications/`, in `round-2.json`. His yes at 01:36 UTC. Round 2's checker asked for eight small mends, all in since 06:08 (`notifications/after-check.patch`). **Its yes: 06:40 UTC** (`round-2.md`). For after the push: tests for the points nothing holds yet |
| Discover (66) | session_01VuYTwbPjzfiNZ9Dumn4is4, Updates, the profile's builder | **his pick is B, on both** (December 27, 02:37 UTC: "b for discovers design"). Built, `discover/`, in `round-2.json`. **Its checker's yes, as it stands: 06:32 UTC** (`discover/check.md`, the ten saints' checker). To say to Ven when the round is shown: "The Bible, explained" stands on Walkthroughs, and behind that door is one book, Job; the checker would change that one line next |
| **Round 1, whole** | session_01VuYTwZfG5iFTRMysFcymcd, a fresh checker | **yes, it may go live** (December 27, 03:53 UTC, `round-1.md`), for the tree `89199b988f846833e1883eb9db0d8212227a0eb0`. It went up with the money mend on top, tree `f1b47061293ce29369e2e637237790f0651265d3`, which has its own checker's yes too (04:09 UTC). **Live since December 27, 04:36 UTC, as `46d83cb2c`, at Ven's "put it live and keep going"** (typed 04:23 UTC). Seen after it: `round-1-live.md` |
| A reader who chose no name | session_01VuYTwbr8kLr4eT5G61mBaV, Updates | they go by their handle: his yes, December 27, 04:22 UTC. `names/`: the code is in, and goes back once, since it says "Reader" where the handle belongs (04:39). The SQL beside it, at his typed yes. Round 1's checker looks at the difference |
| First steps (26) | session_01VuYTwbShMM1jFWxXjianh3, Updates | **built, and his yes to the whole way** (December 27, 03:15 UTC): `first-steps/`, in `round-2.json`, open for half of new readers. On the website the tap on "Open Purify" goes straight to the prayer, since the church would only repeat the page just left; one line (`FIRST_STEPS_CHURCH`) turns it back. The apps keep the church. **Its checker's yes: December 27, 06:05 UTC, together with the week's card on the website's Today and not before it** (`round-2.md`). That card is finished (`first-steps/today-week.patch`, 303874256): in the round since 06:33 UTC. **His yes to it: December 27, 06:53 UTC ("Yes to the card").** Round 2's checker asks for one mend before it goes up: a reader who answered the questions long ago is not told "Your first week". The checker's six small notes, and the tests it missed, come as a small patch of their own |
| A chapter's own end | session_01VuYTwbyprkPrptCjPwMsuB, Commentaries | **built** (December 27, 02:43 UTC, with what its checker found so far): `chapter-end/`, one patch, in `round-2.json`. The pull onward opens and refuses in the same cases as today. A History story's own end is left to the History chat. All that its checker found is mended, and **its checker says yes, also to the four lines that came after (`chapter-end/after.patch`): 06:40 UTC.** The apps' own export of it is walked last. The older fault behind an open sheet is mended for the apps' 2.1 too, on the branch (`5bb952d87`) |
| Ten saints and the share button (16) | session_01VuYTwdzPto6VKh34BoiptX, Saint Additions | **built, and in `round-2.json`** (December 27, 03:42 UTC): `ten-saints/README.md`; two patches, `docs/plans/saints/ten-saints.patch` and `docs/plans/saints/share-button/held.patch`. The words are done in all twenty other languages, each read by a fresh checker. No native Orthodox reader and no priest has read them; they go up with the rest, as the app's other words did, and Ven is told so. The ten stay out of 2.1's count, and nothing marks them. A checker of their own read them (`ten-saints/check.md`): **yes, as they stand, December 27, 06:05 UTC,** Share with them. To say to Ven when the round is shown: on the cards readers send, fourteen saints lose their icon, since it is held in Greece or Italy (his own rule); the app's screens keep every one. What was mended first: a heading said "during this saint's life" over later events, on twelve live pages too, and three icons of Mount Athos were not on the heritage list. With them goes one the Overseer found: History took one Empress Theodora for another (`docs/plans/saints/saint-in-history.patch`; onto the branch too, for 2.1) |
| The gift's box and email (6), then Traffic | session_01VuYTwdjzxUSLd4AhtedL78, Admin | the gift is **built, and its checker's yes stands** (December 27, 06:15 UTC, `gift/check.md`), beside the mend of F-58. One sentence of the admin's comes as `gift/after-check.patch`. Traffic: its checker asked for eight small mends (`traffic/check.md`), all in and proved since 06:24 UTC. The ten saints' checker reads them, so that the gift's has the money alone |
| **A gift is lost to one who pays (F-53)** | session_01VuYTwaCYHDZArUP9hDjLUR, Admin | **a plan first**, in `gift-days/` (since December 27, 03:29 UTC). Live today, and wider than told: whatever the store says next wipes out the days of a gift, also of the year that is sold at /give. A friend's month is not on sale (asked of the live site at 03:29). **His yes, 04:22 UTC**, and the plan is read: being built, after F-60's mend |
| The front page (64) | session_01VuYTwZeq3ZuWFyZkUJLtEt, Updates; drawn by session_01VuYTwdPq1Hx5Rh66DXTVzg | **his yes to the whole of it, December 27, 03:16 UTC**: four Apostles with their icons, one phone, the church, the chalice in "Learn." and the sentence under "Discover.". **Built** (`front-page/`); two icons on its wall that may not stand on a page that sells are changed for two that may (5061c4a4a, 06:40 UTC), also on the page he scrolls. **His yes to the page as built: December 27, 06:55 UTC ("Yes to the front page").** It is a round of its own over round 2 (`front-page/round.json`), with a fresh checker, session_01VuYTwcQpkvEvWqFDuG3cxN. It waits for that checker, his priest's word, and his "put it live" on a day of its own. The lines about the Church stay in English until his priest has read them |
| **A given Pro beside a paid Plus (F-58)** | session_01VuYTwaCYHDZArUP9hDjLUR, Admin | **built, with its checker's yes** (December 27, 04:09 UTC, `pro-beside-plus/check.md`): one patch, the website's server alone, no SQL. A member who pays for Plus and was given Pro had their own payment refunded and their Plus ended at the second renewal. Now RevenueCat is asked who pays, and when it cannot say, nothing is touched and he is told. **Live since 04:36 UTC.** Then one more patch, `after-check.patch`: a narrow hole the checker found, and F-60, where an event about Plus can write a Pro just bought off the row |

**Drawn beside them, for his yes:** Orthodox History with the lines of twelve Churches (session_01VuYTwbeaDovVwDNf4QbggE; `../suggestions/notes/72-orthodox-history/`), whole and with him since December 27, 03:41 UTC. His word at 04:23 UTC: "just keep the line clear early on", so it is drawn again as one plain line, and on his page since 06:24 UTC (`asks/history-line`). Its names Theology gathered beside it (session_01VuYTwazuZ9vCxwhT68ULc4): all twelve lines are in since 04:17 UTC, and each passes `docs/plans/theology/lines/check.mjs`. Theology on a computer is drawn and with him since 04:31 UTC, Walking with Job since 05:20 (`../suggestions/notes/75-theology-computer/`).
