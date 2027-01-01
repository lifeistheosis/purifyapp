# The tests that ask for the old Today

For the builder. 20 of the app's tests fail on the drawing because they look for words of code that the drawing replaces. None of them found a fault. Each protects something that still holds, and the last column says where it holds now. A test is rewritten to ask for that, never removed.

## Settled by the builder's own sheet (4)

They read `components/ui/Sheet.tsx` and `lib/ui/useDraggableSheet.ts`. The builder's sheet stands, not the drawing's, so they follow it.

| Test | What it protects |
|---|---|
| `lib/bible/__tests__/booksSheet` (opens with the Bible's search) | The search and the doors stay still while the list scrolls |
| `lib/nav/__tests__/accountOrder` (a sheet's backdrop) | A card on a computer dims the page and never blurs it. Now no sheet blurs, anywhere |
| `lib/player/__tests__/dockedPlayer` (the house's own dim) | One dim for every sheet: `--scrim` |
| `lib/ui/__tests__/openIsSeen` (drawn at every width) | A sheet that opens is seen on a computer too |

## Today's own (16)

| Test | What it protects | Where it holds now |
|---|---|---|
| `lib/prayers/__tests__/designsTwo` (the verse's ···) | The four round buttons stand in one row on the website | In one row on the phone too. `moreBeside` does nothing any more and can go |
| `lib/saints/__tests__/brief` (still looking at the real thing) | The saints' long lives are never read as the app opens | Put `components/today/WordCard.tsx` in the place of `ChurchTodayRail.tsx` in its list |
| `lib/start/__tests__/firstLiturgy` (the reminder under the day's word) | The verse stays above the reminder | It stands right under `<VerseOfDayCard`. Ask for it before `<RememberCard`, since `<PrayRail` is gone |
| `lib/widget/__tests__/tip` (once at the foot of Today) | The widget's card is the page's last, and stands once | Under `<WordCard`, not under `<ChurchTodayRail said />` |
| `lib/streak/__tests__/topBarStreak` (shows no zero) | A lapsed streak never shows a 0 | The same rule in new markup (`StreakSheet.tsx`, `view.current > 0 ?`) |
| `lib/streak/__tests__/topBarStreak` (leaves Today, each thing once) | The streak is said once | The evening's card is gone. From 6 PM the line by Begin says it (`data-flame`, `FirstScreen.tsx`) |
| `lib/today/__tests__/centredFace` (the circle at the top) | A face low in his icon is not cut | There is no circle. His icon stands four by five, from its top, and every one of 2027 was looked at. The rest of the file (where a face is, in each icon) stays |
| `lib/today/__tests__/firstScreenPictures` (the first thing under the bar) | His word of December 29: the picture first, every card under it | The same. The first three are now `FirstScreen`, `FirstStepsNudge`, `FastPathCard` |
| `lib/today/__tests__/firstScreenPictures` (his picture travels) | His picture goes with the reader into his page | `data-carry` on `.tf-icon`, where he has no story yet. With a story it grows into the story |
| `lib/today/__tests__/rememberStill` (two: stays under the finger, out of reach) | "Show the words" tapped twice never answers "I know it" | There is no row that moves now: one button, and after it two. They take no tap for half a second (`asked`, `RememberCard.tsx`). Ask for that half second |
| `lib/today/__tests__/verseCardRender` (is flat) | No light behind the cross, no gold | There is no cross on the verse. Nothing shines, the ink is the page's own |
| `lib/ui/__tests__/facePlate` (every frame a saint's face is drawn in) | No empty plate where he has no picture | The plate draws its own flat cross (`.tf-cross`). Or `FacePlate` stands there, once it has no light |
| `lib/ui/__tests__/faintText` (the verse's card) | No word too faint to read | The card names no share of the ink any more: ink and quiet, which `lib/looks/` proves |
| `lib/ui/__tests__/fifteenScreens` (the verse to learn's head) | Its head reads at 4.5:1 in the four dark looks | The head is the quiet role. `.remember-head` and its rule go |
| `lib/ui/__tests__/pictureCorners` (nothing over the portrait) | No veil lies over a Father's face, and no light corner shows | The same two masks. The card's corner is 22 and its ground `--card` |

## The system's own (15)

`doorGrid` 2, `themePictures` 4, `readingModeGallery` 7, `round12` 1, `wordsOnPicturesMends` 1. They are in `../build.md`, not here.
