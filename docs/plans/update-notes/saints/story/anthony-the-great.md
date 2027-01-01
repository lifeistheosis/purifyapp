# St. Anthony the Great, in nine cards

**For N33:** "clicking the saint of the day tells its story in a engaging and brief way. 1-10 cards." The words alone. Suggestions draws it once the design system has his yes. His day is **January 17**.

## The words

> **1 · St. Anthony the Great**
> January 17
> Hurt and alone, he asked the Lord: where were You? This is his story, and the answer he was given.

> **2**
> Egypt, about the year 270. Anthony is about twenty. His father and mother have died. He has a little sister, and three hundred acres of good land.

> **3**
> He walks into church as the Gospel is read: "If thou wilt be perfect, go and sell that thou hast, and give to the poor." He goes straight out and gives his land away. He leaves his sister in good hands, and keeps nothing.

> **4**
> He goes to pray alone in a tomb, away from the village. One night demons beat him, and he is found as if dead. His family and neighbours sit round him in church. At midnight he wakes, and asks a friend to carry him back.

> **5**
> He cannot stand, so he prays lying down. Then the roof seems to open. A ray of light comes down to him, and the pain is gone. He asks: "Where wert thou?"

> **6**
> "Antony, I was here, but I waited to see thy fight ... I will ever be a succour to thee."
> *Succour: help in trouble*

> **7**
> He goes into the desert and prays alone for nearly twenty years. When friends break down his door, he comes out well, and at peace. Others come to live as he does, until the desert is full of monks.

> **8**
> Even the emperor Constantine writes to him. Anthony tells the monks: "Do not be astonished if an emperor writes to us, for he is a man; but rather wonder that God wrote the Law for men and has spoken to us through His own Son."

> **9 · Take this with you today**
> He is a hundred and five years old. Two monks are beside him at the end. He tells them to "ever breathe Christ, and trust Him."

About a minute to read. The longest card has 45 words.

## Where each fact stands

"Life" is St. Athanasius, *Life of Antony*, who knew him. It is in the app already, word for word, from NPNF II 4, by chapter (`data/saints/anthony-the-great/life-of-antony.json`). "OCA" is [the Orthodox Church in America, January 17](https://www.oca.org/saints/all-lives/2027/01/17), opened on 2027-01-01.

| Card | The fact | The source's own words |
|---|---|---|
| 1 | The question | Life 10: "Where wert thou? Why didst thou not appear at the beginning to make my pains to cease?" |
| 2 | About 270 | OCA: born "in the year 251". Twenty years on |
| 2 | His age, his sister | Life 2: "he was left alone with one little sister: his age was about eighteen or twenty" |
| 2 | The land | Life 2: "three hundred acres, productive and very fair" |
| 3 | The Gospel | Life 2. The verse is given as in the app's King James, Matthew 19:21 |
| 3 | Straight out | Life 2: he "went out immediately from the church, and gave the possessions of his forefathers to the villagers" |
| 3 | His sister | Life 3: "Having committed his sister to known and faithful virgins". In old age he saw her again, herself "the leader of other virgins" (Life 54) |
| 3 | Nothing kept | Life 3: hearing "be not anxious for the morrow", he "gave those things also to the poor" |
| 4 | The tomb | Life 8: "the tombs, which happened to be at a distance from the village" |
| 4 | Beaten, as if dead | Life 8: "coming one night with a multitude of demons"; "lying on the ground as though dead" |
| 4 | In church | Life 8: "many of his kinsfolk and the villagers sat around Antony as round a corpse" |
| 4 | Midnight | Life 8: "about midnight he came to himself"; he asked his comrade "to carry him again to the tombs" |
| 5 | Praying as he lay | Life 9: "he could not stand up on account of the blows, but he prayed as he lay" |
| 5 | The light | Life 10: "he saw the roof as it were opened, and a ray of light descending to him"; "the pain of his body straightway ceased" |
| 6 | The answer | Life 10: "Antony, I was here, but I waited to see thy fight; wherefore since thou hast endured, and hast not been worsted, I will ever be a succour to thee" |
| 7 | The years alone | Life 14: "for nearly twenty years he continued training himself in solitude" |
| 7 | The door | Life 14: they "began to cast down and wrench off the door by force" |
| 7 | Well, and at peace | Life 14: "he had the same habit of body as before"; "his soul was free from blemish" |
| 7 | The desert fills | Life 14: "the desert was colonised by monks" |
| 8 | The emperor | Life 81, word for word. Constantine and his sons wrote |
| 9 | His age | Life 89: "near a hundred and five years old". OCA: he died in 356, "at age 105" |
| 9 | The two with him | Life 91: "they were two in number who had remained in the mountain fifteen years" |
| 9 | The last words | Life 91: "Wherefore fear them not, but rather ever breathe Christ, and trust Him." |

## Why it is told this way

| The choice | Why | What it does for the reader |
|---|---|---|
| It opens on a question | Everyone has asked it | They tap on to hear the answer |
| The answer stands alone, on card 6 | It is the heart of the Life | One tap, and it lands |
| He asks at 35, and answers at 105 | "Where wert thou?" becomes "trust Him" | The last card is earned, and is his, not ours |
| One moment to a card, in plain words | A newcomer knows none of it | Nothing has to be looked up. "Succour" is the one old word, and it is explained |
| No lesson from us | We do not preach over a saint | The saint says it |

**The same story for every reader.** He asked for it to fit what the reader picked at the start. The app's own rule for that is in `lib/onboarding/road.ts`: what a saint's page says never changes with the reader, only the first step does. So the nine cards are one and the same for all, and **only the door after the last card changes**: the prayer to someone Orthodox, his Life to someone learning, "What is a monk?" to someone new. Which doors exist is for Suggestions to check.

**Left out on purpose:** the shape the demon takes in Life 6, whose words would wound a reader today; the beasts; the judge in Alexandria before whom he stood in a clean robe (Life 46); how he learned one good thing from each person he met, "like the prudent bee" (Life 3 and 4). The last two are good enough for another year.

**The picture.** His icon in the app is 152 x 420, too small to fill a screen. His page takes a free old icon (`../anthony.patch`). The story opens with a fresco of him at St. Niketas, Banjane near Skopje, painted soon after 1321, which is large enough, with the BLAGO Fund's name under it (`../icons-found.json`). None is drawn or remade.

## The form, for every saint

1. One to ten cards. As many as we truly know, and no more: for a saint of whom only the name and the day are known, one or two.
2. One moment to a card, 45 words at most, in the present tense, in words a child of twelve knows.
3. The first card gives a reason to tap. The last leaves one thing, in the saint's own words where we have them, or the Church's hymn, or Scripture.
4. Every fact has its source beside it in the file. Words in quotation marks are exact.
5. What the Church hands down without a record is told as that: "The Church tells that ..."
6. A death is named, never shown or dwelt on.
7. The one who writes it is not the one who checks it.
