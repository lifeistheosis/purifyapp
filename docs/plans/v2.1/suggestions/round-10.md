# Suggestions, round 10: Saints, beyond rounds 1 and 2 (2026-12-18)

His ask, relayed by the overseer: "next section, Saints. One round, as before, beyond what rounds 1 and 2 already settled (today's saint at the top, the kinds as picture cards, the ten saints)." Read from the app's own registry (`lib/saints/saints.ts`, read in full by script) and on purifyapp.net at 390 px. Stills in `round-10/`.

What is strong: a full saint's page (St John Chrysostom: his life, "In his own words" with each line's source, his writings, the web of saints, the timeline, "Ask for more writings" with 63 readers asking) is among the best pages in the app. The gaps are in how many saints have that, and in the list.

## The numbers

- 343 saints.
- **181 have one paragraph only** (their `life` is empty and the page shows the short entry): among them St Mark and St Luke the Evangelists, St James the brother of the Lord, the Prophets Moses and Isaiah, the Great Martyrs Catherine and Barbara, and St John of Kronstadt.
- 64 have no picture: many are saints of the 20th century whose icons are modern work under copyright (St Paisios, St Porphyrios, St Silouan, St Sophrony, St Xenia, Fr Dumitru Staniloae, St Justin Popović), and a run of the early patriarchs of Constantinople.
- The list of all saints is 104,700 px on a phone: about 124 screens of cards.

Ranked:

## 1. Full lives for the best-known saints with one paragraph

- **Where:** e.g. `/saints/apostle-mark` (still `round-10/1-mark-life.jpg`): St Mark the Evangelist is four lines.
- **Change:** a full life, in the shape of St John Chrysostom's, for the saints readers know best first: the Evangelists Mark and Luke, St James, Moses and Isaiah (from the Scriptures themselves, KJV, verbatim), Sts Catherine and Barbara (Baring-Gould, The Lives of the Saints, 1872 to 1877), St John of Kronstadt (his My Life in Christ, tr. Goulaeff, 1897, and the lives printed before 1929). Then the rest, in the order of readers' "Ask for more writings" counts (the admin has the tally) and the coming feasts.
- **Why:** these are the pages people open on their feast days; one paragraph on St Mark reads as unfinished.
- Major (a long list, worked in batches) · hard (the sources) · safe in size (text alone); doctrine to the clergy as always.

## 2. Pictures for the 64 saints without one

- **Change, two paths:**
  - The early patriarchs and martyrs: public-domain miniatures from the Menologion of Basil II (about 1000) and other old manuscripts, each with its rights recorded (`lib/saints/iconRights.ts`).
  - The saints of the 20th century: their icons are modern, so each waits on a permission (the admin's icon list already tracks them, `lib/saints/iconDebt.ts`). A short letter to the monasteries that hold them (Essex for Sts Silouan and Sophrony, Souroti for St Paisios, and so on) is the way; the letters are his to send.
- **Why:** a saint with no face is the first thing a reader notices, and the pre-build gate already counts them (point 3).
- Medium · medium · some risk (rights: nothing goes up without its rights recorded or a permission in hand).

## 3. A shorter list: rows after the first screen

- **Where:** the list of all saints (still `round-10/2-saint-cards.jpg`).
- **Now:** every saint is a tall card (about 300 px: icon, byname, name, place, two lines, feast, works, Read); 342 of them make about 124 screens, and a reader looking for one saint scrolls or searches.
- **Change:** the first screen keeps the cards; under them the saints become rows, the form the app already uses for the patron saint's chooser (`SaintIcon` size `xs`, 48 by 64): icon, name, feast. About a quarter of the length, the same saints in the same order, every filter and the search as now. Drawn for his yes before it is built.
- **Why:** faster to find a saint, a lighter page on a phone, and the cards keep their weight where they lead.
- Small to medium · easy · safe.

## His answers

**2026-12-18, relayed by the overseer:** yes to all of round 10. Item 3 to the Updates chat; items 1 and 2 to a Saints chat, if he says yes to starting one.

## Item 3, drawn for his yes (2026-12-18, the Updates chat)

Drawn from the app itself: the branch with the change held in `round-10/held-rows.patch` (the app untouched), served by `next dev`, photographed by `round-10/draw-rows.mjs` at 390 by 844 and 1280 by 800. checkMock passes on the rows at both sizes.

- `round-10/rows-phone-start.jpg`, `rows-computer-start.jpg`: where the cards end and the rows begin.
- `round-10/rows-phone-list.jpg`, `rows-computer-list.jpg`: a screen of rows.

What it does: the list shows its first 3 saints as the cards they are today, and every other saint as a row. On a phone the whole list is 28,091 px tall, about 33 screens (it was about 124). Every filter, the search and the order are as before.

Why each choice:

- **Three cards, then rows.** Three is one screen of cards on a phone and one row of them on a computer (the cards' grid is three across from a tablet up). The cards keep their weight where they lead; the rest is for finding a saint.
- **A row: the icon, the name, the feast, an arrow.** The patron chooser's own row and size (`SaintIcon` size `xs`, 48 by 64), so nothing new in look. The name in the ink, the feast in a quiet line under it, as the text standard has it. The whole row is the link (64 px tall, over the 44 px target).
- **Three columns of rows on a computer, two on a tablet, one on a phone.** A single row stretched across a computer's width would leave the name far from its arrow.
- **New saints keep their marks in a row too:** the red "New" over the name and the fine edge, until seen, as in the cards.
- **Windowed as the cards are** (`cv-row`, 68 px each), so the 339 rows cost what the cards did not.

## Item 3, three forms for his pick (2026-12-18)

His word on the rows above, relayed by the overseer and read in his own words (20:49 UTC): "I'd say maybe for the Saints. Let's do variant design, so we have multiple options." So three forms of the list after the first screen of cards, each drawn from the app itself with the change held in `round-10/held-forms.patch` (all three, switched by `LIST_FORM` in `SaintsBrowser.tsx`; the one he picks is built, the others left out), photographed by `round-10/draw-forms.mjs`. checkMock passes on each at 390 and 1280. The first 3 saints stay cards in all three.

**A. Rows** (`A-rows-phone-list.jpg`, `A-rows-computer-list.jpg`). The icon (48 by 64), the name, the feast, an arrow; one column on a phone, three on a computer.
- Why: the quickest to read down, and every saint keeps a picture. The patron chooser's own row, so nothing new.
- The page on a phone: 28,091 px (about 33 screens).
- Trade: a list, not a gallery; the icons are small.

**B. A wall of icons** (`B-wall-phone-list.jpg`, `B-wall-computer-list.jpg`). The icon at the cards' size (96 by 128), three across on a phone and eight on a computer, the name under it; no feast.
- Why: the icons lead, as on the kinds' shelf; a page you look at as much as search. Every face is a door.
- The page on a phone: 26,927 px (about 32 screens), the same length as rows.
- Trade: no feast day on the list; a long name takes two lines; the saints still waiting for a picture show the house's cross plate, which stands out more in a wall than in a row.

**C. A to Z** (`C-index-phone-list.jpg`, `C-index-computer-list.jpg`). No pictures: the name and the feast, under a letter for each part of the alphabet (by the name the saint is known by, so "St. Basil the Great" stands under B and "Holy Apostle Andrew" under A); the letter stays at the top while its part scrolls.
- Why: the fastest way to a saint you know by name, and the shortest page.
- The page on a phone: 22,123 px (about 26 screens).
- Trade: no pictures after the first three; the order becomes the alphabet, not the Church's order the list has today; search already finds a saint by name.

My pick, if asked: A, for keeping a picture on every saint at the length of B, with the feast B leaves out.

## Item 3, the page in three layers (2026-12-18)

His word, relayed by the overseer and read in his own message (21:31 UTC): "I also want sections where you could scroll left to right. So think of like the first 3 sections that's going to show up in the top. There's going to be one big one. There's going to be rows. And then there's going to be like the vertical that just keeps going down." Drawn from the app itself (`held-layers.patch` on the branch's head, `draw-layers.mjs`) at 390 by 844 and 1280 by 800. checkMock passed every rule on the week's row, the kinds' row and the long list, at both sizes.

The page, top to bottom:

1. **The big one: today's saint** (`layers-phone-1-top.jpg`, `layers-computer-1-top.jpg`). The card already on the branch, unchanged.
2. **The rows that scroll left to right** (`layers-phone-2-shelves.jpg`, `layers-computer-2-shelves.jpg`). This week, then By kind (the picture cards already on the branch), then By century as it is.
3. **The vertical** (`layers-phone-3-list.jpg`, `layers-computer-3-list.jpg`). Every saint as a row (form A): one column on a phone, three on a computer.

Why each choice:

- **This week is the one new row.** It answers who is coming, which the page did not, and gives a reason to open it each day. Six days, not seven: a seventh is today's weekday again and would read as today.
- **Each day named once.** "Saturday" stands over its saints, not under each one, so a day with two saints does not say it twice and the names line up under the pictures. The day is in the reader's own language.
- **Faces only.** The row shows saints with an icon. A saint still waiting on an icon's permission keeps their place in the list and on their day in the Calendar; in the first drawing St. Elias of Murom's empty plate read as a hole in a row of faces.
- **Each saint once on a screen.** Today's saint is only the big card, and the week's saints are not on the kinds' cards. The first drawing had St. Ignatius twice on one computer screen: on Sunday, and as the face of Apostolic Fathers.
- **The house's rail** (`components/ui/ScrollRail.tsx`). It opens at the page's edge, fades where it goes on, has arrows for a mouse, and Back finds it where the reader left it. The icon carries into the saint's page.
- **The list on the page's edge.** Its pictures line up with the headings and the rows above it.
- **No heading over the list.** It is what the kinds and centuries above have chosen, and their count shows over it when a filter is on. A heading would say 343 a second time on a screen that shows "All 343".
- **Unchanged:** the page's head, the search, the big card, the kinds' cards, By century and every filter.

Found while drawing, mended on the branch (`02f8f3d12`): the kinds' row opened 21 px scrolled, its first card flush against the screen's edge, and on a computer it had no arrows. It is on the house's rail now. `lib/ui/__tests__/railEdges.test.ts` holds every snapping row to its scroll padding; the chants' rows had the same recipe and were padded too.

For his pick: the long list can still be B (a wall) or C (A to Z), one line in the patch (`LIST_FORM`).

**Built** at his yes (2026-12-18, 22:10 UTC, his own message in the overseer's chat: "The Saints page honestly looks good. I like it"), on the branch, with the long list in form A. Changes from the drawing, each found in building it: a saint's name under the week's icons is never cut short (the drawing clamped it at three lines, against the gate's rule for a name cut short, `lib/saints/__tests__/rowName.test.ts`); an undrawn row stands in at its own 81px, measured at eight widths (the drawing's 68px left the list 15% short of itself); and the big card always comes first, the Theotokos' on a day with no saint of its own. The cards, their stylesheet steps and their two tests went with the cards; the export walk's sections 22 and 76 measure the rows. Walked on a phone and a computer: the order of the layers, a kind's filter (the list stands still), a week's tile and the 41st row each open and come Back to the same place, no page errors; checkMock passed every rule on all three parts.
