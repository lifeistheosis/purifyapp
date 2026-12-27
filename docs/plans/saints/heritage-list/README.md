# The heritage list, read again

Saint Additions, December 27, 2026, at the Overseer's word of that day. **Written, and its last checks are running: `heritage-list.unfinished.patch` beside this page.** Nothing of it is on the branch as code. It lands after 2.1's final build is cut, and after the ten saints.

**What the list is.** Works held in Greece and Italy, whose laws can ask a fee for a picture of them, however old they are. The app shows them. An advert, a card, a letter, the front page, a store picture and anything sold do not (Edgar's word of November 11). The list was made that day, and icons have come in since.

## What it does

- **27 works more**, each read at its own page for where the work is held, not where its photograph is: 16 in Greece, 6 in Italy, and 5 whose home nobody names. Those five stand as "not known", and none is guessed. Three of the 27 are the ten new saints' own, on the list since `ten-saints.patch`.
- **St. James the Brother of the Lord is the first of them:** the Benaki Museum in Athens, by the museum's own entry.
- **The next one is not missed.** The test asks every record the app keeps of a picture where the work is. One that names a place in Greece or Italy has its row, or the reason why not, or the test fails.
- The page each was read at, and those that only sound Greek or Italian: `docs/1.9-build/notes/pictures-heritage-law.md`, "Read again, 2026-12-27", in the patch.

## Until it lands: the pictures to leave out

For whoever makes a store picture, a card, a post, an edit or a letter before then, **2.1's store pictures of December 29 first of all**. The list on the branch does not know these, so no script will say so. Every file by its name: `files.txt`.

| The picture | Held at |
|---|---|
| St. James the Brother of the Lord, and his Epistle's cover | Benaki Museum, Athens |
| The covers of St. Mark's Gospel and of Love | Benaki Museum, Athens |
| The Apostle Matthew, and his Gospel's cover | Hilandar, Mount Athos |
| St. Eutychius of Constantinople | Hilandar, Mount Athos |
| St. Symeon of Thessalonica | Vatopedi, Mount Athos |
| St. Metrophanes of Constantinople | Dionysiou, Mount Athos |
| St. Sophronius of Jerusalem, and St. Anthony on his own page (his cover is free) | Mount Athos |
| The sea's picture among the ambience sounds | Simonos Petra, Mount Athos |
| St. Niphon II of Constantinople | Greece, the place not recorded |
| St. Prochorus, the Revelation's cover, and **the picture of the window that offers Plus** | Museum of Icons, Venice |
| St. Menas of Egypt | Museum of Icons, Venice |
| History: Constantine XI, the old map of Constantinople, the Council of Florence | Modena, Venice, Florence |
| The shop's Archangel Michael, Christ the Bridegroom and Theophany | Athens, Thessaloniki, Ravenna |
| With the ten saints: Sts. Demetrius, John Climacus and Andrew of Crete | Mount Athos |
| **Not known:** the Apostle Thomas, St. Cyril of Alexandria, St. Lupus, History's painting of the fall of Constantinople, and its union decree of 1439 | Nobody names it |

## What a reader sees change

- **On a screen, nothing.**
- **A card a reader sends** has no icon for twenty saints. With the ten it is fourteen, and now St. James, St. Matthew, St. Thomas, St. Cyril of Alexandria, St. Prochorus and St. Lupus join them. The card stands on its words.
- **The front page and the Sunday letter** stand on their words on these saints' days. The first is **the letter of Sunday, January 17, 2027, St. Anthony's day**, so the patch is to be live before it. Then March 11, April 4 and 6, June 4, 6 and 9, October 6 and 23, November 11 and 16, and thirteen days later for a reader of the Old Calendar.

## How to lay it on

After the ten, whose rows it changes: `git apply --3way docs/plans/saints/heritage-list/heritage-list.patch`. In a round's list it stands anywhere after `docs/plans/saints/ten-saints.patch`. It moves no file and changes no route, no table and no word a reader sees.

If the test names a picture that came in meanwhile, read its page for where the work is, and give it its row in the list and in the note, or its reason in the test (`ELSEWHERE`).

## For others

1. **Edgar's to decide: Purify Plus.** The window that offers Plus, and the apps' own page of it, show three of them: St. Prochorus of Venice as the picture, and St. Catherine and St. Anthony among the journal's covers. The note of November said to keep the paid tier clear of them. One picture of our own is made and waits for his yes (`ART.plus`, `lib/art/art.ts`).
2. **First steps** (`lib/onboarding/firstPictures.ts` in its patch): behind a first week that begins at Nicaea stands the icon of Heraklion, on the list since November 11, while the file's own words keep St. Ignatius out for that reason. The least change: take the `nicaea` row out, and that day shows the picture of the reader's own answer. The answer "study" shows St. Prochorus of Venice.
3. **Orthodox History** (note 72): its new picture for Cyprus is St. Barnabas of Hosios Loukas, under a name the list does not know (`history/churches/cyprus.v1` and `cyprus-s.v1`). It wants its row when that page goes up.
4. **Posts:** the picture editor does not read the list (`docs/brand/kit/editor/draw.mjs`), and some cards made there hold listed pictures: St. Ignatius's posts and stories, Nicaea in St. Spyridon's, the old map in St. Daniel's and in the week of December 16.
5. **Link previews:** a History page and a shared journal page send their own picture with a link, whichever it is.
6. **The shop:** its three are pictures of the first trial goods, and the live shop showed none of them on December 27. The archive in Greece gives the Bridegroom's record for no commercial use, where our own page says "Public domain".
