# Discover, Search and Find a parish

Notes N26, N30, N18, N28, N29, in that order. Built straight on the branch (`../all-in.md`). Each page has its reasons, what was measured, and at the end his note line by line.

## Discover (N26, N30)

![Android 123 beside the new page](discover.webp)

**What it is.** One great picture from the top of the screen, and under it a wall of windows, three across. The last door is the smallest. Ten of the twelve doors stand on the first screen of his phone, and the tops of the last two show over the tab bar. The page is 1,230 points high where it was 2,743.

| Choice | Why |
|---|---|
| A great picture and a wall of arches | A church's icon screen answers "where do I go" the same way: one great image, and rows of arches. Nobody else's app has this shape, and it is ours by right |
| Three across | The whole of Discover is found at once. Four wide pictures filled the screen, and eight doors stood under them |
| Each drawing is cut at its own subject: the lamp, the book, one window of the four | A third of a screen is small. A drawing only made smaller says nothing. His twelve drawings are the same files, with the light they were given |
| Size goes by the reader's own order | The first door is the great one and the last the smallest, whatever they are. Arrange sections decides both |
| Find a parish last and smallest (N30) | "it's less of a priority then the other buttons". It is a third of the width, and lower than the windows |
| A half circle over a card's own two corners | The window is ours, the corners are every card's |
| The great picture melts into the page, and the bar lies clear over it | No box at the top. In a light look the bar is solid, as it was |
| Only the great picture moves with the finger, slowly, and with a transform | Rows that moved with the scroll stuttered on his phone. With motion off nothing moves |
| The names alone for an Orthodox reader, a line under each for everyone else | His word of December 24. It holds from the first paint |

**In the code.** `components/discover/DoorWall.tsx` and `door-wall.css` beside it, `lib/discover/doorWall.ts` (which place a door has, and where its drawing is cut). A computer keeps its grid (`DoorTiles.tsx`). `loading.tsx` holds the wall's own shape.

**Each door carries its picture** under the key `place:<door>` (`carryKey`, `lib/art/art.ts`). A page whose head shows the same drawing takes it with `data-carry-into={carryKey("saints")}`, and the window grows into the head.

**Proved.** 22 looks with pixels, every word of them over its rule. 21 languages at 360 and 390 wide, each name and line whole. Arabic, the largest letters (two across then), strong contrast, motion off. 360 to 1,024 wide, and a phone on its side. Held, moved and arranged by a finger (63 checks). On a processor six times slower it opens as Android 123 does, and the scroll loses no frame.

### His notes, line by line

| Note | Line | |
|---|---|---|
| N26 | Testers find it too dark | Done: the drawings' light, his Yes of January 1, and now the bright middle of each stands in its window |
| N26 | "it's fits the purify aesthetic" | Kept: the same twelve drawings |
| N26 | Claude's idea: gold, a glow, dawn color | Not done, on purpose: no glow is his rule, and he kept the drawings |
| N26 | Four wide cards fill the screen, and what is under them needs a long scroll | Done |
| N26 | His word of December 27: "just looks too cramped in" | Done: 13 points between the windows, 21 at the sides, and nothing else on the page |
| N30 | Find a parish smaller than the others | Done: the smallest door, and the last |
