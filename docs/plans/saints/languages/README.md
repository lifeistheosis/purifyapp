# The ten saints in the other twenty languages

**Not begun; the section's next job.** The ten are whole in English. The app's own words came first and are done (`docs/plans/v2.1/words/README.md`). Give each translator its language's part of `docs/plans/v2.1/words/checked.md`: the church words chosen there are the ones to keep. Until it is done, a reader in another language sees the ten entries in English under the app's own notice, as with any page not yet put into their language. The ten do not land before it.

What is put into each language is small: ten entries of 80 words at most, their epithets, and four bynames. Names stay English, and a witness's own words (the Lives, the hymns) stay in the English they were printed in, as everywhere in the app.

## How

1. A copy of the app (a git worktree) at the branch's head, with `git apply --3way docs/plans/saints/ten-saints.patch`.
2. `kit.mjs.txt` beside this page, copied out as a `.mjs` file, does the handwork (its first lines say how): `english` writes the words to put into each language, and `glossary` the church words the app already has in each.
3. **Four translators, five languages each,** at high effort, by the brief below: Russian, Ukrainian, Bulgarian, Serbian, Polish; Greek, Romanian, Arabic, Urdu, Turkish; German, French, Italian, Spanish, Portuguese; Georgian, Hungarian, Filipino, Indonesian, Nepali.
4. **A fresh checker** who translated none of it, at max effort, reads every entry beside the English: each fact, each church word, each name. The one new label too, `saints.movableFeast.fourthSundayOfLent` in `lib/i18n/messages/`, written in all twenty by the one who built the patch, after the second and fifth Sundays beside it.
5. `check` until it is clean, then `put-in`: the loader (`components/saints/lifeLoaders.ts`) and its test go in. Then the checks of `AGENTS.md`, "Done", and the pages seen in Arabic, Russian and one more language on a phone.
6. The patch is made again, and takes the place of the old one.

## The brief for a translator

For each of your languages write one file, `data/pages/saints.<lang>.json`, in the shape of `english.json`: the saints by their slug in the same order, and under each exactly the keys the English has. JSON, two spaces, letters written as letters, a newline at the end.

1. **Every fact, and no more.** Nothing added, left out, softened or made stronger. "By the Greek account", "about", "as the Church tells it" stay as doubtful as the English. No praise and no doctrine that is not there.
2. **As the Orthodox faithful of that language say it.** The saint's name, the city, the feast and the Church's words (Great Martyr, Equal to the Apostles, hieromartyr, unmercenary, to repose, relics, myrrh, the Ancestors of God, the Anointing of the Sick, the Great Canon) in the form that language's own Orthodox Church uses, not a word made up from the English, and not the Roman Catholic form where the two differ. Turkish, Urdu, Filipino and Nepali have few Orthodox books of their own: the app's words, and plain ones; never a Muslim term where it would change the meaning. Not sure of a form? Look it up on that Church's own page or calendar, and write down what you looked up.
3. **The app's own words come first** (the glossary): the same church words, the same way of writing "St.", Pascha, Theotokos, numbers and dates.
4. **Plain, natural sentences,** not word for word, in the same number of sentences where that reads well.
5. The epithet keeps its number of parts, parted by ` · `. The byname "Of the Ladder" stands under an English name, so it must read by itself.
6. No em dash and no en dash. Quotation marks as the language writes them.

Nothing sent to the outside names the person, the project or an address. No git command, no builds, no test suite.
