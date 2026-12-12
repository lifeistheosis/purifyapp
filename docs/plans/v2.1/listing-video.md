# A listing's video

His word, 2026-12-12, on the import card: "the second system is to also import the video that's included in the listing. And yes, we will be including videos, if applicable, to the listings."

Nothing of this is built. It waits for his yes to the SQL below and, after it, to the drawing of the product page.

## What it does

1. **The import finds the video.** When the page carries one, the reader takes it: a share tag (`og:video`), the product data's `VideoObject`, a `<video>` on the page, or an `.mp4` in the page's own data. Temu shows our server a sign-in wall, so on Temu the video comes only with the page's source, pasted from his browser: the card already offers that step ("Temu hid its price and photos from us").
2. **The card shows it** under the photos, with the same rights tick the photos have. Ticked (the seller lets resellers use it), the video is copied into our own storage and saved with the listing. Not ticked, it is not saved at all: a video left on the seller's server can vanish or be blocked at any time, and the shop never shows what it does not hold.
3. **The product page shows it** as the second slide, after the main photo: the photo with a play mark, played only when tapped, muted until he or the reader turns the sound on. Nothing downloads before the tap. The look is drawn for his yes first, from the shop's own gallery.

## Why the video has its own column

Every store build in readers' hands draws each row of `shop_product_media` as a picture. A video put there would show as a broken picture in every app already installed (the rule "the website runs 2.0 in silence", `CLAUDE.md`). A column of its own on the product is a field the apps already ignore; only the website and the next store builds show the video.

## The SQL, for his sign-off

One column, safe to run twice:

```sql
-- A listing's video, copied into our own storage (docs/plans/v2.1/listing-video.md).
-- Its own column, never a row of shop_product_media: the store builds draw every media row as a picture.
alter table public.shop_products add column if not exists video_url text;
```

The catalog already reads every column of a product (`lib/shop/catalog.ts`, `*`), so nothing else in the database changes.

## Size and risk

- **Size:** a major change. The reader, the copy into storage (with a size cap, 25 MB), the import card, the full form (see or remove the video), the product page, and their tests.
- **Risk, some:**
  - *Rights.* A seller's video is the seller's, like the photos. It is kept only on his tick that the seller allows resellers to use it.
  - *Storage and bandwidth.* A video is many times a photo. It is loaded only when tapped, so a page view costs nothing extra.
  - *Temu's pages.* The reader has not yet seen a real Temu page source with a video in it. The first one he pastes is its test, and the reader is fitted to it if it misses.
  - *Phones.* The video plays inline, never full screen by surprise, and stays still for a reader who asked for less motion.
