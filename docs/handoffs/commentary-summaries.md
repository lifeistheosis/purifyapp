# The Fathers' notes told briefly: the summaries (2.0, C15)

**Who:** one chat for this one job, Opus 5.5 at max, at his word of 2026-12-03 ("Yes, all 1,326 in one go"). The arbiter is the chat that started you (session `session_01VuYTwc1qekL8Gg5GoJmqaf`); you report to it, not to him.

**Read first:** `CLAUDE.md`, `docs/plans/v2.0/commentary-brief.md` (the design, his words, what is built), `docs/editorial-standards.md` items 27, 28 and 34, and the header of `scripts/commentary-brief.mjs`. Nothing else is needed.

## The job, and its edge

- For each of the **1,326 notes of 6,000 characters or more** that are a Father's own words, write our summary and choose his lines for it, with `scripts/commentary-brief.mjs`. **The Gospels first** (Matthew, Mark, Luke, John: 593 notes), then every other book in the Bible's order. No stop between; at the end, report.
- **Touch only** `data/bible/commentary/**` and this job's record, `docs/plans/v2.0/commentary-summaries.md` (start it). No code, no tests, no other document, no pictures, no builds, no exports.
- **The branch:** `ccr-07896cf2-bo0afd`. Start with `git fetch origin ccr-07896cf2-bo0afd && git checkout -B ccr-07896cf2-bo0afd origin/ccr-07896cf2-bo0afd`. The arbiter commits on the same branch: before every push, `git fetch origin ccr-07896cf2-bo0afd && git merge --no-edit FETCH_HEAD`. Never force, never `--no-verify`, **never push to main** (the website moves only at his word, through the arbiter).
- **Commit and push often:** after each book, or every 25 notes, whichever comes first, so nothing is lost if the machine is taken back. A commit names the book and the count, ends with the trailer lines your session gives you, and names no model.

## For each note

1. **What is next:** `node scripts/commentary-brief.mjs list --books matthew,mark,luke,john --todo`, then `list --todo` for the rest. Each line is `book chapter:verse [n] Father, work (length)`.
2. **Read it whole:** `node scripts/commentary-brief.mjs show <book> <chapter> <verse> <n>` (pipe through `sed -n` to read a long one in parts). Read all of it before writing a word.
3. **The draft,** in a file in your scratchpad, never committed: `[{ "book", "chapter", "verse", "n", "author", "digest", "passages": [{ "from", "to" }] }]`.
   - **`digest`, our summary:** what this Father teaches about this verse, in two or three short plain sentences, 450 characters at most. Third person ("St John Chrysostom reads the verse as ..."); St with no full stop. Say only what the note says: never add a teaching, a verse of Scripture or a conclusion the note does not hold, and nothing from memory. Where a homily ranges past the verse (a moral exhortation at its end, as many do), summarize what he says of the verse, not the whole homily. Write as the Church reads him: no modern scholar's opinion, no judgment of the Father, and no comparison with other Fathers. No quotation marks (his words are the passages'), no em or en dash, never "Purify", never "we".
   - **`passages`, his lines:** one to three that say what the summary says, in the order the note has them. Each is whole sentences (or a whole clause after a semicolon or colon), 41 to 900 characters, given by its first words (`from`: enough of them to stand only once in the note) and its last (`to`: ending with the sentence's own stop). The tool cuts them from his words and refuses anything that is not his word for word.
4. **Try, read, write:** `node scripts/commentary-brief.mjs apply <drafts.json>` prints each line as cut: read them against the summary. Then the same with `--write`. Many notes in one file of drafts is fine: nothing is written unless every draft passes.
5. Each note written is marked for a priest (`review: { status: "awaiting-clergy-review", drafted }`). No reader ever sees the mark; a priest will read every summary and its lines later.

## When a note will not take a summary

Skip it, never force one, and list it in the record with its reason, when its words are not about the verse it is filed under, when it is a fragment with no teaching in it, or when no whole lines of his say what it teaches. A note that is a summary of ours already (`summary: true`) is never cut from; `list` leaves those out.

## Before each push

`npx vitest run lib/bible/__tests__/noteBrief.test.ts lib/bible/__tests__/commentaryBriefTool.test.ts` green: every passage his word for word, every summary marked. The push guard runs its own checks on the push.

## The record and the report

- `docs/plans/v2.0/commentary-summaries.md`: for each book, how many notes were told, the ones skipped with their reasons, and the day. Plain words, no em dashes.
- **At the end, or if something blocks you:** one message to the arbiter with `send_message` (session `session_01VuYTwc1qekL8Gg5GoJmqaf`): how many told, how many skipped and why, the last commit, and anything that needs his word. One message, not a running commentary.
