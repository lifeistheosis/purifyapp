# Gate 2.1-1: what it found, to be mended in the next test build

The gate runs after test build 112, by his word ("run the apk then do the checks"); each finding here is mended in
the next test build, with a test that fails on build 112's code, and named to him.

## 1. "Try again" with no connection changes nothing (tap walk, English, chunks 2 and 6)

`/campaigns/detail/`, `/campaigns/mine/`, `/campaigns/new/`, `/campaigns/rules/`, `/community/moderate/` (chunk 2),
`/shop/` and `/shop/ambassador/` (chunk 6): each
reads the main web, and with no network shows its error with a "Try again" button
(`components/campaigns/CampaignsClosed.tsx` and the other campaign screens, `askCampaignsAgain`;
`components/community/moderation/ModerationClient.tsx`). Tapped with the network still away, the retry fails at once
and the screen stands as it was: "the tap changed nothing". The walk is offline this gate (the chain's header says
why), which is how it came to light; a reader on a train meets the same dead button. To mend: the button says it is
trying while the request runs, and a retry that fails again says so in its line under the error.

## 2. Prayers' head on a phone: two lines under 4.5:1 on the warm palettes (guard walk, English, chunk 4)

On `/prayers/` at 390 by 844, the words over the head's picture (`/sections/prayers.v4.jpg`, under the shade
`prayers-hero-shade-top` in `components/mobile/PrayersHero.tsx`), measured on the pixels under their letters:

- the page's title "Prayers" in the header: 4.33:1 on Candlelight (Dark 5.76, Light 5.92, Black 6.61, Monastery 4.82,
  Councils 4.69, Cappadocian 4.65);
- the header's quiet "Plus" (`MobileHeader ... quietPlus`, 2.1's batch 6 for a reader without Plus): 3.56:1 on
  Candlelight, 3.91 on Monastery, 3.85 on Councils, 3.78 on Cappadocian (Dark 4.60).

The need is 4.5:1 on every palette (the pre-build gate's rule 2). To mend: the head's top shade darkens enough on
the warm palettes for both lines, or the quiet Plus takes the full ink; checked by the guard walk's own measure on
the mended export.

**Mended on the branch.** The quiet pill takes the plate the bar's round buttons and the silver pill stand on
(`data-pill-plate`, set for the held graphite and the quiet one alike, `components/nav/MobilePremiumButton.tsx`), and
the bar's name wears the close halo while the bar is clear over the picture, paper under the ink on Light
(`app/globals.css`, "the bar over the picture"). Measured with checkMock's own pixel measure on the branch's /prayers/
at 390 by 844 in the app's shell: before, the gate's own numbers exactly (4.33 and 3.56 on Candlelight); after,
"Prayers" 9.81:1 and "Plus" 7.86:1 at their least, on Candlelight. Held by `lib/ui/__tests__/wordsOnPictures.test.ts`,
which fails on build 112's code. The bar before and after, on Candlelight: `img/finding-2-before-after.png`.
