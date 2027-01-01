# Every saint: N52, N33, N51

My record, for the Overseer and the next chat. His notes in his own words: `../notes.md`. The first step is to count, to find and to prepare. **No saint's page is changed and no app code is here.**

| Part | Note | Paper | Stands at |
|---|---|---|---|
| 1 | N52, the count | `count.md`, `count.json`, `count.mjs`, `pictures-by-eye.json`, `lives-read.md` | Done, January 1 |
| 1b | N52, the icons: 13 of the 65 found, 95 better pictures in all | `icons.md`, `the-65-found.jpg`, `icons-found.json`, `pattern-book.json` | Done, January 1 |
| 1d | N52, the works free in English and not here | `works.md` | In hand |
| 1c | N52, mends for the days at hand, each with its source | `patches.md`: `seraphim`, `seraphim-more`, `malachi`, `anthony`, `xenia` | Done, January 1. In the website's next push |
| 1e | N52, seventeen old icons whose rights are clear | `patches.md`, `old-icons.patch`, `old-icons.jpg` | Ready, January 1. Waits for his Yes or No, and for one who knows icons |
| 2 | N33, one saint in cards | `story/anthony-the-great.md` | Written. A fresh check is still to come |
| 3 | N51, Hispanic saints | `hispanic-saints.md` | In hand |
| 4 | The way through all of them | `the-way.md` | After part 3 |

## The count, January 1, 2027

Written by `count.mjs` from the app's own files. Every one of the 296 pictures was also looked at by eye.

| What he asked for | Have it | Lack it |
|---|---|---|
| A page | 361 saints | The calendar names 311 more |
| A picture of any kind | 296 | **65** |
| **A true icon of that saint, its rights on record, large enough** | **151** | 210 |
| A life | 162 have a life of ours, 199 a short entry | 110 have the short entry and nothing else |
| A life that shows its sources | 200 | 161 |
| A text to read, by the saint or on the saint | 175 | 186 |
| The saint's own words | 50, and 16 of those only a piece | The others. Many left none |
| Another language than English | In German the life of 55 saints and the short entry of 10 more. In each of the 19 others the short entry of those same 10 | The other 296. No work is in any language but English |
| All three whole: icon, life with its sources, the languages | 9 | 352 |

**Of the 296 pictures:** 201 are icons, 50 are black and white prints from a book, 36 are no icon at all (an engraving, a photograph, a Western painting), 9 show the saint among others. 17 are very small.

**Their rights:** 250 free, 5 under an open licence that asks for the name, 1 from a named giver, and **40 stand on his word alone, with no painter named**: each is best replaced by an old icon whose rights are clear.

**The lives:** `lives-read.md`. Thirty-one read whole: 15 good, 4 good with a fact to mend, 12 too thin or about books and not about the saint.

## Days that do not wait

- **January 2, St. Seraphim of Sarov.** His page says he was tonsured at nineteen. He came to Sarov on November 20, 1778 and was tonsured after eight years as a novice. Ready: `seraphim.patch`, and `seraphim-more.patch` for the rest of his page (`patches.md`).
- **January 3, the Prophet Malachi.** His page shows a rough black and white print, and the Sunday letter of that day is about him. Ready: `malachi.patch`, his icon of 1497, which his book in the app already wears.
- **January 17, St. Anthony the Great.** His picture is 152 pixels wide and may not leave the app. Ready: `anthony.patch`, a whole old icon at a good size.
- **January 24, St. Xenia of Rome.** Her page says that the books it used do not call her Xenia, and leaves it there. The Church's own page tells it: she was Eusebia, and took the name Xenia, "stranger", when she fled her marriage. Ready: `xenia.patch`, her story and a true icon of her.

## How it was done

- Read first: `.claude/rules/content.md`, the standard for a new page (`docs/editorial/menologion-month.md`), the two papers on permissions (`docs/1.9-build/`), and what earlier chats looked for, saint by saint.
- Run again at any time: `node --experimental-strip-types --no-warnings docs/plans/update-notes/saints/count.mjs`, with `--gaps` for what is missing and `--write` for the two files.
- No tests, types or builds were run: nothing here is app code.
