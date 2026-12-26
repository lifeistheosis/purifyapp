# The shop's front page

**Where it stands:** drawn on 2026-12-25, waiting for his yes. Nothing is built, and no app code goes on the branch before 2.1's final build is cut on December 29.

He asked for it on December 23, from a computer: "I'd say also a better front page design for the shop." The idea has his yes already (`docs/plans/his-notes.md`, note 4, December 24): the icon beside the words and the button, with the first pieces and their prices under it on the same screen.

## What is weak today

On a computer the first screen is one icon, with no name, words, price or button. On a phone more than half of the first card is empty, and no price is in sight. Below, eleven pieces are spread over shelves of one or two, one of them sold out, and the set, the shop's one saving, comes four screens down.

| Now | Drawn |
|---|---|
| ![Now](front-page/img/before.jpg) | ![Drawn](front-page/img/after.jpg) |

The same screen of the app, 390 wide. On a computer, 1280 wide:

| Now | Drawn |
|---|---|
| ![Now](front-page/img/before-computer.jpg) | ![Drawn](front-page/img/after-computer.jpg) |

| | Now | Drawn |
|---|---|---|
| Prices on the first screen, the app | none | three |
| Prices on the first screen, a computer | none | three, and the set's |
| The whole page, the app at 390 wide | 4565px | 3013px |
| The whole page, a computer at 1280 wide | 6006px | 2957px |

The whole page on a phone (`front-page/img/before-whole.jpg`, `after-whole.jpg`) and on a computer (`before-computer-whole.jpg`, `after-computer-whole.jpg`), in Arabic (`before-ar.jpg`, `after-ar.jpg`) and on a tablet (`before-tablet.jpg`, `after-tablet.jpg`).

## Each choice

| The choice | Why | What it does for the reader |
|---|---|---|
| The icon beside the words and the button, the first pieces with their prices on the same screen | The idea he said yes to | What is sold, what it costs and where to begin, before anything is touched |
| On a computer the first pieces stand beside the icon, not under it | That screen is wide and short: under it they would fall off its foot | Three prices, and the set, without scrolling |
| No box round it: the icon stands on the page itself, in a soft pool of light | "I don't like the black box square design" (2026-11-22) | The icon is what is looked at. On a phone it is a quarter larger than today |
| "Free shipping over $45" under the title, in place of "Curated Orthodox icons, faithful to the tradition and inspected by hand." | It is what a buyer asks first, and it is read live from the shop's settings. EIKON's own page says much the same as the old line | One question answered at once |
| The name, then the price, then when it comes | Under the name the price stays in sight above the app's bar, on five of the six phones measured | The price is read with the piece |
| The set straight after New in, with a quiet button | It is the shop's one saving, and it was four screens down. One white button a screen | 15% off and free shipping, found |
| Everything for sale on the one page, each kind under its own name: Crosses, Prayer Ropes, Accessories, Flags | The kinds are his (2026-12-18). With ten pieces for sale, a list of kinds with counts and "See all" asks for a tap to see one or two things | The whole shop in one scroll |
| Every picture one size: two across on a phone, four on a computer | "certain parts are extra small and some are extra big" (2026-12-12) | Easy to compare |
| A piece alone in its kind gets a wide plate | A row with a hole looks unfinished | Nothing looks missing |
| Only what can be bought | The sold-out ring held a place a buyer cannot use | No dead end |
| "Last one" and "Only 2 left" beside the price, names and dates whole | They are cut off on phones today | What is left is read before it is gone |
| No stars and no sold counts on this page | Four small lines under each picture crowd a phone. Each piece's own page keeps them | The picture, the name, the price, the day |
| The foot's panels become rows of one tray | They took more than a screen of a phone | Asking for a saint is one short row, not a poster |
| In the apps "Sell on Purify" stays one small line at the very end; the website keeps the whole invitation | His "middle way" of 2026-12-20 (`round-12.md`, item 13) | A buyer is not asked to sell |

**The risk:** someone who buys by the stars and the sold counts meets them one tap later, on the piece's own page. If fewer pieces are opened after it is live, that is the first thing to put back. `node scripts/owner-report.mjs --shop` shows it.

## Every state

- **While the shop is read** (the app, the first time): the words, the button and "New in" stand at once, the light waits where the icon will be, and the pieces' places are held at their real size. Nothing moves when they come.
- **The shop's settings answer last:** the shipping line and the set's price keep their places unseen until then, so no price is shown and then changed.
- **The shop cannot be reached:** the words stay, and the message with "Try again" stands in New in's place.
- **A set short of a piece, a feast coming, Shop by saint, Christmas delivery:** each shows by its own rule, as now.
- **A reader with saved pieces:** "Saved" and how many, at the end of New in's line.
- **A larger shop:** a kind of three or four takes a computer's whole row; past four it shows four and "See all". So the page stays short however the shop grows.
- **No icon for sale:** the words stand alone.
- **Light, and the Plus looks:** the same page in the reader's own colours.

## The build, after his yes and after the 29th

Middling in size, easy, and the risk is low: no price, order, stock or payment is touched.

1. `front-page/held.patch` is the drawing as working code, eight files. It applies as it stands.
2. **The icon's photograph** is drawn wider than its column, which only a cut-out with clear edges allows. A photograph without them is fitted inside the column instead. Try each icon the rule could choose, not only today's.
3. **A signed-in reader** joins "New pieces, by email" with one tap today (`NewPiecesSignup.tsx`). The drawing shows that row to guests alone: the tap comes with it, and a reader already on the list sees no row.
4. **An odd number of short kinds** leaves half a row empty on a computer (today there are four). The last one then takes the whole row.
5. **The words** all exist, but `shop.arrivesShort` and the kinds' names (`shop.shelf.*`) are in English alone. They go into the 20 other languages first.
6. **The other lists** (a kind's page, a search, what is saved) still cut off "Last one" and "Only 2 left" on a phone. The same card mends them.
7. **Thirteen tests** hold today's page by its text and move to the new one, each keeping what it promises: `bonesBeat`, `pieceCarried`, `shopHomeCarry` (2), `shopHomeHold`, `shopHomeUnreachable` (2), `shopScreensHeld` (2), `shopTabs` (2), `noSideStripes` (2, the divider that goes).
8. **What leaves the page** goes to the Vault: the first card, the kinds with their counts, EIKON's door and the two panels at the foot.
9. The app export, the website build, `checkMock` again, and every control tapped as a reader taps it.
10. While there: "We couldn't reach the shop" is still in the old serif.

**Kept for later:** the top changing with the season. His word of 2026-12-11 was to talk it through first (`docs/plans/v2.1/design-batch-2026-12-11.md`, 12). This drawing has the place for it.

## Checked

`node docs/plans/shop/front-page/mock.mjs` draws it again from the app's export, with the live shop's own pieces, prices and photographs. It refuses a picture in the wrong language or with a photograph missing.

- `checkMock` with pixels, 0 failures: 360, 390, 412, 800, 1032 and 1280 wide, each in English and in Arabic, on the seven reading palettes. On all 22 palettes and looks: a phone in English, and 1280 wide in Arabic.
- With a phone's own notch and home bar, all three prices stand clear of the app's bar on five of six phones. On the smallest iPhone (375 by 667) only the icon's does.
- In all 21 languages, at 360, 390 and 1032 wide: no words run past their column, none are cut, and nothing scrolls sideways. The title takes the size its longest word allows. In Georgian on a narrow phone that is small, 17px.
- Nothing moves by more than a pixel when the shop answers, nor when its settings come a second and a half after the pieces: six widths in English and Arabic, a phone in Russian and a computer in German.
- The type check is clean, and the shop's, the languages' and the look's unit tests pass but for the thirteen above.

By eye: every part is the app's own component or made of its pieces, and only the arrangement is new. The icons are the app's. Plus is not mentioned. No word was written for the picture: every line is one the app already has, and the pieces' names, prices and dates are the shop's.

**Not checked:** a real phone, a finger on each control, the website's own build, the picture carried into a piece's page.

In `after-ar.jpg` "Arrives 7 … to 25 …" is half English. That is the missing words of point 5, on the live page too.

## Found on the way, his to settle in the admin

Some pieces say no size: the Vladimir icon, which is shown first, the bracelet, the pendant, the beanie and both prayer ropes. The wall cross says "4.25 x 7.87" and no unit.
