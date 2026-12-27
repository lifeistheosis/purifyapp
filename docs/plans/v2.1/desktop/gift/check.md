# The gift of Plus, its box and its email: the checker's word

**Round 2's newest tree `c1695601d084caa5cbebe8455b0c0a4e3690d93b`, with the three small mends (`after-check.patch`): yes.** December 27, 2026, 07:12 UTC. Only what this patch changes was looked at.

| | Word | How I know |
|---|---|---|
| Pro for one who turned their Plus off goes with its email, and the email is true | **Yes** | `truth.mjs` 37 of 38 (it was 35). The rule before and the rule now were asked the same thing 761,544 times, over every kind of plan RevenueCat may name, one and two at a time: they differ in this one way and no other (`letters.mjs`). That only "will not renew" counts as off is right: a paused or changing plan charges again |
| Our box stays off `/gift/card`, and comes on the next page | **Yes** | `card.mjs` 12 of 12, `more.mjs` 7 of 7 |
| The older form says the whole sentence | **Yes** | Read on a phone and a computer, the same at both doors, nothing made and nothing sent (`nobody.mjs`, 9 of 9) |

It builds, types with it. `step` 11 of 11, `told` 31 of 31, and the 2,696 tests nearest to it pass. Of 12 guards broken once each, 7 turn a test red; the other five change nothing that he or a reader would meet.

**The one left may wait for after 2.1:** Pro for one with Plus for life whose old Plus still renews. "Nothing is charged, then or after" is true of the gift, and of the old plan we have written to them ourselves.

---

**Round 2's tree `307094877de1b0a57689e0862e4b772df190cbe1`, with the mends: yes.** December 27, 2026, 06:15 UTC, by a checker who built none of it.

It stands over the mend of F-58, which is live, and never goes up without it. My first word, the same yes, was for the tree `757db5f7`; what it asked for is mended, below.

**In short.** All five faults of the first look are mended, and the mends hold: in 168 made-up failures while a gift is opened, each with a second tap at once or in the middle, the reader ends with the gift's days, once. Today's live code fails 28 of the same 168. One order that pays twice is left, under "Small". What he reads before he sends is true for 35 of 38 kinds of reader. Two things are left that I would mend soon; neither holds the round.

## New, worst first

**1. A Pro they have just paid for can be written off the row by opening a gift of Plus.** F-60's fault, by another door.

- **Where:** `app/api/gifts/claim/route.ts:69` reads the plan first, `:131` to `:137` writes all of it back at the end, the day of Pro too.
- **What happened** (`check/crossing.mjs`, part `store`): they have just bought Pro, and open a gift of Plus as the store's word lands. When the word comes from nothing to 0.2 seconds after the tap, the Pro was gone **69 times of 80**. On the live site 21 of 80: the patch reads earlier and writes later, so the moment is about three times as long. It is still under a quarter of a second.
- **What it costs:** as F-60. They paid for Pro and do not have it until it renews, on a yearly plan most of a year.
- **What should be:** a gift of Plus writes the day and source of Plus alone. F-60's mend (`../pro-beside-plus/after-check.patch`) brings the way to do it, `writeGrant`, but does not touch this file. So: with it, or right after it.

**2. "Their store goes on charging them for Plus" is not true of one who has turned the renewal off.**

- **Where:** `lib/gifts/noLetter.ts:14`; `lib/gifts/letter.ts:45` asks which plan they have, and not whether it will charge again. The words were mine, and too short a thought.
- **Who:** Pro given to somebody who paid for Plus and turned it off, or who began a free trial and turned it off at once. No store charges them again, and Pro runs its whole time.
- **What should be:** ask `willCharge` too (`lib/premium/lifetimeBilling.ts:105`). If nothing will charge them, their gift of Pro is a gift like any other, and its email is true.

## Small, and may follow

- **The days could come twice** in one order: two taps in one instant, on two devices, where one fails for good exactly between the other's two steps, and the other's writing is slow. Made once on purpose (90 days became 180). `route.ts:104` to `:107`: there the second tap cannot know whose mark it finds.
- **For a moment the wrong day:** a second tap while the first is still writing answers yes with the day they had before (15 of the 168 made-up failures, all for one with time left). The days are there a second later. `route.ts:115`.
- **Two boxes for half a second, older than the mends, and missed by me the first time.** A gift of ours waits, and they open a friend's printed card within two seconds of its page: ours comes up while the card is being asked for, then the friend's covers it. Tapped later, ours comes first. Nothing is lost, and both open. Cure: ours does not come up on `/gift/card` (`components/gifts/GiftBridge.tsx:76`).
- **The older form** says "No Purify account uses that email yet." without "Ask them to sign in once, then send the gift.", since it asks the other route first (`app/api/admin/gifts/letter/route.ts:40`).
- **What no test sees,** all right by my tries at the running site. Near money: a gift opened long ago is not paid again when one mark fails, nor put back to waiting when both do; one whose days are there is not put back; the day of Pro is looked at as well as Plus; a free trial of Pro beside a paid Plus gets the careful line. Not near money: the older form asks first, a changed field asks again, the bright button is never for a gift that is lost, a dead address is not said to have called us spam, the card names a gift that waits.

## The first look's faults, on this tree

| | Mended? | How I know |
|---|---|---|
| 1. Two untrue sentences beside a gift to one who pays | **Yes, but for new number 2** | `truth.mjs`: 19 kinds of reader, Plus and Pro, what he is told against what the store's next word does to the days: 35 of 38. At both of his doors, 390 and 1440 (`../told.mjs`, 31 of 31) |
| 2. When the days cannot be written, the gift is lost and the box says all is well | **Yes** | `opened-and-written.mjs` 35 of 35 (it was 23). `crossing.mjs`: every step slow, failed or unanswered, once or for good, with a second tap at once or in the middle: 168 of 168. A gift opened before, running or over, never comes back: 28 of 28. The apps get the same answers as before |
| 3. "A gift adds nothing", said of Pro beside Plus for life | **Yes** | It goes with its email; for Plus the line stays |
| 4. One who called us spam got this email too | **Yes** | None goes, the gift waits, he is told. A full or dead mailbox is never called spam |
| 5. No test for the gate, nor for a failed write | **Yes** | Broken once each, both turn red. Of 41 new guards broken, 23 do |
| Small: his Arabic line, a long word, the database's words, the "Plus" button after a gift, a gift that waits on his card | **Yes** | Each seen, or read in the answer. The page that sells Plus asks the same hook, and is right in the middle of a purchase, by the code |
| Small, left by its builder, and told truly | As before | A page loaded again half way is a new gift; "the email went" after a stop; Keep Plus first; an older gift's key by hand; two gifts in one instant; no line in the activity log; Ctrl+K and the arrows behind the box |

**What ran on this tree:** build, types, lint and the whole unit suite (19,195 pass, none fails); `apps-compat`; every trial of the first look: `who` 38 of 39, `once` 9, `none` 12, `mail` 42, `step` 11, `keeps` 28, `box` 90, `ways` 41, `beside` 16 of 18, `new-reader` 6, `road` 7, `card` and `more` 18 of 19, `pro-beside-plus` 32, `cannot-say` 56. What fails in them is named here, or is F-53 and F-60. Three trials of mine made one failure and waited for the box to say so; since each step is tried twice they now make two.

## The faults it leaves alone: are they told truly?

| | Told truly? | |
|---|---|---|
| F-53, a gift to one who pays is lost at the renewal | **True, and wider than told** | Below |
| F-54, marked as opened before it is written | True, and mended here for whatever fails while it is opened. Left: a server that stops dead between the two writes | Need not hold the gift |
| F-55, Plus for life filed as a gift | Too broad. A gift of Plus leaves it "lifetime"; only a gift of Pro files it as "gift". They lose nothing | |
| F-56, the two older doors can make two | True, by reading | |
| F-57, a failed read costs them their time | True, and mended here: nothing is opened, nothing is written | |
| A fourth | **Yes: F-58**, a given Pro beside a paid Plus, by a gift or by a comp. Live today, and the worst of them | Mended in `../pro-beside-plus/`, my yes is there. It goes first, or with it |

**F-53 is nearer to money than P2 says.** `check/a-paying-member.mjs`, 28 of 28:

- It is not only the renewal. **Turning the renewal off, or one failed card, takes the whole gift at once.** Whoever turns their plan off in order to use the gift loses it by that very act.
- It takes gifts that somebody **paid for** too: a friend's month (`app/api/gifts/checkout/route.ts:52`) and the year given by email (`app/api/gifts/card/checkout/route.ts`). Neither looks at the friend's plan, and nobody is told. The year is on sale whenever the website has its Stripe key; whether the month is, I can not see from here.
- A reader with nothing who opens a gift and then buys, or starts a trial, is cut back to the store's day as well.

The gift's patch makes no more of these and warns before ours, so it need not wait. The fault is its own job, with his yes, and I would put it next.

## What stays as it is, with the mend

- No email to anyone who pays. It says that nothing is charged, then or after, and their store will charge them.
- For as long as F-53 stands: the quiet button and the warning, for Plus to one who pays and for Pro to one who pays for Pro (`check/a-paying-member.mjs`: those days are lost, nothing is refunded).

## The eight questions, from the first look

"Tried" is on the built website of the tree `73c4e3f8`, and again on the tree at the top, with a throwaway database holding every migration, stand-ins for the stores and the mail, and made-up people.

| | Asked | Word | How |
|---|---|---|---|
| 1 | Nobody gets Plus who should not | **Yes** | Tried, 38 ways: no sign-in, a session that ended, another's gift, a false one, a changed length, tier or name, twelve taps in one instant (one paid), both store apps' own origin, a reader's own key straight at the tables. The admin's routes: 403 to nobody, a reader, a moderator, a team member, a forged cookie, an owner signed out, an admin without the code |
| 2 | Nobody loses what they had | **Yes** | Tried; the table below. What could be lost was the gift itself: fault 2, mended now, and F-53 |
| 3 | One tap, one gift, one email | **Yes** | Tried: eight taps at once, a lost answer, two admins at once, an older gift's key. A page loaded again is a new gift (small, above) |
| 4 | The email | **Yes**, fault 4 is mended | Tried: nothing leaves by looking; the test goes to the admin alone; a bounced address gets none; markup, a link, emoji, Arabic, a mail header, 280 letters arrive as words, 500 are refused; the way to unsubscribe is theirs and works; no name, address or line in a log. Its words are the approved ones |
| 5 | The box | **Yes** | Tried in a browser: six widths, English, Arabic and Filipino, all 22 palettes and looks; keyboard, less motion, no sound, a slow, a refused and a lost answer, put away and come back, letters at 200%, zoom at 400%; beside a tour, a priest's welcome, a saved day, Keep Plus, the welcome and round 2's new first steps: never two at once. No glow, by the code |
| 6 | The apps in readers' hands | **Yes** | `apps-compat.mjs` passes for 1.9 and 2.0. Their own `GiftBox` sends the gift's id and looks only at whether it went well |
| 7 | This very tree | **Yes** | Types 0. Lint: one error, not the gift's. 18,874 tests pass, none fails. The website builds, the Android export builds. 43 things broken once each: a test fell for 36; two of the other 7 have their test now |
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

`node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> <trial ...> [--built]`. Its head says what it needs. Each trial is a file beside it and says what it tries: `who`, `keeps`, `opened-and-written`, `a-paying-member`, `pro-beside-plus`, `once`, `none`, `mail`, `step`, `box`, `ways`, `beside`, `new-reader`, `road`, `card`, `more`, `crossing`, `truth`; and for the mend `cannot-say`, `breaking`, `for-life`. One takes from ten seconds to two minutes.
