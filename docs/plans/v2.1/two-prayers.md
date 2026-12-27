# 2.1's two prayers: after Communion, and for the departed

**For:** the minimum of every update, two prayers the last store build did not have, on the branch by December 28. He said yes to both on 2026-12-18 (`suggestions/round-1.md`, 6), and the overseer gave them to Theology at his yes of 2026-12-25.

**Size:** small each. **Hard:** easy. **Risk:** low: every word is a printed book's. What needs a priest's eye is named below.

## The source

Isabel Florence Hapgood, *Service Book of the Holy Orthodox-Catholic Apostolic (Greco-Russian) Church*, Houghton Mifflin, Boston, 1906. Public domain. The book "Prayers before Communion" came from, and the same scan (Cornell University Library, `cu31924029363128`; a leaf's number is the printed page and 39).

| Prayer | Printed pages |
|---|---|
| Prayers after Communion | 123 to 126, the Post-Communion Prayers, at the end of the Divine Liturgy |
| Prayers for the departed | 568 and 569, the end of the General Panikhida or Requiem Service, and the two places it sends the reader to: 559 (the opening prayers) and 565 ("O God of spirits, and of all flesh") |

Every page was read as a picture beside the scan's own text, since the scan misreads letters and commas. The words are taken by `scripts/ingest-hapgood-two-prayers.mjs`, never typed. Its record, with each misreading put right and each line left out: `docs/editorial/ingest-review/hapgood-two-prayers.md`. `lib/prayers/__tests__/twoPrayers.test.ts` holds every line to the scan.

## The choices, each with its reason

| The choice | Why |
|---|---|
| The place kept for it, `/prayers/thanksgiving`, named "Prayers after Communion" | It answers "Prayers before Communion" beside it, and a reader looks for it by that name |
| All of the printed prayers, in the book's order | Nothing is picked by us, so nothing is missing |
| The book's own headings; a prayer's first words where it has none, or only "Another Prayer" (for "Memory eternal", its last) | A name of ours would be a claim. "The Trisagion", "The Lord's Prayer" and "Troparion and Kontakion" are the app's own names for what they are |
| St. Basil's hymns stand after St. John's, under the book's own line, "But if the Liturgy of St. Basil the Great hath been used" | The book prints both. The reader says the one that was served |
| No tone is named | The book gives St. John's hymn Tone V, the Orthodox Church in America Tone 8. A page says only what is sure |
| "For thine is the kingdom" is kept, and a line above it says the priest says it | The book gives those words to the priest: on pages 559 and 568, and wherever it names who says them after the Lord's Prayer, but once, a bishop's (page 325). Prayer books for the laity differ: some print the words, some leave them out |
| `/prayers/departed`: the Trisagion for the departed, in the book's order | It is what he said yes to. Those two pages give its order, and send the reader to 559 and 565 for the words they shorten |
| "O God of spirits" goes on to its closing words and the Amen ("For thou art the Resurrection, and the Life ...") | The book prints them after it wherever the prayer stands whole. The Orthodox Church in America gives its faithful the same prayer with them (oca.org/orthodoxy/prayers/for-the-departed). An older guide to reading without a priest leaves out every prayer that is the priest's, so it is one for a priest to settle (item 42) |
| The litany, the short calls of the deacon and the priest, and the blessing are left out, with the "Bless." that asks for it | They need a deacon and a priest. Of what those two say, three things stay: "For thine is the kingdom", "O God of spirits" and "Give rest eternal" |
| The day's own hymn, which page 126 calls for before the last "Lord, have mercy", is not there | The app has no hymn for each day |
| The names a reader keeps for their departed stand where the book prints "NN." | The app does it already with this same prayer, in the morning and evening prayers. A reader who keeps no names sees "NN.", and a line that says what it means |
| The icon over it is the Anastasis | Christ raising Adam and Eve from their tombs. Over the prayers after Communion stands Christ, as over those before it |

**No sign of the Cross is marked:** the app draws one only where a rubric says so, and the book has none here. **No recording:** no prayer in the app has one yet.

**Languages:** each prayer's name and its line in the catalogs, in all 21. The words of the prayers are the book's English, as with every prayer here.

**Modern English:** drafted for both by the method he approved on 2026-12-12 (`docs/editorial/modern-english/README.md`), since 2.1's note says "In every prayer". **His yes is in:** "Yes to both prayers", typed in the Overseer's chat on December 27, 2026, 12:20 UTC, to "Are the two new prayers good for 2.1 as they stand, modern English included?", with the picture of both before him and the risk said: "O God of spirits" is a priest's prayer. It covers the same words over a reader's own departed and living, below. They stay on the priest's list. The printed words stay everyone's until a reader picks Modern.

## The same words over a reader's own (2026-12-26)

"O God of spirits" already stood in the morning and evening prayers, over the departed a reader keeps, and on the page of a prayer campaign for the reposed: from page 91, in the old words whatever a reader had picked. So did our own line over the living, "Thy servants". Both follow the setting now, and one line of his ask says so.

| The choice | Why |
|---|---|
| Page 91's printing stays, with its own capital and marks | It is what those readers have prayed since 1.7.1. The two printings differ in a capital and two marks, no word |
| Its modern lines are made by the changes of the prayers for the departed | One prayer, one modern form, and no change of its own |
| "Your servants" in English alone | The line is ours, and the setting is for the English of the prayers. The other 20 languages keep their line |
| The psalm on a campaign's page, and the sheet that opens a prayer of Your rule, follow too | Both showed the old words of prayers he has approved in modern English |
| A psalm read from the Bible keeps the Bible's words (24, 102, 120 and 142) | As it does inside the prayers. Psalms 24 and 142 stand in the Hours too, and there they have a modern form |

**The second reader** had not written them. They typed page 91 from its picture before opening the file: `DEPARTED_PRAYER` is the page's to the mark. They made the modern lines again with a script of their own: the same four. No word was changed that the rules keep, and nothing old is left. Two words are more than a form, "O you, the same Lord" and "you alone" for "thou only": both were flagged for a priest with the prayers for the departed (`docs/editorial/modern-english/review.md`). Three faults around the words, mended with them, each with a test:

- **Under Sources,** the Creed and St. Ephrem's prayer named their printing alone while their words were ours. A wording whose words changed has our line before its printing now.
- **Our own lines** called modern words "verbatim", "her words" or the translator's own: the line over fifteen psalms and over St. Ephrem's prayer, and About on six pages, two of them these two prayers. With Modern picked they say "in modern English", or no longer claim it (the Creed's About), by `credits` in `docs/editorial/modern-english/changes.json`. The rule's own line under Sources on St. Ephrem's page, "two verbatim translations", is now the Creed's sentence: each wording cites its own source.
- **A campaign's psalm** inside a German reader's prayers stayed in the old words with Modern picked. Only testers can open campaigns yet.

The first is on the website since December 12, and so is the second, the two new pages apart.

**Checked in the builds:**

- **The code:** thirteen checks of a new test, twelve of which fail on the code before, and two more for the credits, which fail there too; typecheck, lint and the whole unit suite.
- **The app export,** by touch: the morning and evening prayers and Your rule at 360, 390, 800, 1032 and 1280 wide, printed and modern, with a reader's living and departed and two campaigns carried. Every line and its source is right, and nothing runs off the screen. In Arabic, Greek, Russian and German our line keeps its own language. A campaign's page with every kind of psalm; each prayer's sheet in Your rule, moved, taken out and put back; the choice itself tapped in Settings, there and back. And what our own lines say of the words, printed and modern: the line over each prayer and About on eleven pages, and Sources on the Creed's and St. Ephrem's.
- **The website's build,** opened as a phone and as a computer, both Englishes: morning and evening, with Sources and About on the Creed's page, St. Ephrem's and the prayers for the departed.
- **The layout check** on the three screens at 390, 800 and 1032, in English and Arabic, on every palette and look, and on Sources at 390 and 1032.

Not checked: a real phone. Found and left, older than this:

- A campaign's prayer inside the prayers names its printing only where the line over it does (Psalms 26 and 90), since Sources lists the rule's own prayers alone; and an English psalm in a German reader's prayers is marked as German. Both belong to the build of Pray Together.
- A German reader who opens the English wording of the Creed reads it as printed, with Modern picked too.

## Checked by a second reader (2026-12-25)

**The words,** read from the pictures of the pages by one who had not copied them, before opening the app's files: no word, letter, capital or mark is different, in either prayer. After it the closing words of "O God of spirits" came in and "Bless." went out, and the same reader read those too: right, to the mark. What stands otherwise than on the page is by choice: "O all-holy Trinity" opens a paragraph of its own in the prayers for the departed, as page 125 has it in the others; an "Amen." the choir answers runs on from the priest's words; and of the line over St. Basil's hymns the app shows the first half, ended with a colon, since no tone is named.

**The modern English and the 21 languages,** by another. Five phrases changed: "O you, the same Lord, give rest", so that it asks and does not state; "accept their prayers"; "dread" for "terrible", twice; "that does not put to shame"; "From heaven you have received ... you teach". The same reader read them again when they were in: right. The Bulgarian, Nepali and Portuguese lines were put right. And one slip of the first prayer before Communion, in the modern English alone: "you who love mankind has said" is "have said".

## Checked in the builds (2026-12-26)

- **The code:** typecheck, lint and the whole unit suite (18,592 tests). `node scripts/herald.mjs` counts both.
- **The app export,** made the way the gate makes it and opened as the app, by touch: every word on the screen is the file's, at 360, 390, 800, 1032 and 1280 wide, printed and modern, with a reader's names and without; nothing runs off the screen. Both prayed to the end; Save, Sources and About work. Both are found by the search in English, Greek, Russian, Arabic and Spanish.
- **The layout check** (`scripts/mock-check.mjs`) on both pages at 390, 800 and 1032, in English and Arabic, on every palette and look. The house's own walk of the prayer book (`scripts/export-walk.mjs`, section 48): all 85 lines.
- **The website's build** passes on the branch's commit.

Not checked: a real phone.

## Shown to him (2026-12-26)

`two-prayers.jpg`, on his page: both pages as they open, then "O God of spirits" as printed and in modern English, each changed word lit. The light is the picture's alone; the app has none. George, Anna and Michael are made-up names.

## To a priest

`docs/editorial-standards.md`, "Clergy / theological review", item 42.

## Left for another day

The rest of the Requiem Service: the hymns of pages 565 and 566, and "With the Saints give rest" (567).
