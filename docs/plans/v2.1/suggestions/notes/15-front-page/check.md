# The front page, checked

December 26, 2026, by fresh eyes that built none of it. **Yes: ready to go up.**

The tree that goes up, the early website with this page on it: `fe6b7b2ed73556c9947faaff0aea97e6ef9ad107`. Built from nothing with `npm run build` and walked with Chrome's engine, beside today's site built the same way (`7d9bcae92`).

| | The point | | What it rests on |
|---|---|---|---|
| 1 | The tree, and nothing else in it | yes | Put together by hand from `7d9bcae92` and the two patches: the Overseer's hash. 78 files are this page's. No migration |
| 2 | Nothing stands over the page until the tap, and every way out works | yes | `welcome.mjs`, every line. Also tapped twice, tapped before the scripts had come, back and forward three times, and with what today's site leaves in a browser. Loaded anew with the welcome open, it goes on where they were |
| 3 | Everyone else meets what they meet today | yes | A phone, a tablet, a signed-in reader, four other pages, and the sheet that offers the app. The apps, the Windows app and Testers mode were read in the code, not opened |
| 4 | Each step counted once, under today's names, and the server takes it | yes | The counts are today's, word for word. The server answers 200 to each, and 400 to a name it does not know |
| 5 | The fast silent on its days and on no other, Pascha called Pascha | yes | The page itself, the server's clock on every day until January 1, 2028: silent on the five days of the New Calendar and the six of the Old that I had worked out by hand, and on no other. All 555 saints, readings and faces it leads to answer. A visitor 11 hours behind or 14 ahead sees their own day |
| 6 | One heading, and nothing else moves, in 21 languages | yes | `title.mjs` at seven windows, `words.mjs`. Still with less motion, and in a page the browser has translated |
| 7 | No error the page of today does not have | yes | 21 languages on a phone and a computer: the same lines as today. Georgian and Nepali have their old one on both, and the page works there |
| 8 | As quick and as smooth as told | yes | The machine alone. Slow phone: the picture is seen at 3.28 s (today 3.25). Computer: 0.57 s, the largest thing 0.57 (today 1.36). A line four times slower still: 13.3 s (today 12.9). Nothing jumps. 60 pictures a second, no wait longer than 17 thousandths. A device too slow for the mist keeps the still picture |
| 9 | `apps-compat.mjs --web` | yes | Nothing missing or changed for the store builds, and no file of this page stands behind a route they call |
| 10 | The apps' export builds, and what the apps share looks as before | yes | Android, 80.0 of 85.0 MB, without `public/front/`. Opened as the app in English, Arabic and German: Today, a saint, "How you feel", the calendar. The shared pages with this page and without, point by point (before the mend, which touches none of them): a thin dark sliver over three faces is gone, as meant, and nothing else |
| 11 | The picture ends in the dark, nothing stands on the button or the day | yes | `edge.mjs`: 698 windows, still and moving, English and Arabic, dark and Light: no edge. By eye at fourteen windows, where it was and around them: none. At 390, 768, 1280 and 1920 the picture is as it was. `arrow.mjs`: touches nothing. `notice.mjs`: never here, and it comes on the next page |
| 12 | A real phone, and Safari | **not checked** | This machine has neither |

**Tests on that tree:** types 0 errors and every unit test passes (the Overseer's run). Lint 0 errors. The dates of all 801 pages are true. The smoke tests: 59 pass, 11 are left out, 5 fail, the same five as on today's site.

## What was found

**One fault a visitor would have met, and it is mended.** In a wide, low window, a big phone on its side among them, the picture ended in an upright line before the window did. Its builder mended it the same morning (`258f44a0b`), and I looked again. Two small ones went with it: the site's notice about animations stood on the store button, and in Georgian at 768 by 1024 the round arrow touched the day.

Left, small, and no reason to wait:

- A phone on its side, and a small computer at 200% zoom, opens on the church and a line or two of the title. The store button is a short scroll below; today it is in sight.
- The picture's words for a blind reader are in English in every language. The page's other pictures have theirs in the reader's own.

## Tried as a visitor, and it held

Today's page left open while the site changed under it, and with no line at all. The store button inside a phone browser's real window, on five phones in 21 languages. The keyboard alone. Larger letters. 54 sizes of window while the words change. Left open for five minutes, and for ten before the mend. Put behind another tab and brought back. No JavaScript, no newer kind of picture, data saved, high contrast, a real scrollbar, four palettes. An accessibility tool: today's two old lines and no new one. "Download for Windows" gives the same file as today. A search engine reads one h1 where today there are two, and the rest of the head as today. By eye, new and coming back, in English, German, Arabic and Georgian, at 360, 390, 768, 1024, 1280 and 1920 wide.

## Not checked

- **Safari, Firefox and any real phone.** Once it is live: an iPhone and an older Android, on the page itself.
- The iPhone app's export. Only Android's was built, with a shop of two made-up pieces.
- The page behind Cloudflare and with the real database: only the live site shows that.
