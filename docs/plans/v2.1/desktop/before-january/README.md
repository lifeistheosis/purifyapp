# The website's last push before January 1

**It is live since January 1, 2027, 19:14 UTC: `live.md`.** What is in it, and what its checker was asked: `january-1.md`. This paper is its history; what still holds here is "After the push, his two looks in the admin".

**It did not go before January 1:** the week's limit was used up on December 29 (his word, 22:05 UTC). It goes on January 1 or after, at his typed word, and the letter a full day later. The checked tree stands as it is.

**The card's new look has his Yes** (January 1, 14:00 UTC) and is being built. Then the tree is made once more with it, proved and checked, and waits for his typed word.

**With it goes a mend for the live website:** nobody can share a journal page, every one is answered "Invalid page." (`docs/plans/update-notes/community/share-page.patch`, found and mended on January 1 by the Community chat, with a test that fails on today's code). Only the server changes, so the apps in readers' hands can share again the moment it is live.

**And the mend of his daily email** (his note N53): it asked him for the steps of 1.9 and 2.0 every morning, and would for 2.1's. `docs/plans/update-notes/admin/brief-true.patch`, with its tests, and the four lines of `docs/plans/v2.1/drop.json` by which 2.1's own drop says that the stores wait for all of his notes (January 1, a commit of its own). Both touch the admin and that email alone: no reader sees them. Read by the Overseer on January 1, and not yet run on this tree.

**And St. Seraphim's page, right for his day, January 2** (`docs/plans/update-notes/saints/patches.md`). It said that he was tonsured at nineteen, lived six miles away for sixteen years, and read the whole of Scripture each week. Both patches were held against the Church's own page by the Overseer: every line stands there. **And two more saints of January, each with a true old icon** (the same paper): St. Anthony the Great, January 17, so that the Sunday letter of that day, which is about him, goes out with his face; and St. Xenia of Rome, January 24, whose entry said only that the books do not know her. Her life was held against the Church's page by the Overseer too, and the four pictures looked at side by side.

**All of it together is `round-tonight.json`:** over `round-january.json`, the journal's mend (now a commit of the branch, `4e064f64a`), the daily email's, the four saints', Admin's three small ones, Theology's three, the first week's card (`737cb09ac`, `120ea91e4`, `a8c1e397c`, `john.patch`), and the new day of five pages (`dates.patch`, made by `node scripts/page-dates.mjs`; made again if the push is not on January 1). Its tree is `ac6e6d5a58b6`; what it holds: `january-1.md`; its checker's yes, 17:37 UTC on January 1: `check-january-1.md`.

**January 1: with Today's cards under its picture** (note 85, `66d9f23ce`). `round-january.json` lays the same list over the branch as it is with the move: tree `7568c404df21d7990f20df51a0da51d9cdb72852`, which differs from the checked one in thirteen files, all of Today's first week. Proved at 09:22 UTC by `scripts/overseer/prove.mjs`, every check yes: 20,099 tests, types, lint, the store builds still served, the build. January's two patches lie on it clean (`bbc370017e8dd5fdbfbef007f62b1731b68a2e54`, not proved). **No checker has looked at it yet, on purpose:** with his yes to the card's new look the website gets that in the same push, and the checker looks once.

**Its checker said yes** to this very tree at 05:13 UTC, December 29 (`check.md`). **It waits for** a "put it live" typed in the Overseer's chat; no word for it is given yet.

**When:** December 30, after 13:00 UTC, in one push with whatever has its yes by then: the letter's saints without their red boxes (offered him 04:22 UTC, December 29) and January's fasts. Never near 11:00 UTC that day, when Keep Plus's letter goes out. It has to be live a full day before the letter of January 1, since a mailbox or our own cache may keep an old picture for a day under the same name, and before January 2 for the fasts.

**If one of them comes in,** the tree is another one: its round file, `prove.mjs` again, and the checker's word on what is new. For the saints' picture that is one file, `public/whats-new/2.1/email-saints.jpg`, inside `../../email-pictures/letter.patch`.

**After the push, his two looks in the admin,** since words saved there stand before the file's:

1. Admin, Releases, step 1. If it says that the release's own file words 2.1 differently: "Put them in the queue", then Accept. The table then holds the note with both new lines, whatever stood there before, and the Releases page counts the note as accepted.
2. Admin, Email, the release letter, "Change the words". If the button "Back to the original words" is there, older words were saved: press it. Then the letter is the one he saw.

**The tree:** `286bb65192699537f7f5bfd0b69082997cb6b548`, made by `round.json` over the live website (`dc16f3d95`): the branch at `53d40055c`, whose app code is the store builds' own (`af89e2bbc`), the front page of December 28 with its days, and three patches. Laid out in a folder of its own with `node --no-warnings scripts/overseer/round.mjs docs/plans/v2.1/desktop/before-january/round.json --at <folder>`.

**Proved** on December 29, 03:38 UTC, by `scripts/overseer/prove.mjs` in that folder, every check yes: private, page dates, every store build in readers' hands still served, lint, types, 20,096 tests, the website's build. Its checker is the checker of 122, who built none of it.

**With January's fasts:** `round-with-fasts.json`, the same tree and their two held patches. They lie on it clean (December 29, 03:31 UTC). A no to one of the three questions leaves its patch out (`../../theophany-fast/README.md`).

## What a visitor meets that is new

| | From |
|---|---|
| **Begin opens the prayer on its own screen,** in black, from a prayer's page and from Prayers today; the page behind it stands still (his pick C). His notes 83 and 84 | `../../prayer-screen/README.md` |
| 2.1's note, which opens on January 1, has its two new lines | his "Yes, both lines", 01:26 UTC, December 29 |
| No light behind the saint's words on Today, nor in the Calendar's square of today | his "Take both off", 01:33 UTC, December 29 |
| Today's circle shows the saint's face on ten days of the year where it showed a brow or an edge; no hard line where the icon begins beside the words on two days | `397d42a28`, `1d66da0db` |
| The card "Your browser asks for less motion" stays off a prayer and comes on the next page | `../motion-notice.patch` |
| The letter of January 1 is the final one, with the final pictures (nothing is sent by this push) | `../../email-pictures/letter.patch` |
| The message of January 1, which only the apps before 2.0 still draw, no longer says "The full note is below": it would stand over an older note there | `one-word.patch` |

**What does not change:** no price, no legal line, no address, no route's code, no dependency and no migration. The bottom bar and its icons are the apps' alone. The front page is the live one.

**Nothing of the live website is lost:** each of the 50 files outside `docs/` that differ from `main` was changed by a commit of the branch after the last push's base, or by one of the three patches. `node scripts/apps-compat.mjs --web 286bb6519` passes for 1.9 and 2.0: no streamed file missing or changed, no address without a route.

## For its checker

Someone who built none of it. The apps' side is proved in `../../gate-122.md`, and there, in its parts on the website, the prayer's own screen on earlier commits. Here only the joined tree is asked. The before is the live website's own tree (`dc16f3d95`), built and served the same way through `scripts/gate/website.mjs`, so that the shop and Community stand on both.

1. **Every page beside the live one** (`../../gate-122/checks/weblive.mjs`), at 1440 and 390 wide, the front page with it: the same but for what the table above names.
2. **The prayer's own screen,** once from end to end on Dark, Light and 2026 Christmas, on a computer with keys, a wheel and a mouse, and in a phone's browser by touch: Begin on a prayer, on Prayers today and in an Hour; reload, Back, Forward, another page and Back; the end, Done.
3. **The card for less motion,** at 390 by 844 and 1440 by 900: off the prayer, there on the next page, gone for good once answered. A first visit begins on a prayer's page.
4. **The letter as this tree sends it:** opened, every link and every picture answered by this tree, as text too. Nothing is sent.
5. **January 1:** the server's day set to it. The note opens with both lines, once; the evening before nothing of it shows.
6. **Weight:** Today, Morning prayers and the front page, beside the live ones.

**Its word:** yes or no for this very tree, each point yes, no or "not checked". It mends nothing. What is wrong on the live website too is named apart.
