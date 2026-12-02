# Prayer reading, words first (his yes, 2026-12-02: "rec yes to all and just continue")

His word, 2026-12-02, with a picture of his morning rule on the website: "the source is clearly a clutter to the users eyes unless he asks for it. and same with the title of every prayer. show a variant design on the whole entire prayer system design really".

The variant waited beside this note as a patch, out of the code, until his yes, because the website is pushed from this branch. It is in the code since his yes, and the patch is gone; the test that holds it is `lib/prayers/__tests__/wordsFirst.test.ts`.

## What it changes, on every prayer page (the rules, the Hours, the akathists, a reader's own rule)

1. **Only the words in the flow.** No "Source: ..." under each prayer, and no "From Morning prayers" over it (`components/prayers/service/PrayerStep.tsx`).
2. **Only the name of the prayer being prayed.** The other names wait unseen in their places, so nothing moves as they come and go, and a screen reader still reads every one. Without motion no prayer is followed, and every name stays (`app/globals.css`, "Words first").
3. **Sources, once, at the end.** A closed "Sources" fold after the rule's end: each source once, the rule a prayer was brought from, and the prayers it carries; a prayer's other wordings name theirs (`components/prayers/PrayerRuleReader.tsx`). Its words are keys every language already has (`study.history.sources`, `prayers.mine.fromRule`).
4. **Kept:** the book's own instructions in italic, which guide the prayer.

Checked 2026-12-02 on his own morning rule (the Trisagion, the Lord's Prayer, the Creed and three more) at a phone and at 1440: checkMock passes on a prayer and on the open fold (contrast on the five palettes, 44px, no stripe, no sparkle, no em dash). The pictures went to him the same day.

## Done at his yes

Applied; `lib/prayers/__tests__/immersive.test.ts` and `prayerLight.test.ts` changed with it (the names have their own rule now, not the lines' step back), and `wordsFirst.test.ts` holds the new page.
