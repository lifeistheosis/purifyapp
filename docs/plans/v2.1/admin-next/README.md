# The admin, redrawn section by section

His words, 2026-12-23: on the pipeline's drawing, "Honestly, that looks so beautiful. Honestly, can you start revamping the other sections also on the admin panel? ... I literally want you to revamp the stock and revamp the catalog specifically." To the drawn Stock and Catalogue, the names Run, Build and Grow, and the rest of the Shop next: **"do all of it"**.

## Where it stands

| What | Stands |
|---|---|
| Catalogue and Stock | **Live** since 2026-12-23, 20:00 UTC, at his "put it live" (main `0856ce1fa`): https://purifyapp.net/admin#tab=shop, https://purifyapp.net/admin#tab=stock |
| The bell's list, the tapped field, a search's one cross, a chart's height | Live, the same |
| The names Run, Build and Grow | His yes. They come with the new frame, once he has seen every page |
| The other pages (twelve in all) | **Drawn, for his yes.** https://purifyapp.net/admin/next-preview, for him alone; he was sent it as one file to tap through too |

Pictures: `run-phone.jpg`, `build-grow-phone.jpg`, `computer.jpg` (the drawing); `real-phone.jpg`, `real-catalogue.jpg`, `real-stock.jpg` (the real admin, on a pretend shop, which is why its checks did not answer).

**What is made up in the drawing:** every person, sum and count, but for the Pipeline's jobs, what the next update still needs (counted from the content itself), and the shop's public titles, prices, photos and counts. Each page says so at its foot. The figures agree from page to page.

## What was wrong with Stock

- **It told him to spend.** `lib/shop/stockPlan.ts` keeps two of every piece, so a shop that buys most pieces when they sell opened on an order for nearly all of them. Now only what someone has paid for asks to be bought (`lib/shop/stockPlaces.ts`). Filling the shelf is one quiet line under it, and says it can wait.
- **Each list worked its own way:** a tap to order, a button to receive, and a count that was a hidden button. Now a row opens the piece, everywhere.
- **A piece was in two places.** Now one piece has one panel (`components/admin/shop/pieces.tsx`), from either page.

## The real pages, and what holds them

`components/admin/shop/CatalogueBoard.tsx` and `StockBoard.tsx`, on the routes they had (`/api/admin/shop/products`, `/api/admin/shop/stock`; the stock now reads each price too). The drawing draws the same two files, so they cannot drift apart.

- **Nothing was dropped:** From a link and By hand, drafts to finish, listings not saved yet, Deleted and put back, All with the archived ones, the restock lines, the shop's own check (each fault now said on its piece, under Needs a look), Sourcing, Deals and shipping, Icon requests, Reviews, Merchant applications, Marketplace.
- **One change at a time** (`useStock.ts`): a tap that lands twice buys once. The listings are read again before Edit comes back, for the editor saves the count it was opened with.
- **`scripts/shop-admin-walk.mjs`** walks both pages by tap in the real shell on a pretend shop: buy, receive, take back, recount, put aside, back from a refund, types, edit, restore, search, a failed save. Every step holds, and `checkMock` passes on each view.
- The page before: `components/admin/shop/StockPanel.tsx` and `ShelfCard.tsx`, now used only by their previews. To be taken out once these are live and he is content.

## What asking "is it ready?" found (2026-12-23, evening)

He asked whether it was ready to go out. The pages were walked again, this time on his shop's own eleven public pieces, and the count's rules were read against every way an order can move. All fixed the same evening, each with a test that failed first.

- **On his own pieces:** a type's name was cut off on a phone ("Hodegetria (Theotokos & ..."); a bundle's profit was worked out from the cost of one; a silver piece showed the black one's photo.
- **A buyer nobody saw:** someone who had paid was missing from To buy when the piece was paused or removed, when its type was deleted, or when the order was older than the piece's types.
- **A piece sold twice:** what arrived for a waiting buyer joined the count the shop sells from, and stayed there after it was posted. Now it is that buyer's from the moment it arrives, and only what is left over is for sale. The live site still has this fault until these pages go up.
- **Orders that go backwards:** a buyer sent a replacement is to buy for again (Stock and Orders both say so), and what a refunded buyer never got stays in sight until he puts it back.

The rules are written in `docs/plans/shop/stock.md`, "What arrives is the waiting buyer's first".

## How it went live

The branch holds far more than the admin (2.1 is on it, unfinished), so **the branch is never pushed to main whole.** Only this work's own files went: 56, listed by `git diff --name-only d6448bec0~1 <head> -- app components lib scripts data docs/plans/v2.1/admin-next docs/plans/v2.1/pipeline`. None of them differed from main before this work, and nothing outside the admin imports them, so no reader's page changes. No migration, no key. The way back is the main before it, `b83832e33`.

Checked before the push: the production build and every test on those exact files (18,047 pass; the two that fail need a file only an Android build makes), the push guard, the store apps, and each of the page's own queries tried on the live database with the public key, filters and all. After it: the site serves `0856ce1fa` (20:00 UTC), its reader pages answer, and a stranger gets a 404 for the admin and its drawings and a 403 for its data.

**Not yet seen by anyone:** his real orders and purchases, which no chat can read. The first look at Stock is his. He was asked to count four pieces once, since an old arrival may have left their counts too high: the pendant necklace (2), the wall cross (1), the 33-knot rope (2) and the bracelet's silver and black bundle (1).

## The choices

| Page | The choice | Why, and what it does for him |
|---|---|---|
| All | One row, one way to open it, one bar, one figure that leads | A page learned is all of them learned |
| All | A row opens in place on a phone, beside the list on a computer | He never loses his place |
| All | The place's pages under the thumb; search, the eye and the bell at the top | Any page is two taps away, and nothing he uses today is gone |
| Home | Its order stands (his word, 2026-12-17); Waits on you gathers orders, messages, posts, the seal and the pipeline | One list to clear, and each row opens where it is cleared |
| Home, Calendar | Opens on the month, and fills itself from the Pipeline: what went live, and its look back | He writes nothing down twice |
| Messages | Your turn, Their turn, Done. An answer that says why a member left says so | He sees who waits, and the reason is counted by itself |
| Readers | The priest check is two ticks: the priest is real, it is really them. The seal cannot be given before both | A Gmail address proves nothing |
| Readers | Give Plus shows what the reader will see, and can go to him first | His note 6: a gift that is seen |
| Community | One list to decide, each with its two answers, and Undo for ten seconds | Four kinds of queue were one job |
| Orders | A line, like Stock: To order, Coming to us, To check, To post, Coming to them. Late ones first | He sees where every order is, and the button is always the next step |
| EIKON Box | Who gets one, packed or not; what is short is said with what it costs | A box with no address is seen before the day |
| Money, Members | On a trial, Paying, Leaving, Left, and beside them why they leave | The one number that says what to fix |
| Money, Costs | One row a cost; Delete is a quiet word | It was the brightest button on each card |
| Releases | One path of six steps with one button; an update that is out folds to a line | The boxes he did not use on the 2.0 day are gone |
| Services | One word leads: All well | He opens it to hear that |
| Traffic | Seven views become four; each source says how many came back | Many visits that do not stay are not growth |
| Traffic, In use | Praying readers, what is new and used again, and the heat map on the site's own pictures | The numbers agreed on 2026-12-23, each one a reason to change something |
| Email | What is going out leads; the emails that send themselves stand under it, the gift's among them | From Calendar, where nobody looked for them |
| Strategy | Eras, goals, targets and badges as they were; What 2.1 needs is new on the first page | An update waits until each is met |

**Left out on purpose:** the Markdown button on each list, Library files, Goals on Home (Strategy says the same), Catechism (`../admin-sections.md`, "I actually agree with your suggestions").

## Next, at his yes

1. The new frame: Run, Build and Grow, the pages' bar on a phone, one search. The Pipeline goes into the real admin with it.
2. Orders and the EIKON Box join Catalogue and Stock under one Shop.
3. Then, one at a time on their real data: Home, Messages, Readers with the priest check, Community, Money, Releases, Services, Email, Strategy.
4. Traffic last. Praying readers, features used again and the heat map are not counted yet: the privacy page says so first, then the counting starts, then the page can show it.
