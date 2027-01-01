# Prayers, the councils, history and the newcomer: the words first

Theology's record, for the Overseer and the next chat. Begun January 1, 2027. His notes N39, N31, N27, N25, N16 and N17, in his own words: `../notes.md`.

**Resting until the Overseer writes.** Words and order, in English. No page is drawn. Three small mends are live since January 1. The one clock, the About page's sentence and two small lines beside it lie ready as patches.

| Part | Note | Paper | In one line | Stands at |
|---|---|---|---|---|
| 1 | N39, a beginner's level, the councils first | `councils.md`, every hard word in `councils-notes.md` | One page, two depths: a row, "In plain words", under each council's name | Done, January 1 |
| 2 | N31, New here? Start here | `newcomer.md`, every word in `newcomer-words.md` | Seven questions answered, where it gave seven tasks | Done, January 1 |
| 2 | N27, Your first Liturgy | The same two | Ten short answers first; the kind of church and the day last | Done, January 1 |
| 3 | N25, Prayers | `prayers.md` | Six blocks become three: the day's prayers, ways to pray, the prayer book | Done, January 1 |
| 3b | N25, one clock for the prayers | `clock.md`, `one-clock.patch` | Every screen and both widgets name the same prayer at every hour | Ready, January 1. Not on the branch's code |
| 4 | N16 and N17, Orthodox History | `history.md` | What was built on December 27 answers both, but for two things | Done, January 1. Nothing changed in it |
| | About Purify: it is a company | `about-company.patch`, `small-lines.patch` | "Kept by a company, Purify Orthodox LLC", where the page said "not a company". In all 21 languages | Ready, January 1. For the website's next push |
| | For his priest | `for-a-priest.pdf`, `lent-fasts.pdf`, `parish-page.pdf`, and two papers by others | One envelope, below | With Ven since January 1, 20:02 UTC. He gives it himself |

**One thing serves four of these:** a row that opens in its place, with the question, a plain answer and one page to go to. It is drawn once, on the design system, and the councils, Start here, the guide and History's line of bishops all use it.

## What needs Ven, one at a time

1. **The envelope for his priest,** by his own hand. It is with Ven since January 1, 20:02 UTC: January's nine fasts on one page, then these five papers in one file of twelve. **The risk of waiting:** parts 1 and 2 cannot be in 2.1 without his word, and Lent's days have to be right by March 15.
2. **Answered: No** (January 1, 19:31 UTC). One sentence on the page for the priest, "A computer helps us to write them", of our short explanations. It stays off, and the page is right as it stands. The switch is out of `parish-page.mjs`, so the sentence cannot come back by accident.
3. **Answered: Yes** (January 1, 19:31 UTC). The About page said that Purify is kept "by an independent steward, not a company". It says: "This work is kept by a company, Purify Orthodox LLC, and it is an Eastern Orthodox led project from top to bottom." Made: `about-company.patch`, below.
4. **Each page as it is drawn:** the row that opens, Start here, the guide, a council, Prayers.

Answered before them: **one clock for the prayers,** his Yes of January 1 (`../asks.md`). It is made: `clock.md`.

## For his priest: one envelope

| | The paper | Sides | What it asks | What waits for it |
|---|---|---:|---|---|
| 1 | `for-a-priest.pdf` | 5 | Nine questions on the first side. Behind it every new line of ours that touches the faith, to mark where he would change one | Start here, Your first Liturgy, the councils' plain words, the four lines on the councils' pages, God's own name in the Bible's word card |
| 2 | `docs/plans/theology/lines/for-a-priest.pdf`, which its own script prints (`for-a-priest.mjs`) | 1 | Ten ticks: who stands in the lines of bishops, and who is a saint | Orthodox History |
| 3 | `lent-fasts.pdf` | 1 | Eleven ticks: what our calendar says on ten days of Lent where good books differ, and whether our reason for the four Gospels is true | The fasting rule in the calendar, before March 15 |
| 4 | `../saints/icons-for-a-priest.pdf`, Saint Additions' own | 3 | Yes, No and a line under each of thirteen old icons: is it the right saint, and may it stand on that saint's page | The first pictures of thirteen saints |
| 5 | `parish-page.pdf`, with Posts' sheet (`../lent/sheet-letter.pdf`) | 2 | Three questions: would he give the sheet to his people, does he need his bishop's blessing, are the Sundays' names right | The parish kit |

January's nine fasts (`docs/plans/v2.1/theophany-fast/`) go first, by their dates. Great Saturday stands on both sheets: one answer will do.

**Others have lines for him too, and they are not in this envelope:** Admin's seventeen for the reminders of feasts and fasts (`../admin/feasts-and-fasts.md`), and the personal words of the recap (`../community/account/README.md`).

**The nine:** who may receive Communion, and how we say it; the holy gifts, where we name no moment; what we say of the Church to a stranger; the sign of the cross, stomach or breast; until which day the prayers of Lent and of Pascha stand first; four lines on the councils that are wrong today; how the bishops' pages look; God's own name in the Bible's word card; and, if he has time, a sentence on each of three things that strangers ask.

**If he has five minutes, the first side is enough** for the questions of doctrine that are open. The other four hold the words themselves, about 3,900.

**Later, each when it is there:** a missing prayer with its page of the book (before a journey, before Confession, for the sick), and the three German prayers, for a priest who speaks German (N82).

## What the three papers rest on

**The ninth question, God's own name.** The rule is Commentaries' (`../reader/README.md`). Held against every verse of the King James New Testament that writes Spirit or Ghost with a capital (210), two places fall outside it, and the paper says so:

- **John 4:24, "God is a Spirit".** St John Chrysostom, Homily 33 on John: "He declareth nothing else than His incorporeal Nature." So the card may not say "The Holy Spirit" there. The World English Bible writes that one small.
- **"The seven Spirits" (Revelation 1:4, 3:1, 4:5 and 5:6).** St Victorinus and St Bede, in our own library, read the one sevenfold Spirit. St Andrew of Caesarea leaves it open: the angels, or the workings of the Spirit (on 3:1, in an excerpt of the Fathers of the Church, volume 123, as a search engine gives it).
- **The other wording for the Word** is St John of Damascus's own, Exact Exposition IV.6, "when Christ was called": "the Son and Word of God became Christ after He had dwelt in the womb of His holy ever-virgin Mother". He has St Cyril with him. John 1:1 speaks of before that.

**Lent's fasts.** `lent-fasts.json` holds each day, each book with its address, and each quotation in its own language; `lent-fasts.mjs` draws the side, and stops if a quotation is not in the book named before it. All 42 quotations were held word for word against the pages they come from, each calendar's mark under its own date.

- **One rule for the whole sheet.** Our calendar has one rule for everyone, and tells its readers that it keeps common Greek practice (`calendar.fastingDisclaimer`, and the FAQ). So the Greek Archdiocese of America's calendar for 2027 decides, and where another good book allows more, a line says so: "Some Churches allow wine and oil today. Ask your priest."
- **Two days that Posts' list did not have:** St Innocent (March 31, Old Calendar April 13) and St Tikhon of Moscow (April 7, Old Calendar April 20), which the Orthodox Church in America adds to the same rule.
- **St George moves:** the Greek calendar names him on April 23, a strict fast, and on Bright Monday, May 3. Antioch moved him so in 2021, when Lent had these same days. That answers what Posts had left open.
- **"She stops before the Passion"** (`../lent/great-lent.md`) is the Orthodox Church in America's way. The Typikon, chapter 49, has Matthew, Mark and Luke read whole, and John as far as "Now is the Son of man glorified".
- **January's nine answers agree with the same Greek calendar,** all nine. One address in `docs/plans/v2.1/theophany-fast/sources.json` is dead: the Church of Cyprus's page. The one for 2027 is in `lent-fasts.json`.
- **Not checked:** the Archdiocese's own page refuses a program, so its calendar was read as the site KRIOS gives it. A person can open goarch.org/chapel/calendar and look at March 24, April 14, 16 and 23.

**For whoever builds it, after his word.** `fastingStatus` (`lib/calendar/orthodox.ts`): wine and oil on March 22 (Old), March 26 (New) and April 8 (Old), April 15 and April 29; strict on May 1; the line on the others. In another year the feasts' leave falls on a weekday from the second week of Lent to the sixth. A new line needs all 21 catalogs. The apps in readers' hands keep the old rule until they are updated.

**The page for the priest.** `parish-page.mjs` holds fourteen facts to the place they stand in the code, and stops when one changes. It has the six things of the plan (`../lent/parish-kit.md`) and one more, which a priest needs before he gives it to families: our terms say thirteen and over, and under eighteen with a parent, and readers can write to one another. It names no subscription and no price. "Draft" and the three questions come off when he has answered.

## Wrong on the live pages today

| Where | What | The mend |
|---|---|---|
| Nicaea's page | "three natures held in one substance": the Church confesses three Persons of one nature | Question 6 of the paper, with three more lines |
| The guide and our own lesson | One signs the cross to the chest, the other to the stomach | Question 4 |
| The About page | "not a company" | **Ready:** `about-company.patch`, below |
| The calendar | Great Saturday says wine and oil; no book read for Lent's sheet allows oil | Row 9 of Lent's sheet |
| Today, Prayers and the widgets | At 12:30, at 22:30 and at 5:30 they offer different prayers | **Ready:** `one-clock.patch` (`clock.md`) |
| "On this day", on Today and on `/prayers/today` | "Commemorated today" stands under the excommunications (July 16, 1054), the sack of Constantinople (April 12, 1204) and its fall (May 29, 1453). None of the three is a feast of the Church. In Greek the line even says "is celebrated today" ("εορτάζεται σήμερα"), and in Bulgarian "is honoured" | On my list, below, before April 12 |

The smaller ones stand at the foot of each paper.

### The three patches, live since January 1, 19:14 UTC

Made on the website's own tree, and in the January update (`74e1dd3ae`). They hold no doctrine of ours, so they waited for no priest.

| | What was wrong | What a reader sees now | Where |
|---|---|---|---|
| `start-doors.patch` | Step 4 opened a plan whose Begin asks for Plus, and step 5 an empty page | Step 4, "Read a Gospel", opens John, chapter 1. Step 5, "Learn the faith a little each day", opens the Creed. The small line under each says so, in words the app already had in all 21 languages | `/start` |
| `german-source.patch` | Our German texts claimed the tradition of two dioceses, and nothing proves it | "Deutsche Übersetzung in eigener Verantwortung." (our own translation) | In German: `/prayers/morning`, `/prayers/evening`, `/prayers/creed`, `/councils/first-nicaea/the-symbol-of-the-faith`, `/faq` |
| `two-lines.patch` | "When they rise" is not in Tertullian, and he has the sign traced on the forehead. And the Creed "is sung by everyone" | "Trace it on the forehead at every turn of daily life: when they come in and go out, dress, bathe, sit at table, light the lamps, lie down or sit", in German too. The Creed: "sung or read, in many parishes by everyone together" | `/prayers/learning/sign-of-the-cross`, `/theology/the-divine-liturgy/read` |

**Read on the live site** on January 1, soon after 20:00 UTC: both doors of Start here, the two lines, and our own name under the German Creed. None of the five German pages names the dioceses any more.

**Proved** before the push with all three on: each test failed on the code of that day and passed after. The whole suite and the website's build were the push's own check (`docs/plans/v2.1/desktop/before-january/live.md`).

**Left as it is:** the note of May 29, 2026 in `data/changelog/entries.json` names the dioceses too. It is the record of its day, and the live page does not show it.

### The About page's patch: `about-company.patch`

His Yes of January 1, 19:31 UTC. It changes the opening of one paragraph on `/about`. From "the hands that build it" on, every letter stays, and so does the rest of the page.

- **The English is his, word for word.** The company's name stays as it is in every language.
- **German readers have a page of their own,** with its own line (`ui.diesesWerkWirdVonEiner`), and it said "not a company" too. Both lines are changed in all 21 catalogs, so the patch has 42.
- **In most languages the verb changed with the keeper.** What fits a steward does not fit a company: in Arabic the old verb would have said "sponsors". Where the heading over the line, "How it is kept", has a good verb, the line takes the same one.
- **The test,** `lib/legal/__tests__/aboutNamesTheCompany.test.ts`: both lines hold the name as `lib/legal/entity.ts` has it, and no line of a catalog says that Purify is not a company. On the old words 22 of its 23 checks fail, one for each language and one for the English. `serbianScript.test.ts` now lists the company's name among the few that stay in Latin letters.

**For whoever lays it on:** `git apply docs/plans/update-notes/prayers/about-company.patch`. It lies clean on the live website (`74e1dd3ae`) and on the branch (`2f18bb21a`), before and after each waiting patch that touches the same files.

**Proved** on the live website's own tree: 20,179 tests, types, lint, the catalogs' audit and the website's build. On the branch, with the one clock beside it: 20,356 tests, types, lint and the audit. Then the page was opened at 390 and 1440 wide, in English, German and Arabic: the sentence reads right, the name sits right inside the Arabic line, and there is no error. **Not checked:** no native reader has read the other 20 languages; each was held by a second reader of ours.

**Searched for the same old claim,** in all 21 catalogs, the code, the emails, the foot, the help and the stores' texts: nobody else says it. What stood near it went to the Overseer, who asked for the next patch.

### Two small lines beside it: `small-lines.patch`

The Overseer's order of January 1, for the same push. It lies clean on the live website and on the branch, with `about-company.patch` under it or without, and over the next push's own rows.

- **The heading "How it is kept"** (`about.howItIsKept`) read "How it is stored" in Russian and in Georgian. Now it is "Кто заботится о Purify" and "ვინ უვლის Purify-ს", who takes care of Purify: the same verb that the team's badge has in each (`profile.badgeAbout.team`).
- **`/llms.txt`,** which AI tools read before they answer somebody who asks about Purify: "Purify is run by a company, Purify Orthodox LLC", and the apps for Android and for iPhone, each with its store's address. It said "the Purify Team" and knew no iPhone app. The name comes from `lib/legal/entity.ts` and the addresses from `lib/appUpdate/release.ts`.
- **The test,** `lib/seo/__tests__/llmsTxt.test.ts`: the name and both addresses stand in the answer. It fails on the old words.

**Proved** on the live website's tree with the About page's patch under it: types, lint, the catalogs' audit and the 654 tests near it. The file was read, and About opened at 390 and 1440 in Russian and Georgian, on a copy run here. **Not run:** the whole suite and the website's build, which are the push's own check.

## How it was checked

| | What it says |
|---|---|
| `node docs/plans/update-notes/prayers/check.mjs` | 255 notes, each found on a page it belongs to, 35 words at most, one or two sentences. "Every note holds." |
| `node docs/plans/update-notes/prayers/newcomer.mjs` | Every line against the app's own catalog, every quotation against its file, and who else uses a line that goes. "Every line holds." |
| `node docs/plans/update-notes/prayers/for-a-priest.mjs` | Makes the paper from the words of the four papers, so it cannot say something else. Run it again after any change |
| `lent-fasts.mjs`, `parish-page.mjs`, the same way | One side each, or they fail. "30 quotations held", "14 held" |
| Readers | For each of parts 1 and 2, one read as somebody who knows nothing of the Church, and another held every line against the Church's own texts. What they found is in the words |
| The live site | The councils, Start here, the guide, Prayers and History opened on January 1, on a phone's width |

**Not checked:** none of the new words has been seen on a page, in another language or by a priest.

## Next

Resting. Nothing is begun. In this order, when the Overseer writes:

1. Prayers drawn on the one design, once it is built (N25).
2. **The prayers in Spanish, Portuguese and Italian, for 2.1:** his word of January 1, in the Overseer's message. After the one design. None goes live before one native reader has read it, and Ven looks for one reader for each language.
3. Lent's Sundays named by their saints, by January 31.
4. **The line under an event that is no feast, before April 12, 2027,** the first day on which a reader meets it (Suggestions' find of January 1; `study.commemoratedToday`, in `components/today/HistoryDayBand.tsx` and `components/history/OnThisDayHistory.tsx`). I propose the date alone for the three, for good: "On this day" stands over it already, and no language needs a new word. Until then the Overseer's word is the same, and Suggestions' new Today does it. How: the event says for itself whether the Church keeps its day; the Julian date says only when it falls (`lib/history/events.ts`, `calendar.basis`). "Commemorated today" stays for May 11, the City's dedication, and September 24, the mission to Alaska, once each is found in a Church's own calendar.
5. N15, the chants, and N49, the music player, after Prayers.
