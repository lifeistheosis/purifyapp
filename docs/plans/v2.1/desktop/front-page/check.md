# The front page, checked by someone who built none of it

**May it go live: not yet. The word is no for the tree `7a09f2496fbb29f530d8e7a3c3d966902e100212`, because of one dead button on the first screen (fault 1).**

**The check is not finished.** It stopped at 07:35 UTC on December 27, 2026, at the overseer's word, to spare the week's limit, and goes on from January 1, 2027, 08:00 UTC. The words and the pictures are checked, the looks for the most part, the rest hardly. So mending fault 1 does not turn this into a yes: "Not looked at yet", below, comes first.

I made that tree myself with `scripts/overseer/round.mjs`, and it came out the same to the letter. At 07:09 UTC the round had become `71f1c296f94880256c42193ad364767aad619944`: 28 files of round 2 differ (billing, a reader's name, the shop's reviews, campaigns), and none of the front page's 110. I walked the first one alone.

## The ten points

| | Point | So far |
|---|---|---|
| 1 | Every word and every fact | Read line by line. One wrong number (fault 2), nothing else wrong. What his priest may want to weigh stands below |
| 2 | Every picture, by its file | **Yes.** None that stands on the page is on either list of works held in Greece or Italy. Three small ends are open |
| 3 | With my own eyes | Good so far: measured at every width asked, looked at by eye at about half of them |
| 4 | How it moves | **Not checked**, but for one thing: without its script every word and picture is there |
| 5 | What is lost against today | Begun (the table below). Speed, the search engine's walk and what is counted: **not checked** |
| 6 | Who meets it | **Not checked.** I pressed no link but the arrow and the logo |
| 7 | The numbers it shows | **Not checked** |
| 8 | 21 languages | Eight measured, thirteen not. The Church's lines are marked as English and stand right among Arabic: yes |
| 9 | Its tests | **Not checked.** Nothing holds the arrow |
| 10 | The apps in readers' hands | **Not checked** |

## Faults, worst first

### 1. The round arrow under the opening does nothing (tablet, computer, a phone on its side)

- **Where:** `components/marketing/front/OpeningArrow.tsx`, line 31. It looks for an element named `path-pray`. The prayer rope that bore that name is gone, and the first piece is named `path-apostles` now.
- **What happens:** pressed with the mouse, or with Enter from the keyboard, the page stays where it is. At 1440 x 900, 820 x 1180 and 844 x 390, both ways: scroll 0 before, 0 after.
- **What should:** it brings the first piece, "Where did the Church of the Apostles go?". Today's live page has an arrow in the same place, and it works.
- **See it again:** `node checks/checker/arrow.mjs <website>`, or open the front page at 1440 x 900 and click the round arrow at the foot of the picture.
- **No test holds it.** All tests pass with the arrow dead.

### 2. In Greek the verse over the door has the number of another verse

- **Where:** `lib/marketing/frontPath.ts`, `PATH_COME.said`, which names Arabic alone.
- **What happens:** the Greek page says "Έρχεσθε και ίδετε." and "Κατά Ιωάννην 1:39". In the Patriarchal text, which is the Greek Bible of this site (`public/bibles/grc-lxx-patriarchal/john.json`), those words are verse 40, and verse 39 is "They said to him, Rabbi, where do you stay?".
- **What should:** 1:40 in Greek, the way Arabic already has its own 1:46.
- **See it again:** the front page with the cookie `purify_locale=el`, at its end. The page's own test knows of it: it lets Greek alone be one verse off.

### 3. Small: in the 20 other languages, some English is not marked as English

- **Where:** `components/marketing/front/path/PathDiscover.tsx`, line 163 (the names of the wall's 20 saints, which only a screen reader hears); `PathRead.tsx` (St. John Chrysostom's name and the homily's title); the words for the pictures of the chalice (`PathLearn.tsx`), the chanters (`PathSing.tsx`) and the door (`PathClose.tsx`).
- **What happens:** a screen reader set to Arabic or Russian reads them with that language's sounds.
- **What should:** `lang="en"`, as the Church's lines, the psalm, the verses and Chrysostom's words have it already.
- **See it again:** `node checks/checker/lang.mjs <website> ar 390x844`: each comes out as "UNMARKED".
- Better than today's page, where nearly every word under the opening is English in every language, and unmarked. Not a reason to hold the page back.

## For his priest and for Edgar: not faults, but better known before than after

1. **St. Ignatius "learned from the Apostle John himself"** rests on later tradition (the Martyrdom of Ignatius, St. Jerome's Chronicle), not on his own letters or on Eusebius. For St. Polycarp the witness is early: St. Irenaeus, who heard him. The site's page on St. Ignatius already calls him a disciple of the Apostle John.
2. **The only door about the bishops' lines is Constantinople's:** "From Bartholomew back to Christ", under a question about the whole Church. Our own rule says that the lines stand together, by age and never by rank. Another of the four Churches could ask why hers is not there. Once note 72's twelve lines are live, a door to all of them would answer it.
3. **"and other lands"** leaves the Churches of Poland, of Albania, and of the Czech Lands and Slovakia unnamed. And the page in Ukrainian names Russia, and Ukraine nowhere.
4. **"the saints of every century since":** the library has saints of every century from the 1st to the 21st. By my count it has none with works of their own to read for the 15th, 17th and 21st. The sentence says "Read them", and no door to St. Ignatius's letters stands beside it.
5. **The lines about the Church are in English in all 20 other languages** until the priest has answered. If the page goes live on his word before they are translated, every one of those pages speaks two languages.
6. **Two icons on the wall, St. Spyridon and St. Anthony:** Wikimedia Commons marks the photographs as free in Lebanon and asks for the photographer's name, while Wikidata lists the same ones as CC BY-SA 4.0. Both are book covers on the site today. If our credits do not name the photographer, they should.

## Proved, so that nobody does it twice

**The words**

- **The four bishops of today,** each read on his own Church's site on December 27, 2026: Theophilos III of Jerusalem (Christmas message, December 24, 2026), John X of Antioch (news of December 20, 2026), Theodoros II of Alexandria (news of December 18, 2026), Bartholomew of Constantinople (December 24, 2026).
- **St. Justin:** the First Apology is addressed to Antoninus Pius, a pagan emperor, and its chapter 67 tells of the assembly "on the day called Sunday". About the year 155 is right.
- **St. John Chrysostom on John 1:1-5:** each of the five words against the named edition: homilies 2, 4, 5 and 5 at New Advent, and the last one word for word at CCEL.
- **The verses:** John 1:1-5 letter by letter in the page as served against the King James text; John 1:39 and Psalm 136:1 too. Psalm 135 is the Septuagint's number for it, and its words are those the recording sings. "Come and see" is said to two everywhere but in Arabic, where it is said to one and is rightly 1:46.
- **The wall:** the 20 names, centuries and places agree with the saints' own pages.
- **The day** under the opening is the same as on today's page: Sunday, December 27, St. Stephen, Galatians 1:11-19, Matthew 2:13-23.
- **Every new line** exists in all 21 languages. Title, description and the words for sharing are the same as today.

**The pictures**

- Every picture that the page asks for at 390, 820 and 1440 wide was held against both lists, `lib/marketing/heritagePictures.ts` and the longer one in `docs/plans/saints/heritage-list/`. The only one on a list is `/audio/ambience/sea.jpg`, which the site's sound player fetches and nobody sees.
- Whom each shows and where it is kept: Christ, the Vysotsky row, Tretyakov Gallery. St. James, State Russian Museum. St. Mark, Museum of Christian Culture, St. Petersburg. Sts. Peter, Andrew, John, Paul, John Chrysostom, Basil, Gregory and Nicholas, the Kirillo-Belozersk row of 1497. St. Clement, St. Sophia, Kyiv. The Theotokos of Vladimir, Tretyakov. St. Luke, a private collection in the Netherlands. Sts. Spyridon and Anthony, Lebanon. Sts. Polycarp and Meletius, Staro Nagoričane. Sts. Philip, Eustathius and Tarasius, Ohrid. St. Arsenius, Istanbul. St. Athanasius, Sofia. St. Gregory Palamas, Pushkin Museum. St. Gregory of Nyssa, Vatican Library. St. Mary Magdalene, Clinton. St. Seraphim, a private collection. The chalice, Walters Art Museum 57.636, and the evangelist, Cleveland 1942.1512, both CC0. The Twelve, Pushkin Museum.
- All 20 faces of the wall were looked at: about 13 are named by their own inscription, the others by the museum's or the church's record.
- The words for a blind reader are true to each picture. An icon with its name beside it has none, which is right.
- The picture for sharing is the same file as today's, the logo alone.
- **The saint of the day:** the first day on which his icon would be one of the longer list's is March 11, 2027 (St. Sophronius), and the same is true of today's page. `heritage-list.patch` mends both.

**The looks**

- **Nothing cut, laid over, outside the window or under the bar,** measured with less motion in English and Arabic at 320, 360, 390 and 430 wide, a phone on its side, 768, 820 and 1024 upright, 1024 x 600, 1280 x 560, 1280 x 720, 1440, 1920 and 2560; and as it moves at 1024 x 600, 1280 x 620, 1280 x 720, 1366 x 625 and 1440.
- **200% and 400% zoom** (720 x 450, 640 x 400, 320 x 256) in English, Arabic, German, Georgian, Hungarian and Nepali: clean, but for one Georgian line of the site's own menu words, 6 px too long at 400%. It is none of this page's words.
- **Letters at 20 px in the browser's settings:** clean. At 24 px on a 1024 x 600 window the piece of the app ends 32 px under the window's edge.
- **In German, Hungarian and Greek at 1024 x 600** the box of the app's sentence and the box of the big "5.0" meet by 8 px. In German, which I looked at, the letters do not touch.
- **By eye, good:** 390 in English and Urdu, 844 x 390, 820, 1024 x 600 in German, 1280 x 720, 1440 in English and Arabic, 2560.
- **The palettes:** the page is the same night on all of them, to the pixel, also for a reader who comes from the Bible by the logo while wearing one (default, candlelight, monastery, parchment, black, councils, cappadocian and forest, at 1440).
- **The words over the door** are easy to read in all 21 languages at 1024, 1100, 1280 and 1440: 8.4 to 1 at the worst.
- **Without its script,** at 390 and 1440: every word and every picture is there.
- The wall runs out over the window's edge, and its last column is cut there. The builder names it, and Edgar said yes to it so.
- The one error in the browser's log, a 404 from `/api/campaigns/open`, is on today's page too.

## What is lost against today's page, as far as I got

| Today | On the new page |
|---|---|
| "Why Purify", four pillars with their sentences | Learn, Sing, Read and Discover stand in their place. Prayer and the calendar have no piece: only the bar, and the day under the opening |
| The two stores, the stars, a reader's words | Kept, and larger |
| Nahum 1:7, with its door into the Bible | Gone. John 1:1-5 stands there |
| "Begin where you stand", eight doors | Kept: the Gospel of John, the saints, St. John Chrysostom. Gone from the page: the Psalter, the calendar, today's prayers, morning prayers, the Jesus Prayer. The bar has Prayers, Bible and Calendar |
| "Paths to walk", three cards | Kept: the Gospel with Chrysostom. Gone: Great Lent with the Fathers, and Learn the Jesus Prayer |
| "What we are made of", a paragraph and six facts | Gone: the whole canon, the Greek New Testament word by word, the commentary, daily prayer, both calendars, no ads and no tracking. Whether another page says all of it: not looked at |
| "Open Purify" at the end | Kept, under "Come and see" |
| A round arrow that leads through the whole page and back to the top | Only under the opening, and dead (fault 1) |

New on it: the four Apostles, their Churches and the bishop each has today; two doors to a parish and to a first Liturgy. On a phone of 390 x 844 it is eight and a half screens long (7222 px), where today's is five (4256 px). The page's own text weighs a little less than today's (209 KB against 214).

## Not looked at yet, in the order of the brief

1. **Words:** which Bible a Greek reader gets at `/bible/john/1`, and so whether verse 40 is what stands there. No native reader has read the names in the 20 languages: `names.md` says which forms were found nowhere.
2. **Pictures:** whether today's page fetches the sound player's picture of the sea too; whether our credits name the photographer of St. Spyridon and St. Anthony; whether the soft white shine round "Life", in the phone, is how the app's own page looks, since no glow is allowed.
3. **Looks:** by eye at 360, 430, 768, 1024 upright, 1920 and 200% zoom; today's page beside it, piece by piece; how much of a face the wall's edge cuts at each width; the palettes on a phone, coming by a link.
4. **Movement, all of it:** a finger, a wheel, a trackpad's glide, PageDown, Space, Tab and back; the processor four times slower, and whether a visitor would mind; the script late or failing half way; away and back.
5. **Search engine, weight, counting:** the one heading, the languages, the structured data and what the server sends, against today's; `scripts/search-engine-walk.mjs`; the speed on a slow phone; what is counted today; that the canonical address is purifyapp.net once the site has its address (my build had none set).
6. **Who meets it, all of it:** the right store on an iPhone, an Android phone and a computer; a returning reader, one signed in, one with Plus; "Open Purify"; the search and the languages in the bar; every link once.
7. **The numbers, all of it:** one source missing, both missing, an old one. My build had no key, so it showed the numbers kept in the code, of October 18, 2026, where today's live page has a reading of December 12, 2026.
8. **Languages:** Bulgarian, Spanish, Filipino, French, Indonesian, Italian, Polish, Portuguese, Romanian, Russian, Serbian, Turkish and Ukrainian at 320, 390 and 1440; Greek at all three too; Urdu at 320, German at 390, Hungarian at 390 and 1440.
9. **Its tests, all of it:** break what each new one holds.
10. **The apps, all of it:** `scripts/apps-compat.mjs`, the changed routes, and one Android export.
11. **What cannot be done from here:** a real phone, Safari, and a real screen reader.

## How to go on

- Make the tree of that day, and name its id: `node scripts/overseer/round.mjs docs/plans/v2.1/desktop/front-page/round.json --at ../front-page-round`, then `cp -al` the node_modules into it. There: `node scripts/gate/website.mjs build`, then `start --port 3100`.
- First the three faults, then the list above. Of what is proved, only what the mended patch touches needs a second look, and round 2's files under it have their own checkers.
- A language is the cookie `purify_locale`. Wait for the page's `load`, never for a quiet network.
- My tools are in `checks/checker/` (each says in its first line how it is run; `OUT` names the folder for pictures): `audit` finds what is cut, laid over or outside; `walk` photographs the page step by step, and `sheet.py` lays the pictures on one sheet; `pics` and `barred.py` hold every picture against both lists; `alts` and `lang` say what a screen reader is told; `overpic` measures words over a picture; `via` comes from the Bible wearing a palette; `bare` looks without the script; `arrow` presses the arrow.
- The faults were not sent to the builder yet: they go to it in one piece on January 1.
