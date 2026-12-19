# Send as a gift, and the auto deal (2026-12-19, for his yes; not tonight's push)

His word, relayed by the overseer (item 1 of his notes): "Send as a gift: the buyer types a friend's address and a
note; it ships in a gift box with the note on a card, with the piece", and "Auto deal, his pick for the multi-buy
discount: each piece added takes 5% more off", with its cap at his word: "15%".

## 1. The auto deal: a setting, no code

**What is there.** The multi-buy has climbed in steps since 1.8 (`lib/shop/promotions.ts`): an order of so many
pieces takes so much off every piece, and a bigger order takes the higher step, never two at once. Live today
(`/api/shop/catalog/config`): 3 or more pieces, 10% off. The steps' column is in production (`shop_settings
.multi_buy_steps`, probed 2026-12-19), and both store builds in readers' hands (1.9 and 2.0) price steps the same way
the website does, so the apps' carts show what checkout charges.

**His deal as steps:** 2 pieces, 5% off each; 3 pieces, 10%; 4 or more, 15%. He sets it himself in Admin, Catalogue,
Deals and shipping, Multi-buy (https://purifyapp.net/admin#tab=shop): first step 2 pieces at 5%, then 3 at 10% and 4 at
15%. It is live the moment it is saved; nothing waits for a push.

- **Never stacked.** Each piece is charged its single best price: the prayer corner set's 15%, the cart deal, or the
  multi-buy, whichever is lowest, never one on top of another. A set in a four-piece order still takes 15%, not 30%.
- **The floor.** The multi-buy has no floor of its own, on purpose (the price a shopper sees must be what checkout
  charges, and the supplier's cost never leaves the server). Instead the Multi-buy card lists, at each step, every
  piece that would keep less than his margin floor. At 15% he sees that list before he saves.
- **What a shopper sees:** on each discounted line, "2 or more pieces · 5% off" (then 10%, then 15%). No line pushing
  for one more piece: that went in round 7, at his word.
- **His first message said pieces over $15.** Only one buyable piece costs less (the Three-Beam Byzantine Wall Cross,
  $14.99), so a $15 rule would only leave that cross out. Recommended: every piece counts, which needs no code.

## 2. Send as a gift

**The way it goes, for the buyer:**

1. In the cart, one switch: **Send as a gift**. Off by default.
2. On: one field, **A note for the card** (up to 200 characters, plain text), and one plain line under it: "At
   checkout, type their name and address for shipping. Prices stay out of the box." Nothing else is asked.
3. Checkout (Stripe) already asks for a shipping address: the buyer types the friend's there. Stripe may offer the
   buyer's own saved address first, which is why the cart says it in so many words.
4. Every email (the confirmation, shipped, delivered) goes to the buyer, who paid. The friend gets no email: we never
   ask for their email, and nothing is sent to someone who did not ask for it.

**For him, at EIKON:** every piece already comes to EIKON before it ships on (the two-stage fulfilment), so the gift is
made there. The order shows **Gift** and the note (Orders, the order's story), and the parcel goes out in the gift box
with the note on a card, the packing slip without prices.

**What it needs, once he says yes:**

- A migration (its SQL for his yes in this chat): two columns on `shop_orders`, `is_gift` (false by default) and
  `gift_note` (text, at most 200 characters, checked by the database too). Runnable twice; nothing else changes.
- Checkout takes the switch and the note, checks the note's length on the server, and writes both on the order. The
  price is untouched unless he gives the gift box one (below).
- The admin's order shows the gift and its note; a card to print (the note, set in the house's type, at postcard
  size) can follow.
- The store builds in readers' hands keep working: they send no gift field, and checkout treats a missing one as no
  gift (apps-compat).

**His to decide:**

1. **The gift box and card: free, or a price?** Recommended: free while orders are few. A gift order also puts Purify
   in front of someone new, and a charge at that step is one more reason not to finish. If he wants a price, it is
   charged as one line at checkout, set by him, never by the client.
   **His word (2026-12-19, relayed by the overseer): the gift box is charged; the gift note stays free.** So sending
   as a gift (the note on its card, no prices in the parcel, the friend's address) costs nothing, and the gift box is
   a paid extra the buyer can add, one line at checkout, priced by the server from his setting. Its price is proposed
   from what one gift really costs him (the box, the card, the packing inside), plus the card fee on it and his margin
   floor, rounded to a clean price, for his yes. Those costs are his figures and stay out of this public file.
2. **The privacy policy.** A friend's name and address are used only to deliver their parcel, like any shipping
   address. One sentence saying so belongs in the privacy policy; legal wording is his.
3. **Returns.** Recommended: a gift is returned the way any order is, through the buyer, under the policy as it
   stands.
4. **The Plus card.** Today only the EIKON Box carries one. If shop parcels get one too, a gift's card goes to the
   friend, which suits a gift.

**Risks named:** the buyer types their own address by habit (the cart's line, and the order shows "Gift" so a parcel
can be caught before it goes); a note is printed as the buyer wrote it (he reads each before it is printed, and 200
characters keeps a card a card).

**Not tonight:** nothing here is in tonight's push. The drawing (the cart, phone first, from the cart's own parts) is
next, for his yes.
