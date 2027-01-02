# St. Anthony the Great, in nine cards

**For N33:** "clicking the saint of the day tells its story in a engaging and brief way. 1-10 cards." Ven's Yes to the story as it is drawn: January 1, 2027, 23:54 UTC. His day is **January 17**.

**Its check, January 2, 2027.** One who had not written it held each card to the printed Life. What was found is mended. The mended words are being read a second time, and the word of that second look comes here.

**Where things are.** The words as the app takes them, each quotation with its place: `anthony-the-great.json`. `node docs/plans/update-notes/saints/story/check.mjs` holds every quotation here to its book, letter by letter. The cards drawn: `../../system/today/story.webp`, with the words as they were before the check.

## The words

> **1 · St. Anthony the Great**
> January 17
> After a night of pain, he asked the Lord: where were You? This is his story, and the answer he was given.

> **2**
> Egypt, about the year 270. Anthony is about twenty. His father and mother have died. He has a little sister, and much land, rich and beautiful.

> **3**
> He enters church as the Gospel is read: "If thou wilt be perfect, go and sell that thou hast, and give to the poor ... and come and follow me." He goes straight out and gives his land away. He leaves his sister in good hands.
> *If thou wilt: if you want to*

> **4**
> After years of learning from good men, he prays alone in a tomb. One night demons beat him, and he is found as if dead. Relatives and neighbors sit round him in church. About midnight he wakes, and asks a friend to carry him back.

> **5**
> Back in the tomb he cannot stand, so he prays lying down. The demons come again, and he does not run. Then the roof seems to open. A ray of light comes down, and the pain is gone. He asks: "Where wert thou?"

> **6**
> "Antony, I was here, but I waited to see thy fight; wherefore since thou hast endured, and hast not been worsted, I will ever be a succour to thee, and will make thy name known everywhere."
> *Worsted: defeated. Succour: help in trouble*

> **7**
> At about thirty-five he shuts himself in an old desert fort and prays alone for nearly twenty years. Many long to live like him, and his friends break down the door. He comes out well, and at peace. In time the desert fills with monks.

> **8**
> Even the emperor Constantine writes to him. Anthony tells the monks: "Do not be astonished if an emperor writes to us, for he is a man; but rather wonder that God wrote the Law for men and has spoken to us through His own Son."

> **9 · Take this with you today**
> He is about a hundred and five years old. Two monks are beside him at the end. He tells them to "ever breathe Christ, and trust Him."

Two minutes to read by the app's own measure, 180 words a minute. The longest card has 45 words.

## The line under each quotation

Ven, October 17, 2026: "whenever it quotes a father, I want that quote linked specifically to their book", so that "you can easily see where it comes from". The cards as drawn do not show it yet. Each place is in the file, in the app's own form (`cite`), for the app's own line (`components/citations/SourceLine.tsx`):

| Card | The line |
|---|---|
| 3 | Matthew 19:21, King James Version |
| 5 and 6 | St. Athanasius the Great, Life of Antony, Chapter 10, NPNF II 4 |
| 8 | St. Athanasius the Great, Life of Antony, Chapter 81, NPNF II 4 |
| 9 | St. Athanasius the Great, Life of Antony, Chapter 91, NPNF II 4 |

## The line under each picture

His icon stands on the first card and the last, as on his page (18th century, public domain). Between them a card shows the kind of place it tells of, from the shelf (`../../system/today/scenes/README.md`). Three lines are mended by the record, and each is one line on a phone 360 wide:

| Card | The line | By its record |
|---|---|---|
| 2 | Memphis, Egypt, **about** 1900 to 1920 | [Library of Congress](https://www.loc.gov/item/2019692996/): "approximately 1900 to 1920" |
| 3 | Church of the Nativity, Bethlehem, 1898 to 1946 | [Library of Congress](https://www.loc.gov/item/2019697137/): "between 1898 and 1946" |
| 4 | A rock tomb outside Jerusalem, **about** 1920 to 1933 | [Library of Congress](https://www.loc.gov/item/2019696216/): "approximately 1920 to 1933" |
| 5 | From a cave on Mount Sinai, 1898 to 1946 | [Library of Congress](https://www.loc.gov/item/2019697090/): "between 1898 and 1946", and its note: taken on the pilgrims' path "to the summit of Mount Sinai" |
| 7 | Dunes in Egypt, about 1934 | [Library of Congress](https://www.loc.gov/item/2019707119/): "ca. 1934" |
| 8 | Mosaic, Hagia Sophia, Constantinople, **10th century** | The editors of Dumbarton Oaks: "tenth century". Liz James, a historian of these mosaics: usually the tenth century, and not certain |

## For Today

What the patch of Today takes up from here (`../../system/today/today.patch`, made before the check):

1. **The words:** `anthony-the-great.json` as it stands, in place of the patch's own. `minutes` is 2. The first sentence, which stands under his name on Today, is new: "After a night of pain, he asked the Lord: where were You?"
2. **The source under each quotation:** the `cite` of each card that quotes. The type of a card needs the field.
3. **Three lines of the shelf,** above: in `scenes.ts` and in `docs/licensing/STORY_SCENES.md`.
4. **Two descriptions for a reader who cannot see** (`alt`): in the tomb's far wall are "two small openings for the dead", not doorways. In the church the columns lead to "the icon screen", and no altar is seen.
5. **The cave:** the record's note, in the table above, belongs in `STORY_SCENES.md`: it is what makes "on Mount Sinai" true. At its right edge a man sits in the dark, half cut. On a phone he looks like rock.

## Where each fact stands

"Life" is St. Athanasius, *Life of Antony*; he knew him. It is in the app already, by chapter (`data/saints/anthony-the-great/life-of-antony.json`), from the Nicene and Post-Nicene Fathers, Second Series, volume IV (1892), translated by H. Ellershaw and edited by Archibald Robertson. The chapters used here were read on the printed page: [the scan](https://archive.org/details/cu31924096463454/page/n292), pages 195 to 220. "OCA" is [the Orthodox Church in America, January 17](https://www.oca.org/saints/all-lives/2027/01/17), opened on January 1, 2027.

| Card | The fact | The source's own words |
|---|---|---|
| 1 | A night of pain | Life 9: "in the night they made such a din"; he "felt bodily pains severer still" |
| 1 | The question, when the pain was gone | Life 10: "being freed from pain", he asked, "Where wert thou? Why didst thou not appear at the beginning to make my pains to cease?" |
| 1 | The Lord, and his answer | Life 10: "Nor was the Lord then forgetful of Antony's wrestling"; "And a voice came to him" |
| 2 | Egypt | Life 1: "by descent an Egyptian" |
| 2 | About 270 | OCA: born "in the year 251". Twenty years on |
| 2 | His age, his parents, his sister | Life 2: "After the death of his father and mother he was left alone with one little sister: his age was about eighteen or twenty" |
| 2 | The land | Life 2: "three hundred acres, productive and very fair". The book's own note says that these are Egyptian acres. They come to about two hundred of ours, so the card gives no number |
| 3 | The Gospel | Life 2: "he entered the church, and it happened the Gospel was being read". The verse is the app's King James, Matthew 19:21. The dots stand for its words "and thou shalt have treasure in heaven" |
| 3 | Straight out | Life 2: he "went out immediately from the church, and gave the possessions of his forefathers to the villagers" |
| 3 | His sister | Life 3: "Having committed his sister to known and faithful virgins". Life 54: in old age he saw her again, and she "was the leader of other virgins" |
| 4 | Years of learning from good men | Life 3: "if he heard of a good man anywhere, like the prudent bee, he went forth and sought him". Life 4: "the good men whom he visited". The years: card 7, about thirty-five |
| 4 | Alone in a tomb | Life 8: "he entered one of the tombs, and the other having shut the door on him, he remained within alone" |
| 4 | Beaten, as if dead | Life 8: "coming one night with a multitude of demons"; "lying on the ground as though dead" |
| 4 | In church | Life 8: "many of his kinsfolk and the villagers sat around Antony as round a corpse" |
| 4 | About midnight, a friend | Life 8: "about midnight he came to himself"; "his comrade alone watching"; he asked him "to carry him again to the tombs" |
| 5 | In the tomb, praying as he lay | Life 9: "when the door was shut he was within alone"; "he could not stand up on account of the blows, but he prayed as he lay" |
| 5 | The demons again, and he does not run | Life 9: "I flee not from your stripes"; "He lay watching, however, with unshaken soul" |
| 5 | The light | Life 10: "he saw the roof as it were opened, and a ray of light descending to him"; "the pain of his body straightway ceased" |
| 6 | The answer | Life 10: "Antony, I was here, but I waited to see thy fight; wherefore since thou hast endured, and hast not been worsted, I will ever be a succour to thee, and will make thy name known everywhere." Word for word, and whole |
| 7 | About thirty-five | Life 10: "he was then about thirty-five years old". Life 11: "on the day following he went forth" |
| 7 | The old fort in the desert | Life 12: "having found a fort, so long deserted that it was full of creeping things"; "he built up the entrance completely" |
| 7 | The years alone | Life 14: "for nearly twenty years he continued training himself in solitude" |
| 7 | Many long to live like him, and the door | Life 14: "when many were eager and wishful to imitate his discipline, and his acquaintances came and began to cast down and wrench off the door by force" |
| 7 | Well, and at peace | Life 14: "he had the same habit of body as before"; "his soul was free from blemish" |
| 7 | The desert fills | Life 14: "he persuaded many to embrace the solitary life"; "the desert was colonised by monks" |
| 8 | The emperor | Life 81, word for word. Constantine and his sons wrote |
| 9 | His age | Life 89: "I am near a hundred and five years old". OCA: he died "at age 105" |
| 9 | The two with him | Life 91: "they were two in number who had remained in the mountain fifteen years" |
| 9 | The last words | Life 91: "Wherefore fear them not, but rather ever breathe Christ, and trust Him." Those they are not to fear are the demons |

## Why it is told this way

| The choice | Why | What it does for the reader |
|---|---|---|
| It opens on a question | Everyone has asked it | They tap on to hear the answer |
| The answer stands alone, on card 6, and whole | It is the heart of the Life. Cut short, "I waited to see thy fight" would sound as if the Lord had only looked on | One tap, and it lands. Its last words, "known everywhere", come true on the next two cards, and in the reader's own hand |
| He asks at about 35, and answers at about 105 | "Where wert thou?" becomes "trust Him" | The last card is earned, and is his, not ours |
| One moment to a card, in plain words | A newcomer knows none of it | Nothing has to be looked up. The old words that could mislead are explained under their card |
| No lesson from us | We do not preach over a saint | The saint says it |

**The same story for every reader.** He asked for it to fit what the reader picked at the start. The app's own rule for that is in `lib/onboarding/road.ts`: what a saint's page says never changes with the reader, only the first step does. So the nine cards are one and the same for all, and **only the door after the last card changes**. Suggestions has chosen them: his Life by St. Athanasius to someone Orthodox, his page to someone learning, "What is a monk?" to someone new. A hymn to him would suit someone Orthodox better still; none is in the app yet.

**Left out on purpose:** the shape the demon takes in Life 6, whose words would wound a reader today; the beasts whose shapes the demons took the second time (Life 9); the judge in Alexandria before whom he stood in a clean robe (Life 46); what he learned from each good man he visited: "the graciousness of one; the unceasing prayer of another" (Life 4). The last two are good enough for another year.

## The form, for every saint

1. One to ten cards. As many as we truly know, and no more: for a saint of whom only the name and the day are known, one or two.
2. One moment to a card, 45 words at most, in the present tense, in words a child of twelve knows.
3. The first card gives a reason to tap. The last leaves one thing, in the saint's own words where we have them, or the Church's hymn, or Scripture.
4. Every fact has its source beside it in the file, and the moment it happened in. Words in quotation marks are exact, and end as the book ends them. Where the whole saying fits, it stands whole. A cut shows three dots, and never takes away the reason of what is said. Each quotation names its place (`cite`).
5. What the Church hands down without a record is told as that: "The Church tells that ..."
6. A death is named, never shown or dwelt on.
7. Between the first card and the last a card may take one scene from the shelf by its word, each once in a story.
8. `check.mjs` finds no fault. Then the one who checks it is not the one who wrote it, and reads the mended cards once more.
