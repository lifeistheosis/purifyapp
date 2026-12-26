# Hand-over: Theology, 2026-12-26

2.1's two prayers are made, checked and on the branch, and wait on his yes. His two chants wait on his choice of a recording. Two drawings are next.

## Done, on the branch

| What | Where | Commits |
|---|---|---|
| Prayers after Communion, and Prayers for the departed: word for word from Hapgood's Service Book (1906), their modern English a draft, in 21 languages, found by the search | `docs/plans/v2.1/two-prayers.md` | 844118f4, 3f7acbb8 |
| The same modern words over a reader's own departed and living, on a prayer campaign's page and in the sheets of Your rule. And our lines that called modern words "verbatim" or "her words", on the website since December 12, are true | the same page, "The same words over a reader's own" | fd5ac8b9 |
| Note 30: David, Joseph and James on the Sunday after the Nativity, on both calendars | `docs/plans/his-notes/30-sunday-after-nativity.md` | d9d713e0 |
| Note 40, its first two chants: 25 recordings of each for him to hear | A private page of his, "Two chants to choose", opened from his page. Nothing of it is kept here | |

## Open, and whose

- **His yes to the two prayers, typed in Theology's chat, by December 28** (`asks/two-prayers`; doctrine is never a tap). The same yes covers the modern words over a reader's own departed and living. **A no to the modern English** goes to the Overseer at once: 2.1's line "In every prayer" must change before the final build. What comes out then is in `docs/editorial/modern-english/README.md`, the bullets of December 25 and 26. The printed prayers stand without it.
- **His choice of one recording for each chant, by December 28** (`asks/chants`). His taps are kept by the listening page itself, in its collection `answers`, by the recording's YouTube id. Then: a short letter to each owner asking permission, for him to send from his own account; his recordings; and the chants, by `docs/plans/v2.1/chants-pre-lent/README.md` ("What follows here, once a recording is up") and `docs/chants/ADDING-A-CHANT.md`. `node scripts/herald.mjs` counts the chants 0 of 2 until then.
- **Note 30 on the website:** the Overseer's push of December 26, at his "put it live". The patch that fits `main` at c7999b53c is `docs/plans/his-notes/30-for-main.patch`. If its checker finds something: a copy of that commit, the mend there, and the patch written again.
- **His:** the letter to Souroti, and a priest to accept in the admin.
- **A priest's,** once the clergy check opens (`docs/plans/v2.0/clergy-check.md`): the study of the canon of Scripture, two history stories, the archangels' names, and now these two prayers with their modern English (items 37 and 42 of `docs/editorial-standards.md`).
- **The reader who asked for the prayers after Communion** is told, by him, once 2.1 is out.
- **For the build of Pray Together:** a campaign's prayer inside the prayers names its printing only where the line over it does, and in a German reader's prayers that English psalm is marked as German (`components/campaigns/CampaignPrayerSteps.tsx`).
- **Small, and left:** a German reader who opens the English wording of the Creed reads the old forms, with Modern picked too.

## Next, in this order

Drawings alone until 2.1's final build is cut on December 29: no app code, no data. How one is made: `docs/plans/v2.1/suggestions/notes/README.md`. His newest words on looks: no glow, no spotlight, one top bar (`.claude/rules/design.md`).

1. **44, a page for each day.** The phone first, on the calendar's own design (`docs/plans/v2.1/calendar-revamp/`: one calendar at every width, the chosen day holding its date, fast, saints and readings, all in the sans, each thing once). It shows the date, the fast, the saints, the readings, the day before and the day after. The fast, the readings and the movable feasts change each year, so the page names its year. New and Old calendar. `commemorationsOn` in `lib/calendar/orthodox.ts` knows the days that move since note 30.
2. **22, the side by side pages.** His word: "yes five times is good, add the side by side pages too". Orthodox and Catholic, Orthodox and Protestant, each in its own words. A priest reads one before any reader does. So the first step is one page drawn, with its sources named.

Then two small ones from Saint Additions (`docs/handoffs/saints.md`, "For others"): the saints of Great Lent's Sundays, wanted by March 2027, made as note 30 was; and a line in St. John of Damascus that a priest should see.

No Community tag is Theology's: the three open ones are with Suggestions and the library (`docs/handoffs/suggestions.md`).

## What misleads

- **The scan's typed text has slips, so the picture of the page decides** (archive.org, `cu31924029363128`; a leaf's number is the printed page and 39).
- **"O God of spirits" is printed twice,** on pages 91 and 565, with one capital and two marks different. The app keeps each as printed.
- **"Transition was aborted" in a walk** comes when the screen's width changes in the same instant as a page switch. The live code does it too, and `lib/errors/noise.ts` knows it. Wait a moment after each change of width.
- **Two browsers at once are the most this machine bears** with `checkMock` on every palette.
- **A copy of `main` fails one test of `androidOptimization.test.ts`** with note 30's patch and without it.
- **Closed to automated reading, and left alone:** goarch.org, antiochian.org, cpdl.org and YouTube's own pages.
