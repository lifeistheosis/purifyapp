# A gift of Plus: the email, the box, and his step

His note 6, 2026-12-25: "sending a gift to them in terms of the premium, I wanted to actually show something visually ... I don't really know what it shows them ... I also want to test that out and make sure that system's fully set up and whatever they see actually looks good. And also, I wanted to also send them an email." The same day: "I'm fine with just making the emails for now ... and then whenever we click it, it actually works now."

**His answer, 04:42 UTC on December 26, a Maybe:** "that is actually our old animation of the box and font. lets redesign that animation". The box is drawn again (`../gift-box/`), and the email's picture with it: both wait for his yes together (`gift-email` on his page). The email's words want his typed yes besides, in the Overseer's chat, because they go to readers. No email was sent and no gift was made on a real account.

- `strip.jpg`: the email on a phone and on a computer, the box as it opens in the app, and his step before it goes. **The box in these pictures is the old one.** The new one: `../gift-box/opening.webp` and `../gift-box/email.png`.
- `languages.jpg`: on a phone set to light (it stays dark, as every email does), a year without his words, German and Arabic.
- `computer.jpg`: his step on a computer.

## Three patches, laid in this order

| Patch | What it is | When |
|---|---|---|
| `today.patch` | The box opens on Today, and its Cross leans the right way | **In 2.1**, on the branch since 2026-12-26, with the turns below |
| `plan.patch` | "Your plan" stops saying that a gift renews | **In 2.1**, on the branch since 2026-12-26: a fix, two files, no new words |
| `draft.patch` | The email, and his step | After December 29, at his yes |
| `../gift-box/draft.patch` | The new box, and its picture in the email | With it, straight after |

## How the whole way works, one line each

1. **His tap.** Readers, their card, Send a gift: Plus or Pro, how long, and a line of his own. Then Send.
2. **The email is shown whole (new),** written from that reader's own plan. Nothing is made yet.
3. **"Send it to me first" (new)** sends that same email to the signed-in admin alone, marked [Test]. No gift is made.
4. **"Yes, send it"** keeps one gift for them, not yet opened, and the email goes once (new).
5. **The email's button** asks them to sign in, if they are not, and opens their profile, where the box opens over it by itself. With 2.1's app the box also opens on Today, email or no email.
6. **"Open your gift"** ("Claim gift" on the old box) adds the days to any they still have, from that day. "Your plan" then says until when.
7. **It ends by itself.** Nothing is charged.

**Tried,** all of it with a made-up reader: steps 1 to 6 on a throwaway database with our own SQL and routes (`rehearse.mjs`: "the whole way holds"), and the box in the built Android app (`walk.mjs`, 22 of 22). There the email stops at the sender's door, for want of a key.
**Only read in the code:** a real email leaving, and an Android phone opening the app itself from its button. That needs an app built with this patch; 2.1's sends the button to the website, and so does an iPhone's.
**Not tried:** a real phone, a real mail app (Gmail, Outlook, Apple Mail), the iPhone's build, signing in with Google or Apple.

## What does not work today

- **No email goes,** and nothing about the gift stands in the bell. They learn of it only when the box opens.
- **In the apps the box does not open on Today** (mended in 2.1), where the apps open. It comes at the first tap on another page.
- **"Your plan" says "Renews on"** a gift's last day (mended in 2.1), though nothing renews.
- **A gift to a member who pays is lost at their next renewal.** Tried: 12 days left and a gift of 90 made 102; the renewal left 42. Each event from the store writes its own last day over the row (`lib/billing/webhookGrant.ts`). This patch does not mend it. It warns him, sends no email, and never makes that button the bright one. Mending it touches billing, so it is a piece of its own.
- **For someone with Plus for life a gift adds nothing.** The step says so too.

## Why each choice

**The email** (`lib/email/giftGiven.ts`)

| Choice | Why, and what it does for them |
|---|---|
| The box stands first, drawn from the app's own | It is the box they are about to open. When it opens they know it |
| "Purify gave you three months of Plus" | One heading: who, what, and for how long |
| "Open it today and it is yours until March 26, 2027." | The day it ends. The days begin when the box is opened, so it says "today" |
| His own line, the largest words after the heading | It is a gift from a person. Without a line it says "May it be a help to your prayer and your reading." |
| "Nothing is charged, then or after." | The one fear of a free thing in an app, answered before it is asked |
| It does not list what Plus holds | That would be an advert |
| One button, "Open your gift" | One thing to do |
| Everything centred | The box is, and the two read as one |
| The foot of every email | The way to unsubscribe, who sent it, the company's registered address, the site |

**His step** (`components/admin/tabs/GiftLetterStep.tsx`)

| Choice | Why, and what it does for him |
|---|---|
| The whole email stands between the question and its button | "I don't really know what it shows them": no gift can go before he has seen it |
| It runs to the card's edges | Its lines break as they will on their phone |
| "Send it to me first" beside it | He reads it in his own inbox, as they will. The address is his session's, never one the page names |
| "Not yet" goes back with his words kept | Nothing is typed twice |
| No email to a member who pays, or has Plus for life | It would say "nothing is charged" to someone whose store charges them |

**The words, whole.** Subject: "A gift for you: three months of Plus". Under it in an inbox: "Nothing is charged for it, then or after." Then: "Purify gave you three months of Plus. Open it today and it is yours until March 26, 2027. [his line] It begins the day you open it, and when it ends, everything you saved stays. Nothing is charged, then or after. Open your gift. Edgar, the Purify Team." The foot: "You are getting this because Purify gave you a gift. Reply to this email and it reaches a person."

It goes as a service email about their own account, so it also reaches a reader who turned the list emails off. It is in English, as every email is; German and Arabic were drawn to prove that it holds, and no speaker has read them.

## Its size, and its risk

25 files, five of them small pictures. No SQL, no new key. The website alone: no app a reader holds is changed. The email goes only from a reader's card, through a door that has just shown it; a gift that goes beside a reply, a refund or a second parcel sends none. The risk is an email to the wrong person, and it is held by the address in the question, by the preview, and by one gift making one email however often it is tapped.

## Checked

- All three patches on the branch of 2026-12-26 (`a92b0bba2`): typecheck, lint, the whole unit suite (18,693 passed), the app's export and the website's build.
- `checkMock` with pixels: the email at 360, 390, 412, 800 and 1032 wide, with his longest line, in German and in Arabic; his step at 360 to 1440 on every palette, and each of its answers tapped. The email is the same pixel for pixel on a phone set to light, and reads whole with its pictures off.
- `plan.patch`: its test fails on today's page. In the built app the page said "Renews on March 26, 2027" before it and "Until March 26, 2027" after.
- `node docs/brand/kit/check.mjs` fails on the branch with or without this: the page template is behind its two sheets, and `brief.html` uses three colours that are not the app's.

## Next, by itself

**The box's own look** is drawn again: `../gift-box/`. No light, no burst, the app's own letters, every reader's language, the day it ends, and that nothing is charged.

Also seen: "Your plan" over the icon's scroll at the head of that page is faint (about 4 to 1).

## The first two patches, whole

**`today.patch`.** The apps open on Today, and the piece that asks for a gift stood only round the other pages. Now the box opens on Today about four seconds after the app does, and comes back at each open until it is opened. It waits for the welcome questions, a release's tour and any other window, and never stands over a prayer, a sign-in, a payment or the team's pages: the rules a priest's welcome already keeps. The Cross on the box leaned as in a mirror; it now leans as Purify's own mark does, the left arm of the footrest raised, in one colour. Its tests fail on the box of today.

**`plan.patch`.** Plus that was given, by us or as a gift, reads "Gift · Until March 26, 2027". "Manage subscription" stays: a member who pays and opens a gift reads "gift" until their next renewal, and must still find it.

### The windows that open by themselves take turns

Filmed on Today for January 1 with everything due at once: a priest's welcome and the gift's box came up together, in the same tenth of a second, and as one window was put away the next stood in its place. Each looked for itself whether the screen was free. Now they stand in one queue (`lib/ui/windowTurns.ts`):

- **One at a time, in this order:** the welcome questions, the release's tour, the store's "new version", a priest's welcome, a day a save covered ("It's okay. We got you this time."), Keep Plus, then the gift.
- **Never a second within a minute** of putting the first away. After that it comes as the reader reaches the next page, never in the middle of one.
- A window that has stopped looking, or whose script did not come, holds nobody back.

**Two faults of Keep Plus found on the way, both in the apps:** it could open on Today alone, never on Discover or You, because the apps' addresses end in a slash and its list of pages did not; and it looked once, while the app's own opening was still up, and gave up for that page. It still waits for his yes, like the letter that goes with it.

**Tried:** `walk.mjs`, part `january`, and on the preview the five windows in order, each alone. `lib/ui/__tests__/windowTurns.test.ts` holds the order, the minute and who takes turns.

## To draw it again

`draw.mjs` (the pictures and the checks), `rehearse.mjs` (the whole way, as root, with PostgreSQL 16) and `walk.mjs` (the built app) each say how at their head. `letters.mjs` and `words.mjs` hold the sample letters, `sample.mjs` the made-up reader.
