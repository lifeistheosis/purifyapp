# The saints' stories

**Ven, for N33:** "clicking the saint of the day tells its story in a engaging and brief way. 1-10 cards." His Yes to it as drawn: January 1, 2027, 23:54 UTC. On January 2: everything into the build. So the next stories are written for the days just ahead, one after another, until a saint answers the tap on as many days as can be.

Each saint has two files here: `<slug>.json`, the cards as the app takes them, and `<slug>.md`, the same words with their sources.

## The form

1. **One to ten cards.** As many as we truly know, and no more: for a saint of whom only the name and the day are known, one or two.
2. **One moment to a card,** 45 words at most, in the present tense, in words a child of twelve knows.
3. **The first card gives a reason to tap,** and its first sentence stands alone under the saint's name on Today. **The last leaves one thing,** in the saint's own words where we have them, or the Church's hymn, or Scripture.
4. **Every fact has its source beside it** in the paper. Words in quotation marks are exact, and end as the book ends them. Where the whole saying fits, it stands whole. A cut shows three dots, and never takes away the reason of what is said. Each quotation names its place (`cite`), and the app writes its line under it.
5. **What the Church hands down without a record** is told as that: "The Church tells that ..."
6. **A death is named,** never shown or dwelt on.
7. **Between the first card and the last** a card may take one scene from the shelf by its word, each once in a story. A card that is one quotation alone stands alone.
8. **No lesson from us.** The saint says it.

## The sources

- **The facts:** a canonical Orthodox Church's own page for the day, first [the Orthodox Church in America](https://www.oca.org/saints/lives). Its facts are told in our own words, and its sentences are not copied. Beside it, where the app has one, the oldest text: a Life, an Act, the saint's own letters, Scripture.
- **The quotations:** only from a text the app carries, so that the reader can open it at the place.
- **Where two sources differ,** the card says less, and the paper says how they differ.

## How one is made

1. Write the cards (`<slug>.json`) and the table of facts (`<slug>.md`).
2. `node docs/plans/update-notes/saints/story/check.mjs --write <slug>` writes the words into the paper with the app's own line under each quotation, and holds every quotation to its book, letter by letter. It finds no fault.
3. One who did not write it holds each card to its sources, mends what is not so, and reads the mended cards once more. His word stands at the head of the paper.
4. It goes into the app (`lib/today/stories/`), with the three doors after the last card: for someone Orthodox, for someone learning, for someone new.
