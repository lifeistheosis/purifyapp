# How it was measured, and how to measure it again

A redesign of Community, of a member's sheet or of the editor is measured with these, before and after, so that the two stand on one scale. Everything in them is made up.

**What they need:** the made-up house (`docs/plans/v2.1/desktop/made-up-house/`), the website served against it, and the app's export in a folder of its own. Then, in this folder:

```
export APP_TREE=<the export's tree> WEB_PORT=3100
node fill.mjs          # once: fifty posts in the throwaway database, and no other
node sheet.mjs "today,no blur"
```

Nothing else may run beside them: a second job on the machine stands in the numbers.

| Script | What it does |
|---|---|
| `sheet.mjs "<trials>"` | A member's sheet opened from the feed by a finger, looked at while it stands, and pulled. `LATE=700` is how late the member's words come |
| `community.mjs "<trials>"` | Community opened from Discover, flung, a like, replies, another tab and back, a letter typed. `ONLY=ask,all` for some of it |
| `swipe.mjs "<trials>"` | Six quick swipes: the pictures that came in time |
| `tiles.mjs "<trials>"` | The editor at five of its choices, at rest and at a tap |
| `switch.mjs` | The sheet's height at each tab, the first opening and the second |
| `open.mjs` | The export opened as his phone's shell opens it (434 by 964 at 2.8125, with its bars) |
| `lib.mjs` | What a moment costs, from Chrome's own trace |
| `variants.mjs`, `fix.mjs` | The trials: what each one takes away. The names in `fix.mjs` are those of one build. In another, a script says at its end what it did not find |

**Two things that mislead.** As the app starts it reads other pages' code ahead (`lib/nav/readyAhead.ts`) and times the phone once (`lib/ui/deviceSpeed.ts`). Both fell into the first numbers taken here and made an open sheet look forty times as busy as it is. So each script holds them off and waits until the app is eight seconds old (`SETTLED=0` leaves them in). And "drawing" is the processor's work here and a graphics chip's on a phone: it compares two trials, and is no phone's time.
