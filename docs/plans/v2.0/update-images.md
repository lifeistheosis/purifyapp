# Pictures in updates: the 2.0 banner, and a picture for every release

His word, 2026-12-05 about 19:15 UTC, with the moonlit church: "this is gonna be the banner for our new update also v2.0 (find a way to incorporate images in our updates and patch notes and banners for announcements etc)".

A plan for his yes. Nothing here is built until he says so; the one still is drawn from the app's own components on the export and passes checkMock first.

## What the picture is

It is already Purify's own: the same picture as Find a parish in Silver Night (`public/art/parish.webp`, 1024 by 765, made with Gemini and recorded in `docs/licensing/SECTION_MEDIA.md`). His copy is the full size, 2400 by 1792, kept in this folder as `banner-2.0-original.jpg`. So there is no new right to clear.

One thing to weigh: the picture would then stand for two things, the parish door (Discover, and the head of Find a parish) and the 2.0 update. Not on one screen, so the rule of each thing once holds, but a reader may meet it twice in a day. Recommended: yes for 2.0 (it is the strongest picture of the set and says "the Church at night", which is the release), and each later release gets a picture of its own.

## Where a release's picture stands (phone first)

1. **The bell's pinned update.** The row that opens What's new becomes a card: the picture at 16:9 to the card's edge, "What's new in 2.0" and the release's line under it. Tapped, the picture travels into What's new's head (the house's carry: a card that opens its own page carries its picture into it).
2. **What's new's head.** The picture as the page's head, in the frame every Silver Night head has (`components/art/ArtHead.tsx`: 16:9, the card's radius, no border), above the title. Still, or its mist drifting at one slow speed; reduced motion keeps it still.
3. **The release letter.** The picture at 2:1 heads the letter (look 3, `lib/email/look.ts`), dark in light and dark mail alike.
4. **The drop kit.** Discord, the socials and the link preview carry it (`docs/DROP.md`): 1200 by 630 for a link, 1080 by 1350 for a post.
5. **Patch note lines** already take a before and an after picture (2.0, `lib/whatsNew/patchNoteShape.ts`). Unchanged.
6. **The weekly board message** (announcements in the bell) can take a picture of its own, 16:9, over its words. This one needs a column on the board's table, so its SQL waits for his yes; it is the second step, not the first.

## How it is kept

- One small file names each release's picture (`lib/whatsNew/banner.ts`, as `highlights.ts` names the release's pills), and the picture ships inside the apps (`public/whats-new/<release>/banner.{avif,webp}`, 1600 by 900, about 80 KB each, the art pipeline's own sizes). So it shows offline, needs no migration, and changes nothing the live store builds read (`scripts/apps-compat.mjs`).
- Later, if he wants to set a release's picture from the admin panel without a build: an upload to the `whats-new` bucket the note pictures already use, and a column on `patch_notes` (SQL for his yes then).

## What is held to the rules

- No parchment, no rays, no sparkle, no side stripe: the picture has none, and checkMock measures the drawn screens.
- Words never stand on the picture where they could fall under 4.5 to 1: on the card they stand under it, on the page the title stands under it.
- One move: the carry from the bell to the page. No pop, no bounce.

## The order

1. His yes to this plan and to the one still (the bell's card and What's new's head, at 390 wide).
2. Built with tests, the 2.0 picture first; the letter and the drop kit take it from the same file.
3. The board's own picture, with its SQL, at his word.

## His yes, and what was built (2026-12-05)

His word about 19:55 UTC, on this drawing and the Notifications redesign: "yes for all but let's talk about the streaks". Built from `update-images/draft.patch` as drawn: `lib/whatsNew/banner.ts` (the 2.0 picture, 1600 by 900, 8 KB as AVIF and 20 KB as WebP, in `public/whats-new/2.0/`), `components/whats-new/ReleaseBannerPicture.tsx`, the bell's pinned update and What's new's head. `lib/whatsNew/__tests__/banner.test.ts` holds it and fails on the code before it. The letter, the drop kit and the board's own picture are the next steps, each at his word.
