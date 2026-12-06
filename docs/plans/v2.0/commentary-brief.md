# The Fathers' notes told briefly (2.0)

His words, 2026-11-29: "so i noticed that the commentarys are overly long and its kinda impractice for a user to just read it 'alonggside' the bible. usually they want a very quick and summarized interpretation that is based alongside the actual patristic of the father. so i guess make a system that easily explains what the church father meant in clear english and then its full reading with the exact quotes and not the church fathers whole entire book. (lets work on a design with 1 church father commentary and if we like the design we can apply it to all hte other church father commentarys in a new opus 5.5 max chat". His pick of the ways put to him, the same day: **"Your priest reads each"**.

Design only, for his yes. Nothing reaches a reader until his yes on the design and a priest's on each summary.

## What is wrong today, measured

- Genesis 1:1 opens St Basil's whole first homily on the Hexaemeron: 27,556 characters, "28 min" on the card. Its first lines are his preface ("It is right that any one beginning to narrate the formation of the world..."), not what he says of the verse. Picture: `commentary-brief-before.jpg`.
- 1,262 of the 11,997 notes run past 6,000 characters (17.0 million in all); John has 269 of them, Job 236, Matthew 166, Luke 131.
- The notes already have a place for a short summary (`digest`, shown above the Father's words in small grey type), and none has one.

## The design, and why

Picture: `commentary-brief.jpg` (a phone at 390: the sheet at half, then opened, then Continue reading; the computer's rail at 1280). Drawn by the app's own cards (`components/bible/MobileCommentarySheet.tsx`, `components/bible/StudyRail.tsx`) with one new part, `components/bible/NoteBrief.tsx`. The summary in the picture is plain sample words; his two passages are his, cut from the note word for word. `checkMock` passes on both, on the five palettes.

| Choice | Why | What it does for the reader |
| --- | --- | --- |
| Our summary first, two or three plain sentences, at reading size | His "very quick and summarized interpretation" | The point in ten seconds, beside the verse |
| "A quick summary of his words" (his wording of 2026-12-06; until then "A quick summary of his words") under it | The line every summary of ours already carries (`cite.summary`); the editorial standards forbid our words passing as his | Nobody takes our words for St Basil's |
| "In his own words": two or three of his lines that say it, in his serif | His "full reading with the exact quotes"; each a whole cut from the note, held word for word by a test | The teaching proven from the Father himself, not from us |
| Continue reading, with the whole homily's length beside it | His "not the church fathers whole entire book": the whole stays, one tap away | Nothing is lost; the 28 minutes are chosen, never imposed |
| Sans for our words, serif for his; no line or box beside either | The house's type (build 89 note 1: no side stripes) | The two voices are told apart by type alone |
| Nothing new to translate | Every line is in the catalogs already (`cite.summary`, `saints.inHisOwnWords`, `bible.continueReading`, `bible.minRead`) | All 21 languages on the day |

A note without a summary and passages shows as it does today.

## What the data needs

On a note (`lib/bible/load.ts`): `digest`, our summary, and `passages`, his lines, each a whole cut from the note's own words. Tests to add with the build: each passage stands word for word in its note; a note with passages has a summary; a summary runs to no more than 450 characters and has no em dash; the summary and the passages ride whole into the apps' files (`lib/bible/chapterExtras.ts` keeps them).

## The rollout, after his yes on this page

1. **The chat** (a new Opus 5.5 at max, his word): for each note, the summary, and the passages chosen by their first and last words, which a script cuts from the note so they cannot be altered. The 1,262 long notes first, the Gospels leading (566). About 6 to 10 hours, roughly $25 to $45 of usage for the long notes; the 3,036 notes of 1,500 to 6,000 characters after, if he wants them, about $15 to $25 more.
2. **The priest** reads each summary and its passages in admin's editorial queue, and nothing is shown before that (`docs/editorial-standards.md`: AI-drafted doctrinal framing goes to the clergy queue). At about a minute each, the long notes are some 20 hours of reading; in batches by book, the Gospels first.
3. Each batch goes to the website once the priest has read it, and to the apps with their next batch.

## Risks, named

- **The priest's time** is the true limit: 1,262 summaries are weeks of evenings. Batches by book let readers have the Gospels first.
- **Choosing the passages frames the teaching** as much as the summary does; the priest reads both.
- **English only,** as the Fathers' words are; a translated summary would need the priest again in every language.
- **The passages stand twice** when Continue reading is open (once above, once in place in the whole); the reader asked for the whole.

## His word, 2026-12-02, and what is built (2026-12-03)

**"Ship it marked"** (his yes on the Priorities page: "it ships marked 'waiting for a priest's review'"). Marked as his standing note of 2026-11-06 marks (`docs/editorial-standards.md`, items 27 and 34): in our files and Admin's clergy review list, never on a reader's screen. A reader sees our summary with its line ("A quick summary of his words"), then his words in his own type, as drawn.

- **The mark:** each note told briefly carries `review: { status: "awaiting-clergy-review", drafted }` on the note itself; when a priest has read the summary and the lines chosen for it, `{ status: "reviewed", on }`. Every page and every app file takes its notes through `loadCommentary`, which drops the mark (`withoutReview`, `lib/bible/load.ts`), so it never leaves the data file.
- **Admin, Content, review:** each waiting note by its verse, its Father and its work, with its edition (`noteItems`, `lib/admin/reviewQueue.ts`).
- **The tool:** `node scripts/commentary-brief.mjs list | show | apply`. `list` names the notes by length, book by book (`--books matthew,mark,luke,john --min 6000 --todo`); `show` prints a verse's notes whole, numbered; `apply` takes drafts (our summary, and his lines by their first and last words), cuts each line from his own words, refuses one that is not his word for word, begins or ends inside a sentence, or shares words with another, checks the summary (450 characters at most, no dash, no quotation marks, never "Purify"), and writes nothing until every draft has passed and `--write` is given; then each note is marked for a priest from that day. A trial run prints the lines as cut.
- **Measured again, 2026-12-03:** 16,287 notes, 1,326 of them past 6,000 characters (more Fathers came in since the count above); the Gospels hold 593 of those. 32 notes are summaries of ours already and are never cut from.
- **Tests:** `lib/bible/__tests__/noteBrief.test.ts` (every note with a summary is marked; the mark stays in our files; the cards never read it), `lib/bible/__tests__/commentaryBriefTool.test.ts` (the cutting, the summary's rules, a trial run writes nothing), `lib/admin/__tests__/reviewQueue.test.ts` (the list).

**Not yet written: the summaries themselves.** No note is told briefly yet, so readers meet the notes as before. The writing is the one job left: a chat for that job alone, at his yes, the Gospels' 593 long notes first, then the rest of the 1,326.

**His answer, 2026-12-03: "Yes, all 1,326 in one go".** A second chat (Opus 5.5 at max, his word of 2026-11-29) for that one job: the 1,326 long notes, the Gospels' 593 first, without a stop between, each told with the tool and marked for a priest. It works on the branch and touches only the notes' files and its own record; the website and the apps take the summaries with their next push and batch, each at his word.
