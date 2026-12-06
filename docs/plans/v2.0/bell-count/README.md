# The bell: full white, and a red circle with how many (2.0)

His word, 2026-12-06, with a screenshot of the top bar's Plus pill, search and bell: "make it fully white when there's a notification but add a red circle with a # on how many new notifications it has."

`bell.jpg` is the top bar on the Android export with three new things (this release's notes and two downloads ended), on Dark and on 2026 Christmas. checkMock passed on the bell on both.

## What it does (`components/nav/NotificationsButton.tsx`)

- While anything is new, the bell is drawn filled at the ink's full strength: white on the dark palettes, the ink itself on the light ones, where white would vanish into the page.
- A red circle stands at its top corner with how many things are new, each counted once: the inbox's unread rows, this release's notes, each download's end not yet seen, each order newly moved. Past nine it reads "9+", so the circle keeps its size.
- The circle is the house's alert red (`bg-crimson`, #c1272d) with white figures, 5.8:1, ringed in the page's own colour so it stands clear of the bell. It is drawn for the eye (`aria-hidden`); a screen reader hears "New notifications" from the button, as before.
- Opening the sheet reads it all, so the bell goes back to its outline and the circle leaves.

Until now the bar drew no dot and no count, by the bar on reminders in CONTRIBUTING; his word replaces that rule. `lib/nav/__tests__/oneTopBar.test.ts` holds the new one, and fails on the old code.
