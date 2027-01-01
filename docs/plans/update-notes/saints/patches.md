# Patches for the saints' pages, each with its source

Each is its own file, made over the branch and over `origin/main`, and tested on both with `git apply --check`. None is applied. After a patch goes in, `node scripts/page-dates.mjs` gives the page its new day: the push guard asks for it on a push to `main`.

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
- The new name is `prophet-malachi.v2.jpg`, with its line in `RECUT`.
- His words on the page do not change.

## St. Anthony the Great, January 17

**`anthony.patch`: a whole, large icon in place of a picture 152 wide.**

- **The picture.** An icon of the 18th century from the Levant, public domain, the one his books and his sayings in the app already wear. It is cut from our own copy of 1536 by 1920 (`public/covers/share/authors/anthony-the-great.v1.jpg`) to 480 by 600, 43 KB. The old wall painting leaves: it was small, and it might not leave the app.
- **Why not the fresco of Banjane** (soon after 1321, BLAGO Fund). Its eyes are scratched away. And its licence asks for the photographer's name wherever it stands: the widget of everyone whose patron he is, a journal banner and the Sunday letter have no room for a name, so he would have vanished from all three. It can open his story in cards (`story/anthony-the-great.md`), where the name has room.
- **What changes by itself.** The Sunday letter of January 17 is about him, and it goes out with his face; until now it would have gone without.
- The new name is `anthony-the-great.v2.jpg`. The line in `RECUT` is in the patch, so an old letter and a journal page that wears the old picture still open.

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

## Seventeen old icons, for his Yes or No

**`old-icons.patch`: an old icon whose rights are clear for seventeen saints. `old-icons.jpg` shows them all, before and after.** Nothing goes live before one who knows icons has looked.

All are public domain or CC0, so none needs a name beside it: each old address leads to the new picture (`RECUT`), and each may stand in the widget, a journal page and a letter. Each was looked at by eye: the right saint, whole, and sharp on a phone.

| Saint | The picture | When and where | Name read on it | Its page |
|---|---|---|---|---|
| St. Peter of Moscow | Painted icon, the Deesis row | 1497, Kirillo-Belozersky Monastery | In red beside him | [Peter of Moscow](https://commons.wikimedia.org/wiki/File:Kirillo-Belozersky_iconostasis_18_-_Peter_of_Moscow.jpg) |
| The Prophet Micah | Painted icon, the prophets' row | the same | On his scroll, his own words | [Micah, Elijah, Gideon](https://commons.wikimedia.org/wiki/File:Kirillo-Belozersky_iconostasis_03._Micah,_Elijah,_Gideon.jpg) |
| The Prophet Samuel | Painted icon, the prophets' row | the same | In red beside him | [Nathan, Haggai, Samuel](https://commons.wikimedia.org/wiki/File:Kirillo-Belozersky_iconostasis_02._Nathan,_Haggai,_Samuel.jpg) |
| St. Stephen the Protomartyr | Wall painting, the sanctuary | about 1192, Panagia tou Arakos, Lagoudera, Cyprus. CC0 | In Greek: "Saint Stephen, the First Martyr" | on record in `lib/reading/authorCovers.ts` |
| St. Alexander of Svir | Painted icon: the Holy Trinity comes to him | 1785 to 1799, Finnish National Gallery. CC0 | In the writing above | [A IV 3308](https://www.kansallisgalleria.fi/en/object/476560) |
| St. Symeon the Stylite | Miniature, in one brown colour | about 985, the calendar of Emperor Basil II, in the facsimile of 1907 | Beside it, September 1 | [page 2](https://archive.org/details/gri_33125009877719/page/n26) |
| St. Daniel the Stylite | the same | the same | Beside it, December 11 | [page 237](https://archive.org/details/gri_33125009877719/page/n261) |
| St. Alypius the Stylite | the same | the same | Beside it, November 26 | [page 208](https://archive.org/details/gri_33125009877719/page/n232) |
| St. Basil the Blessed | Drawing, black with one brown | about 1600, the icon painters' pattern book called the Stroganov, printed in Moscow in 1869 | Above him, August 2 | [leaf 406](https://archive.org/details/stroganovskiiiko00mosk/page/n406) |
| St. Dalmatus | the same | the same | August 3 | [leaf 408](https://archive.org/details/stroganovskiiiko00mosk/page/n408) |
| St. Dometius the Persian | the same | the same | August 7 | [leaf 414](https://archive.org/details/stroganovskiiiko00mosk/page/n414) |
| St. Aemilian of Cyzicus | the same | the same | August 8 | [leaf 414](https://archive.org/details/stroganovskiiiko00mosk/page/n414) |
| St. Lawrence the Archdeacon | the same | the same | August 10 | [leaf 414](https://archive.org/details/stroganovskiiiko00mosk/page/n414) |
| St. Euplus of Catania | the same | the same | August 11 | [leaf 416](https://archive.org/details/stroganovskiiiko00mosk/page/n416) |
| St. Myron of Cyzicus | the same | the same | August 17 | [leaf 420](https://archive.org/details/stroganovskiiiko00mosk/page/n420) |
| St. Andrew Stratelates | the same | the same | August 19 | [leaf 422](https://archive.org/details/stroganovskiiiko00mosk/page/n422) |
| Sts. Adrian and Natalia | the same | the same | August 26 | [leaf 428](https://archive.org/details/stroganovskiiiko00mosk/page/n428) |

- **The drawings stand, as the book has them.** Cut at the shoulders they look unfinished. Standing, with their hands and their books, they are whole and sharp. They keep their own paper and lines: nothing colored, nothing redrawn, no model. Each gives way the day a painted icon is free.
- **Left out, because their icon asks for a name:** Pimen the Great, Thaddeus of Edessa, Titus of Crete, Eusignius, Photius and Anicetus, Diomedes, Florus and Laurus, Agathonicus, Lupus, Symeon of the Wonderful Mountain. Frescoes of them are found (`icons-found.json`), CC BY 4.0. An old address may not lead to a picture that must name its maker.
- **Left out, because the drawing shows two of the three:** the Patriarchs Alexander, John and Paul.
- **Left as he is, at his word of December 27:** St. George.
- **Also in the patch:** the crops of the round faces and of four book covers, one accepted line in `scripts/check-picture-edges.mjs` (the white line painted on St. Stephen's wall), the two cards of the brand kit that show the pillar saints, and a test that now holds a standing figure by its height (600 of the 728 pixels a phone draws), since it is narrower than the others.
- **The apps grow by 233 KB** (782 KB for the seventeen, where 549 were).

**Checked, January 1, 2027, 16:10 UTC.** With this patch and the five above: they apply in every order tried over the branch and over `origin/main`; typecheck 0 errors; lint clean; the whole unit suite, 20,198 tests pass. One fails, and it fails on the branch without any patch too: `lib/discover/__tests__/tilePreviews.test.ts` asks for `node scripts/tile-previews.mjs` after somebody's new tile picture. Twelve of the seventeen pages were opened in a browser as a phone shows them, and all seventeen were looked at in both round frames. Not run: the apps' builds and the website's.
