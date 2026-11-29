# The pricing cards, redrawn (2.0)

His word, 2026-11-28, on the plans page (`/premium`): "when everything is finished lets go over a design revamp specifically for this part on this screen". His calls, 2026-11-29, on the choices put to him: short cards and one place to compare; Studio Audio off the cards until it ships. Prices, trial and terms do not change: they are his alone (AGENTS.md, stop conditions), and every figure stays the checkout's own (`lib/premium/plans.ts`).

## What was wrong, read off the page as it stands

- The Plus card ran to thirteen features, each with two or three lines under it. Free and Pro stood beside it, stretched to its height, with most of their length empty.
- The price and the button were 700 pixels apart on Plus: the decision sat above the fold, the way to act on it far below.
- The free list stood twice on one screen: in the Free card and again in "Free, and always" under the cards (his rule of each thing once on a screen, 2026-11-22).
- Pro sold Studio Audio, marked Coming soon, as a reason to pay.

## The design, and why

| Choice | Why | What it does for the reader |
| --- | --- | --- |
| A Monthly or Yearly switch above the three cards | One price per card, read at a glance; the yearly figure was a small second line on each card | They compare like with like and choose the period once |
| Three cards of one build: name, line, price, the button under the price, then four reasons | The cards come out the same height with no empty length, and the button stands where the decision is made | The choice and the action are on one screen, on a phone too |
| Plus keeps its trial line under its price, in both periods | It says the yearly saving and the free days once, truthfully ("on a first subscription"); no second copy of the saving on the switch | The saving is seen in either period, said once |
| "What each plan includes" under the cards: every feature once, a column for each plan | The full detail stays for those who want it, and replaces the second copy of the free list | Each feature is named once on the page |
| Studio Audio only in that table, marked Coming soon, and on no card, paywall or Pro screen while it is coming (`PRO_SOLD_ROWS`) | A paid card sells what a payer has today (his call) | Nothing is bought on a promise; it returns to the cards the day its `soon` mark comes off |
| Phone first, at 360 to 412, then widened; the dark palettes lead, no parchment ground | The design kit's rules (CLAUDE.md, 2026-11-13) | |

One new line, `premium.compareHeading`, in all twenty-one languages (`lib/premium/__tests__/planWords.test.ts` holds every `premium.*` line to them). Everything else on the cards is words the catalogs already have: Monthly, Yearly, Billed every month, Billed every year, the plans' names, prices, lines and features.

## The steps

1. `PRO_SOLD_ROWS` in `lib/premium/plusRows.ts`, read by the plans page, the website's paywall (`components/premium/PlanScreen.tsx`) and the apps' (`components/billing/PlusPaywall.tsx`); their tests follow his call.
2. The cards and the switch (`components/premium/PlanCards.tsx`), the table (`components/premium/PlanCompare.tsx`), and the page without its second free list.
3. Stills at phone and computer width, `checkMock` on the page, each choice justified to him; his yes before the website, and the apps with the 2.0 batch.

## His word on the first stills, and the cards since (2026-11-29)

"but ensure the plus shows all of its features", then his pick of the two ways put to him: "Plus wider, 2 columns". So every card shows all of its plan: Standard its seven, Plus its features in two columns (it stands in the middle, 1.6 times as wide as the others), Pro its live rows with their lines. "Everything else in each plan" went with it: every feature is on its card, and what was left there was Studio Audio, which stays out until it ships (his call). Its heading left the catalogs. Pro's "Most complete" stands beside its name as Plus's chip does: in the card's corner it broke "Purify Pro" in two in the narrower card. The names, lines, prices and buttons stand level across the three; the lists follow each button.
