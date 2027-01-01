# Prayers, the councils, history and the newcomer: the words first

Theology's record, for the Overseer and the next chat. Begun January 1, 2027. His notes N39, N31, N27, N25, N16 and N17, in his own words: `../notes.md`.

Words and order only, in English. No page is drawn, and nothing in the app is changed. Three small mends lie ready as patches for the website's next push.

| Part | Note | Paper | In one line | Stands at |
|---|---|---|---|---|
| 1 | N39, a beginner's level, the councils first | `councils.md`, every hard word in `councils-notes.md` | One page, two depths: a row, "In plain words", under each council's name | Done, January 1 |
| 2 | N31, New here? Start here | `newcomer.md`, every word in `newcomer-words.md` | Seven questions answered, where it gave seven tasks | Done, January 1 |
| 2 | N27, Your first Liturgy | The same two | Ten short answers first; the kind of church and the day last | Done, January 1 |
| 3 | N25, Prayers | `prayers.md` | Six blocks become three: the day's prayers, ways to pray, the prayer book | Done, January 1 |
| 4 | N16 and N17, Orthodox History | `history.md` | What was built on December 27 answers both, but for two things | Done, January 1. Nothing changed in it |
| | For his priest | `for-a-priest.pdf` | One list, below | Made, January 1. Not sent |

**One thing serves four of these:** a row that opens in its place, with the question, a plain answer and one page to go to. It is drawn once, on the design system, and the councils, Start here, the guide and History's line of bishops all use it.

## What needs Ven, one at a time

1. **The paper for his priest,** by his own hand. First, since it takes the longest. I recommend that it goes together with what Theology makes next for the same priest (Lent's fasts, the page in the parish kit). **The risk of waiting:** parts 1 and 2 cannot be in 2.1 without his word.
2. **One clock for Today and Prayers,** with the drawing of Prayers: morning from 4:00, midday from 11:00, evening from 17:00 until 4:00. I recommend yes (`prayers.md`).
3. **Each page as it is drawn,** once the design system has his yes: the row that opens, Start here, the guide, a council, Prayers.

## For his priest: one list

| | The paper | Sides | What it asks | What waits for it |
|---|---|---:|---|---|
| 1 | `for-a-priest.pdf` | 5 | Eight questions on the first side. Behind it every new line of ours that touches the faith, to mark where he would change one | Start here, Your first Liturgy, the councils' plain words, the four lines on the councils' pages |
| 2 | `docs/plans/theology/lines/for-a-priest.pdf` | 1 | Ten ticks: who stands in the lines of bishops, and who is a saint. Sent to Ven on December 27 | Orthodox History |

**The eight:** who may receive Communion, and how we say it; the holy gifts, where we name no moment; what we say of the Church to a stranger; the sign of the cross, stomach or breast; until which day the prayers of Lent and of Pascha stand first; four lines on the councils that are wrong today; how the bishops' pages look; and, if he has time, a sentence on each of three things that strangers ask.

**If he has five minutes, the first side is enough** for the questions of doctrine that are open. The other four hold the words themselves, about 3,900.

**Later, each when it is there:** a missing prayer with its page of the book (before a journey, before Confession, for the sick), and the three German prayers, for a priest who speaks German (N82).

## Wrong on the live pages today

| Where | What | The mend |
|---|---|---|
| Start here, step 4 and step 5 | One opens a plan whose Begin asks for Plus, the other an empty page: "Nothing to answer yet." | **Ready:** `start-doors.patch` |
| The German prayers, the German Creed of Nicaea, the German FAQ | They claim the tradition of two dioceses, and nothing proves it | **Ready:** `german-source.patch` |
| The lesson on the Sign of the Cross | "when they rise" is not in Tertullian, and he has the sign traced on the forehead | **Ready:** `two-lines.patch` |
| The study of the Divine Liturgy | The Creed "is sung by everyone" | The same patch |
| Nicaea's page | "three natures held in one substance": the Church confesses three Persons of one nature | Question 6 of the paper, with three more lines |
| The guide and our own lesson | One signs the cross to the chest, the other to the stomach | Question 4 |
| Today and Prayers | At 12:30 and at 22:30 they offer different prayers | The one clock |

The smaller ones stand at the foot of each paper.

### The three patches

Made on the website's own tree (`docs/plans/v2.1/desktop/before-january/round-tonight.json`, tree `4e2f0544f`). Each goes on alone, and the three together in any order. They hold no doctrine of ours, so they wait for no priest.

| | What a reader sees | Where |
|---|---|---|
| `start-doors.patch` | Step 4, "Read a Gospel", opens John, chapter 1. Step 5, "Learn the faith a little each day", opens the Creed. The small line under each says so, in words the app already has in all 21 languages. Nothing else there changes | `/start` |
| `german-source.patch` | "Deutsche Übersetzung in eigener Verantwortung." (our own translation) stands where the dioceses were named | In German: `/prayers/morning`, `/prayers/evening`, `/prayers/creed`, `/councils/first-nicaea/the-symbol-of-the-faith`, `/faq` |
| `two-lines.patch` | Tertullian: "trace it on the forehead at every turn of daily life: when they come in and go out, dress, bathe, sit at table, light the lamps, lie down or sit", in German too. The Creed: "sung or read, in many parishes by everyone together" | `/prayers/learning/sign-of-the-cross`, `/theology/the-divine-liturgy/read` |

**Proved** with all three on: each test fails on today's code and passes after; types and lint are clean; the 2,554 tests around them pass. Then the site was opened on a phone's width: both steps tapped, and the eight pages opened. The new line was read on all but the evening prayers, where only the absence of the old one was seen. **Not run:** the website's build and the whole suite, which belong to the push's own check.

**Left as it is:** the note of May 29, 2026 in `data/changelog/entries.json` names the dioceses too. It is the record of its day, and the live page does not show it.

## How it was checked

| | What it says |
|---|---|
| `node docs/plans/update-notes/prayers/check.mjs` | 255 notes, each found on a page it belongs to, 35 words at most, one or two sentences. "Every note holds." |
| `node docs/plans/update-notes/prayers/newcomer.mjs` | Every line against the app's own catalog, every quotation against its file, and who else uses a line that goes. "Every line holds." |
| `node docs/plans/update-notes/prayers/for-a-priest.mjs` | Makes the paper from the words of the four papers, so it cannot say something else. Run it again after any change |
| Readers | For each of parts 1 and 2, one read as somebody who knows nothing of the Church, and another held every line against the Church's own texts. What they found is in the words |
| The live site | The councils, Start here, the guide, Prayers and History opened on January 1, on a phone's width |

**Not checked:** none of the new words has been seen on a page, in another language or by a priest.

## Next, when told

N15, the chants, and N49, the music player.
