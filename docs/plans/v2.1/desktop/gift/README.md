# The gift of Plus, its new box and its email, built for the website

**State: finished by its builder, December 27, 2026. Waiting for a fresh checker.** Note 6, round 2 of `../README.md`. It is `../../gift-email/draft.patch` and then `../../gift-box/draft.patch`, whole, with two mends of mine. Built in a copy outside the repository; no app code of it is on the branch. No email left, no gift was made on a real account, no key was used.

**To lay it on:** `git apply --3way docs/plans/v2.1/desktop/gift/gift.patch`. It takes the place of the two drafts: lay this one alone.

| File | What it is |
|---|---|
| `before-after.jpg` | The box today and with the patch, on a phone, closed and open |
| `computer.jpg` | The new box on a computer |
| `email.jpg` | The email on a phone, with its pictures and without |
| `rehearse.mjs` | The whole way, from his button to the reader's plan, with made-up people and a database made for it |
| `website.mjs` | The box on the built website: beside the other windows, tapped twice, signed out, and the design rules at four widths |
| `walks.patch` | One step mended in the two older walks, and `draw-every.mjs`, the box on every palette. For whoever runs them again; the app does not need it |
| `kept/` | The old box and its bell, listed for the Vault |

## The two mends

1. **A gift could be made twice.** When the website's answer was lost on the way and he tapped "Yes, send it" again, two gifts were made and two emails were sent. A quick double tap was safe already. Now the step names its gift once, and the second tap finds the first gift: one gift, one email. (`app/api/admin/gifts/route.ts`, `components/admin/tabs/GiftLetterStep.tsx`)
2. **Opening a gift could cost a member the time they had.** This one is on the live site today. The website marked the gift as opened, then read the reader's plan, and took a failed read for "no plan". A member who pays, or who has Plus for life, was then left with the gift's days alone. Now the plan is read first. If it cannot be read, nothing is opened and nothing is written: the box is tied again and says to try again. (`app/api/gifts/claim/route.ts`, with its own test)

The warning before a gift to a member who pays stands, as it must: **a gift to them is still lost at their next renewal.** That fault touches billing and was left alone.

## Checked

| What | How it went |
|---|---|
| Types, the whole unit suite, lint, the website's build | 0 errors; 18,873 tests pass and none fails; 0 lint errors; it builds |
| Another window due the same day: a release's tour, a priest's welcome, a saved day, Keep Plus | The gift comes last, never two together, a minute apart. Each alone with it, and all five, on a phone and on a computer |
| The box tapped twice | Asked for once, and it does not come again |
| Signed out | Nothing is asked for, no box. From the email's button: sign in, the profile, the box. Signed out while the box stands: tied again, with words, and it can be put away |
| A reader who pays | He is warned first, and they get no email. Opened, the days are added to what they have, and the card says the right day |
| A reader with Plus for life | He is warned first, and they get no email. Still for life after opening, and the card says "No expiry" |
| "Yes, send it" tapped twice, and tapped again after a lost answer | One gift, one email, both ways |
| The email with pictures off | Every word and the button stand. An empty frame stands where the box was, and the mark is missing |
| `checkMock` with pixels, on the built website | The box tied and open at 390, 800, 1032 and 1440, in English and Arabic, on the seven palettes: all pass |
| All 21 palettes and looks | All 26 states of the drawing pass |
| The built Android app (`gift-email/walk.mjs`, `gift-box/walk.mjs`) | Every step passes, but for one that was out of date (below) and one that is slow (below) |
| The apps in the stores | `apps-compat.mjs` passes for 1.9 and 2.0. `/api/gifts/claim` read against both builds' own `GiftBox.tsx`: they send the same thing, and look only at whether it went well |

**Slow, and said plainly:** made four times slower, this machine's processor drew the opening's longest frame in 60 to 68 ms, and the walk's own limit is 60. At its own speed no frame is late. The box's drawing is as he said yes to it, so nothing was changed. A real older phone will tell.

**Out of date, and mended in `walks.patch`:** both older walks reload the page and expect the box at once. Since then the minute between two windows holds through a reload, so the walk now closes the tab in truth. The box does come back.

## Not checked

A real phone, the iPhone's own engine and the iOS export; a real mail app; a real email leaving; a screen reader; the 20 other languages by someone who speaks them. After the last run on the Android app, only the branch's newest was taken in and a test was changed.

Lint gives no warning in any file of the patch; the 89 it gives elsewhere are the branch's own.

## Seen, and left

- Opening a gift with Plus for life turns the plan's source from "lifetime" to "gift". They lose nothing, and his own numbers would file them wrong. Today's own.
- A gift is marked opened a moment before its days are written. If that last write fails, it wants mending by hand. Today's own.
- "Not yet" after a lost answer, and then beginning again, is a new gift.
- The admin's other two ways to give (the console's sheets and the Subscriptions page) send no name for the gift, so a lost answer there can still make two. They send no email.

## Every file it touches

- **The website:** `app/api/admin/gifts/route.ts`, `app/api/admin/gifts/letter/route.ts` (new), `app/api/gifts/claim/route.ts`, `app/globals.css` (four places, each beside its own family, none at the end).
- **The admin:** `components/admin/email/EmailFrame.tsx`, `components/admin/tabs/ReaderCard.tsx`, `components/admin/tabs/GiftLetterStep.tsx` (new), `components/admin/tabs/cardButton.ts` (new), `lib/admin/sound.ts`.
- **The box:** `components/gifts/GiftBox.tsx`, `GiftBridge.tsx`, `CardGiftClient.tsx`, `TiedBox.tsx` (new), `Reliquary.tsx` (goes); `lib/gifts/cord.ts`, `letter.ts`, `opening.ts`, `words.ts` (new), `presentation.ts` and `chime.ts` (go); `lib/ambience/player.ts`.
- **The email:** `lib/email/giftGiven.ts` (new), `lib/email/kit.ts`, `lib/email/samples.ts`, `lib/links/go.ts`, `public/email/gift.png` (new), `docs/brand/kit/email/gift-art.mjs` (new).
- **The words:** `lib/i18n/messages/`, all 21, two lines each beside `cardGift`: `giftBox.fromUs` and `giftBox.free`.
- **Tests:** in `lib/gifts/__tests__/`: `claim`, `cord`, `giftLetter`, `giftOpens`, `opening`, `words`, and `presentation` (goes); in `lib/email/__tests__/`: `giftGiven`, `picturesShowElsewhere`, `samples`, `theme`; `lib/admin/__tests__/readers.test.ts`, `lib/ambience/__tests__/starts.test.ts`, `lib/links/__tests__/go.test.ts`, `lib/ui/__tests__/lookSurfaces.test.ts`, `lib/ui/__tests__/noRays.test.ts`.
