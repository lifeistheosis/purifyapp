# 26. A new reader's first steps

**Yes**, on his page, 2026-12-26. Built after 2.1's final build is cut on December 29. Drawn 2026-12-26 on the app's own code; the change is `held.patch`, cut again the same night at `b180a5b0` without its light (below), and none of it is on the branch as app code. Drawn together with the first front page (`../15-front-page/kept/`), which opened on the same icon. He turned that page down, and the new one (`../15-front-page/`) opens on his church in the mist.

**The first step stands on that same church.** Asked on his page the same day (church, or the day's icon as he had said yes to it), he answered at 14:18 UTC: "The church". So `church.patch` goes in at the build, over the other two. Next section. Nothing of this note waits for him now.

His word: "we need a better onboarding system". "What are you looking for" stays, "very very important", and his picture cards stay. No Plus in it.

`before.jpg` is today's welcome, `after.jpg` the new one, for the same made-up reader: from a Protestant church, now going to an Orthodox one, who picks The Gospels, then A rule of prayer.

## The first step: the church

`church.jpg` shows the front page as it is today, the first step with the day's icon, and the first step on the church, which he chose.

- **What it is.** The front page's own church, name and title, each in the place it has there. The store's button goes, "Begin" comes at the foot, where every later step has its button, and the day's saint stands small under the title.
- **Why.** The front page opens on the church since December 26. A reader who taps "Open Purify" stays in one place, and only the button changes.
- **The risk:** the day's icon no longer fills the first screen a new reader sees. The day's saint stands small under the title.
- **Checked:** `checkMock` passes on the seven palettes with pixels. The church, the title and the mark stand within 1 px of where the front page has them, at 360 by 640, 390 by 844 and 412 by 915, and "Begin" is seen on each without a scroll.
- **Not checked:** a real phone, and the movement from the front page into it.
- **At the build:** `church.patch` goes on after `front-day.patch` and `held.patch`. The apps' export leaves `public/front/` out (`scripts/native-build.mjs`, "public", "front"), so the build brings the church along: the 2x size alone is enough, 31 KB in AVIF and 41 in WebP. On the website the step repeats the page just left, so there the tap may go straight to the prayer: show him that at the build.

## The light is out

His word the same night: no glow behind anything (`.claude/rules/design.md`, "No spotlight, no glow"). He said yes knowing that it goes. The first drawing is kept: `kept/after-lit.jpg`.

- **Behind the cross**, on the finish (3) and over "Where are you coming from?" (5). The cross stands sharp, with nothing behind it. At the build the finish is the one a chapter and the prayer rope end on (`docs/plans/chapter-end/README.md`), if he says yes to that one: every end wears the same.
- **The blurred picture of the day** behind the other steps (all but 5). They stand on the app's own ground.
- **The white glow round a picked answer** (5) **and a picked card** (7). The white pill, the ring and the number say it alone.
- **What stays:** the stars and the horizon of step 5. The horizon is his own pick of October 28, the same in the app's opening and in the adverts, and it lights nothing up. Whether its glow goes too is his to say.

## What is weak today

Six screens ask before anything is given, and the last one is a wait ("Setting up your space"). The review of November 22 gave the questions 7 of 10 and what a reader gets back at once 4 (`docs/plans/onboarding-2.0.md`).

## The proposal, each step and why

1. **The church, the day's saint, and "Begin".** The first thing Purify shows is a church, and whose day it is. A reader who came from the website sees the page they just left.
2. **One short prayer, before any question.** The Jesus Prayer, with Christ of Sinai. "Amen" ends it, and "Not now" passes it. A reader has prayed in Purify in the first half minute.
3. **A quiet finish.** The cross and "Glory to God.", the words the prayer rope ends on. It passes by itself.
4. **The account, right after.** Now there is something to carry, so the ask makes sense. It stays early: the test that ended on November 24 showed fewer readers made one when it was asked later. "Continue without an account" stands under it.
5. **Where are you coming from?** As it is.
6. **Do you go to an Orthodox church?** One question in place of two (have you been, and the calendar with the fast). "Not yet" first, then the 24 Churches by the alphabet, so the list takes no side. **The answer shows at once:** the line above the button is the reader's own day, and it moves when a Church on the Old Calendar is picked.
7. **What are you looking for?** His cards as they are. One line is truer: "You begin with the first." Today it promises an order the week does not keep past the third card.
8. **Their first week, in place of the wait.** Day one with its button, the seven days by name, and **the Liturgy on the real Sunday**. Today it can fall on a Friday.

**Left out on purpose:** Plus (his word), reminders (they come after a first finished prayer, when they mean something), and any question whose answer changes nothing the reader can see.

## Nothing is lost

- **An Orthodox reader coming back** finds "Coming back" as the first row in place of "Not yet".
- **A priest or a deacon** meets the clergy's own questions where they are now, after the Church.
- **The fast** follows the answer as it does today, and is changed in Settings.
- **"Skip"** stands on every question. The prayer and the account have their own way past, so each stands once.

## A fault found on the way, in the app today

A reader's second or third pick can vanish from their week (`lib/onboarding/week.ts`, `weekFor`). It is counted as already there when it stands further down than the week reaches, and is cut with the days past the sixth. A reader who has started going and picks The Gospels, then A rule of prayer, gets no rule of prayer. Of all the ways to pick two, 3 in 100 lose the second; of all the ways to pick three, about 9 in 100 lose one.

The mend stood alone in `second-pick.patch`: two lines, a test that fails without them, and the reader map written again. **It is in the code since December 26**, put in by Updates, so the patch no longer applies and this design does not carry it.

## By eye (checkMock's list, answered)

- **From the app's own parts:** the picture cards, where they come from, the buttons, the sign-in buttons and the week's steps are the app's own. New: the icon behind three screens, the list of Churches, the week as a screen.
- **Icons:** back, search and the check, all from `components/ui/icons` or as the welcome draws them. No Plus.
- **Sample words:** none of Scripture or of a Father. The Jesus Prayer is the app's own text.
- **New lines, for the 21 catalogs:** "The whole Orthodox life, in one app.", "Do you go to an Orthodox church?", "It sets your calendar, fasts and readings.", "We help you find one near you", "Pick as many as you like. You begin with the first." Every other word is one the app has.

## Checked

`checkMock` passes on all eight steps on the seven palettes, and again on all eight without the light. By eye at 360 by 640, 390 and 412, in Light and in Arabic (the new lines are still in English there); without the light, at 390. On the smallest phone the icon behind the week steps back so the words stay clear. Types: no errors, with the front page and Pray Together drawn in beside it. Lint asks only for the new lines in the catalogs.

**Not checked:** a real phone, and the movement from step to step.

## For the build, after his yes

- **`held.patch` goes on with `git apply --3way`**, after `front-day.patch` (tried on December 26 on the branch at `2e324588b`, no clash). A plain apply of it stops in `lib/onboarding/week.ts`.
- **The glow leaves the app's own classes** (`.ob-wf-cross`, `.ob-pill`, `.ob-says-ln`, `.ob-pick`, `.ob-pick-n` in `app/globals.css`), not only these screens. The tests that hold it change in the same commit (`whereFrom.test.ts`, `lookingFor.test.ts`), and Settings' "First focus" wears the same cards.
- **Step 1 is the church** (above): `church.patch`, last of the three.
- **The day comes from one place.** `front-day.patch` is what is left of the first front page's own reading of the day. The new one has its own (`lib/marketing/frontDays.ts`): use that, and let the older file go. The older one also greets everyone by one Pascha, whatever their Church's (`paschaReckoning.test.ts`).
- **Found by every unit test on December 26, to mend at the build:** `FirstSteps.tsx` asks the device for a date in a language the device may not write (`lib/i18n/__tests__/deviceDates.test.ts`), and four new lines and the icon's name wait for the 21 catalogs (`hardcodedScan.test.ts` names them). `app/draft/first/` is only for looking and does not go in.
- **The counts:** the steps change, so the counting of the welcome changes with them (`lib/onboarding/counting.ts`), and the old and the new are never added together. The test of the account's place has ended (`lib/ab/tests.ts`, `ends: "2026-11-24"`), so nothing holds the questions still.
- **The website and the app are one:** on the website it begins when a visitor taps Open Purify. That wait is built in note 15's patch (`../15-front-page/`), which goes live first: here only the steps change.
- **Measured by one number:** how many of those who begin come back the next day.

Size: medium to large. Hard: medium. Risk: every new reader passes here, so it opens to a part of them first.

## To draw it again

`git apply` of `front-day.patch` (the two files this one takes from the first front page), then of `held.patch`, in a copy (`../README.md`); `node ../15-front-page/kept/pictures.mjs <the copy>`; start the website, then `../shoot.mjs` with `app:/draft/first?s=today` (prayer, finish, account, where, church, looking, week).
