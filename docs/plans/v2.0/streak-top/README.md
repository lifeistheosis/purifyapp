# The streak at the top right (2.0)

His word, 2026-12-05 about 18:50 UTC: "also bring back the streak on the app (yes technically we still have the streak but put it visually on the top right and we will work on the streak system based off what I tell you".

**Built at his yes (2026-12-05, about 21:42 UTC: "yes to all"); the record is at the end.** Picture: `drawing.jpg`. On the left, Today at 390 by 844 with a stand-in reader twelve days into a streak and today kept. On the right, the bar on the Bible, the bar on Prayers over the Pantocrator, and Today with the day not kept yet. It is made by `draw.mjs` from an export built from `draft.patch`. `checkMock` passes on the bar's row in all four (contrast on every palette, the pixels under the flame and the count over the Pantocrator, 44px targets, stripes, sparkle, rays, em dashes, mirroring, cut words).

| Choice | Why | What it does for the reader |
| --- | --- | --- |
| The flame and the count, first in the bar's row, beside the Plus pill | Where it rode from 1.7.1 (his word of 2026-10-17: "put the streak at the top, like right next to plus") until 1.8's lighter bar. The bar is one bar, so it stands the same on all five tabs | The streak in sight on every tab |
| The flame of the reader's tier: lit once today is kept, dark red while today waits, grey once the streak is out | The flames the streak already has (`lib/streak/flames.ts`) | Whether today is kept, at a glance |
| A tap opens the streak's sheet | What the rope on Today did | The week, the flames and the way to keep today, one tap away |
| Nothing before a first day is kept | No zero as a first sight (1.9) | A new reader is never shown a 0 |
| The rope leaves Today and stays on You | Each thing once (his rule of 2026-11-22): the streak would stand twice on Today | Today says it once, at the top |
| No new words | The count's words are the app's own (`streak.count`) | All 21 languages already |

What waits: the streak system itself, at his word.

## After his yes

- `draft.patch`: `components/streak/TopBarStreak.tsx` (new), the bar's row in `components/mobile/MobileHeader.tsx`, Today without the rope (`components/today/TodayMobileV3.tsx`).
- A test that holds the bar's streak and Today saying it once; it fails on build 105's code.
- The walks on the export: taps, checkMock and motion on the five tabs.

## His yes, and what was built (2026-12-05)

His word about 21:42 UTC, on this drawing and the What's new board's (`../whats-new-board/`): "yes to all". Built from `draft.patch` as drawn: `components/streak/TopBarStreak.tsx`, first in the bar's row (`components/mobile/MobileHeader.tsx`), and Today without the rope (`components/today/TodayMobileV3.tsx`); the evening card stays on Today and the rope stays on You (`components/you/LifeKept.tsx`). How the streak counts is unchanged until he says how ("we will work on the streak system based off what I tell you").

`lib/streak/__tests__/topBarStreak.test.ts` holds it and fails on build 106's code (the flame first in the row, before the Plus pill; the tier's flame and the count as a 44px target that opens the streak's sheet; lit, waiting and out; nothing before a first day; the room held before the first paint; Today saying it once). `lib/nav/__tests__/oneTopBar.test.ts` now lists the streak in the bar.

Seen on the export of `85570598` (2026-12-05 about 22:00 UTC): `draw.mjs` on it passes `checkMock` on the bar's row on Today, the Bible, Prayers and Today not yet kept, and the stills match `drawing.jpg`.

