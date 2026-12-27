# Kept: what he did not take

December 26 and 27, 2026. All of them stood on his private page, one tap away. He took four Apostles, one phone and the church (December 27, 03:16 UTC). Nothing is wrong with these: each is whole, drawn in code or made with our own tools, and could stand somewhere else.

![](../a.jpg)

![](../b.jpg)

![](../door.jpg)

| What | Why it is kept |
|---|---|
| **The names** (`look=1`, `PathNames.tsx`) | Our own pick at first: a line anyone can check, begun with Jesus Christ at his word. It suits the page of the line itself, or a share picture |
| **The years** (`look=2`, `PathYears.tsx`) | The Church's history in six dates, each with its own page. It suits History, or a post |
| **The Our Father** (`look=3`, `PathOurFather.tsx`) | The one prayer every visitor knows. It suits a first visit |
| **Three phones** (`look=2`) and **front and side** (`look=3`) | The phone turned to its side was drawn for these alone (`../phone/side.webp`). They suit a release's pictures |
| **The door alone** (`door=night`; `../door/door-alone.webp`) | The quiet form of his own picture, for wherever the church would say too much |

"Four Apostles" in words alone is kept beside this (`README.md`).

## What each would want, if it is ever built

| What | It needs | How it comes in, as planned |
|---|---|---|
| **The names** | His priest's yes to Christ first, or the fallback (`called`), which is drawn. `PathNames.tsx` on the list in `serverWords.test.ts`, as `PathClose.tsx` is | From the top down, in the order of the line: His name first and alone, then St. Andrew, then name after name into the dark and out of it, to today. 40 ms apart, all there within a second and a half |
| **The years** | The dot. Each link its 44 in its classes, where the test looks. "c." from the event's own date. The same list as above for `PathYears.tsx` | From the top down, 80 ms apart, today last |
| **The Our Father** | It follows the English the reader has picked (`usePrayerEnglish`, or `useModernRule`) and, in German, our German prayer book (`morning.de.json`) with line breaks of its own. The priest reads "The prayer every Christian knows." | Line after line, as it is prayed. The first two are white: how the others turn white is still to be made, by the scroll and never by a clock |
| **Three phones** | `front` with St. Paul, the Gospel and Pentecost. A section of its own, under the words' one place | On a computer they rise with the scroll, one a little after the other. On a phone they come from the side the thumb swipes to |
| **Front and side** | `front` with the Gospel, `side` with St. Paul | Both rise with the scroll, the one on its side a little later |
| **The door alone** | `door-night.v2`, its WebP cut again with `floor` (`door/grain.py`), or its dark is darker than the page's | Out of the dark, slowly, as the church does |

**In every language:**

| What | New | There already |
|---|---|---|
| The names | The question, "She never left.", and "The Orthodox Church is that same Church, continued to this day." | "Apostolic succession", "Called by", "Jesus Christ", "Today" (`study.history.succession.*`). The small line under the names is the first sentence of `study.history.succession.lede`: cut it from each language's own |
| The years | The same three | "The Church's history" (`onboard.day1.history.title`), "Today", "Find a parish" (`parishes.title`) |
| The Our Father | "The prayer every Christian knows.", "The Lord's Prayer" | "Pray.", "Morning prayers" (`prayers.rule.morning.title`) |

- **The twenty names that show are written in every language, with a source for each** (the Overseer, December 26, 23:44 UTC). They are Andrew the Apostle, Stachys the Apostle, Onesimos, Polycarp I, Plutarch, Sedekion, Diogenes, Eleutherios, Felix and Polycarp II, then Meletios IV, Gregory VII, Constantine VI, Basil III, Photios II, Benjamin, Maximos V, Athenagoras, Dimitrios and Bartholomew. With them go "St.", "1st century" and how each language numbers its patriarchs. None of it is in the catalogs: Andrew and Bartholomew stand there inside sentences alone, in another case. They are kept where the line's own page can use them too (note 73), so that a name is written one way on both.
- **The years:** their five sentences are the same question, and larger: ask before building. "St Herman" gets its dot, in History's own words (`lib/history/events.ts`) or on that page alone.
- In the drawing the twenty names, the years' sentences and the prayer (but for German) stand in English for everyone.

**The tests that fall with them:** `lib/ui/__tests__/touchTargets.test.ts` (The years: the years' links); `lib/prayers/__tests__/modernPlaces.test.ts` (The Our Father: the prayer does not follow the reader's English).
