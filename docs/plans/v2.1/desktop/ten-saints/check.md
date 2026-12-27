# The ten saints and the share button: the checker's word

**No, until two things are mended: a heading that is untrue on St. Olga's page, and three icons of Mount Athos that our own letter and front page would show.** Everything else looked at so far is right.

Being written. December 27, 2026, by a fresh checker who built none of it and mends nothing. Tree `ce43584416e1ae2ef7cf24cf165ab4650289b3ba`: `main` at `5002467f2` with all of round 2 as it stood at 03:44 UTC.

## The faults

**F1. Three icons held on Mount Athos are not on the heritage list, so they would go out by themselves.** Must be mended.

- **Which:** St. Demetrius (Vatopedi), St. John Climacus (Dionysiou), St. Andrew of Crete (Stavronikita). `public/saints/icons/demetrius-of-thessalonica.jpg`, `john-climacus.jpg`, `andrew-of-crete.jpg`; the holders are named in our own `lib/saints/iconRights.ts`.
- **What happens:** `lib/marketing/heritagePictures.ts` does not name them. The front page's row of the day (`lib/marketing/frontDays.ts`, `frontFace`) and the Sunday letter (`lib/email/saintCard.ts`, `saintCardOf`) leave a picture out only when that list has it. So St. Demetrius stands on the front page on October 26, 2027, St. Andrew on July 4 and St. John on March 30 (thirteen days later for the Old Calendar), and each goes into the letter. The rule (`.claude/rules/posts.md`): works held in Greece and Italy stay in the app, never in a post, a letter or an advert.
- **Mend:** three rows in the list, each with its `why` (more than 60 characters, or `heritagePictures.test.ts` refuses it).
- **See it:** ask `frontDay("2027-10-26")` for its face, and `saintCardOf()` for the three: each gives a picture's address, where St. Justin, who is on the list, gives none.
- **To weigh with it:** the same three were added to `SHAREABLE_ICONS` (`lib/today/saintFaces.ts`), the pictures a reader's own quote card may show. Three of the pictures already on the heritage list are there today, twenty-seven are not.

**F2. St. Olga's page puts an event of 988 "during this saint's life". She reposed in 969.** Must be mended: it is an untrue statement about a saint, in every language, and it contradicts the date on the same page.

- **Where:** her Life, the last list: "Events during this saint's life · 988 · The Baptism of Kievan Rus". The patch adds her to `rel.saints` of `conversion-of-kievan-rus` (`lib/history/events.ts`), and `components/saints/SaintLife.tsx:162` puts that heading (`saints.eventsDuringLife`) over every event that names a saint.
- **Mend:** under that heading, only the events that fall within the saint's years. That heals the older pages too. Or she comes out of `rel.saints` (her name and link in the event's own list of people can stay), and then her web loses St. Vladimir and Sts. Cyril and Methodius by that road.
- **Older, and on the live site today, twelve pages:** Sts. Photius (1054), Maximus, Martin and Sophronius (680 to 681), John of Damascus (787), Theodore the Studite and Aemilian of Cyzicus (843), Cyril and Methodius (988), the Apostle John (about 155), Polycarp (about 180), Theodora the Empress (532 to 537, which is the other Theodora) and Theophan the Recluse (1782, before he was born). St. Eustratius ("about 302" against 303 to 313) is within what "about" allows.

## Point by point

| | Asked | Word |
|---|---|---|
| 1 | The facts in English | **Yes**, but for F2 |
| 2 | The old writers' words | **Yes** |
| 3 | The nine icons | **Yes** as pictures and rights. **No** for F1 |
| 4 | The pages by eye, their days, their books | **Yes**, but for F2 |
| 5 | What changes for everyone | Not yet |
| 6 | Share | Not yet |
| 7 | Beside 2.1 | Not yet |
| 8 | Machines | Types, lint, the unit suite and the build: **yes**. The rest not yet |

### 1. The facts in English

Each entry read sentence by sentence against its own named source and against the Orthodox Church in America, the Church of Greece and the Russian Church's calendar. No wrong fact in the ten. "St." and the pronouns are right.

**Feast days, both calendars:** all eleven agree with the three Churches. The Church of Greece's list has no St. Vladimir on July 15, as the builder's record says.

No sentence of ours frames doctrine: what rests on tradition is given as tradition.

### 2. The old writers' words

All eight books were laid beside the printed page, every word and not samples, and all match.

| Book | Against |
|---|---|
| St. Macrina, all 33 sections | Clarke, 1916, the scan |
| St. Olga and St. Vladimir, whole | Cross, 1930, the scan |
| St. Demetrius | Baring-Gould XI (1898), pp. 165 to 166; Hapgood (1906), pp. 342, 608 to 609 |
| St. Panteleimon | Hapgood, pp. 342, 609; Procopius (1888), pp. 32 to 33 |
| St. John Climacus | The Divine Liturgy (1914), p. 88; Shann (1891), p. 267 |
| Sts. Joachim and Anna | Allies (1898); Salmond (1899); 1914, pp. 109, 110, 155 |
| St. Andrew of Crete | Shann, pp. 267 to 269; Tillyard (1923), p. 22; Littledale (1863), pp. 205 to 207 |

Sts. Charalampus and Blaise have no book.

### 3. The nine icons

Each was laid beside the picture it was cut from. Each is that saint, his or her name read on it where it stands, and each source page gives the rights we claim: public domain on Commons for five, CC0 at the museums of Paris for St. Panteleimon, St. Charalampus, St. Blaise and St. Vladimir. St. Vladimir stands on a calendar icon of July: his name is over him, and the museum's own text puts him on July 15. St. Macrina has no icon.

**Held in Greece, so in the app and never in a post:** St. Demetrius, St. John Climacus, St. Andrew (F1). None is held in Italy.

### 4. The pages, their days, their books

- **English, by eye:** all ten whole at 390 and 1440, and at 360. Right words, right icon, nothing cut.
- **Arabic:** St. John Climacus, Sts. Joachim and Anna. **Russian:** St. Olga, St. Vladimir. **Greek, my choice:** St. Demetrius, St. Charalampus. Each on a phone and a computer. The six entries were read against the English: faithful.
- **Their days:** all eleven at 390 by the New Calendar and by the Old, nine of them on a computer too. Each line stands on its day, with its picture, and opens.
- **Their books:** the Writings of the eight, the Hymns of the four, the Web and Timeline of the seven who have one.
- **The builder's walk, run once, whole:** the pages 80 of 80, the days 88 of 88, the Old Calendar 22 of 22, the books 16 of 16, all 21 languages 420 of 420, the tabs 42 of 42, the month 36 of 36, Share 84 of 84.

### 8. Machines

| | |
|---|---|
| The website's build | builds, 6,932 pages |
| Types | 0 errors |
| Lint | 0 errors |
| The whole unit suite | 19,096 passed, 10 skipped, 0 failed |

## The twelve questions for a priest

**None of them should hold a saint back.** In each the page says nothing untrue meanwhile: what is in question is either left out or given as one account. They stay questions.

## Not checked

A real phone, Safari and Firefox: none here.
