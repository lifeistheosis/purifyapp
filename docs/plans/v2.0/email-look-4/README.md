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
6. **The foot under a hairline, centred** (his word, 2026-12-08: "can you put the unsubscribe and the purifyapp.net down in the middle of the bottom"): why the email came, Unsubscribe 44 tall, then the three lines of item 12. Why: it reads as the end of the letter, and every email keeps its Unsubscribe (his word, 2026-10-06).
7. **No night sky at the top of the fast's letters.** The Sunday letter and the fasting companion opened on the starry night; now the fast's day is the quiet line ("Nativity Fast · day 29 of 40"). Why: his word, 2026-11-30: "I don't like the galaxy thing". The forty pictures stay in `public/email/`.
8. **The welcome series stands on the page**, not in a dark card: heading, the step's picture, two short lines, the button, the three steps. Why: the same look as every other email.
9. **The saint card's button says "Read the life"**, not the saint's whole name again. Why: each thing once (his word, 2026-11-22); the card already names the saint. The plain-text part keeps the whole line.
10. **The 2.0 release letter opens like the rest:** its name at the heading's size, not 44px, and the cards' names smaller. Why: "also not just the 2.0 drop email". The words and pictures he approved for it do not change.
11. **His morning brief's money bar in the Money screen's colours** (his word, 2026-12-08, on the bar: "better color for this"): greys for money in, Plus the lightest, Shop mid grey, the EIKON Box dark grey, and "Given back" in red, as the admin's Money chart draws them (`app/admin/admin-theme.css`, `--adm-money-*`). It was the kit's blue, green and pink. Why: one set of money colours across the panel and the brief, which the brief's own rule asks for ("drawn in the email in the money chart's colours").

12. **Every email ends on who sent it, Uber's way** (his word, 2026-12-08: "every email must include the 'This is a promotional email from Uber Technologies', its address, 'Uber.com' example and check what other things every email must include"): "This is a promotional email from Purify Orthodox LLC", the postal address, and purifyapp.net, centred under Unsubscribe. The first line says truly what the email is: promotional (the shop's offers, cart reminders, the release news, the winback), a newsletter (the Sunday letter, the monthly note, the community digest, the name day, the welcome series and the fasting companion), a service email (account, membership, orders, support) or, for his brief and goal email, internal. Drawn by the shells (`lib/email/identity.ts`), so no email can leave it out.

Every other colour stays: Dark, the app's default, in every email.

## What every email must carry, and where it is

Checked 2026-12-08 against the US law for commercial email (CAN-SPAM, 15 U.S.C. 7704), Canada's (CASL), and Gmail's and Yahoo's rules for bulk senders:

1. **Who sent it, truly.** The sender's line names Purify Orthodox LLC, from `LEGAL_NAME` (`lib/legal/entity.ts`), the one place the name lives; the From and Reply-To are Purify's own (replies reach support). The exact form is confirmed: the legal business name Mercury verified for both of the LLC's accounts reads "Purify Orthodox LLC", no comma (read 2026-12-08); a Florida LLC (his word, 2026-11-10).
2. **What kind of email it is.** A promotional email says so. (The law excuses lists a reader turned on, as all of Purify's are; it is said anyway.)
3. **A valid postal address, exactly the LLC's** (his word, 2026-12-08: "ensure its our exact address that listed and our accurate info for our llc (IMPORTANT)"). Every email prints the server's `EMAIL_POSTAL_ADDRESS` word for word and nothing else; no file, picture or chat holds the address (his rule of 2026-11-10: "never the address"), and a list email refuses to send without it (`consent.ts`). The pictures mark where it stands. **Open:** the setting was made on 2026-09-15, before the LLC, and nothing records it since being changed to the LLC's mailing address (OWNER-STEPS, "Mail"; "Mail done" never came back). His check: Admin, Releases, Email, "Send a test to me": the test's last lines show the address the server holds. If it is not the LLC's exact mailing address: Render, the purifyapp web service, Environment, `EMAIL_POSTAL_ADDRESS`, the address on one line as the LLC has it, Save and deploy, then one more test. A PO box or a registered virtual mailbox, never a home: it is printed in every email.
4. **A clear way to stop.** Unsubscribe in every email, and on every list email the one-click headers Gmail and Yahoo require (List-Unsubscribe, List-Unsubscribe-Post), already in place.
5. **Why it came.** The reason sentence, in every email.
6. **A way to reach a person.** The site, and "Reply to this email and it reaches a person" on service emails.
7. **A plain-text copy.** Every email has one.

## Checked

- `checkMock` on all 34 at 360, 390 and 412 wide: no finding (contrast, 44px targets, side stripes, sparkle, rays, em dashes), and no sideways scroll. A page made to fail was failed, so the check measures.
- Every email's words are the same words; only the drawing changed (one button label, item 9).

## The pictures

`1-account-welcome.jpg` to `5-series-first-week-1.jpg`: now beside new, at phone size. `6-owner-brief-new.jpg`: his morning brief, new, with the grey money bar. All 34, new, on one page for him: https://claude.ai/artifact/EU4kgBraW4rY5zwoKqVCNt Every email is drawn by `lib/email/__tests__/emailGallery.test.ts` (in the patch):

```
EMAIL_GALLERY=/some/folder NEXT_PUBLIC_SITE_URL=https://purifyapp.net npx vitest run lib/email/__tests__/emailGallery.test.ts
```

## At his yes

1. Apply the look (`git apply docs/plans/v2.0/email-look-4/look-4.patch` if the tree lost it).
2. Bring the kit's builder (`docs/brand/kit/email/build.mjs`) to the same marks, and the kit's money colours (`docs/brand/kit/tokens.css`, `--k-money-*`, with a new `back`) to the admin's, so the tests that hold the letters to it character for character pass again (`kit.test.ts`, `goalHit.test.ts`, `retention/__tests__/look.test.ts`), and rewrite the tests that name the old look (`theme.test.ts`, `kitLetters.test.ts`, 20 in all), each with his word.
3. `READER_EMAIL_LOOK` to "4" (`lib/email/look.ts`), so the first automatic send in the new look goes to him alone.
3b. `lib/legal/entity.ts`: note that Mercury's verified legal name matches LEGAL_NAME (2026-12-08), which closes the EIN-letter question.
4. CLAUDE.md: the emails are all sans now (the design rule's exception for the emails ends).
5. Typecheck, the unit suite, then the website at his word.

## His answers

- 2026-12-08, on the brief's money bar: "better color for this": item 11, in the patch.
- 2026-12-08: "can you put the unsubscribe and the purifyapp.net down in the middle of the bottom": item 6.
- 2026-12-08, with Uber's foot: item 12, and the list above.
- 2026-12-08: "ensure its our exact address that listed and our accurate info for our llc (IMPORTANT)": the name confirmed by the bank's record; the address is the server's alone, his to check with a test send (item 3 of the list); no made-up address in any picture.
