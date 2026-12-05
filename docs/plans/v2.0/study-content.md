# More in the four study sections (2.0)

The owner, 2026-12-05: "add a bunch more doctrine, foundations, heresies, and apologetics. I want you to ensure their own systems is set up, right? And that they are Eastern Orthodox, the things you add. And just add a lot more content to these sections. Minimum 10 each for each section." The brief is `docs/handoffs/study-content.md`. This is the record: each section's system, what was added and from where, what was left out and why.

Everything new here is ours where it is not quoted: written as canonically as we could, each claim resting on a source named below, marked `awaiting-clergy-review`, and listed for a reviewer in `docs/editorial-standards.md`, Clergy item 35. No reader sees the mark.

## Shared: the map, the path and the sitemap

- **The map of the faith by subject.** `lib/theology/subjects.ts` lists by hand what stood on the map in 1.8. A new entry names its own subject in its file (`subject`), and `lib/theology/subjectsFilled.ts` adds it to its subject after the entries of 1.8, so adding an entry stays one file. The path's steps (`lib/theology/pathSteps.ts`) read the filled map, so a new entry is a read on its subject's step. A reader who had walked a step keeps it: a step is walked when the reader went on from it (`lib/theology/path.ts`).
- **The sitemap.** Theology's four ways were not in it at all. `lib/theology/studyPaths.ts` lists the hub, each way and every entry, read from the folders, and `app/sitemap.ts` adds them. `lib/theology/__tests__/studyPaths.test.ts` holds every file to a listed page.

## Heresies (2026-12-05)

**The system.** The 21 heresies were written into the code (`lib/heresies/heresies.ts`, `conciliar.ts`, `accountQuotes.ts`). Each is now one file, `data/heresies/<slug>.json`, carrying its profile, the council's own words against it (`condemnations`), any council outside the Seven (`otherCouncils`), the quotations in its account (`quotes`, `hiddenQuotes`), its place in its century (`order`), its subject on the map for a new entry, and its review mark. `lib/heresies/load.ts` reads the folder (server only, like the chants), checks each file against its shape and its name against its slug, and orders the archive by century, then `order`. The three old modules keep their exports, built from the files, so no page changed. Before any entry was added, the loader's output was compared with the old code's, export by export, and was the same. `lib/heresies/__tests__/data.test.ts` holds the folder's shape, order, marks and subjects.

**Ten added**, each with the council's own words from the app's hosted documents (Percival, NPNF II 14, 1900, unless named), checked letter for letter by `lib/heresies/__tests__/conciliar.test.ts`:

| Heresy | Council's words | Our account rests on |
| --- | --- | --- |
| The worship of angels | Laodicea, canon XXXV | Colossians 2:18; St John Chrysostom, Homily 7 on Colossians (in the library) |
| The Hydroparastatae | Trullo, canon XXXII | the canon itself; St Cyprian, Letter 62 to Caecilius (ANF 5), named, not quoted |
| Eustathianism | Gangra, canon I and the synodical letter | the synodical letter and epilogue of Gangra; St John of Damascus, Exact Exposition IV.24 |
| Donatism | Carthage 419 (the African Code), canon LVII | the African Code; St Augustine, On Baptism, against the Donatists (NPNF I 4), named |
| The Three Chapters | Constantinople II, anathemas XII to XIV | the anathemas; St Cyril, third letter to Nestorius (in the library) |
| Severianism | Constantinople III, the Definition; Trullo, canon XCV | the Definition of Chalcedon; St John of Damascus, Exact Exposition III.3 |
| Agnoetism | Constantinople III, the Definition | St Gregory the Dialogist, letters to Eulogius, Book X (NPNF II 13), and the editor's note there on Themistius; St John of Damascus, Exact Exposition III.21 |
| Aphthartodocetism | the letter of Pope Agatho, received by Constantinople III | St John of Damascus, Exact Exposition III.28, which names Julian and Gaianus |
| Predestination to condemnation | Jerusalem 1672, Decree III | Calvin, Institutes III.21 (Beveridge, 1845), named, not quoted; St John of Damascus, Exact Exposition II.30 |
| Artemonism | Antioch 268, the synodal letter | Eusebius, Church History V.28 (NPNF II 1), read on CCEL |

**Left out, and why.** The Messalians (Ephesus, 431), the Paulicians and Bogomils (the Synodikon), John Italos, Soterichos Panteugenos, Tritheism: no public-domain English of the council's words is hosted in the app, and the rule is the council's own words or nothing. The Sabbatians: the canon of 381 that names them is the one whose date Percival doubts, and Socrates places Sabbatius later. Monoenergism: it already stands within Monothelitism (its other name there), and a second page would say the same thing twice. The Calvinist confession under the name of Cyril Lucaris is named without naming him, since the Orthodox Churches do not speak of him with one voice.

**What a reviewer should press on first.** Predestination to condemnation, as the one entry naming a living confession: it states Calvin's teaching from his own Institutes and the Synod's answer, and says nothing more of anyone. Severianism, for its line on Severus and one nature; the Three Chapters, for the line that the council condemned the writings of Theodoret and Ibas and not their persons; the worship of angels, for the line that the canon forbids forsaking Christ and his Church, not the Church's own honour of the angels.
