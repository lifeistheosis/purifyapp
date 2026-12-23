# A priest's welcome: the pop-up and the email

His word, 2026-12-23: "whenever I accept them ... they get a notification or they get a pop-up explaining what their account now is available to do ... hey, priest now, this is what you can do ... For more info, reach us here. And it also sends them an email, so we need to work on the email design", then "yes draw the priest pop-up and email".

**Drawn for his yes. Nobody is shown or sent either yet.** `popup-phone.jpg`, `email-phone.jpg`; the priest in them is made up.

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

Checked: `checkMock` finds nothing on all five palettes; it fits a phone 360 wide without a scroll; the email passes the rules every email is held to.

## At his yes

1. The pop-up, once, the next time they open Purify after he accepts them, and the same line in the bell. On the website at once; in the apps with 2.5.
2. The email, sent once, at the moment he accepts them. It reaches everyone, whatever they use.
3. Ask a Priest opens as soon as one priest is verified. Today it stays hidden until one has answered somewhere (`lib/community/clergyActive.ts`), so the first priest would find no door.
4. The pop-up's words in all 21 languages.

Not drawn: the page where a priest reads and approves what waits on one (`../talk-2026-12-23.md`, 13), and the kind answer to a request that is turned down.
