# /pricing on a computer

His word, 2026-11-30, with a screenshot of purifyapp.net/pricing at 1680 wide (Pro tab, signed in
with Plus): "the bottom takes up a lot of space and you cant really see what's going on in the
middle of the screen. ensure pc has a optimized design for this one specifically".

## What was wrong

The phone's design, stretched: one column 520px wide in the middle of a 1680px screen, and the
plans held at the bottom in a dock as wide as the screen. On a phone that dock is right (the action
is always under the thumb). On a computer it was about 340px of a 850px window, over the middle of
the page: the EIKON Box row was cut in half under it, and most of the screen either side was empty.

## The design (built on this branch, for his yes)

From 1024px up, on the website only, the screen is two columns:

- **Left**: the scribe, "Purify is kept by those it helps", the Plus / Pro switch, the features
  and what readers say, exactly as today.
- **Right**: the plans in a card (Yearly / Monthly, the price, the note, the button, the small
  print, Terms and Privacy), held just under the bar while the left side scrolls.

Why, for each choice:

- **Beside, not under**: nothing covers the features any more, and the empty sides of the screen
  are used. Every feature and the price are on one screen at 1280 and at 1680.
- **Held under the bar**: the price and the button never leave the screen, as the phone's dock
  never does, but they no longer sit on top of what the reader is reading.
- **The card**: the dock's own ground, edge and roundness, so it reads as the same object as on
  the phone. Nothing new is drawn: no new words, no new icons, the same button.
- **The small print stays with the button**: the price, "renews automatically until you cancel"
  and who bills it stay right under the action, as the law on automatic renewal and the stores
  expect.
- **Website only**: a phone is unchanged, and the apps keep their dock on every size (the apps'
  screen goes through store review, so it is not changed without his word). Since January 2, 2027 the
  apps have the two columns too, from 1024 wide: their page was made anew at his word (the update
  notes' N72, `docs/plans/update-notes/own/README.md`).

Checked: `checkMock` passes on the card and the features (contrast, 44px targets, mirroring for
Arabic, stripes, sparkle, rays, em dashes); no sideways scroll at 1024, 1280, 1440 or 1680; the
card does not move when the page starts to scroll; at 390 wide the dock is still held at the
bottom. The words where nothing is sold (signed out, Plus or Pro already held) stand in the same
card.

`drawing.jpg`: his screen (1680, Pro, as his screenshot), the same scrolled, and a 1280 laptop
(Plus, sample prices). `draw.mjs` makes it. The code: `TierScreen`'s `Beside` in
`components/billing/PlusPaywall.tsx`; `lib/premium/__tests__/paywallR2.test.ts` holds it.

His answer: yes, 2026-11-30 ("Yes, push now", and each design ticked to go out in the same silent update).
