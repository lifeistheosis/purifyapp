# The shop's Christmas delivery note (2026-12-19, drawn for his yes)

His word, relayed by the overseer: "draw a short Christmas delivery note for the shop (nothing arrives before
December 25; which pieces arrive before January 7) for his yes, next push."

What it is: one heading and a line for each Nativity still ahead, under the shop home's Nativity card
(`components/shop/ChristmasDelivery.tsx`, worked out by `lib/shop/christmasDelivery.ts`). On 2026-12-19, from the live
pieces' own windows:

- **"Nothing ordered now arrives by December 25"**: every piece that can be ordered is a special order, and the
  earliest arrives December 30.
- **"Christ Flag, Greek and Orthodox Cross Beanie may arrive by January 7; the rest most likely after"**: their window
  is December 30 to January 11, most of it before the day; the others' windows only graze it (December 31 to January
  18, January 6 to 25), so they are not claimed.

Why each choice:
- **Its own place, under the Nativity card**: the card counts down to December 25 and goes after it; the note stays
  for January 7, then goes too (the gift's Christmas season, `lib/gifts/season.ts`).
- **Worked out, never typed**: from each piece's own arrival window, the same as its page, so it moves with every day
  and with each piece's stock; a piece in hand that arrives in time is named as in time.
- **Honest about a chance**: in time only when the whole window ends before the day; may only when most of it does;
  "not likely" when a window only grazes it. A long chance is never sold as a likely one.
- **Short**: a heading and one sentence a day; past two pieces it counts them ("each marked on its page").
- **Each thing once**: the card says the feast and the gift; the note says delivery; each piece's page says its own.

Drawn on the shop home with the live pieces at phone width (`christmas-delivery/mock.mjs`, `img/phone.jpg`); checkMock
passes every rule. Held by `lib/shop/__tests__/christmasDelivery.test.ts`. For the next push, at his yes.

## His yes, with the overseer's wording fix (2026-12-19)

The overseer's read of the drawing: "Christ Flag, Greek and Orthodox Cross Beanie" reads as a list of three; better
"The Greek Christ flag and the Orthodox cross beanie may arrive by January 7". Asked "Should the Christmas note go into
tonight's push, with that wording fix?", he answered "all together when it's all done" and then "Yes ... Yes to both"
(overseer chat, 04:12 and 04:14 UTC). Built by the Updates chat for that push:

- **A piece is said by its spoken name** (`spokenName`): a title the shop writes as what it is and then which, after
  one comma ("Christ Flag, Greek"), is said which first ("Greek Christ Flag"); any other title as it stands. Product
  names keep the capitals they have on their cards.
- **The article and the "and" are the message's**, one sentence for one piece and one for two
  (`shop.deliveryMayOne`, `shop.deliveryMayTwo`, `shop.deliverySureOne`, `shop.deliverySureTwo`), so another
  language says them its own way. Today's line: "The Greek Christ Flag and the Orthodox Cross Beanie may arrive by
  January 7; the rest most likely after".

The picture above is the drawing he saw, before the fix.
