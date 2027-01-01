# Today, whole

**For Ven's yes.** One drawing of Today from its picture to its end, and what opens from it, in the design system he said Yes to on January 1, 2027. His notes N33, N34, N5, N21 and N32. Nothing is built.

![Before, after, and after in Light](today.webp)

## What stays

- The picture first, whole. Under it the day and its fast, the greeting, Begin, the saint, the readings. Every card stands under the readings (his word, December 29).
- The first week's card, in the look he said Yes to.

## What changes

| What | Why | What it does for the reader |
|---|---|---|
| **The saint tells his story** (N33). A tap on his icon opens nine cards over the screen, about a minute. A tap goes on, a tap on the left goes back. No clock | "1-10 cards", "similarly to a Instagram story card" | They meet a saint in a minute. What he said stays on Today for the rest of the day |
| **The last button is the reader's own**: his Life by St. Athanasius for the Orthodox, his short life for one who is learning, "What is a monk?" for one who is new | "contextualized to the users personalized options they picked at onboarding" | The next step fits them. The nine cards are the same for all |
| **Nothing stands twice** (N34). "Pray" and "The Church today" are gone: the saint, the fast and the readings were all on the page already | "if it needs to be removed and some parts changed then so be it" | The page is almost a third shorter. One look says what today is |
| **One card asks, never two** | Two could ask for something, one under the other | One next step |
| **A verse to learn is a small lesson** (N32): three marks for where you are, gaps you can tap, one button at a time | "could look way better" | It feels like a step forward, not a form |
| **The last card is one word, with its face** (N5): a line from the reader's own Florilegium. With none, a day in Church history, or a Desert Father | It was a grey box at the foot | They close the page with a word of a Father, and can send it as a picture |
| **The streak says the next step, and one thing to do** (N21). New flames at 14 and 21 days; after 40, a mark at 60, 80, 100, then every 50. In the evening the line by Begin says "keeps your flame lit" | "7 days to 40 days is impractical"; "a visual hood that keeps the user engaged" | The next step is never far. After the prayer it offers the saint, then the Gospel |

![The nine cards](story.webp)

![The streak, the saint's place, the last card, the verse to learn](parts.webp)

## The risk

1. **One icon for the whole story.** There is no second free icon of St. Anthony good enough to stand large: the old fresco's eyes are scratched away. The answer on card 6 stands alone, so the story still turns.
2. **Only St. Anthony's story is written** (`../../saints/story/anthony-the-great.md`), and it still waits for its fresh check. A saint with none opens his page, as today. In 2027 there are 154 days with a saint and his icon: Saint Additions writes them, the great ones first, and another checks each.
3. **"Pray" leaves Today.** A reader who began the midday or the bedtime prayers there finds them in Prayers, one tap away.

## Where each thing is now

| It was | It is |
|---|---|
| Pray: midday, evening, before sleep, the rope | Begin has the hour's prayer. The rest is in Prayers |
| The saint again, with his words | His place under Begin. His words are in his story, or on his page |
| The fast, as marks | The day's line at the top. A tap opens Fasting |
| Read all | A tap on the Epistle or the Gospel begins the day's readings there, the saints' included |
| Listen | The round button beside the readings |
| The evening's streak card | The line by Begin, from 6 PM |
| A day in Church history | The last card, on its day |
| The Nativity Fast's path | The one card that asks. Great Lent's forty days have the same place (N76) |

## For the builder

**To open it:** `git checkout 546fc7b57`, then `git apply --exclude=components/onboarding/WeekCard.tsx docs/plans/update-notes/system/screens/system.patch`, then `git apply docs/plans/update-notes/system/today/today.patch`. Proved: every file comes out as drawn. Where the builder's own pieces already do a thing (`Sheet.tsx`, `useDraggableSheet.ts`, `app/pieces.css`), the builder's stand.

- **New words** stand in one file, `lib/today/newWords.ts`. They go into the 21 catalogs, and the file goes.
- **The story** (`components/today/SaintStory.tsx`, `story.css`) is the system's story, for any saint. A saint's cards are one small file in `lib/today/stories/`. His icon whole, as the system says. His cover as it is: a sharper file only shows the printer's dots.
- **The one card that asks:** the first that stands is seen, the others are hidden by CSS. A hidden one must not count as shown. Better still, ask each in turn and draw one.
- **An old engraving** (52 pictures, ten of their days in January) is bare white paper, the loudest thing on a dark page. It is printed on the look's own paper: a new piece, `.engraved`, and its list, `lib/saints/engravings.ts`. Good for a saint's page too.
- **The two answers under the verse** come where the finger still is. They take no tap for half a second, so "Show the words" tapped twice never answers.
- **The saint's place with no picture** shows the cross, flat. `FacePlate` can stand there once its light is gone.
- **Tests that ask for the old page** change their words: they are listed in `tests.md`.

## What was checked
