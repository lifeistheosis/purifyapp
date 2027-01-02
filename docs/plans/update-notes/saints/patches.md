# Patches for the saints' pages, each with its source

Each is its own file, made over the branch and over `origin/main`. After a patch goes in, `node scripts/page-dates.mjs` gives the page its new day: the push guard asks for it on a push to `main`.

## Where each stands, January 2, 2027, 01:10 UTC

| The patch | What it is | Where it stands |
|---|---|---|
| `seraphim`, `seraphim-more`, `malachi`, `anthony`, `xenia` | Four saints of January, made true | **Live** with the website's January update. Looked at on [St. Seraphim's](https://purifyapp.net/saints/seraphim-of-sarov), [the Prophet Malachi's](https://purifyapp.net/saints/prophet-malachi), [St. Anthony's](https://purifyapp.net/saints/anthony-the-great) and [St. Xenia's](https://purifyapp.net/saints/xenia-of-rome) pages |
| `new-icons.patch` | The first pictures of thirteen saints | **On the branch, for Ven's own test build alone.** He shows them to his priest on his phone (`icons-for-a-priest.pdf` is the same on paper). Then his tap, then "When the priest has said Yes" below |
| `lighter-icons.patch` | Nine icons at the size a screen draws them | **On the branch** since January 2 |
| `life-of-antony.patch` | One word of a Father's book, as it is printed | **On the branch** since January 2 |
| `old-icons-nine.patch` | January 1, 2027. Old icons for nine saints, in place of today's pictures | **Not laid on.** Ven said No on January 1, 19:32 UTC. Kept since each picture is found, proved and cut, should he ever ask for one |
| `old-icons-drawn.patch` | January 1, 2027. Drawings of about 1600 for eight saints | **Not laid on.** Ven said "Wait for an icon" on January 1, 19:32 UTC. Kept since the drawing is still the only old free picture found of each |
| `old-icons.patch` | January 1, 2027. The two before it in one, all seventeen | **Not laid on,** by the same two answers. Kept since the halves cannot lie on each other, and this one shows how they go together |

**How the thirteen wait.** Their pictures, their rights and their round faces are on the branch. A build for Ven's own phone shows them (`NEXT_PUBLIC_TEST_BUILD=1`, `../all-in.md`). A build for a store and the website do not: the saint's page, the lists, the journal's covers and the credits leave them out, and `lib/saints/__tests__/waitingIcons.test.ts` holds each of these. An app's export for his phone was built and looked at on January 2, 01:05 UTC.

**More wait the same way: old painted icons where readers see a print** (`icons.md`, the table of them). There the line in `lib/saints/saints.ts` names both, `waits("<the old icon>", "<today's picture>")`, and the row in `lib/saints/iconRights.ts` names today's as `until`. His build shows the old icon on the saint's page and on his books (`lib/reading/coverArt.ts`); a reader keeps what he has. An app for a store leaves the waiting files out (`scripts/lib/waiting-icons.mjs`). **The twenty-one on paper, for his priest: `icons-for-a-priest-2.pdf`,** three sides: six with a question, six whom the wall names and no more, nine with nothing to ask.

**When the priest has said Yes,** for each saint of whom he says it:

1. `lib/saints/saints.ts`: `waits("/saints/icons/<slug>.jpg")` becomes the address alone, and so does the first of two. Where the saint has a book, `waits(` goes from his line in `lib/reading/coverArt.ts` too. The old print stays in `public/`: a journal page may wear it.
2. `lib/saints/iconRights.ts`: the row loses `waits: true`, and its `until` where it has one.
3. `lib/saints/__tests__/everySaintAPicture.test.ts`: the saint leaves `WAITING`. `waitingIcons.test.ts` loses the saint too, and goes with the last one.
4. `node --experimental-strip-types scripts/emit-saint-briefs.mjs` writes the short list again.
5. Where the saint has a story (`story/<slug>.json`): `"waits": true` comes out of it, and `node scripts/stories.mjs <slug>` writes it again.
6. `docs/1.9-build/ICON-PERMISSIONS.md`: the note that no letter is needed, for the five who had one asked for. Its words are in `new-icons.patch`.

A picture he says No to leaves the branch, and its saint goes back to the list of those looked for.

**Three of these pictures have one more new name.** The branch names them `anthony-the-great.v3.jpg`, `prophet-malachi.v3.jpg` and `xenia-of-rome.v3.jpg` since January 1, 20:02 UTC (`cf6d50491`, the fixes): the same pictures, to the last byte. The live website keeps `.v2` until its next push. Where a patch below says `.v2` of one of the three, it is `.v3` now, and the next picture of any of them would be `.v4`.

**The order on the live website:** the fixes' `icons-kept.patch` first, then `new-icons.patch`, then `lighter-icons.patch`. Tried on January 2, 2027 in that order over `74e1dd3ae`, and the last two over the branch at `33010a163`: each lies on clean. The other way round `icons-kept.patch` does not fit.

## St. Seraphim of Sarov, January 2

**`seraphim.patch`: one sentence in `lib/saints/saints.ts`.**

| The page says | It should say | Source |
|---|---|---|
| "At nineteen he entered the Sarov hermitage and was tonsured Seraphim, 'fiery one.'" | "He came to the Sarov monastery on November 20, 1778, served there eight years as a novice, and was then tonsured with the name Seraphim, 'fiery one.'" | [oca.org, January 2](https://www.oca.org/saints/all-lives/2027/01/02): he came to Sarov on November 20, 1778, and "after eight years as a novice at the Sarov monastery, Prochorus was tonsured with the name Seraphim" |

Looked for elsewhere: the slip stands in this one sentence. His short text, the calendar's line on January 2 and on July 19, the cards and the day's message do not say it. The German life says that he entered at nineteen and received the name later, which agrees with the year of birth it gives; the next patch mends both. No other language has a life of him.

**`seraphim-more.patch`: the rest of his page, over the first.** The Church's page tells these otherwise. It can go in with the first or wait.

| The page says | It should say | Source |
|---|---|---|
| Born July 19, 1759 | July 19, **1754** | oca.org, January 2. The Russian Church kept the 250th year of his birth in 2004 ([Vesti, August 1, 2004](https://www.vesti.ru/article/2349846)). Some books say 1759 |
| "An apparition of the Theotokos in his youth confirmed his calling" | She came to him in a dream when he lay ill as a boy, and promised to heal him | oca.org, January 2 |
| A hermit for sixteen years, six miles away | Fifteen years, three and a half miles away | the same |
| He read "the Scriptures from cover to cover each week" | The whole New Testament each week | the same |
| A thousand nights on a granite rock | A thousand days and nights, on a great rock in the forest and a small one in his cell | the same |
| "A band of robbers" | Three. He asked that they not be punished | the same |
| "Fifteen years of total enclosure and silence" | In 1810 he shut himself in his cell, after five years let the monks in and kept silence, and on November 25, 1825 the Theotokos told him to end it | the same |
| The Conversation is "the most famous Russian Orthodox spiritual text of the nineteenth century" | It was written down by Motovilov, and found and printed in 1903. The claim is dropped: no source measures it | the same |
| "The candle still burning beside him" | On his knees before an icon of the Mother of God, his arms crossed on his chest | the same |
| German: born 1759, entered at nineteen | Born 1754, entered on November 20, 1778 | the same |

With both in, the saints', the search engines' and Today's unit tests passed: 94 files, 2,727 tests (January 1, 14:55 UTC).

## The Prophet Malachi, January 3

**`malachi.patch`: his icon of 1497 in place of a black and white print.**

- **The picture.** The prophets' row of the Kirillo-Belozersky monastery, 1497, public domain: the icon his book already wears in the app. His name stands in red beside him, and his scroll carries his prophecy of the messenger sent to prepare the way. Cut from our own square of it (`public/covers/malachi.v1.jpg`, 768 by 1024 of its 1024 by 1024) to 450 by 600, 60 KB.
- **The Sunday letter of January 3 is about him.** With this on the website before it goes, it goes out with the icon.
- The new name was `prophet-malachi.v2.jpg`, with its line in `RECUT`. It is `.v3` now.
- His words on the page do not change.

## St. Anthony the Great, January 17

**`anthony.patch`: a whole, large icon in place of a picture 152 wide.**

- **The picture.** An icon of the 18th century from the Levant, public domain, the one his books and his sayings in the app already wear. It is cut from our own copy of 1536 by 1920 (`public/covers/share/authors/anthony-the-great.v1.jpg`) to 480 by 600, 43 KB. The old wall painting leaves: it was small, and it might not leave the app.
- **Why not the fresco of Banjane** (soon after 1321, BLAGO Fund). Its eyes are scratched away. And its licence asks for the photographer's name wherever it stands: the widget of everyone whose patron he is, a journal banner and the Sunday letter have no room for a name, so he would have vanished from all three. It can open his story in cards (`story/anthony-the-great.md`), where the name has room.
- **What changes by itself.** The Sunday letter of January 17 is about him, and it goes out with his face; until now it would have gone without.
- The new name was `anthony-the-great.v2.jpg`, and is `.v3` now. The line in `RECUT` is in the patch, so an old letter and a journal page that wears the old picture still open.

## St. Xenia of Rome, January 24

**`xenia.patch`: her entry, and a true icon in place of a black and white print.**

| The page says | It should say | Source |
|---|---|---|
| "neither calls her Xenia. No fuller account in public-domain English has been found" | She was born Eusebia, of a noble Roman house; her parents had her marriage ready; she left in secret by sea with two servant women and took the name Xenia, "stranger"; at Mylasa she built a church of St. Stephen and a monastery for women, and died there in peace | [oca.org, January 24](https://www.oca.org/saints/all-lives/2027/01/24) and the Church of Greece, [January 24](https://apostoliki-diakonia.gr/eortologio/january/24-january/). Both tell it. Only the OCA gives the name Eusebia, which A Dictionary of Christian Biography II (1880) has too |
| "Of the fifth century" under her name | "Founder of a monastery at Mylasa" | the same |

Left out, because only one of the two says it: that she was made a deaconess, and the year 450.

- **The picture.** St. Xenia in the painted calendar of the narthex of Peć, 1565, between St. Clement (January 23) and St. Xenophon (January 26), her name on the wall. BLAGO Fund, CC BY 4.0, and her page names the Fund: [its page](https://www.blagofund.org/Archives/Pec/Narthex/Pictures/EasternNave/1stBay/NorthWall/2ndzone/IMG_2338.html). Cut from 1067 by 1600 to 450 by 600, 56 KB. Dečani has an older one, but its wall calls her a martyr, so it was left.
- **No line in `RECUT`, on purpose.** An old address may not lead to a picture that must name its maker, and `lib/journal/__tests__/covers.test.ts` holds that. The old print stays in the app (18 KB), since a journal page may wear it.
- **The Sunday letter.** It would have sent such a picture with no name under it. Two lines in `lib/email/saintCard.ts` leave it out, as the widget does, and a test holds it for every saint. So the letter of January 24 stands on its words.

## Checked, January 1, 2027, 15:19 UTC

All five together, in any order, and each alone (St. Seraphim's second needs his first) apply over the branch and over `origin/main`. With all five in: typecheck 0 errors, 5,828 unit tests pass over the folders they touch, lint clean, and the four pages were looked at in a browser at 393 by 852. Not run: the apps' builds. They add 117 KB to the apps.

## Seventeen old icons: nine, and eight drawings

**Ven answered both questions on January 1, 2027, 19:32 UTC.**

- **The nine: No.** They stay as they are. St. Euplus stays too. If a painted icon of him as a deacon is ever met, in color and with clear rights, it gets a card of its own.
- **The eight: wait for an icon.** They keep the pictures they have until an old painted icon of each is found.

So none of the three patches is laid on, now or later, unless he says otherwise. What follows is the record of what was found. `old-icons.jpg` shows the seventeen before and after; it was made before August 3 was mended, and shows St. Dalmatus alone.

Should he ever ask: the halves touch neighbouring lines, so only one of the three is laid on. `old-icons-nine.patch` adds 145 KB to the apps, `old-icons-drawn.patch` 118 KB, `old-icons.patch` both.

All are public domain or CC0, so none needs a name beside it: each old address leads to the new picture (`RECUT`), and each may stand in the widget, a journal page and a letter. Each was looked at by eye: the right saint, whole, and sharp on a phone.

| | Saint | The picture | When and where | Name read on it | Its page |
|---|---|---|---|---|---|
| nine | St. Peter of Moscow | Painted icon, the Deesis row | 1497, Kirillo-Belozersky Monastery | In red beside him, partly worn | [Peter of Moscow](https://commons.wikimedia.org/wiki/File:Kirillo-Belozersky_iconostasis_18_-_Peter_of_Moscow.jpg) |
| nine | The Prophet Micah | Painted icon, the prophets' row | the same | On his scroll, his own words: "And thou, Bethlehem" | [Micah, Elijah, Gideon](https://commons.wikimedia.org/wiki/File:Kirillo-Belozersky_iconostasis_03._Micah,_Elijah,_Gideon.jpg) |
| nine | The Prophet Samuel | Painted icon, the prophets' row | the same | In red beside him | [Nathan, Haggai, Samuel](https://commons.wikimedia.org/wiki/File:Kirillo-Belozersky_iconostasis_02._Nathan,_Haggai,_Samuel.jpg) |
| nine | St. Stephen the Protomartyr | Wall painting, the sanctuary | about 1192, Panagia tou Arakos, Lagoudera, Cyprus. CC0 | In Greek: "Saint Stephen, the First Martyr" | on record in `lib/reading/authorCovers.ts` |
| nine | St. Alexander of Svir | Painted icon: the Holy Trinity comes to him | 1785 to 1799, Finnish National Gallery. CC0 | In the writing above | [A IV 3308](https://www.kansallisgalleria.fi/en/object/476560) |
| nine | St. Symeon the Stylite | Miniature, in one brown colour | about 985, the calendar of Emperor Basil II, in the facsimile of 1907 | At the head of the page, September 1 | [page 2](https://archive.org/details/gri_33125009877719/page/n26) |
| nine | St. Daniel the Stylite | the same | the same | At the head of the page, December 11 | [page 237](https://archive.org/details/gri_33125009877719/page/n261) |
| nine | St. Alypius the Stylite | the same | the same | At the head of the page, November 26 | [page 208](https://archive.org/details/gri_33125009877719/page/n232) |
| nine | St. Euplus of Catania | Drawing, black with one brown | about 1600, the icon painters' pattern book called the Stroganov, printed in Moscow in 1869 | Above him, August 11. A deacon, as he was | [leaf 416](https://archive.org/details/stroganovskiiiko00mosk/page/n416) |
| drawn | St. Basil the Blessed | the same | the same | August 2 | [leaf 406](https://archive.org/details/stroganovskiiiko00mosk/page/n406) |
| drawn | Sts. Isaac, Dalmatus and Faustus | the same | the same | August 3, all three: Isaac at the left, Faustus in the middle, Dalmatus at the right | [leaf 408](https://archive.org/details/stroganovskiiiko00mosk/page/n408) |
| drawn | St. Dometius the Persian | the same | the same | August 7 | [leaf 414](https://archive.org/details/stroganovskiiiko00mosk/page/n414) |
| drawn | St. Aemilian of Cyzicus | the same | the same | August 8 | [leaf 414](https://archive.org/details/stroganovskiiiko00mosk/page/n414) |
| drawn | St. Lawrence the Archdeacon | the same | the same | August 10 | [leaf 414](https://archive.org/details/stroganovskiiiko00mosk/page/n414) |
| drawn | St. Myron of Cyzicus | the same | the same | August 17 | [leaf 420](https://archive.org/details/stroganovskiiiko00mosk/page/n420) |
| drawn | St. Andrew Stratelates | the same | the same | August 19 | [leaf 422](https://archive.org/details/stroganovskiiiko00mosk/page/n422) |
| drawn | Sts. Adrian and Natalia | the same | the same | August 26 | [leaf 428](https://archive.org/details/stroganovskiiiko00mosk/page/n428) |

- **The drawings stand, as the book has them.** Cut at the shoulders they look unfinished. Standing, with their hands and their books, they are whole and sharp. They keep their own paper and lines: nothing colored, nothing redrawn, no model, and never tinted with a look. Each gives way the day a painted icon is free.
- **Ten have a fresco that asks for a name:** Pimen the Great, Thaddeus of Edessa, Titus of Crete, Eusignius, Photius and Anicetus, Diomedes, Florus and Laurus, Agathonicus, Lupus, Symeon of the Wonderful Mountain (`icons-found.json`, CC BY 4.0). How it could be done was settled with the Overseer on January 1: the fresco on the saint's page with the Fund's name, and a second picture that needs no name at the old address, in the widget, on a journal page and in a letter. **Not made, and not before Ven is asked:** his No to the nine came after it, and this is the same question.
- **Left out, because the drawing shows two of the three:** the Patriarchs Alexander, John and Paul.
- **Left as he is, at his word of December 27:** St. George.
- **Also in the patches:** the crops of the round faces and of four book covers, one accepted line in `scripts/check-picture-edges.mjs` (the white line painted on St. Stephen's wall), the two cards of the brand kit that show the pillar saints, and a test that now holds a standing figure by its height (600 of the 728 pixels a phone draws), since it is narrower than the others.

## The first pictures of thirteen saints who had none

**`new-icons.patch`: eight paintings and five drawings.** His Yes to the drawings where a saint has no picture: January 1, 15:54 UTC. It lies on the branch and on `origin/main` as both stand now. Nothing goes live before one who knows icons has looked. The apps grow by 561 KB.

| Saint | Day | The picture | When and where | How we know him | Its page |
|---|---|---|---|---|---|
| St. Arsacius of Constantinople | October 11 | Wall painting, the north-west pillar | about 1321, Gračanica. CC BY 4.0 | The first of four, named above them in Slavonic: Arsacius, Nectarius, Atticus and Sisinnius | [0121](https://www.blagofund.org/Archives/Gracanica/Pictures/Church_Interior/Columns/Northwest_column/Middle_zone/GRACANICA_1_090A0121.html) |
| St. Atticus of Constantinople | January 8 | Wall painting, the sanctuary | the same | In Slavonic beside him. The first letters are worn away | [7384](https://www.blagofund.org/Archives/Gracanica/Pictures/Church_Interior/Sanctuary_Space/East_side/GRACANICA_1_090A7384.html) |
| St. Flavian of Constantinople | February 16 | Wall painting, the prothesis | about 1317, St. George, Staro Nagoričane. CC BY 4.0 | The wall names a bishop Flavian in Greek, and not his city. **For one who knows** | [6334](https://www.blagofund.org/Archives/StaroNagorichane/Pictures/Interior/Altar_space/Prothesis/SNAGORICANE_1_080A6334.html) |
| St. Gennadius of Constantinople | November 17 | Wall painting, the south-east column | the same | In Greek, beside St. Anatolius, whom he followed | [5499](https://www.blagofund.org/Archives/StaroNagorichane/Pictures/Interior/Nave/East_columns/SNAGORICANE_1_080A5499.html) |
| St. Maximian of Constantinople | April 21 | Wall painting, the north-east column | the same | In Greek, beside St. Proclus, who followed him | [5600](https://www.blagofund.org/Archives/StaroNagorichane/Pictures/Interior/Nave/East_columns/SNAGORICANE_1_080A5600.html) |
| Sts. Onesiphorus and Porphyrius | November 9 | Wall painting, the south-east column | the same | In Greek: Porphyrius at the left, Onesiphorus at the right | [5048](https://www.blagofund.org/Archives/StaroNagorichane/Pictures/Interior/Nave/East_columns/SNAGORICANE_1_080A5048.html) |
| St. Theodore I of Constantinople | December 27 | Miniature, in one brown colour | about 985, the calendar of Emperor Basil II, in the facsimile of 1907 | The page says which Theodore: keeper of the vessels of the Great Church, made patriarch when Constantine had died | [page 277](https://archive.org/details/gri_33125009877719/page/n301) |
| St. Antony Kauleas of Constantinople | February 12 | the same | the same | The page names him Antony, called Kauleas | [page 393](https://archive.org/details/gri_33125009877719/page/n418) |
| Sts. Nicander and Hermas | November 4 | Drawing, black with one brown | about 1600, the same pattern book | Above them. Nicander the bishop at the right, Hermas the priest at the left | [leaf 72](https://archive.org/details/stroganovskiiiko00mosk/page/n72) |
| St. Lazarus of Mount Galesion | November 7 | the same | the same | Above him | [leaf 78](https://archive.org/details/stroganovskiiiko00mosk/page/n78) |
| St. Irenarchus and the Seven Women | November 28 | the same | the same | Above him. He is drawn alone, and the description says so | [leaf 104](https://archive.org/details/stroganovskiiiko00mosk/page/n104) |
| St. George the Chozebite | January 8 | the same | the same | Above him | [leaf 176](https://archive.org/details/stroganovskiiiko00mosk/page/n176) |
| St. Macrina the Younger | July 19 | the same | the same | Above her. The book draws no halo on that page | [leaf 392](https://archive.org/details/stroganovskiiiko00mosk/page/n392) |

- **The six wall paintings name their photographer** under the picture, in a line with the licence and the address: "Photograph by Branko Jovanović, BLAGO Fund" (`lib/credits/saintPictures.ts`). So they are not in the widget, on Discord, in a journal's banner or in a letter. The other seven are free, and may stand in all of them.
- **No letter is needed any more** for St. George the Chozebite, Sts. Nicander and Hermas, St. Lazarus, Sts. Onesiphorus and Porphyrius and St. Irenarchus (`docs/1.9-build/ICON-PERMISSIONS.md` says so in the patch).
- **They go in with the fixes' mend for new pictures, or after it, never before** (`docs/plans/v2.1/desktop/next-push.md`). The live site is asked only for what is live.
- **Where each was cut:** `cuts.json`, for these and for the seventeen.

## Room for them: nine icons at the size a screen draws them

**`lighter-icons.patch`, on the branch since January 2.** Nine pictures were larger than any screen draws them: up to 800 high, where a phone draws 728. At 640 high they weigh 601 KB less, under the same names. Beside each other at a phone's own pixels no difference was seen. So with the thirteen in, the apps are 40 KB lighter than today, and not 561 KB heavier. Not touched: St. John Chrysostom, St. Justinian and the Fathers of Sinai, which posts and shared pictures draw larger. It lies on alone, in any order, and cannot be taken off with `-R` (the old pictures are in git).

## One word of the Life of Antony

**`life-of-antony.patch`.** The app's *Life of Antony*, chapter 3, says that he did not turn back "to his own palace". The book says "to his own **place**": [page 196](https://archive.org/details/cu31924096463454/page/n293) of the Nicene and Post-Nicene Fathers, Second Series, volume IV. He was a farmer's son, and had no palace. The same text stands on two pages, St. Anthony's and St. Athanasius's, so the patch mends both files, one word in each.

- Found by the one who checked his story in cards. Then the app's whole Life was laid beside the scan by machine: no sentence is missing or added, and one more letter differs, in chapter 57. The app has "thou shalt see", where the book printed "thou shall see". That one is left.
- It is on the branch since January 2, and lies on `origin/main`. With it in, the 2,776 tests of the saints, the citations, the reading and the library pass (January 2, 2027, 00:39 UTC).

## The sheet for one who knows icons

**`icons-for-a-priest.pdf`: the thirteen, on three sides**, in the look of the other papers for his priest (`../prayers/README.md`): each picture, its saint and day, what it is, how he is named on it, its page, and Yes, No and a line. The nine and the eight were on an earlier print of January 1 and are out since his answers. To print it again, lay `new-icons.patch` on and run `node docs/plans/update-notes/saints/icons-for-a-priest.mjs`. It takes names, days and addresses from the app's own record, and stops at a picture without its rights.

## Checked, January 2, 2027, 01:05 UTC, on the branch

The thirteen in the test build alone, the nine lighter ones and the one word, together:

- Typecheck 0 errors. Lint clean. **The whole unit suite: 20,574 tests pass, none fails.**
- **The app's export as his own build is cut** (`node scripts/gate/export.mjs --platform android --allow-dirty --test-build`): done, and the thirteen stand in it. The short list of saints, written anew for that build, is back as it was.
- Looked at in it, at 390 wide: St. Macrina, St. George the Chozebite, St. Arsacius with the photographer named under him, Sts. Nicander and Hermas, and the credits.
- **Not run:** the website's build and the walk of the whole app.

## Checked, January 1, 2027, 19:55 UTC

- **What would go in now, the thirteen and the lighter icons, with the five of January under them:** typecheck 0 errors, and 4,615 tests pass over the folders they touch, none fails. Both patches lie on the branch and on `origin/main`.
- **Again on January 2, 2027, 00:01 UTC,** over the branch as it is since the three new names, the fixes' test for pictures that are not there among them: 2,787 tests of the saints, the credits and the journal pass, none fails.
- **Earlier on January 1, with the nine in as well:** the whole unit suite, 20,289 tests, none failed, and lint clean.
- Every one of the pages was opened in a browser as a phone shows it (393 by 852, at 2.8), and every picture was looked at in both round frames. None is among the pictures with white at an edge.
- **Not run:** the whole suite and lint without the nine, the apps' builds and the website's, and `scripts/page-dates.mjs`, which the push to `main` asks for.
