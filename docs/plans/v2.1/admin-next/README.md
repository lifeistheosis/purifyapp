# The admin, redrawn section by section

His word, 2026-12-23, on the pipeline's drawing: "Honestly, that looks so beautiful. Honestly, can you start revamping the other sections also on the admin panel? Also, I know there's some issues with the stock section. I literally want you to revamp the stock and revamp the catalog specifically." The same hour he sent a picture of the bell's box, where one address ran over the next card (not kept: it shows a reader's address).

**Drawn, for his yes. Not in his admin yet, but for the bell, which is fixed in the bell's own code and waits for the next website update.** `app/admin/next-preview` holds every section as it is redrawn, in the order of `../admin-sections.md`; `?page=pipeline` opens on the Pipeline (`../pipeline/README.md`). Pictures: `phone.jpg`, `computer-stock.jpg`, `computer-catalogue.jpg`. He was also sent it as one file to tap through. `checkMock` passes on seven states at phone size, with no sideways scroll and no page error.

**What is made up:** each cost (a third of the price), what sold, the buyer who waits and the purchase on its way. The titles, prices, photos and counts are the shop's public ones, read that day.

## What was wrong with Stock

- **It told him to spend.** `lib/shop/stockPlan.ts` keeps two of every piece, so a shop that buys most pieces when they sell opened on an order for nearly all of them. Now only what someone has paid for asks to be bought (`lib/shop/stockPlaces.ts`). Filling the shelf is one quiet line under it, and says it can wait.
- **Each list worked its own way:** a tap to order, a button to receive, and a count that was a hidden button. Now a row opens the piece, everywhere.
- **A piece was in two places.** The Catalogue said "stock not counted" while Stock held the count. Now one piece has one panel, from either view.

## The choices

| The choice | Why | What it does for him |
|---|---|---|
| Stock is a line: To buy, On its way, On the shelf, Sold | It is the way a piece travels, and the look he liked | He sees where everything is in one glance |
| It opens on Do next | A buyer who waits comes before a count | The first row is the first thing to do |
| Rows in place of small cards | A card cut the icon's face and the name | Every photo is whole, and names have two lines |
| "Bought when it sells" | "Special order" is a word for the shop's code | It says what he does |
| Needs a look, first in the Catalogue | A piece nobody can buy looked like the others | A sold out piece is seen the day it happens |
| Price and what he keeps on every row | They are what the Catalogue is for | No piece has to be opened to be judged |
| The large photo and the panel beside the list, on a computer | Half the screen was empty | He works through the list without losing his place |
| One Add a piece, with two ways in | Two buttons and six links crowded the corner | The other pages stand as rows at the foot |
| Pages of a place under the thumb, on a phone | More was a page of its own | Any page is one tap away |
| The bell as a list | Cards scrolled sideways and ran into each other | Every word is whole, the newest first, new ones marked |

**Left out on purpose:** Marketplace and Merchant applications (`../admin-sections.md`: hidden unless other sellers are coming; his call).

## Next, at his yes

1. Catalogue and Stock read the shop's own data and save through the routes they use now (`/api/admin/shop/stock`, the product editor), and take the old pages' place.
2. Orders and the EIKON Box, so the Shop is whole. Then Traffic, Home, Money, Messages, Readers, Community, Releases, Email, Services and Strategy, one at a time.
