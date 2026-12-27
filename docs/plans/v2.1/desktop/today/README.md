# Today's first screen, look A, "The hour"

**State, December 27, 2026: read and planned, not built. It waits for January 1, 08:00 UTC,** when the week begins again. Edgar's pick stands: "A, the hour" (07:24 UTC). There is no patch yet, since no code was written. The drawing: `../../suggestions/notes/21-looks/`.

## Done

- Round 2's tree was made from `round-2.json` (`14260a58b`) and read; every patch in it went on clean. In a fresh copy, first run `git fetch --deepen=600 origin ccr-07896cf2-bo0afd`: the clone is shallow and does not hold the round's base.
- Everything the screen touches was read. Nothing was built, run or measured.

## Found

- **The hour.** The prayers' list begins its day at 04:00 ("on waking", `timeOfDayAt` in `lib/prayers/suggest.ts`). So four in the morning turns the page to morning, and from midnight to four it stays evening. `lib/prayers/ruleForHour.ts` is the one place: Prayers and the streak's sheet turn with it. The greetings compare the hour themselves (`TodayHourRule.tsx`, `GreetingHeader.tsx`) and need the same night. The phones' own widgets keep 17:00 alone until a native version.
- **Open, asked of the Overseer at 07:29, no answer yet.** The list has five parts of the day, the drawing two prayers. At 14:00 Begin says Morning prayers while the list lights Midday; at 22:00 Evening prayers while it lights Small Compline. Proposed: as drawn, two prayers. The other way: Begin is always the list's own prayer.
- **The apps have two pages.** The new screen belongs on their Today tab (`TodayMobileV3.tsx`) and on the website's `/prayers/today`. The apps' own `/prayers/today` keeps what it has.
- **What the drawing leaves without a place:** the Old Calendar's own date (today on a phone's dateline), "See the day" (the calendar's door), the saint's title on a day without words of his. The Nativity star goes with the dark box; its path comes back by itself as a row in "The Church today" once the star no longer claims it (`useNativityRow`).
- **"The Church today" is hidden whole in `held.patch`.** It wants a form without what the first screen has said: the saint's own words, the reason of the fast, "Read all", "Listen", the readings for the day's saints. On a phone the website never had this section.
- **The page needs its h1.** The dateline is the h1 today (`today-dateline`), and the phone's bar waits for it (`revealTitleOn`).
- **The greeting's name comes from the network** (`getUser`), so it arrives late. `readLocalSessionUser` has it at once.
- **The drawings are stretched in `pictures.mjs`:** cut 640 and 1024 wide, written 1280 and 1920.

## The plan

1. **Before the first paint:** one small script beside the screen's markup, as the week's card has (`lib/onboarding/weekHold.ts`), with the page's nonce. It reads the device's clock, calendar, Church, fast, own rule, marks and session, and fills the date, the greeting, the prayer and the picture into marked places (`suppressHydrationWarning`). React then writes the same words.
2. **What it reads:** a small table the server writes with the page. The website: yesterday, today and tomorrow, for each calendar and order. The export: the great feasts alone, for its 400 days; the saint and the readings come as the app wakes, in a place held for them.
3. **One clock:** one hook for the hour, used by the greeting, the picture, Begin and the list's "Now", asked again as the hour turns.
4. **The pictures** at their own size, the fade still in the file. The script takes a larger drawing as it is, so that a new file only takes the old one's place. Proposed size, to be confirmed on the built page: each drawing whole, twice as wide and twice as tall as now (2048 wide). The sentence for Edgar's Gemini comes with it.
5. **The order below on a computer:** the verse, then "The Church today" with its heading in sight, then the day's prayers.
6. **The bar:** `MobileTopBar`'s `overlay` on the website's phone, the fade of `lib/nav/barGround.ts` on a computer, and plain again in Light and over the week's card.

## Next step

Make the tree again with `node scripts/overseer/round.mjs docs/plans/v2.1/desktop/round-2.json --at ../today-round` (`round.json` here is empty until the patch is in it), lay `held.patch` on it for its look A alone, and begin with the clock and its test. How it lies beside the front page's patch and Orthodox History's is not looked at yet.
