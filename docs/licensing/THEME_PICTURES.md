# The looks' pictures

The pictures of the looks (1.9): the sign a look leaves at the end of a page,
and what stands in the place of the short rule at a chapter's head. Since the
one design (January 1, 2027) no look has a picture behind its words, but for
Night sky's small stars. Policy, matching `SHARE_FLOWERS.md`, `SECTION_MEDIA.md` and
`icon-provenance.md`: **an image ships only if its source and licence are
recorded here.**

They live in `public/themes/` and are carried in the apps' bundle, so a look
is whole with no signal: 11 files, about 200 KB together. The stylesheets name
them (`app/looks.css`, written from `lib/looks/roles.json` by
`scripts/looks-css.mjs`, and `app/pieces.css`), each in the rule of its look,
so a picture is fetched only where that look is worn or shown. Roses, Lavender
and Olive have no file here: their flowers are the quote pictures' plates
(`SHARE_FLOWERS.md`).
`lib/reader/__tests__/themePictures.test.ts` holds every file to a row here,
every row to a file, every address in the stylesheet to a file, and every
drawing to the code that makes it.

Every picture is made by one script, so it can be made again:

```
node scripts/theme-pictures.mjs            # the eight drawings
node scripts/theme-pictures.mjs --engraved # the Holy Mountain's and Forest's, each from its plate
node scripts/theme-pictures.mjs --kept     # Galilee's and Patmos's drawings, the land looks' first drawings and Fire's room, kept and not shipped (see the end of this page)
```

## Shipped: the drawings

Drawn by code in `scripts/theme-pictures.mjs`, as SVG, 390 wide (a phone's
width). Purify's own work. No photograph, no outside image, no font and no
traced source is in any of them: each is paths, circles and gradients written
out by the function named in the script's `DRAWINGS`, with a seeded number
series where a hand would vary (the firs, the tesserae, the stars), so the
same file comes out every time.

| File | Look | What it is | Source | Licence |
| --- | --- | --- | --- | --- |
| `nightsky-stars.svg` | Night sky | Small stars over the upper screen | Drawn by code | Purify's own |
| `nightsky-horizon.svg` | Night sky | The star over a lit horizon, at a chapter's head | Drawn by code | Purify's own |
| `incense.svg` | Incense | One plume of smoke rising from the foot of the page | Drawn by code | Purify's own |
| `mosaic.svg` | Mosaic | A band of hand-set tesserae at the foot of the page | Drawn by code | Purify's own |
| `mosaic-rule.svg` | Mosaic | A short row of tesserae, at a chapter's head | Drawn by code | Purify's own |
| `stone.svg` | Stone | The foot of a wall of cut blocks | Drawn by code | Purify's own |
| `damask.svg` | Damask | The cloth's own weave, a step lighter than the cloth | Drawn by code | Purify's own |
| `linen-head.svg` | Linen | A stitched ornament, at a chapter's head | Drawn by code | Purify's own |
| `marble-2026.svg` | 2026 Marble | The floor of 2026 at the foot of the page: a stone for each day, the last of them still in the air (`lib/wrapped/floor.ts`) | Drawn by code | Purify's own |
| `marble-week.svg` | 2026 Marble | Seven of its stones, at a chapter's head (`lib/wrapped/floor.ts`) | Drawn by code | Purify's own |

## Shipped: the two made from a plate of a book

From 2026-11-13 (build 95 note 16: the sea looks came out, and the owner's
word on the land looks was "all the colors are nice it's just the designs at
the bottom that dont look good"). Each is made from one plate of an old
book, by `engraved()` and `firCone()` in `scripts/theme-pictures.mjs`, and
each plate is kept in `docs/licensing/plates/`, which the apps do not carry.
Jordan has no picture from that day: its page's own colour runs to the
foot. Desert, the fourth land look, came out of the app the same day (see
"Kept, not shipped: Desert" below).

| File | Look | What it is | Source | Licence |
| --- | --- | --- | --- | --- |
| `athos.webp` | Holy Mountain | The monastery of St Paul under the mountain, as a night scene: the ridge, one soft light behind it, the walls lit | The plate "Monastery of St. Paul" in Athelstan Riley, Athos, or the Mountain of the Monks (London: Longmans, Green, and Co., 1887) | Public domain |
| `forest-cone.webp` | Forest | The silver fir's cone on its own twig, whole, in the look's own greens | Plate 54, Abies alba Miller, in Köhler's Medizinal-Pflanzen, volume 1 (Gera-Untermhaus: Fr. Eugen Köhler, 1883 to 1887) | Public domain |
| `christmas-2026.webp` | 2026 Christmas | A garland across the foot: the whole bough of holly with its berries, twice, in the plate's own green and red, over two boughs of silver fir redrawn in two greens taken from the holly's leaves | Pierre-Joseph Redouté, Ilex aquifolium (Houx commun), plate for the Traité des arbres et arbustes que l'on cultive en France (the Nouveau Duhamel, Paris, 1800 to 1819); the copy on Wikimedia Commons, "01 Ilex aquifolium par Pierre-Joseph Redouté.jpeg", kept as docs/licensing/plates/redoute-ilex-aquifolium.jpg. The fir: Forest's, plate 54, Abies alba Miller, in Köhler's Medizinal-Pflanzen, volume 1 (Gera-Untermhaus: Fr. Eugen Köhler, 1883 to 1887) | Public domain |

### The Holy Mountain's plate

**The source.** Athelstan Riley (1858 to 1945), *Athos; or, The Mountain of
the Monks*, London: Longmans, Green, and Co., 1887, printed by Spottiswoode
and Co. The full-page wood engraving "Monastery of St. Paul" stands after
page 214; the book's list of illustrations says of its pictures "Mostly
engraved from the Author's photographs", and names no engraver. The scan is
the Internet Archive's, of the copy in Princeton Theological Seminary
Library: https://archive.org/details/athosormountaino00rile (leaf 243).

**Why it is free to use.** Published in London in 1887. Its author died in
1945, so his rights ended in the United Kingdom and the European Union at
the end of 2015; in the United States anything published before 1930 is in
the public domain. A plain scan of a flat old print adds no new right.

**What is kept of it.** `docs/licensing/plates/riley-1887-monastery-of-st-paul.jpg`:
the plate's picture alone, turned upright and cut inside its border, in
grey, 1400 wide. The apps do not carry it. No caption, page number, stamp or
mark of the library is in the cut.

**What is made from it.** The plate is not laid under the page as it is: an
engraving's hatching would be a grain behind the words. Three things are
taken from it. The ridge is the plate's own skyline, found column by column,
with one soft light drawn low behind it. The land is the plate's tones,
softened until no line of the hatching is left, a step above the look's
ground. The monastery's walls are the engraver's own lines, and the one lit
thing. It is drawn in the look's pale blue on the look's ground (#0e1420),
900 by 717, WebP at quality 86, about 18 KB. No ray of light, no stripe, no gold,
no label and no caption is in it. If the look's ground changes, the picture
is made again on the new ground.

### Forest's plate

**The source.** *Köhler's Medizinal-Pflanzen in naturgetreuen Abbildungen mit
kurz erläuterndem Texte*, edited by G. Pabst, volume 1, Gera-Untermhaus: Fr.
Eugen Köhler, issued 1883 to 1887. Plate 54, *Abies alba* Miller (the silver
fir), signed "W. Müller n. d. Nat." The same atlas the Garden's lavender and
olive come from (`SHARE_FLOWERS.md`). The scan is the Missouri Botanical
Garden's copy at the Internet Archive:
https://archive.org/details/mobot31753002839139 (leaf 342).

**Why it is free to use.** Printed in Germany in the 1880s, well over a
century ago; its artists and its publisher died before 1930. In the public
domain in the United States and in the European Union. A plain scan of a flat
old print adds no new right.

**What is kept of it.** `docs/licensing/plates/kohler-medizinal-pflanzen-54-abies-alba.jpg`:
the whole plate, 1500 wide. The apps do not carry it.

**What is made from it.** The cone on its twig (the plate's B), cut by its
outline, so no straight edge is in it. The plate's numbered details, its
lettering and its number are left on the plate. Its paper is taken out pixel
by pixel, and it is redrawn in the look's own greens, so no brown of the cone
is in it: 480 high, WebP with its own transparency, about 42 KB. Until January
1, 2027 a bough (the plate's A) and the cone stood at the foot's two corners;
that picture is kept (below). The bough still lies under the holly of 2026
Christmas.

## How they were made

The drawings were made on 2026-11-10 by the build of the looks
(`docs/1.9-build/notes/themes-fable.md`, "The third set" and what follows
it), and Forest's cone on January 1, 2027 with the one design
(`docs/plans/update-notes/system/`).

Each was opened and looked at on a phone's screen in its look before it was
kept: no label, number, caption or watermark is on any of them, and no ray
of light or side stripe is in any of them (`scripts/mock-check.mjs` holds
those on the screens that wear them). No gold or yellow is in any of them:
the one warm yellow there was stood in Fire's flames, and Fire is no longer
among them (below).

Drawn and not used: Athos with a near headland (it read as a block),
Mosaic as scattered tiles (they read as pixels), Stone as an arcade (it read
as gravestones), Galilee's light as short strokes (they read as a menu
icon). The note above has each.

## Kept, not shipped: the rooms, the heads and the stitch

Until January 1, 2027 a look drew a picture behind the page and again at its
foot, and the three plants had a flower of their own at a chapter's head. The
one design gave every look one sign at the end of a page in their place. Ten
files are kept where the apps do not carry them, in
`docs/plans/update-notes/system/kept/`, with what each was, its source and its
size: the rooms of Dawn, Blush, Roses, Lavender and Olive, the three heads,
Forest's bough and cone at two corners, and the line of stitches under the
Linen's top bar.

## Kept, not shipped: the Holy Mountain's first drawing

Until 2026-11-13 the Holy Mountain's picture was `athos.svg`: the peak of
Athos over still water at dusk, a silhouette drawn by code from the
mountain's known shape (a long shoulder and one steep summit), not from any
one photograph or map. Purify's own. The owner's word that day took the two
sea looks out and asked for the mountain to be reworked or removed, so the
drawing is kept where the apps do not carry it:
`docs/1.9-build/kept/athos-look/athos-peak.svg`, with the look's rules and
its words as they stood. `node scripts/theme-pictures.mjs --kept` draws it
again into that folder, and never into `public/themes/`.

## Kept, not shipped: the first pictures of Forest and Jordan

Until 2026-11-13 these two had a drawing at the foot, each drawn by code
and Purify's own: `forest.svg` (firs of the north with mist between them)
and `jordan.svg` (still water with rings going out over it). The owner's
word that day was that the land looks' colours are good and the designs at
the bottom are not. They are kept in `docs/1.9-build/kept/land-looks/`
(`forest-firs.svg`, `jordan-rings.svg`), with the rules and words as they
stood.
`node scripts/theme-pictures.mjs --kept` draws them again into that folder,
and never into `public/themes/`.

## Kept, not shipped: Fire

Fire was the eighteenth look. The owner took it out of the app's looks on
2026-11-10, the day it was made, before the looks were released ("also I
don't really like the fire theme", then "remove fire"). Nothing made is
deleted, so its picture is kept where the apps do not carry it:
`docs/1.9-build/kept/fire-look/fire-room.webp`, with the look's rules and its
words beside it and a note on what it was.

The picture is flames at the foot of the page, embers rising and going
quiet: painted by the app's own code as the others above were, from the
quote pictures' Fire look, which stays in the app. No outside image is in
it. Purify's own. `node scripts/theme-pictures.mjs --kept` paints it again
into that folder, and never into `public/themes/`.

## Kept, not shipped: Galilee and Patmos

Galilee and Patmos were the two looks of the sea, both in the Land and sea
family. The owner took them out of the app on 2026-11-13, after the first
1.9 test builds and before the looks were released ("remove the sea theme
from the app", and asked which of the two, "Both"). Nothing made is deleted,
so each drawing is kept where the apps do not carry it, with the look's
rules and its words beside it and a note on what it was:

- `docs/1.9-build/kept/galilee-look/galilee.svg`: the sea by night, the far
  hills, a soft pool of light on the water and three long glints. It was
  `public/themes/galilee.svg`.
- `docs/1.9-build/kept/patmos-look/patmos.svg`: a white wall and the sea
  beyond it, two fields of colour, the line between them and three long
  glints. It was `public/themes/patmos.svg`.

Both are drawn by code in `scripts/theme-pictures.mjs` (`KEPT_DRAWINGS`), as
the drawings above are: paths and gradients only, no outside image. Purify's
own. `node scripts/theme-pictures.mjs --kept` draws them again into those
folders, and never into `public/themes/`.

## Kept, not shipped: Desert

Desert was the fourth look of the Land and sea family, worn over Light. It
came out of the app on 2026-11-13, after the first 1.9 test builds and
before the looks were released (his "all recs" of about 14:29 UTC, which
took the arbiter's recommendation that it come out). Its picture,
`desert.svg` (three dunes in the last light, drawn by code, Purify's own),
is kept with its rules and words in `docs/1.9-build/kept/desert-look/`. It
was `public/themes/desert.svg`. `node scripts/theme-pictures.mjs --kept`
draws it again into that folder (`KEPT_DRAWINGS`), and never into
`public/themes/`.
