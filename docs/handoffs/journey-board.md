# Baton: the 1453 journey board, centred on a computer and smooth on a phone

From the arbiter (session_01VuYTwc1qekL8Gg5GoJmqaf), 2026-12-07 about 00:05 UTC. A second chat at his word, for this one job.

## His word

2026-12-07, about 00:00 UTC, with a picture of the board on his computer: "ensure this is placed in the middle and optimized for desktop (and mobile is also buggy and laggy) but a new a chat for this one while we work on other stuff)".

His picture (the website, Discover, History, the Fall of Constantinople's Step by step, on a computer about 1,680 px wide, Plus on): the board stands off centre. It starts where the page's text column starts (about 415 px from the left) and runs to about 67 px from the right edge, so a wide empty band sits on its left. On it: "Constantinople" at its top left, the Hagia Sophia mark, the step card at its bottom left ("12 December 1452. The union of Florence is celebrated in Hagia Sophia; most of the clergy and people refuse it."), and the page's back-to-top button over its bottom right corner. The likely cause is `components/history/EventJourney.tsx` line 173, which on a computer pins the board's left to the text column and runs its right to the window's edge (`lg:ms-0 lg:me-[calc((100%-100vw)/2+3rem)]`). Read it before trusting this.

## The job

1. **A computer:** the board in the middle of the window, and laid out for a computer's screen (its width and height to the window, the step card, the map's scale, nothing hiding under the back-to-top button). Check at 1,280, 1,440 and 1,680 wide.
2. **A phone:** "buggy and laggy". He named no screen, so find out first: walk the board at phone size with real touch (390 and 412 wide), scrolling every step of 1453, as a free reader and as Plus, motion on and off. Measure frames (a performance trace: long tasks, dropped frames, layout and paint) and list each fault with its number. Then mend, and measure again.

A fault mended (the centring, a jump, a stall, a lag) goes ahead. Anything that changes the look beyond centring (sizes, where the step card sits, anything new) is a design: one still at each size with a short reason for each choice, sent to the arbiter for his yes before it reaches the website (CLAUDE.md, "Every design is justified").

## Where things are

- `components/history/EventJourney.tsx` (the board), `components/history/journeyAir.ts` (the air), `components/history/EventThread.tsx` (the steps).
- The plan and its record: `docs/plans/v2.0/history-journey.md`; stills in `docs/plans/v2.0/history-journey/`.

## How

- The fixer card (`docs/roles/fixer.md`) and its fix checklist: a test that fails on the old code, the whole suite, typecheck, lint, the web build (CSS changes), checkMock with pixels, the touched controls tapped.
- The house rules in CLAUDE.md hold: no rays, side stripes, sparkle or bounce; reduced motion stays still; every page switch a transition; no em dashes.
- Branch `ccr-07896cf2-bo0afd`, shared with the arbiter: `git pull --rebase` before every push, and commit only your own files. Push the branch only. The website (main) moves at the arbiter's word.
- Token efficient: read files in part, stills not video, no helper agents, no second export unless a fix needs it. If the job grows past this, stop and ask the arbiter.

## Report

One message to the arbiter (send_message to session_01VuYTwc1qekL8Gg5GoJmqaf) when done: what was wrong, with its measure; what changed; the hashes; the stills' paths; what is left. Plain words, short.
