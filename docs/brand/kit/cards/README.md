# Story cards

A story card is one picture for a story (Instagram, TikTok, Facebook): 1080 by 1920, made from a page in this folder.

The first, `story-fall-of-constantinople.html`, is his yes of 2026-12-02 ("make it better and minimalist", then "add the out on iOS and Android and purify orthodox hub", and his yes to all the same evening): the mark alone at the top, the picture on its plate, its credit, the date, the name, and "Purify: Orthodox Hub · Out now on iOS and Android" at the foot. It is the template for the next ones.

The second, `story-nicholas-the-wonderworker.html`, drawn 2026-12-06 at his word ("let's start making the Christmas saint Nicholas story card") and waiting on his yes: the template's order with two changes. An icon stands on an upright plate at its own 4:5, shown whole and never cut to a strip; and the card wears the sign of the app's 2026 Christmas look, its garland of Redouté's holly and Forest's fir, at the foot as in the app. The garland is the app's own file with one thing cleared: the faint veil where its two halves meet, unseen on the app's white, which reads as two grey triangles on the Dark ground (`christmas-2026-garland-on-dark.webp`; nothing of the holly or the fir changed).

The release cards for Purify 2.0, `release-2.0-1-cover.html` to `release-2.0-9-free.html`, drawn 2026-12-08 at his word ("we have to make the release cards for version 2.0. So like the story cards") and waiting on his yes: nine cards in the template's order, a cover, the four headline points, the 40 new in Theology (his word the same evening: "show the 40 new additions in the theology section ... lined up with the 40 notifications, and then ... a couple doctrines within it that are new"; its two plates keep their screens' own shape), Orthodox History told as one story in two paintings (the Sack of 1204 above the Fall of 1453, each with a brief caption, and between them the apostolic line card's way down, "249 years later", at his word), the apostolic line from Bartholomew at the top to St Andrew, called by Christ, at the bottom, in one frame (both his word the same evening, each with a small note under its words: the History journey is the website's until 2.1, and the rest of the line's profiles are coming) and a closing card. The cover keeps the wide plate with the 2.0 picture the app and the release email wear; each point stands on an upright plate (4:5, larger than St Nicholas's, 720 by 900, so a screen's words can be read) with Purify 2.0's own screen from the store build, never drawn over (`2.0/README.md`), then "New in Purify 2.0", the point's name and one sentence of its line; the close is the drop's closing line alone. The words are the drop's (`docs/plans/v2.0/drop.json`); the block is centred in the safe area. The red Christmas card of 2026-12-06, `release-2.0-christmas.html`, is its own post and is not one of the nine.

## A new card

1. Copy the page and give it the event's name: `story-<slug>.html`.
2. Change only the picture (from `public/`, the event's own cover in `lib/history/events.ts`), its `alt`, the caption, the date and the name. The caption is brief, his word of 2026-12-08 for advertising: the artwork's name and what is happening in it, never "public domain" and no long credit (the app keeps the full credit).
3. Draw it: `node docs/brand/kit/cards/render.mjs story-<slug>`.
4. Check it: `node docs/brand/kit/check.mjs --page docs/brand/kit/cards/story-<slug>.html`.
5. Send the picture to him with a reason for each choice; nothing designed goes out without his yes.

## What holds every card

All DM Sans, the app's Dark ground, no parchment, no light rays, no sparkle, no em dash, and everything between 276 and 1660 px, clear of what a story's own buttons cover. Sizes are in `--u`, a 1080th of the width, so the card is the same picture at any width. A card that stacks two pictures is measured for the safe area too (its block is centred, so a tall one runs over at both ends): the 2.0 History and apostolic line cards were, on 2026-12-08, and their pictures made smaller to fit.
