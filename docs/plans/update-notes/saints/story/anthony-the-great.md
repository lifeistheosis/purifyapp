# St. Anthony the Great, in nine cards

**For N33:** "clicking the saint of the day tells its story in a engaging and brief way. 1-10 cards." Ven's Yes to the story as it is drawn: January 1, 2027, 23:54 UTC. His day is **January 17**.

**Its check, January 2, 2027: done.** One who had not written it held each card twice to the printed Life and to the records of the pictures. The first time one thing was false: he asked while he was still hurt, and in the Life he asks when the pain is gone. Two sayings of the Lord were closed where the book goes on. Now every quotation is right letter by letter, and every fact stands in the Life, or for the year on the Church's page. Cards 1, 3, 4, 5 and 7 stand mostly in the checker's words, and the writer held those to the book.

**Where things are.** The words as the app takes them, each quotation with its place: `anthony-the-great.json`. How a story is made and checked: `README.md` here. The cards drawn: `../../system/today/story.webp`, with the words as they were before the check.

## The words

> **1 · St. Anthony the Great**  
> January 17  
> After a night of pain, he asked the Lord: where were You? This is his story, and the answer he was given.

> **2**  
> Egypt, about the year 270. Anthony is about twenty. His father and mother have died. He has a little sister, and much land, rich and beautiful.  
> <sub>The picture: nile</sub>

> **3**  
> He enters church as the Gospel is read: “If thou wilt be perfect, go and sell that thou hast, and give to the poor ... and come and follow me.” He goes straight out and gives his land away. He leaves his sister in good hands.  
> *If thou wilt: if you want to*  
> <sub>Matthew 19:21, King James Version</sub>  
> <sub>The picture: church</sub>

> **4**  
> Years later, taught by good men, he prays alone in a tomb. One night demons beat him, and he is found as if dead. Relatives and neighbors sit around him in church. About midnight he wakes, and asks a friend to carry him back.  
> <sub>The picture: tomb</sub>

> **5**  
> Back in the tomb he cannot stand, so he prays lying down. The demons come again, and he holds firm. Then the roof seems to open. A ray of light comes down, and the pain is gone. He asks: “Where wert thou?”  
> <sub>St. Athanasius the Great, Life of Antony, Chapter 10, NPNF II 4</sub>  
> <sub>The picture: cave</sub>

> **6**  
> “Antony, I was here, but I waited to see thy fight; wherefore since thou hast endured, and hast not been worsted, I will ever be a succour to thee, and will make thy name known everywhere.”  
> *Worsted: defeated. Succour: help in trouble*  
> <sub>St. Athanasius the Great, Life of Antony, Chapter 10, NPNF II 4</sub>

> **7**  
> At about thirty-five he shuts himself in an old desert fort and prays alone for nearly twenty years. Many long to live like him, and his friends break down the door. He comes out well, and at peace. In time the desert fills with monks.  
> <sub>The picture: desert</sub>

> **8**  
> Even the emperor Constantine writes to him. Anthony tells the monks: “Do not be astonished if an emperor writes to us, for he is a man; but rather wonder that God wrote the Law for men and has spoken to us through His own Son.”  
> <sub>St. Athanasius the Great, Life of Antony, Chapter 81, NPNF II 4</sub>  
> <sub>The picture: constantine</sub>

> **9 · Take this with you today**  
> He is about a hundred and five years old. Two monks are beside him at the end. He tells them to “ever breathe Christ, and trust Him.”  
> <sub>St. Athanasius the Great, Life of Antony, Chapter 91, NPNF II 4</sub>

332 words, 2 minutes to read by the app's own measure, 180 words a minute.

## The line under each picture

His icon stands on the first card and the last, as on his page (18th century, public domain). Between them a card shows the kind of place it tells of, from the shelf (`../../system/today/scenes/README.md`). Two lines are mended by the record and the third by the scholars, and each is one line on a phone 360 wide:

| Card | The line | By its record |
|---|---|---|
| 2 | Memphis, Egypt, **about** 1900 to 1920 | [Library of Congress](https://www.loc.gov/item/2019692996/): "approximately 1900 to 1920" |
| 3 | Church of the Nativity, Bethlehem, 1898 to 1946 | [Library of Congress](https://www.loc.gov/item/2019697137/): "between 1898 and 1946" |
| 4 | A rock tomb outside Jerusalem, **about** 1920 to 1933 | [Library of Congress](https://www.loc.gov/item/2019696216/): "approximately 1920 to 1933" |
| 5 | From a cave on Mount Sinai, 1898 to 1946 | [Library of Congress](https://www.loc.gov/item/2019697090/): "between 1898 and 1946", and its note: taken on the pilgrims' path "to the summit of Mount Sinai" |
| 7 | Dunes in Egypt, about 1934 | [Library of Congress](https://www.loc.gov/item/2019707119/): "ca. 1934" |
| 8 | Mosaic, Hagia Sophia, Constantinople, **10th century** | The editors of [Dumbarton Oaks](https://www.doaks.org/resources/bliss-tyler-correspondence/letters/11oct1936): "tenth century". [Liz James](https://www.medievalmosaics.com/mosaics/5/istanbul-hagia-sophia-justinian-and-constantine-mosaic-in-the-south-west-vestibule), a historian of these mosaics: usually the tenth century, and not certain |

## For Today

What the patch of Today takes up from here (`../../system/today/today.patch`, made before the check):

1. **The words:** `anthony-the-great.json` as it stands, in place of the patch's own. `minutes` is 2. The first sentence, which stands under his name on Today, is new: "After a night of pain, he asked the Lord: where were You?"
2. **The source under each quotation:** the `cite` of each card that quotes. The type of a card needs the field.
3. **Three lines of the shelf,** above: in `scenes.ts` and in `docs/licensing/STORY_SCENES.md`.
4. **Two descriptions for a reader who cannot see** (`alt`): in the tomb's far wall are "two small openings for the dead", not doorways. In the church the columns lead to "the icon screen", and no altar is seen.
5. **The cave:** the record's note, in the table above, belongs in `STORY_SCENES.md`: it is what makes "on Mount Sinai" true. At its right edge a man sits in the dark, half cut. On a phone he looks like rock.

## The doors after the last card

| For someone | The words on it | Where it leads | Why |
|---|---|---|---|
| Orthodox | Read his Life by St. Athanasius | `/saints/anthony-the-great/life-of-antony#p-2-93` | It opens at his last words, which the card has just left |
| learning | Read his life, 3 min | `/saints/anthony-the-great` | His page tells it short |
| new | What is a monk? | `/dictionary#monastic` | The one word of the story a newcomer may not know |

## Where each fact stands

- **Life**: St. Athanasius, *Life of Antony*; he knew him. In the app by chapter: `data/saints/anthony-the-great/life-of-antony.json`, from the Nicene and Post-Nicene Fathers, Second Series, volume IV (1892), translated by H. Ellershaw and edited by Archibald Robertson. The chapters used here were read on the printed page: [the scan](https://archive.org/details/cu31924096463454/page/n292), pages 195 to 220
- **OCA**: [the Orthodox Church in America, January 17](https://www.oca.org/saints/all-lives/2027/01/17), opened on January 1, 2027

| Card | The fact | The source's own words |
|---|---|---|
| 1 | A night of pain | Life 9: "in the night they made such a din"; he "felt bodily pains severer still" |
| 1 | The question, when the pain was gone | Life 10: "being freed from pain", he asked, "Where wert thou? Why didst thou not appear at the beginning to make my pains to cease?" |
| 1 | The Lord, and his answer | Life 10: "Nor was the Lord then forgetful of Antony's wrestling"; "And a voice came to him" |
| 2 | Egypt | Life 1: "by descent an Egyptian" |
| 2 | About 270 | OCA: born "in the year 251". Twenty years on |
| 2 | His age, his parents, his sister | Life 2: "After the death of his father and mother he was left alone with one little sister: his age was about eighteen or twenty" |
| 2 | The land | Life 2: "three hundred acres, productive and very fair". By the book's own note each is an arura, a square of 100 Egyptian cubits. That is about 2,756 square metres ([University College London](https://www.ucl.ac.uk/museums-static/digitalegypt/weights/area.html)), so they come to about two hundred acres of ours, and the card gives no number |
| 3 | The Gospel | Life 2: "he entered the church, and it happened the Gospel was being read". The verse is the app's King James, Matthew 19:21. The dots stand for its words "and thou shalt have treasure in heaven" |
| 3 | Straight out | Life 2: he "went out immediately from the church, and gave the possessions of his forefathers to the villagers" |
| 3 | His sister | Life 3: "Having committed his sister to known and faithful virgins". Life 54: in old age he saw her again, and she "was the leader of other virgins" |
| 4 | Years later, taught by good men | Life 3: "if he heard of a good man anywhere, like the prudent bee, he went forth and sought him". Life 4: "the good men whom he visited". The years: card 7, about thirty-five |
| 4 | Alone in a tomb | Life 8: "he entered one of the tombs, and the other having shut the door on him, he remained within alone" |
| 4 | Beaten, as if dead | Life 8: "coming one night with a multitude of demons, he so cut him with stripes"; "lying on the ground as though dead" |
| 4 | In church | Life 8: "carried him to the church in the village"; "many of his kinsfolk and the villagers sat around Antony as round a corpse" |
| 4 | About midnight, a friend | Life 8: "about midnight he came to himself"; "his comrade alone watching"; he asked him "to carry him again to the tombs" |
| 5 | In the tomb, praying as he lay | Life 9: "when the door was shut he was within alone"; "he could not stand up on account of the blows, but he prayed as he lay" |
| 5 | The demons again, and he holds firm | Life 9: "in the night they made such a din"; "He lay watching, however, with unshaken soul". Before they came he had called out: "I flee not from your stripes" |
| 5 | The light | Life 10: "he saw the roof as it were opened, and a ray of light descending to him"; "the pain of his body straightway ceased" |
| 6 | The answer | Life 10: "Antony, I was here, but I waited to see thy fight; wherefore since thou hast endured, and hast not been worsted, I will ever be a succour to thee, and will make thy name known everywhere." Word for word, and whole |
| 7 | About thirty-five | Life 10: "he was then about thirty-five years old". Life 11: "on the day following he went forth" |
| 7 | The old fort in the desert | Life 12: "having found a fort, so long deserted that it was full of creeping things"; "he built up the entrance completely". Life 13: "What dost thou even in the desert?" |
| 7 | The years alone | Life 14: "for nearly twenty years he continued training himself in solitude" |
| 7 | Many long to live like him, and the door | Life 14: "when many were eager and wishful to imitate his discipline, and his acquaintances came and began to cast down and wrench off the door by force" |
| 7 | Well, and at peace | Life 14: "he had the same habit of body as before"; "his soul was free from blemish" |
| 7 | The desert fills | Life 14: "he persuaded many to embrace the solitary life"; "the desert was colonised by monks" |
| 8 | The emperor | Life 81, word for word. Constantine and his sons wrote |
| 9 | His age | Life 89: "I am near a hundred and five years old". OCA: he died "at age 105" |
| 9 | The two with him | Life 91: "they were two in number who had remained in the mountain fifteen years" |
| 9 | What he tells them | Life 91: "Wherefore fear them not, but rather ever breathe Christ, and trust Him." Those they are not to fear are the demons. He speaks on after it, so they are not his last words |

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
