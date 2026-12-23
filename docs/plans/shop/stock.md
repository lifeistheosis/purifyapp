# The shop's stock (2026-12-19, built for his yes)

**The page was redrawn on 2026-12-23** (`docs/plans/v2.1/admin-next/README.md`): it asks him to buy only what someone waits for. The rules and the route below stand.

His word, relayed by the overseer: "build a stock system for the shop, part of the whole system: what is in stock and
what is on order; how much to order, the pieces in the shop never ordered yet included; an order takes its unit from
stock, assigned to the buyer; when a piece runs out it turns from in stock to special order by itself. Join it to what
exists (the EIKON Box stock and purchases, orders, the product pages). On the branch; any SQL waits for his yes in
your chat, the admin screens shown to him."

## What was there (read from the code)

- A piece's count already lives on the shop's own rows: `shop_products.quantity_available`, or its type's
  (`shop_product_variants`). Null means not counted (a piece only ever ordered for a buyer). The product page, the
  cards ("Only 2 left"), checkout ("Not enough stock") and the paid order all read it.
- A paid order already takes its units off the count (`shop_apply_paid_inventory`, from the Stripe webhook), and a
  piece in hand that reaches none turned **out of stock**. Nothing recorded which order took which unit.
- Nothing held a purchase from the supplier between paying for it and having it: no "on order".
- The EIKON Box keeps its own shelf (`eikon_stock_items`, purchases as `buy` moves); a box item can name a shop
  product (`product_id`), but the two counts were never joined.

## What is built (on the branch)

- **The counting** (`lib/shop/stockPlan.ts`, tested in `stockPlan.test.ts`, 9): what each piece keeps on hand (two,
  or a month of its sales if more), what to order (that, plus buyers waiting, plus the box's need, less what is in
  hand and on order), a piece never ordered named so, and the status rule: a piece in hand that reaches none turns to
  **special order**, and one that receives pieces turns back to **ready to ship** (coming soon is his, and stays).
- **The Stock screen** (`components/admin/shop/StockPanel.tsx`), drawn on the shop's live pieces and sample counts
  (`app/admin/stock-preview`, `stock/mock.mjs`; `img/phone.jpg`, `img/phone-ordering.jpg`): checkMock passes on a
  phone (every rule) and a computer (every rule but `target`); six taps walked (a piece put on order leaves the list
  to order and stands on order; Received puts it in stock; each piece once).
- **The SQL, for his yes** (`supabase/migrations/20261219031042_shop_stock.sql`, written to run twice, admin only):
  purchases on order (`shop_stock_orders`), a log of every change to a count with the order that took each unit
  (`shop_stock_moves`), and the paid order's effect rewritten: the same as today, but its units are written against
  the order (the buyer's), and a piece that runs out turns to special order, not out of stock.

## Why each choice

- **One count, the shop's own**: the product page, checkout and the paid order already trust it; a second count
  would drift the first time one was changed without the other.
- **On order until received**: what he has paid for is not yet what he can ship; Received is the moment a special
  order can honestly turn back to ready to ship.
- **What to order is a rule he can read**: two of each, or a month of sales, plus the buyers waiting and the box. With
  five paid orders ever, a forecast would be a guess; this is a floor that stocks the whole shop and grows with sales.
- **Each piece once on the screen**: a piece still to order says its count on its own row; In stock holds only the
  pieces the shelf covers.
- **The money path is untouched**: the paid order's function runs after the order is paid; if it ever failed, the
  webhook logs it and the order stays paid (only the count would be wrong), and Postgres runs the function whole or
  not at all.

## His yes, and what was built (2026-12-19)

His word in this chat: "Yes to the stock system's database change", after the relayed "just add everything into this
one single push tonight". The SQL gained one part after he first saw it, told to him in the same reply: each EIKON Box
item can name its shop piece down to the type (`eikon_stock_items.variant_id`), one item for each piece.

- **The SQL, on a real Postgres** (`stock/sqltest.mjs`): a scratch Postgres 16 stands in for production's shop
  tables, the migration runs on it twice, and 21 cases of the step after payment pass: a counted piece falls and is
  written against its order; the last one turns it to special order; a piece not counted is left alone; a type has its
  own count; more than the shelf never goes below none; a product whose types he marked out of stock stays so; the box
  keeps one item for each piece; the step stays the service role's alone.
- **The route** (`app/api/admin/shop/stock/route.ts`, assembled by `lib/shop/stockRows.ts`): every piece (a product,
  or each of its types) with its count, the month's sales, the buyers waiting, the box's need and what one cost (its
  purchases, else the listing's supplier price); Ordered, Received (once; the count up, a special order back to ready
  to ship), Take back (only while on order), and a recount, each a guarded write (`lib/shop/stockShelf.ts`).
- **The screen**: the Catalogue's second view, **Stock** (https://purifyapp.net/admin#tab=stock), with Take back on a
  purchase on order and a recount on a piece in stock; walked with eight real taps (`stock/mock.mjs`).
- **Orders**: each line of a paid order says "From stock", "To order", or both counts (Orders, the order's story,
  "In the parcel"), from the units the paid order took.
- **The EIKON Box joined**: the shop's pieces stand on the box's shelf as its goods at the shop's own count ("From the
  shop's stock"); packing a box takes from that count, written against the member's box, and Undo puts it back; a
  shop piece is bought in Stock, so the box shows the shop's cost for it. Before the SQL runs, the box keeps its own
  shelf, as before.

Checked: typecheck, the whole lint, 17,941 unit tests (the one failure needs a file only a phone build makes), the SQL
on Postgres, and the website build.

## The payment step tested hard, and two changes to the SQL (2026-12-19, for his yes again)

His word, relayed by the overseer: "test the payment step hard". The step after payment
(`shop_apply_paid_inventory`, called once for each order the Stripe webhook settles) was run on the scratch Postgres
the way a busy night would run it, and two gaps showed:

1. **Two payments for the last piece at the same moment.** Checkout lets two buyers start paying for the last one
   (each saw one in stock). When both payments land together, the step as he first saw it wrote that one unit against
   both orders: the count stayed right, but the second order read "From stock" with nothing on the shelf for it. The
   test proves it on the old step, in two real sessions. Now the step first holds the order's pieces (types, then
   products, each by id, so twelve payments at once never stall each other); the second payment waits for the first,
   then reads what is left.
2. **A buyer who paid after the piece ran out.** The second buyer's order stayed "pending" (ready to ship) though its
   piece must now come from the supplier. Now the step moves it from pending to supplier_order_needed (Needs
   sourcing), with one line in the order's history: "Its piece ran out before the payment came in, so it waits for the
   supplier." The Stock view then counts that buyer as waiting, so the number to order includes them. An order checkout
   already sent to the supplier stays as it is. The buyer's email is unchanged and still true ("Most items dispatch
   within 1–3 weeks").

The test (`stock/sqltest.mjs`) now runs 46 cases, three times in a row without a miss: the 21 before, the order's
stage in each, the late payer, the two at once on the old step (the gap) and on this one (one order takes it), and
twelve payments at once over three pieces with five of each (five take theirs, seven wait for the supplier, every
unit written once, every count at none). The webhook's own tests still hold the step to one call for each order.

Nothing else in the migration changed. The migration has not reached main, so the file was changed in place.

**His yes on the changed SQL**, in this chat, 2026-12-19: "Yes to the changed SQL". Handed to the Updates chat for the
round's one push the same hour: the stock system's commits e41eccc6a, 492ebdd30, e4046f70b, 60ae92d28 and 74f0f209b,
with `supabase/migrations/20261219031042_shop_stock.sql`, still the newest file in the folder and newer than every file
on main.

## Live, and what waits (2026-12-19, the Updates chat)

The stock system went to the website in the round of 2026-12-19 (main `e236621a3`, pushed 04:55 UTC), with
`20261219031042_shop_stock.sql` as it stood at `60ae92d28`; the Supabase check ran it on production (success). The
payment step tested hard (`74f0f209b`, 04:40 UTC: the order's pieces held before they are read, and a late payer sent
to the supplier) was written after the round was cut, into that same file. A file that has reached production is never
edited, so on the branch the migration is set back to what production ran, and the hardening waits in
`stock/payment-step.sql` (held, not a migration) for his yes; then it becomes a migration of its own, a new version, in
the next round. Before then: probe that `shop_order_events` stands on production, since the hardened step writes to it.
Probed 2026-12-19 about 05:00 UTC (the Shop chat): it stands, with every column the step writes (`order_id`, `from_status`,
`to_status`, `note`, `actor_email`, `at`: 200), and `shop_orders` has the `fulfillment_status` and `updated_at` it
moves. `stock/sqltest.mjs` now runs the two as production will: the migration alone, twice, its two gaps shown on it
(a late payer left ready to ship; the last unit written against two orders), then the held step twice on top of it,
then every case: 49 checks, all passing. At his yes the held step is copied into a new migration with the time of
that day, so it sorts last when the round carries it.
No piece is counted in hand today (every piece is a special order or out of stock), so neither case it guards against
can happen until he stocks one.

## His yes to the held step; a migration of its own, for the next round (2026-12-19)

His word in this chat: "Yes to the changed stock SQL". The held step is now
`supabase/migrations/20261219085846_shop_stock_payment_lock.sql`, newer than every file in the folder and on main: the
function and its grants exactly as held (only its comment names the new file), under a migration header; the held copy
(`stock/payment-step.sql`) is gone so the SQL lives in one place. `stockPlan.test.ts` and `stock/sqltest.mjs` read the
migration: 49 checks on a scratch Postgres (the first migration alone with its gaps shown, then this one twice on top).
It goes to the website and production in the next round's one push, with the round's other work.

## Live: the payment step's fixes (2026-12-19, 10:03 UTC)

Main `baa96313b`, at his "put it live" in the Updates chat, carried `20261219085846_shop_stock_payment_lock.sql` with
the same text as the branch. Checked by the Shop chat: the Supabase Preview check on `baa96313b` reads success, so
production runs the step with the hold on the order's pieces and the late payer sent to the supplier; purifyapp.net
serves `dpl=baa96313b`, and the Stock view's route answers 403 to a visitor (live, the admin's alone):
https://purifyapp.net/admin#tab=stock.

## Fixed: the Stock page blamed its SQL for a wrong column (2026-12-22)

The overseer, probing live: the Stock page told him "Run the stock SQL first" while that SQL had run. The stock read
asked the photos for `shop_product_media.position`, a column they never had (it is `sort_order`), in the route and in
`lib/shop/stockShelf.ts`; and every "does not exist" was read as the stock SQL missing. The same read fed the EIKON
Box's link to the shop's counts, which then quietly kept the box's own shelf. Now: the photos are read by `sort_order`
(the primary first, as the shop shows them, `firstPhotos`); "run the SQL first" is said only when that SQL's own
objects are named in the error (`lib/shop/sqlMissing.ts`, for the stock, the packing and the costs), and any other
fault shows its own words on the page; the box's link and its costs drop only for their own SQL and otherwise throw.
`lib/shop/__tests__/sqlMissing.test.ts` holds it, and checks every column the stock's and the box's reads name against
the tables the migrations make (it fails on `position`). Probed live: the fixed read answers 200 with rows; the old one
answers 400, "column shop_product_media.position does not exist".

## What arrives is the waiting buyer's first (2026-12-23)

Found while answering his "do you think it's ready to be pushed out?". Until then an arrival joined the count the shop
sells from, whoever it was bought for, and nothing took it out again when it was posted. So after a special order was
bought, received and posted, the shop said one was here and ready to ship. The next shopper could buy it, and that
buyer was in no list to buy for, since the count said there was one.

Now, by the same record as before (`shop_stock_moves`; no migration):

- **It arrived:** the buyers who are short have theirs first, the first who paid first, each unit written against
  their order as a sale's is. What is left over joins the count (`shareOut`, `giveToBuyers`). An order he already
  marked bought, or on its way, is still short until its piece is here.
- **Put it aside:** one is on the shelf and someone waits. It is theirs once he says so, and the shop stops selling it.
- **Sent again** (the console's reship): what the order took before left with the first parcel, so its buyer waits
  anew, in To buy and on the order's own line in Orders (`stillTaken`).
- **Refunded before it was posted:** what the order took is still here. Stock shows it first, and he answers: Put it
  back (a waiting buyer first, else the shelf), or It isn't here. A tracking number, or a step to Shipped since, means
  it was posted, and nothing is asked (`leftHere`, `fromRefunds`).
- **The page says whose a piece is:** "1 more put aside for a buyer" beside the count, never in it.

Live since 2026-12-23, 20:00 UTC (main `0856ce1fa`). What was already wrong in the live counts is not repaired by it: a count that is one too high stays so until he
taps Count again. Held by `stockRoute.test.ts` (the real route on a pretend database that knows the real columns),
`stockPlan.test.ts`, `stockPlaces.test.ts`, and `scripts/shop-admin-walk.mjs` by tap.
