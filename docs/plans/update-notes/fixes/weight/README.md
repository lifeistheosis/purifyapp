# The app's weight (January 2)

The ask, from the Overseer: a store build at 80 MB packed or less, and the count first. Packed is every file deflated alone at level 6, as `lib/build/exportSize.ts` counts it. The ceilings are 85 packed and 240 on disk.

**Status: the list is sent, nothing is built. Each number waits for the Overseer's yes.**

## Where it stands

| Store export | Packed | On disk | Files |
|---|---|---|---|
| Android 123's commit, cut again here | 84.0 | 229.0 | 7,960 |
| The branch at about 09:00 UTC | 88.3 | 242.1 | 8,314 |

What grew: new pictures 3.7 (the sounds' stage 1.0, a prayer's whole icon 0.8, the chants' 0.45, the needs 0.4, the books 0.2), pages 1.1, code 0.7. What fell: old pictures gone 0.8, the saints' icons 0.6.

The pages grow without new pages: each of the 2,679 carries its own copy of the app's shell, so a new thing in the shell is written 2,679 times.

## The list

| | What | Packed | On disk | What it costs |
|---|---|---|---|---|
| 1 | The shell once (`frame.json`), each `index.txt` only its own | 8.7 | 64 | A step between a page's file and the screen; a guard in the export that every page comes back whole |
| 2 | The Greek beside the Bible without its English words, which the page has (27,326 of 27,829 verses; 503 keep their own), and in columns | 2.6 | 12 | Nothing seen |
| 3 | Pictures no screen of the app shows: `sections/discover.jpg`, `sections/reading.jpg`, and the Discover tiles shop, start, parishes, chants, walkthroughs | 1.04 | 1.04 | Nothing; they stay in the repository and on the website |
| 4 | The languages' key names once and not 21 times | 0.85 | about 4 | A test of every key |
| 5 | The large pictures of the four sounds that stream | 0.29 | 0.29 | Without a signal the small picture stands there |

1, 2 and 3 make about 75.9 packed and 165 on disk.

**In reserve, not advised:** the long text pressed harder (Brotli, 3.9; a decoder, slower on old phones); the icons as AVIF (4.8 at the covers' quality, softer than now; 2.2 at one nobody tells apart, and none without a signal on an iPhone below iOS 16.4).

**Looked at, nothing in it:** the saints' icons have one size each, mostly 300 to 400 wide, below what a phone can show; JPEGs packed again without loss give 0.03; this month's pictures pressed again at a like quality come out larger; the sounds are mono at 45 to 80 kbps; the Fathers' works and the commentary stand once.

## How it was tried

`frame.mjs <a copy of an export>` does number 1 on a copy: all 2,679 pages come back byte for byte. `same.mjs` then opened 34 places in both copies: the same text, no errors. Not tried: a phone.

`weigh.mjs <export> <json>` weighs every file, `by.mjs <now> <then>` compares two, `inter.py` counts number 2, `asked.py` finds pictures no file names (a name can be built in code: each was read by hand), `pics.mjs` presses the pictures again, `dict.py` and `frame.py` try the text, `how.mjs` shows that each page opened came through the packed file. They hold this machine's own paths.
