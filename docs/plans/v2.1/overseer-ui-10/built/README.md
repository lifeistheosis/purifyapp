# Proposals 8, 9 and 10, built (2026-12-17)

His answers to `../../overseer-ui-10.md`: "8, yes. 9, yes. 10, yes." (and "6, no. 7, no."). Built on the branch by
the admin chat; live only at his word. Drawn from the real admin on a dev machine at 390 wide by `draw.mjs` here.

- `08-traffic.jpg`: **Traffic shows its two live figures alone**, on the site now and visitors today. The cards
  "From search" and "In the apps" are gone: the bars below say the same (`components/admin/tabs/TrafficViews.tsx`).
  The preview's reads are refused off the main web, so the figures say "Not measured" here.
- `09-more.jpg`: **More is one list.** Every group's pages are the same rows: the page's glyph, its name, and who waits
  behind it as a count at the right. No sentence under a name (they were cut off), no grid of bare words for the Tools,
  no arrow (`components/admin/AdminMobileNav.tsx`).
- `10-figures.jpg`: **Figures in the words' face, no glow.** The 82 places set in the board's mono face take the
  words' face with even-width digits, so columns still line up; the figure class and the three Home part rules too;
  the glow on a lit figure is gone, with the switch that lit it (`app/admin/admin-theme.css`, `.adm-fig`). On the
  Money preview's made-up numbers.

Checked: `checkMock` on the admin's own palette, where each change stands (the two cards, each list of More, the
figures): every rule passes. Typecheck, lint, and `lib/admin`'s tests (135 files) pass.

Seen on the way, not changed (each for his word): Traffic's chart range (7d to All) is 38px tall on a phone; in
More's You card, Refresh is 18px tall and Settings 40px; a few spans there are placed by left and right. Fixed 2026-12-19: `../phone/`.
