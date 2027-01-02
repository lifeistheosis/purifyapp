# What the last pass of step 6 was made with

| File | What it does |
|---|---|
| `old-names.py` | `python3 old-names.py <repository> [-w]`: an old color name in a page becomes the name of the role it stands for. Without `-w` it only counts. Run on January 2; run it again when a page comes in with old names |
| `catch-up.sh` | For a chat with work of its own not yet pushed when the pass landed: it gives its files the new names and merges, so that no line meets another name of itself. How: its first lines |
| `count.mjs` | The first count, for the record |

The count of colors typed by hand and its test moved to `scripts/by-hand.mjs`, `scripts/lib/by-hand.mjs` and `lib/looks/__tests__/byHand.test.ts`.
