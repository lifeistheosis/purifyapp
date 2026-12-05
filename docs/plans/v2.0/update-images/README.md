# The 2.0 banner, drawn for his yes

The plan is `../update-images.md`. This folder holds:

- `banner-2.0-original.jpg`: his picture as he sent it (2400 by 1792), the same as Find a parish's in Silver Night.
- `draft.patch`: the change the drawing was built from (the release's picture file, `lib/whatsNew/banner.ts`, `components/whats-new/ReleaseBannerPicture.tsx`, the bell's pinned row and What's new's head). Applies to the branch with `git apply`; nothing of it is on the branch until his yes.
- `draw.mjs`: draws the two stills from an export built with the draft, and runs checkMock on each part (every rule passed, 2026-12-05).
- `drawing.jpg`: the bell open on Today, and What's new from its top, at 390 wide.

## Each choice, and why

1. **The bell's pinned update wears the release's picture.** The bell is where a returning reader meets the update first. A picture says "something new happened" before a word is read, and it is the house's own art, so it reads as Purify and not as an advert. The words stand under the picture, never on it, so they read on every palette. Tapped, the picture travels into What's new: one move, the house's carry.
2. **What's new opens on the same picture.** The page begins with the picture the reader just tapped, so opening it feels like walking through a door, and it stands in the frame every Silver Night head has (16:9, the card's radius, no border), so it matches Discover and the places' pages. It replaces nothing on the page: the title and the release's card follow as before.
3. **One file serves every place.** The letter, Discord, the socials and the link preview take the same picture, cut to their sizes, so an announcement looks the same wherever a reader meets it. 8 KB as AVIF and 20 KB as WebP, inside the apps, so it shows offline.
4. **To weigh:** the picture is Find a parish's too. Recommended for 2.0 (it is the strongest of the set), with a picture of its own for each later release.
