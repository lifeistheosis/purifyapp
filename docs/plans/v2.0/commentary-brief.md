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
| "Our summary, not the Father's own words" under it | The line every summary of ours already carries (`cite.summary`); the editorial standards forbid our words passing as his | Nobody takes our words for St Basil's |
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
