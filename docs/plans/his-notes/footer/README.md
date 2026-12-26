# The footer: the five places it lacked

**Where it stands:** drawn on 2026-12-26 for his note 5, and it waits for his yes (`asks/footer` on his page, by December 28). Nothing of it is in the code. At his yes: `git apply docs/plans/his-notes/footer/draft.patch`, then `npx vitest run lib/nav lib/i18n` and the walk of the names (`scripts/page-names-walk.mjs`). Without a yes the footer goes out as 2.1 has it, with every name already true.

**His note:** "I want everything to be fully consistent as an ecosystem. So pages redirect correctly, pages are worded correctly, pages are consistent." His example: a text sends the reader to "support" for help, and the page it opens is about supporting Purify.

| 2.1's footer now | Drawn |
|---|---|
| ![Now](before-phone.jpg) | ![Drawn](after-phone.jpg) |

On a computer, now above and drawn below: `computer-before-after.jpg`. It is the app's own footer both times, on the page of the terms, with the same two groups opened by a tap.

| The choice | Why | What it does for the reader |
|---|---|---|
| **Get help**, beside the FAQ | It opens the form that writes to us. The footer had "Support Purify", which is giving, and no way to be helped. The form's own page takes the same name, where it said "Support" | A reader with a problem finds the way in one look |
| **Theology** and **Orthodox History** in the Library, **Chants** in Prayers, **Community** beside Purify Plus | The menu has them and the footer had not. Each stands with its own kind | Every main place is reached from the foot of every page |
| Nothing moves out, and no order changes | He reads one change at a time, and readers find what they knew | Nothing to learn again |
| The calendar's group is called **The Church's year** | "The Calendar" stood over "Calendar": one word twice. The new name is the app's own, already in every language | The group says what it holds: today, the calendar, the fast |
| The groups' names and "Glory to God for all things" in the app's sans | The rule for every design since December 19 | One hand from top to foot |

**The one new word** is "Get help", in all 21 languages (in most of them the plain word for help). They were written here and not read by a native speaker.

**Checked:** `checkMock` with pixels at 390, 800 and 1032 wide, in English and Arabic; by eye in German, Greek and Georgian, where one name takes two lines on a computer; `oneName.test.ts` with the new places in its table. On a phone with both groups open the footer is longer by four rows, on a computer by two.
