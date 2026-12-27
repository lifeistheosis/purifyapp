# A new reader's first steps, for the website (his note 26)

**State: built, with a computer's own way in it, and walked by its builder. Edgar said yes to both on December 27 (03:15 UTC). The checker's first look at a phone and a tablet is in `../round-2.md`; every mend it asked for is in, and it waits for the second look, and for his yes to the push.** Nothing of it is on the branch as code: it was built in a copy, and `first-steps.patch` lays it on (`git apply --3way docs/plans/v2.1/desktop/first-steps/first-steps.patch`), after 2.1's final build is named. The week's card on the website's own Today comes as a patch of its own after it, `today-week.patch`.

`wide.patch` and `wide.jpg` are what he was shown for a computer. The patch is inside `first-steps.patch` now and is kept as history: never lay it on by itself.

**The one picture of it:** `whole-way.jpg`, each step on a computer above and at a phone's width below. What a new reader meets today: `before.jpg`. The same steps in the apps' own build: `in-the-apps.jpg`.


## A computer's own way

From 1024 px wide and 600 px tall the steps have a design of their own (his yes, December 27; what he was shown: `wide.jpg`). It is part of `first-steps.patch`. The picture stands at the start of the screen the whole height of it; the words, the choice and the white button keep their places beside it; no line is under 16 px. Narrower than that nothing changed but the light behind the horizon, which is gone everywhere in these steps.

- **The icon of the day stands large only where the app has a large portrait.** Most saints' icons are about 300 px wide, too small for that, and many days have none: then the church stands there with the day's name, and a small icon beside it.
- **A priest's or a deacon's questions** keep their Church's day beside them.
- **A low window**, as a small laptop's browser leaves (up to 719 px): the same steps closer together, so that each is still one look. Only the lists scroll.
- **A phone fetches none of it**: the picture is put there only when the window has room (`useWideSteps.ts`), and by the same line the stylesheet draws.
- **The question names the screen** to a screen reader, on every step.
- **By the keyboard**: each step takes the focus as it opens, Tab goes as the eye does, and it goes round inside the steps. Before, it walked out into the page that lies under them; that is mended at every width. "Prefer not to say" comes after Continue on a computer, where it is drawn.
- **The browser's own Back** leaves the page, as it does from the welcome today; Forward, or coming back later, opens the very step they left, with what they had answered. So does a reload.
- **In the apps** an iPad held sideways has this way too, since it is as wide.

## The week on the website's Today (`today-week.patch`, after `first-steps.patch`)

**State: built, walked, and mended after the checker's walk. Edgar's yes to the card came on December 27 (06:53 UTC, typed in the Overseer's chat to its two pictures).** It goes up with the first steps.

The last step names seven days, and the website never named one again: the apps' Today has a card for the day and one that offers to keep one's place, the website's had neither. Now both stand at the head of the website's Today, one at a time.

| When | What stands there |
|---|---|
| Today's step waits | The day by name, with "Begin" |
| Its day is kept, no account | What an account keeps, with "Sign in". An answer or the x ends it for good |
| Its day is kept, with an account | The reminders, one tap; only where the browser can hold them |
| Its day is kept, nothing left to offer | "2 of 7", and tomorrow's step by name |

- **On a phone** it is the apps' own card, over the date. **On a computer** it is one band across the page's grid over the hour's prayer, as wide as it. The page keeps one white button, the prayer's.
- **For the week it is about, and no longer**: only a reader who was promised seven days by name has one, so whoever answered before the first steps, or in the old welcome, meets nothing here. It goes on for someone who comes every few days, is let go after more than a week away, ends four weeks after the answer whatever is read since, and is gone the day after the seventh (`lib/onboarding/todayAsk.ts`, and the same rule in the script before the first paint; a test holds the two to one answer).
- **One asks at a time.** It is the last in the turns of the windows (`lib/ui/windowTurns.ts`): a window that is up or due comes first, and while the card stands none comes over it, the website's word about the app included. Within a minute of a window that was put away nothing asks; a day that is kept is said meanwhile. The evening's streak card asks before the offers, and waits for a new reader's day, as in the app. A day closed with its x is an answer too: no other card comes in its place that day.
- "Back to Today" at the end of a day, and the way back from signing in, lead to Today. They led to the front page.
- Nothing changes in the apps, and no words were added.

**Mended after the checker's walk, December 27:**

1. **A reader of months met "Your first week".** Any day of a week is kept in silence by whoever reads its page to the end, and the day it was kept was all the rule looked at. The rule above came of it, with a test that failed before.
2. **In the app "Back to Today" opened the website's Today**, under Prayers, with the card there a second time. The browser is not told which build it is; now the device is asked. Walked in the apps' own build (`in-app.mjs`).
3. The day's card closed with its x brought the account's offer at once.
4. The reminders' card came after the page when Today was opened by a tap: the browser's answer is remembered while the page lives.

**Left, all small:** on a computer the keyboard meets the x before Begin, as in the card it is taken from; the place closes a second late when another window is due, or when the browser is slow to say whether it holds reminders; after a change of language it is held once by the old words.

**Checked, December 27:** the week walked day by day on a computer and a phone, 73 cases in all, with the house's design check in English and Arabic (`week.mjs`); the evening, where the streak's card asks alone; the whole unit suite; it lies clean after `first-steps.patch` on the branch and inside round 2.

**The page stands still.** A page opened from outside is drawn before it is known whose first week it is, so the card pushed the page down as it came (0.07 on a computer, 0.16 on a phone). Now the words of the reader's own next cards are kept on their device while their week runs, and a few lines of script put the due card's words on the page before anything is painted: an unseen card takes them, so the place is as tall as the card to a tenth of a pixel, in any language and at any width (`lib/onboarding/weekHold.ts`). Whoever has no card has no place and no gap. `still.mjs` measures it: eight cases at five widths, in English and Arabic, all still.

**Known:**
- The very first visit in a week that no day's page or Today was opened in before has no words kept yet, so it is pushed once, as before.
- In the evening the streak's card may stand where the offer was held; the place then closes to the smaller card.
- In Greek a title can take its second line as its typeface arrives, as any heading of the site does.
- Today itself moves on a phone as its date and fast come in, for everyone, card or not: 51 px, which the live site shows too (0.04 there, up to 0.17 in the walks). Not of this patch, and not mended here.
- Not tried on a real phone.

**For Edgar's page**, at twice the size: `today-phone-before.jpg`, `today-phone-after.jpg`, `today-computer-after.jpg`.

## After the checker's walk (`after-check.patch`, after `first-steps.patch` and `today-week.patch`)

**State: built and walked by its builder; not walked by a checker yet.** The checker said yes to the steps and left two things for soon after: no test held the mends, and six small ones (`../round-2.md`).

**The tests** (`lib/onboarding/__tests__/firstStepsWalked.test.ts`): the real steps on a stand-in page, with their own buttons pressed. They hold the low window and its foot, Tab, every step's name, one reader counted once however often they go back, an account made by email, and the priest's request. Proved by breaking 36 things one at a time: 35 give a red light. The one that does not changes nothing: a key's listener left behind once the steps are gone, which then finds no steps to act in.

**The small ones, five of six mended:**

1. **The prayer breaks as it is prayed**: "Lord Jesus Christ, / Son of God, / have mercy on me, / a sinner." Each phrase stays whole up to its comma, in 21 languages; only a phrase wider than the line breaks inside (`after-check.jpg`). It is one line more than before in English, and the picture gives it the room.
2. A picture beside the steps that never arrives leaves the page's own ground, and no broken mark.
3. On a low window the step opens at the Church they chose, by a load and by the arrow back.
4. "Fast-free" goes to the next line whole.
5. The week scrolls for empty room on no window: the room under its button is what the window has left, up to what every step has there. No scroll at 1280 by 720 in any language.

The week's room and "Fast-free" are measured by the walk; the others have a test.

**And one picture**: a first week that begins at Nicaea stood on the icon from Heraklion, which is on the heritage list. That day now has the picture of the reader's own answer, and a test keeps that icon and St. Ignatius's out. The answer "study" shows St. Prochorus of Venice, who is on the list as it was read again (`docs/plans/saints/heritage-list/README.md`, "For others", 2): on the app's own screens he may stay.

**Left as it is**: a day's large icon is a little soft at 2560 wide. It needs larger pictures of the icons, which is work of its own.

**Checked, December 27:** 266 measures in 21 languages (`mends.mjs`); the walks of before once more (`keys.mjs`, `low.mjs`, `roads.mjs`, `week.mjs`, `check.mjs`), with the same two marks as before: Georgian at 200%, and "mirror" on "Glory to God."; the whole unit suite; types; lint; the website's build and the apps' build, with the steps opened in the second. The suite and the walks were run before `today-week.patch` was mended and before that picture went; after both, the tests of the first steps, the streak and the front page, types and lint. It lies clean at the end of round 2 with the mended `today-week.patch` in it, types clean there. **The round's list (`../round-2.json`) does not name it yet.** Not on a real phone.

## What a new reader meets

| Step | What it is | Why |
|---|---|---|
| 1. One prayer | The Jesus Prayer under the face of Christ. "Amen", or "Not now" | They pray before they are asked anything |
| 2. "Glory to God." | It passes by itself; a tap passes it sooner | The prayer is answered |
| 3. The account | "Continue without an account" stays | Asked once they have done something worth keeping |
| 4. Where are you coming from? | As it was | |
| 5. Do you go to an Orthodox church? | The Churches by name, "Not yet" first, or "Coming back" for someone Orthodox. The day at its foot becomes that Church's own as it is chosen | One question in place of two screens: how far along they are, and their Church with its calendar and fast |
| 6. What are you looking for? | As many as they like | The first one picked is their first day |
| 7. Their first week | Day one with its button, the seven days by name, the Liturgy on its Sunday (its guide before that Sunday, for someone with no parish yet) | In place of the wait and the reminders. "Begin" opens day one |

A priest or a deacon has his own questions behind one quiet line, "I am a priest or deacon". It shows only to someone Orthodox who has named a Church.

## The line that opens it

`FIRST_STEPS_SHARE` in `lib/onboarding/flags.ts`: `0` nobody, `0.5` half of new readers, `1` all of them. **It is set to `0.5`.** Each device draws its place once, so raising it only adds readers.

- Whoever has been through the old welcome never meets this one, and whoever stands in the middle of the old one finishes that one, whatever the number.
- With `0`, someone in the middle of these steps goes on in the old welcome's questions, with what they have answered kept.
- When the code of the steps does not come within four seconds, the old welcome comes up in its place.
- **The apps carry the same code**, so their next version after this patch opens it to the same part of new readers there. To hold them back, put the number to `0` before their build.

## The first step, both ways

| Way | A phone's width | A computer |
|---|---|---|
| With the church again | `first-step-church-phone.jpg` | `first-step-church-computer.jpg` |
| Straight to the prayer, **as built** | `first-step-prayer-phone.jpg` | `first-step-prayer-computer.jpg` |

He chose the church for the first step on December 26. On the website a visitor has just left that very church by tapping "Open Purify": with it again, the tap is answered by the same picture, the same words and the same day, and one more button. Straight to the prayer it is answered by something new, and by the thing Purify is for. The apps keep the church, since nobody sees a front page before it there. **This one difference from his choice is shown to him before anything goes up.** One line holds it: `FIRST_STEPS_CHURCH`, in the same file.

The change from the night to the face is a fade. On a processor slowed six times the longest wait between two frames was 58 ms, and with less motion there is no fade at all (`fade.mjs`).

**A phone's browser never meets the prayer.** Its front page offers the stores, and the questions come only at `/signup`, where they begin at the account. The phone's pictures of the prayer are a narrow window, and what the apps would show.

## The counting

Every count from these steps says version 7, the old welcome's say 6, and they are never added together. The admin's Onboarding tab has a switch, "The welcome" and "First steps", and one card with the two side by side. Names of steps were added, none was changed. No table, no column, no SQL. A Church someone names is not counted, and neither is who is a priest.

**Not counted: whether they come back the next day.** It would need one more sentence in the privacy page, which is his yes.

## Choices to look at

- **The reminders are not asked here.** Someone with an account is offered them on Today after their first day, by the card that is there already. The same card offers the account to someone without one.
- **The old account screen's line about the catechism is left out**, so that the screen asks one thing.
- Making an account by email no longer loads the page again on the front page: it showed itself for a moment between two questions.
- Changing "First focus" in Settings in the middle of the first week does not rearrange a week already planned.
- The glow is gone from the welcome's own pills, cards and cross too, since both share them. The pale light behind "Where are you coming from?" is gone from these steps too (his yes, December 27; `horizon-light.jpg` has it with and without). The intro and the old welcome keep theirs.
- **"Continue" stands clear of the horizon** on every window tried, from 768 to 2560 wide; on a low window the line is lower.
- **The prayer stands in the reading face, with serifs.** That is the app's own for every prayer (`components/prayers/PrayersTodayClient.tsx` sets these same words in it), not a choice of this design. Every title and word around it is DM Sans.
- **A saint's day never stands beside another saint's face.** St. Leo's has the council where his letter was read, and St. Ignatius's has Pentecost.
- **Someone with no parish who begins on a Saturday or a Sunday** meets "Find a parish" before the guide to the Liturgy, both at the end of the week and before the next Sunday. The first card of that guide offers "Find a parish" as well, to anyone who has named no Church.
- **On a low window the Churches do not scroll by themselves**: on a phone held on its side, and with the text at twice its size. There the whole step scrolls, and the day, "Continue" and "I am a priest or deacon" stay at the foot of the screen, so that no finger is caught by the list.
- **A priest who goes back and answers "Coming back"** is a priest no more: no request for the seal is sent for him.

## Checked, on December 27, on the built website

- **The keyboard alone, on a computer** (`keys.mjs`): the focus, Tab both ways, its ring, and the browser's Back, Forward and a reload, on all ten steps and a priest's four among them.
- **Low windows, with a finger in the middle of the screen** (`low.mjs`): every step at 667 by 375, 740 by 360 and a phone at 200% (195 by 422), and the Churches at sixteen sizes in English, Georgian and Arabic, 844 by 390 and 1024 by 600 among them. Every button is reached. Georgian at 200% is a few pixels wider than the screen.
- **Twenty-two walks, by taps, all through** (`roads.mjs`): on a computer from the front page, on a phone from `/signup`. No account; an account by email; an account that waits for its mail; "Coming back"; a priest, in to his parish and back out; a priest who goes back and answers "Coming back"; a Church on the Old Calendar, where the day changes under the reader's eyes; "Not yet"; every Skip and "Not now"; back from every step; the page loaded again on every step; less motion, where nothing moves. No page error, nothing counted twice, nothing said of who is a priest, and after a Skip nobody is asked again.
- **The design check** (`check.mjs`, checkMock with the pixels) on every step, a priest's among them, at 1024 by 768, 1280 by 720, 1440 by 900, 1440 by 600 and 1920 by 1080, at 1023, 800, 390 and the least phone, 360 by 640, on the seven palettes, and in Arabic at 1024 and 1440. It passes but for one mark, "mirror", on the week's picture from 800 to 1023 and on "Glory to God.". Both stand in the middle, with the same middle in both directions: Arabic letters are a few pixels wider or taller, and the box grows by as much on each side.
- German, Georgian, Russian and Greek looked at by eye at 360 wide, and Arabic, German, Georgian and Russian at 1024 by 768 and 1440 by 600: nothing is cut or runs over.
- **The code**: typecheck 0 errors, the whole unit suite, lint 0 errors, and the website's build.
- **The apps' own build** passes too, and was walked in a browser that says it is an app: it opens on the church, then the prayer, and on to day one. Two pictures that would never have come there were found this way and mended.

- **Words**: five new lines and the icon's name in 21 languages, read again by a helper who did not write them; fourteen languages were mended from that. Georgian and Nepali are the two a native should look at. The Russian icon's name here is "Христос Вседержитель"; two names in the shop still say "Пантократор".
- **The apps in readers' hands**: `scripts/apps-compat.mjs` refuses nothing for 1.9 and 2.0. Two answers change. `/api/admin/onboarding`, read against both builds' own tab: every field it reads is still there with the same meaning, one is added, `firstSteps`, which it ignores. `/api/track/event` takes five more names of steps and everything it took before.

## Not checked

- **Signing in with Google or Apple**: it cannot be tried here. Coming back from one is walked only as far as an account made by email goes.
- A real phone, Safari and Firefox. All of it was Chromium.
- The database is a stand-in: no account was made and nothing was counted for real.
- The apps' build was walked in a browser, not on a device.
- The shop's pages in that build stood on one made-up piece, since the stand-in has no shop.
- Of the other nineteen languages four were looked at and none was measured; English and Arabic were.
- An iPad: its width was tried in a browser, not on one.

## Seen on the way, and left

- The website's own note, "Your browser asks for less motion", stands over the steps as it stands over the welcome today, and covers some of the cards on a phone until it is answered.
- In Georgian (and Nepali) the weekdays and the front page's date turn to English, on the live site too; Updates has it (`../old-pages.md`).
- "We sent a confirmation link" on the account's screen is as it was.

## Every file touched

Those of `today-week.patch` are apart: new `components/onboarding/WeekOnToday.tsx`, `lib/onboarding/todayAsk.ts` and `lib/onboarding/weekHold.ts` with their tests, `lib/onboarding/useWeekHold.ts` and `lib/onboarding/today.ts`; changed `app/layout.tsx`, `lib/onboarding/state.ts`, `components/prayers/PrayersTodayClient.tsx`, `components/streak/StreakAtRisk.tsx`, `components/onboarding/RoadCards.tsx`, `components/onboarding/DayFrame.tsx`, `components/marketing/AppNudge.tsx`, `lib/ui/windowTurns.ts` and its test, `lib/onboarding/__tests__/reminderPromise.test.ts` and `app/globals.css`.

**New**

- `components/onboarding/first/ClergyRole.tsx`
- `components/onboarding/first/FirstSteps.tsx`
- `components/onboarding/first/Screens.tsx`
- `components/onboarding/first/Side.tsx`
- `components/onboarding/first/useWideSteps.ts`
- `components/onboarding/first/YourChurch.tsx`
- `lib/onboarding/__tests__/firstSteps.test.ts`
- `lib/onboarding/__tests__/firstWeek.test.ts`
- `lib/onboarding/__tests__/wideSteps.test.ts`
- `lib/onboarding/__tests__/yourChurch.test.ts`
- `lib/onboarding/firstPictures.ts`
- `lib/onboarding/firstSteps.ts`
- `lib/onboarding/yourChurch.ts`
- `public/onboarding/church.v1.avif`
- `public/onboarding/church.v1.webp`

**Changed**

- `app/api/admin/onboarding/route.ts`
- `app/globals.css`
- `components/admin/tabs/OnboardingTab.tsx`
- `components/onboarding/FirstRunGate.tsx`
- `components/onboarding/FirstStepsNudge.tsx`
- `components/onboarding/LookingFor.tsx`
- `components/onboarding/OnboardingFlow.tsx`
- `components/onboarding/RoadCards.tsx`
- `components/onboarding/WhereFrom.tsx`
- `components/settings/ChurchRow.tsx`
- `components/start/liturgy/GuideSteps.tsx`
- `docs/plans/reader-map.json`
- `lib/admin/__tests__/onboardingSummary.test.ts`
- `lib/admin/onboardingSummary.ts`
- `lib/errors/__tests__/staleReload.test.ts`
- `lib/marketing/__tests__/frontDays.test.ts`
- `lib/marketing/frontDays.ts`
- `lib/onboarding/__tests__/dayFrame.test.ts`
- `lib/onboarding/__tests__/dayStep.test.ts`
- `lib/onboarding/__tests__/faithAnswers.test.ts`
- `lib/onboarding/__tests__/lookingFor.test.ts`
- `lib/onboarding/__tests__/openPurify.test.ts`
- `lib/onboarding/__tests__/weekClose.test.ts`
- `lib/onboarding/__tests__/whereFrom.test.ts`
- `lib/onboarding/count.ts`
- `lib/onboarding/counting.ts`
- `lib/onboarding/flags.ts`
- `lib/onboarding/keepDay.ts`
- `lib/onboarding/state.ts`
- `lib/onboarding/useWeek.ts`
- `lib/onboarding/week.ts`
- `lib/i18n/messages/*.json`, all 21: `onboard.church.title`, `onboard.church.sub`, `onboard.church.notYetSub` and `onboard.first.icon` stand beside `onboard.been.notYet`; `onboard.intent.lookingForSub` has new words

In `app/globals.css` the new rules, `.fs-*` and `[data-fs-wide]`, stand beside `.ob-pick`, and the glow is taken out of `.ob-wf-cross`, `.ob-pill`, `.ob-says-ln`, `.ob-pick`, `.ob-pick-n` and `.ob-choice`.

## To run it again

The patch laid on, a website built against a stand-in for the database:

```
node docs/plans/v2.1/suggestions/notes/reader.mjs 3199 &
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:3199 NEXT_PUBLIC_SUPABASE_ANON_KEY=stand-in npm run build
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:3199 NEXT_PUBLIC_SUPABASE_ANON_KEY=stand-in npx next start -p 3412 &
node docs/plans/v2.1/desktop/first-steps/roads.mjs 3412 --only computer      # every road; then --only phone
node docs/plans/v2.1/desktop/first-steps/check.mjs 3412 390x844 1440x900     # checkMock with the pixels, on seven palettes
node docs/plans/v2.1/desktop/first-steps/keys.mjs 3412 1440x900              # the keyboard, and the browser's Back
OUT=/tmp/low node docs/plans/v2.1/desktop/first-steps/low.mjs 3412                # low windows and 200%, by a finger
node docs/plans/v2.1/desktop/first-steps/week.mjs 3412 --check                # the week on Today, with today-week.patch laid on too
node docs/plans/v2.1/desktop/first-steps/still.mjs 3412                       # the page stands still as Today is opened from outside
node docs/plans/v2.1/desktop/first-steps/fade.mjs 3412
node docs/plans/v2.1/desktop/first-steps/whole-way.mjs 3412 whole-way.jpg
```
