# The import, next: the extension, the cut-out, the card

His word, 2026-12-12, after importing his own Temu listing (6 photos and 1 video came in): "The whole entire copying the view source of the listing, I think that's really smart. But also I think we can incorporate that with and also fix the gaps in terms of parsing with our extension ... it could realistically be an all-in-one extension that also helps us with our parsing, and also that would help fill in the gap in terms of getting the videos, etc. Also, the UI of the import of product could be worked on. Also, there should be a button that automatically removes the background for a certain picture ... the white one, would actually look better if the background was removed ... And overall, the design could still be better, honestly. But yeah, it looks good though, getting better."

His answers the same day: "yes open purify-ads, paid service, draw the new card". What was built, and what still waits for his yes, is at the end ("Built").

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

**His pick:** the service first (it went live with Photoroom on 2026-12-12), then the free cutter the same day, once Photoroom's free plan stopped at 10 cut-outs (under Built, below).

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

## Built (2026-12-12, on the branch, for his yes)

Nothing below is on the main web or in his Chrome yet.

**The card** (`components/admin/ImportListingPanel.tsx`, `components/admin/shop/ImportMedia.tsx`, the moves in `lib/shop/importShots.ts`). Drawn in the import preview (`/admin/import-preview`; `?sample=seller` and `?sample=hidden` for the other states), checkMock clean at phone width. On a computer the only flags are the buttons' 34px, the admin's mouse size everywhere.
- The large square is the shop's own vitrine, with the shadow the shop's gallery puts under a photo, so it shows the photo as the shop will. Under it, one quiet line says what it shows ("Photo 2 of 3 · cut out").
- Every photo and the video as squares in the shop's order; tap one for its actions: Make cover, Remove background (or Undo cut-out), Leave out (or Bring back). Every action holds still while a cut-out is on its way.
- The video plays in the large square, at the size it plays in the shop, so its bar has room. The player itself also drops its two times when it is narrower than 280px (`components/shop/ProductVideo.tsx`), which mends the editor's small box too.
- Photos still on the seller's server say so in one line, with **Copy to our storage** (the rights claim, made where it is needed); the copy keeps his cover, his order and what he left out.
- Two columns from 768px: the photos on the left (344px), the details on the right. One column on a phone, photos first.
- The draft saves the photos as he set them (`ImportDraftRequest.photos`) and leaves out a video he left out.
- Pictures: `import-next-1-white.jpg` (the white photo picked), `-2-cut.jpg` (its cut-out), `-3-phone-video.jpg`, `-4-seller.jpg`, `-5-hidden.jpg` (Temu's wall, with the extension there).

**Remove background, free and in his browser** (his word, 2026-12-12, once Photoroom's free plan stopped at 10 cut-outs: "no. i need a fully free local model"). `lib/shop/cutter.ts` cuts the photo on his own computer with BiRefNet lite at 512 (`studioludens/birefnet-lite-512`, MIT, its half-precision export, 94 MB) on ONNX Runtime Web 1.31.1 (MIT, its plain WebAssembly build on one thread). No company sees the photo: it comes from our own storage, is cut in the page, and the cut-out is stored beside it through `/api/admin/shop/media` as before. Only a photo in our own storage is offered the button (the rights tick), on the card and in the editor. The four files (the model and the engine's three) are pinned by version and SHA-256 in `lib/shop/cutterFiles.ts` and served from our own address, `/api/admin/shop/cutter/<file>`, to admins only, so the page loads nothing from another company (`lib/ui/__tests__/noThirdPartyLoads.test.ts`). The server checks the engine's files against their hashes; the browser checks the model's before it runs it and keeps it in its own cache, so only the first cut downloads it ("Getting the cutter ready, once · N%"). The admin's pages let WebAssembly compile (`'wasm-unsafe-eval'` in `lib/security/headers.ts`, admin pages only). The edges (`lib/shop/cutterMath.ts`): the model's mask is drawn up to the photo's size as its alpha, and the old ground's tint is taken out of the colour along the edge. Measured in the real card on this container's processor: the first cut 18 to 19 s (download, load and cut), each one after it about 8 s; his computer will differ, and a phone was not tried. Why this model: the full BiRefNet at 1024 ran out of memory on the browser's processor path and needs a graphics path not every computer has; ISNet's ONNX export is AGPL. Photoroom's route, helper, test and key are gone, so `PHOTOROOM_API_KEY` can be deleted from Render.

**The extension** (purify-ads, branch `import-handoff`, commit `5356f0a`; the board deploys from `ssm-online`, so his Chrome is offered nothing until that branch is merged there). SSM poster 1.5.0: on a shop's tab its window leads with **This listing** and **Send to Purify** (`import-next-6-popup.jpg`). The tab is read only then (`activeTab`); the worker holds it, opens the admin at `?import=1#tab=shop`, and `purify.js` hands it to the import once. The card reads the page in his browser (`lib/shop/importHandoff.ts`) and sends only the product's fields; the address loses its query (Temu's `_x_sessn_id`). Proved in his browser's place: `ssm/server/test/extension-import.e2e.mjs` (8 of 8), and on the card, a page with an account line in it went in and the request held none of it.

**Found on the way, fixed:**
- In the SSM poster since 1.4.0 (today, 08:44 UTC): the worker's `hello` case declared its own `from` without braces, so every other case reading the sender's `from` threw. Pairing a Chrome failed and Post now waited for the next round. Braced in 1.5.0; live until it ships.
- The import fetched each photo the page named, and followed redirects, with no check of where they led (the video already had one). A seller's page could have pointed the server inward. Every fetch of the import now checks each hop (`fetchChecked` in `app/api/admin/shop/import/route.ts`), and a photo is read no further than 25 MB.
- His first import after the release (2026-12-12, his screenshot): a Temu share link (share.temu.com) came in as one photo and no price, read "Share" as the seller, and missed his Temu shipping times. The server follows the link to Temu's sign-in page, which gives a title and its cover; the card took the cover for the whole gallery and offered nothing. Fixed: a shop is named by its own domain (`shopDomain`, so share.temu.com is temu.com, with his Temu times), and Temu's wall is read as hidden with or without its cover (`hidByTemu`), so the card says "Temu hid the price and the other photos" under the cover and points to Send to Purify (`import-next-7-share.jpg`). Tests in `lib/shop/__tests__/importAuto.test.ts` fail on the old code.
- His word the same evening, on the paste box: "i want the extension to automatically do this job seemlessly". With extension 1.6.0 (purify-ads, branch `import-read`), **Import** on a Temu link, a share link too, asks his Chrome instead of the server: a tab opens beside the admin, not in front, its page is read once loaded (and as Temu sent it when its data is not in what is shown), and it closes; the card says "Reading it in your Chrome" meanwhile, then fills with the price, every photo and the video. A check in place of the product leaves its tab in front to clear, and the card says so in the extension's words. Any other shop is read by the server as before; with 1.5.0 the card goes on as before. The extension's new permission is Temu's pages, for this alone. Proved: 15 checks in `ssm/server/test/extension-import.e2e.mjs`, and on the card with a stand-in for the extension (one request, the listing read in Chrome, the session code gone, no page sent).
- His word after it worked: "can we automate it even and remove the 2 click and paste process (i.e i paste in the link and click import products and it already does al of it and imports everything cleanly no need to the extra 2 clicks after i click import)". Now: the copy tick ("Copy the photos and video") is on until he turns it off, kept on his device, so the photos and video come in during the read; and the card saves itself as a draft once it has a name, a price, a section and what it is, then saves the same draft again after each change (cover, cut-out, price), staying open for his touches ("Saved as a draft" where the button was; Save as draft shows only if a save fails; More details opens the saved draft). A new link pasted over the last makes the button Import again, for a new card and a new draft. The risk named to him: with the tick on by default, every import records that the seller lets resellers use the photos (the sourcing row's resale flag). Walked in the preview with a stand-in for the extension: one Import, no other press, the read with the photos copied, one draft made, then updated after Make cover; checkMock clean at phone width.
- His word: "add remove background to the product editor too". The editor's photos (`components/admin/ProductMediaManager.tsx`) offer **Remove background** on a photo in our own storage, never on a seller's; the cut-out takes its place, the photo kept for **Undo cut-out** while the editor is open, and the editor's Save keeps it. Every row holds still while a cut-out is on its way. The check for "one of ours" moved to `lib/shop/ourPhoto.ts`, free of the server's modules, so the browser asks it too (a test holds its bucket to `SHOP_MEDIA_BUCKET`). Two older faults in the same rows, fixed with it: the alt-text field stood 39px under a finger (44 now), and the "Supplier image" badge had a dashed edge (solid now). Drawn on the real rows (`import-next-8-editor.jpg`, before and after); checkMock clean at phone width.


## 4. The phone (his word, 2026-12-13, with a phone screenshot: "update mobile parsing its not right")

**What happened.** No extension runs on a phone, so the server reads the link, and Temu shows a server only the page it makes for search engines: the name and a line of description, with no photo, no price and no product data (checked 2026-12-13 from a server, asking as a computer and as a phone). A share link's landing adds Temu's share preview as its picture (the product's photo inside an orange Temu card with the price and "View now"), which came in as the cover; the search-engine line ("Find ... at Temu") would have gone into the draft's description and "temu" into its maker.

**Fixed, on the branch for his yes to push.** From a Temu page our server reads, only the name and the address are kept (`temuServerRead` in `lib/shop/importListing.ts`), and a link that lands on Temu's home page (a share link that ran out) says so instead of bringing the home page's name. On a phone the box says to import the link on the computer, where the extension reads it, and the paste step, which a phone cannot do, is not offered; a computer keeps it. The cost line no longer repeats that the price was hidden (each thing once). Tests: `lib/shop/__tests__/importTemuServer.test.ts`, whose two route tests fail on the old code. Drawn at phone width in the preview (`?sample=share`); checkMock clean.

**The phone path. His pick.**

| | A. Start on the phone, finish on the computer (recommended) | B. The computer's Chrome reads it while the phone waits |
|---|---|---|
| What he does | Paste on the phone: the draft saves with its name, section, type and link, its price 0 until read. At the computer the Shop shows what is waiting; one press reads each in Chrome and fills the same draft | Paste on the phone: if Chrome is open on his computer, the extension reads the link within about a minute and the phone's card fills in |
| When it works | Always: the reading waits for the computer | Only while the computer is on with Chrome open; otherwise as A |
| The same link twice | Updates the draft it already made, never a second (on the computer too) | The same |
| Size of the work | Medium change, the website only, no database change | Major change: the website, extension 1.7.0 and a board release |
| Risk | Safe | Some risk: Chrome's background checks to be proved on his computer |

**Not done, and why.** Reading Temu from the server by passing as a search engine or by getting round Temu's checks: against Temu's terms, unreliable, and it could get the server's address blocked. Taking the photo out of the share preview: too small for the shop.

**His pick: A** (2026-12-13, "A"). Built on the branch:
- **The phone.** A Temu link that Temu kept from us saves as a draft at 0 once it has its name, section and what it is (`waitsForComputer` in `components/admin/ImportListingPanel.tsx`), and the box says what comes next: "On your computer, press Finish on it in the Shop, and Chrome reads them there." More details opens the saved draft.
- **The Shop's To finish** (`components/admin/shop/ImportWaiting.tsx`): each Temu draft with no photo yet (`toFinish` in `lib/shop/importAuto.ts`). On a computer, Finish opens the import on that draft ("Finish a product"), reads it as Import does (in Chrome, from the extension) and saves over the same draft; on a phone the list stands without the button.
- **The same listing twice**, by any of its links (`listingKey`: Temu's product number, any other shop's address without its query): a draft takes the card's saves, never a second draft; a piece on sale or hidden is named on the card and nothing is saved; an archived one is let go, to come back as a new draft.
- **Nothing goes live without a price** (`lib/shop/priceGate.ts`), on the editor's save and on the shelf's switch. Checkout charges the price on the row and the database allows 0, so a draft waiting at 0 could otherwise have gone live for nothing.
- Tests: `lib/shop/__tests__/importFinish.test.ts` (its shelf's-switch test fails on the old route). Walked in the preview with real taps (`?sample=share` on a phone, `?sample=waiting`, `?known=draft` and `?known=live`): checkMock clean at phone width; on a computer the only flags are the admin's 34px mouse-size buttons.
