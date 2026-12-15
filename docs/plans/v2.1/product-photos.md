# The product editor's photos

His word, 2026-12-15, with a screenshot of the editor's Images section: "can you make this design better. allow me to easily paste in photos or drag in photos (multiple if available) and a simple reorganize image system and a easy photo as a cover. just overral make the ux experience btter for me. no long unneccesary sections".

**Where it stands:** built on the branch and walked; on the website only at his yes.

## What changed, and why

- **One row of squares, not a long row per photo.** Each photo stands in the shop's own lit vitrine, as the import card draws them (his yes of 2026-12-12, `components/admin/shop/ImportMedia.tsx`). The full storage address on every row is gone: it said nothing he acts on.
- **The first is the cover, and says so** on its square. Make cover puts the picked photo first; dragging one to the front does the same.
- **Drag to reorder.** With a mouse, a photo moves once it has gone a few pixels. On a phone, a photo moves once a finger has held it still a moment, so a quick swipe across the photos still scrolls the page. Earlier and Later move the picked photo one place without dragging, for a screen reader and for anyone who would rather tap.
- **Photos in every way at once.** Add opens the picker for several photos. While the editor is open, a paste (Ctrl+V) adds the photos on the clipboard, one or several, or a photo's link. Files dropped anywhere on the page are added too, and the page says "Drop the photos to add them" while they are over it. A link pasted into a field stays that field's. A file that is not a photo is named and left out.
- **Each photo shows at once** while it uploads, and takes its place as soon as it is stored.
- **One photo's details at a time.** The picked photo has its actions under the row: Make cover, Earlier, Later, Remove background (or Undo cut-out), Remove (with Undo), and its alt text. A new photo's alt text is the product's title until he writes another.
- **Two lines of words in all.** The section is named "Photos", with one quiet line: "The first is the cover · drag to reorder · paste or drop to add" ("hold a photo to move it" on a phone).

## What stays

- Remove background, in his own browser, on a photo in our own storage (`lib/shop/cutter.ts`).
- A cover still on a seller's server is said: "The cover is on the seller's server · the shop hides this listing until the cover is ours" (`lib/shop/imageRights.ts`).
- Nothing reaches the shop until **Save product**, as before.

## Checks

- `lib/shop/__tests__/photoInput.test.ts`: the photo types and the size cap held equal to the upload's own, which pasted links are photos, the moves, each photo's key.
- The walk of `/admin/photos-preview` (the shop's own pictures; the upload and the cut-out answered in the browser), 36 checks: a mouse drag; a held finger on a phone (real touch events) and a quick swipe that moves nothing; Earlier, Later and Make cover; Remove and Undo; one photo pasted and two at once; a pasted link, a link pasted into the alt text left alone, pasted words ignored, a PDF named and left out; two files dropped, with the drop taken so the tab never opens the file; Remove background and Undo cut-out; the seller's cover said and cleared; an editor with no photos.
- checkMock: clean on a phone. On a computer only the admin's 34px mouse buttons, its convention everywhere, and the screen reader's unseen lines, named.
- The drag is `@dnd-kit/core`, already in the app's packages: nothing new is installed.

## Pictures

- `product-photos/1-computer.jpg`: the editor on a computer, the cover picked.
- `product-photos/2-phone.jpg`: on a phone, a photo picked, every action 44px.
- `product-photos/3-drop.jpg`: photos dragged over the page.
