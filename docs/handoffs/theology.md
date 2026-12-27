# Hand-over: Theology, 2026-12-26

Two chats of Theology wait on him: the two prayers and the two chants (session_01VuYTwcQLFEwmvtHx5A9iKU), and the fasts of January (session_01VuYTwaTALkDZfRoD8cYXi7). Everything that could be made without his word is made, checked and on the branch. Notes 44 and 22 are drawn, and the study on the Papacy is written again.

## Done, on the branch

| What | Where | Commits |
|---|---|---|
| Nine short questions on the fasts for his priest: a private page of his, and one sheet to print, sent in the chat. Every Church's own words, with links | `docs/plans/v2.1/theophany-fast/` (`priest-page.mjs`, `sources.json`) | 4d82cbe93, c7f86ff25 |
| The mend for January 5 and 6, and for December 20 to 24 at a weekend: two patches, tested, held | the same folder, `README.md` | 4d82cbe93, 73b9683f2 |
| The last days of the Nativity Fast lose their dates, which told an Old Calendar reader another month's | `lib/calendar/orthodox.ts`, 21 languages | 44309cc99 |
| Note 44, a page for each day of the year: drawn, with its patch, pictures and reasons | `docs/plans/v2.1/day-pages/` | 73b9683f2 |
| Note 22, the first side by side page, the Pope: drawn, with its patch, pictures, reasons, and one sheet of five questions for a priest | `docs/plans/v2.1/side-by-side/` | `92c56dd8` to `bd341c8d7`, and the one after it in that folder |
| The study on the Papacy, written again from its sources: a patch, what each line stands on, and five questions for a priest, as a page of his and two sheets to print | `docs/plans/theology/papacy/` | `2e26ba89` and after, in that folder |
| The two prayers for 2.1, and the same modern words over a reader's own departed and living | `docs/plans/v2.1/two-prayers.md` | 844118f4, 3f7acbb8, fd5ac8b9 |
| Note 30: David, Joseph and James on the Sunday after the Nativity | `docs/plans/his-notes/30-sunday-after-nativity.md` | d9d713e0 |

## Open, and whose

- **The fasts: his priest's answers on Sunday, December 27, and his own yes, typed in the fasts' chat, by December 28** (`asks/priest-fasts`). How they land: the folder's `README.md`, "How it lands". The apps need them in the build of December 29, the website before January 2 (question 3) and before Sunday, January 3 (the other two), when the Sunday letter prints both days. The other six questions change nothing until his priest speaks.
- **Note 44: his yes, on his page, 04:43 UTC on December 26.** Built after December 29, once the priest has answered.
- **Note 22, the Pope: a priest's word on the sheet, then his own yes, both in the Overseer's chat, which then starts the build** (`asks/side-by-side`; the questions as a page of his: https://claude.ai/artifact/WmdVeEzF7FmA77bJSbEJ7W). The words wait for both, however long it takes. What follows from each of the priest's answers: the folder's `README.md`, "If the priest says otherwise".
- **The study on the Papacy: a priest's word on the sheet, then his own yes, both in the Overseer's chat, by December 28** (`asks/papacy-study`; the questions as a page of his: https://claude.ai/artifact/MLS7LaMEeiArCD3kQYijss). Then it lands before 2.1's final build and goes up with the website: the folder's `README.md`, "How it lands". Without them it waits, and nothing breaks.
- **The two prayers: his yes, typed in Theology's first chat, by December 28** (`asks/two-prayers`). A no to the modern English goes to the Overseer at once: 2.1's line "In every prayer" must change before the final build. What comes out then: `docs/editorial/modern-english/README.md`, the bullets of December 25 and 26.
- **The two chants: an owner's yes for each, by December 28** (`asks/chants`). He chose recordings on December 26, and the letters asking permission stand on the same private page, for him to send himself; its store says what he chose (`answers`) and what he sent (`sent`). When an owner agrees: the recording, then the chant, by `docs/plans/v2.1/chants-pre-lent/README.md` (what the letters promise is there) and `docs/chants/ADDING-A-CHANT.md`. Without an answer 2.1 goes without them, at his word.
- **Note 30 on the website:** the Overseer's push, at his "put it live" (`docs/plans/his-notes/30-for-main.patch`).
- **His:** the letter to Souroti, and a priest to accept in the admin. The reader who asked for the prayers after Communion is told by him, once 2.1 is out.
- **A priest's,** once the clergy check opens (`docs/plans/v2.0/clergy-check.md`): the canon of Scripture, two history stories, the archangels' names, the two prayers with their modern English (`docs/editorial-standards.md`, items 37 and 42).
- **A native reader's:** Arabic has two words for a strict fast (`calendar.fast.strict` says `صارم`, the calendar's other four lines `قاطع`). They mean the same. The Urdu line of the Twelve Days named the Transfiguration for Theophany and is mended on the branch; the live website has it wrong until its next push.
- **For Saint Additions:** 52 days of the year have no saint of ours, and each saint added there gives a day its page (the list: `docs/plans/v2.1/day-pages/README.md`). In St. John Chrysostom on Matthew (`data/saints/john-chrysostom/homilies-on-matthew.json`), Homilies 53, 54, 58 and 79 have no place of their own: their words stand inside the homily before. **For the shop:** `data/shop/seed-products.json` still names a mosaic of the Arian Baptistery at Ravenna as its Theophany icon; it is not sold today.
- **Small, and left:** St. Irenaeus's picture shows only his brow on a study's card, in every study that quotes him (he has no cover in `lib/today/saintFaces.ts`, and his icon is a bust, placed as a standing figure); our dictionary calls an Ecumenical Council a gathering "of bishops from the whole Church" (`data/dictionary/terms.json`), and in 381 only the East gathered: "a gathering of bishops" is enough, since the sentence goes on to say that the whole Church received it; a campaign's prayer in a German reader's prayers (`components/campaigns/CampaignPrayerSteps.tsx`, for the build of Pray Together); a German reader who opens the English Creed reads the old forms with Modern picked too.

## Next, in this order

1. **Note 22's build,** after the priest's word and his yes: "For the build" in its page. Before it goes live, the mended study on the Papacy lands (`docs/plans/theology/papacy/`), and then the page may lead to it. Then the next pages from the same pattern, one by one: icons, the Bible and Tradition, the Creed.
2. **Note 44's build,** at his yes: "For the build" in its page. It needs icons, with their rights, for eight great feasts.
3. **The other old studies, each read again as the Papacy was,** at his word: "The Annihilation of the Filioque" first, whose title is a verdict too. All twenty-four still say "Curated by Purify Team" at the foot, and his rule is "the editorials" (`docs/editorial-standards.md`, item 27). In St. Theodore's (`data/theology/theodore-the-studite-and-rome.json`) one line of ours is wrong: in St. Basil's Letter 214 the man he cannot reckon in communion is the one who received Rome's letter, not the one who sent it. The road of someone who comes from the Catholics leaves these studies out until they are mended (`lib/onboarding/week.ts`).
4. **From Saint Additions:** the saints of Great Lent's Sundays, by March 2027, made as note 30 was; and a line in St. John of Damascus for a priest (`docs/handoffs/saints.md`).

Until December 29 a drawing puts no app code or data on the branch (`docs/plans/v2.1/suggestions/notes/README.md`).

## What misleads

- **A test server keeps a study's title and minutes from its start** (`lib/theology/topics.ts` reads them once), while the text changes at once. Start it again before a picture.
- **Two more for his priest one day,** in no question of the page: fish on the Annunciation in Holy Week, where the Typikon allows less than we do; and fish on December 18 and 19, which the Greek lists end on the 17th.
- **A made-up address answers 200 on the finished website** where a page streams, though the dev server says 404. `lib/seo/unknownAddress.ts` holds the true ones, and only `npm run build` and `npx next start` show it.
- **An archive's copy may be a later printing under the same name:** Trent's catechism `catechismofcounc0000cath` is of 1962, the one of 1923 is `catechismofcounc0000jose`. The leaf with the year is read before a book is cited.
- **The scan's typed text of Hapgood has slips:** the picture of the page decides. "O God of spirits" is printed twice there with small differences, and the app keeps each.
- **Two browsers at once are the most this machine bears.** Wait a moment after each change of width in a walk, or "Transition was aborted" appears; the live code does it too.
- **Closed to automated reading, and left alone:** goarch.org, antiochian.org, ec-patr.org, spc.rs, patriarhia.ro's calendar, basilica.ro, ekklisiaonline.gr, calendar.rop.ru, cpdl.org and YouTube's own pages. Wikimedia Commons slows a second search.
