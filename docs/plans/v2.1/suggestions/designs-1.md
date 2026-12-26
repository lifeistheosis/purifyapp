# Two designs for his yes (2026-12-18)

His ask, relayed by the overseer: "two designs for his yes, drawn from the app's own parts, each with its reasons. 1) Today on a computer: a redesign. 2) A prayer's own page: a new background and a new top (the bar and the header); keep the reader as it is (its font, the prayer's title, the footnote size), which he likes." At his yes they go to the Updates chat to build.

Both are drawn on the native export (`node scripts/gate/export.mjs`) from the branch at `9ce5c370`, with the change held in `designs-1/held.patch` (the app itself is untouched), and photographed by `designs-1/mock-two.mjs` on December 19, 2026 at 08:30. `checkMock` passes every rule on both, the words' contrast measured on the pixels under them, on every palette. One version of each.

## 1. Today on a computer

Before: `designs-1/before-today-computer.jpg` (the live `/prayers/today` at 1440 px, 2026-12-18). After: `designs-1/after-today-computer.jpg`.

What it showed before, top to bottom: the date with the fast's mark beside it; the hour's rule with Begin; the verse; a single tall column of the day's eleven prayers, one under the other, with a second Begin on the prayer of the hour; and a narrow rail on the right (the streak, The Church today with its own Fast card, Where you left off). The fast stood twice (the mark by the date and the Fast card), the prayer of the hour had two Begins, and the page was mostly one long column with the right half of the screen empty below the rail.

What changes, and why:

- **The day's prayers across the whole width, by part of the day.** What: On waking, Morning, Midday, Evening and Night side by side as five columns, each with its prayers as rows (the icon, the name, the time). Why: a computer is wide; the whole day reads at a glance, as a row of the day's hours rather than a list to scroll. What it does for the reader: the prayer of the hour, the ones before and after, all in one look. The look: the same rows, icons and names as before, set smaller to fit a column.
- **One Begin.** What: the prayer of the hour keeps its Begin at the head of the page; in the columns it is marked "Now" (its part's heading) without a second button. Why: his rule, "Each thing once on a screen".
- **The fast once.** What: the fast's mark by the date goes; the Fast card under The Church today keeps it, with its full rule. The days to Pascha stay by the date. Why: the same rule; the fuller place keeps it.
- **Kept as it is:** the date, the hour's rule, the verse with its actions, The Church today (the saint, the fast, the readings), the Jesus Prayer at the foot.

Not changed here, and his to say: "Where you left off" shows a line of italic help to a reader who has read nothing yet. It could stay hidden until there is a place to return to.

Size: small to medium (three components: `components/prayers/PrayersTodayClient.tsx`, `DayTimeline.tsx`, `TodayMasthead.tsx`). Hard: easy. Risk: safe; on a phone and a tablet nothing changes (the columns start at the computer's width).

## 2. A prayer's own page: the background and the top

Before: `designs-1/before-prayer-top.jpg`, the live Evening prayers (a small framed icon on a plain dark page, a faint light behind). After: `designs-1/after-prayer-top.jpg` (the head) and `designs-1/after-prayer-reading.jpg` (reading, further down).

What changes, and why:

- **The top: the prayer's icon fills the head of the screen.** What: on a phone the icon starts at the very top, under the bar, and melts into the page; the prayer's name stands on its foot. Why: the prayer opens on the face of the one it is prayed to, as a chant's page already opens on its icon (his yes to the chant page), so the two read as one house. What it does: the page feels like entering a prayer, not opening a document.
- **The bar: clear over the icon.** What: the back and search buttons on their round plates over the picture; the bar turns solid with the prayer's name in it once the name scrolls up under it (the bar every picture page already uses, `MobileTopBar` `overlay`). Why: nothing cuts across the icon at the top.
- **The background: the prayer's own icon, deep and soft, behind the whole page.** What: the same icon blurred far past any line, at a fifth of its strength, so it is only its warm colours behind the words, the whole way down. Why: the page keeps the icon's warmth after it has scrolled away, where before it was plain black; each prayer carries its own colour (Christ's gold and brown for Evening prayers, the Theotokos' blues and reds for hers). On the Light palette it is fainter still, so the paper stays clean. No light rays and no pattern: a soft pool of colour, his rule.
- **Kept as it is, at his word:** the reader below the head (its font, the size of the prayers, the small italic directions), the prayer's title (same face and size), Begin, bookmark, share, Pray with and About this prayer. On a computer the head keeps its framed icon.

Size: small (four files: `components/prayers/service/ServiceHeader.tsx`, `PrayerLight.tsx`, `PrayerRuleReader.tsx`, the prayer pages' `MobileTopBar`). Hard: easy. Risk: some: the blurred background is drawn by the phone's graphics as the page scrolls; it is one still layer, but it is walked on a real phone (an older Android first) before it ships, and if it stutters it is made from the icon's small preview, already blurred, instead.

## His answers

**2026-12-18, relayed by the overseer:** the prayer's page: he loves the icon at the top, keep it; redo the Bookmark, Begin and Share buttons as a new design; "12 prayers" reads wrong for one service made of many prayers; the background not the icon's colour all the way down, but, once scrolled, the app's own theme colour, whatever theme the reader wears. Today on a computer: no, it is the same things moved sideways; he does not like the Jesus Prayer at the foot or the dateline at the top; a full redesign, free hand, made to look good. Both redrawn in `designs-2.md`.
