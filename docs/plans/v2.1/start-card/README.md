# The first week's card: under the picture, and drawn anew

Edgar, December 29, 2026, 16:15 UTC, with a picture of Today on Android 122 (note 85): "looks good but don't out the starting card above our image keep this design and all of the cards under (starting day card for example) and we need to have a new design for that card also".

**Two parts.**

1. **The move, his word already.** Today opens with its picture, the greeting, Begin, the saint and the readings, whole, on every day of a first week too. Every card stands under the readings, first the week's, 28 px below them. The bar stays clear over the picture. In the apps and on the website. With Updates' builder since 16:27 UTC.
2. **The new design.** Shown him 16:36 UTC (`today-before-after.jpg`, `new-card.jpg`). **His Yes, a tap on his page, January 1, 2027, 14:00 UTC.** Built by the chat of the fixes; its pictures in every look, and what the drawing could not say, are in `docs/plans/update-notes/fixes/README.md`. Next on the website with its push.

## What it is, and why

- **The day's own picture at the side**, melting into a calm, flat ground. The picture says what the day is before a word is read.
- **"Your first week", the day's name, "Begin".** The small line that explained the day is gone: the name says it, and every day's card is one size.
- **A quiet Begin.** The prayer's white Begin already stands above; two white buttons would ask twice. The whole card is the door.
- **Seven small marks**, white up to today. They say the count once, and the week is seen whole.
- **A day that is done** is lower, and shows tomorrow's picture dimly. **The week's end** shows the church whole, its cross never cut, with all seven marks white.
- Gone with the old look: the light that swept over it, the soft pool of light behind the week's end, and the thin outline.

The measures are in `card.css`; it was drawn in build 122's own Today at his phone's size, 434 by 964. Its top stands at 790, so its name shows over the tab bar and says that there is more below.

## The pictures, by day (`lib/onboarding/week.ts`)

Each is in the app already, so none waits for a signal. Two numbers: where the picture is held.

| Day | Picture |
|---|---|
| whatIsPrayer, startHere | `/art/start.v2.webp`, 50% 50% |
| yourRule, morningRule, morningPrayers | `/art/rule.v2.webp`, 50% 42%: **new**, `rule.v2.webp` here |
| readings | `/art/bible.v2.webp`, 60% 50% |
| psalter | `/covers/david.v1.jpg`, 50% 14% |
| gospelJohn | `/covers/john.v1.jpg`, 50% 0% |
| churchYear, feasts | `/art/calendar.v2.webp`, 66% 50%, as narrow as an icon: two windows |
| prayFathers, fathersPath, readingPaths | `/art/reading.v2.webp`, 60% 50% |
| beforeSleep | `/today/evening.v2.webp`, 50% 72% |
| trisagion | `/art/chants.v2.webp`, 50% 40% |
| councils, nicaea, ephesus, chalcedon, carthage, leo | `/art/councils.v2.webp`, 50% 60% (in the frescoes the X lay over a bishop's face) |
| history, schism, afterChalcedon | `/art/history.v2.webp` |
| theology, creed | `/art/theology.v2.webp` |
| saintsLives | `/art/saints.v2.webp` |
| job | `/art/walkthroughs.v2.webp` |
| pentecost, ignatius | `/today/pentecost.v1.webp`, 50% 40% |
| maryOfEgypt | `/saints/icons/mary-of-egypt.v3.jpg`, 50% 14% |
| jesusPrayer | `/saints/icons/gregory-palamas.v3.jpg` |
| signOfCross | `/icons/prayer/christ-pantocrator.v3.jpg`, 50% 4% (His face whole) |
| firstLiturgy, parish, and the week's end | `/art/parish.v2.webp`, 50% 50% |

`rule.v2.webp` is our own drawing of the prayer corner, cut from its large master (`docs/brand/art/mist/picked/onboarding-daily-rule.jpg`) by `rule.py`. The old `/art/rule.webp` had blocks in its darks. The master had an icon painted on its wall, and no icon is ever made up: it is taken off, and the lamp's own light is carried across the place.

## What holds

- The X never lies over a face. No word stands over anything drawn. A cross is never cut. An icon is looked up in the heritage list before a store picture shows it.
- Every word is in all 21 catalogs already: `onboard.week.title`, `onboard.day1.open`, `onboard.week.kept`, `onboard.week.tomorrow`, `onboard.week.close`, `onboard.nudge.dismiss`. The spoken name keeps "Your first week · 3 of 7".
- "Your next step" and "Your Day 1" wear the same dress, without the marks where there is no week.
- A mark fills smoothly when its day is done, and stands still for a reader who asks for less motion.

## Checked

`checkMock`, with pixels, on Dark: the first day, the third, a day kept, the week kept: every rule ok. By eye on sixteen days at his size.

**Not yet:** Light and the other looks, the other languages, small phones and tablets, a computer, a real phone. All of it comes before the build.
