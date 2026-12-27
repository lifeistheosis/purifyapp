# A new reader's first steps, for the website (his note 26)

**State: built, and walked by its builder. It waits for its checker, for Edgar's look at the whole way, and for his yes.** Nothing of it is on the branch as code: it was built in a copy, and `first-steps.patch` lays it on (`git apply --3way docs/plans/v2.1/desktop/first-steps/first-steps.patch`), after 2.1's final build is named.

**The one picture of it:** `whole-way.jpg`, each step on a computer above and at a phone's width below. What a new reader meets today: `before.jpg`. The same steps in the apps' own build: `in-the-apps.jpg`.


## A computer's own way (a drawing, waiting for his pick)

`wide.jpg` shows each step drawn for a computer, 1024 px and wider, beside the step as it is built. It is **not** in
`first-steps.patch`. The drawing's code is kept in `wide.patch`, which goes on top of it: a drawing, not yet checked on every
palette, road or language. The picture stands on the left the whole height of the screen; the words, the choice and the
white button keep their places on the right; no line is under 16 px. Looked at 1024 by 768, 1280 by 720, 1440 by 900 and
1920 by 1080, and in Arabic at 1440.

The icon of the day stands large only where the app has a large portrait. Most saints' icons are about 300 px wide, too small
for that, and many days have none: then the church stands there with the day's name, and a small icon beside it.

## What a new reader meets

| Step | What it is | Why |
|---|---|---|
| 1. One prayer | The Jesus Prayer under the face of Christ. "Amen", or "Not now" | They pray before they are asked anything |
| 2. "Glory to God." | It passes by itself; a tap passes it sooner | The prayer is answered |
| 3. The account | "Continue without an account" stays | Asked once they have done something worth keeping |
| 4. Where are you coming from? | As it was | |
| 5. Do you go to an Orthodox church? | The Churches by name, "Not yet" first, or "Coming back" for someone Orthodox. The day at its foot becomes that Church's own as it is chosen | One question in place of two screens: how far along they are, and their Church with its calendar and fast |
| 6. What are you looking for? | As many as they like | The first one picked is their first day |
| 7. Their first week | Day one with its button, the seven days by name, the Liturgy on its Sunday | In place of the wait and the reminders. "Begin" opens day one |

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
- The glow is gone from the welcome's own pills, cards and cross too, since both share them. The horizon's light behind "Where are you coming from?" is the intro's own, and stays until he says: `horizon-light.jpg` has it with the light, as built, and without.
- **On a computer "Continue" stands clear of the horizon**, by 42 px on the lowest window tried (1440 by 600) and more on every other, from 768 to 1920 wide; on a low window the line is lower.
- **The prayer stands in the reading face, with serifs.** That is the app's own for every prayer (`components/prayers/PrayersTodayClient.tsx` sets these same words in it), not a choice of this design. Every title and word around it is DM Sans.
- **A saint's day never stands beside another saint's face.** St. Leo's has the council where his letter was read, and St. Ignatius's has Pentecost.
- **Someone with no parish who begins on a Saturday** has the Liturgy the next day and "Find a parish" the day after. So the first card of the guide to the Liturgy, which that Sunday opens, offers "Find a parish" to anyone who has named no Church.

## Checked, on December 27, on the built website

- **Twenty walks, by taps, all through** (`roads.mjs`): on a computer from the front page, on a phone from `/signup`. No account; an account by email; an account that waits for its mail; "Coming back"; a priest, in to his parish and back out; a Church on the Old Calendar, where the day changes under the reader's eyes; "Not yet"; every Skip and "Not now"; back from every step; the page loaded again on every step; less motion, where nothing moves. No page error, nothing counted twice, nothing said of who is a priest, and after a Skip nobody is asked again.
- **The design check** (`check.mjs`, checkMock with the pixels) on every step at 390, 800, 1032 and 1440 wide and on the least phone, 360 by 640, on the seven palettes, and in Arabic at 390 and 1440. It passes but for one mark, "mirror", on the week's picture from 800 up and on "Glory to God.". Both stand in the middle, with the same middle in both directions: Arabic letters are a few pixels wider or taller, and the box grows by as much on each side.
- German, Georgian, Russian and Greek looked at by eye at 360 wide: nothing is cut or runs over.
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

## Seen on the way, and left

- The website's own note, "Your browser asks for less motion", stands over the steps as it stands over the welcome today, and covers some of the cards on a phone until it is answered.
- In Georgian (and Nepali) the weekdays and the front page's date turn to English, on the live site too; Updates has it (`../old-pages.md`).
- "We sent a confirmation link" on the account's screen is as it was.

## Every file touched

**New**

- `components/onboarding/first/ClergyRole.tsx`
- `components/onboarding/first/FirstSteps.tsx`
- `components/onboarding/first/Screens.tsx`
- `components/onboarding/first/YourChurch.tsx`
- `lib/onboarding/__tests__/firstSteps.test.ts`
- `lib/onboarding/__tests__/firstWeek.test.ts`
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

In `app/globals.css` the new rules, `.fs-*`, stand beside `.ob-pick`, and the glow is taken out of `.ob-wf-cross`, `.ob-pill`, `.ob-says-ln`, `.ob-pick`, `.ob-pick-n` and `.ob-choice`.

## To run it again

The patch laid on, a website built against a stand-in for the database:

```
node docs/plans/v2.1/suggestions/notes/reader.mjs 3199 &
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:3199 NEXT_PUBLIC_SUPABASE_ANON_KEY=stand-in npm run build
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:3199 NEXT_PUBLIC_SUPABASE_ANON_KEY=stand-in npx next start -p 3412 &
node docs/plans/v2.1/desktop/first-steps/roads.mjs 3412 --only computer      # every road; then --only phone
node docs/plans/v2.1/desktop/first-steps/check.mjs 3412 390x844 1440x900     # checkMock with the pixels, on seven palettes
node docs/plans/v2.1/desktop/first-steps/fade.mjs 3412
node docs/plans/v2.1/desktop/first-steps/whole-way.mjs 3412 whole-way.jpg
```
