# The gift of Plus, its new box and its email, built for the website

**State: the checker said yes for round 2, December 27, 2026 (`check.md`).** `after-check.patch` mends three small things it found, and has its yes too, on round 2's tree `c1695601`. Note 6, round 2 of `../README.md`. It is `../../gift-email/draft.patch` and then `../../gift-box/draft.patch`, whole, with two mends of mine and the checker's list. Built in a copy outside the repository; no app code of it is on the branch. No email left, no gift was made on a real account, no key was used.

**To lay it on:** `git apply --3way docs/plans/v2.1/desktop/gift/gift.patch`. It takes the place of the two drafts: lay this one alone. **`../pro-beside-plus/pro-beside-plus.patch` goes on first** and always goes up with it: the gift asks its rule who pays for what, and does not build without it.

**And then:** `git apply --3way docs/plans/v2.1/desktop/gift/after-check.patch`, over the gift as it stands in round 2:

1. **Pro for one who has turned their Plus off is a gift like any other,** with its email: it lasts, and nothing charges them. Only a renewal the store itself calls off counts. One that is paused, about to change or not told keeps the careful line, and so does one with another plan that charges on.
2. **Our box never comes up on `/gift/card`,** where a friend's printed card opens its own. It waits for the next page.
3. **The older form says the whole sentence:** "No Purify account uses that email yet. Ask them to sign in once, then send the gift."

On round 2's tree with it: types 0, lint 0 errors, 19,269 tests pass and none fails, the website builds, `apps-compat.mjs` passes. On that build the checker's `truth` is 37 of 38 (it was 35), `card` 12 of 12, `more` 7 of 7, `step` 11 of 11. **The one left:** Pro for one with Plus for life whose old Plus still renews gets the email that says nothing is charged for the gift, while that old Plus charges on. Not mended here. The app exports were not built. The claim's write of Pro (the check's number 1) goes with F-60's mend.

It touches: `app/api/admin/gifts/letter/route.ts`, `components/gifts/GiftBridge.tsx`, `lib/gifts/letter.ts`, `lib/gifts/noLetter.ts`, and in `lib/gifts/__tests__/`: `giftLetter`, `giftOpens`.

| File | What it is |
|---|---|
| `before-after.jpg` | The box today and with the patch, on a phone, closed and open |
| `computer.jpg` | The new box on a computer |
| `email.jpg` | The email on a phone, with its pictures and without |
| `rehearse.mjs` | The whole way, from his button to the reader's plan, with made-up people and a database made for it |
| `website.mjs` | The box on the built website: beside the other windows, tapped twice, signed out, and the design rules at four widths |
| `told.mjs` | What he is told before a gift goes, at both his doors, and that it is true. Run by the checker's `check/run.mjs` |
| `walks.patch` | One step mended in the two older walks, and `draw-every.mjs`, the box on every palette. For whoever runs them again; the app does not need it |
| `kept/` | The old box and its bell, listed for the Vault |

## The two mends

1. **A gift could be made twice.** When the website's answer was lost on the way and he tapped "Yes, send it" again, two gifts were made and two emails were sent. A quick double tap was safe already. Now the step names its gift once, and the second tap finds the first gift: one gift, one email. (`app/api/admin/gifts/route.ts`, `components/admin/tabs/GiftLetterStep.tsx`)
2. **Opening a gift could cost a member the time they had.** This one is on the live site today. The website marked the gift as opened, then read the reader's plan, and took a failed read for "no plan". A member who pays, or who has Plus for life, was then left with the gift's days alone. Now the plan is read first. If it cannot be read, nothing is opened and nothing is written: the box is tied again and says to try again. (`app/api/gifts/claim/route.ts`, with its own test)

## The checker's list, mended

1. **What he is told is true, for each.** Pro for one who pays for Plus: "They pay for Plus. Pro runs beside it for its whole time, and their store goes on charging them for Plus. No email goes with it." Plus for anyone who pays, and Pro for one who pays for Pro: "They pay for their plan. A gift's days are lost at their next renewal, or when they turn it off, so no email goes with it." RevenueCat says which plan they pay for, by the rule of the mend for F-58, and never their own row. If it can not say, or their Pro is on trial or in its last day, he reads the careful line. The older form on Subscriptions now asks first, and says the same words. All the lines stand in `lib/gifts/noLetter.ts`; the careful one goes once F-53 is mended.
2. **The days are theirs, or the gift still waits.** Marking a gift and writing its days are each tried once more. If the days are still not there, the gift is put back to waiting, for that reader alone. The dates are fixed before the first try, so trying again adds nothing twice.
3. **Pro for someone with Plus for life is a gift like any other,** with its email. Only if they also pay a store for Pro does he read the careful line.
4. **Someone who called an email of ours spam gets none.** The gift waits, and the step says so: "They marked an email from Purify as spam, so no email goes with it. The gift waits in Purify until they open it."
5. **The two tests:** nobody but an admin can make a gift, and a failed write is never answered as a yes.
6. **Of the small ones:** his own line runs in its own direction and a very long word breaks; the database's words stay in the server's log; the "Plus" button on a computer's bar goes as soon as the gift is opened; a reader's card says "Gift waiting" with what was sent and when.
7. **Seen on the way, and mended:** on a phone, the card of a reader with a long handle and address made the page wider than the screen. The live site does it today. One class in `components/admin/tabs/ReadersTab.tsx`.

**A gift of Plus to a member who pays is still lost at their next renewal.** That is F-53, another chat's work, and was left alone. The warning stands.

**Left of the checker's small ones:** a page loaded again half way is still a new gift, but the card now says that one waits. "The email went" is also said after a stop between "about to send" and "sent". Keep Plus still comes before a gift. An older gift's key sent by hand with other fields. Two different gifts opened in the same instant count as one, which the page can not do, since it shows one at a time. The activity log has no line for a gift.

## The proof of the mends

On round 2's newest tree with this patch in it (`2e128d3e`):

| What | How it went |
|---|---|
| Types, the whole unit suite, lint, the website's build | 0 errors; 19,154 tests pass and none fails; 0 lint errors; it builds |
| The checker's trials | `step` 11, `opened-and-written` 35 (see below), `keeps` 28, `once` 9, `mail` 42, `box` 90, `pro-beside-plus` 32: all pass. `who`: 38 of 39, the one being two gifts opened in the same instant. On the tree just before it, `d4daad34`: `breaking` 33 of 34, the one being F-60, older than this, and `a-paying-member` fails 28, which is F-53 |
| `told.mjs` | All 31, on a computer and a phone, with `checkMock` and pixels on the form and the step |
| `rehearse.mjs`, the whole way of a gift | Passes whole, on `d4daad34` |
| `apps-compat.mjs`, 1.9 and 2.0 | Passes. No file they stream is lost and no address is without a route |

**Not checked:** the real RevenueCat and the real mail service (stand-ins answered), his own phone, the iPhone's own engine.

**One line of the checker's bench is wrong,** and was left for the checker. `opened-and-written` means to lift its fault before the second tap (`times: 0`), but `check/bench.mjs:217` only adds to the list, so "however often it is tried" fails the second tap as well. In a copy where that line takes the fault away, all 35 pass; as it stands, 30.

## Checked before the checker's word, on the branch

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
- A server that stops between marking a gift and writing its days still loses it (F-54). Only one function in the database closes that.
- "Not yet" after a lost answer, and then beginning again, is a new gift.
- The admin's other two ways to give (the console's sheets and the Subscriptions page) send no name for the gift, so a lost answer there can still make two. They send no email.

## Every file it touches

- **The website:** `app/api/admin/gifts/route.ts`, `app/api/admin/gifts/letter/route.ts` (new), `app/api/gifts/claim/route.ts`, `app/api/admin/readers/route.ts`, `lib/entitlements/usePremiumTier.ts`, `app/globals.css` (four places, each beside its own family, none at the end).
- **The admin:** `components/admin/email/EmailFrame.tsx`, `components/admin/tabs/ReaderCard.tsx`, `components/admin/tabs/SubscriptionsTab.tsx`, `components/admin/tabs/ReadersTab.tsx`, `components/admin/tabs/GiftLetterStep.tsx` (new), `components/admin/tabs/cardButton.ts` (new), `lib/admin/sound.ts`.
- **The box:** `components/gifts/GiftBox.tsx`, `GiftBridge.tsx`, `CardGiftClient.tsx`, `TiedBox.tsx` (new), `Reliquary.tsx` (goes); `lib/gifts/cord.ts`, `letter.ts`, `noLetter.ts`, `opening.ts`, `words.ts` (new), `presentation.ts` and `chime.ts` (go); `lib/ambience/player.ts`.
- **The email:** `lib/email/giftGiven.ts` (new), `lib/email/kit.ts`, `lib/email/samples.ts`, `lib/links/go.ts`, `public/email/gift.png` (new), `docs/brand/kit/email/gift-art.mjs` (new).
- **The words:** `lib/i18n/messages/`, all 21, two lines each beside `cardGift`: `giftBox.fromUs` and `giftBox.free`.
- **Tests:** in `lib/gifts/__tests__/`: `claim`, `cord`, `giftLetter`, `giftOpens`, `opening`, `words`, and `presentation` (goes); in `lib/email/__tests__/`: `giftGiven`, `picturesShowElsewhere`, `samples`, `theme`; `lib/admin/__tests__/readers.test.ts`, `lib/entitlements/__tests__/plusPrepaint.test.ts`, `lib/ambience/__tests__/starts.test.ts`, `lib/links/__tests__/go.test.ts`, `lib/ui/__tests__/lookSurfaces.test.ts`, `lib/ui/__tests__/noRays.test.ts`.
