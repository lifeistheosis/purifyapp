# The ten saints in the other twenty languages

**Done on December 27, 2026, and inside `../ten-saints.patch`** (`data/pages/saints.<language>.json`). Four translators wrote them, five languages each. A fresh checker, who translated none of it, read every entry beside the English and against that Church's own pages; 99 lines were mended, and read once more in their places.

| Here | What it is |
|---|---|
| `checked.md` | What the checker found, language by language: each line that changed, why, and what a native reader should look at |
| `notes/` | One page a language: where its translator saw each church word and name, and what stayed in doubt |
| `kit.mjs.txt`, `mend.mjs.txt`, `greatSaintsLanguages.test.ts.txt` | The tools, for the next saints |

**No native Orthodox reader has read any of the twenty.** The checker would sign fourteen now. Six want such a reader first, in this order: Urdu, Nepali, Filipino, Turkish, Georgian, Indonesian (why: the top of `checked.md`).

What is put into each language is small: ten entries of 80 words at most, their epithets, and four bynames. Names stay English, and a witness's own words (the Lives, the hymns) stay in the English they were printed in, as everywhere in the app.

## How, for the next saints

1. A copy of the app (a git worktree) at the branch's head, with the saints in it in English.
2. `kit.mjs.txt`, copied out as a `.mjs` file, does the handwork (its first lines say how; it names its ten saints at the top): `english` writes the words to put into each language, and `glossary` the church words the app already has in each.
3. **Four translators, five languages each,** at high effort, by the brief below: Russian, Ukrainian, Bulgarian, Serbian, Polish; Greek, Romanian, Arabic, Urdu, Turkish; German, French, Italian, Spanish, Portuguese; Georgian, Hungarian, Filipino, Indonesian, Nepali. Each gets its language's part of `docs/plans/v2.1/words/checked.md` and of `checked.md` here: the church words chosen there are the ones to keep.
4. **A fresh checker** who translated none of it, at max effort, reads every entry beside the English: each fact, each church word, each name, and any new label in `lib/i18n/messages/`. The mends are written as a list, `mend.mjs.txt` puts them in, and the checker reads the mended lines again.
5. `check` until it is clean, then `put-in`: the loader (`components/saints/lifeLoaders.ts`) and its test go in. Then the checks of `AGENTS.md`, "Done", and the pages seen in Arabic, Russian and one more language on a phone.

**What a fresh reader finds, and the translator does not:** a right word in the wrong case; "in the arena Lyaeus", read as the arena's name, in three languages; a "his" or "her" that can be another's. One reader for all twenty is worth it, because the same slip comes back in each.

**Read the English for this first, before anybody translates it.** One "He took no payment", right after another man's name, was carried over into seventeen languages, and in three languages with no word for "she" the son died in his mother's place. A name where a "he" or a "she" could be two people's costs one word.

## The brief for a translator

For each of your languages write one file, `data/pages/saints.<lang>.json`, in the shape of `english.json`: the saints by their slug in the same order, and under each exactly the keys the English has. JSON, two spaces, letters written as letters, a newline at the end.

1. **Every fact, and no more.** Nothing added, left out, softened or made stronger. "By the Greek account", "about", "as the Church tells it" stay as doubtful as the English. No praise and no doctrine that is not there.
2. **As the Orthodox faithful of that language say it.** The saint's name, the city, the feast and the Church's words (Great Martyr, Equal to the Apostles, hieromartyr, unmercenary, to repose, relics, myrrh, the Ancestors of God, the Anointing of the Sick, the Great Canon) in the form that language's own Orthodox Church uses, not a word made up from the English, and not the Roman Catholic form where the two differ. Turkish, Urdu, Filipino and Nepali have few Orthodox books of their own: the app's words, and plain ones; never a Muslim term where it would change the meaning. Not sure of a form? Look it up on that Church's own page or calendar, and write down what you looked up.
3. **The app's own words come first** (the glossary): the same church words, the same way of writing "St.", Pascha, Theotokos, numbers and dates.
4. **Plain, natural sentences,** not word for word, in the same number of sentences where that reads well.
5. The epithet keeps its number of parts, parted by ` · `. The byname "Of the Ladder" stands under an English name, so it must read by itself.
6. No em dash and no en dash. Quotation marks as the language writes them.

Nothing sent to the outside names the person, the project or an address. No git command, no builds, no test suite.
