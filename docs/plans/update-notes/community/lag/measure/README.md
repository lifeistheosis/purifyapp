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
| `community.mjs "<trials>"` | Community opened from Discover, flung, a like, replies, another tab and back, a letter typed. `ONLY=ask,all` for some of it. `AGAIN=1`: it was open before, and is opened a second time. `NEW=3`: with three posts that came since |
| `pairs.sh <before> <after> <folder>` | Two builds timed by `community.mjs` in turn, round by round, and the middle of each figure (`pairs.py`) |
| `swipe.mjs "<trials>"` | Six quick swipes: the pictures that came in time, the refreshes of the screen that Chrome's own report counts as missed, and which thread scrolled. `own faces` gives each post a face of its own. `own faces, no fade` is one trial of two things, `today,no fade` is two trials |
| `tiles.mjs "<trials>"` | The editor at five of its choices, at rest and at a tap |
| `switch.mjs` | The sheet's height at each tab, the first opening and the second |
| `clothes.mjs <a name>` | What a member's sheet wears at each moment after the tap: grey or its own colors, its banner, its picture |
| `kept.mjs "<cases>"` | Community opened again, frame by frame: what stands in the first picture and what moves after it. `first,again,new,scrolled,staff,offline,back,amen` |
| `letgo.mjs` | The kept posts are let go: a mute, a sign-out, another account on the same phone, a day gone by. And they are in no file that a reader takes along. With `WEB_NEW=<the port of the website with step 7>` also the website, opened at five addresses. It leaves a mute in the throwaway database |
| `cut.py <lines before> <lines after>` | Cuts a patch narrow, so that it lies beside its neighbours: `git diff -U3 … \| python3 cut.py 1 1`. `step-7-privacy.patch` is cut `1 1`, and the page in `../../account/privacy-line.patch` `1 3` |
| `orders.py <update-notes> <a clean tree>` | Tries every order of the patches that touch the privacy page, and whether each gives the same page |
| `open.mjs` | The export opened as his phone's shell opens it (434 by 964 at 2.8125, with its bars), without the touch listener of the tool. `EARS=1` leaves that one in, for a figure taken before 20:00 UTC on January 1 |
| `lib.mjs` | What a moment costs, from Chrome's own trace |
| `trials/` | The scripts by which each cause was found, and the two that lay one build over another (`same.mjs`, `rest.mjs`, with `over.py`). Kept as they were run, not tidied: some paths in them are those of the machine they ran on. The first line of each says what it does |
| `runs/` | The raw rows behind the tables of January 1, one line for each run, as the scripts gave them: times and counts alone. `thumb-*.txt` are those of the quick thumb |
| `variants.mjs`, `fix.mjs` | The trials: what each one takes away. The names in `fix.mjs` are those of one build. In another, a script says at its end what it did not find |

**Five things that mislead:**

- **What the app does once after each start.** It reads other pages' code ahead (`lib/nav/readyAhead.ts`) and times the phone (`lib/ui/deviceSpeed.ts`). Both fell into the first numbers taken here and made an open sheet look forty times as busy as it is. So each script holds them off and waits until the app is eight seconds old (`SETTLED=0` leaves them in).
- **"Drawing" is the processor's work here** and a graphics chip's on a phone: it compares two trials, and is no phone's time.
- **The machine can be twice as fast at one hour as at the next.** A before and an after are taken in turn (`pairs.sh`), never one in the morning and one at night.
- **The tool listens to touches itself.** Playwright puts a touch listener on the page that the browser has to wait for, and then every scroll runs on the page's own thread. It is put there twice: in the page's own world, and in a world of Playwright's as soon as one `locator` is asked. Taken away in the first alone, as `scripts/slow-phone.mjs` does it, it is back with the first locator. That script asks none, so its figures are right. `open.mjs` takes it away in both. `swipe.mjs` says at each trial which thread scrolled.
- **Fifty posts by eight people.** The first posts bring every face, and the others find them there. In a Community of many each face has still to come: `own faces`.
