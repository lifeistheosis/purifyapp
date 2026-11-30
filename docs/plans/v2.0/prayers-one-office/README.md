# A rule as one office: the drawing

His yes to the plan (`../prayers-one-office.md`) on 2026-11-30, with small labels: "That's fine.
Show me the revamped design with the labels".

## What changed (built on this branch, for his yes)

- **No line between prayers**, and much less room: one continuous page, as a prayer book reads.
- **Each prayer's name is a small quiet label** (12px, the app's heading face), where it was a large
  title. A reader still sees where they are, and can learn a prayer by name.
- **The book's own instructions stay** under the label ("Three times, with a small bow at each:"):
  they are the guidance that joins one prayer to the next.
- **Every word stays**, the Amens inside the prayers included.
- **The lit line leads the whole office**: the prayers before and after the one being prayed step
  back no further than its own unlit lines, so it reads as one text with one line lit.
- **The dismissal stays last**, and the end's moment comes once, after it.
- The same reader draws the morning and evening rules, the Hours, the akathist, "Those I pray for"
  and a reader's own rule, so all of them read this way.

Why: his word that a rule is "one long guided session" that ends in the dismissal; the lines and big
titles made ten prayers of one office.

Checked: `checkMock` passes on the page at 390 (contrast on the five palettes included: the labels'
ink was raised from 60% to 80% so that, stepped back with the rest, they still read at 4.5:1). On a
short laptop window the sitewide heading sizes (36px) no longer reach the labels: they stay 12px.
`drawing.jpg`: before, after in the same place, and after into the dismissal; `draw.mjs` makes it.
Tests: `lib/prayers/__tests__/immersive.test.ts`, `prayerLight.test.ts`.

His answer: yes, 2026-11-30 ("Yes, push now", and each design ticked to go out in the same silent update).
