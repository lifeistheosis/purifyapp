# A word's plain meaning first (N60)

Ven's Yes: January 1, 2027, 16:01 UTC. Built the same day as `patches/plain-meaning.patch`, for the chat of the fixes.

![The card in John 1:14, in John 1:1, on light paper and in Arabic](img/n60-plain-first.webp)

**What a reader sees.** Tap a word, and the card says its plain meaning in one line, with Strong's whole entry smaller under it. "Dwelt", John 1:14: "I dwell as in a tent, encamp". It is English only, as Strong's is. 96% of the words of the Bible's Greek say a plain line, in both Testaments and both English Bibles.

**Where the lines come from.** John Jeffrey Dodson's Greek-English Lexicon, "hereby released by the copyright holder into the public domain", for "personal, academic, non-commercial, and/or commercial purposes". Taken from the [CrossWire Bible Society's module](https://www.crosswire.org/sword/modules/ModInfo.jsp?modName=Dodson); its fingerprint stands at the head of `scripts/bibles/dodson.mjs`. He asks for no credit. He is credited all the same, on the About page, in 21 languages.

**What it weighs.** 46 KB packed, in the one file the card fetches when a word is first tapped. No page carries it.

## Where the card says no plain line, and Strong's stands alone as before

I read the lines a reader meets: every word used ten times or more, the rarer ones that share no word with Strong's, and some 150 passages on the Lord, His Mother, the Spirit, the Mysteries and the ordained. **Where a short line would say less than the verse does, it is not said.** That is more than the three places first agreed, and always the careful way: nothing is added to what he wrote, and where his line is not said the card is as it was. The list and its reasons stand in the code, `LEFT_OUT` in `scripts/bibles/dodson.mjs` and `APART` in `lib/bible/plainMeaning.ts`: a word is put back by taking out its line.

**The Word and the Spirit.** No plain line wherever the King James or the World English Bible writes Word, Spirit or Ghost with a capital. The two lines of ours that would name Them there wait for his priest (see `README.md`, "How the card keeps the Lord's name"). Until then those cards are as they were.

**Left out at these verses, and said everywhere else**

| The word | His line | Where it is not said |
|---|---|---|
| ἐπέρχομαι, come upon | I approach, overtake, attack | The Annunciation, Luke 1:35, and Acts 1:8 |
| χαριτόω, highly favoured | I favor, bestow freely on | Luke 1:28 |
| μορφή, κενόω, σχῆμα | outward appearance; make unreal; habit | Philippians 2:6 and 2:7 |
| ὑπόστασις, person | assurance, substance, reality | Hebrews 1:3 |
| ἐκπορεύομαι, proceedeth | I journey out, come forth | John 15:26 |
| ἐλαττόω, made lower | I make less, make inferior | Hebrews 2:7 and 2:9 |
| βρῶσις, meat | eating, food, a meal, rust | John 6:55 |
| ἐπιθυμέω and ἐπιθυμία, desire | covet, lust after | Luke 22:15 |
| ἀδελφός and ἀδελφή, brother and sister | a brother; a sister | The Lord's brethren, 23 verses. Strong's says "near or remote" |
| μάγος, wise man | a sorcerer, magician, wizard | The Magi, Matthew 2 |
| τύπος, print | a figure, model, type | The print of the nails, John 20:25 |
| ξύλον, tree | a staff, cross, anything made of wood | Luke 23:31 and the tree of life in the Revelation |
| ἁρπάζω, caught up | I seize, snatch, obtain by robbery | Acts 8:39, 2 Corinthians 12, 1 Thessalonians 4:17, Revelation 12:5 |
| διάκονος and διακονέω, deacon | a waiter; I wait at table | Romans 16:1, Philippians 1:1, 1 Timothy 3 |
| ἐπισκοπή, the office of a bishop | visitation of judgment, oversight | Acts 1:20 and 1 Timothy 3:1 |
| χειροτονέω, ordained | I choose by vote, appoint | Acts 14:23 |
| κρατέω, retain | I lay hold of, obtain | John 20:23, the sins the apostles retain |
| χρηματίζω, revealed | I warn, am publicly called | Luke 2:26, to Simeon by the Holy Ghost |
| σοφίζω, devised | I make wise | 2 Peter 1:16, "cunningly devised fables" |

**Left out everywhere: 24 words**

| The word | His line, and why not |
|---|---|
| θεός, God | "God, a god". Not in John 1:1 |
| ἁρπαγμός, robbery | Philippians 2:6 alone, of the Son's equality with God: "a prize" |
| ἀπαύγασμα and χαρακτήρ, brightness and express image | Hebrews 1:3 alone, of the Son: "a gleam", "an exact reproduction" |
| εἰκών, image | "An image, likeness, bust": the image of God |
| γίνομαι, become | "I come into being, am born": not in John 1:14 |
| συλλαμβάνω, conceive | "I seize, apprehend, become pregnant" |
| φωνέω, call and cry | "I crow, shout, summon": the cock's word, and the Lord's own cry on the Cross, Luke 23:46 |
| ἐπίσκοπος, bishop | "Overseer, supervisor, ruler" |
| εἰδωλολατρεία and three like it | "Image" where the Church says idol |
| αἴρω, take away | "I raise, lift up": the sin of the world, John 1:29 |
| αἰών, for ever | "An age, a cycle of time" |
| ζῶον, living creature | "An animal": the four before the throne |
| ἐλεεινός, miserable | "Merciful": its opposite |
| πείθω, trust and obey | "I persuade, urge" |
| πρόθεσις, purpose | "The show-bread, predetermination" |
| ἐγώ, I | The verse often says us, our, we |
| μήτι, κεραία, ἀναστρέφω, Ἰωσή | No help, or a grammarian's note |

**Six slips of his printer are mended,** each a letter or a comma: impostor, bondmaid, descendant (twice), "I work" where it had "I word", and the comma in "glory, splendor".

**Where both books say the same words, the card says them once** ("two", "a month"): 195 words.

## For the chat of the fixes

`git apply docs/plans/update-notes/reader/patches/plain-meaning.patch`, then the same for `greek-weight.patch`. Each stands alone, in any order, beside `renew-bible.patch` too. All lie clean on the branch of January 1, 17:30 UTC.

**`patches/greek-weight.patch`, a fault seen on the way.** The Greek word at the top of the card came out in two weights: in μορφῇ the first two letters were heavy and the rest light. The bold of the face it is set in has most capitals, and eight small letters only. It is set in its one even weight now, as the word study's headline already is, and a test holds every Greek word in the app to that.

![The headword before and after](img/n60-greek-weight.webp)

| Checked | Result |
|---|---|
| With these two and `renew-bible.patch` laid: types; the whole unit suite; lint; the app's export; the website's build | 0 errors; 20,194 passed, 10 skipped; no error; built; built |
| The card opened at nineteen places, in both English Bibles, at his phone's size (`proof/plain-meaning.mjs`) | Each says what it should: the plain line first and Strong's under it, or Strong's alone. No page error |
| The four lines left out last, looked for in an export that still had them | Found wrong, all four: the proof would catch one that came back |
| `checkMock`, by its pixels, at 390, 800 and 1032 wide, in the dark, on light paper and in Arabic, each on all 22 palettes and looks | Passes |
| The card with the phone's letters half again as large | It grows and holds every word, nothing cut |
| The About page in the app, in English, Arabic, Urdu, Georgian, French and German | The credit stands and reads right |
| Each patch alone on the branch at `b5c7468fd`, with its own tests | 293 and 5 passed |
| All of this folder's patches together there, with the Portuguese Bible's two commands | 0 errors in the types; its tests pass; `apps-compat` still serves every app in readers' hands |

**Not run:** the processor slowed six times, and a real phone.

**Told to the Overseer:** in the Greek of Luke 1:36 the word "cousin" carries the number 04773, with a nought in front, so its card finds no entry. Not mended here.
