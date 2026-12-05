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

## Doctrine (2026-12-05)

**The system.** The studies were files already, but the hub's list of them (title, blurb, group, minutes) was kept by hand in `lib/theology/topics.ts`. Each file now carries its own card: `indexSummary` where the hub's blurb is longer than the study's `summary`, `estimatedMinutes`, `order` (its place in the hub) and, for a new study, `subject`. `lib/theology/topics.ts` reads the folder (server only; no client imports it), checks each file's name, group and order, and lists them by `order`. The fields were inserted into the fourteen files without reformatting them, and the list read from the files was compared with the old hand-kept one and was the same. The two pages that find a study's subject (`components/theology/TopicReader.tsx`, `app/(app)/theology/[topic]/read/page.tsx`) read the filled map. `lib/theology/__tests__/data.test.ts` holds the folder.

**Ten added.** Every quotation is cut by script from the library's own paragraph (`cite.kind: "work"`, so it opens where it stands and `lib/citations/__tests__/quotes.test.ts` checks it word for word) and carries the page it was read on, so `node scripts/audit-florilegium.mjs data/theology` checks it again: all 53 new quotations pass (90% of words in order and an anchor of eight words or more). The councils are quoted from the app's own documents (`cite.kind: "council"`).

| Study | Subject | Its sources |
| --- | --- | --- |
| Holy Tradition | Scripture and the Fathers | St Basil, On the Holy Spirit 27 (NPNF II 8); St John of Damascus, Exact Exposition IV.12, IV.16 (NPNF II 9); Nicaea II, the Decree |
| The One Church | The Church | St Ignatius to the Smyrnaeans 8 and the Trallians 3; St Clement of Rome 44 (ANF 1); St Cyprian, On the Unity of the Church 6, 7 (ANF 5) |
| Baptism and Chrismation | The Mysteries | the Didache 7 (Lightfoot, 1891); Exact Exposition IV.9; St Gregory the Theologian, Oration 40, 4 and 17 (NPNF II 7); St Ambrose, On the Mysteries 42 (NPNF II 10); Trullo, canon XCV |
| Repentance and Confession | The Mysteries | Exact Exposition II.30, IV.9; St John Chrysostom, On the Priesthood III.5 (NPNF I 9); St Ambrose, Concerning Repentance I.1, I.2, I.6 (NPNF II 10) |
| The Priesthood | The Church | St Clement of Rome 42; St Ignatius to the Magnesians 6 (ANF 1); On the Priesthood III.4 |
| The Holy Icons | The holy icons | St John of Damascus, On Holy Images I and II (Allies, 1898, read on Project Gutenberg's transcription); Exact Exposition IV.16; Nicaea II, the Decree |
| The Saints and Their Relics | The holy icons | Exact Exposition IV.15; the Martyrdom of Polycarp 18 (ANF 1); Nicaea II, canon VII |
| Prayer for the Departed | The last things | St John Chrysostom, Homilies on Philippians 3 (NPNF I 13), on First Corinthians 41 (NPNF I 12), on Acts 21 (NPNF I 11) |
| The Resurrection of the Dead and the Last Judgment | The last things | Exact Exposition IV.27; St Clement of Rome 24 |
| Fasting | The Mysteries | the Didache 8; St Peter of Alexandria, canon XV (ANF 6); St John Chrysostom, Homilies on Matthew 13 (NPNF I 10); Oration 40, 30; Laodicea, canon L; Gangra, canon XIX |

**Left out, and why.** A study on the Cross: the penal substitution study already stands under Salvation, and the Cross goes to Foundations as a short question. The toll houses, in Prayer for the Departed: a question the Orthodox Churches are divided on, so the study says only that the Church prays for the departed and leaves the judgment to God. The days of the memorials (third, ninth, fortieth) and the four fasts of the year by name were cut from the drafts: no public-domain source in the library names them, and the rule is nothing from memory. A council of 1054 or any later local council: none is quoted.

**What a reviewer should press on first.** Prayer for the Departed, for its line on what the Church does not say; Repentance and Confession, for its short account of how confession is heard; the Holy Icons, for the line between veneration and worship; the Priesthood, for its reading of St Clement on succession.

## Foundations (2026-12-05)

**The system.** The questions were already one file each in `data/topics`, read by `lib/topics/topics.ts`. What was missing: a test of the folder's shape (`lib/topics/__tests__/data.test.ts`: named by slug, every citation opens a real paragraph, a new question's citations name a paragraph in the author's own voice, the review mark, no em dash), a place for a new question's subject (`subject`, filed by `lib/theology/subjectsFilled.ts`, read by both Foundations pages), and the editorial process `_schema.md` still called open, now settled by the standing note (Clergy item 8) and written there.

**Ten added.** A question holds no quotation of its own: each citation points at a paragraph of the library, which the page shows whole, so nothing here can drift from its text. Every pointer was printed beside its gloss and read before landing; three glosses were rewritten and one pointer moved where the paragraph did not say what the gloss did.

| Question | Subject | Its citations |
| --- | --- | --- |
| The Holy Spirit | The Church and the Holy Spirit | St Basil, On the Holy Spirit 9 and 16; St Gregory the Theologian, Oration 31, 4; St Cyril of Jerusalem, Catechesis IV; Exact Exposition I.7 |
| Grace | Salvation | Exact Exposition II.30; St John Cassian, Conference XIII, 3, 9, 12; St Clement of Rome 32 |
| Faith | Salvation | Exact Exposition IV.9, IV.10; St Clement of Rome 32, 33 |
| Free will | Salvation | Exact Exposition II.25, II.27, II.30; St Justin, First Apology 43; St Gregory of Nyssa, the Great Catechism 5 |
| Prayer | The Mysteries and worship | St Cyprian, On the Lord's Prayer 8; Conference IX, 3 and X, 10 and 11; the Didache 8 |
| Holy Scripture | Scripture and the Fathers | Exact Exposition IV.17; St Cyril of Jerusalem, Catechesis IV |
| Angels | The Holy Trinity | Exact Exposition II.3; On the Holy Spirit 16 |
| Creation | The Holy Trinity | St Athanasius, On the Incarnation 2 and 3; Exact Exposition II.2; St Basil, Hexaemeron I; St John of Damascus, On Holy Images II |
| The Cross | Christ | Exact Exposition IV.11; On the Incarnation 25 and 27 |
| The Resurrection of Christ | Christ | St John Chrysostom, the Paschal sermon; On the Incarnation 29; Exact Exposition IV.27 |

Two heresies now point at their mirror among them: the worship of angels at Angels, predestination to condemnation at Free will.

**Left out, and why.** The Jesus Prayer: the library's sources for it are an editorial page on St Gregory Palamas and the Way of a Pilgrim in R. M. French's English of 1930, whose public-domain standing in the United States was not checked here; the prayer of one verse that St John Cassian teaches stands under Prayer instead. Repentance, the Church, Holy Tradition, the saints, icons and fasting: each is a Doctrine study now, and a second page would say the same thing twice.

## Apologetics (2026-12-05)

**The system.** The answers were files, but their list was kept by hand in `lib/apologetics/topics.ts`. Each file now carries `estimatedMinutes` and `order` (inserted without reformatting), and the list is read from the folder (server only), checked for name, group and order; read from the files it matched the old list exactly. The groups stay in code, since a group is a heading of the page: three were added for the new answers, Christ and the Gospels, The Church at prayer, and How we are saved, each a plain English heading beside the two of 1.8 (the headings are content set in English, as the first two are, not interface words). `lib/apologetics/__tests__/data.test.ts` holds the folder.

**Ten added.** Quoted as the Doctrine studies are: cut by script from the library's paragraph, opening there, with the page it was read on; St Irenaeus, whom the library does not carry at that place, from his page at CCEL (Against Heresies II.22.4, ANF 1). The audit passes all 35. Another confession is named by its own document and in our words, never quoted at length: the Augsburg Confession (1530), article IV; the Second London Baptist Confession (1689); Calvin's Institutes (in the heresy above).

| Answer | Group | Its sources |
| --- | --- | --- |
| On suffering and evil | That God is | Exact Exposition II.30, IV.19; St Augustine, Confessions VII.18 (Pusey, read on Project Gutenberg); St John Chrysostom on First Corinthians 41; Jerusalem 1672, Decree V |
| On the Resurrection as history | Christ and the Gospels | St Ignatius to the Smyrnaeans 3; St Athanasius, On the Incarnation 30; St Clement of Rome 24 |
| On the Gospels | Christ and the Gospels | St Justin, First Apology 67; Papias in Eusebius, Church History III.39 (NPNF II 1); St Augustine, The Harmony of the Gospels II.12 (NPNF I 6) |
| On the brothers of the Lord | Christ and the Gospels | Exact Exposition IV.14; St Jerome, Against Helvidius 12 (NPNF II 6); Trullo, canon I |
| On the canon of Scripture | Scripture, Tradition, and the Church | Exact Exposition IV.17; First Apology 67; the African Code, canon XXIV |
| On icons and idolatry | The Church at prayer | St John of Damascus, On Holy Images I and II (Allies); Nicaea II, the Decree |
| On praying to the saints | The Church at prayer | the Martyrdom of Polycarp 17; Exact Exposition IV.15 |
| On infant baptism | The Church at prayer | St Gregory the Theologian, Oration 40, 17 and 28; St Irenaeus, Against Heresies II.22.4 |
| On the Body and Blood of Christ | The Church at prayer | St Ignatius to the Smyrnaeans 7; First Apology 66; St Cyril of Jerusalem, Mystagogical Catecheses IV and V |
| On faith alone | How we are saved | St Clement of Rome 33; Exact Exposition IV.9, IV.10; Jerusalem 1672, Decree XIII |

**Left out, and why.** Miracles: the library holds no Father's argument on them as an enquirer would put the question, so it waits. Islam, from St John of Damascus's Disputation between a Saracen and a Christian: a page answering another living faith is the owner's call on tone and reputation, so it was not written without his word. Why the Church and not me and my Bible: it is On sola scriptura already. The Laodicean list of the books: its own editor calls the canon of most questionable genuineness, so the African Code's list stands alone.

**What a reviewer should press on first.** On the brothers of the Lord, which gives St Jerome's reading and the other without choosing; On faith alone, for its account of the Augsburg Confession; On infant baptism, which quotes St Gregory's advice in full, including that he would have children not in danger wait until about three; On the canon, for its account of how the Fathers counted the books.

**Found on the way, not changed.** The fifteen library quotations of the three answers of 1.8 (atheism, deism, sola scriptura) carry no page address, so the florilegium audit cannot fetch them and lists them as unreachable. They are checked word for word against the library by `lib/citations/__tests__/quotes.test.ts`; giving them page addresses is outside this job.

## Checks (2026-12-05)

- `npm run typecheck`: exit 0. `npm run test:unit`: 1,381 files, 16,611 tests passed. `npm run lint` on everything touched: no errors (one warning in `app/(app)/u/[handle]/opengraph-image.tsx`, outside this job, left alone).
- `node scripts/audit-florilegium.mjs`: all 53 new Doctrine quotations and all 35 new Apologetics quotations pass. The Heresies' council words are checked letter for letter against the app's documents by `conciliar.test.ts`. The Foundations questions quote nothing; they point at library paragraphs.
- `npm run dev`: every new page answered 200 with its title, the reading view of each study too, and the four hubs.
- `npm run build:android`, run once at the end with the public anon key read from purifyapp.net into that one command: exit 0, and all 40 new pages (plus a study's reading view) are in `out/` as route files.
- Search: the app's corpus now holds the Apologetics answers as well (`lib/search/buildCorpus.ts`), and `corpus.test.ts` finds one new entry of each of the four ways.

## For the owner's word

- The Theology path now grows with the map: a new entry's file names its subject, and the entry becomes a read on that subject's step. A reader who had walked a step keeps it. If he wants the path held to its 1.8 reads, this is one line in `lib/theology/pathSteps.ts`.
- A page answering Islam, from St John of Damascus's Disputation, was left unwritten for his word on tone.
- Every new entry carries the review mark (item 35), waiting for a priest, under his standing note.
