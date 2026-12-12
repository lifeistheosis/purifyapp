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

## Built (2026-12-12), drawn for his yes

His yes to the SQL the same day: "yes push it live and approve the video column". Built on the branch; the website waits for his yes to the pictures, and the column reaches the database with the code that uses it (`supabase/migrations/20261212081614_shop_product_video.sql`).

- **The reader** (`lib/shop/importListing.ts`, `videosIn`): the product's VideoObject, `og:video`, the page's `<video>` and `<source>`, and any video file in the page's own data with its slashes escaped (Temu's way); https files only, never a player page, each once, three at most.
- **The copy** (`app/api/admin/shop/import/route.ts`, `ingestVideo`; `lib/shop/shopVideo.ts`): the first video, on the photos' rights tick, into its own bucket (`shop-video`, MP4, WebM or MOV, 25 MB). Every redirect is checked like the page's own link, and the file is never read past 25 MB.
- **The card**: the video under the photos when it was kept; when the page has one and the tick was off, one line says how to keep it. The tick now reads "Copy the photos and video".
- **The save** (`app/api/admin/shop/products/route.ts`): `videoUrl` is taken only when it is in our own storage (`isOurVideo`), and is written only when a save sends it, so no save names the column before its SQL has run. The full form shows the video with **Remove the video**.
- **The product page** (`components/shop/ProductGallery.tsx`): the video is the second slide, its still the main photo, played only when tapped, sound off until turned on, nothing downloaded before the tap (`preload="none"`; the walk read `readyState` 0). On a computer its thumbnail is the still with the Play mark (`components/ui/icons/Play`); on a phone it is a dot like the photos', read as "Video" (`shop.video`, in all 21 languages). The dots, 10px to a finger before, now take a 44px tap each.
- **The apps already served** never see it: the video is a field they do not read, and every row of `shop_product_media` stays a picture.

Pictures (`docs/plans/v2.1/`): `listing-video-1-product-phone.jpg`, `listing-video-2-product-desk.jpg`, `listing-video-3-import-card.jpg`. Drawn on the real product page (a prayer rope with two photos, its catalog answer given a video in the drawing's browser) and on the import preview (`?sample=video`); the clip is a local file handed to the browser, in no repository. checkMock on the product page's gallery (all five palettes) and on the card: clean. Checked: typecheck, lint, the whole unit suite (17,277 passed; the 2 failures are `lib/build/__tests__/androidOptimization.test.ts`, on main before this), the Android export.

## The player of the shop's own (2026-12-12), drawn for his yes

His word on the first drawing, which used the browser's own player: "I don't like the overall design, honestly. I don't like the video player being an MP4. Like, I literally want a dedicated video player, and I want it to show good, honestly."

`components/shop/ProductVideo.tsx`, one player for the product page, the import card and the full form:

- **At rest:** the product's photo with one round play button on it (64px, the night ground at 60% with a fine ring, the Play mark of the set). Nothing is fetched before the tap.
- **Playing:** the film whole, standing on its own still softly blurred, so a tall clip fills the square without black bars. A slim bar along the foot, on a gradient of the night ground: play and pause (the prayers' player's own words), the time, a fine line to drag through the film, the total, sound (the set's Volume, crossed while off), full screen (`components/ui/icons/Expand`, new, in the set's stroke). Every control 44px to a finger.
- **Calm:** the bar rests 2.5 seconds into playing and comes back at a touch; with less motion asked it comes and goes without fading. Sound off until turned on; the clip loops, as a product's does.
- **Words:** Play and Pause are the prayers' own; Sound, Full screen and Position are new (`shop.videoSound`, `shop.videoFullScreen`, `shop.videoPosition`), in all 21 languages.
- **Found while drawing it:** a half-pixel line beside the video slide. The gallery's slides are 347.5px wide where the strip scrolls in whole pixels, and the player's solid ground showed through the half pixel the photos hide. The player now stands on the gallery's own vitrine, as the photos do, and the dots move the strip without a glide for a reader who asked for less motion.

Pictures: `listing-video-4-player-rest.jpg`, `listing-video-5-player-playing.jpg` (phone), `listing-video-6-player-desk.jpg` (computer). checkMock on the gallery, at rest and playing: clean on all five palettes. Walked at phone size with touch, the clip served in byte ranges as storage serves it: play, sound on (pressed), pause, the line dragged to 0:02 and the film there, the bar resting after 2.5 seconds. Full screen asks the browser and, on an iPhone, its own player: it waits for a walk on a real phone.
