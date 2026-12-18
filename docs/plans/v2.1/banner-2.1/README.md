# 2.1's picture, picked for his yes

His word, 2026-12-18: "Pick a 2.1 picture". Each release gets a picture of its own (`docs/plans/v2.0/update-images.md`).
2.1 had none, so build 113 shows the bell's pinned update as its row alone, and 2.0's moonlit church is kept for 2.0.

## The pick

`banner-2.1.jpg` (to look at), with `banner.webp` (21 KB) and `banner.avif` (10 KB), all 1600 by 900: the Silver Night
picture `docs/brand/art/mist/picked/email-release.jpg`, cut to 16:9 at its full height around the church (x 66 to 966
of 1024) and enlarged with Lanczos to the banner's size.

## Each choice, and why

1. **A church, plainly Orthodox.** 2.1 is "Your Church, and the readings for every day". Domes and three-bar crosses
   say the release's subject before a word is read.
2. **Its own picture, standing nowhere else.** It is one of the Silver Night pictures he picked on 2026-11-27, made
   for the spot "Email, A new release", and used nowhere yet. So it stands on no other screen, where 2.0's is also
   Find a parish's.
3. **A series with 2.0.** The same black and white mist as 2.0's moonlit church: 2.0 the church at night, 2.1 the
   church as the sky lightens behind it. The light is a soft glow on the horizon, no rays; no parchment.
4. **The same two places.** Over the bell's pinned update and at the head of What's New, in the frame of his yes of
   2026-12-05: the words stand under the picture, never on it.

## To weigh

- The domes are the onion domes of the Slavic Churches, and the setting serves twenty-four. Most readers will see
  simply "an Orthodox church".
- Gemini gave it at 1024 wide, so the cut is enlarged 1.78 times: sharp on a phone, a little soft at full size on a
  large computer screen. A larger copy, if he has one, replaces it with no other change.

## His yes, and what was built

His word, 2026-12-18: "Use the mist church". Built the same hour: the two files in `public/whats-new/2.1/`; the 2.1
entry first in `RELEASE_BANNERS` (`lib/whatsNew/banner.ts`) whose words say what is in it ("An Orthodox church with
onion domes and crosses rising out of a sea of mist, hills behind it under a pale sky."); its row in
`docs/licensing/SECTION_MEDIA.md`, Silver Night, with the 2.0 picture's row, which was missing; and
`lib/whatsNew/__tests__/banner.test.ts` holds it. `in-whats-new.jpg`: What's New at 390 wide on the website's
dev server of the branch, the picture loaded from `/whats-new/2.1/banner.avif` at 1600 wide. The next test build
carries it, where the gate measures it on the export.
