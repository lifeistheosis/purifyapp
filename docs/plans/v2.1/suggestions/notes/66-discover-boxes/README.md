# 66. Discover's boxes, with the words inside

**State, December 27, 02:37 UTC: his pick is B.** His words in the Overseer's chat, with all three before him on a phone (`ways.jpg`) and on a computer (`computer-ways.jpg`): "b for discovers design". So B stands on both: one across on a phone, three across on a computer. (The Overseer had advised A on a computer; he chose B.) The profile's builder builds it after the notifications, into `../../../desktop/discover/`, for the website's round 2. A and C go to the Vault.

His words, on a picture of Discover in the app: "For this section, can you remove the text for Orthodox Christians, but for everyone else, either inquiring or part of a different faith, put the text in the box and then make the box bigger rather than under. and make the text that explains it super simplified. So it's not too big." Then: "For the discover, let's do variant designs because just looks too cramped in."

## What is settled

- **An Orthodox reader sees no line,** as today (`saidOrthodox`, `lib/onboarding/readerType.ts`). Everyone else does, a visitor who has said nothing included.
- **The line stands in the box,** under the name, and the box is bigger.
- **Twelve lines, two to four words each:**

| Door | Line |
|---|---|
| Saints | Lives and writings |
| Reading | Great Christian books |
| Orthodox History | From Christ to today |
| Councils | When bishops met |
| Theology | The faith, explained |
| Chants | Hear the hymns |
| Calendar | Feasts and fasts |
| Walkthroughs | The Bible, explained |
| Shop | Icons and crosses |
| Community | Talk about the faith |
| New here? Start here | Seven small steps |
| Find a parish | A church near you |

## The three ways (`ways.jpg`; B by itself in `b.jpg`)

| Way | What it is | Whole doors on the first screen of a phone | The page's length, today 1648 |
|---|---|---|---|
| A | Two across, taller boxes | Four | 1741 |
| **B** | **One across, a wide picture each** | Three | 2316 |
| C | One wide, then two, and again | Three | 2047 |

**Why B:** he said it looks cramped, and B is the only one that ends it: one picture, one name and one line at a time, with room for the longest language. **Its risk:** a longer page, and three doors on the first screen in place of six. A reader's own order (Arrange) puts what they use first.

`checkMock` passes on all three, on the seven palettes. By eye: 390 wide on each, B also at 360, in Arabic, and at 1440 in the app's frame.

## For the build

- `ways.patch` holds the three with a switch for looking at them (`?doors=a`, `b` or `c`). The build keeps the one he picks and takes the switch out.
- The twelve lines are in English alone. The other 20 languages come in the same commit (`discover.tile.*`, `community.subtitle`).
- **A on a computer** is four across, each box 283 by 354 at 1440: every name on one line at 1024, 1440 and 1920, and `checkMock` with pixels passes at 1440 and 1024 (December 27).
- **On a computer** B is three across, the words inside too, where today it is four across with the words under (`computer.jpg`, sent to him at 23:35 UTC with the rest). A tile is 385 by 217 at 1440 and 285 by 160 at 1024. `checkMock` with pixels passes at both on the app's own palette; every tile keeps its dark ground on the others. `computer.mjs` takes the pictures again.
- Not looked at: B on the Light palette by eye, and the website's Discover in a phone's browser.
- No unit test fails with the three ways laid on (18,847 tests, December 26, 23:20 UTC). ESLint has one error in `components/discover/DoorTiles.tsx`, `react-hooks/set-state-in-effect`: see whether it stands there today or came with the switch.
- What reads the tiles: `lib/discover/__tests__/` (`doorGrid`, `gallery`, `doorOrder`), `lib/art/__tests__/art.test.ts`, `scripts/export-walk.mjs`, sections 20, 25 and 45. The record of the pictures: `docs/plans/v2.1/discover-pictures.md`.
- The ways he does not pick go to the Vault.

## Risk

Low. One screen, and no address, no data and no reader's order changes.
