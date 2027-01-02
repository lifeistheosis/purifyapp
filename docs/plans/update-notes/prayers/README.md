# Prayers, the newcomer's pages, the councils: the record

Theology's record, for the Overseer and the next chat. Begun January 1, 2027. His notes N25, N31, N27 and N39, in his own words: `../notes.md`. How every page is made now: `../all-in.md`.

**Since January 2 the pages are built here, straight on the branch.** The words came first (January 1), and each part below says what of it stands in the app.

| Note | Paper | In one line | Stands at |
|---|---|---|---|
| N25, Prayers | `prayers.md` | The day's three icons, four ways to pray, and the prayer book, all open | **Built whole, January 2** |
| N31, New here? Start here | `newcomer.md`, every word in `newcomer-words.md` | Seven questions answered, where it gave seven tasks | **Built whole, January 2,** in test builds alone: his priest reads the words first |
| N27, Your first Liturgy | The same two | Ten short answers first; the kind of church and the day last | **Built whole, January 2,** in test builds alone: his priest reads the words first |
| N39, a beginner's level, the councils first | `councils.md`, every hard word in `councils-notes.md` | One page, two depths: a short answer first, a note on each hard word, one switch | **Built whole, January 2,** in test builds alone: his priest reads the words first |
| One clock for the prayers | `clock.md` | Every screen and both widgets name the same prayer at every hour | Built, January 1 |
| N16 and N17, Orthodox History | `history.md` | Held against his two notes | With "Theology: Chants, the player, Orthodox History" since January 2 |
| For his priest | `for-a-priest.pdf`, `lent-fasts.pdf`, `parish-page.pdf`, and two papers by others | One envelope, below | With Ven since January 1. He gives it himself |

## His words, line by line

### N25, Prayers

> "prayer section for redesigns and revamp in design"
>
> "i want a full redesign"

| The line | Done? |
|---|---|
| A full redesign, rebuilt from the start | **Yes.** Nothing of the page in Android 123 is left but the bar and the tabs. Side by side nobody takes one for the other |
| The words run across Christ's face | **Gone,** on Prayers and on every page behind it. No word and no button stands on an icon. The walk measures it at every hour and on each of these pages (`scripts/export-walk.mjs`, 39 and 48) |
| Evening prayers shows up twice | **Once.** Each prayer has one place. The walk counts every link of the page |
| Four card styles | **One card.** A picture, a name, a quiet line under it. Behind it every list is one kind of row |
| The description under Pray now is cut off | **Nothing is cut,** at 360 wide, with letters twice as large, in English and in Arabic |
| The entire Prayers section | **Done:** Prayers, a prayer's own page (an Hour's and the akathist's are the same page), Your rule, Those you pray for, the Hours, Learn to pray and its lessons. Two pages are as they were: the prayer rope, drawn anew for 2.1 before this, and the rules about bows, a page of sources behind one line under a prayer's name |

**What stands there now**

1. "Pray without ceasing", and under it the icons of the morning, the noon and the evening. The hour's stands whole in the middle with its name and one Begin. A tap on another, or a finger drawn across, brings it to the middle. The icon opens its prayer and travels to the head of that page.
2. Your rule, one quiet row.
3. Four ways to pray, in our own drawings, which take the colors of his look.
4. The prayer book, all open: fifteen rows in six groups, each with the icon that its words call for. The Lord's Prayer is new there: it had no page of its own.
5. Traditional or modern English, chosen where the prayers are.

**Behind it, since January 2**

- **A prayer's own page** is one still screen: its icon whole, its name, one line, Begin, and what else can be done. Each prayer has the icon its row wears, cut whole for it, where eleven of them opened under one face. At the end of the prayer the icon comes back in the very place it had. Prayed today, the button says Pray again. With the largest letters, or in a long language, the page is longer than the screen and moves.
- **Your rule:** Morning or Evening first, then the half's icon whole, the name, one line and one button. Its prayers are rows, each with a number, and a handle to move it by: the finger carries it, the rows step aside, and near the foot of the screen the page comes along. What is taken out can be put back for five seconds.
- **Those you pray for** is a page of its own, where it stood under the rule. Its icon is St John the Forerunner as he prays for the world. An old link to the names opens it.
- **The Hours and Learn to pray** open on the drawing of their card, which flies there from Prayers. Under it the name, one line and one button: it begins the Hour the clock is in, or opens the next lesson to read. Then the rows, each with its icon whole, what it is called and what it is about; the Hours say in words what each remembers, for somebody who has never heard of them.
- **A lesson** opens under an icon of its own subject, with its first lines on the first screen. At its end a ring closes and a check is drawn, in a place kept for it, so the way on never moves from under a finger.

**What left, and why:** the picture with the words on his face; Pray now, which said the hour's prayer a second time; the ring that counted prayers; the four folded chapters, where a reader had to guess; "Today's prayer", which only opened Today; the picture of the akathists, which led to one hymn. All of it is in the history of this repository, and the pictures of the old page are with his checklist.

**For the clergy check:** each icon beside a prayer, with its reason (`clergy-icons.md`).

**How it was proved:** the app's export, in all 22 looks, by its own pixels; 360, 390, 434, a tablet, a computer and a phone on its side; Arabic, German; letters at 1.35, 1.6 and 2; an iPhone on iOS 15; with motion off; on a slow phone against Android 123, where it opens and scrolls as that one did.

**From the Overseer's look at build 130** (January 2): an Hour's line of facts begins with a capital, in the words themselves ("Around 6 AM · 7 min"). And an Hour says what it remembers, no longer the West's name for it: "None, the hour of the death of Christ" read as the word none. Orthodox service books in English say First, Third, Sixth and Ninth Hour. Who types Prime, Terce, Sext or None into Search still finds them.

### The heads of Theology, from the gate on build 123

> "where an icon fills the top of a page, a round button of the bar lies on a face"

| The line | Done? |
|---|---|
| Holy Tradition, Vestments, the Johannine Comma, the Canon of Scripture: a button on a face | **Gone,** on all 25 studies and all nine steps of the path. The icon stands whole under the bar, and nothing lies on it |
| On a tablet and on a phone's side a crown is cut, or words lie over a mouth | **Gone.** There the icon stands at one side and the words at the other |
| The rule: the whole head, at 434, 390, 360, a tablet and the side | **Measured** by the walk on the app's export, on every one of them (`scripts/export-walk.mjs`, 95) |

- **The same head as a prayer's page** (`components/theology/TheologyHead.tsx`, `components/prayers/prayer-pages.css`), so a page behind a door is one kind everywhere: icon, name, one line, one button.
- **A study's Begin is on the first screen,** on the smallest phone too: there the icon gives way first. It stood under two screens of words.
- **The parts of a study are rows that open their part,** where a list named them and did nothing.
- **Gone by his rule of no glow:** the grey light behind a study's words.
- The councils' heads are the design's own (its step 6).

### N31, New here? Start here

> "and new here start here needs a full revamp"

| The line | Done? |
|---|---|
| A full revamp | **Yes, in a test build.** It was a list of seven tasks. It is seven questions, each with its own icon and its own page. Everybody else keeps the old page until his priest has read the words |
| A newcomer goes on with it, and does not read a list | **Yes.** An answer is one screen long, and the next question stands under it with its icon, which goes up into the next page |

**What stands there now**

1. **Seven questions.** "Who is Jesus Christ?" comes first and largest, with Begin. The other six are cards, each under the icon of what it asks about, whole. What was opened keeps a quiet check, on the phone alone. Nothing is counted.
2. **An answer:** the icon, the question, a few plain lines, one page to read after it, and the next question. Back leads to the seven from any of them.
3. **The end,** after the seventh: a ring closes, and the way on is a church near them, or Today.

No drawing of ours stands at the top: his word of December 24, "no to the top pictures". The icons are old ones of the Church.

### N27, Your first Liturgy

> "your first liturgy system full revamp"

| The line | Done? |
|---|---|
| The entire guide | **Yes, in a test build:** the opening, six parts and the end, each a page. Everybody else keeps the old guide until his priest has read the words |
| It asked three things before it told one | **Gone.** It asks nothing until the end. The opening says what the Liturgy is and that anybody may come |

**What stands there now**

1. **The opening:** the icon of the Mystical Supper, one button, and the six parts, each open to be read alone. Who stopped goes on where they were. Who has read it through finds their day and their checklist behind the button.
2. **Before you go:** ten questions with their short answers, all seen at once. A tap opens one for more.
3. **When you get there, What you will notice, During the Liturgy: a plan of the church stays on the screen.** The words go by under it, and a numbered mark goes to the place they speak of. At the Gospel it walks the way the book is carried, out among the people and back through the middle doors. It is the one picture a stranger needs, and no page of words gives it: where am I, and where does this happen.
4. **After the Liturgy,** and **Which kind of church is it?,** whose twelve kinds and their customs are as they were.
5. **You are ready:** the check, the day, the reminder on Today, the checklist.

**The plan is our own drawing,** of no one parish: the porch, the people's part, the icon screen with its three doors, the altar. It is to the east, at the right, in every language. What his priest looks at with the words: whether the places are right.

**What left both pages, and why:** the seven tasks, of which two opened the wrong page; the question "Are you going?"; ten Church names that were explained once and never needed again. The old pages stay in the code behind the same switch, and in the store's builds.

**Three pages live on by lines of the guide:** Today's reminder, the first week, and "Come with me on Sunday" (N28). Their keys are named in `newcomer-words.json` (`elsewhere`), and the check fails if one goes.

**One line still tells of the old guide:** the first week's "… one card at a time" (`onboard.day1.firstLiturgy.body`). It is true of the store's app, so it changes when the new guide goes to everybody.

### N39, a beginner's level, the councils first

> "certain sections should use a clarity level. i.e people who don't know what Ecumenical councils should get a revised version of the Ecumenical councils section that has a footnote or beginner level system to understand what certain pre assumptions are talking about"

| The line | Done? |
|---|---|
| A revised version of the Ecumenical Councils for who does not know them | **Yes, in a test build.** The list says what a council is, and each of the seven is the plain question it answered. A council's page begins with the question, the answer and why it matters, before the long account |
| A footnote or beginner level system | **Both.** 140 hard words on the nineteen pages carry dots under them. A tap opens one or two plain sentences under the paragraph, and the text above never moves |
| A clarity level | **One switch, "In plain words",** under the name of every council. It is one choice for every section that will have it |
| Set how? | **By what a reader said in the first steps:** on for everyone, off for who said that they are Orthodox. From then on their own tap decides |
| Certain sections, more than one | **The councils alone so far.** Next the Creed line by line and the heresies, which use the same notes; then Orthodox History, Theology and the Bible's commentary. Which comes next is his to say |

**What stands there now**

1. **The list:** what a council is, in two sentences; the seven icons, each clear of words, with its question large under it and the council's own name quiet; the twelve local ones, each saying what it was about. An icon goes along into the head of its council's page.
2. **A council's page:** the switch under its name; the question, "Yes.", why it matters; then the account as it was, word for word, with its hard words marked. Under each Father's face stands who he was. "Called by", "Who stood for the faith" and "Who stood against it" stand for three names a stranger reads wrongly.
3. **The "i"** answers first what a council is, and whether all Christians accept the seven.

**What left the list, and why:** each picture's line of doctrine, cut off in the middle; two paragraphs at the foot, of which one is said at the top now and the other in the "i". For everybody else the old page stands until his priest has read the words.

**One thing a reader no longer sees there:** under eight local councils stood that our words await a priest's review. His rule is that a reader never sees it. It is gone in the test build, and goes for everyone with the plain words. The heresies' pages still say it (`study.heresies.oursAwaitingReview`), and a test asks for it: the Overseer's to decide.

## What needs Ven, one at a time

1. **The envelope for his priest,** by his own hand. It is with Ven since January 1, 20:02 UTC: January's nine fasts on one page, then these five papers in one file of twelve. **The risk of waiting:** parts 1 and 2 cannot be in 2.1 without his word, and Lent's days have to be right by March 15.
2. **Answered: No** (January 1, 19:31 UTC). One sentence on the page for the priest, "A computer helps us to write them", of our short explanations. It stays off, and the page is right as it stands. The switch is out of `parish-page.mjs`, so the sentence cannot come back by accident.
3. **Answered: Yes** (January 1, 19:31 UTC). The About page said that Purify is kept "by an independent steward, not a company". It says: "This work is kept by a company, Purify Orthodox LLC, and it is an Eastern Orthodox led project from top to bottom." Made: `about-company.patch`, below.
4. **Each page, in the test build:** Prayers and what is behind it, Start here, the guide, the councils.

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
| Start here and the guide, in a test build | `scripts/export-walk.mjs <build> --sections 96,97`: 99 questions right, at three widths, a phone on its side, a tablet, Arabic, and letters at 1.5. The plan keeps to the part that is read, all the way down, and each of its marks has its turn |
| The councils in plain words, in a test build | The same walk, `--sections 98,75`: 47 questions right on the seven and the twelve, at three widths, a phone on its side, a tablet, Arabic, and letters at 1.5. Each note opens under its own paragraph, whole on the screen; the switch is one for every council; a reader who is Orthodox has the account alone |
| All the new pages in the looks, on iOS 15, and with motion off | `system/checks/seen.mjs`, `cut.mjs`, `old.mjs`, `calm.mjs`: no word too faint in any look, none cut, iOS 15 draws them as a phone of today does, nothing moves with motion off |
| A slow phone, `scripts/slow-phone.mjs`, beside Android 123 | Start here and the councils open and scroll as they did in 123, though each shows more: 11 frames lost on opening where it was 9, and 13 where it was 15; at most one while scrolling |

**Not checked:** no priest has read the newcomer's words or the councils' notes, and neither is in another language yet: 99 lines wait in `lib/i18n/waiting/newcomer` for Admin's chat. The councils' sixty lines wait the same way in `lib/i18n/waiting/clarity`.

## Next

1. **The level in the next section,** once Ven has seen the councils: I propose the Creed line by line and the heresies, which need few new words.
2. **The prayers in Spanish, Portuguese and Italian, for 2.1:** his word of January 1, in the Overseer's message. After the one design. None goes live before one native reader has read it, and Ven looks for one reader for each language.
3. Lent's Sundays named by their saints, by January 31.
4. **The line under an event that is no feast, before April 12, 2027,** the first day on which a reader meets it (Suggestions' find of January 1; `study.commemoratedToday`, in `components/today/HistoryDayBand.tsx` and `components/history/OnThisDayHistory.tsx`). I propose the date alone for the three, for good: "On this day" stands over it already, and no language needs a new word. Until then the Overseer's word is the same, and Suggestions' new Today does it. How: the event says for itself whether the Church keeps its day; the Julian date says only when it falls (`lib/history/events.ts`, `calendar.basis`). "Commemorated today" stays for May 11, the City's dedication, and September 24, the mission to Alaska, once each is found in a Church's own calendar.
5. N15, the chants, and N49, the music player, went to "Theology: Chants, the player, Orthodox History" on January 2, with N16 and N17.
