# The necessities around 2.0 (2026-11-30)

His word, 2026-11-30: "do the recommended necessities. So the things that are needed that we definitely need to do, like for example, a FAQ change or a law change or a Google Plays cancel survey, or ... set up something for Christmas ... The cost and safety stuff, you can do that stuff, send me the SQLs."

Each item: what it is, its state, and what waits on him.

## 1. The FAQ

| Entry | State |
|---|---|
| "Can I give Purify Plus to someone?" | **Done**, in all 21 languages. On the website only: the stores bill digital goods themselves and do not let an app point to a purchase made elsewhere, so the apps' FAQ never names it. |
| The EIKON Box (sent, twelve a year) | Words below, added on the day the box change goes live. |
| Plus for life | Words below, added on the day it opens. |

Ready for their days:

- **"How does the EIKON Box work?"** With Purify Pro, a box comes for each month you are a member, twelve over a year. It is sent to the address saved on your account; there is nothing to claim. A box may ship late, or two may come together. If no address is saved, the box waits until you add one.
- **"Is there a lifetime option?"** Yes, on the website: Purify Plus for life, one payment, for as long as Purify offers Plus. The first twenty buyers are Founding Members, numbered; then it is $299.

## 2. The terms (his words to accept)

**Recommended: one terms update, on the day Plus for life opens (about 10 December), carrying both changes**, so every reader accepts once, not twice in a week. That day: both SQL files run, `TERMS_VERSION` and the effective date move, a What's New line says the terms changed (section 15 promises it), and an email and a bell note go to Pro members about the box. The box change runs on the website from that day (it is built to keep 1.9's phones working).

The box's words are drafted in `docs/plans/v2.0/eikon-box-12.md` and already in `components/legal/TermsText.tsx` on the branch.

Plus for life, a new paragraph after Purify Plus (drafted for his yes):

> **Purify Plus for life** is an optional one-time purchase, offered on the web. It gives the Purify account that buys it Purify Plus with no further charge, for as long as Purify offers Purify Plus. It is not a subscription and never renews. The first twenty purchases are Founding Memberships at US $249, each numbered from 1 to 20, and the number stays with the account; every later purchase is US $299. If you pay for a Purify Plus or Purify Pro subscription when you buy, a one-time credit of US $10 (Plus) or US $20 (Pro) is taken off the price, shown before you confirm; the credit does not apply to the Founding price. Plus for life belongs to one account and cannot be moved, sold or transferred. It does not include Purify Pro or the EIKON Box. Buying it does not cancel a subscription bought through Google Play, the App Store or the web: cancel that subscription so you are not billed again. If Purify ever stops offering Purify Plus, we will tell holders of Plus for life by email at least 30 days before.

And in Billing, cancellation, and refunds:

> Plus for life is paid once on the web, through Stripe; there is nothing to cancel. **[His choice]** It can be refunded on request within 14 days of purchase; a refund ends Plus for life, and a Founding Member's number goes back to be offered again.

The 14 days is the recommendation: a clear window builds trust and heads off chargebacks, which cost a fee each and count against the Stripe account. The other way is no refunds except where the law requires one. His call either way; a lawyer's read is optional.

## 3. The Google Play cancel survey

**Nothing to set up: Google runs it.** When a reader cancels in Play's subscription centre, Play asks why, and those who answer are counted in Play Console. Where to read it: Play Console, Purify, then the subscriptions reports (linked at the foot of the Subscriptions page): the **Cancellation survey responses** card, and the **Cancellations** card for the reasons over time. The written answers download as a CSV. Only readers who choose to answer are in it, so it is a sample, not every cancellation. (Google's help on the card: https://support.google.com/googleplay/android-developer/answer/7391949; the 2019 notice of the CSV: https://android-developers.googleblog.com/2019/04/optimize-your-subscriptions-with-new.html.)

Our own side already exists: a member who turns renewal off in the app sees one quiet line and a way to keep Plus (keep-members step 4). The website's cancel page is RevenueCat's and asks nothing; a short "why" there would be a build, his call.

## 4. Christmas (a brainstorm: he picks)

The window is now to 7 January: two Christmases. What already stands: the gift of Plus (live, $59.99), the Christmas edits (he posts), EIKON at Christmas, the Nativity Fast on Today.

| Idea | What it does | Cost | Recommended |
|---|---|---|---|
| **Christmas morning, both calendars** | On 25 December, and on 7 January for the old calendar, Today opens with "Christ is born! Glorify Him!" and the Nativity troparion (public domain), and readers who allow notifications get one quiet push that morning, by their own calendar | About half a day, website first; the push needs no store release | **Yes** |
| **Point the website to the gift** | From 1 December, the website's bell and front page say a year of Plus can be given, until 7 January (never in the apps: the stores' rule) | An hour or two | **Yes** |
| **Learn the troparion by Christmas** | The Nativity troparion and kontakion as a set in Learn by heart, so a reader knows them by the feast | Words through the clergy review first, then an hour | Yes, if the review is quick |
| Plus for life as the Christmas moment | Opening the twenty founding places about 10 December, told honestly once by email to readers who have asked for news | Built; his switches | His call on the email |
| EIKON's shipping cutoff | A line in the shop saying the last day to order for delivery by Christmas | Minutes, once he knows the carrier's date | Yes, if EIKON sells for Christmas |
| A board message on each Christmas | The weekly board says it on 25 December and 7 January | Minutes | Yes |

The release date still leads: Apple slows down over Christmas week, so 2.0 goes to the stores by about 11 December whatever is picked here.

## 5. The SQL

Two files wait for his yes, in one file to paste: the EIKON Box (sent, not claimed) and Plus for life. Both run twice safely; Plus for life was run twice on a local Postgres 16 and walked through twelve money paths. The gift of Plus's SQL is already on production (probed 2026-11-30: its table answers).

## 6. Cost and safety

Ours, at his word "you can do that stuff". Listed with their state in `docs/plans/v2.0/cost-safety.md` once done.
