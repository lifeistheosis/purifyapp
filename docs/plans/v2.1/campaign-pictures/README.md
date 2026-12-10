# Campaign pictures: clean and minimal (2.1)

His word, 2026-12-10, on his screenshot of a campaign's page on a computer: "we need to revamp the image system for the campaigns", then "it has to be clean and minimal, and yes mobile and desktop".

**Waits on his yes.** The change is `held.patch` (the page and one test), not on the branch. `before-after.jpg` is the same campaign page before and after, at 390 (phone) and 1280 (computer), drawn from the export by `scripts/mock-campaigns.mjs` (still 03) and passing `checkMock` on all five palettes at both widths.

## What was wrong

1. **Blurry.** The eight icons a campaign can wear are small files (249 to 599 pixels wide, `public/icons/prayer/`), drawn full width: two to three times their own pixels on a phone, against "sharp or not at all".
2. **Words on the picture on a computer.** The fade under the title (`.picture-melt`) is in the phones' media query only, so on a computer the title and its lines stood on the busy icon, and the picture ended in a hard edge. checkMock passed it: it measures the page's own colour behind words, not a picture's pixels.
3. **Too big on a computer:** a 9:10 picture up to 70% of the screen's height.

## The proposal, each choice and why

- **The icon whole, centred, never cut.** An icon is shown entire, as on a wall; nothing stands over Christ's face. The look is calm.
- **A fixed height: 280 px on a phone, 360 px on a computer.** Every file but one holds it sharp (at most 1.4 times its pixels), and the page does not move when the picture arrives.
- **The words under it, on the page's own ground, centred.** Readable on every palette with no shade, fade or gradient; one axis, like a prayer card.
- **One layout for phone and computer.** On a computer the picture no longer fills the screen, and Pray is on the first screen.
- **Taken away:** the shade at the top, the fade, the picture bleeding to the edges.

## Left for after his yes

- **Christ Enthroned** (`christ-enthroned.jpg`, 249 by 360) is too small for the new height: a sharper file of the same icon, or it leaves the choices.
- **Any saint's icon as a campaign's picture**, with its picker: drawn next.
- A test that holds every icon a campaign can wear to the new height, and the walk's checks of the page.
