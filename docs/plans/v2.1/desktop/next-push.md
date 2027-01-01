# The website's next push

**The last one:** January 1, 2027, 19:03 UTC, `74e1dd3ae`, the January update (`before-january/live.md`). His word for it is used up: the next one needs a new "put it live", typed in the Overseer's chat, and a fresh checker's yes on the very tree that goes up. One push a day at most, so January 2 at the earliest.

**The tree:** `after-january-1/round.json`, on `74e1dd3ae`. Nine rows lie in it since January 1, 20:13 UTC, each clean. The icons' mend, the policy's reports and the About page go in as they come up.

## What it carries

| What | From | Waits for |
|---|---|---|
| **Three icons of January** that some readers do not see (`before-january/live.md`) | The fixes: `docs/plans/update-notes/fixes/patches/` | Being mended. Before the letter of Sunday, January 3, if it can be: that letter shows one of them. Ven can clear them himself meanwhile (asked January 1, 19:23 UTC) |
| A phone's leaving is said until it is heard: the website's half | `docs/plans/update-notes/fixes/patches/phone-leaves.patch` | Nothing. The app's half is in the branch, and works once this is live |
| Notices: one name for each kind, nothing sounds from ten at night to seven, his panel counts who came back, the switch's words in 21 languages | `docs/plans/update-notes/admin/`: `notice-names.patch`, `quiet-night.patch`, `came-back.patch`, `switch-words.patch`, in this order. Tried on `74e1dd3ae` on January 1: they lie clean | Nothing |
| The languages, counted in his admin (N80) | `docs/plans/update-notes/admin/languages-page.patch`, over N80's own files (`e6ad661c5`) | Nothing |
| "Report a translation" (N81) | `docs/plans/update-notes/admin/report-translation.patch`, with its table's SQL | Two typed yeses of his: the table, and one line of the privacy page. All three together or none |
| The About page says that a company keeps this work, in 21 languages | Theology writes it: `docs/plans/update-notes/prayers/about-company.patch` | Being written. His Yes: January 1 |
| The Portuguese Bible, mended by the printed page, with the one narrow door in the apps' guard | In the branch. For the round: `docs/plans/update-notes/reader/patches/guard-bibles.patch`, `almeida.patch`, then the two commands in `docs/plans/update-notes/reader/bibles.md`; the version must come out as `6e582e007093` | Nothing. His Yes: January 1 |
| **Today's last card shows Christ's head whole** beside a saying of Abba Isaac's, on every phone: January 4 is the next such day. And on July 16 and May 11 on a tablet and the website | `docs/plans/update-notes/system/today/heads.patch`, with its picture `heads.webp` | Nothing |
| **January's fasts** | `../theophany-fast/`: two held patches | His priest's word and his own typed yes |

What is not ready stays out: nothing waits for a row that waits for somebody. The front page's small things and its lines in 20 languages are a push of their own, once his priest has answered (`front-page/live.md`). Orthodox History too (`history/`).

## Before it goes up

1. The tree over the live `main` by a round file, `before-january/round-every-language.json` as the pattern, proved whole with `scripts/overseer/prove.mjs`.
2. A fresh checker on that very tree.
3. The steps around the push and after it: `scripts/overseer/README.md`.

## What must go together

An icon's new name and `app/(app)/saints/icons/[file]/route.ts`, which sends the old one on. Never one without the other: letters and shared pages ask for the old names.
