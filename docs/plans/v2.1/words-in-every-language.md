# The app's own words, in every language

**Done, 2026-12-26, for 2.1** (the words and the test: `ea1c67a1e`; the two small faults: `d6c5682c`). The 178 lines and Arabic's plural form stand in all 20 languages. Four translators wrote them, and a fresh checker who wrote none read every line beside the English and mended some in each language. A test now refuses a line that comes without all 21. What was kept for the next lines, what was seen on the way and what was not checked: `docs/plans/v2.1/words/README.md`.

The job, as it was given:

186 of the app's own lines stand in English in all 20 other languages, live today on the website (119 of them in the apps too). Found by Shop, counted again by the Overseer on 2026-12-26. Most were added in December: the gift pages (91), the shop (47), a new reader's first week (9), the community (8), the chants (7), campaigns (6), and a few in Settings, the calendar and the Bible.

`.claude/rules/design.md` already says a new line goes into all 21 catalogs in the same commit. `scripts/i18n-audit.mjs` counts what is missing, and nothing refuses it. So the job is the words, and then a check.

## The job

1. **The list:** `node scripts/i18n-audit.mjs --json > list.json`, `missingKeys` of each language (into a file: a pipe cuts it off at 64 KB). The eight under `testers.` stay in English: only testers see them. That leaves 178, and one plural form Arabic lacks (`library.newCount.one`). The four `.one` forms missing in Indonesian are right: that language has none.
2. **The words,** by the translators' brief in the saints' plan. The app's own words come first: the names of the councils, the feasts, "Purify Plus" and the way each language speaks to the reader are in its catalog already. Each `{placeholder}` stays. No dash of either kind.
3. **Look at where a line is drawn before putting it into a language.** "English", "Traditional" and "Modern" in Settings are about the English of the prayers, not the app's language. "{count} pieces" needs each language's own plural forms (`lib/i18n/plural.ts`), or words that read rightly with any number.
4. **In by key, never by line,** in the order of `en.json`, so it fits whatever the branch has gained.
5. **The check:** a test in `lib/i18n/__tests__/catalogs.test.ts` that fails when a line of `en.json` is missing from any catalog, `testers.` and a plural form the language does not have apart. It fails on the catalogs as they are, and passes at the end.
6. **A fresh checker,** at max effort, who wrote none of it, reads every line beside the English.
7. **Seen on a phone** at 360 wide, in German, Russian, Georgian, Arabic and Nepali: the gift pages, the shop and a piece, Chants, Settings. No word is cut and nothing runs over.

## Two small faults to mend with it

Found by Suggestions on the live site while drawing the profile, on 2026-12-26.

- In Arabic and Urdu a reader's handle shows its @ after the name, and an English status has its full stop at the wrong end (`components/community/profile/ProfileCard.tsx`). The way: `docs/plans/v2.1/arabic-bible/README.md`, where a direction comes from the words and never from the reader.
- On Security, "Try again" is 20 pixels high, too small for a finger.
