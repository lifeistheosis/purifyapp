# The EIKON Box: stock, packing and who gets what (plan, 2026-12-18)

His word (2026-12-18): "I found the shipping boxes that we're gonna use ... the icon boxes, it's 12 boxes owed for
every person that buys the yearly plan. Obviously, if it's the monthly, then we're just gonna, give them boxes. Also,
I want some type of way where I can assign, what things go in each box that each person gets. Also, I want to be able
to put the stock that we have, right? Easily do that and easily assign the boxes, even the packaging ... from the box
to the tape, to the stuffing, to the other box that's also included. So I want everything to just be like drag and
drop, as if it's like a little game." Plan first; drawn for his yes; built at his yes.

## What is there (read from the code)

- Live since 2.0: every active Pro member gets one box per monthly drop, sent to their saved address, never lost
  (`docs/plans/v2.0/eikon-box-12.md`, `lib/eikonBox/issue.ts`, `eikon_drops`, `eikon_drop_claims`). The admin's
  EIKON Box page has the month's flow and the roster (`components/admin/tabs/EikonBoxTab.tsx`).
- Not there: what is in a box, any stock, any packaging, and whether a member pays monthly or yearly (the database
  keeps only `pro_until`, when their Pro ends).

## The plan: three parts, one screen (Admin, EIKON Box)

1. **Stock (the shelf).** Every thing on hand as a card with its photo, name and count: the box's goods (icons,
   ropes, crosses; a shop product can be picked so its photo and name come with it) and the packaging (outer box,
   inner box, tape, stuffing). "+ Add stock" when an order arrives: tap a card, type or step the number. Each card
   says how many boxes it covers ("enough for 7").
2. **The packing kit.** The packaging every box takes, built by dragging packaging cards into the kit: 1 outer box,
   1 inner box, 1 tape, 1 stuffing. Packing a box takes the kit off the shelf with its goods.
3. **This month's box and each person's.** Drag goods into "This month" and every member's box gets them; open a
   member and drag in or out to change theirs alone (a second icon, a different cross). Each member shows
   "Yearly · 3 of 12 sent" or "Monthly · this month's". Mark a box packed and the shelf counts go down; the
   roster's addresses and tracking stay as they are.

Drag and drop on a computer; on a phone, the same by press and drag, and by a tap on a card then a tap on a box
(the accessible way, and the one a thumb finds easiest). Cards snap in with the house's motion (no bounce).

## What it needs

- **One migration, for his yes** (written to run twice): `eikon_stock_items` (name, kind goods or packaging, photo,
  count on hand, optional shop product), `eikon_stock_moves` (each add and each use, so the counts can be traced),
  `eikon_packing_kit` (an item and how many per box), `eikon_box_items` (a month's goods, for everyone or for one
  member's box). Admin only, service role; readers never see any of it.
- **Monthly or yearly:** read from what RevenueCat says each member bought, kept with their entitlement (a column,
  in the same migration), so "12 owed" is exact; until it is known for a member, the box counts as monthly.

## Size and order

A major change; medium difficulty. Safe for readers and the apps (admin only). Built in this order, each shown to him
before the next: the shelf and the kit first (what he needs as tonight's order arrives), then each month's box and
each person's, then the 12-owed counts.

## His calls

1. Yes to the plan, and to the drawing next.
2. Does every box take the same packing kit, or are there two sizes (a small and a large box)?

## Drawing 1: the shelf and the packing kit (2026-12-18)

His picks the same day: one kit for every box; the shelf and kit first. Built as
`components/admin/eikonBox/BoxShelf.tsx` (logic `lib/eikonBox/stock.ts`, tested), drawn in
`app/admin/box-shelf-preview` by `eikon-box-packing/mock.mjs`: `eikon-box-packing/img/phone.jpg`. checkMock: every
rule. Walked with real taps: a count stepped, Stuffing dragged by its handle into the kit (25 boxes became 4),
Outer box tapped then Put (2 a box), Stuffing made Shared (8). No page error.

Why each choice:
- **Cards with a photo, a name and a count stepped by − and +**: tonight's order goes in by taps, or a typed number.
- **"Enough for N boxes" on each packaging card, and "packs N boxes" in the heading**: the scarcest thing is seen
  at once; a count at zero turns the line to the warning ink.
- **Goods and Packaging apart**: only packaging goes in the kit; the goods go in each month's box (drawing 2).
- **A handle on each packaging card**: drag it into the kit with a finger or a mouse; or tap it and then Put.
- **Per box or Shared on each kit line**: an outer box is 1 a box; a roll of tape lasts 20 boxes.
- **Add stock** opens one line: name, Goods or Packaging, how many.

Not yet: saved anywhere (the migration, at his yes); a photo for a packaging card; each month's box and each person's.

## Drawing 2: this month's box and each person's (2026-12-18)

At his yes ("Yes, next part"). Built as `components/admin/eikonBox/MonthBox.tsx` (logic `lib/eikonBox/contents.ts`,
tested), drawn on sample members in `app/admin/month-box-preview` by `eikon-box-packing/mock-2.mjs`:
`eikon-box-packing/img/phone-2.jpg`. checkMock: every rule. Walked: a rope dragged into the month (needs 9 of 4 on
hand, short by 5), member A opened and a flag dragged into theirs (their own box), a cross tapped then Put, and
Back to the month's box. No page error.

Why each choice:
- **The goods as chips with their photo and count**: what there is to give, at a glance; dragged, or tapped then Put.
- **One month's box that every member gets**: most boxes are the same; set it once.
- **What the month needs, under it**: each item needed against on hand, "short by N" in the warning ink, so the
  order to place is plain.
- **Each member one card**: their plan ("Yearly · 3 of 12 sent", "Monthly"), where it ships or "no address yet", and
  "January's box" or "Own box: ..."; Change opens their box to drag into; Back puts it to the month's.
- **Names**: samples here; the real screen shows the member's name as the roster does today.

Not yet: saved (the migration, at his yes); "Pack" taking a box's goods and kit off the shelf; the yearly or
monthly plan read from RevenueCat (part 3).

## Part 3: the plan, and Pack (2026-12-18)

At his yes ("Yes, next part"). Monthly or yearly is read from the Pro purchase's own length, its start to its end as
RevenueCat sends them (`planKind`, over 60 days is yearly), so no product name is guessed; "3 of 12 sent" counts the
boxes shipped since that purchase. Pack on each member's card takes their goods and the kit's share off the shelf
(`packBox`: a shared roll is taken once every `lasts` boxes; refused with what is short), Undo puts it back, a
member with no address waits, and what is "still needed" counts only the boxes not yet packed. Walked: A packed
(cross 12 to 11, rope 4 to 3), C refused for no address, B, D and E packed (rope 0), A undone (rope 1). checkMock:
every rule.

Next, at his yes: the build for real. One migration (the shelf, the moves, the kit, each box's goods, a box's
packed mark, and the Pro plan's length on the entitlement), the admin's routes, the RevenueCat webhook keeping the
plan's length, and the three parts on the admin's EIKON Box page.

## Built (2026-12-18)

At his word ("Build it for real"), on the branch: the migration
(`supabase/migrations/20261218061053_eikon_box_packing.sql`: the shelf, its moves, the kit, each box's goods, a
box's own mark and what packing took, the Pro plan's length); `app/api/admin/eikon-box/packing` (GET a month, POST
one change; Pack and Undo on the server, a count falling only where it still covers its share); the RevenueCat webhook
keeping the plan's length; `components/admin/eikonBox/PackingPanel.tsx` (each change saved in order, Pack and Undo
by the server); "Stock and packing" on the EIKON Box page's month. Checked: 71 box tests (`packingBuild.test.ts`:
the SQL runs twice and has no policy, the shelf never below zero, the webhook, the page), the full suite (17,700; the
known Android-sync failure alone), typecheck, eslint, the web build. Not on the website: the push runs the
migration, at his word. Members who bought Pro before it read "Plan not known yet" until their next renewal.

## Live (2026-12-18)

At his word ("Push packing live"): the 16 code files alone on main as `28414ac3` (the plan and drawings stay on the
branch). Checked before: each file the same as the branch's, 3,955 tests on main, the web build, the guard with
apps-compat. Live: the migration ran (Supabase Preview success; every new table and column answers, and the public
key reads none of them), the website serves `28414ac3`, `/shop` 200, the packing route 403 to a signed-out caller
(GET and POST), the previews 404. Not yet seen with his sign-in. The way back: `c895e118` (code; the SQL only adds).

## Part 4: each member's ledger, and the Plus card (drawn 2026-12-18, for his yes)

His word, relayed by the overseer: "for each member, show the boxes owed (one for each month paid, kept if they
cancel: 1 month paid is 1 box owed), the revenue they have brought, and what goes in each box by drag and drop, like a
game (as built). Add a free Premium (Plus) card he can drop into a box. And each box's cost from its items' sourcing
costs, so the box's margin against that member's revenue shows; make the sourcing costs exact. Draw for his yes."

Drawn in `app/admin/month-box-preview` on sample members and sample costs (`eikon-box-packing/mock-3.mjs`,
`img/phone-3-ledger.jpg`; checkMock, every rule). The figures are `lib/eikonBox/ledger.ts`, tested
(`ledger.test.ts`, 4).

Why each line:
- **"12 boxes owed · 3 sent · 9 to send"**: one box for each month paid, each payment's own period (a year 12, a
  month 1), kept when they cancel; a refund takes its months back. Read from `plus_events` (what RevenueCat sent,
  kept since 1.9); test money is not counted.
- **"Paid $59.99 · $50.99 to Purify"**: what they paid, and what reached Purify after the store's cut and tax
  (RevenueCat's own takehome on each payment).
- **"This box $13.35 · $4.25 in · $9.10 lost a box"**: the box's things at their exact cost, the packing kit's share
  (a shared roll a part of its cost) and the postage, against a box's share of what they pay. No figure is guessed:
  a thing with no cost yet says "Box cost not known yet".
- **The Plus card among the goods**: dropped into a box like anything on the shelf; its cost is its printing.

What the samples show, and why it matters: a year of Plus brings about $4.25 a box after the store, and postage alone
is likely near that. With real costs in, this screen will say plainly whether each box loses money; on these samples
every one does.

To build it for real, at his yes:
1. **One migration** (written to run twice): `eikon_stock_items.unit_cost_cents` (each thing's exact cost), and the
   postage for one box (a setting). An item that is a shop product takes its cost from the product's sourcing cost.
2. **His figures:** each packaging item's cost, the Plus card's printing cost, and the postage.
3. **Payments before November 10, 2026** (before `plus_events` was kept) filled from RevenueCat's own record of each
   member, once, so no member reads short.
4. The routes and the page: the shelf's cost on each card, editable; each member's ledger on their card.

## Part 5: what a box costs, and the shopping list (built 2026-12-18, for his yes)

His word, relayed by the overseer: "he buys boxes, packaging, tape and goods and doesn't know what a whole box costs.
1) Track each purchase (what, how many, what he paid) so each thing's unit cost is known. 2) Assign the box, the
packaging, the tape and the goods to a box and see its total cost live against what a member pays (about $20 a box),
with the margin, so a box never goes over. 3) A shopping list for the month: what to buy and how many, and its total,
kept inside the margin. He wants it built now; the push with its migration waits for his word."

Built on the branch, drawn from the whole packing screen on sample counts and prices (`app/admin/eikon-box-preview`,
`eikon-box-packing/mock-5.mjs`; `img/phone-5-purchase.jpg`, `img/phone-5-cost.jpg`, `img/phone-5-over.jpg`). Every
checkMock rule passes on a phone in each state, every rule but `target` on a computer (the admin's standard), and 16
real taps are walked: a purchase raises the count and moves the cost, the box and the list follow it, Remove takes it
back, over is said, Save shows only on a change, the list follows a box planned or packed. The figures are
`lib/eikonBox/costs.ts`, tested (`costs.test.ts`, 9).

Why each choice:
- **Add a purchase on each card** (how many, and what was paid for all of them): the way a receipt reads, so he types
  what is on it and never works out a unit price. It adds to the count and sets what one costs: one step, not two.
- **What one costs is all paid over all that came**: a dearer order lifts it and a cheaper one lowers it, so the price
  follows what he really pays. A part of a cent is kept (three rolls for $10) and rounded only where it is shown.
- **Earlier purchases, each removable**: a mistyped $450 for $45 would otherwise sit in every box's cost after it.
  Remove takes its count off the shelf too.
- **The month's box cost under the box itself**: the answer in the heading's quiet line ("$13.70 a box · $6.30
  kept"), the parts under it once each (goods, packing, postage), and his two figures, postage and what a member pays,
  typed in place. Save shows only when one changed. Over is its own line, with the admin's caution mark, not only a word.
- **No total on a guess**: while a thing has no price, the box says which ("no price for Tape"), and shows each part
  it does know.
- **The shopping list** for the boxes still to pack: what to buy first, how many and what it comes to, then what the
  shelf covers. A count to plan for more or fewer boxes before the month opens, since the members' boxes are made only
  when it does. Under it, the month in three figures: what its boxes cost, what members pay, what is kept (or over).
- **Each thing once**: the "still needed" lines under the month's box are gone (the list says it, fuller), and a member
  with the month's box carries no cost line of their own; a member with their own box shows its cost against what a
  member pays ("Own box $12.00 · $8.00 kept").

What it needs:
1. **One migration, for his yes** (`supabase/migrations/20261218214247_eikon_box_costs.sql`, written to run twice,
   nothing taken away): a purchase is one more kind of stock move (`buy`, with what was paid), and one row for the
   box's two figures (what a member pays, $20 to start; the postage, empty until he types it). Admin only: no policy.
   Until it has run, the packing works as it does today and the screen says the costs wait for it.
2. **His first purchases**: each thing on the shelf, how many he bought and what he paid; then the postage.

What part 4 asked that this replaces: each thing's cost is its purchases (no `unit_cost_cents` column, and no
borrowing a shop product's supplier cost, so there is one source of a price), the postage is the box's figure, and a
box's margin is read against what a member pays. The members' payments (boxes owed, what they paid) stay as drawn in
part 4, waiting for his yes and the one-time RevenueCat backfill of payments before November 10, 2026; until then the
live screen shows no payment lines.

## Part 5 live (2026-12-18)

His yes: "I like this design" (relayed by the overseer), then in this chat "Yes, push it live". On main as
`e5a4e4432` (the 18 files of part 5 and what they stand on: `lib/eikonBox/ledger.ts`'s box counting, its test, the
two type fields, and `components/admin/shop/editorParts.tsx`; no payment lines show until payments are read). Checked
before the push: typecheck, 17,675 unit tests (the one failure needs `android/app/src/main/res/xml/config.xml`, made
only by a phone build and ignored by git), the website build, the push guard and apps-compat (every store build
still served). After it: purifyapp.net serves `dpl=e5a4e4432`; the "Supabase Preview" check passed, and production
answers for `eikon_box_settings` and `eikon_stock_moves.paid_cents` (200, rows hidden by RLS) where a missing table
answers 404; `/api/admin/eikon-box/packing` answers a stranger 403 (GET and POST); `/shop` 200.

His steps: on Admin, EIKON Box, Stock and packing, each thing's purchase (how many, what was paid in all), then the
postage, and what members truly pay for a box if not $20.
