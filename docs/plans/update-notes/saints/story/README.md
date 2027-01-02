# The saints' stories

**Ven, for N33:** "clicking the saint of the day tells its story in a engaging and brief way. 1-10 cards." His Yes to it as drawn: January 1, 2027, 23:54 UTC. On January 2: everything into the build. So the next stories are written for the days just ahead, one after another, until a saint answers the tap on as many days as can be.

Each saint has two files here: `<slug>.json`, the cards as the app takes them, and `<slug>.md`, the same words with their sources.

## The form

1. **One to ten cards.** As many as we truly know, and no more: for a saint of whom only the name and the day are known, one or two.
2. **One moment to a card,** 45 words at most, in the present tense, in words a child of twelve knows.
3. **The first card gives a reason to tap,** and its first sentence, 70 letters at most, stands alone under the saint's name on Today. **The last leaves one thing,** in the saint's own words where we have them, or the Church's hymn, or Scripture. Words of 90 letters or fewer stay under his name for the rest of the day, without the card around them: so they have to be right alone. Another's words say whose they are (`by`). Where they say "him" of one whom only the card names, `"needsCard": true` on that card makes Today keep the first sentence.
4. **Every fact has its source beside it** in the paper. Words in quotation marks are exact, and end as the book ends them. Where the whole saying fits, it stands whole. A cut shows three dots, and never takes away the reason of what is said. Each quotation names its place (`cite`), and the app writes its line under it.
5. **What the Church hands down without a record** is told as that: "The Church tells that ..."
6. **A death is named,** never shown or dwelt on.
7. **Between the first card and the last** a card may take one scene from the shelf by its word, each once in a story. A card that is one quotation alone stands alone.
8. **No lesson from us, and no question** on the last card. The saint says it.
9. **A minute is 269 words or fewer,** and a story of a minute is the aim.

**What the checks have taught us,** and what is asked of every card before it goes to one:
- In each sentence, who is "he", and whose wife, hand or cloak is it? A reader takes the nearest name.
- Where time passes, the card says so ("years later", "the next evening").
- A strange act has its reason beside it (why he feels inside the lion's mouth).
- A death is named as what it was.
- A paper claims nothing that was not counted or opened ("the one hour that we have", "his page tells it").
- Where sources differ, the paper says how, even when the card says less.
- A question asked on a card has its answer on the card or the next one.
- After a sentence about somebody else the saint is named again. "The Romans" alone could be his judges: "the Christians of Rome".
- A Church word has its gloss, and so has a word that means something else at home ("feast").
- Years and ages add up, and a title belongs to its time. "Every church" and "still" need a source of their own.
- A door into the Bible opens a chapter that has one number in all Bibles.

## The sources

- **The facts:** a canonical Orthodox Church's own page for the day, first [the Orthodox Church in America](https://www.oca.org/saints/lives). Its facts are told in our own words, and its sentences are not copied. Beside it, where the app has one, the oldest text: a Life, an Act, the saint's own letters, Scripture.
- **The quotations:** only from a text the app carries, so that the reader can open it at the place.
- **Where two sources differ,** the card says less, and the paper says how they differ.

## How one is made

1. Write the cards and the three doors after the last one (`<slug>.json`), and the table of facts (`<slug>.md`). The doors: for someone Orthodox, for someone learning, for someone new, each a saint's page or work, a word of the dictionary, a prayer or a chapter of the Bible, and one of them his own. A story that quotes or opens a book which waits for a priest's word (`lib/saints/waitingWorks.ts`), or whose saint's icon waits for one (`lib/saints/iconRights.ts`), has `"waits": true`: it stands in the test build alone with it.
2. `node docs/plans/update-notes/saints/story/check.mjs --write <slug>` writes the words into the paper with the app's own line under each quotation, and holds every quotation to its book, letter by letter. It finds no fault.
3. One who did not write it holds each card to its sources, mends what is not so, and reads the mended cards once more. His word stands at the head of the paper.
4. `node scripts/stories.mjs <slug>` puts it into the app: `lib/today/stories/told/<slug>.json` and its line in `heads.json`. `npx vitest run lib/today` holds it there.

**The scenes** are on the shelf in `lib/today/stories/scenes.ts`, each free and with its record (`docs/licensing/STORY_SCENES.md`). Those made for these stories have their tool and their records in `scenes/` here. A new one is looked at **large** before it goes in: a shepherd once had a rifle on his back, and a cell an icon whose face the flash had taken.

## The days

On January 2, 2027, 08:14 UTC. A story opens on Today only on the day its first card names; from the saint's own page it opens on any day.

| Day | Saint | Stands at |
|---|---|---|
| January 2 | St. Seraphim of Sarov | On the branch |
| January 3 | The Prophet Malachi | On the branch |
| January 4 | St. Thaddeus of Edessa | On the branch |
| January 5 | The Prophet Micaiah | On the branch |
| January 7 | Holy Prophet, Forerunner, and Baptist John | On the branch |
| January 8 | St. George the Chozebite | On the branch, in Ven’s own test build alone: a book or an icon in it waits for a priest’s word |
| January 9 | St. Polyeuctus of Melitene | On the branch, in Ven’s own test build alone: a book or an icon in it waits for a priest’s word |
| January 10 | St. Gregory of Nyssa | On the branch |
| January 11 | St. Theodosius the Cenobiarch | On the branch |
| January 12 | St. Tatiana of Rome | On the branch |
| January 13 | Sts. Hermylas and Stratonicus | On the branch |
| January 14 | St. Sava of Serbia | On the branch |
| January 15 | St. Paul of Thebes | On the branch |
| January 16 | Holy Apostle Peter | On the branch |
| January 17 | St. Anthony the Great | On the branch |
| January 18 | St. Athanasius the Great | On the branch |
| January 19 | St. Macarius the Great | On the branch |
| January 20 | St. Euthymius the Great | On the branch |
| January 21 | St. Maximus the Confessor | On the branch |
| January 22 | Holy Apostle Timothy | On the branch |
| January 23 | St. Clement of Ancyra | On the branch |
| January 24 | St. Xenia of Rome | On the branch |
| January 25 | St. Gregory the Theologian | On the branch |
| January 26 | Sts. Xenophon and Mary | On the branch |
| January 27 | St. John Chrysostom, the return of his relics | On the branch |
| January 28 | St. Ephraim the Syrian | On the branch |
| January 29 | St. Ignatius of Antioch, the return of his relics | On the branch |
| January 30 | The Three Holy Hierarchs | On the branch |
| January 31 | Sts. Cyrus and John | Written, and being checked |
| February 1 to 6 | St. Tryphon; the Meeting of the Lord (a feast, no story); Sts. Symeon and Anna; St. Isidore of Pelusium; St. Agatha; St. Photius | Being written, each new saint with a page |

January 6 is the Theophany, and has no saint's story. A day of several saints with no page of their own (January 30) has a name of its own in `DAY_ICONS` (`lib/today/firstScreen.ts`), with the day's icon; its doors are theirs.
