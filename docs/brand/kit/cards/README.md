# Story cards

A story card is one picture for a story (Instagram, TikTok, Facebook): 1080 by 1920, made from a page in this folder.

The first, `story-fall-of-constantinople.html`, is his yes of 2026-12-02 ("make it better and minimalist", then "add the out on iOS and Android and purify orthodox hub", and his yes to all the same evening): the mark alone at the top, the picture on its plate, its credit, the date, the name, and "Purify: Orthodox Hub · Out now on iOS and Android" at the foot. It is the template for the next ones.

The second, `story-nicholas-the-wonderworker.html`, drawn 2026-12-06 at his word ("let's start making the Christmas saint Nicholas story card") and waiting on his yes: the template's order with two changes. An icon stands on an upright plate at its own 4:5, shown whole and never cut to a strip; and the card wears the sign of the app's 2026 Christmas look, its garland of Redouté's holly and Forest's fir, at the foot as in the app. The garland is the app's own file with one thing cleared: the faint veil where its two halves meet, unseen on the app's white, which reads as two grey triangles on the Dark ground (`christmas-2026-garland-on-dark.webp`; nothing of the holly or the fir changed).

## A new card

1. Copy the page and give it the event's name: `story-<slug>.html`.
2. Change only the picture (from `public/`, the event's own cover in `lib/history/events.ts`), its `alt`, the credit (the painter and their death, so a modern painting is not read as an eyewitness's), the date and the name.
3. Draw it: `node docs/brand/kit/cards/render.mjs story-<slug>`.
4. Check it: `node docs/brand/kit/check.mjs --page docs/brand/kit/cards/story-<slug>.html`.
5. Send the picture to him with a reason for each choice; nothing designed goes out without his yes.

## What holds every card

All DM Sans, the app's Dark ground, no parchment, no light rays, no sparkle, no em dash, and everything between 276 and 1660 px, clear of what a story's own buttons cover. Sizes are in `--u`, a 1080th of the width, so the card is the same picture at any width.
