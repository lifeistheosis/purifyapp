# The fast symbols, from icon libraries

His words of 2026-12-12, in order: "Can we create a new symbol for the strict fast? I actually don't like that
design." Then, of the loaf drawn for it: "I still don't like the new symbols for the strict fast. Can you try and use
icons that are already made online rather than you making custom images?" Then: "I say we should actually revamp
the symbols for all of them. Find pre-existing icons, for example, the fast free, the wine and oil, and the fish."
And: "When that's done, make it live."

**His picks** (pictures 1 to 3, each shown at the app's own sizes in each fast's colour):

- Strict fast: "Yeah, I'd say use B", Google's Material Symbols "No meals" (a fork and knife, struck through).
- Fast-free: Material Symbols "Restaurant" (the same fork and knife, unstruck), and fish: Phosphor Icons' "Fish
  simple" (solid), "I like that fish design. I like the restaurant and the [strict]. Keep those."
- Wine and oil: "lets use f", Phosphor Icons' "Drop" (solid), from six ready-made options.

**In the app** (picture 4, from the native export; checkMock passes on every palette): the Calendar's day badge, the
month's marks and its legend, Today and the fasting tracker read `FAST_META` (`components/calendar/fastMeta.tsx`);
the month's legend (`components/calendar/CalendarGrid.tsx`) names the same four; the emails' three marks
(`public/email/fast-*.png`) are redrawn from the same icons at 60px in each fast's colour. The icons are in
`components/ui/icons` (`NoMeals`, `Restaurant`, `Drop`, `FishSimple`), each path exactly as its package ships it.
Sources and licences: `docs/licensing/FAST_SYMBOLS.md`.

Unchanged: the wheat stays for the plain fast, which no day wears, and for Settings' Fasting row; the candle stays
everywhere else it stands (prayers, profiles, campaigns); Cheesefare Week keeps no mark, as an ordinary day.
