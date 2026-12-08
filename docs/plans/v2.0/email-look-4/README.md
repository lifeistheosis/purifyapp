# Email look 4: every email, minimal and clean

Drawn 2026-12-08 by the arbiter, for his yes. Nothing here is live: the code waits in `look-4.patch` (and in the arbiter's working tree) until he says yes.

## His word

2026-12-08, after the Money screen's redesign ("looks clean keep this the standard when optimizing and refining the text design"): "can we revamp the email designs now", then "we will be revamping every email design to make it minimal and clean and optimized also not just the 2.0 drop email".

## What changes, and why

One look for all 34 emails, from all three builders: the account and shop emails (`lib/email/layout.ts`, `blocks.ts`), the list letters and his own (`kit.ts`, `kitLetters.ts`), and the welcome series with the fast's companion (`retention/look.ts`).

1. **The page is the letter.** No raised card on the page, no rule under the masthead. Why: fewer boxes, the words lead (his word, 2026-11-22: "I don't like the black box square design"). For the reader: nothing between them and what the email says.
2. **The cross and Purify set to the start, what the email is about at the far end** ("Your account", "Purify Shop"). Why: the same masthead on every email, so each reads as Purify at a glance.
3. **One heading, one quiet line.** A bold sans heading (28px on a phone, 32px wide) and at most one grey line under it (a date, the fast's day, a release's name). Why: Money's text standard (CLAUDE.md, "The text design standard"). For the reader: what the email is, in one look.
4. **Every word in the app's sans.** No serif, no italics; the sign-off plain. Where a reader has no DM Sans, the system's own sans (Segoe UI, Roboto, Apple's) rather than Arial. Why: his word on designs, all in the app's sans (2026-11-20, 2026-11-30). For the reader: sharper text on every phone.
5. **One button, across the column, 48 tall.** The same white pill in every email. Why: one action, easy to tap with a thumb.
6. **The foot under a hairline, set to the start**, with Unsubscribe 44 tall and the site. Why: it reads as the end of the letter, and every email keeps its Unsubscribe (his word, 2026-10-06).
7. **No night sky at the top of the fast's letters.** The Sunday letter and the fasting companion opened on the starry night; now the fast's day is the quiet line ("Nativity Fast · day 29 of 40"). Why: his word, 2026-11-30: "I don't like the galaxy thing". The forty pictures stay in `public/email/`.
8. **The welcome series stands on the page**, not in a dark card: heading, the step's picture, two short lines, the button, the three steps. Why: the same look as every other email.
9. **The saint card's button says "Read the life"**, not the saint's whole name again. Why: each thing once (his word, 2026-11-22); the card already names the saint. The plain-text part keeps the whole line.
10. **The 2.0 release letter opens like the rest:** its name at the heading's size, not 44px, and the cards' names smaller. Why: "also not just the 2.0 drop email". The words and pictures he approved for it do not change.

The colours do not change: Dark, the app's default, in every email.

## Checked

- `checkMock` on all 34 at 360, 390 and 412 wide: no finding (contrast, 44px targets, side stripes, sparkle, rays, em dashes), and no sideways scroll. A page made to fail was failed, so the check measures.
- Every email's words are the same words; only the drawing changed (one button label, item 9).

## The pictures

`1-account-welcome.jpg` to `5-series-first-week-1.jpg`: now beside new, at phone size. `6-owner-brief-new.jpg`: his morning brief, new. Every email is drawn by `lib/email/__tests__/emailGallery.test.ts` (in the patch):

```
EMAIL_GALLERY=/some/folder NEXT_PUBLIC_SITE_URL=https://purifyapp.net npx vitest run lib/email/__tests__/emailGallery.test.ts
```

## At his yes

1. Apply the look (`git apply docs/plans/v2.0/email-look-4/look-4.patch` if the tree lost it).
2. Bring the kit's builder (`docs/brand/kit/email/build.mjs`) to the same marks, so the tests that hold the letters to it character for character pass again (`kit.test.ts`, `goalHit.test.ts`, `retention/__tests__/look.test.ts`), and rewrite the tests that name the old look (`theme.test.ts`, `kitLetters.test.ts`, 20 in all), each with his word.
3. `READER_EMAIL_LOOK` to "4" (`lib/email/look.ts`), so the first automatic send in the new look goes to him alone.
4. CLAUDE.md: the emails are all sans now (the design rule's exception for the emails ends).
5. Typecheck, the unit suite, then the website at his word.

## Open question for him

His brief's money bar still uses the kit's blue, green and pink, while Money in the admin went to greys with red for what goes out. Bring the brief in line? (A change to the kit's own money colours.)
