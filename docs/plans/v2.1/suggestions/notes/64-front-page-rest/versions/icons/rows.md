# Rows to paste, for "Four Apostles"

## Into `CUTS`, in `scripts/art/front-path.mjs`

```js
  { name: "st-james", src: "docs/brand/art/path/st-james.jpg", widths: [320], grey: false, avif: [48], webp: [76] },
  { name: "st-peter", src: "public/covers/saints/apostle-peter.v1.jpg", crop: { left: 375, top: 14, width: 560, height: 672 }, widths: [320], grey: false, avif: [48], webp: [76] },
  { name: "st-mark", src: "public/covers/authors/apostle-mark.v1.jpg", crop: { left: 83, top: 38, width: 470, height: 564 }, widths: [320], grey: false, avif: [48], webp: [76] },
  { name: "st-andrew", src: "public/covers/saints/apostle-andrew.v1.jpg", crop: { left: 70, top: 15, width: 604, height: 725 }, widths: [320], grey: false, avif: [48], webp: [76] },
```

His source goes to `docs/brand/art/path/st-james.jpg` first (`files/st-james-source.jpg`): his part of the icon, cut from the original and nothing else. Tried on December 27, 2026, with that script as `held.patch` has it: `node scripts/art/front-path.mjs st-james st-peter st-mark st-andrew` makes the eight files in `files/`, byte for byte.

`pantocrator` leaves the list and the head of that script.

## The chalice, with the door's own tool

Its ground is smooth and dark, and a file that saves hard leaves faint steps in such a ground, which show on a good screen at night. So it keeps its fine grain, as the door does (`../door/grain.py`, which goes to `scripts/art/`, since two of the page's pictures are made with it). Its source goes to `docs/brand/art/path/chalice.jpg` (`files/chalice-source.jpg`: what `chalice.py` makes of the museum's photograph).

```
python3 -I scripts/art/grain.py docs/brand/art/path/chalice.jpg public/front/chalice.v1.avif 640 60
python3 -I scripts/art/grain.py docs/brand/art/path/chalice.jpg public/front/chalice-2x.v1.avif 1190 56
python3 -I scripts/art/grain.py docs/brand/art/path/chalice.jpg public/front/chalice.v1.webp 640 82
python3 -I scripts/art/grain.py docs/brand/art/path/chalice.jpg public/front/chalice-2x.v1.webp 1190 78
```

Measured in the ground, how often a pixel is the same as the one beside it: 0.99 in the drawing's file, 0.24 in the two AVIF files. A WebP has no such recipe and stays at 0.99, and only a browser too old for AVIF is given it. Each run also leaves a `-corner.png` to look at, which does not go in.

## Into `docs/licensing/SECTION_MEDIA.md`, in the table of the front page's pictures

| Files | Work | Artist | Date | License | Source |
| --- | --- | --- | --- | --- | --- |
| `st-james.v1` | St. James, the brother of the Lord: a part of an icon of him with St. Florus and St. Laurus, State Russian Museum, St. Petersburg | Unknown; a Russian icon | 15th century | Public domain (PD-old-70) | [Commons](https://commons.wikimedia.org/wiki/File:Saints_Iacov,_Flor,_and_Lavr._State_Russian_Museum._St._Petersburg.jpg), crediting pravicon.com (icon 3168), 1244 by 1550, fetched on 2026-12-27 (sha256 begins `73f92612`) and cut to 330 by 396 from 456px in and 102px down. The cut is kept at `docs/brand/art/path/st-james.jpg` |
| `st-peter.v1` | St. Peter, of the deesis row of Kirillo-Belozersk, board 08 | Anonymous Russian icon painter | 1497 | Public domain (PD-Russia-expired) | `public/covers/saints/apostle-peter.v1.jpg`, `SAINT_HEROES.md` |
| `st-mark.v1` | St. Mark, wood and tempera, Central Russia, Museum of Christian Culture, St. Petersburg | Unknown Russian icon painter | Second half of the 18th century | Public domain | `public/covers/authors/apostle-mark.v1.jpg`, `COVER_ICONS.md` |
| `st-andrew.v1` | St. Andrew, of the deesis row of Kirillo-Belozersk, board 15 | Anonymous Russian icon painter | 1497 | Public domain (PD-Russia-expired) | `public/covers/saints/apostle-andrew.v1.jpg`, `SAINT_HEROES.md` |
| `chalice.v1`, `chalice-2x.v1` | Chalice with Apostles Venerating the Cross, silver, partly gilded, from Kaper Koraon in Syria | Byzantine, unknown | Early 7th century | CC0 | [The Walters Art Museum, 57.636](https://art.thewalters.org/object/57.636/): the museum's own photograph, its white ground brought down to the page's night |

`pantocrator`'s row leaves. **Christ's icon** is History's own file, so its row stands where History's pictures have theirs (note 72). If this page goes up first, its row comes here: Christ of the Vysotsky row, by a Byzantine master, 1387 to 1395, Tretyakov Gallery, Moscow. Public domain. [Commons](https://commons.wikimedia.org/wiki/File:Christ_Pantocrator_from_Vysotsky_chin_(14c,_Tretyakov_gallery).jpg), 1300 by 2031.

## St. Clement, on the wall of "Discover."

The page's own picture, `/front/st-clement.v1` (made: `files/`, AVIF 52 KB, WebP 82 KB). It is no book's cover: a cover is 480 wide at least (`coverArt.test.ts`), and his cut is 440, so his books keep the cover they have.

It is cut from the original on Wikimedia Commons, `Clemens_Romanus.jpg`: 494 by 618, 141,696 bytes, SHA-1 `399555ef1654e18a37024776339eb05a61078078`, taken on December 26, 2026. It is kept as `files/st-clement-source.jpg`, and goes to `docs/brand/art/path/st-clement.jpg`. The cut: left 27, top 0, 440 wide, 550 tall, never enlarged. It keeps his halo whole, and as little as it can of the painted repair at the foot.

For `CUTS`:

```js
  { name: "st-clement", src: "docs/brand/art/path/st-clement.jpg", crop: { left: 27, top: 0, width: 440, height: 550 }, widths: [440], grey: false, avif: [42], webp: [70] },
```

For the table of the front page's pictures:

| Files | Work | Artist | Date | License | Source |
| --- | --- | --- | --- | --- | --- |
| `st-clement.v1` | St. Clement of Rome: a part of the mosaic in the Cathedral of St. Sophia, Kyiv | Unknown mosaicist | 11th century | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Clemens_Romanus.jpg), the Google Art Project's photograph; the same as `clement-of-rome.jpg` in `lib/saints/iconRights.ts` |
