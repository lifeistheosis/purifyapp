# Section media provenance

Imagery behind the mobile section mastheads. Policy, matching
`audio-provenance.md` and `icon-provenance.md`: **an image ships only if its
source and license are documented here.**

The allowed license set is the same one the history media integrity suite
enforces (`lib/history/__tests__/events.integrity.test.ts`): public domain,
PD-Art, CC0, CC BY, CC BY-SA. NC and ND are rejected by
`scripts/fetch-section-media.mjs`, because Purify is a commercial app and
because these are cropped to a masthead. Every shipped file below happens to
be public domain, so no attribution string is load-bearing, but
`SectionPhoto` renders the credit anyway.

## Shipped

| File | Section | Work | Artist | Date | License | Source |
| --- | --- | --- | --- | --- | --- | --- |
| `bible.jpg` | bible | Codex Sinaiticus, Matthew 6:4-32 | Anonymous | 4th century | Public domain | [Commons](https://commons.wikimedia.org/wiki/File%3ACodex_Sinaiticus_Matthew_6%2C4-32.JPG) |
| `prayers.v4.jpg` | prayers | Christ Pantocrator, St Catherine's Monastery, Sinai | Anonymous | 6th century | Public domain (PD-Art, PD-old-100-expired) | [Commons](https://commons.wikimedia.org/wiki/File%3ASpas_vsederzhitel_sinay.jpg) |
| `discover.jpg` | discover | Menologion of Basil II, the Circumcision of Christ (f. 287) | Byzantine illuminators of the Menologion of Basil II | c. 985 | Public domain | [Commons](https://commons.wikimedia.org/wiki/File%3AMenologion_of_Basil_047.jpg) |
| `reading.jpg` | reading | Ostromir Gospels, the Evangelist Luke | Anonymous | 1056 | Public domain | [Commons](https://commons.wikimedia.org/wiki/File%3AOstromir_luke.jpg) |
| `you.v2.jpg` | you | The Ladder of Divine Ascent, St Catherine's Monastery, Sinai | Anonymous (image by Michel Bakni) | 12th century | Public domain (PD-Art, PD-old-100-expired) | [Commons](https://commons.wikimedia.org/wiki/File%3AThe_Ladder_of_Divine_Ascent-Sinai.jpg) |

`prayers.jpg` was replaced on 2026-10-05, for 1.5.2. It is the bust of the
Sinai Pantocrator (629 by 660), cut with sharp from the copy of the same
Commons file the shop already carries (`public/shop/media/
christ-pantocrator-mounted.jpg`, recorded in `SHOP_MEDIA.md`), from 14px down
so the whole halo, the face and the shoulders are in it and the hands are
not. Nothing new was fetched. Its license was read again from Commons the
same day (LicenseShortName "Public domain", Copyrighted "False"). It is shown
whole, as an icon beside the section's words, and not cropped to a wide
plate: `portrait: true` in `lib/media/sections.ts`.

`prayers.v2.jpg` replaced it on 2026-10-17, for 1.7.1, under a new name so no
cache keeps the old one. The 1.5.2 cut carried the white of the scan along
its top and both sides, and the owner asked for Start here's icon, the same
file, to be zoomed "a little bit so it shows the face ... without the lines".
It is cut from the same shop copy, 486 by 512 from 72px in and 70px down: the
face, the hair and the beard whole, the gold of the halo around them, and no
white at any edge (`node scripts/check-picture-edges.mjs sections`). Nothing
new was fetched.

`prayers.v3.jpg` replaced it on 2026-10-28, for 1.8, when Prayers came to open
on this picture full width (`components/mobile/PrayersHero.tsx`), where the
486 by 512 cut looked soft on a phone. It is the same framing, cut this time
from the Commons original itself rather than from the shop's smaller copy of
it: the original is 801 by 1528 (the shop's copy is that file brought down to
629 by 1200), and the cut is 619 by 652 from 92px in and 89px down, at the
original's own pixels, nothing enlarged. That is all the file holds, so the
gain is modest: 1.27 times as wide, from a first-generation file. The licence
was read again on the file page that day: `{{PD-Art|PD-old-100-expired}}`.
The picture was opened and laid beside v2 at the same size before it went in
(the framing and the colour match), and it has no white at any edge. 619 by
652, 104 KB, JPEG (mozjpeg) at quality 86, as dense as v2. Start here shows
the same file, at 168px at most.

`prayers.v2.jpg` stayed in `public/sections/` for a day, as the onboarding
pictures' stand-in (`lib/onboarding/pictures.ts`). When the two branches met
on release/1.8 the stand-in moved to `prayers.v3.jpg` and v2 left the disk
(2026-10-28).

`prayers.v4.jpg` replaced v3 the same evening (2026-10-28, for 1.8). The
owner was shown v3 beside the same framing cut from a larger photograph of the
icon, which until then was listed under "Rejected" below as his call. His word
was "any", and the larger one was taken. The photograph is
`File:Spas vsederzhitel sinay.jpg`, 2023 by 3774, whose file page gives its
source as icons.pstgu.ru/icon/2036. It is another photograph of the same
panel, not more pixels of the old one: cooler, the halo paler, the hair near
black. Its licence was read from the Commons API that day: LicenseShortName
"Public domain", Copyrighted "False", and on the file page
`{{PD-Art|PD-old-100-expired}}` (the page as revised on 2026-02-28). The
download matched the API's sha1 and was opened and looked at before it was
cut: the whole panel, and no watermark. v3's framing was found in it by
matching v3 against it (a box 1552.6 by 1623.1 at 228.5, 235.7), and v3's
shape was kept around that box: 1554 by 1637 from 228px in and 229px down,
brought down to 1290 by 1359, nothing enlarged. JPEG (mozjpeg) at quality
86, 358 KB. Laid beside v3 at the same size, the eyes, the parting of the
hair, the mouth and the edge of the halo fall on the same lines; the colour is
the new photograph's own and was not matched to the old. It has no white at
any edge (`node scripts/check-picture-edges.mjs sections`). The onboarding
stand-in and Start here moved to it with Prayers. `prayers.v3.jpg` stayed in
`public/sections/` until the two places that came into release/1.8 beside
this change were moved too: the Pray card on Today already drew Prayers' own
picture, and the verse picture's Christ look (`lib/share/verseCard.ts`) was
pointed at v4. Then v3 left the disk (2026-10-29).

A third photograph of the icon on Commons, larger still, is not used. It is
listed under "Rejected" below, so the next run sees it.

`you.jpg` has been a flat scan of the Ladder since 1.7 (the owner,
2026-10-15: the photograph through the glass it replaced was "a super blurry
photo"), cut from the 1920 px copy of a 9400 by 13200 file. Its row above
still named the old photograph until 2026-10-28, when
`lib/media/__tests__/sections.test.ts` began holding every row to the
registry's own link.

`you.v2.jpg` replaced it on 2026-11-01, for 1.8 (note 71, the owner's pick A
of r3-25, "the Ladder, then the day"), when the You tab came to open on this
picture under its bar, the width of the phone (`components/you/YouHero.tsx`).
`you.jpg` was the 1920 px copy's band 1856 by 1044 from 22px in and 16px down
(found by matching the two, a mean difference of 0.4 levels), brought down to
1280 by 720; the tab shows its top right, 756 by 720 of it, which a 3x phone
stretched 1.6 times. The new file is that part of the band made square, so it
fills the hero's box, about as tall as it is wide: in Commons' 3840 px copy
of the same file (3840 by 5392), 2192 by 2192 from 1564px in and 32px down,
whose right edge is the old cut's own. The Commons file is a scan of a
printed page and its halftone dots are still there at 3840 px, so it was
blurred lightly (sigma 1.2) to take the dots out before it was brought down,
nothing enlarged, to 1170 by 1170 (three times a 390 px phone), then
sharpened lightly (sigma 0.8). The 3840 px copy comes out of Commons' scaler
cooler than the 1920 px copy (mean 122, 100, 70 against 125, 97, 60), so each
channel was matched to the 1920 px copy over the same box, one gain and one
offset each, to keep the colour the owner has seen since 1.7. JPEG (mozjpeg)
at quality 76, 176 KB, 44 KB lighter than `you.jpg`. The licence was read on
the file page that day: `{{PD-Art|PD-old-100-expired}}`, LicenseShortName
"Public domain", Copyrighted "False", a single upload of 2021-01-09. The
picture was opened and looked at before and after it was cut, and laid beside
`you.jpg` at a 3x phone's own pixels; it has no white at any edge
(`node scripts/check-picture-edges.mjs sections`). The downloaded copies are
not kept, and `you.jpg` left the disk with the change.

## Rejected, and why

Kept here so the same candidates are not re-picked by a later run. **The
license field will not tell you any of this. Open the image and look at it.**

| Candidate | Why rejected |
| --- | --- |
| `File:Lampada.jpg` | Not an oil lamp. It is an electrical wiring diagram captioned "VOLTS COLOR". Returned as the top hit for "orthodox lampada oil lamp". |
| `File:Hagia Sophia Interior.jpg` | The frame is dominated by the Ottoman calligraphic roundels. On an Eastern Orthodox app's Discover surface it reads as a mosque. |
| `File:Menologion of Basil 326.jpg` | The 985 miniature is public domain, but the Vatican Library scan carries a diagonal "RESERVED" watermark across the image. |
| `File:Sanahin - Armenia (2933442321).jpg` | Armenian Apostolic, not Eastern Orthodox, and the frame is a bare grey stone hall that does not read as a reading room. |
| `File:Chora Church Constantinople (11).JPG` | Genuine Byzantine mosaic, but the frame is mostly exposed brick and a broken medallion, so it reads as ruin rather than library. |
| `File:CHRIST PANTOCRATOR-SINAI(6th Century).jpg` | The Sinai Pantocrator at 7264 by 13120 (50 MB). A third photograph: browner and greener, cut inside the board so the halo meets the top edge. Not used. |
| `File:Hagia Sophia Deesis mosaic.JPG` | Shipped as the Prayers plate until 1.5.2, then withdrawn. The photograph is soft, and the 16:9 crop of it ended at the beard: the face of Christ was cut by the frame, and the wash over the plate's lower half hid what was left. The owner, 2026-10-05: "it just doesn't look good overall". A wide crop of a face that fills its picture will always cut it. |

## Today has no entry, on purpose

Today already carries the right photograph for its surface: the icon of the
day's commemorated saint, via `components/today/TodaySaintCard.tsx`. Its
verse hero is a designed night-sky card (stars, crescent, wave) that a
mosaic backdrop would fight. A Christ Pantocrator plate was fetched and then
dropped rather than shipped as decoration competing with content.
`lib/media/__tests__/sections.test.ts` fails on any orphan file in
`public/sections/`, so a future fetch that is not wired up will be caught.

## Adding a section image

1. Add the section to `SECTIONS` in `scripts/fetch-section-media.mjs` with
   hand-picked `preferred` Commons titles. Search is a fallback, not a
   source of truth: the first automated pass here got one of six right.
2. Run `node scripts/fetch-section-media.mjs <key>` (add `--force` to
   replace an existing file).
3. **Open the saved file and look at it.** Check the subject is what you
   meant, the crop has not cut off a face, and there is no watermark.
4. Paste the printed entry into `SECTION_MEDIA` in `lib/media/sections.ts`
   and tidy the Commons metadata, which is often duplicated or carries
   Wikidata date junk.
5. Add the row above. `lib/media/__tests__/sections.test.ts` fails if any
   entry is missing a rights field or its file is not on disk.

## Discover's pictures (1.8)

The pictures on Discover's bands (`components/mobile/DiscoverMobile.tsx`,
`public/discover/tiles/`). In 1.7 each was cut, 507 by 396, from a picture the
app already carried, and drawn as a small tile. From 1.8 each is a band the
width of the page: about 390 CSS px on the widest phone, up to 840 in the apps
on a tablet. So on 2026-10-28 every one whose source is on record, and whose
original holds more pixels than the tile, was cut again from that Commons
original. The same works and the same framing: the box was found by matching
the old file against the original, and the colour was checked against the old
file. Cut at the original's own pixels, or brought down to 1352 wide (three
times the widest phone band, and 8/3 of the old 507, so the shape is exact).
Nothing enlarged. WebP at quality 72 (effort 6, smart subsampling): the dark
robes were checked close up for banding and have none. Each original was
opened and looked at before it was cut, each cut was laid beside the old file
at the same size, and none has white at an edge
(`node scripts/check-picture-edges.mjs discover/tiles`). Each licence below was
read on its file page that day. The downloaded originals are not kept in the
repository. Each new cut has a new name (`calendar.v2.webp`), so no cache
keeps the old picture, and the old file is gone.

| File | Door | Work | Artist, as the page gives it | Date of the work | Licence, read 2026-10-28 | Source | The cut |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `reading.v2.webp` | Reading | Christ Pantocrator of the Vysotsky range, Tretyakov Gallery: the open Gospel in his hand | a Byzantine master, anonymous | 1387 to 1395 | Public domain (PD-old) | [Commons](https://commons.wikimedia.org/wiki/File:Christ_Pantocrator_from_Vysotsky_chin_(14c,_Tretyakov_gallery).jpg), 1300 by 2031 | 910 by 711 at 364,1127, no resize; 124 KB (was 507 by 396, 44 KB, from the shop's copy `deesis-wooden-diptych.jpg`) |
| `history.v2.webp` | History | The Triumph of Orthodoxy, the British Museum: its upper half | anonymous | between 1375 and 1425 | Public domain (PD-Art, PD-old-100-expired) | [Commons](https://commons.wikimedia.org/wiki/File:Triumph_orthodoxy.jpg), 1482 by 1886 | 1351 by 1055 at 66,57, no resize; 416 KB (was 507 by 396, 76 KB) |
| `councils.v2.webp` | Councils | The same icon: the fathers along its lower half | anonymous | between 1375 and 1425 | Public domain (PD-Art, PD-old-100-expired) | [Commons](https://commons.wikimedia.org/wiki/File:Triumph_orthodoxy.jpg), 1482 by 1886 | 830 by 648 at 341,1028, no resize; 142 KB (was 507 by 396, 59 KB) |
| `theology.v2.webp` | Theology | The Holy Trinity, Tretyakov Gallery | Andrei Rublev | early 15th century (the page gives no date) | Public domain (PD-Art, PD-old-100-1923) | [Commons](https://commons.wikimedia.org/wiki/File:Angelsatmamre-trinity-rublev-1410.jpg), 1300 by 1619 | 1114 by 870 at 93,281, no resize; 207 KB (was 507 by 396, 65 KB, from the shop's copy `holy-trinity-rublev-mounted.jpg`) |
| `calendar.v2.webp` | Calendar | The Menologion of Basil II, the Circumcision of Christ (Vat. gr. 1613, f. 287) | the Menologion's illuminators | about 985 (the page gives the 11th century) | Public domain (PD-Art, PD-old-100-expired) | [Commons](https://commons.wikimedia.org/wiki/File:Menologion_of_Basil_047.jpg), 2244 by 1504 | 1571 by 1227 at 449,260, brought down to 1352 by 1056; 554 KB, heavy because the scan is grainy (was 507 by 396, 74 KB, from `sections/discover.jpg`) |
| `shop.v2.webp` | Shop | St George, Novgorod school, Tretyakov Gallery | unknown | 15th century | Public domain (PD-Russia) | [Commons](https://commons.wikimedia.org/wiki/File:Saint_George_icon._Novgorod_icon-painting_school,_15th_cent..,_Veliky_Novgorod,_Russia._Tretyakov_Gallery.jpg), 3888 by 5152, stored upside down and turned by its own orientation flag | 2920 by 2281 at 519,707 of the turned picture, brought down to 1352 by 1056; 191 KB (was 507 by 396, 37 KB, from the shop's copy `st-george-mounted.jpg`) |
| `start.v2.webp` | Start here | Christ Pantocrator, St Catherine's Monastery, Sinai: the slice on his eyes | unknown | 6th century | Public domain (PD-Art, PD-old-100-expired) | [Commons](https://commons.wikimedia.org/wiki/File:Christ_Icon_Sinai_6th_century.jpg), 801 by 1528 | 721 by 563 at 39,152, no resize; 79 KB (was 507 by 396, 30 KB, from the shop's copy `christ-pantocrator-mounted.jpg`). The most this file holds; see `prayers.v3.jpg` above |
| `parishes.v2.webp` | Find a parish | St John Chrysostom, mosaic in Hagia Sophia | a Byzantine mosaicist of the 9th century | end of the 9th century | Public domain (PD-Art, Yorck Project) | [Commons](https://commons.wikimedia.org/wiki/File:Byzantinischer_Mosaizist_des_9._Jahrhunderts_003.jpg), 2024 by 1821 | 885 by 691 at 572,73, no resize; 63 KB (was 507 by 396, 47 KB, from History's `chrysostom-at-constantinople.v1.jpg`) |

Kept as they were, 507 by 396, and why:

| File | Door | Work | Why it was not cut again |
| --- | --- | --- | --- |
| `saints.webp` | Saints | The Three Hierarchs, a Novgorod icon before 1917 | Cut in 1.7 from the prayer icon `public/icons/prayer/three-hierarchs.v2.jpg`. `lib/prayers/icons.ts` records the work and its licence (PD-Russia-expired), but not which Commons file it came from (v3.5, 2026-05-19), so there is no recorded original to cut again. |
| `walkthroughs.webp` | Walkthroughs | The Anastasis, a Russian icon of about 1500 | Cut in 1.7 from the prayer icon `public/icons/prayer/anastasis.jpg`. The same gap: the work and its licence (PD-Art) are recorded, its Commons file is not. |
| `chat.webp` | Chat | The Descent of the Holy Spirit, Novgorod school, the turn of the 15th and 16th centuries | Cut in 1.7 from History's Pentecost picture of 1.6, recorded in that release's `lib/history/events.ts` as [File:The Descent of the Holy Spirit Novgorod.jpeg](https://commons.wikimedia.org/wiki/File:The_Descent_of_the_Holy_Spirit_Novgorod.jpeg) (public domain). The original on Commons is 545 by 727, the same pixels the tile was cut from: there is nothing larger. |
| `chants.webp` | Chants | The heavenly host, from the Nativity icon the shop carries (Royal Collection RCIN 403381, `SHOP_MEDIA.md`) | The angels fill only 491 px of the original's width, fewer than the 507 the tile already has (1.7 enlarged them from the 415 px of the shop's copy). A cut from the original would hold a little more detail but no more pixels, and the picture is a stand-in until the owner picks the Chants icon, so it was left. |

## Theology subjects (1.8)

The pictures of the map at the head of Theology (`lib/theology/subjects.ts`),
written 640 wide to `public/theology/subjects/`. The owner gave his yes to
downloading public-domain icons on 2026-10-21. Each Commons page was read the
same day (its licence templates, not only the short name), and each picture
was opened and looked at before and after it was cut: the right subject,
whole heads and haloes, nothing outside the painted panel. A file whose page
also names a photographer's CC licence was refused: `0194Hb. Last Judgment,
1672.jpg` (PD-old-70 for the icon, but `self|cc-by-sa-4.0` for the
photograph) was opened, then dropped for the Tretyakov panel below.

| File | Work | Artist | Date | License | Source |
| --- | --- | --- | --- | --- | --- |
| `trinity.jpg` | The Holy Trinity, Tretyakov Gallery; cut 12 px inside the board edge | St Andrei Rublev | 1425 to 1427 | Public domain (PD-Art, PD-old-100-expired) | [Commons](https://commons.wikimedia.org/wiki/File:Andrey_Rublev_-_%D0%A1%D0%B2._%D0%A2%D1%80%D0%BE%D0%B8%D1%86%D0%B0_-_Google_Art_Project.jpg) |
| `mystical-supper.jpg` | The Mystical Supper, from the Dormition Cathedral of the Kirillo-Belozersky Monastery, Russian Museum; cut 10 px inside the board edge | unknown | 1497 | Public domain (PD-Art, PD-old-100-expired) | [Commons](https://commons.wikimedia.org/wiki/File:%D0%A2%D0%B0%D0%B9%D0%BD%D0%B0%D1%8F_%D0%B2%D0%B5%D1%87%D0%B5%D1%80%D1%8F._%D0%98%D0%BA%D0%BE%D0%BD%D0%B0_%D0%B8%D0%B7_%D0%A3%D1%81%D0%BF%D0%B5%D0%BD%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_%D1%81%D0%BE%D0%B1%D0%BE%D1%80%D0%B0_%D0%9A%D0%B8%D1%80%D0%B8%D0%BB%D0%BB%D0%BE-%D0%91%D0%B5%D0%BB%D0%BE%D0%B7%D0%B5%D1%80%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_%D0%BC%D0%BE%D0%BD%D0%B0%D1%81%D1%82%D1%8B%D1%80%D1%8F._1497.jpg) |
| `last-judgment.jpg` | The Last Judgment, Tretyakov Gallery; cut inside the dark board edge at top and bottom | anonymous Russian icon painter | first half of the 16th century | Public domain (PD-Art, PD-old-100) | [Commons](https://commons.wikimedia.org/wiki/File:%D0%A1%D1%82%D1%80%D0%B0%D1%88%D0%BD%D1%8B%D0%B9_%D0%A1%D1%83%D0%B4_-_Google_Art_Project.jpg) |
| `triumph-of-orthodoxy.jpg` | The Triumph of Orthodoxy, British Museum: a smaller copy of the history picture `triumph-of-orthodoxy.v1.jpg` (see HISTORY_MEDIA.md) | anonymous | between 1375 and 1425 | Public domain (PD-Art, PD-old-100-expired) | [Commons](https://commons.wikimedia.org/wiki/File:Triumph_orthodoxy.jpg) |

Four of the other five subjects use icons the prayer pages already carry,
recorded in `lib/prayers/icons.ts`: the Theotokos of Vladimir, Pentecost, the
Anastasis and the Three Hierarchs.

**Christ, since Theology on a computer (note 74), is a larger copy of the same
photograph.** The prayers' own file was `christ-pantocrator.v2.jpg`, 392 by
766, and the place on a computer's wall is wider than that on a sharp screen.
Since 2.1's pictures (2026-12-28) the prayers and Holy Week's plan show this
larger copy too, and `v2` is gone.

| File | Work | Artist | Date | Licence, read 2026-12-27 | Source |
| --- | --- | --- | --- | --- | --- |
| `public/icons/prayer/christ-pantocrator.v3.jpg` | Christ Pantocrator, Saint Catherine's Monastery, Sinai; 749 by 1463 at 27, 38 of the photograph, the very cut of `v2`, found by laying the two over each other; not enlarged | unknown | 6th century | Public domain (PD-Art, PD-old-100-expired) | [Commons](https://commons.wikimedia.org/wiki/File:Christ_Icon_Sinai_6th_century.jpg), 801 by 1528 |

## Silver Night: Purify's own pictures (2.0)

Made with Google's Gemini by the owner from the prompts in `docs/brand/art/PLAN.md` (2026-11-27), each picked by him, and built into `public/art/` by `scripts/art/build.mjs`. They are Purify's own artwork, not the work of a third party, so no outside licence applies. None recreates a holy icon (his word, 2026-11-27), but for the one exception he made by name: the daily rule's picture shows an icon on the wall ("ignore the daily rule flag for that one"). Dark for readers until 2.0 (`lib/art/art.ts`, `ART_LIVE`).

From 2.1 the twelve places' pictures are the doors of Discover, on a phone and on a computer (his word, 2026-12-24; `components/discover/DoorTiles.tsx`), where the tiles recorded above stood; those are still drawn by Search, Theology, Community's head, onboarding and the shared pictures.

| File | Place | Source in docs/brand/art |
|---|---|---|
| `public/art/parish.v2.{webp,avif}` | Find a parish | `ref/mist-reference.jpg` |
| `public/art/history.v2.{webp,avif}` | Orthodox History | `mist/picked/discover-history.jpg` |
| `public/art/councils.v2.{webp,avif}` | Councils | `mist/picked/discover-councils.jpg` |
| `public/art/chants.v2.{webp,avif}` | Chants | `mist/picked/discover-chants.jpg` |
| `public/art/shop.v2.{webp,avif}` | Shop | `mist/picked/discover-shop.jpg` |
| `public/art/start.v2.{webp,avif}` | Start here | `mist/picked/discover-start.jpg` |
| `public/art/reading.v2.{webp,avif}` | Reading | `mist/picked/masthead-reading.jpg` |
| `public/art/quiet.{webp,avif}` | Onboarding, Quiet | `mist/picked/onboarding-quiet.jpg` |
| `public/art/rule.{webp,avif}` | Onboarding, A daily rule | `mist/picked/onboarding-daily-rule.jpg` |
| `public/art/saints.v2.{webp,avif}` | Saints | `mist/picked/discover-saints.jpg` |
| `public/art/theology.v2.{webp,avif}` | Theology | `mist/picked/discover-theology.jpg` |
| `public/art/bible.v2.{webp,avif}` | The Bible's front page | `mist/picked/email-left-off.jpg`, by way of its larger master `mist/large/email-left-off.webp` (made on our own machine, `docs/plans/v2.1/pictures/`) |
| `public/art/calendar.v2.{webp,avif}` | Calendar | `mist/picked/discover-calendar.jpg` |
| `public/art/walkthroughs.v2.{webp,avif}` | Walkthroughs | `mist/picked/discover-walkthroughs.jpg` |
| `public/art/chat.v2.{webp,avif}` | Chat | `mist/picked/discover-chat.jpg` |
| `public/art/plus.v2.{webp,avif}` | Purify Plus | `mist/picked/plus-library.jpg`, by way of its larger master `mist/large/plus-library.webp` (the same) |
| `public/whats-new/2.0/banner.{webp,avif}` | The 2.0 release, over the bell's pinned update and at the head of What's new | `ref/mist-reference.jpg`, from his full-size copy `docs/plans/v2.0/update-images/banner-2.0-original.jpg`, cut to 16:9 at 1600 by 900 |
| `public/whats-new/2.1/banner.{webp,avif}` | The 2.1 release, in the same two places | `mist/picked/email-release.jpg`, cut to 16:9 at its full height and enlarged to 1600 by 900 (`docs/plans/v2.1/banner-2.1/`); his yes, 2026-12-18 |

## The pictures readers share, at more of their pixels (2.0)

A shared picture draws its artwork as large as it stays sharp, and where Commons holds more of a picture, the website keeps a larger copy of it under `public/covers/share/` for the renderer to ask for first (`scripts/share-pictures.mjs`; the record is `docs/plans/v2.0/share-pictures/README.md`). Each copy is cut from the file its picture was cut from, with the same cut, at more of that file's pixels, so its licence is the one already recorded: the Fathers' covers in `docs/licensing/COVER_ICONS.md`, the councils in `HISTORY_MEDIA.md`, the carried icons in `lib/saints/iconRights.ts`. The script reads each licence again on its file page before it cuts, and cuts nothing whose page no longer states public domain or CC0. One copy comes from another file:

| File | For | Work | Artist, as the page gives it | Date of the work | Licence, read 2026-12-06 | Source | The cut |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `covers/share/looks/trinity.v1.jpg` | The Trinity look of a shared verse, whose tile is `theology.v2.webp` above | The Holy Trinity, Tretyakov Gallery | Andrei Rublev | early 15th century | Public domain, as its page states | [Commons](https://commons.wikimedia.org/wiki/File:Andrey_Rublev_-_%D0%A1%D0%B2._%D0%A2%D1%80%D0%BE%D0%B8%D1%86%D0%B0_-_Google_Art_Project.jpg), 3231 by 4000; Commons' 1920 copy | 1634 by 1277 at 141,416 of the 1920 copy: the tile's own view, measured on 684 matching points by `scripts/lib/find-cut.py`; each colour's mean and spread brought to the tile's, so the look is the one chosen; 701 KB |

## The front page, under Learn

Three pictures take turns there, one to each line on the Church
(`lib/marketing/frontPath.ts`, `PATH_CHURCH`). All are cut to one frame by
`scripts/art/front-path.mjs` into `public/front/`, at two widths, and nothing
in them is made new: only the ground round the chalice is darkened.

| Files | Work | Artist | Date | License | Source |
| --- | --- | --- | --- | --- | --- |
| `chalice.v1`, `chalice-2x.v1` | Chalice with Apostles Venerating the Cross, silver, partly gilded, from Kaper Koraon in Syria | Byzantine, unknown | Early 7th century | CC0 | [The Walters Art Museum, 57.636](https://art.thewalters.org/object/57.636/): the museum's own photograph, its white ground brought down to the page's night. The source is kept at `docs/brand/art/path/chalice.jpg` |
| `evangelist.v1`, `evangelist-2x.v1` | Leaf from a Lectionary with St Matthew, tempera and gold on vellum | Anonymous, Constantinople | 1057 to 1063 | CC0 | [The Cleveland Museum of Art, J. H. Wade Fund, 1942.1512](https://clevelandart.org/art/1942.1512) |
| `apostles.v1`, `apostles-2x.v1` | The Synaxis of the Twelve Apostles, the Pushkin Museum | Anonymous master of Constantinople | early 14th century | Public domain (PD-Art, PD-old-100-expired) | `public/history/media/council-of-jerusalem.v2.jpg`, `HISTORY_MEDIA.md` |

The leaf was fetched on 2026-12-26 from the museum's own open access
(`1942.1512_print.jpg`, 1536 by 1789, its largest; sha256 begins `c04d84d7`)
and cut to 706 by 744 from 284px in and 494px down: the evangelist and his
desk, and nothing of the painted columns round him or of the leaf's edge. The
white marks on his sleeve and his desk are the painting's own, where the
colour is lost. The cut is kept at `docs/brand/art/path/evangelist-matthew.jpg`.
The museum says of the book that it was a lectionary, read in the services,
given to the monastery of the Holy Trinity at Chalke in 1063.

## The front page, the four Apostles

Four icons stand under his question, one to each Apostle (`PATH_FOUR`, the
same file), five wide and six tall, cut by the same script to 320 by 384. They
are cut and made smaller, and nothing else.

| Files | Work | Artist | Date | License | Source |
| --- | --- | --- | --- | --- | --- |
| `st-james.v1` | St. James, the brother of the Lord: a part of an icon of him with St. Florus and St. Laurus, State Russian Museum, St. Petersburg | Unknown; a Russian icon | 15th century | Public domain (PD-old-70) | [Commons](https://commons.wikimedia.org/wiki/File:Saints_Iacov,_Flor,_and_Lavr._State_Russian_Museum._St._Petersburg.jpg), crediting pravicon.com (icon 3168), 1244 by 1550, fetched on 2026-12-27 (sha256 begins `73f92612`) and cut to 330 by 396 from 456px in and 102px down. The cut is kept at `docs/brand/art/path/st-james.jpg` |
| `st-peter.v1` | St. Peter, of the deesis row of Kirillo-Belozersk, board 08 | Anonymous Russian icon painter | 1497 | Public domain (PD-Russia-expired) | `public/covers/saints/apostle-peter.v1.jpg`, `SAINT_HEROES.md` |
| `st-mark.v1` | St. Mark, wood and tempera, Central Russia, Museum of Christian Culture, St. Petersburg | Unknown Russian icon painter | Second half of the 18th century | Public domain | `public/covers/authors/apostle-mark.v1.jpg`, `COVER_ICONS.md` |
| `st-andrew.v1` | St. Andrew, of the deesis row of Kirillo-Belozersk, board 15 | Anonymous Russian icon painter | 1497 | Public domain (PD-Russia-expired) | `public/covers/saints/apostle-andrew.v1.jpg`, `SAINT_HEROES.md` |

Christ's icon over them is History's own file (`public/history/line/christ.v1`):
Christ of the Vysotsky row, by a Byzantine master, 1387 to 1395, Tretyakov
Gallery, Moscow. Public domain (PD-old).
[Commons](https://commons.wikimedia.org/wiki/File:Christ_Pantocrator_from_Vysotsky_chin_(14c,_Tretyakov_gallery).jpg),
1300 by 2031.

## The front page, the rest

| Files | Work | Artist | Date | License | Source |
| --- | --- | --- | --- | --- | --- |
| `st-clement.v1` | St. Clement of Rome: a part of the mosaic in the Cathedral of St. Sophia, Kyiv | Unknown mosaicist | 11th century | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Clemens_Romanus.jpg), the Google Art Project's photograph, 494 by 618, taken on 2026-12-26 (SHA-1 `399555ef1654e18a37024776339eb05a61078078`), kept as `docs/brand/art/path/st-clement.jpg`; the same as `clement-of-rome.jpg` in `lib/saints/iconRights.ts`. Cut at left 27, top 0, 440 by 550. It stands on the wall under Discover alone, since the site keeps no cover portrait of him |
| `phone-paul.v1`, `phone-paul-2x.v1` | The app's own page of the Apostle Paul, in a plain phone body of our own | Purify | 2026-12-27 | Ours; the icon in it is `public/covers/saints/apostle-paul.v1.jpg`'s own (`SAINT_HEROES.md`) | A picture of the app's page, set in a body rendered in Blender from no maker's design (`docs/brand/art/path/phone-paul.webp`) |
| `chanters.v2`, `chanters-2x.v2`, `door.v2`, `door-2x.v2` | Two chanters at a stand; a church with its door open | Purify | 2026-12 | Ours, chosen by him | `docs/brand/art/mist/`, `docs/plans/v2.1/suggestions/notes/64-front-page-rest/versions/door/` |

## The prayer book's rows (2.1, N25)

One small square beside each prayer of the prayer book on Prayers (`lib/prayers/plates.ts`), written 144 by 144 to
`public/icons/prayer/book/<id>.v1.webp`. Each is a cut of a picture the repository already holds, made smaller and
nothing else, so its rights are the ones recorded there; they were read again in these files on 2027-01-01. The cut is
given as the middle, across and down, and the side, each as a share of the picture's width. Why each prayer stands under
its icon: `docs/plans/update-notes/prayers/clergy-icons.md`.

| Row | Work | Cut from, and where its rights are recorded | The cut |
| --- | --- | --- | --- |
| `lords-prayer` | Christ with the Gospel open, of the Vysotsky row, Tretyakov Gallery, 14th century | `public/shop/media/deesis-wooden-diptych.jpg`, `SHOP_MEDIA.md` | 0.535, 0.44, 0.62 |
| `creed` | The Three Hierarchs, a Novgorod icon before 1917 | `public/icons/prayer/three-hierarchs.v2.jpg`, `lib/prayers/icons.ts` | 0.515, 0.34, 0.90 |
| `upon-waking` | The Holy Trinity, St. Andrei Rublev, 1425 to 1427 | `public/theology/subjects/trinity.jpg`, above | 0.50, 0.40, 0.62 |
| `before-meals` | The Prophet Elijah in the wilderness, from the Levant, 18th century | `public/covers/feelings/loneliness.v1.jpg`, `COVER_ICONS.md` | 0.44, 0.52, 0.86 |
| `after-meals` | The Mother of God of Kazan | `public/shop/media/theotokos-of-kazan-mounted.jpg`, `SHOP_MEDIA.md` | 0.56, 0.55, 0.78 |
| `before-sleep` | The Archangel Gabriel | `public/shop/media/guardian-angel-mounted.jpg`, `SHOP_MEDIA.md` | 0.47, 0.56, 0.80 |
| `repentance` | The Prophet and King David, Kirillo-Belozersk, 1497 | `public/covers/david.v1.jpg`, `READ_COVERS.md` | 0.55, 0.30, 0.52 |
| `protection` | The Archangel Michael, Kirillo-Belozersk, 1497 | `public/covers/saints/archangel-michael.v1.jpg`, `SAINT_HEROES.md` | 0.66, 0.25, 0.48 |
| `names` | St. John the Forerunner, a mosaic of the 12th century | `public/shop/media/st-john-the-forerunner-mounted.jpg`, `SHOP_MEDIA.md` | 0.50, 0.55, 0.80 |
| `departed` | The Entombment of Christ, Tretyakov Gallery, 15th century | `public/icons/prayer/entombment.v2.jpg`, `lib/prayers/icons.ts` | 0.36, 0.93, 0.60 |
| `pre-communion` | The Mystical Supper, Kirillo-Belozersk, 1497 | `public/theology/subjects/mystical-supper.jpg`, above | 0.50, 0.72, 0.72 |
| `thanksgiving` | The Communion of St. Mary of Egypt, a Serbian icon, 1723 | `public/saints/icons/mary-of-egypt.v3.jpg`, `lib/saints/iconRights.ts` | 0.54, 0.50, 0.92 |
| `lent-ephrem` | St. Ephraim the Syrian, a mosaic of Nea Moni, 11th century | `public/covers/authors/ephraim-the-syrian.v1.jpg`, `COVER_ICONS.md` | 0.52, 0.46, 0.76 |
| `akathist` | The Mother of God of Vladimir, early 12th century | `public/icons/prayer/theotokos-of-vladimir.jpg`, `lib/prayers/icons.ts` | 0.42, 0.55, 0.72 |
| `pascha` | The Anastasis, a Russian icon, about 1500 | `public/icons/prayer/anastasis.jpg`, `lib/prayers/icons.ts` | 0.50, 0.55, 0.62 |

## The icons at the head of a prayer's page (2.1, N25)

The same pictures as the rows above, whole, for the page each row opens (`lib/prayers/headIcon.ts`), written to
`public/icons/prayer/whole/<id>.v1.webp` in the pixels their source has or fewer, never enlarged. Eleven were cut; the
Creed, the prayers for the departed, the Akathist, the Paschal prayers, the prayers of the day and the Hours use the files
of `lib/prayers/icons.ts` as they are. Read again in the same files on 2027-01-01. The cut is given as left, top, right and
bottom, each as a share of the picture, where a border of wall, cloth or board was left out.

| Head | Work | Cut from | Pixels | The cut |
| --- | --- | --- | --- | --- |
| `lords-prayer` | Christ with the Gospel open, of the Vysotsky row, Tretyakov Gallery, 14th century | `public/shop/media/deesis-wooden-diptych.jpg` | 505 by 789 | Whole |
| `upon-waking` | The Holy Trinity, St. Andrei Rublev, 1425 to 1427 | `public/theology/subjects/trinity.jpg` | 566 by 703 | Whole |
| `before-meals` | The Prophet Elijah in the wilderness, from the Levant, 18th century | `public/covers/feelings/loneliness.v1.jpg` | 564 by 705 | Whole |
| `after-meals` | The Mother of God of Kazan | `public/shop/media/theotokos-of-kazan-mounted.jpg` | 562 by 708 | 0.052, 0.078, 0.944, 1 |
| `before-sleep` | The Archangel Gabriel | `public/shop/media/guardian-angel-mounted.jpg` | 557 by 715 | Whole |
| `repentance` | The Prophet and King David, Kirillo-Belozersk, 1497 | `public/covers/david.v1.jpg` | 599 by 665 | 0.08, 0, 0.98, 1 |
| `protection` | The Archangel Michael, Kirillo-Belozersk, 1497 | `public/covers/saints/archangel-michael.v1.jpg` | 564 by 705 | Whole |
| `names` | St. John the Forerunner, a mosaic of the 12th century | `public/shop/media/st-john-the-forerunner-mounted.jpg` | 524 by 760 | Whole |
| `pre-communion` | The Mystical Supper, Kirillo-Belozersk, 1497 | `public/theology/subjects/mystical-supper.jpg` | 542 by 735 | Whole |
| `thanksgiving` | The Communion of St. Mary of Egypt, a Serbian icon, 1723 | `public/saints/icons/mary-of-egypt.v3.jpg` | 450 by 600 | Whole |
| `lent-ephrem` | St. Ephraim the Syrian, a mosaic of Nea Moni, 11th century | [File:Ephrem the Syrian (mosaic in Nea Moni).jpg](https://commons.wikimedia.org/wiki/File:Ephrem_the_Syrian_(mosaic_in_Nea_Moni).jpg), public domain, the photograph `COVER_ICONS.md` records for `ephraim-the-syrian.v1.jpg` | 498 by 719 | 0.337, 0.102, 0.854, 0.867, of a photograph of 963 by 940 |

## The icons of Pray together (2.1, N46)

The icon a request for prayers stands under, on its row and whole at the head of its page (`lib/campaigns/need.ts`), and the
one over tonight's prayer (`lib/campaigns/nine.ts`). Two whole icons and nine rows were cut on 2027-01-02, to
`public/icons/prayer/need/`, in the pixels their source has or fewer, never enlarged. Every other whole one is a file the
prayers already had. Each row is its icon cut to the faces, 168 by 210. Read again in the same files on 2027-01-02. Why each
icon stands with its need, for a priest: `docs/plans/update-notes/community/pray/for-a-priest.md`.

| Icon | Work | Cut from, and where its rights are recorded | Whole, in pixels |
| --- | --- | --- | --- |
| `trinity` | The Holy Trinity, St. Andrei Rublev | `public/shop/media/holy-trinity-rublev-mounted.jpg`, `SHOP_MEDIA.md` | `need/trinity.v1.webp`, 656 by 820 |
| `theotokos-of-vladimir` | The Theotokos of Vladimir, Tretyakov Gallery, 12th century | `public/covers/saints/theotokos.v1.jpg`, `SAINT_HEROES.md` | `need/theotokos-of-vladimir.v1.webp`, 720 by 900 |
| `christ-pantocrator` | Christ Pantocrator, St. Catherine's Monastery, Sinai, 6th century | `lib/prayers/icons.ts` | `christ-pantocrator.v3.jpg`, 749 by 1463 |
| `mystical-supper` | The Mystical Supper, Kirillo-Belozersk, 1497 | above | `whole/pre-communion.v1.webp`, 542 by 735 |
| `crucifixion` | The Crucifixion, a Sinai icon, 12th century | `lib/prayers/icons.ts` | `crucifixion.v2.jpg`, 599 by 790 |
| `pentecost` | The Pentecost, a Russian icon, the 1420s | `lib/prayers/icons.ts` | `pentecost.jpg`, 595 by 800 |
| `anastasis` | The Anastasis, a Russian icon, about 1500 | `lib/prayers/icons.ts` | `anastasis.jpg`, 542 by 800 |
| `entombment` | The Entombment of Christ, Tretyakov Gallery, 15th century | `lib/prayers/icons.ts` | `entombment.v2.jpg`, 529 by 774 |
| `three-hierarchs` | The Three Hierarchs, a Novgorod icon before 1917 | `lib/prayers/icons.ts` | `three-hierarchs.v2.jpg`, 585 by 728 |
| `christ-enthroned` | Christ enthroned, a Russian icon, 13th century | `lib/prayers/icons.ts` | `christ-enthroned.jpg`, 249 by 360 |
