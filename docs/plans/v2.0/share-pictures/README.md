# Shared pictures, sharp in every option (2.0)

His words, 2026-12-06: "also the custom quote image system we have are those images high quality? because exported they seem to be ~720p", then "make the fix and ensure every single option and whole system pumps out high quality photos to share."

## What was wrong

The files were never small: every shared picture is a 1080-wide PNG (a story 1080 by 1920, a post 1080 by 1350, a square 1080 by 1080), drawn on the phone and saved as drawn. The pictures inside them were. A Father's cover is 600 by 750, a carried icon about 420 tall, the Trinity look's tile 1114 by 870, and the renderer stretched each to fill its place. Measured by `scripts/share-quality-walk.mjs`, which makes every picture the app can share and records how far each artwork in it was enlarged:

| Kind of picture | Made | Stretched past 1.15x | Worst |
|---|---|---|---|
| Verse looks | 18 | 1 | Trinity on a story, 1.32x |
| A quote's look, one face | 78 | 27 | 2.56x |
| A Father with a cover | 450 | 150 | 3.20x |
| A saint with a carried icon | 467 | 351 | 9.55x |
| A council | 62 | 18 | 3.01x |
| A Father's portrait as a verse's look | 156 | not then measured | 2.25x |

A picture enlarged 1.5 times shows about 720 lines of real detail on a 1080 picture, which is what he saw.

## What it does now

1. **Nothing is drawn past 1.15 times its own size** (`MAX_ENLARGE`, `lib/share/verseCard.ts`), in every place a picture is drawn: the Portrait's column, the Page's plate, the Seal's circle, and an icon look's band (`lib/share/drawVerseCard.ts`). A picture with the pixels fills its place as before. One too small stands at the size it stays sharp, fading softly into the ground at its edges; one too small to reach two fifths of a story's height takes the form with no portrait (`portraitFits`).
2. **The same picture at more of its pixels, where the website has it** (`lib/share/largePictures.ts`). The renderer asks for the larger copy first and draws the picture it had before when it cannot be had in time. The copies live on the website alone, under `public/covers/`, so the apps grow by nothing. The first ten need nothing made: the cover of St John Chrysostom, St Basil, St Gregory the Theologian, St Nicholas, the Theotokos, the Apostles Peter, Paul, John and Andrew, and the Archangel Michael is their page's own picture made smaller, so that picture (960 by 1200 or more, already on the website) is the copy. A test holds every copy to its picture pixel for pixel, so the face points measured on the small one still land on the face.
3. **The browser's best scaling** for every picture drawn (`imageSmoothingQuality = "high"`), where the default was the cheapest.

After, on the same walk: 1,236 pictures made, **none with anything past 1.15x**. `before-after.jpg` is two faces at their real pixels, before and now: St Basil as a verse's look, and St John Chrysostom's portrait on a story.

## What waits on his word

`scripts/share-pictures.mjs` cuts the rest again from their Commons originals, the same view at up to 1920 on its longer side: the 40 other Fathers' covers (each cut as `scripts/fetch-author-covers.mjs` records it), the First Council of Nicaea, the First and Second of Constantinople, the Trinity look (from the Google Art Project's photograph, 3231 by 4000, lined up to the tile's view by `scripts/lib/find-cut.py`) and the ten carried icons from Commons. Commons now slows a script that does not name itself and give a contact to one request in ten minutes, so the run needs a name and contact in its request header, as the repository's other fetch scripts send. That is his to allow.

Until then those Fathers are sharp but smaller on a story: `waiting-on-commons.jpg` is St Athanasius's portrait and St Agatho as a verse's look, before (stretched, full) and now (sharp, smaller). With the copies they fill their place again, sharp.

What no copy can help, since the original holds no more than the app shows: the 39 icons given by permission, the Third, Fourth, Sixth and Seventh Councils, and a few covers cut from small files. These stay sharp at the size they allow.

## Checks

- `lib/share/__tests__/drawVerseCard.test.ts`: no portrait, plate, seal or look drawn past `MAX_ENLARGE` in any layout or shape, from a carried icon to a large copy; the limit itself held at 1.15; a large copy fills the Portrait's column, a cover stands as large as stays sharp, a carried icon takes the form with no portrait. All three fail on the old drawing (checked with the limit lifted).
- `lib/share/__tests__/largePictures.test.ts`: each copy exists, is at least a quarter larger, has its picture's shape, and follows its picture (r of at least 0.9, brought to the same size); every copy on the website is listed; `largeOf` asks the website in the apps and the page's own site on the web.
- `node scripts/share-quality-walk.mjs` (after `npm run build:android`): every picture, every option, measured in the export's own page.
