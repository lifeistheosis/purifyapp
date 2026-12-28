# Two small things with no network (December 28)

Done at the Overseer's word of 14:02 UTC, ahead of the last hours. In no export yet: tried on the site's own dev server.

## 1. Orders said "TypeError: Failed to fetch"

- **Why:** the shop's card knows the engines' own words for "no network" and says its plain line instead. A read through the
  accounts' library (Supabase) puts the error's name in front, "TypeError: ", and the card did not know it so.
- **The mend** (`lib/api/networkFailure.ts`): it knows it with that name in front. One order's page and the messages with
  the shop read the same way, and are mended by the same line.
- **Seen in WebKit:** all three say "We couldn't reach the shop. Check your connection and try again.", in the 21 catalogs
  since 1.6. Held by a test that asks the library itself with no network.

## 2. An event's tall picture fell to a strip on an iPhone (the checker's find 13)

- **Why:** the picture gave its frame the height, and in the iPhone's engine one that has failed keeps no proportions.
- **The mend** (`components/history/EventPlate.tsx`) **is not the one line that was proposed.** With `aspect-ratio` on the
  picture itself WebKit here still drew the failed one square, 336 px where 440 are wanted. So the frame says its height,
  and the picture lies in it, as the two other shapes always did.
- **Seen in WebKit:** 440 px with the picture failed. In Chromium, seven events at 434, 320 and 1280 wide: with the picture
  no frame changes by a pixel, and without it each stands as it does with it. At 320 the old one grew there too, by the
  length of the picture's description. All 38 whole pictures have the proportions they say.

## Run, and not run

Types, lint and the whole unit suite: clean (19,925). Six checks fail on the old code. No export, no website build, no
iPhone: WebKit here is Ubuntu's own (`apt-get install webkit2gtk-driver xvfb`, driven by `WebKitWebDriver`), not Apple's.
