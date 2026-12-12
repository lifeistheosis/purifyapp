# The import, next: the extension, the cut-out, the card

His word, 2026-12-12, after importing his own Temu listing (6 photos and 1 video came in): "The whole entire copying the view source of the listing, I think that's really smart. But also I think we can incorporate that with and also fix the gaps in terms of parsing with our extension ... it could realistically be an all-in-one extension that also helps us with our parsing, and also that would help fill in the gap in terms of getting the videos, etc. Also, the UI of the import of product could be worked on. Also, there should be a button that automatically removes the background for a certain picture ... the white one, would actually look better if the background was removed ... And overall, the design could still be better, honestly. But yeah, it looks good though, getting better."

This file is the plan only. Nothing here is built until his yes.

## 1. The extension reads the listing

**What.** On a listing page (Temu, AliExpress, Amazon, Etsy, any shop), one click on the extension sends the page to our import, and the card opens filled. Pressing Ctrl+U, Ctrl+A and Ctrl+C goes away.

**Why it fills the gaps.** Our server sees Temu's sign-in wall. His browser sees the real page, signed in, with everything that loads late: the price, every photo and the video.

**How.**
- The extension reads the page only when he clicks it (Chrome's `activeTab`). It does not watch the sites he visits. Its only other site is purifyapp.net.
- It opens the admin's import and hands the page to it inside his browser.
- The admin page runs our own reader on it there. `lib/shop/importListing.ts` imports nothing, so it runs in a browser as it is. Only the product's name, price and photo and video links go to our server, which copies them as it does today.
- Privacy gain: today the pasted page source goes to our server whole, with whatever the page holds about his Temu account. It is not kept, but it travels. With this, nothing but the product's details leaves his computer.
- The paste stays as the fallback, for his phone or a computer without the extension.

**Open.** The extension's code is not in this repository. The SSM board's code is in its private repository (purify-ads), and this chat's brief is to leave the board alone. It needs his OK to open that repository, and his word on whether another chat is working on the extension now.

## 2. A button that cuts the background out

**What.** Tap a photo on the card and choose **Remove background**. The cut-out replaces it in the product's photos, saved in our storage beside the original, and **Undo** puts the original back. The shop's gallery draws no ground of its own behind a photo (`components/shop/ProductGallery.tsx`), so a cut-out stands on the page's own ground in every palette.

**Two ways to make the cut. His pick.**

| | A cut-out service on our server (recommended) | A free cutter in his browser |
|---|---|---|
| Quality | The cleanest edges; made for product photos | Very good (BiRefNet, MIT licence) |
| Where it works | Phone and computer | Computer only (too heavy for a phone) |
| Cost | A fee per photo, on the service's own price list | Free |
| Privacy | The photo goes to that company (a seller's public photo, not anyone's data) | Nothing leaves his computer |
| Size of the work | Small change: one route, one button | Major change: hosting the model and its engine ourselves, since nothing a page loads may come from another company (`lib/ui/__tests__/noThirdPartyLoads.test.ts`) |
| Risk | Safe; a key to keep (his, in Render) | Some risk: speed and memory differ by computer |

Not used, by licence: BRIA's RMBG models (non-commercial use only) and IMG.LY's in-browser library (AGPL, which would bind the app's code).

## 3. The card, redrawn

**Faults seen in his screenshot.**
- The video's time bar is too tight in its small box: the scrubber's dot sits on the end time.
- His listing's first photo, the cover, carries the seller's brand name (AFAWA) in its corner. Another shop's name on our cover reads as resold, which is not premium, and the name is the seller's mark.
- The size chart is the seller's own graphic, with small printed text. Among the other photos it looks cheap.

**The redraw, to draw for his yes.**
- **One place for the photos and the video.** The cover large, then the other photos and the video as tiles in one row, in the order the shop will show them. The video tile carries a play mark; tapped, it plays in the cover's large place, where its bar has room. The separate Video block goes.
- **Each photo can be acted on.** Tap a tile and three actions show under the row: **Make cover**, **Remove background**, **Leave out**. A left-out photo moves to a quiet "Left out" line that can bring it back.
- **Two columns on a computer.** Photos on the left, the details (name, cost, the three prices, section) on the right, so the card stops being one long column with empty space beside it. One column on a phone, photos first.
- **The paste shrinks to one line** once the extension is in use: "Or paste the page source".

It is drawn from the card's own component in the import preview (`/admin/import-preview`), checked with checkMock at phone width and on a computer, and each choice is justified to him before anything ships.
