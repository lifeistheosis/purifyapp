# The gift of Plus, its box and its email: the checker's word

**Tree `73c4e3f89858bdcb3878a7c5d9cb4080367524fb`: no, not as it stands. Yes, once fault 1 is mended.** December 27, 2026, by a checker who built none of it.

The newest round 2, `699f074aebc8cc6f3757802918d47ad3e6224dc7`, carries the gift's own files letter for letter, so this word is for it too.

**In short.** The claim, the email, the box and the two routes are sound: nobody gets what is not theirs, nobody loses what they had, nothing leaves before his tap. One thing holds it back. The new step still offers a gift of **Pro** to a member who pays for **Plus**, says something untrue about it, and that very gift is what gets their own Plus refunded and ended (F-58).

## Must be mended before it goes

**1. Pro can be sent to a member who pays for Plus, with the wrong words beside it.**

- **Where:** `components/admin/tabs/GiftLetterStep.tsx:24` (the words) and `:129` ("Send it anyway"). `lib/gifts/letter.ts:32` decides without looking at which of the two is given. `app/api/admin/gifts/route.ts:68` refuses nothing.
- **What happened:** "They pay for Plus. A gift's days are lost at their next renewal, so no email goes with it." and "Send it anyway". The Pro is not lost: it runs its whole time. What is lost is the Plus they pay for, refunded and ended at a later renewal, with an email that says so (`check/pro-beside-plus.mjs`, all 21 ways).
- **What should have:** no way to send it until the mend of F-58 is live. The refusal belongs in the route, so that all three doors obey: the older form on the Subscriptions page **starts on Pro** (`components/admin/tabs/SubscriptionsTab.tsx:215`) and warns of nothing.
- **The words I would use**, as the route's answer and in the step, with no button to send: "They pay for a plan already. A gift of Pro beside it can get that plan refunded and ended, so it can not be sent for now."

## In the same go, if it can be. None of these would hold it back alone

**2. When the days can not be written, the gift is lost, and the box says all is well.**

- **Where:** `app/api/gifts/claim/route.ts:65` marks it as opened, `:92` writes the days, `:100` gives up.
- **What happened** (`check/opened-and-written.mjs`, 12 of 35 fail): the first tap says that it is still theirs and will be waiting. At the second tap the box opens as a success, on the day they had **before** the gift. A reader with nothing before it sees it tied again, and it never comes back. The gift's 90 days are gone. The same when it is marked and that answer is lost on the way.
- **What should have:** the days are theirs, or the gift still waits.
- **One way without SQL:** write once more; then read the plan; if the days are there, answer yes; if not, put `claimed_at` back to nothing for this gift and this reader and answer as now. If that read fails too, leave it and log it, as today. The whole cure is one function in the database that does both, which is SQL and his yes.
- This is live today, and the patch closes the other half of it (F-57), so the gift need not wait for it.

**3. Pro for someone with Plus for life: "a gift adds nothing" is not true.** `GiftLetterStep.tsx:25`, `lib/gifts/letter.ts:29`. Pro is added for its days and ends by itself, and Plus for life stays. The email could go as to anyone (ask `gift.tier === "plus"` beside `isLifetimeUntil`), or the words could be: "They have Plus for life. Pro is added to it for these days, and ends by itself. No email goes with it." For Plus the line is right.

**4. Someone who called an email of ours spam still gets this one.** `app/api/admin/gifts/route.ts:139` sends it without the header that `lib/email/send.ts:107` looks for. The house's own rule (`lib/email/suppression.ts:20`) lets through only a receipt, or a reply "which they asked for". What should have: no email, the gift waits, the step says so. One who only turned the list's emails off still gets it, and that he approved (`../../gift-email/README.md`).

**5. Two things no test holds, both close to money.** With the admin's gate taken out of `POST /api/admin/gifts`, every test passes. With a failed write answered as a yes, every test passes. Both are right today, by my own tries at the running site.

## Small, and may follow

- **The page reloaded half way** and the gift sent again is two gifts and two emails, and the reader's card does not say that one already waits.
- **"The email went"** is also said when the server stopped between "about to send" and "sent". **"The email did not go"** is also said when the mail service took it and its answer was lost. (`GiftLetterStep.tsx:80`)
- **The "Plus" button on a computer's top bar** stays after the box, until the page is loaded again: `lib/entitlements/usePremiumTier.ts:71` asks once and does not listen.
- **Keep Plus comes first:** in the free week's last two days a reader is asked to pay while a gift waits behind it (`lib/ui/windowTurns.ts:24`). It might keep quiet while a gift waits.
- **The email:** an Arabic line of his has its last stop on the wrong side, and one very long word without a space pushes the whole email sideways. `dir="auto"` and `overflow-wrap:anywhere` on `lib/email/giftGiven.ts:118`.
- **The database's own words** can reach his screen when a gift is not made (`app/api/admin/gifts/route.ts:133`).
- **Five more things no test holds,** all right by my tries: a second tap asks once, Escape on the way does nothing, the open card is read out, the page behind is told, the card says in English that nothing is charged.
- **Only by calling the route by hand:** an older gift's key sent with other fields answers the new length though the old gift stands (`route.ts:150`). Two different gifts of one reader opened in the same instant count as one; the page only ever shows one.
- **A reader who was never asked the first questions,** with the box up on another page: if the page under it becomes the front page, the questions lie over it. Only the browser's own Back leads there.
- **By reading alone:** a gift leaves no line in the activity log (a comp does), neither route has a limit, and the email's day is New York's while the card's is the reader's own.

## The faults it leaves alone: are they told truly?

| | Told truly? | |
|---|---|---|
| F-53, a gift to one who pays is lost at the renewal | **True, and wider than told** | Below |
| F-54, marked as opened before it is written | True. "Not seen to happen" no longer holds: fault 2 | Need not hold the gift |
| F-55, Plus for life filed as a gift | Too broad. A gift of Plus leaves it "lifetime"; only a gift of Pro files it as "gift". They lose nothing | |
| F-56, the two older doors can make two | True, by reading | |
| F-57, a failed read costs them their time | True, and mended here: nothing is opened, nothing is written | |
| A fourth | **Yes: F-58**, a given Pro beside a paid Plus, by a gift or by a comp. Live today, and the worst of them | Fault 1 waits for it |

**F-53 is nearer to money than P2 says.** `check/a-paying-member.mjs`, 28 of 28:

- It is not only the renewal. **Turning the renewal off, or one failed card, takes the whole gift at once.** Whoever turns their plan off in order to use the gift loses it by that very act.
- It takes gifts that somebody **paid for** too: a friend's month (`app/api/gifts/checkout/route.ts:52`) and the year given by email (`app/api/gifts/card/checkout/route.ts`). Neither looks at the friend's plan, and nobody is told. The year is on sale whenever the website has its Stripe key; whether the month is, I can not see from here.
- A reader with nothing who opens a gift and then buys, or starts a trial, is cut back to the store's day as well.

The gift's patch makes no more of these and warns before ours, so it need not wait. The fault is its own job, with his yes, and I would put it next.

## Once the mend of F-58 is live

- **Changes:** Pro for one who pays for Plus. "Send it anyway" may come back, the route's refusal goes in the same push, and the words become: "They pay for Plus. Pro runs beside it for its whole time, and their store goes on charging them for Plus. No email goes with it." Which plan they pay for is the mend's own question to answer, never `pro_until`.
- **Stays:** no email to anyone who pays. It says that nothing is charged, then or after, and their store will charge them.
- **Stays, for as long as F-53 does:** the quiet button and the warning for Plus to one who pays, and for Pro to one who pays for Pro (`check/a-paying-member.mjs`: those days are lost, nothing is refunded). Truer words for both: "They pay for their plan. A gift's days are lost at their next renewal, or when they turn it off, so no email goes with it."
- **The comment** at `lib/gifts/letter.ts:15` should then say the same.

## The eight questions

"Tried" is on the built website of this tree, with a throwaway database holding every migration, stand-ins for the stores and the mail, and made-up people.

| | Asked | Word | How |
|---|---|---|---|
| 1 | Nobody gets Plus who should not | **Yes** | Tried, 38 ways: no sign-in, a session that ended, another's gift, a false one, a changed length, tier or name, twelve taps in one instant (one paid), both store apps' own origin, a reader's own key straight at the tables. The admin's routes: 403 to nobody, a reader, a moderator, a team member, a forged cookie, an owner signed out, an admin without the code |
| 2 | Nobody loses what they had | **Yes** | Tried; the table below. What can be lost is the gift itself: fault 2 and F-53 |
| 3 | One tap, one gift, one email | **Yes** | Tried: eight taps at once, a lost answer, two admins at once, an older gift's key. A page loaded again is a new gift (small, above) |
| 4 | The email | **Yes, but for fault 4** | Tried: nothing leaves by looking; the test goes to the admin alone; a bounced address gets none; markup, a link, emoji, Arabic, a mail header, 280 letters arrive as words, 500 are refused; the way to unsubscribe is theirs and works; no name, address or line in a log. Its words are the approved ones |
| 5 | The box | **Yes** | Tried in a browser: six widths, English, Arabic and Filipino, all 22 palettes and looks; keyboard, less motion, no sound, a slow, a refused and a lost answer, put away and come back, letters at 200%, zoom at 400%; beside a tour, a priest's welcome, a saved day, Keep Plus, the welcome and round 2's new first steps: never two at once. No glow, by the code |
| 6 | The apps in readers' hands | **Yes** | `apps-compat.mjs` passes for 1.9 and 2.0. Their own `GiftBox` sends the gift's id and looks only at whether it went well |
| 7 | This very tree | **Yes** | Types 0. Lint: one error, not the gift's. 18,874 tests pass, none fails. The website builds, the Android export builds. 43 things broken once each: a test falls for 36; the other 7 are named above |
| 8 | The faults left alone | Told above | |

**What each holds, to the day.** The gift is of 90 days.

| Who opens it | Before | After Plus | After Pro |
|---|---|---|---|
| Nothing, or a plan that ended yesterday, in the free week | 6.1 of Plus | 96.1 | 90 of Pro |
| Pays by the website, by Apple or by Google | 12 | 102 | 90 of Pro |
| Pays, the renewal turned off | 12 | 102 | 90 of Pro |
| A trial at Apple | 5 | 95 | 90 of Pro |
| Pays for Pro | 12 of Pro | 102, Pro 12 | 102 of Pro |
| An earlier gift | 27 | 117 | 90 of Pro |
| Plus given by him | 47 | 137 | 90 of Pro |
| Plus for life | for life | for life | for life, and 90 of Pro |
| A new account, with nothing or with a plan that ended yesterday | 0 | 90 | 90 of Pro |

When the free week ends, a gift opened in it has its 90 days left, and one still tied waits as it was.

## Not checked

A real phone. The iPhone's own engine and the iOS export. Real mail apps, and a real email leaving. A screen reader (only what is given to it). A real charge or event of any store. The other languages by someone who speaks them. The credit toward Plus for life after a gift: it is not on sale, and by the code a payer has none until the next renewal.

## To run it again

`node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> <trial ...> [--built]`. Its head says what it needs. Each trial is a file beside it and says what it tries: `who`, `keeps`, `opened-and-written`, `a-paying-member`, `pro-beside-plus`, `once`, `none`, `mail`, `step`, `box`, `ways`, `beside`, `new-reader`, `road`, `card`, `more`. One takes from ten seconds to two minutes.
