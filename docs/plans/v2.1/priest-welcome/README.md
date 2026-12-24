# A priest's welcome: the pop-up and the email

His word, 2026-12-23: "whenever I accept them ... they get a notification or they get a pop-up explaining what their account now is available to do ... hey, priest now, this is what you can do ... For more info, reach us here. And it also sends them an email, so we need to work on the email design", then "yes draw the priest pop-up and email".

**Built at his yes the same day ("yes build it like this"), on the branch. On the website at his "put it live"; in the apps with 2.5.** `popup-phone.jpg`, `email-phone.jpg` are the drawings, `built-app.jpg` the finished window, the bell and Ask a Priest in the app itself; the priest in them is made up.

- The pop-up: `components/community/ClergyWelcome.tsx`, on the app's own sheet, seen at `app/admin/clergy-welcome-preview`.
- The email: `clergyVerifiedEmail` in `lib/email/templates/account.ts`, in the look of the others (look 4). It is in the admin's samples, so he can send himself one once this code is on the website.

## Why each choice

| Choice | Why, and what it does |
|---|---|
| "Welcome, Father" | He is greeted as what he is. A bishop, a deacon and a monastic are each addressed otherwise, so they read "Welcome": no title rather than a wrong one |
| It opens on himself as readers see him: his name, the seal, his parish | The change is shown, not explained, and it is his own |
| Three short lines | What is new and no more: his answers stand first in Ask a Priest, his posts carry the seal, and nothing is expected of him. The last is there because a priest's time is short, and a duty he did not ask for would send him away |
| One button, Open Ask a Priest | The one place that is his alone. It does not promise questions, for there may be none that day |
| The address under the button | His "reach us here" |
| The email says the same in the same words, under the seal | He knows at once that the two are one thing. "Father, bless" is how an Orthodox Christian writes to a priest |

Checked: `checkMock` finds nothing on all five palettes; it fits a phone 390 wide without a scroll; the email passes the rules every email is held to.

## How it works

1. **He accepts someone** (admin, Readers, their card). The email goes at once, the first time only: a rank corrected later, or a seal taken back and given again, sends nothing (`scheduleClergyVerified`, key `clergy_verified:<account>`). The card says so above the button. Declining still tells them only what the request card says.
2. **They next open Purify.** The news is their own record of the decision, and rides on what the bell already asks for once a visit (`?clergy=1` on `app/api/community/notifications`, `lib/community/clergyNewsRead.ts`); nobody else's phone asks for anything more, and an app that does not ask is answered as before. The window opens a moment after the page settles (`components/community/ClergyWelcomeHost.tsx`): never over another window, a sign-in, a payment, the team's pages or a prayer; it waits for the next page instead. The welcome questions and a release's tour come first, and it follows them, however long they take.
3. **Closed, in any way, it is read.** That is kept on the device and with their account (the list of what a reader removed from the bell, `notification_removals`, under a key that names no row), so it does not open again on another device. No SQL was needed.
4. **The bell keeps a line** for ninety days: "You are verified. See what you can do now." Tapped, it opens the window again. The red circle counts it until the window has been closed.
5. **The button and the email open Ask a Priest itself** (`/community#ask-a-priest`).
6. **Ask a Priest opens with the first person verified** (`lib/community/clergyActive.ts`), in 2.1's own code. "Verified clergy answering this month" is still said only of those who answered.
7. **The words are in all 21 languages**, in the polite form of each, the button naming the tab as that language names it. The email is in English, as every email is.

**Found while building, and told to him:** on the website of today Ask a Priest is not hidden at all. The rule that hides it is 2.1's, which the website does not have yet; there the tab stands open with 12 questions, none answered by clergy. So the first priest finds questions waiting. The website's package leaves that rule out: put live on its own, before a priest is accepted, it would take the tab away.

## Checked

- The whole path on the real server code with a stand-in database, on the branch's code and on the live site's: asked, accepted, one email written to his address (none sent: this machine holds no mail key), the window once, closed, not on his second phone, the bell's line, the window again, Ask a Priest open, on a phone and on a computer; and each place it must not open.
- The front page, where he is most likely to arrive. The first walk there found a fault: the release's tour waits the same moment as the welcome and came up over it. Now one at a time, in either order.
- The app itself (the Android export): it opens on Today, the bell keeps its line, the button opens Ask a Priest, it does not come back.
- All 21 languages on a phone 360 wide: nothing cut off. English shows whole; the longer languages scroll there, by 113 pixels at most, with the button always in view.
- `checkMock` on all five palettes: nothing, for the window and for the bell's line, in English, Arabic, Russian and German.
- Seven mistakes made on purpose, each caught by a test (`clergyWelcome.test.ts`, `clergyWelcomeRoutes.test.ts`, `clergyActive.test.ts`).

**Not checked:** a real email arriving, and the languages by someone who speaks them. He can send himself the sample from the admin's Email page once this is on the website, and see the window at `/admin/clergy-welcome-preview`.

**The website's package** is the two commits of this (`3d3e5398c`, `4a9e85b3e`) and the turn-taking after them, laid on `main` without the notes and without the commit that opens the tab (`82b921f2a`, 2.1's own). Two lines settle by hand: the live bell has no rule yet about who sees the red circle.

**From 2026-12-24 the same package carries four more**, each laid on `main` without its notes: `ed53f8758` (About and every unseen window on a computer), `556ceac6f` (Listen on Today), `360263896` (the verse of the day's first word) and `f7974ce07` (the kind answer below), with the tests of `ac4a5038a`. January's verses join it at his yes. Checked as the website will run it: 5,072 tests, types, the production build, and that build walked in a browser on a computer and a phone. Nothing the apps in hand read changes (`scripts/apps-compat.mjs`: missing 0, changed 0).

## The other answer: a request the team could not confirm

His word, 2026-12-23, to the list that named it: "fix those issues and mark them as done". Until now someone turned down learned it only by going back to look at their own request.

- **One email, at once, when he taps "Decline with this note"** (`request-not-confirmed-email.png`; `clergyDeclinedEmail` in `lib/email/templates/account.ts`, sent by `app/api/admin/clergy/route.ts`). Once for each time they asked: a note changed afterwards sends nothing, a new request gets its own answer. A seal taken back sends nothing: that is said to them by a person.
- **What it says, and why:** thanks first, because they offered something; "we could not confirm yours yet", because most who fall short are priests whose parish has no page; his own note, word for word; what helps most the next time; and "If we got this wrong, reply to this email. It reaches me." It never says who they are or are not.
- **"Ask again" opens the request itself**, which stands at the foot of a long page (`CLERGY_REQUEST_HREF`, `lib/profile/clergy.ts`).
- **Nothing in the bell and no window.** An answer like this is for them alone, not something to meet on the way to a prayer. The card in their profile keeps the note, as before.
- The admin says so where he writes the note: "They get a kind email with your note and how to ask again."

**Its words wait for his yes before the website has it.** Checked with the real server code and a stand-in database: one email for each request, none for a changed note or a seal taken back, nobody but the team can send it, and the button lands on the request on a phone and on a computer.

Not part of this: the page where a priest reads and approves what waits on one (`../talk-2026-12-23.md`, 13).
