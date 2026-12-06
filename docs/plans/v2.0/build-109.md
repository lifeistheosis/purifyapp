# Test build 109

His word, 2026-12-06, asked what came next: "Website now, 109 now". The website took the branch first (`fa3f10ec..1487e7a7` on main; the push guard and apps-compat passed; no migration, and the Supabase check reads success), and served it by 10:45 UTC. Build 109 is cut from the branch after it, with what is fixed of his notes on build 108 (`build-108.md`).

## What is in it, beyond build 108

1. **Note 1, the reader's own theme kept** (`6b8ac4ad`): 2026 Christmas is worn only once chosen in Reading mode; a new reader starts on the default colours. The season still marks the page and grants the keepsake.
2. **Note 2, the foot's fade lower** (`6b8ac4ad`): solid over the garland's holly (170px at 390), gone just above the leaves' tips (220px).
3. **Note 5, the tour** (`dac8f855`, `71a1a0b4`, `da036fde`, `7e1efe18`, `f7dcdfc9`): it carries its own page switch through the night, so no white blink and no tab bar over Skip, Back and Next; the light comes up once the new page has gone still; the quiet over the page is dark on every screen.
4. **Note 4, the bell's stop** (`7b040128`): it goes to Today, so a tour taken from What's new no longer passes it over ("1 of 4").
5. **Note 6, the bell's first open after signing in** (`5ec4bb56`): the reader's own rows, in place, with no "Nothing yet" and no jump.
6. **Note 7, the typing area** (`1487e7a7`): no box at all, his choice; a post's words show only the caret.
7. **Note 8, making a post** (`56aae7be`, `eb5b771a`): it rises from the foot whole and goes back down as it closes, and holds still as the keyboard comes and goes.
8. **The Fathers' summaries** (`f680afe8`): "A quick summary of his words" over each, in 21 languages.

## What waits, named

- **Notes 3 and 4, the tour's nine stops**, the 2026 Christmas stop among them (how an updating reader learns the theme was added): his answer was "Yes, all 9", in the build after this one, and build 109 now with what is fixed. This is the one exception to the gate's part 5 (every note of the last build has a test that fails on its code): notes 1, 2, 5, 6, 7 and 8 have theirs, and note 4's bell stop has `tour20.test.ts`.
- **The 35 Patriarchs on the plain plate** (gate part 3), as in build 108 at his word "Send it now": no public-domain picture of them has passed, and the oca.org hunt waits on his word.
