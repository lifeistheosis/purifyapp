# Kept for the last pass of step 6

They wait until the sections' new pages stand, so that no section's page turns a test red in the middle of its work.

| File | What it does | Where it goes then |
|---|---|---|
| `old-names.py` | `python3 old-names.py <root> <components/bible,components/admin,...> [-w]`: turns an old color name into the role it stands for. Without `-w` it only counts. Look at its list first: a white word on a picture stays white | It is run once, folder by folder, and stays here |
| `by-hand.mjs` | Counts, file by file, the colors and shares of a color typed by hand | `scripts/lib/by-hand.mjs` |
| `script.mjs` | The command that says what is left and writes the list `lib/looks/by-hand.json` | `scripts/by-hand.mjs` |
| `byHand.test.ts.txt` (so that the type check leaves it alone here) | Refuses a count that grows | `lib/looks/__tests__/byHand.test.ts` |
| `count.mjs` | The first count, for the record | It stays here |
