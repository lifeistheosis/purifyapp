# The heritage list, read again

Saint Additions, December 27, 2026, at the Overseer's word of that day. **Built: `heritage-list.patch` beside this page. A fresh checker's word is yes, as it stands (`check.md`, December 27, 13:07 UTC).** It stands last in round 2 of the website since 13:08 UTC (`docs/plans/v2.1/desktop/round-2.json`), and goes up with it at Edgar's typed "put it live", before Sunday, January 17. Nothing of it is on the branch as code yet. **2.1's apps are cut without it,** so a card sent from an app can show one of these pictures until the version after 2.1.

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
- **The front page and the Sunday letter** stand on their words on these saints' days. The first is **the letter of Sunday, January 17, 2027, St. Anthony's day**, so the patch is to be live before it (the front page keeps his free cover that day). Then March 11, April 4 and 6, June 4, 6 and 9, October 6 and 23, November 11 and 16, and thirteen days later for a reader of the Old Calendar.

## How to lay it on

After the ten, whose rows it changes: `git apply --3way docs/plans/saints/heritage-list/heritage-list.patch`. In a round's list it stands anywhere after `docs/plans/saints/ten-saints.patch`. It moves no file and changes no route, no table and no word a reader sees.

If the test names a picture that came in meanwhile, read its page for where the work is, and give it its row in the list and in the note, or its reason in the test (`ELSEWHERE`).

## For others

On December 27 the Overseer was told of the first, and each chat of its own: 2, 3, 4 and 6. The third is done, the first is being done, and the checker told the Overseer of the fifth.

1. **Purify Plus, settled and being done.** The window that offers Plus, and the apps' own page of it, showed three of them: St. Prochorus of Venice as the picture, and St. Catherine and St. Anthony among the journal's covers. The note of November said to keep the paid tier clear of them. Edgar picked our own picture for the window on December 27, 12:26 UTC (`docs/plans/v2.1/desktop/plus-picture/`), and two free covers take the place of the other two (the Overseer, 13:10 UTC). Both go into 2.1 and onto the website. A cover chosen there is held against `files.txt` too, not only against the list on the branch.
2. **First steps** (`lib/onboarding/firstPictures.ts` in its patch): behind a first week that begins at Nicaea stands the icon of Heraklion, on the list since November 11, while the file's own words keep St. Ignatius out for that reason. The least change: take the `nicaea` row out, and that day shows the picture of the reader's own answer. The answer "study" shows St. Prochorus of Venice.
3. **Orthodox History** (note 72), **done:** its new picture for Cyprus is St. Barnabas of Hosios Loukas, under a name the list did not know. His row, with his four files, is in that page's own patch (09e5b90c7), and by its chat's trial the two patches go on in either order and make the same tree. The front's small Nicaea (`history/front/first-council-of-nicaea.v1`) is a listed work too, and its name guards it already.
4. **Posts:** the picture editor does not read the list (`docs/brand/kit/editor/draw.mjs`), and some cards made there hold listed pictures: St. Ignatius's posts and stories, Nicaea in St. Spyridon's, the old map in St. Daniel's and in the week of December 16. The names to leave out stand first in its hand-over for December 29 (`docs/handoffs/posts.md`).
5. **A pasted link shows them:** a History page, a shared journal page, 51 of the library's 266 works with a picture, and Nicaea's three documents send a listed work as the small picture of their link (`check.md`, "Small", 1). It was so before this list, and the patch does not change it. Whether that counts as going out is Edgar's to decide; the Overseer has it.
6. **The shop:** its three are pictures of the first trial goods, and the live shop showed none of them on December 27. The archive in Greece gives the Bridegroom's record for no commercial use, where our own page says "Public domain".

## Checked

On round 2's whole tree with this patch laid on last, by the round's own tool (`scripts/overseer/round.mjs`, tree `6f45409a3ef4`), on December 27:

| What | Said |
|---|---|
| Laid on | Clean, ten files. Clean again on the round as it stood at 06:52 UTC with the new front page in it (tree `5067fbc2b487`), whose own tests pass with the longer list: its wall holds none of these |
| Typecheck, lint | 0 errors, 0 errors |
| The whole unit suite | 19,289 tests pass, none fails |
| The website's build | Stands |
| The new test, broken ten ways | It caught each: the list as it was, a row taken out, a file taken out, a file named twice, a picture's record that names Hilandar or Stavronikita with no row, a name the note does not have |
| In a browser, on the built website | St. James (October 23), St. Thomas (October 6), St. Matthew (November 16) and St. Cyril of Alexandria (June 9): the front page's row has no face at 390 and 1280, and his own page and Today keep his picture. A card of St. Cyril sent from Today asks for no picture, in any of its three layouts. St. Gregory of Nyssa (January 10), who is on no list, keeps his face |
| The Sunday letter, as the website writes it | January 17, April 4 and June 6: no icon, and it stood there before. January 10: St. Gregory's, as before |
| Every day to January 2028, in both calendars | 23 entries differ, all of them days of saints newly on the list |
| The credits page | The same, word for word |

**Not checked.** The apps' own export with it: it changes no page and no CSS. No lawyer has read the list: it is the careful way of November, not advice. Two sites that could say more did not open to us (the note, "What could not be opened").

**For whoever opens the test next:** it knows the places in English letters only. A record that gives its place in Greek or Russian letters alone would pass unseen. None does today (`check.md`, "Small", 2).
