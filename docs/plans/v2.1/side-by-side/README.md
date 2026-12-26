# 22. The side by side pages: the first one, the Pope

**Drawn on December 26, 2026. It is doctrine, so two words come before any reader sees it: a priest's, then Ven's own typed yes.** The change is `held.patch`; none of it is on the branch as app code. Nothing is built before 2.1's final build is cut on December 29. Its place is version 2.3, the Reading Room.

His words: "yes five times is good, add the side by side pages too note that" (December 23), and of what they are (`docs/plans/v2.1/talk-2026-12-23.md`, round 2, point 3): "all of this is perfect ... I think all of this is actually beautiful" (December 24). Of all his notes: "draw the rest now, and build after December 29."

![Four screens of the page on a phone](strip.jpg)

| File | What it is |
|---|---|
| `phone.png` | The page as it opens for someone who comes from a search |
| `phone-rock.png`, `phone-last-word.png` | Two of its four questions: what both keep, then the two answers |
| `phone-foot.png` | Where the page leads |
| `computer.png`, `computer-below.png` | The same page on a computer |
| `the-pope-for-his-priest.pdf` | One sheet of paper for his priest, both sides: five questions in front, the page's words behind. The same as a page of his own, to tap: https://claude.ai/artifact/WmdVeEzF7FmA77bJSbEJ7W |

## What it is

One page, on the website alone: `purifyapp.net/orthodox-and-catholic/the-pope`. It is for someone who searches "do Orthodox believe in the Pope" and knows nothing of us.

The first screen is the whole answer: "Not as Catholics do", what the two hold in common, four popes both honor as saints, and in a few of its own words what each side says. Below stand four questions. Under each comes one text both keep, then the two answers, each from that Church's own official teaching.

The Pope is the Overseer's pick for the first page, and I found no better: both sides have answered this one in councils, catechisms and letters old enough to be quoted freely, and most of the other questions lead back to it.

## Each choice, and why

- **The question as people type it, and the answer under it.** Nobody has to read on to know.
- **What both hold comes first.** Four popes with their icons. A Catholic meets St. Leo and St. Gregory at the top of our page, and an Orthodox reader learns that they are ours too.
- **Two small tiles that stand beside each other even on a phone:** "first among equals" and "Head of the whole Church". That is the one look. The same words stand again below, inside the passage they come from.
- **The passages stand under each other on a phone, and beside each other from a tablet up.** Two columns of whole passages do not fit a phone, and a switch or a swipe would hide one side behind the other.
- **One kind of panel for both,** always the same height, the same type and the same place. Orthodox always comes first.
- **Whole thoughts first, then the same length.** A passage runs until its thought is finished. In each question neither side is more than a third longer than the other, and over the whole page not more than a tenth. A test holds this for every page of the kind.
- **No colour, flag or mark for a side,** and no heading that sums a side up for it.
- **Each side speaks only through its own official teaching:** a council, a catechism, a letter of a Church or of a Pope. The Fathers and the ancient popes are saints to both, so they stand in the shared part alone, and neither side gets to claim them here.
- **Our own words are few:** the question, the short answer, the four smaller questions and six short lines. The note under the tiles says that our editorial team wrote them (`docs/editorial-standards.md`, item 27).
- **Three of those lines stand under a verse, each for one reason.** "St. Paul says this of Jesus Christ": on a page about the Pope, a stranger could take the "he" of Colossians for him. "The faith St. Peter confessed": both Churches stand on it, and without the line a Catholic would have to choose between that faith and Peter. "The first seven Ecumenical Councils": it says what a council is, and that Catholics have them too.
- **Some words are brighter,** so a reader who only looks still finds both answers. The page says who marked them.
- **Every source opens the page of the book itself.** A stranger does not have to trust us.
- **Three doors at the foot:** what the Orthodox believe, what happened in 1054, and a first Liturgy.
- **One scale:** 28, 22, 19, 17 and 14 on a phone, all DM Sans.

## The words, and where each stands

Each was read on the book's own page, by eye, on December 26. "…" on the page marks each place where words are left out.

| Question | Orthodox | Catholic |
|---|---|---|
| Does the Church have a head on earth? | St. Philaret's *Longer Catechism*, 1839, in R. W. Blackmore, *The Doctrine of the Russian Church* (London: Joseph Masters, 1845), p. 77 | *Catechism of the Council of Trent*, 1566, tr. McHugh and Callan (New York: Joseph F. Wagner, 1923), p. 102 |
| On what rock is the Church built? | Church of Constantinople, *Answer to the Papal Encyclical on Union*, 1895, ed. Metallinos (Manchester: Orthodox Greek Community, 1896), p. 39 | Pope Leo XIII, *The Unity of the Church* (*Satis Cognitum*), 1896, in *The Great Encyclical Letters* (New York: Benziger, 1903), p. 374 |
| What does it mean to be first? | The same letter of 1895, p. 41 | First Vatican Council, 1870, *Pastor Aeternus*, chapter III, in H. E. Manning, *The Vatican Council and its Definitions* (New York: D. & J. Sadlier, 1871), p. 234 |
| Who has the last word? | The same letter, p. 43 | The same council, *Pastor Aeternus*, chapter IV, in Manning (1871), p. 240 |

What both keep: Colossians 1:18, Matthew 16:18 and John 16:13, from the app's own King James; and St. Gregory the Great to Eulogius of Alexandria, *Letters*, Book VIII, Epistle XXX, NPNF II 12 (New York: Christian Literature Company, 1895), p. 241. The council of 1870 quotes the same words of his (Manning, p. 235), which is why they may stand as shared.

The scans are the links in `data/side-by-side/the-pope.json`, inside the patch.

**What the cuts leave out.** A reader who had written none of it found every letter right and four cuts wrong: they made a passage short by taking out what limits it or finishes it. So every passage was made whole, and what is still left out is this:

- *The letter, p. 39:* the first half of its sentence. It speaks of "the Papists", and says that "all the divine and sacred Fathers without exception" read the rock so. St. Cyprian does not (below), so the page does not repeat it, and the priest is told (question 1).
- *The letter, p. 41:* the end of its sentence, which cites the twenty-eighth canon of Chalcedon for the honor given to Constantinople.
- *Pastor Aeternus III:* its opening, which renews the Council of Florence (so the source line names it), and its last clause, "as is also contained in the acts of the General Councils and in the Sacred Canons."
- *Pastor Aeternus IV:* its solemn opening, down to "a dogma divinely revealed", and the condemnation in the sentence after it.
- *St. Philaret:* the sentence before, from St. Paul: no other foundation than Jesus Christ.
- *St. Gregory:* what stands around his words. He is refusing the title "Universal Pope", which Eulogius had given him. The priest is asked about it (question 4).
- Nothing is left out inside St. Philaret, Trent, Leo XIII, St. Gregory or the letter's p. 43.

**Why the letter of 1895 speaks three times.** It is a Church's official answer to a Pope's own letter, it is free to quote, and it takes these questions up one by one. The Synod of Jerusalem of 1672 stood in the fourth place at first, and came out: its decree says that the Church does not err, not who has the last word.

**Is it still what each Church teaches?** Yes, on both sides. The Second Vatican Council repeats the council of 1870 on the Pope and calls him the visible head of the whole Church (*Lumen Gentium* 18 and 25), and today's *Catechism of the Catholic Church* says it at 882 and 891. Read at vatican.va on December 26. The letter of 1895 stands on Metropolitan Kallistos Ware's list of the chief Orthodox statements since 787 (*The Orthodox Church*, the chapter on Holy Tradition).

**What our own words lean on.** Each was read at its source on December 26. All but the letter of 1895 are under copyright, so they are witnesses here, and the page does not quote them.

| Our words | What says so |
|---|---|
| "East and West were one Church" | The two Churches' joint commission, Chieti, 2016, *Synodality and Primacy during the First Millennium* (christianunity.va), 20: "Throughout the first millennium, the Church in the East and the West was united" |
| "first among its bishops" | The same, 15: "the see of Rome occupying the first place, exercising a primacy of honour", in an order the ecumenical councils sanctioned between the fourth century and the seventh |
| "differ on what 'first' meant" | The same, 16: the West came to see in it a right the Pope has as Peter's successor, and this "was not adopted in the East" |
| "the Church stands on the faith St. Peter confessed" | For us the letter of 1895 itself, p. 39. For Catholics today's Catechism, 424 |
| "Both also accept the first seven Ecumenical Councils" | Pope John Paul II, *Duodecimum Saeculum*, 1987, 1: the seventh is the "last Council fully recognized by both the Catholic Church and the Orthodox Church". That a council speaks for the whole Church: *Lumen Gentium* 25, and the letter of 1895, p. 43. We do not say "bishops from the whole Church": the council of 381 was one of Eastern bishops, and the West received it later |

The text of Chieti also says that Rome "did not exercise canonical authority over the churches of the East" (19), and that reception "by the Church as a whole" is the last test of a council (18), which is the priest's third question. It is the work of a commission, not a decree of either Church.

**Rights.** All six books were printed before 1931, so all are free in the United States. One may still be protected in countries that count seventy years from a translator's death: the English of Trent's catechism of 1923. Donovan's English of 1829 is free everywhere and says the same, but without the words "the Pope". The four icons have their rights in `lib/saints/iconRights.ts`. Today's Catechism, the Second Vatican Council, Pope John Paul II's letter, the text of Chieti and Metropolitan Kallistos's book are under copyright: they are named here, and never quoted on the page.

**The Metallinos edition bears no year on its title page.** Its editor signs the preface on January 4/16, 1896.

## If the priest says otherwise

The five questions stand on the front of the sheet, the least sure first. What follows from each answer:

1. **The rock.** St. Cyprian, in our own library, says that the Church was built upon Peter (*Epistle* LXX, 3 and LXXII, 7, ANF 5). If the answer should say so, a line for it stands ready below, under "The risk".
2. **The letter of 1895.** Each answer gets a voice of its own, and the priest's choice comes first. These are the best I found, each read in its book:
   - *The rock:* St. John Chrysostom, on Matthew, NPNF I 10: "that is, on the faith of his confession." It is in our library.
   - *To be first:* one sentence of the twenty-eighth canon of Chalcedon: "For the Fathers rightly granted privileges to the throne of old Rome, because it was the royal city." (NPNF II 14) Pope St. Leo refused that canon.
   - *The last word:* St. Philaret, p. 45: "But the mean, by which the Œcumenical Church utters her decisions, is an Œcumenical Council."

   What it costs: a Father, and a canon that Rome refused, would then speak for one side alone, which this page does nowhere else. The tile's words, "first among equals", are the letter's, so the tile would change too. The *Orthodox Confession* of 1643, which the four Patriarchs signed (ed. Overbeck, London: Thomas Baker, 1898; scan `cu31924029363094`), was read and weighed as well. It serves the last question only (p. 68: the Church "in her general Councils" may judge "Patriarchs, Popes, Bishops, and all others"). On the rock it speaks of Christ and all the apostles, and on Rome it has half a sentence.
3. **The last word.** Many Orthodox teachers add that the whole Church must receive a council (Metropolitan Kallistos calls this "fairly widely accepted", in a careful form). His book is under copyright, so it would be told in one line of ours, credited to the editorials, in the priest's own wording.
4. **St. Gregory.** One line of ours would say why he wrote it. The risk: in the part that belongs to both, it leans to one side.
5. **Our own words.** The priest's words take their place. Anything else is changed in the one file of words, and every new quotation is read in its book again.

## The risk

- **It is doctrine in front of strangers.** One wrong word costs more than the page brings. So a priest first.
- **One letter carries three of the four Orthodox answers,** and right beside our words it is sharp: it says "Papists" twice (p. 37, the second time in the very sentence we quote the end of), and that St. Peter's work at Rome is "totally unknown to history" (p. 41, the sentence before ours), where our own life of St. Clement follows St. Irenaeus. Just above our words on p. 43 it calls the bishop of Rome "equal in honour" to those of the other Churches, which sits badly beside "first". Whoever opens the scan may read on. The priest is asked (question 2).
- **On the rock, neither side is as simple as its passage.** St. Cyprian says the Church was built upon Peter, and he is ours. Today's Catechism calls Simon himself the rock (881), and also says that Christ built His Church on the faith he confessed (424). The page says the second, and leaves the first to the two passages. If the priest asks for more, one line of ours takes the place of the one there now: "Both have Fathers who say the rock is Peter, and Fathers who say it is his faith."
- **On the last word, a Catholic has the bishops too.** Gathered in a council with the Pope, they hold the same power (*Lumen Gentium* 22; the Catechism, 883 and 884). The page says that both accept the first seven councils as speaking for the whole Church, and goes no further. And the two passages do not speak of quite the same act: the letter's council judges, the Pope's word defines.
- **The voices are old,** because old books are the free ones, and so is their English.
- **The page speaks English to every reader:** its quotations and our own words, as our studies do. Only the app's labels around them follow the reader's language. Our words can be put into other languages once a priest has spoken.

## The study behind it is not ready to lead into

`/theology/papacy` is titled "Why the Orthodox Church rejects the Papacy" and opens on "precursor of Antichrist". Whoever we have just treated fairly would meet that next. So it is not among the doors. It can still be found from here: the 1054 page ends beside a link to it, and Theology's list holds it.

Its ten quotations that readers see were read again on December 26, and agree with their editions word for word. What is wrong is around them: `docs/editorial-standards.md`, item 5, the note of that day.

**I recommend mending that study before this page goes live.** It is a writer's job, and a priest's.

## The other pages, from the same pattern

Each is one new file of words beside `the-pope.json`, held by the same test. The code stays as it is. The pages with Protestants take one more folder, `app/(app)/orthodox-and-protestant/`. A list of the pages comes with the second one, never before.

These are candidates from what I know of the books. **None has been read for these pages yet**, and each needs its own reading, its own priest's word and its own yes.

| Page | What both keep | Orthodox | The other side | Our study |
|---|---|---|---|---|
| The Creed | The Creed of 381 | St. Philaret | Catechism of the Council of Trent, or Leo XIII, 1897 | `filioque`, to mend first |
| Purgatory | 2 Maccabees 12, prayer for the departed | St. Philaret, or Jerusalem, Decree XVIII | Trent, Session XXV | `prayer-for-the-departed` |
| Original sin | Romans 5:12 | Jerusalem, Decree VI | Trent, Session V | `original-sin`, to mend first |
| Married priests | 1 Timothy 3:2 | Council in Trullo, canon 13 | Trent, Session XXIV, and the married priests of the Eastern Catholics named | `the-priesthood` |
| The Bible and Tradition | 2 Thessalonians 2:15 | St. Philaret | Westminster Confession, chapter I | `holy-tradition` |
| Icons | Exodus 20 | The Seventh Council | Heidelberg Catechism, questions 96 to 98 | `the-holy-icons` |
| The saints | Hebrews 12:1 | Jerusalem, Decree VIII | Augsburg Confession, article XXI | `the-saints-and-their-relics` |
| Mary | Luke 1:48 | St. Philaret | Formula of Concord, article VIII | `the-theotokos`, to mend first |
| The baptism of infants | Mark 10:14 | St. Philaret | Baptist Confession of 1689, chapter 29 | `baptism-and-chrismation` |
| How we are saved | Ephesians 2:8 to 10 | Jerusalem, Decree XIII | Augsburg Confession, article IV | `theosis`, to mend first |

Protestants do not speak with one voice. So each of their pages names the Church that speaks, Lutheran, Reformed or Baptist, and never says "Protestants believe" of them all.

**The order I would take:** icons, then the Bible and Tradition, then the Creed. The studies behind the first two were written this month from open editions, and wait for a priest's word as well. The Creed's study must be mended first.

## For the build, after the priest's word and his yes

Small in size, not hard. The risk is in the words, not in the code.

1. The one new line, "Each side speaks for itself, from its own books. Our editorial team wrote the rest, and marked the brighter words.", in the other twenty languages. `lib/i18n/__tests__/catalogs.test.ts` fails until then, as it should.
2. A way in: a link from the 1054 page, and an entry in the app's search. Without one the page is found from Google alone.
3. `data/side-by-side/**` joins the paths of `.claude/rules/content.md`, so its rules load with it.
4. Both app exports again, one after the other, as for any release. With the patch in, on December 26, both came out whole and the page's folder stood in neither (`scripts/native-build.mjs` sets it aside, and a test holds that).
5. Then the sitemap, sent in Search Console.

To see it now: `git apply docs/plans/v2.1/side-by-side/held.patch` in a separate copy of the branch, then `/orthodox-and-catholic/the-pope`. `pictures.mjs` takes the stills. `priest-sheet.mjs` makes the sheet, and reads the page's words out of the patch, so the two can never differ.

## By eye (checkMock's list, answered)

- **From the app's own parts:** yes. The top bar, the source line, the rows, the panels and the pictures are the app's. New: the two tiles, and the page that sets the parts in order.
- **Icons:** back, search, share, menu and the two small arrows, all the app's own. Plus is named nowhere.
- **Sample words:** none. The quotations are from their books, Scripture is the app's King James, and the saints are the app's.
- **Existing words first:** one new line, named above. Every other label is one the app has.
- **Twice on the page:** the two tiles' words, once at the top alone and once inside their passage, never on one screen.

## Checked, 2026-12-26

- **Every quotation,** by a reader who wrote none of it, against the picture of each page. The first round found four bad cuts, and they were mended. The second found every letter right, and seven faults around the quotations: they are mended too. The third passed every quotation, and found one line of ours that could mislead: mended.
- **Our own lines and the sheet's five questions,** by a second reader who had seen none of it. Nothing in them was unfair, and nothing contradicted a passage beside it. Four small faults were found and mended: the "he" of Colossians, the bishops of 381, the word "editorials", which a stranger does not know, and one line of the second question. The mended lines were read once more, and stand.
- **The page:** `checkMock` with pixels, on a phone and a computer, in seven palettes, in Light and in Arabic. Measured at 360, 390, 412, 768, 1024 and 1440 wide: nothing runs over, the two panels are always of one height, and the first screen holds the whole answer. In all 21 languages, at five widths, nothing is cut. Share, back, search, menu, the verses, the book links and the three doors were each tapped.
- **The finished website,** built with the final words: the page and its three doors answer 200, a made-up address beside it is a true 404, every word is there without JavaScript, with one title and its place in the sitemap.
- **The apps:** both exports built with the patch in, Android and iPhone, before the last of our own words changed. The page's folder is in neither.
- **The code:** types and lint clean. The whole unit suite passes, 18,737 tests, but for `catalogs.test.ts`, which waits for the twenty languages. After the last words changed, the nearest tests, types, lint and every measure of the page were run again.
- **The sheet:** the kit's check at 360, 390, 412 and 1032 wide on five palettes; on a phone, tapped, copied and loaded again; in print a front and a back on Letter and on A4, and every word of the page read back out of both files.

**Not checked:** a real phone, and paper out of a real printer. The page read by a Catholic. The Greek of the letter and the Latin of the council, beside their English.
