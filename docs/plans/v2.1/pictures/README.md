# Every picture sharp on a phone (2.1)

His word, 2026-12-28, with Today's evening on his phone: "image shown here is low quality ensure this and the rest stays high quality". For Android 122 and iPhone 43.

**The rule:** no picture is stretched more than about 1.25 times on his phone (434 by 964 points at 2.8125, so 1220 real pixels across), and none shows a ring, a block or a smear at its real pixels.

## What was mended

Stretch is how many times larger than itself the picture was drawn on his phone. Each has the same picture, crop, place, size and tone as before.

| Picture | Where | Was | Stretch | Now | Stretch | How |
|---|---|---|---|---|---|---|
| Today, evening | Today | 724 wide | 1.69 | 1280 | 0.95 | made larger on our machine |
| Today, morning | Today | 640 | 1.91 | 1280 | 0.95 | the same |
| The two, for a tablet | Today | 1024 | 1.6 (iPad) | 1640 | 1.0 | the same |
| The Bible's book | Bible | 1024, 0.13 bits a pixel | 1.95 | 1720 | 1.16 | the same |
| The library | Plus, the paywall | 1024 | 1.42 | 1440 | 1.01 | the same, with four small places kept from the old one |
| Twelve doors | Discover | 1024, 0.05 to 0.39 bits | 1.08 | 1024, 0.2 to 0.9 bits | 1.08 | cut again from his own picks, saved with their grain |
| Christ Pantocrator | Prayers, Holy Week's plan | 392 | 1.36 | 749 | 0.71 | the larger copy Theology already carried; the small one is gone |
| The Theotokos of Vladimir | Advent's plan, her page, Saints | 281 | 1.89 | 456 | 1.17 | from the prayers' own copy |
| The Vladimir, square | Agni Parthene | 640 | 1.91 | 1088 | 1.12 | from her page's picture |
| Twenty-two saints | their pages | 297 to 315 | 1.74 | 450 | 1.22 | from the covers' larger copies |

The twenty-two, by their days: Seraphim of Sarov, Peter, Athanasius, Macarius the Great, Meletius, Eustathius, Gregory the Dialogist, Gregory Palamas, Mary of Egypt, James the son of Zebedee, Florian, Arsenius, John the Theologian, Jerome, Jude, Paul, Mary Magdalene, the Seven Sleepers, Matthias, Hilarion, Matthew, Spyridon.

`before-after.jpg` shows ten of them pixel for pixel, taken from build 121's own pages and from this export.

**Weight:** 84.3 MB packed and 227.7 on disk (the ceilings are 85.0 and 240). These pictures are 1.66 MB of it; about 0.4 MB came back when nine pictures only the website's front page shows were left out of the apps (`scripts/native-build.mjs`).

**Looked at:** 75 kinds of page measured in the export at his phone, 393 by 852 and 820 by 1180; every changed picture opened beside the old. **Not looked at:** a real phone; pages that need an account; the large pictures ten saints' pages ask the website for.

## What was left, and why

- **The heads of the services:** the Anastasis (Morning Prayers, 2.25), the Crucifixion (the Sixth Hour, 2.04). They are the worst left. Their files are 542 and 599 wide, no larger copy is kept here, and their records name the work but not the file on Commons. Commons refused the first request of 2026-12-28 at 07:06 UTC (429), so it was not asked again. Two likely files, found by a web search and never opened or laid over ours: [Icon 1500s Anastasis.JPG](https://commons.wikimedia.org/wiki/File:Icon_1500s_Anastasis.JPG) (National Museum, Stockholm; it is needed 980 wide or more) and [Crucifixion Icon Sinai 12th century.jpg](https://commons.wikimedia.org/wiki/File:Crucifixion_Icon_Sinai_12th_century.jpg) (980 too). Each is used only if it is the very same panel and its page says public domain, and its name then goes into `lib/prayers/icons.ts`.
- **What the two files are** (their pages' own data, read by the Overseer at 07:26 and 07:37 UTC; the pictures themselves were refused twice more, the second time after the ten minutes the site had asked for, so nobody asks again from here). `File:Icon 1500s Anastasis.JPG`: 2029 by 2994, the very shape of ours (542 by 800), the only such icon in the museum's folder there, so it is most likely ours. Its page asks for the photographer's name (Bjoertvedt, CC BY-SA 3.0), and our row says public domain: when it is proved to be ours, the row and the credits page (`lib/saints/iconRights.ts`, `/credits`) name them. `File:Crucifixion Icon Sinai 12th century.jpg`: 1053 by 1396, public domain, nearly the shape of ours. Edgar can save both in a browser in a minute; then they are laid over ours and cut.
- **The Third Hour's Pentecost** (595 wide, 2.05), the third head of the same kind: the walk of the export has named it since build 118. The likely file, by a web search on December 28 and never opened: `File:Pentecost (1420s, Sergiev Posad).jpg` on Commons, the very work and years our record names. It is used only if it is the same panel and its page says public domain.
- **Icons with a larger file on Commons, and no copy here:** the feasts on Today (Nativity 1.30, Pascha 1.36, Pentecost 1.44), the councils (Chalcedon 1.56, Constantinople III 1.52, II 1.43), the other chants' covers (640), and most saints' pages (1.74: 230 or so icons are 315 wide or less).
- **The rooms of the looks** (Dawn, Blush, Rose, Lavender, Olive): 1.13, not stretched, but a faint step can be seen in their long fades. Saved finer they would pass the 1 MB their folder is held to.
- **Not faults:** Theology's large backgrounds and the one behind Reading are blurred or faint on purpose (they measure 2 to 3.4). `public/art/quiet` and `rule` are shown to nobody yet.

**What all the saints would take:** 450 wide costs about 30 KB more each, about 7 MB for every icon, which the app has no room for. The way that fits: the app keeps the small one, and with a signal asks the website for the large one, as ten saints' pages do already.

## How a new picture is made from now on

1. **Find how large it is drawn**: `node measure.mjs <an export's folder> <out.json>`, then `node table.mjs`. Save it at 1.0 to 1.25 of that and no more.
2. **Cut down, never up**, from the largest original its record names, and name that file in the record.
3. **An icon, a fresco, a manuscript or a photograph never goes through a model.** It is cut again from a larger file or stays (`icons.mjs`).
4. **A drawing of our own** may be made larger on our own machine: `enlarge.py` (Real-ESRGAN x4plus with ncnn; the weights come in the PyPI package `sr-vulkan-model-realesrgan`, installed outside the repository), then `master.mjs`, which holds its light and dark to the old one's. Look at it beside the old, four times enlarged: crosses, windows, hands, heads, shelves. Where the model drew something that is not there, give `master.mjs` that box and it keeps the old one's. The masters stand in `docs/brand/art/mist/large/`.
5. **Keep the grain.** A dark sky needs a grain of about 2 levels and a high quality (WebP 94 to 97, AVIF 88), or it comes back in rings. `flat.py` counts the dead blocks.
6. **A changed picture gets a new name** (`.v2`), and every line that names it follows. A saint's icon also gets a line in `RECUT` (`lib/journal/covers.ts`), since a reader's journal page keeps its cover by the file's name, and a letter already sent asks the website for it by the old one (`app/(app)/saints/icons/[file]/route.ts` sends it on).
7. The least widths are held by `lib/media/__tests__/carriedWidths.test.ts` and `lib/today/__tests__/firstScreenPictures.test.ts`.
