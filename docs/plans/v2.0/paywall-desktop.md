# The paywall on a computer (2.0, his yes of 2026-11-29)

His word, 2026-11-29, with a screenshot of the Plus sheet on the account page: "lets add a custom bigger optimized paywall design for desktop."

Pictures: `paywall-desktop.jpg` (1440 by 900, signed out) and `paywall-desktop-try.jpg` (a feature tried). Both are the real sheet from the dev server.

## What it is, and why each choice

- **Wide, in two columns, from the large screen up (1024 and wider).** The sheet was a phone's width (440) in the middle of a wide screen, so the features scrolled through a narrow window. Now it is up to 1000 wide and 700 tall, centred.
- **Left: why, then the plans.** The scribe, "Purify is kept by those it helps" and its line, and under them the plans and Join Plus. The decision and the reason stand together, and the button is always in view, never at the end of a scroll.
- **Right: the features and the reviews, scrolling on their own.** The same rows with their working pictures and Try it, then the stores' reviews. Try it opens in the right column with its own way back, and the left stays.
- **The plans are whole at any height.** The scribe fills what the plans leave of the left column. Signed in, the plan switch and the price stand above Join Plus and the picture gets shorter; on a 1280 by 720 laptop the button and the small print are still whole.
- **Nothing in the plans changes.** The prices, the renewal words, the trial, Terms and Privacy and See all plans are the dock's own, exactly as today (lib/billing/offers.ts). Pricing and terms are his; this is layout only.
- **A phone keeps the sheet as it was**, and the apps' and the website's /pricing pages are untouched.
- **Checked:** checkMock passes on the wide sheet at 1440 by 900 and 1280 by 720 (contrast, 44 pixel targets, no gold, no stripes). `lib/premium/__tests__/paywallDesktop.test.ts`; the paywall and billing tests pass (320).

## Each thing once (his rule of 2026-11-22)

The headline once, its line once, each feature once, the reviews once, the plans once, Join Plus once. The sheet's title bar says Purify Plus once; the headline is the hero's.

## Not drawn here

The signed-in dock with the prices: the web's prices load only for a reader signed in, which a drawing here cannot be. It stands in the same place, above Join Plus, as on the phone.
