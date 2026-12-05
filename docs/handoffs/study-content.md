# More in the four study sections: Doctrine, Foundations, Heresies, Apologetics (2.0)

**Who:** one chat for this one job, at his word of 2026-12-05 ("you can send this one into a new chat to be worked on"). The arbiter is the chat that started you (session `session_01VuYTwc1qekL8Gg5GoJmqaf`); you report to it, not to him.

**His word, whole:** "add a bunch more doctrine, foundations, heresies, and apologetics. I want you to ensure their own systems is set up, right? And that they are Eastern Orthodox, the things you add. And just add a lot more content to these sections. Minimum 10 each for each section."

**Read first, in part:** `CLAUDE.md`; `docs/plans/v2.0/asks-2026-12-05.md`, part A; `docs/editorial-standards.md`: the rules table at the top, and queue items 5, 8, 18 and 19; `data/topics/_schema.md`. Then each section's own loader, page and tests as you reach it. Nothing else.

## The four sections today

| Section | Page | Entries | Held in |
| --- | --- | --- | --- |
| Doctrine | `/theology/doctrine` | 14 | `data/theology/*.json`, read by `lib/theology/load.ts` |
| Foundations | `/topics` | 5 | `data/topics/*.json`, read by `lib/topics/topics.ts` |
| Heresies | `/heresies` | 18 | written into `lib/heresies/heresies.ts` (7) and `lib/heresies/conciliar.ts` (11) |
| Apologetics | `/apologetics` | 3 | `data/apologetics/*.json`, listed by hand in `lib/apologetics/topics.ts` |

## The job, and its edge

1. **Each section on its own system first.** The outcome: adding an entry is adding one file in that section's folder, and nothing else is edited by hand. Heresies move to `data/heresies/*.json` with a loader (their types and every page and test as they are); Apologetics loses its hand-kept list; Foundations and Doctrine already are. Each section has a test of its entries' shape, and each entry reaches search (`lib/search/buildCorpus.ts`), the counts on Discover, the sitemap, and the apps' export (`generateStaticParams`). Keep what the pages show today exactly as it is: this step changes where the words live, not what a reader sees.
2. **At least ten new entries in each section,** in this order: Heresies, Doctrine, Foundations, Apologetics. One commit per section at least.
3. **Eastern Orthodox, and nothing else.** Each entry says what the Orthodox Church teaches, in the Fathers' and the councils' own words. Leave out every question on which the Orthodox Churches are divided among themselves today (the toll houses, the calendar, ecumenism, the Church in Ukraine, the name-worshippers), and every living author. Another confession is named fairly, by its own documents, and never mocked.
4. **Touch only** the four sections' data, loaders, pages and tests; `lib/search/` as far as their entries need; this job's record, `docs/plans/v2.0/study-content.md` (start it); and one new item in the editorial queue (below). No other feature, no pictures fetched from the web (reuse a picture the app already holds and has recorded, or none where the section shows none), no new interface words unless a page cannot do without them (then in every language the app has, as the other keys are).

## The words

- **Our framing** (each essay's prose, each definition, each heresy's short line and response) is written as canonically as possible, every claim resting on a named public-domain source, nothing from memory, nothing invented. It never speaks as a Father.
- **Every quotation is verbatim** from a public-domain edition, cited per quotation: Scripture as the app's Bibles print it (Brenton's Septuagint for the Old Testament where the section quotes it so), the Fathers from the app's own library where it holds them (`data/saints/**`, so the quotation opens where it stands, as the existing entries do), the councils from the app's own council documents (Percival, NPNF II 14), and otherwise a named public-domain edition (NPNF, ANF, Hapgood's Service Book). `node scripts/audit-florilegium.mjs data/<folder>` passes on every new quotation (90% of its words in order and an 8-word verbatim anchor; read item 5 for why). Fetch the raw page and grep it before calling a citation wrong (item 6's method note).
- **Marked for a priest.** Every new entry carries `review: { status: "awaiting-clergy-review", drafted: "<date>" }` (or the section's existing mark, as the heresies carry `HERESY_REVIEW`), and you add one item to the editorial queue in `docs/editorial-standards.md`, under item 8's standing note, naming what is ours in each section. No reader sees the mark.
- **No em dashes** anywhere a reader sees. The voice is "Edgar, the Purify Team": plain, reverent, short sentences.

## Candidates (choose by what the sources hold; the record lists your ten per section before you write them)

- **Heresies a council names,** not yet among the eighteen: the Messalians (Ephesus, 431), the Valentinians and the Marcionites and the Manichaeans (Trullo, canon 95), Monoenergism (the Sixth Council), the Three Chapters (the Fifth Council), the Paulicians and the Bogomils (the Synodikon of Orthodoxy), Tritheism, Aphthartodocetism, the Donatists (Carthage, received through Trullo, canon 2), the errors of John Italos (1082) and of Soterichos Panteugenos (1156). Each with the council's own words, as the eleven of item 18 have them.
- **Doctrine:** Holy Tradition; the Church; the Holy Mysteries; Baptism and Chrismation; repentance and confession; the priesthood; the holy icons (the Seventh Council); the saints and their relics; prayer for the departed; the Cross and the Resurrection; the Last Judgment and the life of the age to come; fasting.
- **Foundations** (short: a definition, the tradition, citations, as the five are): the Holy Spirit, grace, faith, repentance, prayer, the Jesus Prayer, the Church, Holy Tradition, Scripture, the saints, icons, fasting, the Cross, the Resurrection, angels, death and the life to come, creation.
- **Apologetics** (the questions an enquirer or an objector brings): suffering and evil; miracles; the Resurrection as history; the Gospels' reliability; the canon of Scripture; why the Church and not "me and my Bible"; icons and idolatry; praying to the saints; infant baptism; the Eucharist as the Body and Blood; faith alone; the Theotokos ever-virgin and "the brothers of the Lord". St John of Damascus' Disputation between a Saracen and a Christian is in the library for a question on Islam, if one is chosen.

## The branch

`ccr-07896cf2-bo0afd`. Start with `git fetch origin ccr-07896cf2-bo0afd && git checkout -B ccr-07896cf2-bo0afd origin/ccr-07896cf2-bo0afd`. The arbiter commits on the same branch: before every push, `git fetch origin ccr-07896cf2-bo0afd && git merge --no-edit FETCH_HEAD`. If the merge conflicts in a file you did not touch, stop and report. Never force, never `--no-verify`, never `PURIFY_SKIP_GUARD`, **never push to main** (main is the website and moves only at his word, through the arbiter). Commit and push after each section, and more often in a long one. A commit says what it adds, ends with the trailer lines your session gives you, and names no model.

## Done, for each section

`npm run typecheck` (exit 0), `npm run test:unit` green, `npm run lint`, the florilegium audit passing on the new quotations, and every new page opening in `npm run dev` (curl each for 200 and its title). Once, at the very end, `npm run build:android` (the public anon key is read from purifyapp.net's own scripts into that one command's environment, as CLAUDE.md says: checked to be the anon role, never printed, saved or committed), and each new page is in `out/`. Never commit while that build has the web-only trees set aside (`git status` shows `app/api` deleted).

## Cap

This job and nothing else, within 4 million tokens in all. Be token efficient: read files in part, nothing twice, no exploratory builds. If you near the cap, finish the section in hand, push, and report.

## The record and the report

- `docs/plans/v2.0/study-content.md`: each section's system change, its new entries with their sources, what you left out and why, and the day. Plain words, no em dashes.
- **At the end, or if something blocks you:** one message to the arbiter with `send_message` (session `session_01VuYTwc1qekL8Gg5GoJmqaf`): what each section gained, the checks with their results, the last commit, and anything that needs his word. One message, not a running commentary.
