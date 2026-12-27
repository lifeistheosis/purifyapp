# The next ten saints

Saint Additions, 2026-12-25 to 27. **Whole, in all 21 languages, and a fresh checker's last word is yes, as it stands** (`../v2.1/desktop/ten-saints/check.md`). It waits for round 2 of the website and Edgar's typed "put it live". The work is `ten-saints.patch` beside this page. It goes up on the website first and is not in 2.1, whose apps are cut on December 29. How it goes up, how it sits beside 2.1 and how it was checked: `../v2.1/desktop/ten-saints/README.md`.

## What readers asked for, and where each stands

Read from Edgar's Community tags, his notes 16, 22, 30 and 32, `docs/plans/v2.1/SCOPE.md` (item 1) and the Community page. Readers are named nowhere, only their posts.

| Asked for | Stands |
|---|---|
| The saints of the four posts he tagged on 10 December | All in the app since 13 December, but the one below |
| The rare saint of posts `b4a0520e` and `7f4f1372` | Looked for a third time, by both names, in the Orthodox Church in America's search, the Russian calendar's alphabetical list and the Church of Greece's calendar: on none of them. **Noted and left**, until a Church's own list or a blessing is shown |
| Fr. Seraphim Rose | Not yet a saint on any calendar. The bishops of the Russian Church Abroad blessed the preparing of his glorification in May 2026, and no day is set. **Noted and left; to be looked at again** |
| St. John Kochurov (his feast is October 31) | In the app already, without a picture. His photograph of 1916 names no photographer, so its rights are not settled. Whom to ask: `icons/README.md` |
| Edgar's own list | Still to come. Not waited for |

## The ten, and why these

He said yes to these ten by name on 2026-12-18 (`docs/plans/v2.1/suggestions/round-1.md`, item 5, "Great saints missing"), and none was built. So they came before any new pick. Each was on the app's calendar already, as a line that opened nothing.

**The feast's source:** the Orthodox Church in America (oca.org, Lives of the Saints, by day), the Church of Greece (apostoliki-diakonia.gr, Εορτολόγιο), and the Russian Church's calendar (days.pravoslavie.ru, Sretensky Monastery), each opened on 2026-12-25.

| # | Saint | Feast | On the calendars of | What the page gives beside our short entry | Icon |
|---|---|---|---|---|---|
| 1 | St. Demetrius of Thessalonica | October 26 | America, Greece, Russia | His martyrdom: Baring-Gould (vol. XI, 1898), who tells the oldest Passion; Hapgood's note and the Church's hymn (1906) | Vatopedi, about 1300 |
| 2 | St. Panteleimon the Healer | July 27 | America, Greece, Russia | Hapgood's note and the hymn (1906); Procopius on his church (tr. Stewart, 1888) | Greek, 1647 |
| 3 | St. John Climacus, of the Ladder | March 30, and the fourth Sunday of Great Lent | America, Greece, Russia | The Church's two hymns to him (1914; Shann, 1891). His Life: Butler, **on Edgar's word only** | Dionysiou, 1547 |
| 4 | St. Macrina the Younger | July 19 | America, Greece, Russia | Her Life by her brother St. Gregory of Nyssa, whole (tr. Lowther Clarke, 1916) | None yet |
| 5 | Sts. Joachim and Anna | September 9; Anna also July 25 | America, Greece, Russia | St. John of Damascus on them (tr. Allies, 1898; NPNF II 9, 1899), and four hymns (1914) | 15th century, Recklinghausen |
| 6 | St. Olga of Kiev | July 11 | America, Greece, Russia | The Russian Primary Chronicle (tr. Cross, 1930) | Russian, early 18th century |
| 7 | St. Vladimir of Kiev | July 15 | America, Russia. The Church of Greece's short list for July does not name him | The Russian Primary Chronicle (tr. Cross, 1930) | Novgorod school, 1750 to 1800 |
| 8 | St. Andrew of Crete | July 4 | America, Greece, Russia | His own hymns: from the Great Canon (Shann, 1891; Tillyard, 1923), and four for Christmas (Littledale, 1863) | Stavronikita, 1545 |
| 9 | St. Charalampus of Magnesia | February 10 | America, Greece, Russia | The entry alone: no witness that may be printed was found | Greek, 18th century |
| 10 | St. Blaise of Sebaste | February 11 | America, Greece, Russia | The entry alone, for the same reason | Novgorod school, 16th century |

Where every fact was read, where the sources disagree, and what was left out and why: `notes/`, one file a saint. The icons, their rights and the next best of each: `icons/README.md`.

**Where his table is not followed, and why.** It named Baring-Gould for four martyrs. Opened, he calls the Acts of Panteleimon "filled with fable" and those of Charalampus and Blaise untrustworthy, so he is used for Demetrius alone, whose oldest Passion he finds "thoroughly trustworthy". It named an apocryphal book for Joachim and Anna: a Father's words stand in its place. It named a dictionary for John Climacus: it is a source of his entry. This plan first named St. Gregory the Great's letter to an abbot of Sinai for him: whether that abbot is the saint is asked of a priest, and the letter waits in `kept/`. It named Neale's verse for Andrew of Crete: prose of his own hymns was found instead.

**In reserve** for a next round: the Prophet Elijah (July 20), from Scripture; then David, Jonah, Joseph the Betrothed, Photini, Helen, Patrick.

## How to land it

On the website with round 2, at his "put it live", and before February 10 and 11, 2027, the first two of the ten feasts. The order, the files and the steps for whoever puts it up: `../v2.1/desktop/ten-saints/README.md`.

1. `git apply --3way docs/plans/saints/ten-saints.patch`. It was made on `3ff46251` and tried on `8b3a9dcd` and on round 2 whole (tree `6914b35bb6ce`), all of December 27.
2. **Only if other saints have landed since,** written again and never by hand: `node --experimental-strip-types scripts/emit-saint-briefs.mjs`, `node scripts/saint-names.mjs`, `node --experimental-strip-types scripts/reading-stats.mjs`. `node scripts/new-in-release.mjs --check` stays clean: the ten stand in `data/release/ahead.json`, so 2.1's list does not count them, and `seenSync.test.ts` keeps its counts.
3. The clergy item (`clergy-item.md`) goes into `docs/editorial-standards.md` under the next free number.
4. The checks of `AGENTS.md`, "Done". Two counts may have moved with other saints: the webs in `webTags.test.ts` and `gateConfirmRun.test.ts` (133 with the ten), and the small labels in `smallLabels.test.ts`.

**After it goes `heritage-list/heritage-list.patch`,** which changes rows that this one wrote: the same page, `heritage-list/README.md`.

`tools/put-in.mjs.txt` puts the ten in again in English alone, as they were on December 26: the languages, the marks and the small mends came after it.

**Also in the patch, beside the ten:**
- A fault: the reading room counted the second and the fifth Sunday of Great Lent a week early, so St. Gregory Palamas and St. Mary of Egypt would have stood at its top on the wrong Sunday. Mended, with a test (`lib/reading/__tests__/movableFeasts.test.ts`).
- St. Gregory of Nyssa's page called him the youngest of the brothers. St. Peter of Sebaste was, by St. Gregory's own words in the new Life. St. Basil's page said that his family gave five saints and named six. Both mended, in English and German.
- St. Lupus's page called St. Demetrius a deacon, which no source of the Church says of him, and put August 23 a day after the leavetaking of the Dormition, which is that day. Both mended, and his master's name there opens the new page.
- **Three of the nine icons are held on Mount Athos** (Sts. Demetrius, John Climacus and Andrew), so they stand on the heritage list (`lib/marketing/heritagePictures.ts`): the app shows them, and the front page, the Sunday letter and a card a reader sends do not.
- **A card a reader sends shows no picture of that list, old or new** (`lib/share/cardFace.ts`).
- The computer's month names every day whole where the name fits its square, and the pinned row of tabs on a saint's page no longer stays over the name: the page above, "Also in the first patch".

## Rights to know

Every text here was printed before 1931, so it is free in the United States, which is the house's rule. Two translators died in 1968, W. K. Lowther Clarke (St. Macrina's Life) and H. J. W. Tillyard (one of St. Andrew's three sections), so in Britain and the European Union their English may be protected until the end of 2038. The app already carries Clarke's Palladius (1918) the same way.

## If found later

- St. Macrina's icon, and a better photograph of Sts. Joachim and Anna's (`icons/README.md`).
- The first English of The Ladder (Father Robert of Mount St. Bernard's Abbey, 1856 or 1858): no scan was found, and it would give St. John Climacus his own book.
- The second edition (about 1930) of the Greek and English Liturgy printed at London: it may hold a hymn to St. Charalampus, which the third edition has.

## What waits on Edgar

1. ~~The ten, now that he can see their pictures, and with them Isabel Hapgood's two short notes on Sts. Demetrius and Panteleimon (Service Book, 1906), a writer his table does not have.~~ **His yes, on his page, 2026-12-26:** "yes but also the share button doesn't really fit maybe we can add that somewhere else (somewhere in the top or the hamburger?)". The button is on every saint's page (`components/saints/SaintHero.tsx`), so it is a job of its own: `share-button/`.
2. **Butler's words for St. John Climacus: left out for now.** Asked on his page, he answered "im unsure." (2026-12-26), and they go in only on his word. His page opens with the Church's two hymns. If his priest likes Butler for it, or a better Life is found, it is asked again. Thirty-two saints in the app already have Butler, at his word each time. If yes: Butler, March 30 (1812 edition, vol. 3, pages 308 to 315, archive.org `livesoffathersma03butl_0`), typed and compared with the scan as the others were; the two hymns become its last sections, and the room's "desert" and Lent rows take it.
3. **Putting it live**, with the rest of round 2: his typed "put it live", in the Overseer's chat.

## How it was made

- [x] The feast, with its source (the table above), and the calendar's line opens the page
- [x] The entry: plain sentences of fact, 80 words at most, its source named under it
- [x] The Life, only in a witness's own words, public domain, every word read against the printed page
- [x] The icon for nine, only the saint's own, its rights read at the source and written down. St. Macrina's is looked for
- [x] Groups, teachers and disciples, councils, History; the reading room's rows and cover for a Life
- [x] Every other spelling a reader may type
- [x] The clergy item, where a line touches doctrine: `clergy-item.md`
- [x] The page seen on a phone and a computer
- [x] Our words about the saint in the app's other 20 languages (`languages/`). A witness's words stay in the English they were printed in, as everywhere

Three helpers wrote the Lives and entries, and one found the icons. Two fresh checkers who wrote none of it read every quoted word on its printed page, and every fact, feast, name and link; what they found is mended. The standard is `docs/editorial/menologion-month.md`.

**Tried on 2026-12-26, in English alone** (how the finished patch was checked: `../v2.1/desktop/ten-saints/README.md`):
- The types are right, and lint passes on every changed file.
- The whole unit suite passes but for two: `newMarks.test.ts`, which waits for step 3 above (done once in a throwaway copy, and it passes), and `faintText.test.ts`, which failed that night on the branch without this work too (since `dfadbf312`).
- The app's export builds: 80.6 MB packed, where the ceiling is 85.
- The website builds, and serves the ten pages and their eight books.
- The patch and the second way in give the same 68 files.
- Not tried: the pages on a real phone, and the store builds.
