# The study on the Papacy, mended

**December 26, 2026. It is doctrine, so two words come before any reader sees it: a priest's, then Ven's own typed yes in the Overseer's chat.** The change is `held.patch`, and nothing of it is on the branch as data. With both words by December 28 it goes into 2.1's final build and up with the website. Without them it waits, and nothing breaks.

His words: "fix the papacy study too" (December 26, in the Overseer's chat).

![The first screen on a phone, before and after](before-after-phone.jpg)

| File | What it is |
|---|---|
| `papacy-for-his-priest.pdf`, `papacy-for-his-priest-a4.pdf` | Two sheets of paper: five questions, then the study word for word. The same as a page of his own, to tap: https://claude.ai/artifact/MLS7LaMEeiArCD3kQYijss |
| `held.patch` | The study (`data/theology/papacy.json`), and the two counts in `quotes.test.ts` that its words change |
| `sources.md` | Every line of ours with what it stands on, and the five lines that left the file |
| `priest-sheet.mjs` | Makes the sheet out of the patch, so the two never differ |
| `before-after-computer.jpg` | The same first screen on a computer |

## What it is now

The same address, the same place in the list, the same kind of study, and its summary and essay together are as long as they were, to the word. It opens on what the Church holds: Christ is her one Head, her bishops are brothers, one of them is first, and an old canon says how. Then come five short parts: what St Gregory made of the great names, St Peter's See in three places, Peter among the Apostles, Rome in the canons, and who has the last word. It ends on that old canon. The ten quotations readers see today were already word for word right, and all ten still stand, some of them cut shorter. What stood around them was not. There are twelve more now. In words that is little, some ninety more, or 250 with the lines that name each work. But on a phone the five parts together stand about two fifths taller: there are eight councils, where there were four, and each has a box of its own. If that is too much, canon 3 of 381 goes first, since canon 28 says it again.

## Each change, and why

| It said | It says now | Why |
|---|---|---|
| "Why the Orthodox Church rejects the Papacy", and in the list "the Council in Trullo" and an encyclical of 1848 | "The Papacy: what does it mean to be first?", and one summary for the page and the list | The title gave the verdict before the reasons. The two named in the list are not in the study |
| First of all, "the precursor of Antichrist" | First of all, St Gregory's "my honour is the honour of the universal Church" | It is what he answered when the great name was given to him. The sharp line stays, fourth in the first part, with whom he wrote to and of whom |
| He wrote "in fury", "in the seventh century", and Chalcedon first offered the title to Rome | "In the 590s", and his own words to St Eulogius | The letters are of 595 to 598, and they call St John of Constantinople "him whom I greatly love". That Chalcedon offered it is his own report, and his editor's note says that he was mistaken (NPNF II 12, on V.18) |
| St Peter's See in three places, from the end of what St Gregory says | The whole of it (VII.40) | It also says that Peter's See "alone has grown strong in authority". The old text left that out |
| St Jerome, up to "equally upon them all" | The whole sentence: one of the Twelve is chosen "so that when a head has been appointed, there may be no occasion for schism" | The cut end is the very line a Catholic would look for |
| "This manifest folly of Pope Stephen"; Firmilian "answered him directly" | "Folly of Stephen", in a letter to St Cyprian. Later councils followed neither side in everything, and all three are saints | "Pope" was added, and the letter was not sent to him |
| Canon 6 of Nicaea speaks of "equal patriarchal jurisdiction" | Alexandria keeps her rights by the example of Rome's | The canon says nothing of equal |
| Chalcedon passed canon 28 "without him" | The council wrote to St Leo as to its head and asked for his assent. He refused, and the East kept the canon | Both halves are in the letters |
| Nothing of what speaks for Rome | St Irenaeus on Rome, with a card of his own. Sardica's appeals, St Celestine's letter at Ephesus, "Peter spoke through Agatho", St Gregory on Constantinople, Theodoret to St Leo, the other form of St Cyprian's chapter | A Catholic knows these. Left out, they answer the whole page |
| The Synod of Douzy, 871 | The bishops of Africa to Pope St Celestine, about 424 | No free English of Douzy was found. The Africans say the same, and stand in our own library |
| "Popes who fell, popes who failed"; "cannot survive this single fact"; Liberius | Vigilius, Agatho and Honorius, plainly: Vigilius had often condemned the same writings himself, and the Catholic answer on Honorius stands beside him | St Jerome's line on Liberius has no traced source, so nothing is said of him |
| Papal infallibility "does not derive from a council" | What the council of 1870 taught, in its own words | It was defined by a council, theirs |
| St Basil refused Rome's letter | The same words, with whose letter it was and whom it favoured | It was a letter in favour of Paulinus of Antioch |
| Five notes on Scripture; St Cyprian said to give "Feed my sheep" to all bishops | Six short notes; the rock is read in both the Fathers' ways | He is not found to say it there |
| 32 minutes | 10 minutes | It is a text of ten minutes |
| At its foot, "Curated by Purify Team" | "Curated by the editorials" | His rule of November 6: our own words are the editorials', never Purify's (`docs/editorial-standards.md`, item 27) |

What stays by choice: "Began as a thread on Purify's Discord server ... Why does the Orthodox Church reject Papacy?" at the foot. It is the thread's own name, and its members' credit.

## A reader's marks, and the voice

- **Marks** hang on the part and the paragraph by number, and on the words. The seven old paragraphs keep their numbers and their subjects. Tried with about 6,000 marks on the old text: where the words are gone, the mark is no longer drawn on the page, but it stays in Saved with its words. Short ones are found again on the same words. None landed on other words. A mark on a whole paragraph stays on the new paragraph of that number.
- **The voice:** no recording of this study was ever made. If there were one, the app would refuse it, since the paragraphs differ.

## If the priest says otherwise

1. **The old canon.** The opening loses its two sentences on the canon ("An old canon ... a first bishop"), and the study ends at "the first bishop too." The canon's own box stays among the councils, or goes, as he says.
2. **The successor.** The last sentence of the second part goes. If he doubts St Peter's work at Rome itself, its first sentence goes into St Gregory's mouth, whose letter says so (VII.40): "Gregory calls Rome the See where Peter ended his life."
3. **The title.** The last sentence of the first part goes, or takes his words.
4. **One rule.** The facts stay, and that sentence goes.
5. **Our own words.** His take their place.

Then `held.patch` and the sheet are made again, and the tests below run.

## How it lands

1. `git apply docs/plans/theology/papacy/held.patch`, then `npx vitest run lib/citations lib/theology lib/marks lib/listen`.
2. `docs/editorial-standards.md`, item 5: under the note of December 26, one line that it was mended, and on what day a priest read it. The study carries the mark `awaiting-clergy-review`, as every study since December 5 must (`lib/theology/__tests__/data.test.ts`). Whoever lands it settles with him what a text that a priest has read should carry.
3. `node scripts/page-dates.mjs`, as before every website round.
4. Then the page on the Pope may lead here (`docs/plans/v2.1/side-by-side/README.md`).

## The risk

- **It is doctrine.** One wrong word costs more than the study brings, so a priest first.
- **It is firm, and some will still object.** A Catholic may say that Rome is more than one of Peter's three Sees. An Orthodox reader may find it gentler than before. What left it is what no free source was found for (`sources.md`), and the heat.
- **It speaks English to every reader,** as all our studies do.

## Checked, and not

One fresh helper, who wrote none of it, read every quotation on its own page, every date and every line of ours, once as a Catholic and once as an Orthodox reader. No quotation was altered. It found eight faults in our own lines and our cuts, and all eight are mended:

- St Basil's words were cut so that "he" seemed to be the Pope. They begin one sentence earlier now.
- Of the Three Chapters we said "men and writings". Blessed Theodoret, whom the same page quotes, was not condemned himself.
- Under the sharp line we said "of Constantinople, not of Rome". St Gregory says "whosoever".
- "Its bishop rule the others" was wrong for his own region. It says "the whole Church".
- Nothing was said of St Celestine's letter at Ephesus, nor that St Gregory believed Chalcedon had offered Rome the name. Both stand there now.
- St Celestine had lost his "St", and three lines had a "he" or an "it" that could be read two ways.

It then read the mended lines once more, and they hold. It named one more of ours, on St Irenaeus: what is in doubt there is the English itself, and the page says so now. Two small words in the last part and five places in these notes were set right with it.

**Run, on the final words, December 26:** the types, the lint of the changed files, and the tests of `components` and of the nearest parts of `lib` (358 files). The patch applies to the branch. Every piece of the study was found on the priest's page and in both prints. By eye: the first screen, the changed cards and the last part, on a phone and on a computer, and the study in its list and in the app's search. Nothing runs past the screen at 360, 390, 412 and 1440 points.

**Not run:** the two app builds, the website's build and the whole test suite. They belong to the day it lands. **Not read:** the Greek and the Latin behind these translations, and M. Bévenot's book on St Cyprian (`sources.md`). The trial of the marks is the writer's own, and the helper did not repeat it.
