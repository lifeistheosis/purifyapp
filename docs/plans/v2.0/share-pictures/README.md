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
2. **The same picture at more of its pixels, from the website** (`lib/share/largePictures.ts`). The renderer asks for the larger copy first and draws the picture it had before when it cannot be had in time. The copies live on the website alone, under `public/covers/`, so the apps grow by nothing. Forty pictures have one:
   - the ten Fathers whose cover is their page's own picture made smaller (St John Chrysostom, St Basil, St Gregory the Theologian, St Nicholas, the Theotokos, the Apostles Peter, Paul, John and Andrew, the Archangel Michael): that picture, 960 by 1200 or more and already on the website, is the copy;
   - 22 more Fathers' covers, cut again by `scripts/share-pictures.mjs` from the same Commons files and with the same cuts as `scripts/fetch-author-covers.mjs`, now 766 to 1536 wide where the covers are 600 (`public/covers/share/authors/`);
   - the First Council of Nicaea and the First of Constantinople (`public/covers/share/councils/`);
   - the Trinity look, from the Google Art Project's photograph of the icon, lined up to the tile's own view by `scripts/lib/find-cut.py` (684 of 715 points agreeing) and its colours brought to the tile's, so it is the look he approved at more of its pixels (`public/covers/share/looks/`);
   - five carried icons from Commons: St Arsenius, St Hilarion the Great, St Macarius the Great, the Seven Sleepers of Ephesus, St Ammon (`public/covers/share/icons/`).
   A test holds every copy to its picture pixel for pixel, so the face points measured on the small one still land on the face.
3. **The browser's best scaling** for every picture drawn (`imageSmoothingQuality = "high"`), where the default was the cheapest.

After, on the same walk: 1,236 pictures made, **none with anything past 1.15x**, and most fill their place again:

| Kind of picture | Made | Fill their place | Stand smaller, sharp |
|---|---|---|---|
| Verse looks | 18 | 18 | 0 |
| A Father's portrait as a verse's look | 156 | 84 | 72 |
| A quote's look, one face | 78 | 69 | 9 |
| A Father with a cover | 450 | 370 | 80 |
| A saint with a carried icon | 467 | 275 | 192 |
| A council | 62 | 45 | 17 |

`before-after.jpg` is two faces at their real pixels, before and now: St Basil as a verse's look, St John Chrysostom's portrait on a story. `before-after-commons.jpg` is St Athanasius's portrait on a story and an angel of the Trinity look, both from the Commons copies. `kept/waiting-on-commons.jpg` is how St Athanasius and St Agatho stood with the limit and before the copies (sharp but smaller).

## His word on Commons, and what Commons allows

Commons now slows a script that does not name itself to one request in ten minutes. At his word ("Yes, send it", 2026-12-06), the fetch named itself as the repository's other fetch scripts do, by `SHARE_PICTURES_UA`, never written into the script. Named, Commons still refuses a script the original file (a 429 asking for ten minutes) and gives it only its own smaller copies, at its standard widths alone: 960, 1280, 1920 and 3840, each narrower than the file (`www.mediawiki.org/wiki/Common_thumbnail_sizes`). So each copy is cut from the narrowest standard copy that holds all it needs, or the widest there is.

That leaves, sharp but standing smaller where their place is large (the renderer's limit at work):

- **eleven covers** whose largest standard copy holds less than a quarter more than the cover: St Cyril of Alexandria, St John of Damascus, St Gregory of Nyssa, St Constantine, St Ephraim, the Apostles Thomas and Philip, St Prochorus, St Leo the Great, St Agatho, St Paul of Thebes;
- **eight covers from files narrower than 960**, where Commons has no copy between the file and its 500: St Maximus, St Epiphanius, St Ignatius, St Polycarp, St Justin, the Apostle Bartholomew, St Hosius, St Tarasius;
- the Third to Seventh Councils, whose files hold no more than History shows;
- the 39 icons given by permission, and the Fathers of Sinai, St Job of Pochaev, the Maccabean martyrs and St Pachomius (cut from a file wider than its largest copy, which holds him smaller than the app does);
- on a story, the ten Fathers whose copy is their page picture: their page picture is the most their icon's file holds, so the portrait stands at 72 to 81% of the column's height.

## For his word: St Alexander of Alexandria's icon

The fetch reads each file's licence again on its Commons page before it cuts. The page of `File:Alexander-Alexandria.JPG`, the file the carried icon `alexander-of-alexandria.jpg` was cut from, now states **CC BY-SA 3.0** (read 2026-12-06), where `lib/saints/iconRights.ts` records it as public domain (inspected 2026-11-11). No copy was made of it. The engraving itself is of about 1899; whether the scan's licence binds the icon, and so whether the app needs a credit line for it or another picture of him, is his call. Nothing in the app was changed.

## Checks

- `lib/share/__tests__/drawVerseCard.test.ts`: no portrait, plate, seal or look drawn past `MAX_ENLARGE` in any layout or shape, from a carried icon to a large copy; the limit itself held at 1.15; a large copy fills the Portrait's column, a cover stands as large as stays sharp, a carried icon takes the form with no portrait. All three fail on the old drawing (checked with the limit lifted).
- `lib/share/__tests__/largePictures.test.ts`: each copy exists, is at least a quarter larger, has its picture's shape, and follows its picture (r of at least 0.95, both brought to the small one's size and softened a little; a true cut scores 0.97 or more, one moved by 2% about 0.1); every copy on the website is listed; `largeOf` asks the website in the apps and the page's own site on the web.
- The copies have no AVIF: they are drawn on a canvas as JPEG and never offered in a `<picture>` (`lib/media/streamed.ts`, `avifFor`; `scripts/covers-avif.mjs` leaves them out).
- `node scripts/share-quality-walk.mjs` (after `npm run build:android`): every picture, every option, measured in the export's own page.
- The Android export, cut as the store builds cut it (`scripts/gate/export.mjs`): 85.0 MB packed against the 85.0 MB ceiling, as before.
- The website: the ten page pictures are live already, served to the apps with `Access-Control-Allow-Origin: *`; the thirty new copies reach readers when the branch reaches the website, at his word. Until then a reader's picture uses what it had, kept to the limit.
