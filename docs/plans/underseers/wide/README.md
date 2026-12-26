# The wide panel, and the goals filled

**Where it stands:** built and tried on 2026-12-26. **It waits for his yes, and is not on his page.** `index.html` is the whole page, ready; `goals.json` is what the goals' panels need on the board.

## His words, 2026-12-26

"on desktop, you could make the argument that it's more optimized for mobile. So can you make an optimized mobile for Windows so it shows up horizontally rather than vertically? Also, the February goal has nothing on it. So ensure that gets accounted for and revamped. And also, we don't really need that highlighting system whenever you click on a section ... if it's being shown horizontally, I'm pretty sure it doesn't need a highlighting system because it's going to be covering whatever is shown."

He is right on all three, and the highlighting goes.

## The choices

| The choice | Why | What it does for him |
|---|---|---|
| One wide panel in the middle, always the same size (`agent.jpg`) | A computer's screen is wide, and a tall sheet at its side left most of it unused | Nothing jumps as he goes from one agent to the next |
| The whole tree as a list down its left, with a figure where something waits on him | The panel covers the tree | Any agent or goal in one click, or with the arrow keys, without closing first |
| The work at the left, what is his at the right | Two questions: what is it doing, and what does it want of me | Both are seen at once, and his Yes, Maybe and No stand out most |
| No highlight, no shadow, no haze | His word above, and his rule of the same night (`.claude/rules/design.md`, "No spotlight, no glow") | Calm. The light round whoever is at work stays, as he asked |
| A quiet agent shows its rules open | It has no job to show | No panel is empty |
| The bottom right corner of the window stays free | Claude's own round button sits there | Nothing hides under it |
| **The February goal** (`goal.jpg`): the days left on a bar, the days that matter, and how it gets there, with whose move each is | It opened empty | He sees what counts next. Each row opens the section that has it |
| How far the goal is: told in the chat alone | It is money | Nothing private stands on a page |
| On a phone, only the goals' panels are new (`goal-phone.jpg`) | The sheet fits a phone well | Nothing to learn again |

**Each store has its own last day**, since a sale counts once its money is in the bank by February 28:

- **The website:** about February 24. Stripe pays out in two business days (https://docs.stripe.com/payouts).
- **Google Play:** January 31. It pays from the 15th for the month before (https://support.google.com/paymentscenter/answer/7159355).
- **The App Store:** December 26. Apple pays within 45 days of the end of its own month (https://developer.apple.com/help/app-store-connect/getting-paid/overview-of-receiving-payments/), and by two calendars that agree (https://aso.dev/app-store-connect/apple-fiscal-calendar/, https://adapty.io/apple-fiscal-calendar/) the one that starts on December 27 is paid about March 4.

## How it goes live, at his yes

1. Read the live version of the page (`get_artifact`), and see that nobody changed it since `visualizer.html`.
2. Send `index.html` as its new version. Its declaration stays as it is.
3. Write the fields of `goals.json` on `goals/february` and `goals/v25`. Read both first: the Overseer may have changed a part, and what it wrote stays.
4. Tell the Overseer the new version, so it does not send the older page again.
5. `index.html` takes the place of `../visualizer.html`, and `../README.md` says how it is now.

**New fields of a goal**, all of them optional: `from` (the day it was set), `say` (one sentence), `ways` (`t`, `say`, `state`, `who`, `his` when his word is what it waits for, `ask` when a row in "Needs you" carries it), `days` (`day`, `t`), `daysSay`, `far`, `also` (`t`, `rows`), and `say` in a part.

## Checked

On a made-up board (`../checks/`, which holds no word of his real one). To run them again on this page, put `PAGE=docs/plans/underseers/wide/index.html` before the commands at the top of `panel.mjs`, `answers.mjs` and `kit.mjs`:

- **The panel:** every agent, chat and goal at 1650 by 880; the keys; news coming in while it is open; ten windows from 900 by 600 to 2560 by 1300; every phone panel but the goals held to the live page's, word for word and place for place.
- **His answers:** the 101 checks of the road from a tap to the Overseer, again on this page.
- **The kit's check** on the opened panel, on every palette, at 390, 1032 and 1650, and on the whole page in fourteen states at 360, 390, 412 and 1032.
- **Claude's own viewer,** at 1650 by 880 and 390 by 844: opened, switched from the list and by key, answered with a yes that was kept and sent, and closed.

**Not tried:** his own computer and phone.
