# Patches for the saints' pages, each with its source

Each is its own file, made over the branch and over `origin/main`, and tested on both with `git apply --check`. None is applied. After a patch goes in, `node scripts/page-dates.mjs` gives the page its new day: the push guard asks for it on a push to `main`.

## St. Seraphim of Sarov, January 2

**`seraphim.patch`: one sentence in `lib/saints/saints.ts`.**

| The page says | It should say | Source |
|---|---|---|
| "At nineteen he entered the Sarov hermitage and was tonsured Seraphim, 'fiery one.'" | "He came to the Sarov monastery on November 20, 1778, served there eight years as a novice, and was then tonsured with the name Seraphim, 'fiery one.'" | [oca.org, January 2](https://www.oca.org/saints/all-lives/2027/01/02): he came to Sarov on November 20, 1778, and "after eight years as a novice at the Sarov monastery, Prochorus was tonsured with the name Seraphim" |

Looked for elsewhere: the slip stands in this one sentence. His short text, the calendar's line on January 2 and on July 19, the cards and the day's message do not say it. The German life says that he entered at nineteen and received the name later, which agrees with the year of birth it gives; the next patch mends both. No other language has a life of him.

**`seraphim-more.patch`: the rest of his page, over the first.** The Church's page tells these otherwise. It can go in with the first or wait.

| The page says | It should say | Source |
|---|---|---|
| Born July 19, 1759 | July 19, **1754** | oca.org, January 2. The Russian Church kept the 250th year of his birth in 2004 ([Vesti, August 1, 2004](https://www.vesti.ru/article/2349846)). Some books say 1759 |
| "An apparition of the Theotokos in his youth confirmed his calling" | She came to him in a dream when he lay ill as a boy, and promised to heal him | oca.org, January 2 |
| A hermit for sixteen years, six miles away | Fifteen years, three and a half miles away | the same |
| He read "the Scriptures from cover to cover each week" | The whole New Testament each week | the same |
| A thousand nights on a granite rock | A thousand days and nights, on a great rock in the forest and a small one in his cell | the same |
| "A band of robbers" | Three. He asked that they not be punished | the same |
| "Fifteen years of total enclosure and silence" | In 1810 he shut himself in his cell, after five years let the monks in and kept silence, and on November 25, 1825 the Theotokos told him to end it | the same |
| The Conversation is "the most famous Russian Orthodox spiritual text of the nineteenth century" | It was written down by Motovilov, and found and printed in 1903. The claim is dropped: no source measures it | the same |
| "The candle still burning beside him" | On his knees before an icon of the Mother of God, his arms crossed on his chest | the same |
| German: born 1759, entered at nineteen | Born 1754, entered on November 20, 1778 | the same |

With both in, the saints', the search engines' and Today's unit tests passed: 94 files, 2,727 tests (January 1, 14:55 UTC).
