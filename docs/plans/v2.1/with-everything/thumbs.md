# Two finds about a thumb (the checker of 122, December 28)

Mended by Updates' builder the same day. In no export yet: tried with both mends laid into a copy of the export of
`aa5499322`, and the stylesheet read as the site's own tool compiles it.

## A verse held, or tapped twice, between two of its lines did nothing

- **Why:** where the verses run on as paragraphs, a verse is as tall as its letters. Of a line's 31 px, 7 were nobody's
  (17 of 41 at the widest spacing).
- **The mend** (`app/globals.css`, "Paragraph view"): the words are as tall as their line at every size and spacing
  (`1lh`; `0.21em` for a web view too old to know it), and a pixel more each way. Lines that only touch leave a hair, and a
  finger fell through it: half a pixel at a time, `elementFromPoint` said yes and the finger said no. The two boxes round
  the words are none at all now (`display: contents`): inline, they took a line's last pixel.
- **Seen:** at five mixes of size, spacing and letter, a finger set down every half pixel: 6 to 42 places on nobody before,
  0 now. Every word stands where it stood and the page is as high. A few lines are drawn one pixel of the screen higher or
  lower, by rounding. Marks, a note and a verse's window look the same on Dark and on Light.

## The bars came back by the thumb's own roll

- **Why:** a thumb rolls back a little as it lifts, and the page goes back with it, by 12 to 27 px for a roll of 8. The
  bars came back after 10.
- **The mend** (`lib/ui/scrollAway.ts`, `BACK_AFTER_PX`): 32, about one line. A first scroll up still brings them, as he
  chose on December 20. The Bible's own controls and the mini player go by the same number.
- **Seen:** four slow drags on John 1 and on the morning prayers: the bars were back after 4 of 4 before, 0 of 4 now. A
  finger drawn 48 px down brings them.

Held by `flowDefault.test.ts`, `scrollAway.test.ts`, `round12.test.ts` and `export-walk` section 90, which says No to both
on the export before. **Not tried:** a real phone, the iPhone's own engine.
