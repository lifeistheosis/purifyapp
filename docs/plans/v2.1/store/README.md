# Purify 2.1: the store pictures

His "Yes" on December 28, 2026 (19:02 UTC, on his page): new pictures for the stores, in the same design and with the same lines as now, with 2.1's own screens. **He sees them before he uses them, and he puts them in the stores himself.**

**Where it stands:** the last set is made, December 29, 02:44 UTC, from `af89e2bbc`, the commit Android 122 and iPhone 43 are cut from. All sixteen pass. `sheet.jpg` shows them side by side, and the sixteen files beside it are the ones to put in App Store Connect, in the order of their numbers. **They wait for his look.** Beside the draft of the evening before, twelve are the same point for point; the journal now names the whole Epistle of the day, on both devices, and today's square in the iPad's Calendar has lost its light.

**If the pair is built once more for January's fasts alone, these stay right:** no picture shows a day before February 1 or after February 28, 2027, and none of the nine questions touches those.

## How it is made, one command

```
git fetch origin ccr-07896cf2-bo0afd
node docs/plans/v2.1/store/make.mjs --from <the final pair's commit> --final
```

It cuts that commit's export as the store build is cut, with Plus locked (`scripts/gate/export.mjs`), in a checkout beside this one, so nothing here is set aside. Then it takes the sixteen and writes them into this folder, with `sheet.jpg` and `record.json`. Without `--final` they go to `.promo/store-2.1/`, which is not in git. One screen again: `make.mjs calendar`.

It takes about five minutes on a quiet machine, and ends with "all 16 pass", or names each picture it refuses and why. A refused picture is never used.

## The eight, in the order each device tells them

| # | The line | The screen | It stands |
|---|---|---|---|
| 01 | The day's saint, fast and readings | Today | upright |
| 02 | The Greek beside the verse | John 1, with the Greek beside each verse | turned |
| 03 | The Fathers on the verse you are reading | Genesis 1:1, St. Basil the Great | upright |
| 04 | A journal kept by the Church's day | The journal, as a new reader opens it | turned |
| 05 | The daily prayers, morning and evening | Prayers | upright |
| 06 | The lives of the saints | St. Basil the Great | turned |
| 07 | Every feast and every fast | The Calendar, February 2027 | upright |
| 08 | The Fathers, read in full | St. Athanasius the Great, On the Incarnation | turned |

iPhone, 6.9 inches: 1320 by 2868. iPad, 13 inches: 2064 by 2752. PNG, 24-bit, no alpha: Apple's sizes, as read for 1.9 (`docs/plans/v1.9/store/README.md`). The maker reads the colour from the file's own head and refuses a palette: the first writing of this set, December 29 at 02:44 UTC, had 256 colours in each, as 1.9's in the store have. The second is the same sixteen pictures, in full colour, 14 MB in all.

## What differs from 1.9's design, and why

Two things, each by a rule of his (`.claude/rules/design.md`):

1. **The soft pool of light behind the screen is gone.** "No spotlight, no glow." The hill, its lines, the rolling field and the turned slab are as they were.
2. **The lines are in DM Sans.** They were in Lora. "Never a serif in a design."

## The choices

- **One day for every screen: Friday, February 12, 2027.** A fast, St. Meletius of Antioch with his own free picture (a mosaic), and readings that stay in their chapters. The Calendar shows its whole month, and December 2026 and January 2027 each hold a day whose fast waits for an answer (`../theophany-fast/`); February is the first month that holds none.
- **On the iPad the Calendar has the 17th tapped.** There the day's readings stand beside the month, and the 12th's bring St. Matthew's picture, which is held.
- **Prayers is taken after the rope has been opened once**, so its tile no longer wears the word New, which would date the picture.
- **Each screen is taken at the device's own density** (3 on the iPhone, 2 on the iPad) and sized down. 1.9's were taken at an uneven one, and a hairline shows across its Prayers picture.
- **The screens come from the Android export**, as 1.9's did: both apps draw these eight alike.

## What each picture is held to

No picture on `lib/marketing/heritagePictures.ts` or in `docs/plans/saints/heritage-list/files.txt`, none empty, no day whose fast waits for an answer, no price or offer, no word that a text awaits review, no "New", no em dash but in a Father's own words as his edition prints them, a reader with no Plus, the line in DM Sans, and `checkMock` on the picture. What each one showed is in `record.json`.

The four things `checkMock` leaves to the eye: every screen is the app's own, from its export, and nothing of it is drawn; Plus shows as its button alone, and no line promises it; no words were written for a picture; the lines are the ones the stores have now.

## Not made

Google Play's pictures and its wide banner. The maker already knows Play's three sizes (`make.mjs play-phone`), but none has been taken or looked at. The banner still has the pool of light and a line in a serif, so it needs both mends too.
