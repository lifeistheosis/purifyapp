# A free week of Plus, Christmas 2026

His word, 2026-12-25: "Purify Plus for a week on everyone's account for a week. After the week, it goes back to normal ... just add a week to everyone that already pays premium, right? In case they cancel in the future, they still get the extra week. Actually, think of it as a 1 week of premium activation ... But it's only for accounts that have already been made, not newly made." And a story card: "saying Merry Christmas in all like the popular ways ... And then at the bottom it's gonna say everyone has a free week of Purify Plus."

**State: OVER since January 1, 2027, 11:59 PM in New York, by itself** (`ended.md`). It went live on 2026-12-25, 19:17 UTC, at his word ("make the temporary Christmas free premium system live"). No new build: the apps in the stores read Plus from the account itself.

It went on as two database files on main (`ea7d67a66`), not by his paste: `20261225151427_plus_week.sql` (the system) and `20261225191335_start_christmas_week.sql` (the start). Supabase ran both: its check on that commit says success. Before the push both were run the way Supabase runs them, on a crowd the size of ours, 15 checks. Read afterwards from the owner digest: every account without Plus has it, and paying members, trials and gifts did not move. His one line answered the same afternoon that the timer is set and running. On January 2 after 05:10 UTC the digest's complimentary count should be back where it was. The figures themselves are in the chat, never here: this repository is public.

## Who gets what

| Account, at the moment it starts | What happens |
|---|---|
| No Plus today (never had it, or left) | Plus now, through January 1 (New York). Then the account is put back exactly as it was. |
| Paying, or in a trial, on Google Play, the App Store or the website | Nothing changes today: the next renewal would write over it. Their week waits, and begins by itself when their plan ends. |
| Plus that was given, with days left (a gift, complimentary) | Seven days go on the end. |
| Plus for life | Nothing to give. |
| Made after the start | Not in it. |

No card is asked, nothing renews, nobody is charged.

## What it would have broken, and what stops it

- **An email to every account.** The daily job writes "Your Plus has ended" to whoever's date passed in the last two days, and "come back" a month later. Two locks, and either one is enough. **The timer** puts the rows back within ten minutes of the end (04:59 UTC, six hours before that job). **The second lock** stands on the email log itself (`email_sends`), which every email passes before it is sent: if a row still holds the free week after it ended, the three emails that read its date are refused as "already sent", and every other email goes. Held by `lib/email/__tests__/freeWeek.test.ts`.
- **"Renews on January 1"**, which reads as a charge, is what the plan screen says of a *gift*. The week is written as *complimentary*, which it words "Complimentary, until January 1" and "Complimentary access, with our thanks", in all 21 languages, in the apps readers have.
- **A member's week lost at their next renewal.** It is kept in a table of its own (`plus_weeks`), and a guard on the Plus table starts it when their plan ends. It is given once, however many times a store repeats its message.

What will look different for the week: every account counts as Plus in the admin ("comped"; the paying count does not move), and every name in Community carries the Plus mark. Readers see Plus the next time they change screens; nobody has to install anything.

**What it costs: a week of Plus sales to the accounts that have it,** until 2.1 is on the website. There, today, their Plus page says they have Plus and shows no plans; from 2.1 it sells to them ("Keep Plus", below). In the apps the Plus button opens their plan. Anyone new, and anyone not signed in, can buy as always, and a gift for a friend can be bought. Whoever does buy during the week keeps it. (An earlier line here said that everyone could still buy; that was wrong.)

## To start it by hand (how it was first meant; it went on by main instead, above)

1. `paste.sql` is the text: the migration without its comments, and the line that starts the week (written by `sqltest.mjs --paste`, held to the migration by the test). He copies it whole into Supabase's SQL editor and presses Run. Supabase may ask twice, because the text holds the words "delete" and "drop": that is the putting back, and Run is right.
2. The answer is one line: how many accounts have the week, how many members' weeks are kept, how many gifts grew, when it ends, that the timer is set, and how full the database is (0.408 of the free plan's 0.5 GB on 2026-11-21).
   - If the timer's word begins with **NO**: the week is on and no wrong email can go (the second lock), but nothing puts the accounts back by itself. In Supabase, Integrations, Cron, Enable; then run the same text again. Or run `select public.end_plus_weeks();` by hand after the end.
3. Then the story card can go out: `docs/brand/kit/cards/story-christmas-2026.html`. Not before: its last line is true only then.

Running it again gives nothing twice, and says when the timer last ran. The same file goes to main with the next website push and starts nothing by itself.

**The way back**, if something is wrong: `select public.end_plus_weeks('christmas-2026');` ends it at once and puts every account back; members' waiting weeks are withdrawn (days already added to a gift stay).

**Another time** (Pascha): one line, `select * from public.start_plus_week('pascha-2027', '<the end, in UTC, away from 11:00>');`.

## The letter that it is on

His word, 2026-12-25: "can you send out emails also telling users that [weren't] on plans before that they have been switched to premium (for the users that didn't have premium)". **On the website since 2026-12-25, 20:03 UTC (`c7999b53c`), at his yes: "yes send the email and put it live"** (`pictures/week-on-email.webp`; the switch is `FREE_WEEK_ON_EMAIL` in `lib/email/freeWeekOn.server.ts`). **Sent the same day, 20:22 to 20:33 UTC:** every account the week was put on was written to once, none failed, and the few skipped are addresses that had bounced or called our mail spam before. Counted from the owner digest, which now tells how each send ended (`letters` in `/api/owner/digest`, numbers only). There is nobody left to write to, so the switch may stay as it is.

- **The look:** the Christmas card again, the same page as the letter that ends the week (`lib/email/christmasCard.ts`), so the two are one gift. What they have and until when comes first, then that there is nothing to pay or cancel; what is Plus and what is always free, side by side; one button.
- **A notice about their own account,** which is what the privacy page leaves: no price, nothing to buy.
- **To whom:** each account the week was put on. Not a member, a trial, a gift, Plus for life, a new account, or anyone who has bought Plus since. Apple's hidden addresses wait, as with every bulk email, only while the sender is not registered with Apple; on the day none was held, so the website is set up for them. It goes as mail about a reader's own membership, which the unsubscribe page says still arrives.
- **When:** the hourly heartbeat, from noon UTC, while more than four days are left, so never on a day the other letter goes. Once each, and when everyone has been told it asks nothing more.
- **Rehearsed** with the site's own code on a real database and a crowd the size of ours: one letter each, with two senders at once, and none to anyone else.

## Keep Plus

His word, 2026-12-25: "yes add the keep plus button (or maybe a pop up? and email) ensure its a new unique email though and designed". **His yes to all three, typed in the Overseer's chat at 08:08 UTC on December 26: "yes to keep plus"** (the window, the button, and the letter to readers on December 30 and 31; `pictures/keep-plus-email.webp`, `pictures/keep-plus-website.webp`). It goes up with 2.1's website, early if its check allows. The letter's switch is on in the code since that yes, and nothing can go before December 30.

**The email** (`lib/email/keepPlus.ts`; its pictures `docs/brand/kit/email/keep-plus-art.mjs`). Its reasons:

- **The Christmas card, opened.** The week was a Christmas gift, so its letter is the card it came with: the holly red he chose, the look's own garland, the news in white. No other Purify email has a ground of its own, so it is known at a glance, and it belongs to the story card he posts.
- **The news first:** "Your free week ends January 1", and under it that nothing was charged and nothing will be. A reader who stops there knows all they need.
- **Two short lists, "Ends January 1" and "Stays free",** with the app's own icons and the app's own names. It is honest about both sides, which is what makes the button easy to press.
- **One button, Keep Plus,** and under it "Or do nothing. Purify stays free." No price, no countdown, no hurry.

**A notice and not an advert, because we promised.** The privacy page says "No marketing email unless you ask for it", and that what else we send is about something a reader has with us, their membership among it. So the letter says what changes on their account and when. It goes once, two days before the end (December 30, and 31 for whoever came back in between, 11:00 UTC), and only to readers who used Purify during the week: a row of theirs moved in what their account already keeps (`lib/email/keepPlus.server.ts`). Not to members, whose week only waits, nor to anyone who bought Plus meanwhile. In the rehearsal it reached exactly the two who had used it, once each.

**On the website:**

- **The Plus page sells to them:** the plans, the button, and one line saying when theirs ends. It still says "You have Purify Plus" to whoever pays.
- **The plan page has Keep Plus.** There "Complimentary" stood twice and ran out of its box on a phone; it is said once now.
- **The pop-up,** the same Christmas card small: when it ends, that what they saved stays, Keep Plus, Not now. Once for each reader, in the last two days, on Today, Discover or the account page, never over a prayer, a chapter or a payment, and never to someone who pays. In 21 languages.

It is a system, not a one-off: any Plus that is given with an end (a free week at Pascha, one he gives a reader) has the same doors, without the holly. The apps in the stores cannot draw the pop-up; it is in their next build. The email reaches those readers too. Its button opens the website's Plus page in their browser (a store build before 2.1 opens no email link itself, `lib/links/go.ts`), where the plans and prices are shown at once and signing in is asked only on joining.

## Checked

He asked for it twice over (2026-12-25: "ensure this system works. this could create issues if not done right.").

- **The live database, read only:** the week is not on yet, and every column and table the text leans on is there.
- **`sqltest.mjs`**, on Postgres 16 with the project's own Plus tables and the timer Supabase uses: 52 checks, among them two starts at once, a renewal, a cancellation, a trial's end, Pro's end, a purchase and a gift during the week, Plus for life bought and refunded, every account put back, the second lock, the paste sent as one text and sent twice, and a Community of 6,000 posts and 12,000 replies (the start takes about half a second).
- **`rehearsal.test.ts`**, the whole week with the site's own code: the text exactly as he pastes it, on its real dates, with a clock that is moved; an owner without a superuser's rights, as on Supabase; the RevenueCat webhook's real route for each purchase, renewal, cancellation and end; the daily email job's real code at 11:00 UTC every day from December 26 to February 6, its emails counted at the sender's door. Four times over:
  - with no free week, to know what the emails are on their own;
  - with the week and its timer: everyone back at 05:00 UTC on January 2, exactly as before, and not one email about it;
  - **with the timer broken on purpose:** the job planned "Your Plus has ended" for every free account and each one was refused, while a member whose own plan had ended got theirs;
  - as a visitor and as a signed-in reader, trying to start it, end it, read it or lengthen their own: refused.
- The first text he was given that morning, had it been run, followed by this one: nothing given twice, and the second lock comes on.

Not checked, because it cannot be from here: Supabase itself accepting the timer. The answer says whether it did, and both ways are safe.

**Run again on January 2, 2027, on the live code of that day, and made longer:** everyone with Plus of their own, one of each kind, before, at and after the end, in both tests, in the apps and on the website. What that proved, and how the week ended: `ended.md`.

A member who is about to leave still reads "ends in three days" for their own plan, and then has seven more. Someone who left Plus in late November will not get the "a month on" email that fell inside the week.
