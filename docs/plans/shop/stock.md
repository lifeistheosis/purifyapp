# The shop's stock (2026-12-19, built for his yes)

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

## After his yes (not built yet)

1. The route (`/api/admin/shop/stock`): the pieces with their counts, sales, buyers waiting, unit costs (purchases,
   else the listing's supplier price) and purchases; Ordered, Received (count up, status by the rule), a recount.
2. The screen in the admin: proposed as a **Stock** view in the Shop tab (https://purifyapp.net/admin#tab=shop).
3. **The EIKON Box joined**: a box goods item that is a shop piece takes from the shop's count when packed (written
   as `box`), its purchases are the shop's, and its month's need counts in what to order.
4. **Orders**: each paid order's lines say "from stock" or "to order", from the units written against it.
