# 26. A new reader's first steps

**Yes**, on his page, 2026-12-26. Built after 2.1's final build is cut on December 29, without the light behind the cross: his word the same night (`.claude/rules/design.md`, "No spotlight, no glow"). Drawn 2026-12-26 on the app's own code at `52e55463`; the change is `held.patch`, and none of it is on the branch as app code. Drawn together with the front page (`../15-front-page/`): the two are one first impression, and open on the same icon.

His word: "we need a better onboarding system". "What are you looking for" stays, "very very important", and his picture cards stay. No Plus in it.

`before.jpg` is today's welcome, `after.jpg` the new one, for the same made-up reader: from a Protestant church, now going to an Orthodox one, who picks The Gospels, then A rule of prayer.

## What is weak today

Six screens ask before anything is given, and the last one is a wait ("Setting up your space"). The review of November 22 gave the questions 7 of 10 and what a reader gets back at once 4 (`docs/plans/onboarding-2.0.md`).

## The proposal, each step and why

1. **Today's saint, and "Begin".** The first thing Purify does is show the Church's day. A reader who came from the website sees the page they just left.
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

The mend stands alone in `second-pick.patch`: two lines, a test that fails without them, and the reader map written again. The welcome's 391 tests, the types and lint pass with it. It need not wait for this design.

## By eye (checkMock's list, answered)

- **From the app's own parts:** the picture cards, where they come from, the buttons, the sign-in buttons and the week's steps are the app's own. New: the icon behind three screens, the list of Churches, the week as a screen.
- **Icons:** back, search and the check, all from `components/ui/icons` or as the welcome draws them. No Plus.
- **Sample words:** none of Scripture or of a Father. The Jesus Prayer is the app's own text.
- **New lines, for the 21 catalogs:** "The whole Orthodox life, in one app.", "Do you go to an Orthodox church?", "It sets your calendar, fasts and readings.", "We help you find one near you", "Pick as many as you like. You begin with the first." Every other word is one the app has.

## Checked

`checkMock` passes on all eight steps on the seven palettes. By eye at 360 by 640, 390 and 412, in Light and in Arabic (the new lines are still in English there). On the smallest phone the icon behind the week steps back so the words stay clear.

**Not checked:** a real phone, and the movement from step to step.

## For the build, after his yes

- **The counts:** the steps change, so the counting of the welcome changes with them (`lib/onboarding/counting.ts`), and the old and the new are never added together. The test of the account's place has ended (`lib/ab/tests.ts`, `ends: "2026-11-24"`), so nothing holds the questions still.
- **The website and the app are one:** on the website it begins when a visitor taps Open Purify.
- **Measured by one number:** how many of those who begin come back the next day.

Size: medium to large. Hard: medium. Risk: every new reader passes here, so it opens to a part of them first.

## To draw it again

`git apply` of `../15-front-page/held.patch`, then of this one, in a copy (`../README.md`); `node ../15-front-page/pictures.mjs <the copy>`; start the website, then `../shoot.mjs` with `app:/draft/first?s=today` (prayer, finish, account, where, church, looking, week).
