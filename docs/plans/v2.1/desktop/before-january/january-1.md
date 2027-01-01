# The website's first push of January

**The tree that goes up: `73c6ff54b5472c909668eb586178f3fda3537b1d`**, laid by `round-every-language.json` as one commit on the live website's `dc16f3d95`. **Proved whole at 18:26 UTC on January 1** by `scripts/overseer/prove.mjs`, every check yes: 20,156 tests, types, lint, every page's date, the store builds still served, the build. **Its checker said yes at 18:50 UTC** (`check-january-1.md`), with no fault open on it. It waits for Ven's typed word, for this very tree.

How it came to be, each tree the one before with the first week's card mended and nothing else:

| Tree | Its list | What was mended |
|---|---|---|
| `c4439a5a06d3` | | |
| `5d32972e2752` | | The card on tablets, and a computer's kept day (`a8c1e397c`) |
| `ac6e6d5a58b6` | `round-tonight.json` | St. John's eyes free of the close on a phone (`john.patch`). The Overseer opened this one: the card waiting and kept, each picture, at 360, 390 and 434 |
| `cc05f473018c` | `round-with-the-eye.json` | King David's eye, and two faces on pages under 325 px (`david.patch`) |
| **`73c6ff54b547`** | **`round-every-language.json`** | Every face whole and lit in all 21 languages, at a day's end as on Today (`every-language.patch`) |

**If the push is made on another day than January 1 by UTC,** every page's date is written again first (`scripts/page-dates.mjs`): the tree's name changes then, and its checker is told.

## What is new over the live website (`dc16f3d95`)

All that the checker of December 29 said yes to (`check.md`; the table in `README.md`): the prayer's own screen, 2.1's note with its two new lines, no light behind the saint's words, the saint's face in Today's circle. And since then:

| A reader meets | From |
|---|---|
| Today opens with its picture. Every card stands under the readings | His word of December 29 (note 85), `66d9f23ce` |
| The first week's card in its new look, each day with its picture (every day of it in six looks: `docs/plans/update-notes/fixes/card/`) | His Yes, January 1. `737cb09ac`, `120ea91e4`, `a8c1e397c` and `john.patch` (the app's part of `546fc7b57`), drawn in `docs/plans/v2.1/start-card/` |
| "New here? Start here": the fourth step opens John, chapter 1, and the fifth the Creed. On the live website one leads to a plan that asks for Plus, and the other to an empty page | `docs/plans/update-notes/prayers/start-doors.patch` |
| A journal page can be shared again. On the live website each is answered "Invalid page." | `4e064f64a` |
| St. Seraphim of Sarov's page as the Church tells his life (January 2), the Prophet Malachi's icon of 1497 in place of a print (January 3, a Sunday: the letter of that day is about him), St. Anthony the Great's whole old icon (January 17), St. Xenia of Rome's life and a true icon of her (January 24) | `docs/plans/update-notes/saints/patches.md` |
| `/language-editor`, which still said that Purify is in two languages, leads to the contact page | `docs/plans/update-notes/admin/language-editor.patch` |
| Our German prayers, the German Creed of Nicaea and the German questions say that the translation is ours. They named two dioceses, and nothing records that anybody there has read them | `docs/plans/update-notes/prayers/german-source.patch` |
| The lesson on the Sign of the Cross says what Tertullian says (*The Chaplet*, 3), and the study of the Liturgy no longer says that everyone sings the Creed | `docs/plans/update-notes/prayers/two-lines.patch` |

| Ven alone meets | From |
|---|---|
| His daily email asks for no step of a version that is out, and says that 2.1's stores wait for all of his notes | `docs/plans/update-notes/admin/brief-true.patch`, `1deefeff4` |
| The notification panel opens on Update alerts. "Everyone" is gone from it: most devices are there for the prayer reminders alone. Web push and the apps can still be chosen, with a line that says who they are | `no-everyone.patch` |
| The owner's digest says how many began and finished each reading plan | `digest-plans.patch` |

**What does not change:** no price, no legal line, no address that the apps call, no dependency, no migration. Nothing is sent by this push. January's fasts are not in it: they wait for his priest's word and his own, and would be a tree of their own.

## For its checker

Someone who built none of it, and mends nothing (`docs/roles/checker.md`). The befores are two: the live website's own tree, and the tree checked on December 29, `286bb65192699537f7f5bfd0b69082997cb6b548`. What that checker saw is not walked again; what differs from it is. Both sides are built and served the same way, through `scripts/gate/website.mjs`.

1. **The tree is what it says it is.** `round.mjs --is`. Each file outside `docs/` that differs from `286bb6519` read, and no other changed. Nothing of the live website is lost, and both store builds are still served (`node scripts/apps-compat.mjs --web <tree>`).
2. **Today in the first week,** each day of it: the picture first, the card under the readings, its picture the right one for the day, its words, its button and the page it opens, put away and not come again; the day after the week. At 360, 390 and 434 wide, on a tablet and at 1440; in Dark, Light and one Garden look; in Arabic; with the phone's largest letters. Who has no first week meets the Today that was checked.
3. **A journal page is shared,** by a made-up reader signed in (`../made-up-house/README.md`): shared, opened by somebody signed out, taken back. Once asked as each store build asks it, from the apps' own origin. What was wrong before is still refused: another reader's page, a page that is not there.
4. **The four saints,** at 390 and 1440 and in the calendar on their days: picture whole and sharp, its maker named where its licence asks. Each changed fact held against the Church's page again, by other eyes. The old picture's address leads to the new one. The Sunday letters of January 3, 17 and 24 as this tree writes them, opened and not sent.
5. **His daily email,** as this tree builds it from made-up rows: 1.9 and 2.0 out, 2.1 told of and its stores waiting. No step asked that is done or not yet possible; a step that is late is still asked.
6. **The panel:** the choices, the count, the line under them, and that "all" is refused. Nothing is sent.
7. **`/language-editor`** leads to the contact page, and both language menus still work, with a mouse, by touch and with keys.
8. **Midnight in New York** to January 2, the server's clock set to it: St. Seraphim stands on Today and in the calendar.
9. **Weight:** Today beside the live one.
10. **Start here,** each of its seven steps opened, signed out: something is there, and nothing asks for Plus. In English and in one other language. And the lines of the last two rows, read on their pages.

**Its word:** yes or no for this very tree, each point yes, no or "not checked". What is wrong on the live website too is named apart.
