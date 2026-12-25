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
| The book's own headings; a prayer's first words where it has none, or only "Another Prayer" | A name of ours would be a claim. "The Trisagion", "The Lord's Prayer" and "Troparion and Kontakion" are the app's own names for what they are |
| St. Basil's hymns stand after St. John's, under the book's own line, "But if the Liturgy of St. Basil the Great hath been used" | The book prints both. The reader says the one that was served |
| No tone is named | The book gives St. John's hymn Tone V, the Orthodox Church in America Tone 8. A page says only what is sure |
| "For thine is the kingdom" is kept, and a line above it says the priest says it | The book gives those words to the priest (on pages 559 and 568, and wherever it says who speaks, the bishop twice). Prayer books for the laity differ: some print the words, some leave them out |
| `/prayers/departed`: the Trisagion for the departed, in the book's order | It is what he said yes to, and those two pages print it whole |
| The litany, the exclamations and the blessing are left out | They are the deacon's and the priest's |
| The names a reader keeps for their departed stand where the book prints "NN." | The app does it already with this same prayer, in the morning and evening prayers. A reader who keeps no names sees "NN.", and a line that says what it means |
| The icon over it is the Anastasis | Christ raising Adam and Eve from their tombs. Over the prayers after Communion stands Christ, as over those before it |

**No sign of the Cross is marked:** the app draws one only where a rubric says so, and the book has none here. **No recording:** no prayer in the app has one yet.

**Languages:** each prayer's name and its line in the catalogs, in all 21. The words of the prayers are the book's English, as with every prayer here.

**Modern English:** drafted for both by the method he approved on 2026-12-12 (`docs/editorial/modern-english/README.md`), since 2.1's note says "In every prayer". A draft until he says yes in Theology's chat: his yes of that day covered the prayers there were then. The printed words stay everyone's until a reader picks Modern.

## To a priest

`docs/editorial-standards.md`, "Clergy / theological review", item 42.

## Left for another day

The rest of the Requiem Service: the hymns of pages 565 and 566, and "With the Saints give rest" (567).
